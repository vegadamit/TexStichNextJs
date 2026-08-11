"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function TermsConditionsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b pb-4 mb-6">
            Terms & Conditions
          </h1>

          <p>
            Welcome to TexStitch. By accessing and using this web portal, you agree to comply with and be bound by the following terms of service.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">1. Use of Digital Products</h2>
          <p>
            All digital embroidery design files (DST, EMB, PES, HUS, etc.) available on this website are protected by copyright laws. You are granted a limited license to download and run the designs in commercial and personal embroidery production according to our Licensing Agreement.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">2. Prohibited Uses</h2>
          <p>
            You are strictly prohibited from reselling, sharing, copying, sublicensing, or redistributing the digital file packages themselves in any form. The design files must not be uploaded to any digital marketplace or storage drives accessible by unauthorized third parties.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">3. Payment & Transactions</h2>
          <p>
            All prices are denominated in INR. Payments are securely routed through Razorpay checkout. Once a transaction is completed and files are downloaded, access is logged. Refund claims must satisfy the conditions defined in our Refund Policy.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">4. Disclaimers</h2>
          <p>
            While we digitize and test every design file, we recommend running a sample test on scrap fabric before mass production. TexStitch is not liable for fabric damage, thread breakages, or machine downtime arising from untested stitching runs.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
