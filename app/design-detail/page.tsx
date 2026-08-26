"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { collection, doc, getDoc, getDocs, addDoc, updateDoc, setDoc, query, where } from "firebase/firestore";
import { db } from "@/firebase/firebaseClient";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { DesignModel } from "@/models/design";
import { ReviewModel } from "@/models/review";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NetworkImage, Shimmer, Modal } from "@/components/ui";
import { downloadFile } from "@/services/storageService";
import { Star, Heart, Share2, ShoppingCart, UserPlus, Check, Download, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

function DesignDetailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const { user } = useAuth();
  const { addItemToCart, cartItems } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  const designId = searchParams.get("id") || "999";

  const [design, setDesign] = useState<DesignModel | null>(null);
  const [similarDesigns, setSimilarDesigns] = useState<DesignModel[]>([]);
  const [reviews, setReviews] = useState<ReviewModel[]>([]);
  
  const [isLoading, setIsLoading] = useState(true);
  const [hasPurchased, setHasPurchased] = useState(false);
  
  const [selectedThumbnail, setSelectedThumbnail] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState("DST");

  // Review Dialog Modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Load Design, Reviews, Similar items
  useEffect(() => {
    const fetchDesignData = async () => {
      try {
        setIsLoading(true);
        const docRef = doc(db, "designs", designId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const activeDesign: DesignModel = {
            id: docSnap.id,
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

          setDesign(activeDesign);
          if (activeDesign.formats.length > 0) {
            setSelectedFormat(activeDesign.formats[0]);
          }

          // Fetch Similar Designs
          const qSimilar = query(
            collection(db, "designs"),
            where("categoryId", "==", activeDesign.categoryId),
            where("status", "==", "Published")
          );
          const similarSnap = await getDocs(qSimilar);
          const similarList: DesignModel[] = [];
          similarSnap.forEach((doc) => {
            if (doc.id !== activeDesign.id) {
              const data = doc.data();
              if (data.code && data.code !== "undefined" && data.code !== "-" && data.name && data.name !== "undefined" && data.name !== "-") {
                similarList.push({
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
            }
          }
        });
          setSimilarDesigns(similarList.slice(0, 4));

          // Fetch Reviews Subcollection
          const reviewsSnap = await getDocs(collection(db, "designs", activeDesign.id, "reviews"));
          const reviewsList: ReviewModel[] = [];
          reviewsSnap.forEach((doc) => {
            const data = doc.data();
            reviewsList.push({
              id: doc.id,
              designId: activeDesign.id,
              designName: activeDesign.name,
              designImage: activeDesign.image,
              userId: data.userId || "",
              userName: data.userName || data.name || "Customer",
              rating: Number(data.rating) || 5,
              comment: data.comment || "",
              isVerifiedPurchase: data.isVerifiedPurchase ?? true,
            });
          });
          setReviews(reviewsList);

          // Check Purchase Status
          if (user) {
            const ordersSnap = await getDocs(query(collection(db, "orders"), where("userId", "==", user.uid)));
            let bought = false;
            ordersSnap.forEach((doc) => {
              const data = doc.data();
              const status = (data.status || "").toLowerCase();
              const payStatus = (data.paymentStatus || "").toLowerCase();
              if (status === "completed" || status === "paid" || payStatus === "paid" || status === "success") {
                const items = data.cartItems || data.items || [];
                for (const it of items) {
                  if (it.id === activeDesign.id || it.title?.toLowerCase() === activeDesign.name.toLowerCase()) {
                    bought = true;
                    break;
                  }
                }
              }
            });
            setHasPurchased(bought);
          } else {
            setHasPurchased(false);
          }
        } else {
          setDesign(null);
        }
      } catch (e) {
        console.error(e);
        setDesign(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDesignData();
  }, [designId, user]);

  const handleShare = async () => {
    try {
      const url = window.location.href;
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch (_) {
      toast.error("Could not copy link.");
    }
  };



  const handleDownload = async () => {
    if (!design) return;
    if (!design.designFilePath) {
      toast.error("No design file is linked. Please contact support.");
      return;
    }
    toast.success("Download started!");
    await downloadFile(design.designFilePath, `${design.name}.zip`);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !design) return;
    if (!hasPurchased) {
      toast.error("You can only submit reviews for designs you have purchased.");
      return;
    }
    if (!newComment.trim()) {
      toast.error("Comment cannot be empty.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      const newReview: Omit<ReviewModel, 'id'> = {
        designId: design.id,
        designName: design.name,
        designImage: design.image,
        userId: user.uid,
        userName: user.displayName || "Customer",
        rating: newRating,
        comment: newComment.trim(),
        isVerifiedPurchase: true,
      };

      const docRef = await addDoc(collection(db, "designs", design.id, "reviews"), newReview);

      // Recalculate average rating & counts
      const subSnap = await getDocs(collection(db, "designs", design.id, "reviews"));
      let sum = 0;
      subSnap.forEach((doc) => {
        sum += doc.data().rating || 5;
      });
      const newAvg = sum / subSnap.docs.length;
      const newCount = subSnap.docs.length;

      await updateDoc(doc(db, "designs", design.id), {
        averageRating: newAvg,
        totalReviews: newCount,
      });

      // Update state
      setReviews([...reviews, { id: docRef.id, ...newReview }]);
      setDesign({
        ...design,
        averageRating: newAvg,
        totalReviews: newCount,
      });

      setNewComment("");
      setIsReviewModalOpen(false);
      toast.success("Review submitted! Thank you.");
    } catch (e) {
      console.error(e);
      toast.error("Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const getThumbnailsList = () => {
    if (!design) return [];
    const list = [design.image];
    if (design.secondaryImages) {
      design.secondaryImages.forEach((img) => {
        if (img && !list.includes(img)) list.push(img);
      });
    }
    return list;
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
        <Header />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-8 flex-1 flex flex-col md:flex-row gap-8">
          <div className="flex-1 space-y-6">
            <Shimmer className="aspect-square w-full rounded-2xl" />
          </div>
          <div className="w-full md:w-96 space-y-4">
            <Shimmer className="h-8 w-2/3" />
            <Shimmer className="h-6 w-1/3" />
            <Shimmer className="h-24 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!design) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
        <Header />
        <main className="mx-auto w-full max-w-[1600px] px-4 py-16 flex-1 flex flex-col items-center justify-center text-center">
          <AlertCircle className="h-16 w-16 text-slate-350 dark:text-slate-650 mb-4" />
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">Design Not Found</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">The embroidery design you are looking for does not exist or has been removed.</p>
          <Link href="/browse" className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 transition-colors shadow-md">
            Browse All Designs
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const thumbList = getThumbnailsList();
  const inCart = cartItems.some((item) => item.id === design.id);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 flex-1">
        
        {/* Breadcrumbs */}
        <div className="text-xs text-slate-500 mb-6 flex gap-2">
          <span className="hover:text-slate-800 cursor-pointer" onClick={() => router.push("/home")}>Home</span>
          <span>/</span>
          <span className="hover:text-slate-800 cursor-pointer" onClick={() => router.push("/browse")}>Designs</span>
          <span>/</span>
          <span className="font-semibold text-slate-800 dark:text-slate-200">{design.name}</span>
        </div>

        {/* ================= PRODUCT PRESENTATION ================= */}
        <div className="flex flex-col lg:flex-row gap-12 bg-white p-6 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
          
          {/* LEFT: Image Gallery */}
          <div className="flex-1 flex flex-col gap-4">
            <div 
              onClick={() => setIsPreviewOpen(true)}
              className="aspect-square w-full rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 cursor-pointer"
            >
              <NetworkImage src={thumbList[selectedThumbnail]} alt={design.name} className="h-full w-full object-contain" />
            </div>

            {/* Thumbnails row */}
            {thumbList.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pr-1">
                {thumbList.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedThumbnail(idx)}
                    className={`h-16 w-16 rounded-xl overflow-hidden border shrink-0 transition-all ${
                      selectedThumbnail === idx ? "border-emerald-600 ring-2 ring-emerald-600/20" : "border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <NetworkImage src={img} alt="Thumbnail" className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Spec details and actions */}
          <div className="w-full lg:w-[450px] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-emerald-100 text-emerald-800 px-2.5 py-1 text-xs font-bold uppercase tracking-wider dark:bg-emerald-950/45 dark:text-emerald-400">
                  {design.code}
                </span>
                
                <span className="text-xs text-slate-400 font-semibold">{design.designType}</span>
              </div>

              <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {design.name}
              </h1>



              {/* Rating stars */}
              <div className="mt-4 flex items-center gap-1.5">
                <div className="flex items-center text-amber-500">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx < Math.round(design.averageRating) ? "fill-amber-500" : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {design.averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-slate-400">({design.totalReviews} reviews)</span>
              </div>

              {/* Description */}
              <p className="mt-5 text-sm text-slate-600 dark:text-slate-400 leading-6">
                {design.description || "Premium embroidery machine file. Digitized with correct tie-offs, standard density, and minimised jumps for clean, optimal production."}
              </p>

              {/* Specifications Grid */}
              <div className="mt-6 bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 gap-4 text-xs dark:bg-slate-900/40 dark:border-slate-800/50">
                <div>
                  <span className="block text-slate-400">Stitches</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {design.stitches.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Colors / Needles</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">{design.colorCount}</span>
                </div>
                <div>
                  <span className="block text-slate-400">Size (W x H)</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {design.width} x {design.height}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Area size</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 block">{design.area}</span>
                </div>
              </div>

              {/* Format selection */}
              <div className="mt-6">
                <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                  Select Format for Preview
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {design.formats.map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setSelectedFormat(fmt)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                        selectedFormat === fmt
                          ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-950"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Actions block */}
            <div className="mt-8 border-t border-slate-100 dark:border-slate-800/50 pt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs text-slate-400 font-semibold">Price:</span>
                <span className="text-2xl font-black text-slate-900 dark:text-white">
                  {design.price > 0 ? `INR ${design.price.toFixed(2)}` : "Free"}
                </span>
              </div>

              {hasPurchased || design.isFree ? (
                /* Already Purchased or Free: Download button */
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>{design.isFree ? "This design is free. Download the production zip archive below." : "You own this design. Download the production zip archive below."}</span>
                  </div>
                  <button
                    onClick={handleDownload}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-700 font-bold text-white hover:bg-emerald-600 transition-colors shadow-lg"
                  >
                    <Download className="h-5 w-5" />
                    Download Files (.ZIP)
                  </button>
                </div>
              ) : (
                /* Checkout buttons */
                <div className="flex gap-3">
                  {inCart ? (
                    <Link
                      href="/cart"
                      className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-bold bg-emerald-600 text-white hover:bg-emerald-500 transition-all shadow-md"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Go to Cart
                    </Link>
                  ) : (
                    <button
                      onClick={() => addItemToCart(design)}
                      className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-all shadow-md"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Add to Cart
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (!user) {
                        toast.error("Please login to purchase designs.");
                        router.push("/login");
                        return;
                      }
                      addItemToCart(design);
                      router.push("/cart");
                    }}
                    className="flex h-12 flex-1 items-center justify-center rounded-full bg-emerald-600 font-bold text-white hover:bg-emerald-500 transition-colors shadow-md"
                  >
                    Buy Now
                  </button>
                </div>
              )}

              {/* Share & Wishlist Row */}
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => toggleWishlist(design)}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                >
                  <Heart
                    className={`h-4.5 w-4.5 ${
                      isWishlisted(design.id) ? "fill-red-500 text-red-500 border-red-500" : ""
                    }`}
                  />
                  {isWishlisted(design.id) ? "Wishlisted" : "Add to Wishlist"}
                </button>

                <button
                  onClick={handleShare}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                >
                  <Share2 className="h-4.5 w-4.5" />
                  Share Design
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* ================= RELATED / SIMILAR DESIGNS ================= */}
        {similarDesigns.length > 0 && (
          <section className="mt-16">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
              Related Designs
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {similarDesigns.map((sim) => (
                <div
                  key={sim.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50 hover:shadow-md transition-all"
                >
                  <Link href={`/design-detail?id=${sim.id}`} className="relative aspect-square overflow-hidden block">
                    <NetworkImage src={sim.image} alt={sim.name} className="absolute inset-0 h-full w-full object-contain group-hover:scale-105 transition-transform duration-500" />
                  </Link>
                  <div className="p-4">
                    <Link
                      href={`/design-detail?id=${sim.id}`}
                      className="text-sm font-bold text-slate-800 dark:text-slate-200 hover:text-emerald-600 block line-clamp-1"
                    >
                      {sim.name}
                    </Link>
                    <div className="mt-2 flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-white">
                      <span>INR {sim.price.toFixed(2)}</span>
                      <span className="text-slate-400 font-normal">{sim.code}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ================= REVIEWS SECTION ================= */}
        <section className="mt-16 mb-20 bg-white p-6 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Customer Reviews ({reviews.length})
            </h3>
            {hasPurchased && (
              <button
                onClick={() => setIsReviewModalOpen(true)}
                className="mt-3 sm:mt-0 rounded-full bg-slate-900 px-5 py-2 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
              >
                Write a Review
              </button>
            )}
          </div>

          <div className="mt-6 space-y-6 max-h-[500px] overflow-y-auto pr-2">
            {reviews.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-sm flex flex-col items-center justify-center">
                <AlertCircle className="h-8 w-8 text-slate-300 mb-2" />
                <span>No reviews yet. Be the first to buy and review!</span>
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="border-b border-slate-50 pb-5 dark:border-slate-800/50 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {rev.userName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="text-sm font-bold text-slate-800 dark:text-slate-200">{rev.userName}</span>
                        {rev.isVerifiedPurchase && (
                          <span className="ml-2 rounded-sm bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 border border-emerald-100 uppercase dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30">
                            Verified Purchase
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center text-amber-500 gap-0.5">
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <Star
                          key={starIdx}
                          className={`h-3 w-3 ${
                            starIdx < rev.rating ? "fill-amber-500" : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed pr-6">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

      </main>

      {/* Review submission Modal */}
      <Modal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} title="Write a Review">
        <form onSubmit={handleSubmitReview} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Rating</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setNewRating(val)}
                  className="text-amber-500 hover:scale-110 transition-transform"
                >
                  <Star className={`h-8 w-8 ${val <= newRating ? "fill-amber-500" : "text-slate-300"}`} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Comment</label>
            <textarea
              rows={4}
              required
              placeholder="Tell us what you think of this digitization detail, stitches, density or machine performance..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmittingReview}
            className="w-full rounded-full bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500 transition-colors disabled:opacity-50"
          >
            {isSubmittingReview ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </Modal>

      {/* Full Image Preview Modal */}
      {design && (
        <Modal isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} title={design.name}>
          <div className="flex justify-center items-center bg-slate-950/5 dark:bg-slate-950/20 p-2 rounded-2xl overflow-hidden">
            <img 
              src={thumbList[selectedThumbnail]} 
              alt={design.name} 
              className="max-w-full max-h-[70vh] object-contain rounded-xl"
            />
          </div>
        </Modal>
      )}

      <Footer />
    </div>
  );
}

export default function DesignDetailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DesignDetailContent />
    </Suspense>
  );
}
