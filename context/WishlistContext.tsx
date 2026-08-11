"use client";

import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { useAuth } from "./AuthContext";
import { db } from "@/firebase/firebaseClient";
import { collection, doc, onSnapshot, setDoc, deleteDoc, writeBatch, getDocs } from "firebase/firestore";
import { DesignModel } from "@/models/design";
import toast from "react-hot-toast";

interface WishlistContextType {
  wishlistItems: DesignModel[];
  isWishlisted: (id: string) => boolean;
  toggleWishlist: (design: DesignModel) => Promise<void>;
  clearWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [wishlistItems, setWishlistItems] = useState<DesignModel[]>([]);
  const firestoreUnsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (user) {
      // Sync guest wishlist
      const syncWishlist = async () => {
        try {
          const guestWishlistStr = localStorage.getItem("guest_wishlist");
          if (guestWishlistStr) {
            const guestWishlist: DesignModel[] = JSON.parse(guestWishlistStr);
            const batch = writeBatch(db);
            const userWishlistRef = collection(db, "users", user.uid, "wishlist");
            
            for (const item of guestWishlist) {
              const docRef = doc(userWishlistRef, item.id);
              batch.set(docRef, item);
            }
            await batch.commit();
            localStorage.removeItem("guest_wishlist");
          }
        } catch (e) {
          console.error("Error syncing guest wishlist: ", e);
        }
      };

      syncWishlist().then(() => {
        // Subscribe to Firestore wishlist
        const userWishlistRef = collection(db, "users", user.uid, "wishlist");
        firestoreUnsubscribeRef.current = onSnapshot(userWishlistRef, (snapshot) => {
          const items: DesignModel[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            items.push({
              id: d.id,
              code: data.code || "",
              name: data.name || data.title || "",
              image: data.image || data.imageUrl || "",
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
              createdAt: data.createdAt || "",
              designType: data.designType || "",
              averageRating: data.averageRating || 5,
              totalReviews: data.totalReviews || 0,
              isFree: data.isFree ?? (Number(data.price) === 0),
            });
          });
          setWishlistItems(items);
        }, (err) => {
          console.error("Firestore wishlist sub error: ", err);
        });
      });
    } else {
      // Unsubscribe
      if (firestoreUnsubscribeRef.current) {
        firestoreUnsubscribeRef.current();
        firestoreUnsubscribeRef.current = null;
      }
      // Load local guest wishlist
      const guestWishlistStr = localStorage.getItem("guest_wishlist");
      if (guestWishlistStr) {
        setWishlistItems(JSON.parse(guestWishlistStr));
      } else {
        setWishlistItems([]);
      }
    }

    return () => {
      if (firestoreUnsubscribeRef.current) {
        firestoreUnsubscribeRef.current();
      }
    };
  }, [user]);

  const isWishlisted = (id: string) => {
    return wishlistItems.some((item) => item.id === id);
  };

  const toggleWishlist = async (design: DesignModel) => {
    const isSaved = isWishlisted(design.id);

    if (user) {
      try {
        const itemRef = doc(db, "users", user.uid, "wishlist", design.id);
        if (isSaved) {
          await deleteDoc(itemRef);
          toast.success(`${design.name} removed from Wishlist.`);
        } else {
          await setDoc(itemRef, design);
          toast.success(`${design.name} added to Wishlist.`);
        }
      } catch (e) {
        toast.error("Failed to update wishlist.");
        console.error(e);
      }
    } else {
      let updated: DesignModel[] = [];
      if (isSaved) {
        updated = wishlistItems.filter((item) => item.id !== design.id);
        toast.success(`${design.name} removed from Wishlist (Guest).`);
      } else {
        updated = [...wishlistItems, design];
        toast.success(`${design.name} added to Wishlist (Guest).`);
      }
      setWishlistItems(updated);
      localStorage.setItem("guest_wishlist", JSON.stringify(updated));
    }
  };

  const clearWishlist = async () => {
    if (user) {
      try {
        const userWishlistRef = collection(db, "users", user.uid, "wishlist");
        const querySnap = await getDocs(userWishlistRef);
        const batch = writeBatch(db);
        querySnap.forEach((doc) => {
          batch.delete(doc.ref);
        });
        await batch.commit();
        toast.success("Wishlist cleared.");
      } catch (e) {
        toast.error("Failed to clear wishlist.");
        console.error(e);
      }
    } else {
      setWishlistItems([]);
      localStorage.removeItem("guest_wishlist");
      toast.success("Wishlist cleared.");
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, isWishlisted, toggleWishlist, clearWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};
