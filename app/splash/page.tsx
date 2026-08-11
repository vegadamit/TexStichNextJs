"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function SplashPage() {
  const router = useRouter();
  const { loading } = useAuth();
  const { fetchRecommendations } = useCart();

  useEffect(() => {
    // Pre-fetch catalog recommendations during splash loading
    fetchRecommendations();

    if (!loading) {
      const timer = setTimeout(() => {
        router.push("/home");
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [loading, router, fetchRecommendations]);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-slate-900 text-white">
      <div className="flex flex-col items-center gap-6 animate-pulse">
        <img
          src="/assets/png/textstich_full_logo.png"
          alt="TexStitch"
          className="h-16 w-auto object-contain invert brightness-0"
        />
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: "0ms" }} />
          <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: "150ms" }} />
          <div className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" style={{ animationDelay: "300ms" }} />
        </div>
      </div>
    </div>
  );
}
