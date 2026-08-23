"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Shield, AlertCircle, RefreshCw, Mail, CheckCircle, Ban, HelpCircle } from "lucide-react";

export default function RefundPolicyPage() {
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
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Purchasing Protection</span>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl tracking-tight">Refund Policy</h1>
          <p className="mt-4 text-sm text-slate-400">
            Please review our refund and return conditions for digital embroidery assets. Last updated: August 2026.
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
              <span className="font-bold">Digital Delivery Notice:</span> Because our embroidery design files are digital products and delivered instantly upon purchase, they cannot be physically returned or deactivated. As a result, all sales are final, subject to the specific exceptions outlined below.
            </div>
          </div>

          <div className="space-y-8 divide-y divide-slate-100 dark:divide-slate-800/80">
            
            {/* Section 1 */}
            <div className="pt-0 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <RefreshCw className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">1. Eligible Claims for Refund</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  We want you to have a great stitching experience. We will issue a refund or store credit only under the following limited conditions:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>
                    <span className="font-bold text-slate-800 dark:text-slate-200">Verified Technical Defects:</span> If the design file has an inherent digitization defect (e.g. overlapping stitch tracks, severe gaps, or corrupt outlines) and our digitizing team is unable to fix the file within 72 business hours of your report.
                  </li>
                  <li>
                    <span className="font-bold text-slate-800 dark:text-slate-200">Accidental Duplicate Purchases:</span> If you purchase the exact same design twice in two separate transactions, we will refund the duplicate order. You must submit this claim within 7 days of the duplicate purchase.
                  </li>
                  <li>
                    <span className="font-bold text-slate-800 dark:text-slate-200">Unused Orders:</span> If you purchased a design by mistake and our system logs confirm you have <span className="font-semibold text-slate-800 dark:text-white">never downloaded</span> the file. Request must be made within 7 days of purchase.
                  </li>
                </ul>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Ban className="h-5 w-5 text-red-500" />
                <h2 className="text-lg font-bold">2. Non-Refundable Situations</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  We cannot issue refunds or credits for:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>Changing your mind, choosing the wrong design code, or decides you no longer need it after download.</li>
                  <li>Format mismatch (we clearly list available formats like DST, EMB, JEF, PES, etc. on each design page).</li>
                  <li>Issues resulting from incorrect machine settings, wrong stabilizer selection, poor hooping, or sewing on untested fabrics without a test stitch run.</li>
                  <li>Lack of appropriate software or embroidery equipment to transfer files.</li>
                </ul>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <AlertCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">3. How to Submit a Refund Claim</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  To file a request, please email our support team at <a href={`mailto:${supportEmail}`} className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 underline">{supportEmail}</a> with:
                </p>
                <ul className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>Your order ID and the design file name/code.</li>
                  <li>A description of the technical issue you encountered.</li>
                  <li>A clear photo or video of the defect visible in a test stitching run on scrap fabric. This helps our digitizers identify and resolve the issue immediately.</li>
                </ul>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">4. Chargeback Prevention</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  Filing payment disputes or chargebacks through banks or gateways without contacting our support first will result in immediate suspension of account privileges, revocation of all licenses to sew our files, and a permanent ban from future purchases.
                </p>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <HelpCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">5. Questions & Assistance</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  Our dedicated digitizers are available to resize, adjust, or optimize designs to suit your specific machine setup. Contact us at{" "}
                  <a href={`mailto:${supportEmail}`} className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 underline">
                    {supportEmail}
                  </a> for quick support.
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
