"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ShieldCheck, Mail, Lock, ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

export default function LoginPage() {
  const router = useRouter();
  const { login, signInWithGoogle, sendPasswordReset } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");
  const [isForgotOpen, setIsForgotOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Please enter email and password.");
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      router.push("/home");
    } catch (_) {
      // toast is triggered inside auth context
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
      router.push("/home");
    } catch (_) {
      // toast is triggered inside auth context
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotPasswordEmail.trim()) return;

    try {
      await sendPasswordReset(forgotPasswordEmail);
      setIsForgotOpen(false);
      setForgotPasswordEmail("");
    } catch (_) {}
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950 transition-colors">
      
      {/* Visual branding side panel (Left side) */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900 overflow-hidden flex-col justify-between py-8 px-10 sm:p-12 select-none">
        {/* Background Glowing Effects */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b514a] via-[#169c8f] to-[#1e1e2d]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(22,156,143,0.2),transparent_50%)]" />
        <div className="absolute -left-20 -bottom-20 w-96 h-96 rounded-full bg-[#169c8f]/20 blur-3xl opacity-70" />
        <div className="absolute right-10 top-1/4 w-96 h-96 rounded-full bg-[#f4a300]/10 blur-3xl opacity-30 animate-pulse" />
        
        {/* Logo/Brand at top */}
        <div className="relative z-10 flex items-center">
          <Link href="/home" className="inline-flex items-center gap-2 group transition-transform duration-200 hover:scale-105">
            <img
              src="/assets/png/textstich_full_logo.png"
              alt="TexStitch Logo"
              className="h-10 sm:h-12 w-auto object-contain brightness-0 invert drop-shadow-md"
              onError={(e) => {
                (e.target as any).style.display = "none";
                const fallback = (e.target as any).nextElementSibling;
                if (fallback) fallback.style.display = "block";
              }}
            />
            <span className="hidden text-2xl font-black tracking-wider text-white">
              TEXSTITCH
            </span>
          </Link>
        </div>

        {/* Central Display: Premium Mockup Artwork */}
        <div className="relative z-10 my-auto py-4 max-w-md mx-auto text-center lg:text-left">
          <div className="relative inline-block mb-6 group">
            {/* Soft glowing aura around mockup container */}
            <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-amber-400 opacity-25 blur-xl group-hover:opacity-40 transition duration-1000" />
            
            <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-slate-950/40 backdrop-blur-md p-3">
              <img
                src="/assets/png/login_embroidery_mockup.png"
                alt="Featured Embroidery Design"
                className="rounded-xl w-[380px] h-[180px] sm:h-[220px] object-cover transform transition-transform duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute top-5 right-5 bg-slate-950/90 backdrop-blur-md text-[9px] font-extrabold text-amber-400 px-3 py-1 rounded-full border border-white/10 uppercase tracking-widest shadow-lg flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-amber-400 animate-spin-slow" />
                Featured Pattern
              </div>
            </div>
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
            Discover Premium <br/>
            <span className="bg-gradient-to-r from-teal-300 via-emerald-300 to-emerald-400 bg-clip-text text-transparent">
              Embroidery Designs
            </span>
          </h1>
          <p className="mt-3 text-emerald-100/80 text-xs sm:text-sm leading-relaxed">
            Gain immediate access to thousands of machine-tested designs. Beautifully digitized patterns crafted for flats, sequin, cording, and chain stitch.
          </p>
        </div>

        {/* Brand stats at bottom - spacing optimized to prevent layout cuts on smaller screens */}
        <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-4 border-t border-white/10 pt-4 mt-auto">
          <div>
            <div className="text-lg sm:text-xl font-bold text-white">10K+</div>
            <div className="text-[9px] sm:text-[10px] text-emerald-100/80 uppercase font-semibold tracking-wider whitespace-nowrap">Premium Files</div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-bold text-white">100%</div>
            <div className="text-[9px] sm:text-[10px] text-emerald-100/80 uppercase font-semibold tracking-wider whitespace-nowrap">Machine Safe</div>
          </div>
          <div>
            <div className="text-lg sm:text-xl font-bold text-white">Weekly</div>
            <div className="text-[9px] sm:text-[10px] text-emerald-100/80 uppercase font-semibold tracking-wider whitespace-nowrap">New Additions</div>
          </div>
        </div>
      </div>

      {/* Form side (Right side) */}
      <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 xl:px-24 py-12 bg-white dark:bg-slate-900 relative transition-colors">
        
        {/* Navigation Overlays */}
        <div className="absolute top-8 left-8 lg:left-auto lg:right-12">
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto">
          {/* Mobile-only branding display */}
          <div className="flex justify-start lg:hidden mb-8">
            <Link href="/home">
              <img
                src="/assets/png/textstich_full_logo.png"
                alt="TexStitch Logo"
                className="h-8 w-auto dark:invert"
              />
            </Link>
          </div>

          {/* Form Header */}
          <div className="text-left">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome back
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-400 dark:text-slate-500">
              Sign in to manage downloads, access purchases, and sync files.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            
            {/* Email Address */}
            <div className="group">
              <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 transition-colors group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-400">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 pl-10 text-sm text-slate-900 bg-slate-50 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none transition-all duration-200"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400 dark:text-slate-500 transition-colors" />
              </div>
            </div>

            {/* Password */}
            <div className="group">
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest transition-colors group-focus-within:text-emerald-600 dark:group-focus-within:text-emerald-400">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(true)}
                  className="text-[10px] font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 pl-10 text-sm text-slate-900 bg-slate-50 focus:bg-white dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:bg-slate-950 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none transition-all duration-200"
                />
                <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400 dark:text-slate-500 transition-colors" />
              </div>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 py-3.5 text-xs font-extrabold hover:bg-emerald-600 dark:hover:bg-emerald-500 hover:text-white transition-all duration-200 shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {isLoading ? "Signing In..." : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Social login divider */}
          <div className="relative my-7">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-wider">
              <span className="bg-white dark:bg-slate-900 px-3 text-slate-400 dark:text-slate-500 transition-colors">
                Or continue with
              </span>
            </div>
          </div>

          {/* Google Sign In */}
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="flex h-12 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-350 dark:hover:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm disabled:opacity-50 transition-all duration-200 cursor-pointer"
          >
            <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>

          {/* Redirection */}
          <p className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500">
            Don't have an account?{" "}
            <Link
              href="/signup"
              className="font-extrabold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 hover:underline transition-colors"
            >
              Sign Up
            </Link>
          </p>

        </div>
      </div>

      {/* Forgot Password Dialog */}
      {isForgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setIsForgotOpen(false)}
          />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 transition-all duration-300">
            <h3 className="font-extrabold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <ShieldCheck className="h-5.5 w-5.5 text-emerald-650 dark:text-emerald-450" />
              Reset Password
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-550 mb-5 leading-relaxed">
              Enter the email address associated with your account and we will send a secure recovery link.
            </p>
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={forgotPasswordEmail}
                onChange={(e) => setForgotPasswordEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 bg-slate-50 outline-none focus:border-emerald-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors"
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(false)}
                  className="rounded-lg border border-slate-250 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-850 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-950 py-2.5 text-xs font-bold hover:bg-emerald-600 dark:hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer"
                >
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
