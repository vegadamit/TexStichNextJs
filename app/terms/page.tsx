"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Shield, AlertTriangle, CreditCard, Lock, Scale, HelpCircle, CheckCircle } from "lucide-react";

export default function TermsConditionsPage() {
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
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Legal Agreement</span>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl tracking-tight">Terms & Conditions</h1>
          <p className="mt-4 text-sm text-slate-400">
            Please read these terms carefully before downloading or using our digital embroidery designs. Last updated: August 2026.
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
              <span className="font-bold">Important Notice:</span> By downloading, purchasing, or using any digital embroidery design files from TexStitch, you agree to be bound by this Agreement. If you do not agree to these terms, please do not purchase or use our products.
            </div>
          </div>

          <div className="space-y-8 divide-y divide-slate-100 dark:divide-slate-800/80">
            
            {/* Section 1 */}
            <div className="pt-0 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">1. Digital File License & Usage</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  All embroidery designs, vector files, and digitizing files on this portal are the intellectual property of TexStitch. We grant you a non-exclusive, non-transferable, single-user license to use these designs.
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Permitted Use:</span> You may stitch our designs onto physical fabrics, items, or garments and sell those physical items commercially.</li>
                  <li><span className="font-bold text-slate-800 dark:text-slate-200">Personal Use:</span> You may modify the size or colors of the design to suit your production needs.</li>
                </ul>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <h2 className="text-lg font-bold">2. Strict Prohibited Activities (Zero Tolerance)</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p className="font-medium text-red-600 dark:text-red-400">
                  Sharing or reselling digital files leads to direct financial loss for our designers and platform. We enforce strict measures:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>You may not resell, sub-license, gift, share, copy, or redistribute the digital files (DST, PES, EMB, etc.) in any format or through any media (including WhatsApp/Telegram groups, drive links, or social platforms).</li>
                  <li>You may not upload these digital files to print-on-demand websites, digital marketplaces, or file sharing platforms.</li>
                  <li>Violation of this section results in <span className="font-bold text-slate-900 dark:text-white">immediate account termination</span>, permanent forfeiture of access, and potential legal action for copyright infringement.</li>
                </ul>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <CreditCard className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">3. No-Refund Policy & Chargebacks</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  Due to the digital nature of embroidery files, they cannot be physically returned once purchased or downloaded.
                </p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Therefore, all sales are final and non-refundable.
                </p>
                <p className="text-xs sm:text-sm">
                  If you encounter a corrupted file or technical error, please contact our support team. We will correct the file and deliver a working copy promptly. Initiating fraudulent chargebacks or dispute claims through payment gateways will trigger automatic account deletion.
                </p>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Lock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">4. Mandatory Test Stitching & Limitation of Liability</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p className="font-bold text-slate-800 dark:text-slate-200">
                  You MUST run a sample test stitch on scrap fabric before sewing on your final product or executing mass production.
                </p>
                <p>
                  Embroidery results vary depending on the combination of fabric, stabilizers, needles, threads, tension, and machine models. TexStitch is <span className="font-semibold text-slate-800 dark:text-white">NOT liable</span> for fabric damage, thread waste, needle breakage, machine damage, or loss of profits due to untested stitching runs.
                </p>
                <p className="text-xs sm:text-sm text-slate-500">
                  In no event shall our total aggregate liability exceed the purchase price of the specific digital design file that caused the dispute.
                </p>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Scale className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">5. Governing Law & Jurisdiction</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  These terms are governed by and construed in accordance with the laws of India. Any legal disputes or claims arising out of or related to these terms or your use of our digital products shall be subject to the exclusive jurisdiction of the courts located in India.
                </p>
              </div>
            </div>

            {/* Section 6 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <HelpCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">6. Questions & Legal Inquiries</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  If you have questions about licensing, custom orders, or terms clarification, please feel free to reach out to us at{" "}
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
