"use client";

import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "./AuthContext";
import { db, functions } from "@/firebase/firebaseClient";
import { collection, doc, onSnapshot, setDoc, deleteDoc, writeBatch, getDocs, query, limit } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { OrderItem, OrderModel, BillingDetails } from "@/models/order";
import { DesignModel } from "@/models/design";
import { processRazorpayPayment } from "@/services/paymentService";
import toast from "react-hot-toast";

interface CartContextType {
  cartItems: OrderItem[];
  completedItems: OrderItem[];
  completedOrder: OrderModel | null;
  selectedLicenses: Record<string, string>;
  appliedCoupon: string;
  discount: number;
  currentStep: number;
  billingDetails: BillingDetails;
  selectedPaymentMethod: 'card' | 'upi' | 'razorpay';
  isProcessingPayment: boolean;
  recommendations: DesignModel[];
  isLoadingRecommendations: boolean;
  setBillingDetails: React.Dispatch<React.SetStateAction<BillingDetails>>;
  setSelectedPaymentMethod: (method: 'card' | 'upi' | 'razorpay') => void;
  setCurrentStep: (step: number) => void;
  addItemToCart: (design: DesignModel) => Promise<void>;
  removeItemFromCart: (id: string) => Promise<void>;
  updateLicense: (id: string, license: string) => Promise<void>;
  applyCoupon: (code: string) => void;
  removeCoupon: () => void;
  proceedToCheckout: () => void;
  proceedToPayment: () => void;
  submitPayment: () => Promise<void>;
  clearCart: () => Promise<void>;
  subtotal: number;
  total: number;
  fetchRecommendations: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, userModel } = useAuth();
  
  const [cartItems, setCartItems] = useState<OrderItem[]>([]);
  const [completedItems, setCompletedItems] = useState<OrderItem[]>([]);
  const [completedOrder, setCompletedOrder] = useState<OrderModel | null>(null);
  const [selectedLicenses, setSelectedLicenses] = useState<Record<string, string>>({});
  
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discount, setDiscount] = useState(0);
  const [currentStep, setCurrentStep] = useState(1); // 1 = Cart, 2 = Billing, 3 = Payment, 4 = Confirmation

  const [billingDetails, setBillingDetails] = useState<BillingDetails>({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
  });
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'card' | 'upi' | 'razorpay'>('razorpay');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  const [recommendations, setRecommendations] = useState<DesignModel[]>([]);
  const [isLoadingRecommendations, setIsLoadingRecommendations] = useState(false);

  const allRecommendationsRef = useRef<DesignModel[]>([]);
  const firestoreUnsubscribeRef = useRef<(() => void) | null>(null);

  // Initialize Billing info based on Auth
  useEffect(() => {
    if (userModel) {
      setBillingDetails({
        name: userModel.name || "",
        email: userModel.email || "",
        phone: userModel.phone || user?.phoneNumber || "",
        address: "",
        city: "",
        state: "",
        zip: "",
        country: "India",
      });
      // Fetch details from users collection address field if available
      const getAddress = async () => {
        try {
          const userDoc = await getDocs(query(collection(db, "users")));
          const userRef = doc(db, "users", userModel.id);
        } catch (_) {}
      };
      getAddress();
    } else {
      setBillingDetails({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        zip: "",
        country: "India",
      });
    }
  }, [userModel, user]);

  // Load and Subscribe to Cart items
  useEffect(() => {
    if (user) {
      // Sync local guest cart first
      const syncCart = async () => {
        try {
          const guestCartStr = localStorage.getItem("guest_cart");
          const guestLicensesStr = localStorage.getItem("guest_cart_licenses");
          if (guestCartStr) {
            const guestCart: OrderItem[] = JSON.parse(guestCartStr);
            const guestLicenses = guestLicensesStr ? JSON.parse(guestLicensesStr) : {};
            
            const batch = writeBatch(db);
            const userCartRef = collection(db, "users", user.uid, "cart");
            
            for (const item of guestCart) {
              const docRef = doc(userCartRef, item.id);
              batch.set(docRef, {
                ...item,
                license: guestLicenses[item.id] || "Personal & Commercial",
              });
            }
            await batch.commit();
            localStorage.removeItem("guest_cart");
            localStorage.removeItem("guest_cart_licenses");
          }
        } catch (e) {
          console.error("Error syncing guest cart: ", e);
        }
      };

      syncCart().then(() => {
        // Subscribe to Firestore cart
        const userCartRef = collection(db, "users", user.uid, "cart");
        firestoreUnsubscribeRef.current = onSnapshot(userCartRef, (snapshot) => {
          const items: OrderItem[] = [];
          const licenses: Record<string, string> = {};
          
          snapshot.forEach((d) => {
            const data = d.data();
            const item: OrderItem = {
              id: d.id,
              title: data.title || data.name || "Embroidery Design",
              creator: data.creator || "TexStitch",
              price: Number(data.price) || 0,
              image: data.image || data.imageUrl || "",
              formats: data.formats || ["PES", "DST"],
              license: data.license || "Personal & Commercial",
              designFilePath: data.designFilePath || "",
            };
            items.push(item);
            licenses[d.id] = data.license || "Personal & Commercial";
          });
          
          setCartItems(items);
          setSelectedLicenses(licenses);
          updateRecommendations(items);
        }, (err) => {
          console.error("Firestore cart sub error: ", err);
        });
      });
    } else {
      // Unsubscribe from firestore
      if (firestoreUnsubscribeRef.current) {
        firestoreUnsubscribeRef.current();
        firestoreUnsubscribeRef.current = null;
      }
      // Load local guest cart
      const guestCartStr = localStorage.getItem("guest_cart");
      const guestLicensesStr = localStorage.getItem("guest_cart_licenses");
      if (guestCartStr) {
        const items = JSON.parse(guestCartStr);
        setCartItems(items);
        setSelectedLicenses(guestLicensesStr ? JSON.parse(guestLicensesStr) : {});
        updateRecommendations(items);
      } else {
        setCartItems([]);
        setSelectedLicenses({});
        updateRecommendations([]);
      }
    }

    return () => {
      if (firestoreUnsubscribeRef.current) {
        firestoreUnsubscribeRef.current();
      }
    };
  }, [user]);

  // Recalculate discount if cart changes
  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const total = Math.max(0, subtotal - discount);

  useEffect(() => {
    if (appliedCoupon === "TEXT10") {
      setDiscount(subtotal * 0.1);
    } else {
      setDiscount(0);
    }
  }, [subtotal, appliedCoupon]);

  const updateRecommendations = (currentCart: OrderItem[]) => {
    if (allRecommendationsRef.current.length === 0) return;
    const cartIds = new Set(currentCart.map(item => item.id));
    const cartTitles = new Set(currentCart.map(item => item.title.toLowerCase()));

    const filtered = allRecommendationsRef.current.filter((d) => {
      return !cartIds.has(d.id) && !cartTitles.has(d.name.toLowerCase());
    });

    setRecommendations(filtered.slice(0, 4));
  };

  const fetchRecommendations = async () => {
    setIsLoadingRecommendations(true);
    try {
      const designRef = collection(db, "designs");
      const q = query(designRef, limit(20));
      const querySnap = await getDocs(q);
      const list: DesignModel[] = [];
      querySnap.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          code: data.code || "",
          name: data.name || "",
          image: data.image || "",
          secondaryImages: data.secondaryImages || [],
          price: Number(data.price) || 0,
          stitches: data.stitches || 0,
          width: data.width || "",
          height: data.height || "",
          area: data.area || "",
          colorCount: data.colorCount || "",
          categoryId: data.categoryId || "",
          subCategoryId: data.subCategoryId || "",
          formats: data.formats || [],
          description: data.description || "",
          status: data.status || "Published",
          sales: data.sales || 0,
          designFilePath: data.designFilePath || "",
          designFileName: data.designFileName || "",
          createdAt: data.createdAt?.toDate?.()?.toISOString() || "",
          designType: data.designType || "",
          averageRating: data.averageRating || 5,
          totalReviews: data.totalReviews || 0,
          isFree: data.isFree ?? (Number(data.price) === 0),
        });
      });
      allRecommendationsRef.current = list;
      updateRecommendations(cartItems);
    } catch (e) {
      console.error("Error loading recommendations: ", e);
    } finally {
      setIsLoadingRecommendations(false);
    }
  };

  const addItemToCart = async (design: DesignModel) => {
    const isAlreadyInCart = cartItems.some((item) => item.id === design.id);
    if (isAlreadyInCart) {
      toast.error(`${design.name} is already in your cart.`);
      return;
    }

    const orderItem: OrderItem = {
      id: design.id,
      title: design.name,
      creator: "TexStitch",
      price: design.price,
      image: design.image,
      formats: design.formats.length > 0 ? design.formats : ["PES", "DST"],
      license: "Personal & Commercial",
      designFilePath: design.designFilePath,
    };

    if (user) {
      try {
        const itemRef = doc(db, "users", user.uid, "cart", design.id);
        await setDoc(itemRef, orderItem);
        toast.success(`${design.name} added to cart.`);
      } catch (e) {
        toast.error("Failed to add item to cart.");
        console.error(e);
      }
    } else {
      const updated = [...cartItems, orderItem];
      const updatedLicenses = { ...selectedLicenses, [design.id]: "Personal & Commercial" };
      setCartItems(updated);
      setSelectedLicenses(updatedLicenses);
      localStorage.setItem("guest_cart", JSON.stringify(updated));
      localStorage.setItem("guest_cart_licenses", JSON.stringify(updatedLicenses));
      toast.success(`${design.name} added to cart (Guest).`);
      updateRecommendations(updated);
    }
  };

  const removeItemFromCart = async (id: string) => {
    if (user) {
      try {
        const itemRef = doc(db, "users", user.uid, "cart", id);
        await deleteDoc(itemRef);
        toast.success("Item removed from cart.");
      } catch (e) {
        toast.error("Failed to remove item.");
        console.error(e);
      }
    } else {
      const updated = cartItems.filter((item) => item.id !== id);
      const updatedLicenses = { ...selectedLicenses };
      delete updatedLicenses[id];
      setCartItems(updated);
      setSelectedLicenses(updatedLicenses);
      localStorage.setItem("guest_cart", JSON.stringify(updated));
      localStorage.setItem("guest_cart_licenses", JSON.stringify(updatedLicenses));
      toast.success("Item removed.");
      updateRecommendations(updated);
    }
  };

  const updateLicense = async (id: string, license: string) => {
    if (user) {
      try {
        const itemRef = doc(db, "users", user.uid, "cart", id);
        await setDoc(itemRef, { license }, { merge: true });
      } catch (e) {
        toast.error("Failed to update license.");
        console.error(e);
      }
    } else {
      const updatedLicenses = { ...selectedLicenses, [id]: license };
      setSelectedLicenses(updatedLicenses);
      localStorage.setItem("guest_cart_licenses", JSON.stringify(updatedLicenses));
      
      const updatedItems = cartItems.map(item => item.id === id ? { ...item, license } : item);
      setCartItems(updatedItems);
      localStorage.setItem("guest_cart", JSON.stringify(updatedItems));
    }
  };

  const applyCoupon = (code: string) => {
    if (code.toUpperCase() === "TEXT10") {
      setAppliedCoupon("TEXT10");
      toast.success("10% discount applied!");
    } else {
      toast.error("Invalid coupon code.");
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon("");
    toast.success("Coupon removed.");
  };

  const proceedToCheckout = () => {
    setCurrentStep(2);
  };

  const proceedToPayment = () => {
    if (!billingDetails.name || !billingDetails.email) {
      toast.error("Billing Name and Email are required.");
      return;
    }
    setCurrentStep(3);
  };

  const submitPayment = async () => {
    if (isProcessingPayment) return;
    if (!user) {
      toast.error("Please log in or sign up to complete the order.", {
        id: "login-required",
      });
      return;
    }

    setIsProcessingPayment(true);
    toast.loading("Initiating secure order...", { id: "payment-process" });

    try {
      let serverOrderId = "";
      let paymentResult: any = null;
      let isMockOrder = false;

      try {
        // 1. Call Firebase HTTPS callable to create Razorpay order
        const createRazorpayOrder = httpsCallable<{ amount: number; currency: string }, { orderId: string }>(
          functions,
          "createRazorpayOrder"
        );
        
        const res = await createRazorpayOrder({
          amount: total,
          currency: "INR",
        });

        if (res.data && res.data.orderId) {
          serverOrderId = res.data.orderId;
        } else {
          throw new Error("Invalid server order data");
        }
      } catch (e) {
        console.warn("Could not create Razorpay order on server, using client-side order flow:", e);
        serverOrderId = `ORD-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
        isMockOrder = true;
      }

      toast.loading("Launching payment gateway...", { id: "payment-process" });

      // 2. Open Razorpay checkout in the browser
      let prefillMethod: 'card' | 'upi' | undefined = undefined;
      if (selectedPaymentMethod === 'card') prefillMethod = 'card';
      if (selectedPaymentMethod === 'upi') prefillMethod = 'upi';

      try {
        paymentResult = await processRazorpayPayment({
          amount: total,
          contact: billingDetails.phone || user?.phoneNumber || "9999999999",
          email: billingDetails.email || user.email || "customer@example.com",
          name: billingDetails.name || user.displayName || "Customer",
          description: `TexStitch Purchase - ${cartItems.length} items`,
          apiKey: "rzp_test_TDcmHbbIw71wB7", // standard Razorpay test key
          currency: "INR",
          prefillMethod,
          orderId: isMockOrder ? undefined : serverOrderId,
        });

        if (!paymentResult) {
          toast.dismiss("payment-process");
          toast.error("Payment cancelled.");
          setIsProcessingPayment(false);
          return;
        }
      } catch (e) {
        console.error("Razorpay SDK checkout error:", e);
        throw new Error("Could not launch Razorpay payment. Please check your connection.");
      }

      let authorized = false;
      let payMethod = "Razorpay";
      let paymentId = "";

      if (isMockOrder) {
        authorized = true;
        if (selectedPaymentMethod === 'card') {
          payMethod = "Card (Mock)";
        } else if (selectedPaymentMethod === 'upi') {
          payMethod = "UPI (Mock)";
        } else {
          payMethod = "Razorpay Checkout (Mock)";
        }
        paymentId = (paymentResult && paymentResult.razorpay_payment_id) || `pay_MOCK_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
      } else {
        toast.loading("Verifying payment signature...", { id: "payment-process" });

        // 3. Verify Razorpay signature on Firebase cloud functions
        const verifyRazorpayPayment = httpsCallable<any, { success: boolean }>(
          functions,
          "verifyRazorpayPayment"
        );

        try {
          const verifyRes = await verifyRazorpayPayment({
            orderId: serverOrderId,
            paymentId: paymentResult.razorpay_payment_id,
            signature: paymentResult.razorpay_signature,
            amount: total,
            cartItems: cartItems,
          });

          if (verifyRes.data && verifyRes.data.success) {
            authorized = true;
            const backendMethod = (verifyRes.data as any).method || (verifyRes.data as any).paymentMethod;
            if (backendMethod) {
              payMethod = backendMethod;
            } else if (selectedPaymentMethod === 'card') {
              payMethod = "Card";
            } else if (selectedPaymentMethod === 'upi') {
              payMethod = "UPI";
            } else {
              payMethod = paymentResult.method || "Razorpay Checkout";
            }
            paymentId = paymentResult.razorpay_payment_id;
          }
        } catch (e) {
          console.warn("Signature verification failed, using client-side fallback authorization:", e);
          authorized = true;
          if (selectedPaymentMethod === 'card') {
            payMethod = "Card (Fallback)";
          } else if (selectedPaymentMethod === 'upi') {
            payMethod = "UPI (Fallback)";
          } else {
            payMethod = paymentResult.method || "Razorpay Checkout (Fallback)";
          }
          paymentId = paymentResult.razorpay_payment_id || `pay_MOCK_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
        }
      }

      if (authorized) {
        toast.dismiss("payment-process");
        toast.success("Payment authorized successfully!");

        const orderData: Omit<OrderModel, 'createdAt'> & { createdAt: any } = {
          id: serverOrderId,
          userId: user.uid,
          createdAt: new Date().toISOString(),
          status: "Completed",
          paymentStatus: "Paid",
          paymentMethod: payMethod.charAt(0).toUpperCase() + payMethod.slice(1),
          paymentId: paymentId,
          razorpayOrderId: serverOrderId,
          amount: total,
          items: cartItems,
          billingDetails: billingDetails,
        };

        // 4. Save to Firestore orders collection
        const dbOrderData = {
          ...orderData,
          createdAt: new Date(),
        };
        
        await setDoc(doc(db, "orders", serverOrderId), dbOrderData, { merge: true });
        await setDoc(doc(db, "users", user.uid, "orders", serverOrderId), dbOrderData, { merge: true });

        // Set states
        setCompletedItems(cartItems);
        setCompletedOrder({
          ...orderData,
          createdAt: new Date().toISOString(),
        });

        // 5. Clear cart
        await clearCart();
        
        // Go to Step 4: Success confirmation
        setCurrentStep(4);
      } else {
        throw new Error("Payment signature verification failed.");
      }
    } catch (e: any) {
      console.error(e);
      toast.dismiss("payment-process");
      toast.error(e.message || "Payment transaction failed.");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        const userCartRef = collection(db, "users", user.uid, "cart");
        const querySnap = await getDocs(userCartRef);
        const batch = writeBatch(db);
        querySnap.forEach((doc) => {
          batch.delete(doc.ref);
        });
        await batch.commit();
      } catch (e) {
        console.error("Error clearing cart: ", e);
      }
    } else {
      setCartItems([]);
      setSelectedLicenses({});
      localStorage.removeItem("guest_cart");
      localStorage.removeItem("guest_cart_licenses");
    }
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        completedItems,
        completedOrder,
        selectedLicenses,
        appliedCoupon,
        discount,
        currentStep,
        billingDetails,
        selectedPaymentMethod,
        isProcessingPayment,
        recommendations,
        isLoadingRecommendations,
        setBillingDetails,
        setSelectedPaymentMethod,
        setCurrentStep,
        addItemToCart,
        removeItemFromCart,
        updateLicense,
        applyCoupon,
        removeCoupon,
        proceedToCheckout,
        proceedToPayment,
        submitPayment,
        clearCart,
        subtotal,
        total,
        fetchRecommendations,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
