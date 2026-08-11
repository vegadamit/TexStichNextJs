"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function AboutUsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="flex-1">
        {/* Hero Header */}
        <section 
          className="relative overflow-hidden bg-primary text-white py-16 px-4 sm:px-6 lg:px-8 text-center"
          style={{
            backgroundImage: "linear-gradient(rgba(22, 156, 143, 0.85), rgba(22, 156, 143, 0.85)), url('/assets/png/vector_image.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundBlendMode: "multiply",
          }}
        >
          <div className="relative mx-auto max-w-3xl">
            <span className="text-emerald-400 text-xs font-bold tracking-widest uppercase bg-emerald-950/40 border border-emerald-900/50 rounded-full px-3.5 py-1">
              Our Story
            </span>
            <h1 className="mt-4 text-3xl font-extrabold sm:text-5xl tracking-tight">About TexStitch</h1>
            <p className="mt-4 text-lg text-slate-300">
              Leading the embroidery digitization industry with verified production-ready file packages.
            </p>
          </div>
        </section>

        {/* Our Story & Process */}
        <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 text-sm sm:text-base leading-7 space-y-12 text-slate-600 dark:text-slate-400">
          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Digitizing for Perfection</h2>
            <p>
              TexStitch was founded with a single mission: to bridge the gap between creative design and machine execution. Standard embroidery files often suffer from poor density, high jump counts, and insufficient tie-offs. Our team of expert digitizers meticulously structures every design file, verifying it for real-world embroidery production.
            </p>
            <p className="mt-4">
              We specialize in multi-head flat machines, sequin additions, cording, and chain stitch embroidery systems. By offering multiple file formats (DST, PES, EMB, HUS, etc.) in every download, we ensure compatibility across all major commercial and home embroidery equipment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-850">
              <h3 className="font-bold text-slate-900 dark:text-white">Our Vision</h3>
              <p className="mt-2 text-xs sm:text-sm">
                To empower embroidery businesses worldwide with clean, robust digital assets, minimizing production waste and maximize design details.
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-850">
              <h3 className="font-bold text-slate-900 dark:text-white">Our Values</h3>
              <p className="mt-2 text-xs sm:text-sm">
                Digitization precision, transparent commercial licensing, robust multi-format support, and reliable post-sales digitizer help.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
