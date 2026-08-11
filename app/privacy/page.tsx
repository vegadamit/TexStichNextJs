"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function PrivacyPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b pb-4 mb-6">
            Privacy Policy
          </h1>

          <p>
            TexStitch is committed to protecting your privacy and securing your personal account information.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">1. Information We Collect</h2>
          <p>
            We collect personal information when you register, log in, place an order, or subscribe. This includes your name, email address, phone contact, and billing details provided during checkout.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">2. How We Use Information</h2>
          <p>
            We use your details to verify license purchases, facilitate download transactions, send invoice PDFs, update you on new arrivals, and process support requests. We do not sell or trade your personal information.
          </p>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-6 mb-2">3. Data Security & Payment Logs</h2>
          <p>
            All checkout payments are securely handled by Razorpay. We do not store card credentials or UPI PINs on our servers. Access tokens, auth state, and database collections are securely stored and protected via Firebase Auth and Firestore rules.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
