"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "@/firebase/firebaseClient";
import { DesignModel } from "@/models/design";
import { CategoryModel } from "@/models/category";
import { BannerModel } from "@/models/banner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NetworkImage, Shimmer } from "@/components/ui";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { downloadFile } from "@/services/storageService";
import { Search, ShoppingCart, Heart, ChevronLeft, ChevronRight, Check, Download } from "lucide-react";
import toast from "react-hot-toast";

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { addItemToCart, cartItems } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Data State
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [bestsellingDesigns, setBestsellingDesigns] = useState<DesignModel[]>([]);
  const [newArrivals, setNewArrivals] = useState<DesignModel[]>([]);
  const [banners, setBanners] = useState<BannerModel[]>([]);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [heroSearch, setHeroSearch] = useState("");

  // Bestsellers Filter tabs
  const [bestsellerTabs, setBestsellerTabs] = useState<string[]>(["All"]);
  const [selectedTab, setSelectedTab] = useState("All");

  // Banner slider state
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  // Fetch user's purchased designs
  useEffect(() => {
    const fetchPurchasedDesigns = async () => {
      if (!user) {
        setPurchasedIds([]);
        return;
      }
      try {
        const ordersSnap = await getDocs(query(collection(db, "orders"), where("userId", "==", user.uid)));
        const ids: string[] = [];
        ordersSnap.forEach((doc) => {
          const data = doc.data();
          const status = (data.status || "").toLowerCase();
          const payStatus = (data.paymentStatus || "").toLowerCase();
          if (status === "completed" || status === "paid" || payStatus === "paid" || status === "success") {
            const items = data.cartItems || data.items || [];
            items.forEach((item: any) => {
              if (item.id) ids.push(item.id);
            });
          }
        });
        setPurchasedIds(ids);
      } catch (err) {
        console.error("Error loading purchased designs list:", err);
      }
    };
    fetchPurchasedDesigns();
  }, [user]);

  const handleDownload = async (design: DesignModel, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!design.designFilePath) {
      toast.error("No design file is linked. Please contact support.");
      return;
    }
    toast.success("Download started!");
    try {
      await downloadFile(design.designFilePath, `${design.name}.zip`);
    } catch (err) {
      console.error("Download failed:", err);
      toast.error("Download failed. Please try again.");
    }
  };

  useEffect(() => {
    const loadHomeData = async () => {
      setIsLoading(true);

      // 1. Fetch categories & subcategories concurrently
      try {
        const catSnap = await getDocs(collection(db, "categories"));
        const tempCategories = await Promise.all(
          catSnap.docs.map(async (doc) => {
            const data = doc.data();
            let subs: any[] = [];
            
            try {
              const subSnap = await getDocs(collection(db, "categories", doc.id, "subcategories"));
              subs = subSnap.docs.map((sDoc) => ({
                id: sDoc.id,
                name: sDoc.data().name || "",
                imageUrl: sDoc.data().imageUrl || "",
              }));
            } catch (subErr) {
              console.error(`Error loading subcategories for ${doc.id}:`, subErr);
            }

            return {
              id: doc.id,
              name: data.name || "",
              imageUrl: data.imageUrl || "",
              subCategories: subs,
            };
          })
        );
        setCategories(tempCategories);

        if (tempCategories.length > 0) {
          const tabs = ["All"];
          tempCategories.forEach((cat) => {
            const shortTitle = cat.name.split(" ")[0].replace("&", "").trim();
            if (shortTitle && !tabs.includes(shortTitle)) {
              tabs.push(shortTitle);
            }
          });
          setBestsellerTabs(tabs);
        }
      } catch (e) {
        console.error("Error loading categories: ", e);
      }

      // 2. Fetch banners
      try {
        const bannerQuery = query(
          collection(db, "banners"),
          where("isActive", "==", true),
          orderBy("createdAt", "desc")
        );
        const bannerSnap = await getDocs(bannerQuery);
        const tempBanners: BannerModel[] = [];
        bannerSnap.forEach((doc) => {
          const data = doc.data();
          tempBanners.push({
            id: doc.id,
            title: data.title || "",
            subtitle: data.subtitle || "",
            imageUrl: data.imageUrl || "",
            linkUrl: data.linkUrl || "",
            isActive: data.isActive || true,
          });
        });
        setBanners(tempBanners);
      } catch (e) {
        console.error("Error loading banners: ", e);
      }

      // 3. Fetch designs (bestsellers and new arrivals with limits to optimize data payload)
      try {
        const bestsellingQuery = query(
          collection(db, "designs"),
          orderBy("sales", "desc"),
          limit(50)
        );
        const newArrivalsQuery = query(
          collection(db, "designs"),
          orderBy("createdAt", "desc"),
          limit(30)
        );

        const [bestsellingSnap, newArrivalsSnap] = await Promise.all([
          getDocs(bestsellingQuery),
          getDocs(newArrivalsQuery),
        ]);

        const mapDocToDesign = (doc: any): DesignModel => {
          const data = doc.data();
          return {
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
          };
        };

        const bestsellingList = bestsellingSnap.docs
          .map(mapDocToDesign)
          .filter(d => d.status === "Published" && d.code && d.code !== "undefined" && d.code !== "-" && d.name && d.name !== "undefined" && d.name !== "-");

        const newArrivalsList = newArrivalsSnap.docs
          .map(mapDocToDesign)
          .filter(d => d.status === "Published" && d.code && d.code !== "undefined" && d.code !== "-" && d.name && d.name !== "undefined" && d.name !== "-");

        setBestsellingDesigns(bestsellingList);
        setNewArrivals(newArrivalsList.slice(0, 8));
      } catch (e) {
        console.error("Error loading designs: ", e);
      }

      setIsLoading(false);
    };

    loadHomeData();
  }, []);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      router.push(`/browse?search=${encodeURIComponent(heroSearch.trim())}`);
    }
  };

  const getFilteredBestsellers = () => {
    if (selectedTab === "All") {
      return bestsellingDesigns.slice(0, 8);
    }
    return bestsellingDesigns
      .filter((design) => {
        const cat = categories.find((c) => c.id === design.categoryId);
        const catName = cat?.name || "";
        return catName.toLowerCase().includes(selectedTab.toLowerCase());
      })
      .slice(0, 8);
  };

  const nextBanner = () => {
    if (banners.length > 0) {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }
  };

  const prevBanner = () => {
    if (banners.length > 0) {
      setCurrentBannerIndex((prev) => (prev - 1 + banners.length) % banners.length);
    }
  };

  // Carousel auto slide
  useEffect(() => {
    if (banners.length > 1) {
      const timer = setInterval(nextBanner, 6000);
      return () => clearInterval(timer);
    }
  }, [banners]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      {/* Hero Section */}
      <section 
        className="relative overflow-hidden bg-primary text-white py-20 px-4 sm:px-6 lg:px-8"
        style={{
          backgroundImage: "linear-gradient(rgba(22, 156, 143, 0.85), rgba(22, 156, 143, 0.85)), url('/assets/png/vector_image.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundBlendMode: "multiply",
        }}
      >
        <div className="relative mx-auto max-w-4xl text-center flex flex-col items-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Premium Embroidery Designs
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-300">
            Find and download verified high-quality stitch packages for your embroidery business.
          </p>

          {/* Hero Search */}
          <form
            onSubmit={handleHeroSearchSubmit}
            className="mt-8 flex w-full max-w-xl items-center rounded-full bg-white p-1.5 shadow-2xl dark:bg-slate-900 border border-slate-700/50"
          >
            <input
              type="text"
              placeholder="Floral, geometric, borders, monograms..."
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              className="flex-1 bg-transparent px-4 py-2.5 text-slate-900 outline-none dark:text-slate-100 placeholder-slate-400 text-sm"
            />
            <button
              type="submit"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>

          {/* Formats Tags */}
          <div className="mt-6 flex flex-wrap justify-center items-center gap-2 text-xs text-slate-400">
            <span>Supported Formats:</span>
            {["EMB", "DST", "JEF", "PES", "VIP", "PEC", "VP3", "XXX", "HUS", "SEW", "DHP"].map((fmt) => (
              <span key={fmt} className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-300 font-semibold">
                {fmt}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Promos Carousel */}
      {banners.length > 0 && (
        <section className="mx-auto mt-8 w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900 w-full h-48 sm:h-72 lg:h-80 xl:h-96 2xl:h-[400px] shadow-md">
            {banners[currentBannerIndex].linkUrl ? (
              <Link href={banners[currentBannerIndex].linkUrl} className="block w-full h-full">
                <NetworkImage
                  src={banners[currentBannerIndex].imageUrl}
                  alt={banners[currentBannerIndex].title}
                  className="w-full h-full object-cover"
                />
              </Link>
            ) : (
              <NetworkImage
                src={banners[currentBannerIndex].imageUrl}
                alt={banners[currentBannerIndex].title}
                className="w-full h-full object-cover"
              />
            )}

            {/* Slider Navigation */}
            {banners.length > 1 && (
              <>
                <button
                  onClick={prevBanner}
                  className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/60 p-2 text-white hover:bg-slate-950 transition-colors z-10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={nextBanner}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-slate-900/60 p-2 text-white hover:bg-slate-950 transition-colors z-10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="mx-auto mt-12 w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Shop by Category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
          {isLoading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center p-4">
                  <Shimmer className="h-20 w-20 rounded-full" />
                  <Shimmer className="mt-3 h-4 w-16" />
                </div>
              ))
            : categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/browse?category=${encodeURIComponent(cat.id)}`}
                  className="flex flex-col items-center rounded-2xl bg-white p-4 text-center hover:shadow-md border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50 hover:-translate-y-0.5 transition-all"
                >
                  <div className="h-16 w-16 overflow-hidden rounded-full border border-slate-100 dark:border-slate-800">
                    <NetworkImage src={cat.imageUrl} alt={cat.name} className="h-full w-full object-cover" />
                  </div>
                  <span className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {cat.name}
                  </span>
                </Link>
              ))}
        </div>
      </section>

      {/* Bestselling Designs */}
      <section className="mx-auto mt-16 w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Bestselling Designs</h2>
          
          {/* Tabs */}
          <div className="mt-4 sm:mt-0 flex flex-wrap gap-2">
            {bestsellerTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`rounded-full px-4 py-1 text-xs font-semibold transition-colors ${
                  selectedTab === tab
                    ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Bestseller Grid */}
        {!isLoading && getFilteredBestsellers().length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-200/60 dark:bg-slate-900 dark:border-slate-800/50 shadow-sm">
            <span className="text-4xl mb-3 animate-pulse">✨</span>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Bestselling Designs Found</h3>
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 max-w-sm">
              We couldn't find any bestselling designs in the "{selectedTab}" category right now. Explore another category or show all designs!
            </p>
            <button
              onClick={() => setSelectedTab("All")}
              className="mt-6 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors shadow-sm"
            >
              Show All Designs
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {isLoading
              ? Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <Shimmer className="aspect-square w-full rounded-xl" />
                    <Shimmer className="mt-4 h-4 w-2/3" />
                    <Shimmer className="mt-2 h-3.5 w-1/3" />
                  </div>
                ))
              : getFilteredBestsellers().map((design) => {
                  const inCart = cartItems.some((item) => item.id === design.id);
                  const canDownload = design.isFree || design.price === 0;
                  return (
                    <div
                      key={design.id}
                      className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white border ${
                        inCart
                          ? "border-emerald-500/40 shadow-emerald-500/5 shadow-md ring-1 ring-emerald-500/20"
                          : "border-slate-100 dark:border-slate-800/50"
                      } dark:bg-slate-900 hover:shadow-lg transition-all`}
                    >
                      {/* Thumbnail */}
                      <Link href={`/design-detail?id=${design.id}`} className="relative aspect-square w-full overflow-hidden block">
                        <NetworkImage
                          src={design.image}
                          alt={design.name}
                          className="absolute inset-0 h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute left-3 top-3 rounded bg-slate-950/70 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                          {design.code}
                        </span>
                        {inCart && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm border border-emerald-400/40">
                            <Check className="h-3 w-3 stroke-[3]" />
                            In Cart
                          </span>
                        )}
                      </Link>

                      {/* Meta info */}
                      <div className="flex flex-1 flex-col p-4">
                        <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                          {design.designType || "Embroidery"}
                        </span>
                        <Link
                          href={`/design-detail?id=${design.id}`}
                          className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1"
                        >
                          {design.name}
                        </Link>

                        <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                          <span>{design.stitches.toLocaleString()} stitches</span>
                          <span>{design.area}</span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-slate-50 dark:border-slate-800/50 pt-3">
                          <span className="text-base font-extrabold text-slate-900 dark:text-white">
                            {design.price > 0 ? `INR ${design.price.toFixed(2)}` : "Free"}
                          </span>
                          
                          {/* Actions */}
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => toggleWishlist(design)}
                              className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Heart
                                className={`h-4.5 w-4.5 ${
                                  isWishlisted(design.id) ? "fill-red-500 text-red-500" : ""
                                }`}
                              />
                            </button>

                            {canDownload ? (
                              <button
                                onClick={(e) => handleDownload(design, e)}
                                className="rounded-full p-2 bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                                title="Download design files directly"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                            ) : inCart ? (
                              <Link
                                href="/cart"
                                className="rounded-full px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all hover:scale-105 active:scale-95"
                                title="In Cart — View Cart"
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                <span>Go to Cart</span>
                              </Link>
                            ) : (
                              <button
                                onClick={() => addItemToCart(design)}
                                className="rounded-full p-2 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-all hover:scale-105 active:scale-95 shadow-sm"
                                title="Add to cart"
                              >
                                <ShoppingCart className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
          </div>
        )}
      </section>

      {/* New Arrivals */}
      <section className="mx-auto mt-20 mb-20 w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
          New Arrivals
        </h2>

        {!isLoading && newArrivals.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center py-16 px-4 text-center rounded-3xl bg-white border border-slate-200/60 dark:bg-slate-900 dark:border-slate-800/50 shadow-sm">
            <span className="text-4xl mb-3 animate-pulse">✨</span>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No New Arrivals Found</h3>
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 max-w-sm">
              We couldn't find any new arrival designs right now. Please check back later!
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
            {isLoading
              ? Array.from({ length: 8 }).map((_, idx) => (
                  <div key={idx} className="flex flex-col rounded-2xl bg-white p-4 border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                    <Shimmer className="aspect-square w-full rounded-xl" />
                    <Shimmer className="mt-4 h-4 w-1/3" />
                    <Shimmer className="mt-2 h-5 w-3/4" />
                    <Shimmer className="mt-4 h-6 w-full" />
                  </div>
                ))
              : newArrivals.map((design) => {
                const inCart = cartItems.some((item) => item.id === design.id);
                const canDownload = design.isFree || design.price === 0;
                return (
                  <div
                    key={design.id}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl bg-white border ${
                      inCart
                        ? "border-emerald-500/40 shadow-emerald-500/5 shadow-md ring-1 ring-emerald-500/20"
                        : "border-slate-100 dark:border-slate-800/50"
                    } dark:bg-slate-900 hover:shadow-lg transition-all`}
                  >
                    {/* Thumbnail */}
                    <Link href={`/design-detail?id=${design.id}`} className="relative aspect-square w-full overflow-hidden block">
                      <NetworkImage
                        src={design.image}
                        alt={design.name}
                        className="absolute inset-0 h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute left-3 top-3 rounded bg-slate-950/70 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                        {design.code}
                      </span>
                      {inCart && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm border border-emerald-400/40">
                          <Check className="h-3 w-3 stroke-[3]" />
                          In Cart
                        </span>
                      )}
                    </Link>

                    {/* Meta info */}
                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                        {design.designType || "Embroidery"}
                      </span>
                      <Link
                        href={`/design-detail?id=${design.id}`}
                        className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1"
                      >
                        {design.name}
                      </Link>

                      <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                        <span>{design.stitches.toLocaleString()} stitches</span>
                        <span>{design.area}</span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-50 dark:border-slate-800/50 pt-3">
                        <span className="text-base font-extrabold text-slate-900 dark:text-white">
                          {design.price > 0 ? `INR ${design.price.toFixed(2)}` : "Free"}
                        </span>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => toggleWishlist(design)}
                            className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Heart
                              className={`h-4.5 w-4.5 ${
                                isWishlisted(design.id) ? "fill-red-500 text-red-500" : ""
                              }`}
                            />
                          </button>

                          {canDownload ? (
                            <button
                              onClick={(e) => handleDownload(design, e)}
                              className="rounded-full p-2 bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                              title="Download design files directly"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          ) : inCart ? (
                            <Link
                              href="/cart"
                              className="rounded-full px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all hover:scale-105 active:scale-95"
                              title="In Cart — View Cart"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              <span>Go to Cart</span>
                            </Link>
                          ) : (
                            <button
                              onClick={() => addItemToCart(design)}
                              className="rounded-full p-2 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-all hover:scale-105 active:scale-95 shadow-sm"
                              title="Add to cart"
                            >
                              <ShoppingCart className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
