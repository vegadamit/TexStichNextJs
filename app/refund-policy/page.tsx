"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b pb-4 mb-6">
            Refund Policy
          </h1>

          <p>
            Due to the irrevocable digital nature of embroidery stitch design files, refund claims are subject to strict terms and conditions.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">1. Eligible Claims</h2>
          <p>
            You may request a full refund or exchange under the following conditions:
          </p>
          <ul className="list-disc pl-5 space-y-1 mt-2 text-xs sm:text-sm">
            <li>The design file has verified digitization defects (e.g. severe looping, missing parts, incorrect stitch paths) that cannot be resolved by our support digitizers.</li>
            <li>You accidentally purchased the same design twice in two separate orders (refund applies to second duplicate item).</li>
            <li>No files were downloaded from your dashboard for the order in question.</li>
          </ul>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">2. Submission Window</h2>
          <p>
            All refund claims must be submitted via the Orders tab in your Profile Dashboard or by email within 7 days of order placement.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">3. Non-refundable Conditions</h2>
          <p>
            Refunds will not be issued for sizing mismatch issues, changing of mind post-download, or compatibility issues if your machine does not support the provided standard formats.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
