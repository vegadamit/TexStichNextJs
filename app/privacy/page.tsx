"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Shield, Info, Lock, Eye, Database, Cookie, Mail, CheckCircle } from "lucide-react";

export default function PrivacyPolicyPage() {
  const [supportEmail, setSupportEmail] = useState("support@texstitch.com");

  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const { doc, getDoc } = await import("firebase/firestore");
        const { db } = await import("@/firebase/firebaseClient");
        const docRef = doc(db, "settings", "contact");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.email) {
            setSupportEmail(data.email);
          }
        }
      } catch (err) {
        console.error("Error fetching contact email:", err);
      }
    };
    fetchEmail();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      {/* Hero Header */}
      <section className="relative overflow-hidden bg-slate-900 py-16 text-center text-white dark:bg-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.1),transparent_40%)]" />
        <div className="relative mx-auto max-w-3xl px-4">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Security & Protection</span>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl tracking-tight">Privacy Policy</h1>
          <p className="mt-4 text-sm text-slate-400">
            Learn how we protect, collect, and handle your personal data when using TexStitch. Last updated: August 2026.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 shadow-sm space-y-8">
          
          {/* Introductory statement */}
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/30 flex gap-3 text-xs sm:text-sm text-emerald-800 dark:text-emerald-300">
            <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Privacy Commitment:</span> TexStitch values your trust. We are committed to safeguarding your personal information and ensuring your transactions are secure. We do not sell, rent, or trade your personal data with third parties.
            </div>
          </div>

          <div className="space-y-8 divide-y divide-slate-100 dark:divide-slate-800/80">
            
            {/* Section 1 */}
            <div className="pt-0 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Info className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">1. Information We Collect</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  We collect information necessary to provide you with secure access to our digital designs. This includes:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Account Details:</span> Name, email address, phone contact, and password (securely encrypted).</li>
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Billing Information:</span> Transaction records, order history, and billing addresses. We do not collect or store credit card numbers or UPI PINs.</li>
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Usage Data:</span> IP address, browser type, access times, and logs of download activity (used to prevent license abuse).</li>
                </ul>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Eye className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">2. How We Use Your Data</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  Your information is processed for specific, transparent purposes:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>To process transactions, generate invoices, and deliver digital design files.</li>
                  <li>To verify purchases and manage download access to your owned files.</li>
                  <li>To provide customer support and troubleshoot file compatibility issues.</li>
                  <li>To prevent unauthorized file distribution, account abuse, and payment fraud.</li>
                  <li>To send periodic newsletters or product updates (you may unsubscribe at any time).</li>
                </ul>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Lock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">3. Data Security & Secure Payments</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  We implement robust, industry-standard security protocols to protect your personal details:
                </p>
                <p>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Firebase Architecture:</span> Authentication and user records are handled securely using Firebase Auth and protected using Firestore Rules to prevent unauthorized read/write access.
                </p>
                <p>
                  <span className="font-bold text-slate-800 dark:text-slate-200">Razorpay Checkout:</span> Payments are processed through secure external gateways. We do not store, process, or view payment credentials (e.g. card number, CVV, or banking details) on our servers.
                </p>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Cookie className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">4. Cookies & Session Storage</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  We use cookies and local browser storage to keep you logged in, save your preferences, and maintain your wishlist.
                </p>
                <p className="text-xs sm:text-sm">
                  You can disable cookies in your browser settings, but doing so will log you out and limit your ability to purchase, wishlist, or download embroidery files.
                </p>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Database className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">5. Third-Party Service Providers</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  We share data with trusted third parties strictly to operate our platform:
                </p>
                <ul className="list-disc pl-5 mt-2 space-y-1.5 text-xs sm:text-sm">
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Google Firebase:</span> For user accounts, profile details, wishlist persistence, and design file storage.</li>
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Razorpay:</span> To safely process payment transactions and refunds.</li>
                </ul>
              </div>
            </div>

            {/* Section 6 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">6. Data Deletion & User Rights</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  You have the right to access, edit, or delete your personal details. You can update your profile details under Account Settings. If you wish to permanently delete your account and associated order histories, please contact us. Note that deleting your account will revoke your access to download previously purchased design files.
                </p>
              </div>
            </div>

            {/* Section 7 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Mail className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">7. Contact Information</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  For any privacy concerns or request for data deletion, please contact us at:{" "}
                  <a href={`mailto:${supportEmail}`} className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 underline">
                    {supportEmail}
                  </a>.
                </p>
              </div>
            </div>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
