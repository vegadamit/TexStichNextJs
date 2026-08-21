"use client";

import React from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Sparkles, Cpu, Layers, Activity, Users, Award, ShieldCheck, CheckCircle2 } from "lucide-react";

export default function AboutUsPage() {
  const stats = [
    { value: "15,000+", label: "Designs Digitized", icon: Layers },
    { value: "12M+", label: "Stitches Tested", icon: Activity },
    { value: "99.9%", label: "Machine Compatibility", icon: ShieldCheck },
    { value: "5,000+", label: "Happy Workshops", icon: Users },
  ];

  const steps = [
    {
      num: "01",
      title: "Artistic Vectorization",
      desc: "Our graphic experts convert raster illustrations and client sketches into clean, scalable vector paths optimized for embroidery conversion.",
    },
    {
      num: "02",
      title: "Stitch Sequencing",
      desc: "We manually map out travel runs, lock stitches, and needle changes, keeping jump stitches to an absolute minimum to reduce trimming breaks.",
    },
    {
      num: "03",
      title: "Density Calibration",
      desc: "We calibrate stitch density and pull compensation based on target fabrics—ensuring designs look full and rich without puckering the fabric.",
    },
    {
      num: "04",
      title: "Real-Machine Test Run",
      desc: "We test sew our digitized designs on commercial multi-head machines (Tajima, Barudan) to verify flawless tension and zero needle breaks.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="flex-1">
        {/* Hero Header */}
        <section 
          className="relative overflow-hidden py-24 px-4 sm:px-6 lg:px-8 text-center text-white bg-slate-900 dark:bg-slate-950"
          style={{
            backgroundImage: "linear-gradient(rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.95)), url('/assets/png/vector_image.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Subtle gradient light flare */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.15),transparent_50%)]" />

          <div className="relative mx-auto max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-emerald-400 text-xs font-bold tracking-widest uppercase bg-emerald-950/40 border border-emerald-900/50 rounded-full px-3.5 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Our Story
            </span>
            <h1 className="mt-6 text-4xl font-black sm:text-6xl tracking-tight leading-none">
              About <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">TexStitch</span>
            </h1>
            <p className="mt-6 text-base sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
              We bridge the gap between creative art and machine precision. Every embroidery file package is digitizer-tested, clean, and production-ready.
            </p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="relative z-10 -mt-8 mx-auto max-w-5xl px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-md">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="flex flex-col items-center text-center p-3">
                  <div className="rounded-full bg-slate-50 dark:bg-slate-950 p-2 text-emerald-600 dark:text-emerald-400 mb-2">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
                    {stat.value}
                  </span>
                  <span className="text-[10px] sm:text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">
                    {stat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Story Section */}
        <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
          
          <div className="bg-white p-6 sm:p-10 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col md:flex-row gap-8 items-center">
            <div className="space-y-4 md:w-3/5">
              <span className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">Precision Digitizing</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Digitizing for Real-World Production
              </h2>
              <p className="text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                TexStitch was founded to solve a constant struggle in the embroidery industry: poor digitizing. Poorly structured files lead to frequent thread breaks, needle damage, birdnesting, and wasted fabrics. 
              </p>
              <p className="text-sm sm:text-base leading-7 text-slate-600 dark:text-slate-400">
                Our expert digitizing team manually plots every single stitch, setting proper stitch paths, tie-offs, and underlay densities. We ensure every design is fully compatible across Tajima, Barudan, Brother, Janome, and standard commercial/home embroidery systems.
              </p>
            </div>
            <div className="md:w-2/5 w-full flex justify-center">
              {/* Decorative Graphic box mimicking embroidery hoops */}
              <div className="relative h-48 w-48 rounded-full border-4 border-slate-100 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-950 overflow-hidden shadow-inner">
                <div className="absolute inset-4 rounded-full border border-emerald-500/20 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.1),transparent_70%)] flex flex-col items-center justify-center text-center p-4">
                  <Cpu className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mb-1" />
                  <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">Hooped & Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* Process Section */}
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">Quality Assurance</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Our Digitizing Process
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                We follow a rigorous four-step quality checklist for every single embroidery design in our catalog.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {steps.map((step, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/80 hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
                  <span className="absolute top-2 right-4 text-4xl font-black text-slate-100 dark:text-slate-800/40 select-none">
                    {step.num}
                  </span>
                  <div className="space-y-2 relative z-10">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{step.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Vision & Values Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-850 space-y-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">Our Vision</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                To empower embroidery decorators, garment manufacturers, and hobbyists worldwide with clean, robust digital designs. We strive to minimize fabric/thread waste and maximize details on every single stitchout.
              </p>
            </div>
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-850 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">Our Values</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Precision stitchwork, transparent commercial licensing rights, robust multi-format support, and reliable post-sales digitizing adjustments for our customer base.
              </p>
            </div>
          </div>

        </section>
      </main>

      <Footer />
    </div>
  );
}
