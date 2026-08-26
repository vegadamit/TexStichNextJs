"use client";

import React from "react";
import Link from "next/link";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white text-slate-600 py-12 px-4 sm:px-6 lg:px-8 border-t border-slate-200 transition-colors">
      <div className="mx-auto max-w-[1600px]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & Description */}
          <div className="md:col-span-2">
            <Link href="/home" className="inline-block">
              <img
                src="/assets/png/textstich_full_logo.png"
                alt="TexStitch Logo"
                className="h-9 w-auto object-contain hover:opacity-90 transition-opacity"
                onError={(e) => {
                  (e.target as any).style.display = "none";
                  const fallback = (e.target as any).nextElementSibling;
                  if (fallback) fallback.style.display = "block";
                }}
              />
              <span className="hidden text-xl font-bold tracking-wider text-slate-900">
                TEXSTITCH
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">
              Your source for premium embroidery designs. Crafted with precision for flat, sequin, cording, and chain stitch embroidery machines.
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-wider uppercase">Explore</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/home" className="hover:text-slate-900 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/browse" className="hover:text-slate-900 transition-colors">
                  Browse Designs
                </Link>
              </li>
              <li>
                <Link href="/about-us" className="hover:text-slate-900 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-slate-900 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal / Policy Links */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900 tracking-wider uppercase">Legal & Support</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/terms" className="hover:text-slate-900 transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-slate-900 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-slate-900 transition-colors">
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/licensing-agreement" className="hover:text-slate-900 transition-colors">
                  Licensing Agreement
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-slate-900 transition-colors">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

        </div>

        <div className="mt-12 border-t border-slate-200 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} TexStitch. All rights reserved.</p>
          <p className="mt-4 sm:mt-0 text-slate-400">
            Handcrafted with precision for embroidery businesses.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
