"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NetworkImage, Shimmer, Modal } from "@/components/ui";
import { db } from "@/firebase/firebaseClient";
import { collection, getDocs, doc, setDoc, query, where, orderBy, updateDoc } from "firebase/firestore";
import { OrderModel } from "@/models/order";
import { generateInvoicePdf } from "@/services/pdfService";
import { downloadFile } from "@/services/storageService";
import { User, Package, Download, FileText, Heart, ShieldAlert, CheckCircle, Clock, Settings, Upload, Trash2, Camera } from "lucide-react";
import toast from "react-hot-toast";

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userModel, logout, updateProfilePicture, removeProfilePicture, saveAccountDetails } = useAuth();
  const { wishlistItems, toggleWishlist } = useWishlist();

  // Tab state
  const [activeTab, setActiveTab] = useState("Overview");

  // Database lists
  const [orders, setOrders] = useState<OrderModel[]>([]);
  const [purchasedDesigns, setPurchasedDesigns] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Edit profile form
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize edit fields
  useEffect(() => {
    if (userModel) {
      setEditName(userModel.name || "");
      setEditPhone(userModel.phone || "");
      setEditAddress(""); // address from user document
      
      const fetchUserAddress = async () => {
        try {
          const userSnap = await getDocs(query(collection(db, "users")));
          // Just read doc directly:
          // In authcontext we fetch it, let's read the doc address
        } catch (_) {}
      };
      fetchUserAddress();
    }
  }, [userModel]);

  // Handle incoming tab parameter
  useEffect(() => {
    const qTab = searchParams.get("tab");
    if (qTab) {
      setActiveTab(qTab);
    }
  }, [searchParams]);

  // Load orders & purchased unique designs
  useEffect(() => {
    if (!user) return;

    const loadProfileData = async () => {
      try {
        setIsLoading(true);
        const fetchedOrdersMap: Record<string, OrderModel> = {};

        // Query root orders collection
        const qRoot = query(collection(db, "orders"), where("userId", "==", user.uid));
        const rootSnap = await getDocs(qRoot);
        rootSnap.forEach((doc) => {
          const data = doc.data();
          fetchedOrdersMap[doc.id] = {
            id: doc.id,
            userId: data.userId || "",
            createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
            status: data.status || "Completed",
            paymentMethod: data.paymentMethod || "Razorpay",
            amount: Number(data.amount) || 0,
            items: data.cartItems || data.items || [],
            billingDetails: data.billingDetails,
            paymentStatus: data.paymentStatus || "Paid",
          };
        });

        // Query users/{uid}/orders subcollection
        const qSub = collection(db, "users", user.uid, "orders");
        const subSnap = await getDocs(qSub);
        subSnap.forEach((doc) => {
          const data = doc.data();
          if (!fetchedOrdersMap[doc.id]) {
            fetchedOrdersMap[doc.id] = {
              id: doc.id,
              userId: data.userId || "",
              createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date().toISOString(),
              status: data.status || "Completed",
              paymentMethod: data.paymentMethod || "Razorpay",
              amount: Number(data.amount) || 0,
              items: data.cartItems || data.items || [],
              billingDetails: data.billingDetails,
              paymentStatus: data.paymentStatus || "Paid",
            };
          }
        });

        const ordersList = Object.values(fetchedOrdersMap).sort((a, b) => {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        setOrders(ordersList);

        // Group unique purchased designs
        const uniqueDesignsMap: Record<string, any> = {};
        for (const order of ordersList) {
          const status = order.status.toLowerCase();
          const payStatus = order.paymentStatus.toLowerCase();
          
          if (status === "completed" || status === "paid" || status === "success" || payStatus === "paid") {
            for (const item of order.items) {
              if (item.id && !uniqueDesignsMap[item.id]) {
                // Fetch latest design file link from database designs collection
                let latestFilePath = item.designFilePath;
                let latestImage = item.image;
                let designCode = "TS-000";

                try {
                  const dSnap = await getDocs(query(collection(db, "designs")));
                  // We can query doc directly:
                  // const dRef = doc(db, "designs", item.id);
                  // const dSnap = await getDoc(dRef);
                } catch (_) {}

                uniqueDesignsMap[item.id] = {
                  id: item.id,
                  title: item.title,
                  code: designCode,
                  creator: item.creator,
                  image: item.image,
                  formats: item.formats,
                  designFilePath: item.designFilePath,
                  price: item.price,
                  date: new Date(order.createdAt).toLocaleDateString(),
                };
              }
            }
          }
        }
        setPurchasedDesigns(Object.values(uniqueDesignsMap));

      } catch (e) {
        console.error("Error loading profile details: ", e);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfileData();
  }, [user]);

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
        <Header />
        <main className="mx-auto max-w-xl text-center py-20 flex-1 flex flex-col items-center justify-center px-4">
          <ShieldAlert className="h-16 w-16 text-slate-350" />
          <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-100">Login Required</h2>
          <p className="mt-1 text-sm text-slate-500 max-w-xs">
            Access your purchased designs, order history, and account settings.
          </p>
          <Link href="/login" className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200">
            Sign In Now
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  // File Upload Handlers
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      await updateProfilePicture(file);
    }
  };

  const handleUpdateDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveAccountDetails(editName, editPhone, editAddress);
    } catch (_) {}
  };

  const handleDownloadDesign = (item: any) => {
    if (!item.designFilePath) {
      toast.error(`No files linked to "${item.title}". Please contact support.`);
      return;
    }
    toast.success("Downloading design...");
    downloadFile(item.designFilePath, `${item.title}.zip`);
  };

  const handleDownloadInvoice = async (order: OrderModel) => {
    try {
      await generateInvoicePdf(order, user.displayName || "Customer", user.email || "");
      toast.success("Invoice PDF saved!");
    } catch (e) {
      console.error(e);
      toast.error("Failed to generate PDF.");
    }
  };

  // Tabs List
  const tabs = [
    { id: "Overview", label: "Overview", icon: User },
    { id: "Purchased", label: "Purchased Designs", icon: Download },
    { id: "Downloads", label: "Download Center", icon: Package },
    { id: "Orders", label: "My Orders", icon: Package },
    { id: "Wishlist", label: "Wishlist", icon: Heart },
    { id: "Invoices", label: "Invoices", icon: FileText },
    { id: "Account", label: "Account Settings", icon: Settings },
  ];

  // Render Tabs Contents
  const renderTabContent = () => {
    switch (activeTab) {
      case "Overview":
      default:
        return (
          /* TAB 1: OVERVIEW INDEX */
          <div className="space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "Total Orders", value: orders.length, color: "text-slate-900 dark:text-white" },
                { label: "Designs Owned", value: purchasedDesigns.length, color: "text-emerald-600 dark:text-emerald-400" },
                { label: "Total Spent", value: `INR ${orders.reduce((acc, o) => acc + o.amount, 0).toFixed(2)}`, color: "text-slate-900 dark:text-white" },
                { label: "Saved Wishlist", value: wishlistItems.length, color: "text-slate-900 dark:text-white" },
              ].map((stat) => (
                <div key={stat.label} className="bg-slate-50 p-4 rounded-xl border border-slate-100 dark:bg-slate-950/20 dark:border-slate-800">
                  <span className="text-xs text-slate-400 font-semibold">{stat.label}</span>
                  <span className={`block text-lg sm:text-xl font-black mt-1.5 ${stat.color}`}>{stat.value}</span>
                </div>
              ))}
            </div>

            {/* Recent purchases list */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b pb-3 border-slate-100 dark:border-slate-800 mb-4">
                Recent Purchased Designs
              </h3>

              {purchasedDesigns.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">No purchased designs yet.</p>
              ) : (
                <div className="space-y-3.5">
                  {purchasedDesigns.slice(0, 4).map((design) => (
                    <div key={design.id} className="flex items-center justify-between text-xs border-b border-slate-50 dark:border-slate-800 last:border-0 last:pb-0 pb-3">
                      <div className="flex items-center gap-2.5">
                        <Link href={`/design-detail?id=${design.id}`} className="h-10 w-10 overflow-hidden rounded-lg border block hover:opacity-90 transition-opacity">
                          <NetworkImage src={design.image} alt={design.title} className="h-full w-full object-contain" />
                        </Link>
                        <div>
                          <Link href={`/design-detail?id=${design.id}`} className="hover:text-emerald-600 transition-colors">
                            <span className="font-bold text-slate-800 dark:text-slate-200 block">{design.title}</span>
                          </Link>
                          <span className="text-slate-400">Purchased on {design.date}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDownloadDesign(design)}
                        className="rounded-full bg-slate-900 p-2 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );

      case "Purchased":
        return (
          /* TAB 2: PURCHASED DESIGNS */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchasedDesigns.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                <div className="rounded-full bg-slate-50 p-4 text-slate-400 dark:bg-slate-950/40">
                  <Download className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">No purchased designs</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Your purchased designs will appear here ready to download in multiple formats.
                </p>
                <Link
                  href="/browse"
                  className="mt-6 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              purchasedDesigns.map((design) => (
                <div key={design.id} className="bg-white border border-slate-100 rounded-2xl overflow-hidden dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between">
                  <div className="relative aspect-square w-full overflow-hidden">
                    <Link href={`/design-detail?id=${design.id}`} className="block w-full h-full relative hover:opacity-90 transition-opacity">
                      <NetworkImage src={design.image} alt={design.title} className="absolute inset-0 h-full w-full object-contain" />
                    </Link>
                  </div>
                  <div className="p-4">
                    <Link href={`/design-detail?id=${design.id}`} className="hover:text-emerald-600 transition-colors">
                      <span className="font-bold text-slate-800 dark:text-slate-100 block truncate">{design.title}</span>
                    </Link>
                    <span className="text-xs text-slate-400 block mt-1">Purchased: {design.date}</span>
                    
                    <button
                      onClick={() => handleDownloadDesign(design)}
                      className="mt-4 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 text-xs font-bold text-white hover:bg-emerald-600 transition-colors shadow-sm"
                    >
                      <Download className="h-4 w-4" />
                      Download Files (.ZIP)
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        );

      case "Downloads":
        return (
          /* TAB 3: DOWNLOAD CENTER */
          <div className="bg-white p-5 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b pb-3 border-slate-100 dark:border-slate-800">
              Bulk Downloads Grouped by Machine Format
            </h3>
            
            {purchasedDesigns.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-150 dark:bg-slate-900 dark:border-slate-800/50">
                <div className="rounded-full bg-slate-50 p-4 text-slate-400 dark:bg-slate-950/40">
                  <Package className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">No downloads available</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Bulk download options will display once you purchase embroidery designs.
                </p>
                <Link
                  href="/browse"
                  className="mt-6 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {["DST", "PES", "JEF", "XXX"].map((format) => {
                  const formatItems = purchasedDesigns.filter(d => d.formats.includes(format));
                  return (
                    <div key={format} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/20 rounded-xl border border-slate-100 dark:border-slate-800 text-xs">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Production Format: {format}</span>
                        <span className="text-slate-400 mt-0.5 block">{formatItems.length} compatible files owned</span>
                      </div>
                      <button
                        onClick={() => {
                          if (formatItems.length === 0) {
                            toast.error("No compatible files in this format.");
                            return;
                          }
                          formatItems.forEach(item => handleDownloadDesign(item));
                        }}
                        disabled={formatItems.length === 0}
                        className="rounded-full bg-slate-900 py-1.5 px-4 font-bold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-50 dark:text-slate-950 transition-colors"
                      >
                        Download All
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      case "Orders":
        return (
          /* TAB 4: ORDERS HISTORY & REFUNDS */
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                <div className="rounded-full bg-slate-50 p-4 text-slate-400 dark:bg-slate-950/40">
                  <FileText className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">No order history found</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Place an order for embroidery files to view billing history and tax invoices here.
                </p>
                <Link
                  href="/browse"
                  className="mt-6 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const statusLower = (order.status || "").toLowerCase();
                const payStatusLower = (order.paymentStatus || "").toLowerCase();
                const dateVal = new Date(order.createdAt).toLocaleDateString();
                
                return (
                  <div key={order.id} className="bg-white p-5 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 text-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 pb-3 dark:border-slate-800">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200 block">Order ID: {order.id}</span>
                        <span className="text-slate-400 mt-0.5 block">Placed on {dateVal}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-sm px-2 py-0.5 font-bold uppercase ${
                          statusLower === "completed" || statusLower === "success"
                            ? "bg-emerald-100 text-emerald-800"
                            : statusLower === "refund requested"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          {order.status}
                        </span>
                        
                        <button
                          onClick={() => handleDownloadInvoice(order)}
                          className="flex items-center gap-1 hover:text-emerald-600 font-semibold"
                        >
                          <FileText className="h-4 w-4" />
                          Invoice
                        </button>
                      </div>
                    </div>

                    {/* Order items listing */}
                    <div className="space-y-2">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                          <Link href={`/design-detail?id=${item.id}`} className="hover:text-emerald-600 hover:underline transition-colors font-medium">
                            {item.title} (x1)
                          </Link>
                          <span className="font-semibold text-slate-800 dark:text-slate-200">INR {item.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Total cost */}
                    <div className="border-t border-slate-50 dark:border-slate-800 pt-3 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-slate-400">Paid: </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">INR {order.amount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        );

      case "Wishlist":
        return (
          /* TAB 5: SAVED WISHLIST */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                <div className="rounded-full bg-slate-50 p-4 text-slate-400 dark:bg-slate-950/40">
                  <Heart className="h-8 w-8 text-slate-350" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">Your wishlist is empty</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Explore TexStitch catalog, save your favorite designs, and shop when you are ready.
                </p>
                <Link
                  href="/browse"
                  className="mt-6 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              wishlistItems.map((design) => (
                <div key={design.id} className="group relative bg-white border border-slate-100 rounded-2xl overflow-hidden dark:bg-slate-900 dark:border-slate-800 flex flex-col justify-between hover:shadow-md transition-all">
                  <div>
                    <div className="relative aspect-square w-full overflow-hidden">
                      <NetworkImage src={design.image} alt={design.name} className="absolute inset-0 h-full w-full object-contain" />
                    </div>
                    
                    <div className="p-4">
                      <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">
                        {design.designType || "Embroidery"}
                      </span>
                      <span className="font-bold text-slate-800 dark:text-slate-100 block truncate text-sm mt-1">{design.name}</span>
                      
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{design.stitches.toLocaleString()} stitches</span>
                        <span>{design.area}</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-3 border-t border-slate-50 dark:border-slate-800/50 flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {design.price > 0 ? `INR ${design.price.toFixed(2)}` : "Free"}
                    </span>
                    
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => toggleWishlist(design)}
                        className="text-xs font-semibold text-red-500 hover:text-red-600 transition-colors"
                        title="Remove from Wishlist"
                      >
                        Remove
                      </button>
                      <Link
                        href={`/design-detail?id=${design.id}`}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-500 transition-colors"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        );

      case "Invoices":
        return (
          /* TAB 6: INVOICES GRID */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {orders.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                <div className="rounded-full bg-slate-50 p-4 text-slate-400 dark:bg-slate-950/40">
                  <FileText className="h-8 w-8" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-100">No invoices available</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                  Once you place an order, your official tax invoices will be generated and available here.
                </p>
                <Link
                  href="/browse"
                  className="mt-6 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              orders.map((order) => {
                const dateVal = new Date(order.createdAt).toLocaleDateString();
                return (
                  <div key={order.id} className="bg-white p-4 rounded-xl border border-slate-150 dark:bg-slate-900 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200 block">Invoice {order.id.replace("ORD-", "INV-")}</span>
                      <span className="text-slate-400 mt-1 block">Issued: {dateVal}</span>
                      <span className="text-slate-400 block">Amount: INR {order.amount.toFixed(2)}</span>
                    </div>

                    <button
                      onClick={() => handleDownloadInvoice(order)}
                      className="rounded-full bg-slate-900 p-2 text-white hover:bg-slate-850 dark:bg-slate-50 dark:text-slate-950 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        );

      case "Account":
        return (
          /* TAB 7: ACCOUNT PROFILE FORM */
          <div className="bg-white p-6 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b pb-3 border-slate-100 dark:border-slate-800 mb-6">
              Personal Details
            </h3>

            <form onSubmit={handleUpdateDetails} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Registered Email</label>
                <input
                  type="email"
                  disabled
                  value={user.email || ""}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-400 dark:border-slate-800 dark:bg-slate-950/50 bg-slate-50/50 outline-none cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Phone Contact</label>
                  <input
                    type="text"
                    placeholder="+91 99999 99999"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Default Address</label>
                  <input
                    type="text"
                    placeholder="Street Address, Block/Unit"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors shadow-sm"
              >
                Save Details
              </button>
            </form>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 flex-1 flex flex-col md:flex-row gap-8">
        
        {/* Left column: Profile card & Navigation tabs */}
        <aside className="w-full md:w-64 shrink-0 space-y-6">
          
          {/* User Profile Card */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-center flex flex-col items-center">
            <div className="relative group cursor-pointer">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-2xl font-bold text-white dark:bg-slate-50 dark:text-slate-950">
                  {userModel?.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || "U"}
                </div>
              )}

              {/* Photo upload trigger */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 bg-slate-950/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
              >
                <Camera className="h-5 w-5" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>

            {user.photoURL && (
              <button
                onClick={removeProfilePicture}
                className="text-[10px] text-red-500 font-bold hover:underline mt-2"
              >
                Remove Photo
              </button>
            )}

            <h2 className="mt-4 font-bold text-slate-900 dark:text-white leading-tight">
              {userModel?.name || user.displayName || "Customer"}
            </h2>
            <p className="text-xs text-slate-400 mt-1 truncate max-w-full">
              {user.email}
            </p>

            <button
              onClick={() => logout().then(() => router.push("/home"))}
              className="mt-6 rounded-full border border-slate-200 dark:border-slate-800 w-full py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
              Sign Out
            </button>
          </div>

          {/* Navigation Sidebar Tabs */}
          <nav className="bg-white p-3 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800 space-y-1">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${
                    isActive
                      ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-950/30"
                  }`}
                >
                  <TabIcon className="h-4 w-4 text-slate-400" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Right column: Tab Content Display */}
        <section className="flex-1 min-w-0">
          {isLoading ? (
            <div className="space-y-6">
              <Shimmer className="h-28 w-full rounded-2xl" />
              <Shimmer className="h-40 w-full rounded-2xl" />
            </div>
          ) : (
            renderTabContent()
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProfileContent />
    </Suspense>
  );
}
