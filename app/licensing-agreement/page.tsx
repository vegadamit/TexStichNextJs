"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function LicensingAgreementPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b pb-4 mb-6">
            Licensing Agreement
          </h1>

          <p>
            This document outlines the licensing conditions governing all digital embroidery file packages downloaded from TexStitch.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">1. Personal & Commercial License (Standard)</h2>
          <p>
            Every purchase grants you a non-exclusive license to sew and stitch the design onto physical substrates, fabrics, or garments for personal use or for commercial sale (unlimited runs). You may modify sizing parameters on your machine software as required.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">2. Prohibitions on Digital Assets</h2>
          <p>
            You are prohibited from:
          </p>
          <ul className="list-disc pl-5 space-y-1 mt-2 text-xs sm:text-sm">
            <li>Reselling, sharing, or distributing the digital digitizer files in any format (DST, EMB, etc.).</li>
            <li>Uploading the design files to online drives, print-on-demand sites, or community groups.</li>
            <li>Claiming the digitizing copyrights of the pattern as your own.</li>
          </ul>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">3. Exclusive Rights License</h2>
          <p>
            Exclusive Rights packages remove the design from the TexStitch store and transfer complete digital copyrights to you. For inquiries regarding exclusive ownership of custom or catalog patterns, email us at support@texstitch.com.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
