"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NetworkImage, Shimmer } from "@/components/ui";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import { Heart, ShoppingCart, Trash2, Check } from "lucide-react";

export default function WishlistPage() {
  const { wishlistItems, toggleWishlist } = useWishlist();
  const { addItemToCart, cartItems } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 flex-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4 mb-8">
          My Saved Wishlist
        </h1>

        {wishlistItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-16 text-center rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
            <div className="rounded-full bg-slate-100 p-4 text-slate-400 dark:bg-slate-800">
              <Heart className="h-8 w-8 text-slate-350" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-100">Your wishlist is empty</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              Explore embroidery catalog, save your favorite formats, and shop whenever you are ready.
            </p>
            <Link
              href="/browse"
              className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
            >
              Explore Catalog
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {wishlistItems.map((design) => {
              const inCart = cartItems.some((item) => item.id === design.id);
              return (
                <div
                  key={design.id}
                  className="group relative flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50 hover:shadow-md transition-all"
                >
                  <Link href={`/design-detail?id=${design.id}`} className="relative aspect-square overflow-hidden block">
                    <NetworkImage
                      src={design.image}
                      alt={design.name}
                      className="absolute inset-0 h-full w-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute left-3 top-3 rounded bg-slate-950/70 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                      {design.code}
                    </span>
                  </Link>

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

                    <div className="mt-4 flex items-center justify-between border-t border-slate-50 dark:border-slate-800/50 pt-3 text-slate-950 dark:text-white">
                      <span className="text-base font-extrabold text-slate-900 dark:text-white">
                        INR {design.price.toFixed(2)}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleWishlist(design)}
                          className="rounded-full p-2 text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>

                        <button
                          onClick={() => addItemToCart(design)}
                          className={`rounded-full p-2 transition-colors ${
                            inCart
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/45 dark:text-emerald-400"
                              : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200"
                          }`}
                        >
                          {inCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
