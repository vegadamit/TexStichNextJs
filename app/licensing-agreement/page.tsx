"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Award, ShieldAlert, FileText, CheckCircle, Mail, HelpCircle, Briefcase } from "lucide-react";

export default function LicensingAgreementPage() {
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
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Design Ownership</span>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl tracking-tight">Licensing Agreement</h1>
          <p className="mt-4 text-sm text-slate-400">
            Understand your rights for commercial and personal usage of digital embroidery files. Last updated: August 2026.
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
              <span className="font-bold">Standard License Included:</span> Every design purchase or download on TexStitch includes our standard commercial and personal production license, permitting you to produce physical garments using the designs.
            </div>
          </div>

          <div className="space-y-8 divide-y divide-slate-100 dark:divide-slate-800/80">
            
            {/* Section 1 */}
            <div className="pt-0 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Briefcase className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">1. Permitted Uses (Physical Goods)</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  With our Standard License, you are fully authorized to:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>Stitch and embroider our designs onto physical fabrics, caps, garments, apparel, bags, or home goods.</li>
                  <li>Sell those embroidered physical items commercially (unlimited production quantities).</li>
                  <li>Modify design parameters (color sequences, sizes, density) within your embroidery editing software to suit your specific production needs.</li>
                </ul>
              </div>
            </div>

            {/* Section 2 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <ShieldAlert className="h-5 w-5 text-red-500" />
                <h2 className="text-lg font-bold">2. Prohibited Uses (Digital Assets)</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p className="font-medium text-red-600 dark:text-red-400">
                  You are strictly prohibited from reselling or sharing the digital design files. Under this license:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm">
                  <li>You may not resell, sub-license, rent, gift, share, copy, or redistribute the digital files (DST, PES, EMB, JEF, etc.) or any part of the digitized files.</li>
                  <li>You may not share or upload these digital files in group folders, WhatsApp/Telegram groups, or shared cloud drives.</li>
                  <li>You may not claim the digitizing work or design copyrights of the patterns as your own.</li>
                  <li>You may not modify the design digitally and resell the resulting modified digital file.</li>
                </ul>
              </div>
            </div>

            {/* Section 3 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">3. Exclusive Buyouts & Ownership</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400 space-y-2">
                <p>
                  For select designs, we offer Exclusive Ownership buyouts.
                </p>
                <p>
                  When you purchase an Exclusive Buyout package, TexStitch permanently removes that design from our public catalog and shop. The exclusive digital copyright is transferred to your business, ensuring no other embroidery workshop can purchase the file from us.
                </p>
                <p className="text-xs sm:text-sm">
                  Custom digitizing orders placed with us also include full exclusive rights upon payment completion. For catalog buyout options, email us at <a href={`mailto:${supportEmail}`} className="font-semibold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 underline">{supportEmail}</a>.
                </p>
              </div>
            </div>

            {/* Section 4 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <FileText className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">4. License Termination</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  Any violation of the digital distribution terms (such as file sharing or reselling) results in immediate, automatic termination of this license. Upon termination, you must delete all downloaded copies of the files and cease all commercial production of physical goods using the designs.
                </p>
              </div>
            </div>

            {/* Section 5 */}
            <div className="pt-6 space-y-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white">
                <HelpCircle className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold">5. Questions & Custom Requests</h2>
              </div>
              <div className="pl-7 text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                <p>
                  For licensing inquiries, special permissions, or custom digitizing requests, please contact our support team at{" "}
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
