"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Home, Compass, Info, PhoneCall, Heart, ShoppingCart, User, LogOut, Package } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface CustomerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomerDrawer: React.FC<CustomerDrawerProps> = ({ isOpen, onClose }) => {
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handleLogout = async () => {
    await logout();
    onClose();
    router.push("/home");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Body */}
      <div className="fixed inset-y-0 left-0 flex w-72 max-w-full flex-col bg-white py-5 shadow-2xl dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <Link href="/home" onClick={onClose} className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-wider text-slate-900 dark:text-slate-50">
              TEXSTITCH
            </span>
          </Link>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* User Info / Guest CTA */}
        <div className="px-4 py-6 bg-slate-50 dark:bg-slate-900/50">
          {user ? (
            <div className="flex items-center gap-3">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" className="h-10 w-10 rounded-full object-cover" />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white dark:bg-slate-50 dark:text-slate-950">
                  {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                  {user.displayName || "Customer"}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-xs text-slate-500 dark:text-slate-400 text-center mb-1">
                Sign in to manage and download designs
              </p>
              <Link
                href="/login"
                onClick={onClose}
                className="flex h-10 w-full items-center justify-center rounded-full border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/signup"
                onClick={onClose}
                className="flex h-10 w-full items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Links Navigation */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
          <Link
            href="/home"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
          >
            <Home className="h-5 w-5" />
            Home
          </Link>
          <Link
            href="/browse"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
          >
            <Compass className="h-5 w-5" />
            Browse Catalog
          </Link>
          <Link
            href="/wishlist"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
          >
            <Heart className="h-5 w-5" />
            My Wishlist
          </Link>
          <Link
            href="/cart"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
          >
            <ShoppingCart className="h-5 w-5" />
            Shopping Cart
          </Link>
          {user && (
            <>
              <Link
                href="/profile"
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
              >
                <User className="h-5 w-5" />
                My Profile
              </Link>
              <Link
                href="/profile?tab=Orders"
                onClick={onClose}
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
              >
                <Package className="h-5 w-5" />
                My Orders
              </Link>
            </>
          )}

          <hr className="my-3 border-slate-100 dark:border-slate-800" />

          <Link
            href="/about-us"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
          >
            <Info className="h-5 w-5" />
            About Us
          </Link>
          <Link
            href="/contact-us"
            onClick={onClose}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50 transition-colors"
          >
            <PhoneCall className="h-5 w-5" />
            Contact Us
          </Link>
        </nav>

        {/* Footer actions (Logout) */}
        {user && (
          <div className="border-t border-slate-100 p-4 dark:border-slate-800">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 transition-colors"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

export default CustomerDrawer;
