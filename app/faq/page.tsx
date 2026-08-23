"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function FaqPage() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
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

  const faqs = [
    {
      q: "What file formats will I receive in the download zip package?",
      a: "Every design package includes EMB, DST, JEF, PES, VIP, PEC, VP3, XXX, HUS, SEW, and DHP formats. This ensures complete compatibility across all major multi-head and home machines.",
    },
    {
      q: "Can I modify these designs for my clients?",
      a: "Yes. Our standard Commercial License allows you to sew the designs on physical fabrics, clothing, and garments for sale. However, reselling or distributing the digital digitizer files is strictly prohibited.",
    },
    {
      q: "How do I download my purchased embroidery files?",
      a: "Go to your Profile Dashboard and navigate to the 'Purchased Designs' tab. Click the download icon next to any design to save it as a zip package.",
    },
    {
      q: "Are the designs tested before upload?",
      a: "Yes. Every single stitch package is fully digitized and test-run on commercial multi-head machines (Tajim / Barudan) to optimize density, tie-offs, jump trims, and needle changes.",
    },
    {
      q: "Do you offer custom digitizing services?",
      a: `Yes! If you have a custom logo vector or illustration, send it to ${supportEmail}. Our digitizers will convert it into a production-ready file with customized formats.`,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4 mb-8">
          Frequently Asked Questions
        </h1>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isExpanded = expandedIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-slate-100 p-5 dark:bg-slate-900 dark:border-slate-800/50"
              >
                <button
                  onClick={() => setExpandedIndex(isExpanded ? null : idx)}
                  className="w-full flex items-center justify-between font-bold text-slate-900 dark:text-white text-sm sm:text-base text-left outline-none"
                >
                  <span>{faq.q}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-extrabold ml-4">
                    {isExpanded ? "−" : "+"}
                  </span>
                </button>
                {isExpanded && (
                  <p className="mt-3.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}
