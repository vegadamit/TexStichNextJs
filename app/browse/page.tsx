"use client";

import React, { useEffect, useState, useTransition, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { collection, getDocs, query, where, orderBy, limit, startAfter } from "firebase/firestore";
import { db } from "@/firebase/firebaseClient";
import { DesignModel } from "@/models/design";
import { CategoryModel } from "@/models/category";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NetworkImage, Shimmer } from "@/components/ui";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { downloadFile } from "@/services/storageService";
import { Search, ShoppingCart, Heart, ChevronLeft, ChevronRight, Check, SlidersHorizontal, Grid, List, RefreshCw, Download, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";

const MACHINE_TYPES = [
  "Flat/Multi Designs",
  "Only Cording Designs",
  "Only Sequin Designs",
  "Only Chain Stitch Designs",
  "Multi+Cording Designs",
  "Multi+Cording+Sequin Designs",
  "Multi+Sequin Designs",
  "Multi+Chain Stitch Designs",
  "Dual & Sandwich Sequin",
  "Cording + Sequin Designs",
  "Beads and Sequin Designs",
  "2/4/6 Sequin Design",
];

const FORMATS = ["EMB", "DST", "JEF", "PES", "VIP", "PEC", "VP3", "XXX", "HUS", "SEW", "DHP"];

const AREAS = [
  "100 mm",
  "125 mm",
  "150 mm",
  "175 mm",
  "200 mm",
  "225 mm",
  "250 mm",
  "300 mm",
  "330 mm",
  "400 mm",
  "500 mm",
  "600 mm",
];

const NEEDLES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];

function BrowseContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addItemToCart, cartItems } = useCart();
  const { toggleWishlist, isWishlisted } = useWishlist();

  // Parse initial query params
  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category");

  // Raw Database Data
  const [allProducts, setAllProducts] = useState<DesignModel[]>([]);
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [purchasedIds, setPurchasedIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filter States
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [selectedMachineTypes, setSelectedMachineTypes] = useState<string[]>([]);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedNeedles, setSelectedNeedles] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [ratingLimit, setRatingLimit] = useState(0);
  
  // Controls
  const [sortBy, setSortBy] = useState("This Month");
  const [isGridView, setIsGridView] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Collapsible sections
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    Category: true,
    Subcategory: true,
    Format: false,
    Price: false,
    Rating: false,
    Machine: false,
    Area: false,
    Needle: false,
  });

  const toggleSection = (sec: string) => {
    setExpandedSections(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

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

  // Chunked pagination states
  const [lastVisible, setLastVisible] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingNext, setIsFetchingNext] = useState(false);

  // Helper mappings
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

  const filterValidDesign = (d: DesignModel) => {
    return d.status === "Published" && d.code && d.code !== "undefined" && d.code !== "-" && d.name && d.name !== "undefined" && d.name !== "-";
  };

  // Fetch categories concurrently on load
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const catSnap = await getDocs(collection(db, "categories"));
        const tempCategories = await Promise.all(
          catSnap.docs.map(async (doc) => {
            const data = doc.data();
            let subs: any[] = [];
            
            try {
              const subSnap = await getDocs(collection(db, "categories", doc.id, "subcategories"));
              subs = subSnap.docs.map(s => ({
                id: s.id,
                name: s.data().name || "",
                imageUrl: s.data().imageUrl || "",
              }));
            } catch (_) {}

            return {
              id: doc.id,
              name: data.name || "",
              imageUrl: data.imageUrl || "",
              subCategories: subs,
            };
          })
        );
        setCategories(tempCategories);
      } catch (err) {
        console.error("Error loading categories in browse:", err);
      }
    };
    fetchCategories();
  }, []);

  // Effect to reset loaded designs and load the first chunk when filters or sorting change
  useEffect(() => {
    const resetAndLoadFirstChunk = async () => {
      // Don't trigger if categories aren't loaded yet
      if (categories.length === 0) return;
      
      setIsLoading(true);
      setHasMore(true);
      setLastVisible(null);
      setAllProducts([]);
      setCurrentPage(1);

      try {
        const sortField =
          sortBy === "Price: Low to High" || sortBy === "Price: High to Low"
            ? "price"
            : sortBy === "Popular"
            ? "sales"
            : "createdAt";
        const sortDir = sortBy === "Price: Low to High" ? "asc" : "desc";

        const q = query(
          collection(db, "designs"),
          orderBy(sortField, sortDir),
          limit(36)
        );
        const snap = await getDocs(q);
        if (snap.empty) {
          setAllProducts([]);
          setLastVisible(null);
          setHasMore(false);
        } else {
          const firstBatch = snap.docs.map(mapDocToDesign).filter(filterValidDesign);
          setAllProducts(firstBatch);
          setLastVisible(snap.docs[snap.docs.length - 1]);
          if (snap.size < 36) {
            setHasMore(false);
          }
        }
      } catch (err) {
        console.error("Error loading initial designs:", err);
      } finally {
        setIsLoading(false);
      }
    };

    resetAndLoadFirstChunk();
  }, [
    sortBy,
    selectedCategories,
    selectedSubCategories,
    selectedFormats,
    selectedMachineTypes,
    selectedAreas,
    selectedNeedles,
    minPrice,
    maxPrice,
    ratingLimit,
    searchQuery,
    categories.length
  ]);



  const qSearch = searchParams.get("search") || "";
  const qCategory = searchParams.get("category");

  // Handle parameters from url
  useEffect(() => {
    setSearchQuery(qSearch);
    if (qCategory) {
      setSelectedCategories([qCategory]);
    } else {
      setSelectedCategories([]);
    }
    setCurrentPage(1);
  }, [qSearch, qCategory]);

  // Multiselect toggles
  const toggleFilter = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    if (list.includes(item)) {
      setList(list.filter(x => x !== item));
    } else {
      setList([...list, item]);
    }
    setCurrentPage(1);
  };

  // Valid Subcategories
  const getValidSubcategories = () => {
    if (selectedCategories.length === 0) return [];
    const validSubs: string[] = [];
    selectedCategories.forEach(catId => {
      const cat = categories.find(c => c.id === catId);
      if (cat) {
        cat.subCategories.forEach(sub => {
          if (!validSubs.includes(sub.name)) validSubs.push(sub.name);
        });
      }
    });
    return validSubs;
  };

  // Clean invalid subs when category changes
  useEffect(() => {
    const valid = getValidSubcategories();
    if (selectedCategories.length > 0 && selectedSubCategories.length > 0) {
      setSelectedSubCategories(prev => prev.filter(s => valid.includes(s)));
    }
  }, [selectedCategories]);

  // Filter & Sort Logic
  const filteredProducts = allProducts.filter((design) => {
    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        design.name.toLowerCase().includes(q) ||
        design.code.toLowerCase().includes(q) ||
        design.description.toLowerCase().includes(q);
      if (!match) return false;
    }

    // 2. Category
    if (selectedCategories.length > 0) {
      if (!selectedCategories.includes(design.categoryId)) return false;
    }

    // 3. Subcategory
    if (selectedSubCategories.length > 0) {
      const sub = categories
        .find(c => c.id === design.categoryId)
        ?.subCategories.find(s => s.id === design.subCategoryId);
      const subName = sub?.name || design.subCategoryId;
      if (!selectedSubCategories.includes(subName)) return false;
    }

    // 4. Formats
    if (selectedFormats.length > 0) {
      const match = selectedFormats.some(fmt => design.formats.includes(fmt));
      if (!match) return false;
    }

    // 5. Machine Types
    if (selectedMachineTypes.length > 0) {
      if (!selectedMachineTypes.includes(design.designType)) return false;
    }

    // 6. Area
    if (selectedAreas.length > 0) {
      if (!selectedAreas.includes(design.area.trim())) return false;
    }

    // 7. Needles
    if (selectedNeedles.length > 0) {
      if (!selectedNeedles.includes(design.colorCount.trim())) return false;
    }

    // 8. Price Range
    if (design.price < minPrice || design.price > maxPrice) return false;

    // 9. Rating
    if (ratingLimit > 0 && design.averageRating < ratingLimit) return false;

    return true;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "Price: Low to High") return a.price - b.price;
    if (sortBy === "Price: High to Low") return b.price - a.price;
    if (sortBy === "Popular") return b.sales - a.sales;
    // Default 'This Month' (createdAt desc)
    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
  });

  // Pagination bounds
  const ITEMS_PER_PAGE = 12;
  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / ITEMS_PER_PAGE) + (hasMore ? 1 : 0));
  const paginatedProducts = sortedProducts.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  // Effect to fetch more chunks as pagination demands more filtered designs
  useEffect(() => {
    const checkAndFetchMore = async () => {
      if (isLoading || isFetchingNext || !hasMore) return;
      
      const targetCount = currentPage * ITEMS_PER_PAGE;
      if (filteredProducts.length < targetCount) {
        setIsFetchingNext(true);
        try {
          const sortField =
            sortBy === "Price: Low to High" || sortBy === "Price: High to Low"
              ? "price"
              : sortBy === "Popular"
              ? "sales"
              : "createdAt";
          const sortDir = sortBy === "Price: Low to High" ? "asc" : "desc";

          const q = query(
            collection(db, "designs"),
            orderBy(sortField, sortDir),
            startAfter(lastVisible),
            limit(36)
          );
          const snap = await getDocs(q);
          if (snap.empty) {
            setHasMore(false);
          } else {
            const nextBatch = snap.docs.map(mapDocToDesign).filter(filterValidDesign);
            setAllProducts(prev => [...prev, ...nextBatch]);
            setLastVisible(snap.docs[snap.docs.length - 1]);
            if (snap.size < 36) {
              setHasMore(false);
            }
          }
        } catch (err) {
          console.error("Error fetching next batch of designs:", err);
        } finally {
          setIsFetchingNext(false);
        }
      }
    };
    checkAndFetchMore();
  }, [currentPage, filteredProducts.length, hasMore, isLoading, isFetchingNext, sortBy, lastVisible]);

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategories([]);
    setSelectedSubCategories([]);
    setSelectedFormats([]);
    setSelectedMachineTypes([]);
    setSelectedAreas([]);
    setSelectedNeedles([]);
    setMinPrice(0);
    setMaxPrice(2000);
    setRatingLimit(0);
    setSortBy("This Month");
    setCurrentPage(1);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8 flex-1 flex flex-col md:flex-row gap-8">
        
        {/* ================= FILTER SIDEBAR (Desktop) ================= */}
        <aside className="hidden md:block w-64 shrink-0 bg-white p-5 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800/50 h-fit sticky top-20 max-h-[85vh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-slate-50">Filters</h3>
            <button
              onClick={resetFilters}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400"
            >
              Reset All
            </button>
          </div>

          <div className="mt-4 space-y-4">
            
            {/* 1. Category */}
            <div className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <button
                onClick={() => toggleSection("Category")}
                className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                <span>Category</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Category ? "rotate-180" : ""}`} />
              </button>
              {expandedSections.Category && (
                <div className="mt-2.5 space-y-2 max-h-36 overflow-y-auto pr-1">
                  {categories.map(c => (
                    <label key={c.id} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(c.id)}
                        onChange={() => toggleFilter(selectedCategories, setSelectedCategories, c.id)}
                        className="rounded border-slate-300 dark:border-slate-700 accent-primary text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Subcategory */}
            {selectedCategories.length > 0 && (
              <div className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
                <button
                  onClick={() => toggleSection("Subcategory")}
                  className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
                >
                  <span>Subcategory</span>
                  <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Subcategory ? "rotate-180" : ""}`} />
                </button>
                {expandedSections.Subcategory && (
                  <div className="mt-2.5 space-y-2 max-h-36 overflow-y-auto pr-1">
                    {getValidSubcategories().map(s => (
                      <label key={s} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                        <input
                          type="checkbox"
                          checked={selectedSubCategories.includes(s)}
                          onChange={() => toggleFilter(selectedSubCategories, setSelectedSubCategories, s)}
                          className="rounded border-slate-300 dark:border-slate-700 accent-primary text-primary focus:ring-primary h-3.5 w-3.5"
                        />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. Formats */}
            <div className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <button
                onClick={() => toggleSection("Format")}
                className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                <span>Machine Format</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Format ? "rotate-180" : ""}`} />
              </button>
              {expandedSections.Format && (
                <div className="mt-2.5 space-y-2 max-h-36 overflow-y-auto pr-1">
                  {FORMATS.map(fmt => (
                    <label key={fmt} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedFormats.includes(fmt)}
                        onChange={() => toggleFilter(selectedFormats, setSelectedFormats, fmt)}
                        className="rounded border-slate-300 dark:border-slate-700 accent-primary text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      <span>{fmt}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Price */}
            <div className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <button
                onClick={() => toggleSection("Price")}
                className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                <span>Price Range</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Price ? "rotate-180" : ""}`} />
              </button>
              {expandedSections.Price && (
                <div className="mt-2.5 px-1 text-xs">
                  <div className="flex items-center justify-between mb-2 font-semibold text-slate-700 dark:text-slate-300">
                    <span>INR {minPrice}</span>
                    <span>INR {maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="2000"
                    step="50"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary dark:bg-slate-750"
                  />
                </div>
              )}
            </div>

            {/* 5. Rating */}
            <div className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <button
                onClick={() => toggleSection("Rating")}
                className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                <span>Minimum Rating</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Rating ? "rotate-180" : ""}`} />
              </button>
              {expandedSections.Rating && (
                <div className="mt-2.5 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => {
                        setRatingLimit(ratingLimit === val ? 0 : val);
                        setCurrentPage(1);
                      }}
                      className={`h-8 w-8 rounded-full text-xs font-bold border transition-all ${
                        ratingLimit === val
                          ? "bg-primary text-white border-primary shadow-sm shadow-primary/20"
                          : "bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 hover:border-primary/50"
                      }`}
                    >
                      {val}★
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 6. Machine Types */}
            <div className="border-b border-slate-100 dark:border-slate-800/60 pb-4">
              <button
                onClick={() => toggleSection("Machine")}
                className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                <span>Machine Type</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Machine ? "rotate-180" : ""}`} />
              </button>
              {expandedSections.Machine && (
                <div className="mt-2.5 space-y-2 max-h-36 overflow-y-auto pr-1">
                  {MACHINE_TYPES.map(type => (
                    <label key={type} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedMachineTypes.includes(type)}
                        onChange={() => toggleFilter(selectedMachineTypes, setSelectedMachineTypes, type)}
                        className="rounded border-slate-300 dark:border-slate-700 accent-primary text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* 7. Area */}
            <div>
              <button
                onClick={() => toggleSection("Area")}
                className="flex w-full items-center justify-between py-1 text-sm font-bold text-slate-800 dark:text-slate-200"
              >
                <span>Design Area size</span>
                <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${expandedSections.Area ? "rotate-180" : ""}`} />
              </button>
              {expandedSections.Area && (
                <div className="mt-2.5 space-y-2 max-h-36 overflow-y-auto pr-1">
                  {AREAS.map(area => (
                    <label key={area} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:text-slate-900 dark:hover:text-slate-200 transition-colors">
                      <input
                        type="checkbox"
                        checked={selectedAreas.includes(area)}
                        onChange={() => toggleFilter(selectedAreas, setSelectedAreas, area)}
                        className="rounded border-slate-300 dark:border-slate-700 accent-primary text-primary focus:ring-primary h-3.5 w-3.5"
                      />
                      <span>{area}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

          </div>
        </aside>

        {/* ================= CATALOG RESULTS ================= */}
        <section className="flex-1 flex flex-col">
          
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800/50 mb-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowMobileFilters(true)}
                className="flex md:hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filters
              </button>
              
              <span className="text-sm font-semibold text-slate-500">
                Found {sortedProducts.length} designs
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Grid / List View Toggle */}
              <div className="hidden sm:flex border border-slate-200 rounded-lg p-0.5 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                <button
                  onClick={() => setIsGridView(true)}
                  className={`p-1.5 rounded-md ${isGridView ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <Grid className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsGridView(false)}
                  className={`p-1.5 rounded-md ${!isGridView ? "bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs" : "text-slate-400 hover:text-slate-600"}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              {/* Sort selector */}
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs font-semibold text-slate-700 outline-none dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
              >
                <option value="This Month">New Arrivals</option>
                <option value="Popular">Most Popular</option>
                <option value="Price: Low to High">Price: Low to High</option>
                <option value="Price: High to Low">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Search Tag indicators */}
          {searchQuery && (
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-slate-400">Search results for:</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800 flex items-center gap-1.5 dark:bg-slate-800 dark:text-slate-200">
                "{searchQuery}"
                <button onClick={() => setSearchQuery("")} className="hover:text-red-500 font-extrabold text-[10px]">×</button>
              </span>
            </div>
          )}

          {/* Designs List / Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800 bg-white dark:bg-slate-900">
                  <Shimmer className="aspect-square w-full rounded-xl" />
                  <Shimmer className="mt-4 h-4 w-2/3" />
                  <Shimmer className="mt-2 h-3.5 w-1/3" />
                </div>
              ))}
            </div>
          ) : sortedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800/50 mt-4">
              <div className="rounded-full bg-slate-100 p-4 text-slate-400 dark:bg-slate-800">
                <Search className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-100">No designs found</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                Try widening your price limits, changing filters, or typing another keyword.
              </p>
              <button
                onClick={resetFilters}
                className="mt-6 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : isGridView ? (
            /* Grid View */
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedProducts.map((design) => {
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
                    <Link href={`/design-detail?id=${design.id}`} className="relative aspect-square w-full overflow-hidden block">
                      <NetworkImage
                        src={design.image}
                        alt={design.name}
                        className="absolute inset-0 h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute left-3 top-3 rounded bg-slate-950/70 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                        {design.code}
                      </span>
                      {inCart && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm border border-emerald-400/40">
                          <Check className="h-3 w-3 stroke-[3]" />
                          In Cart
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-4">
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                        {design.designType}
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
          ) : (
            /* List View */
            <div className="space-y-4">
              {paginatedProducts.map((design) => {
                const inCart = cartItems.some((item) => item.id === design.id);
                const canDownload = design.isFree || design.price === 0;
                return (
                  <div
                    key={design.id}
                    className={`group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl bg-white border ${
                      inCart
                        ? "border-emerald-500/40 shadow-emerald-500/5 shadow-md ring-1 ring-emerald-500/20"
                        : "border-slate-100 dark:border-slate-800/50"
                    } dark:bg-slate-900 hover:shadow-lg transition-all`}
                  >
                    <Link href={`/design-detail?id=${design.id}`} className="relative h-44 w-full sm:w-44 overflow-hidden block">
                      <NetworkImage
                        src={design.image}
                        alt={design.name}
                        className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute left-3 top-3 rounded bg-slate-950/70 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                        {design.code}
                      </span>
                      {inCart && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider shadow-sm border border-emerald-400/40">
                          <Check className="h-3 w-3 stroke-[3]" />
                          In Cart
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-5 justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                            {design.designType}
                          </span>
                          <span className="text-xs text-slate-400">{design.area}</span>
                        </div>
                        <Link
                          href={`/design-detail?id=${design.id}`}
                          className="mt-1.5 text-base font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors block"
                        >
                          {design.name}
                        </Link>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {design.description}
                        </p>
                      </div>

                      <div className="mt-4 sm:mt-0 flex items-center justify-between border-t border-slate-50 dark:border-slate-800/50 pt-3">
                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                          <span>{design.stitches.toLocaleString()} stitches</span>
                          <span>Needles: {design.colorCount}</span>
                          <span>Formats: {design.formats.join(", ")}</span>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-base font-extrabold text-slate-900 dark:text-white mr-2">
                            {design.price > 0 ? `INR ${design.price.toFixed(2)}` : "Free"}
                          </span>
                          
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
                              className="rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 bg-emerald-600 text-white hover:bg-emerald-500 transition-colors"
                              title="Download design files directly"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </button>
                          ) : inCart ? (
                            <Link
                              href="/cart"
                              className="rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 bg-emerald-600 text-white hover:bg-emerald-500 transition-all hover:scale-105 active:scale-95 shadow-sm"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Go to Cart
                            </Link>
                          ) : (
                            <button
                              onClick={() => addItemToCart(design)}
                              className="rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-all hover:scale-105 active:scale-95 shadow-sm"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              Add to Cart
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

          {isFetchingNext && (
            <div className="flex items-center justify-center py-6 mt-4 gap-2">
              <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: "0ms" }} />
              <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: "150ms" }} />
              <div className="h-2.5 w-2.5 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: "300ms" }} />
              <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">Loading more designs...</span>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const p = idx + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`h-9 w-9 rounded-lg text-xs font-bold transition-colors ${
                      currentPage === p
                        ? "bg-slate-900 text-white dark:bg-slate-50 dark:text-slate-950"
                        : "border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}

              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          )}

        </section>

      </main>

      {/* ================= MOBILE FILTERS DRAWER ================= */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setShowMobileFilters(false)} />
          <div className="relative w-80 max-w-full bg-white dark:bg-slate-950 h-full p-6 overflow-y-auto border-l border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-slate-50">Filters</h3>
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-emerald-600 dark:text-emerald-400"
              >
                Reset All
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-4">
              {/* Category */}
              <div>
                <span className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">Category</span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {categories.map(c => (
                    <label key={c.id} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(c.id)}
                        onChange={() => toggleFilter(selectedCategories, setSelectedCategories, c.id)}
                        className="rounded border-slate-300"
                      />
                      <span>{c.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Formats */}
              <div>
                <span className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">Format</span>
                <div className="grid grid-cols-2 gap-2">
                  {FORMATS.map(fmt => (
                    <label key={fmt} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedFormats.includes(fmt)}
                        onChange={() => toggleFilter(selectedFormats, setSelectedFormats, fmt)}
                        className="rounded border-slate-300"
                      />
                      <span>{fmt}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <span className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2">Price Limit</span>
                <div className="flex items-center justify-between mb-2 text-xs">
                  <span>INR {minPrice}</span>
                  <span>INR {maxPrice}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2000"
                  step="50"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>

            <button
              onClick={() => setShowMobileFilters(false)}
              className="mt-6 rounded-full bg-slate-900 w-full py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BrowseContent />
    </Suspense>
  );
}
