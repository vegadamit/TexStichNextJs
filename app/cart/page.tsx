"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { NetworkImage, Shimmer } from "@/components/ui";
import { downloadFile } from "@/services/storageService";
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2, Tag, ShieldCheck, CheckCircle2, CreditCard, ChevronRight, FileText, Download } from "lucide-react";
import toast from "react-hot-toast";

export default function CartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    cartItems,
    completedItems,
    completedOrder,
    selectedLicenses,
    appliedCoupon,
    discount,
    currentStep,
    billingDetails,
    selectedPaymentMethod,
    isProcessingPayment,
    recommendations,
    isLoadingRecommendations,
    setBillingDetails,
    setSelectedPaymentMethod,
    setCurrentStep,
    removeItemFromCart,
    updateLicense,
    applyCoupon,
    removeCoupon,
    proceedToCheckout,
    proceedToPayment,
    submitPayment,
    subtotal,
    total,
    addItemToCart,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponInput.trim()) {
      applyCoupon(couponInput.trim());
    }
  };

  const handleBillingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    proceedToPayment();
  };

  // Stepper Header
  const renderStepperHeader = () => {
    const steps = ["Shopping Cart", "Billing Details", "Payment", "Confirmation"];
    return (
      <div className="flex items-center justify-center gap-2 sm:gap-4 md:gap-6 mb-10 text-xs sm:text-sm font-semibold">
        {steps.map((step, idx) => {
          const stepNum = idx + 1;
          const isActive = currentStep === stepNum;
          const isDone = currentStep > stepNum;
          return (
            <React.Fragment key={step}>
              {idx > 0 && <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-700 hidden sm:block" />}
              <div className="flex items-center gap-1.5">
                <span
                  className={`h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition-colors ${
                    isDone
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isActive
                      ? "bg-slate-900 border-slate-900 text-white dark:bg-slate-50 dark:border-slate-50 dark:text-slate-950"
                      : "bg-white border-slate-200 text-slate-400 dark:bg-slate-900 dark:border-slate-800"
                  }`}
                >
                  {isDone ? "✓" : stepNum}
                </span>
                <span
                  className={`hidden sm:inline ${
                    isActive ? "text-slate-950 dark:text-slate-50" : "text-slate-400"
                  }`}
                >
                  {step}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  // Rendering step pages
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          /* STEP 1: SHOPPING CART LIST */
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left side: Cart Items List */}
            <div className="flex-1 space-y-4">
              {cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl bg-white border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                  <div className="rounded-full bg-slate-100 p-4 text-slate-400 dark:bg-slate-800">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-100">Your cart is empty</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                    Browse our design catalog and choose from thousands of premium stitch files.
                  </p>
                  <Link
                    href="/browse"
                    className="mt-6 rounded-full bg-slate-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors"
                  >
                    Start Shopping
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50"
                  >
                    <div className="h-20 w-20 rounded-xl overflow-hidden shrink-0 border border-slate-100 dark:border-slate-800">
                      <NetworkImage src={item.image} alt={item.title} className="h-full w-full object-contain" />
                    </div>

                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate">{item.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">Formats: {item.formats.join(", ")}</p>
                      
                      {/* License selection */}
                      <select
                        value={selectedLicenses[item.id] || item.license || "Personal & Commercial"}
                        onChange={(e) => updateLicense(item.id, e.target.value)}
                        className="mt-2 text-xs bg-slate-50 border border-slate-200 rounded-md py-1 px-2 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 outline-none"
                      >
                        <option value="Personal & Commercial">Personal & Commercial License</option>
                        <option value="Exclusive Rights">Exclusive Digital Rights License</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-black text-slate-900 dark:text-white text-sm sm:text-base">
                        INR {item.price.toFixed(2)}
                      </span>
                      <button
                        onClick={() => removeItemFromCart(item.id)}
                        className="rounded-full p-2 text-slate-400 hover:text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}

              {/* Recommendations catalog at the bottom */}
              {recommendations.length > 0 && (
                <div className="mt-12 bg-white p-6 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
                  <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200 mb-4">
                    Recommended for You
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {recommendations.map((rec) => (
                      <div
                        key={rec.id}
                        className="group border border-slate-50 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/20 dark:border-slate-800/50 flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-square w-full rounded-lg overflow-hidden border border-slate-100 dark:border-slate-800">
                            <NetworkImage src={rec.image} alt={rec.name} className="absolute inset-0 h-full w-full object-contain" />
                          </div>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 block truncate mt-2">
                            {rec.name}
                          </span>
                          <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
                            INR {rec.price.toFixed(2)}
                          </span>
                        </div>
                        <button
                          onClick={() => addItemToCart(rec)}
                          className="mt-3 w-full rounded-lg bg-slate-900 py-1.5 text-[10px] font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950"
                        >
                          Add to Cart
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right side: Pricing Summary Card */}
            {cartItems.length > 0 && (
              <div className="w-full lg:w-80 shrink-0 bg-white p-6 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50 h-fit">
                <h3 className="font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                  Pricing Summary
                </h3>

                {/* Coupon application form (Temporarily commented out) */}
                {/* 
                <form onSubmit={handleApplyCoupon} className="mt-4 flex gap-1.5">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Coupon Code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      disabled={!!appliedCoupon}
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs text-slate-950 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 disabled:opacity-50"
                    />
                    <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  </div>
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="rounded-lg bg-red-50 text-red-600 border border-red-100 px-3 text-xs font-bold hover:bg-red-100"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="rounded-lg bg-slate-900 text-white px-3 text-xs font-bold hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950"
                    >
                      Apply
                    </button>
                  )}
                </form>

                {appliedCoupon && (
                  <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
                    ✓ Promo Code "{appliedCoupon}" is active.
                  </span>
                )}
                */}

                {/* Totals listing */}
                <div className="mt-6 space-y-3.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center justify-between">
                    <span>Subtotal:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      INR {subtotal.toFixed(2)}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600">
                      <span>Discount (10% Code):</span>
                      <span>− INR {discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                    <span>GST (18% Included):</span>
                    <span>INR {(total - total / 1.18).toFixed(2)}</span>
                  </div>
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3.5 flex items-center justify-between text-sm font-black text-slate-950 dark:text-white">
                    <span>Total Price:</span>
                    <span className="text-base text-emerald-600 dark:text-emerald-400">
                      INR {total.toFixed(2)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!user) {
                      toast.error("Please login to proceed to checkout.");
                      router.push("/login");
                      return;
                    }
                    proceedToCheckout();
                  }}
                  className="mt-6 w-full rounded-full bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-500 transition-colors shadow-md flex items-center justify-center gap-1.5"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          /* STEP 2: BILLING DETAILS */
          <div className="max-w-xl mx-auto bg-white p-6 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
            <h3 className="font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
              Billing Details
            </h3>

            <form onSubmit={handleBillingSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Billing Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={billingDetails.name}
                    onChange={(e) => setBillingDetails({ ...billingDetails, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Billing Email</label>
                  <input
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={billingDetails.email}
                    onChange={(e) => setBillingDetails({ ...billingDetails, email: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 99999 99999"
                  value={billingDetails.phone || ""}
                  onChange={(e) => setBillingDetails({ ...billingDetails, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Billing Address</label>
                <input
                  type="text"
                  required
                  placeholder="Street Address, Block/Unit"
                  value={billingDetails.address}
                  onChange={(e) => setBillingDetails({ ...billingDetails, address: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">City</label>
                  <input
                    type="text"
                    required
                    placeholder="Surat"
                    value={billingDetails.city}
                    onChange={(e) => setBillingDetails({ ...billingDetails, city: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">State</label>
                  <input
                    type="text"
                    required
                    placeholder="Gujarat"
                    value={billingDetails.state}
                    onChange={(e) => setBillingDetails({ ...billingDetails, state: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">ZIP Code</label>
                  <input
                    type="text"
                    required
                    placeholder="395003"
                    value={billingDetails.zip}
                    onChange={(e) => setBillingDetails({ ...billingDetails, zip: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="flex h-11 items-center justify-center gap-1 border border-slate-200 px-5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Cart
                </button>
                <button
                  type="submit"
                  className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-600 font-bold text-white hover:bg-emerald-500 transition-colors shadow-md"
                >
                  Proceed to Payment
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        );

      case 3:
        return (
          /* STEP 3: PAYMENT METHOD & REVIEW */
          <div className="max-w-xl mx-auto bg-white p-6 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50">
            <h3 className="font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800 mb-6">
              Review and Place Order
            </h3>

            {/* Billing summary */}
            <div className="text-xs space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4 mb-4 text-slate-600 dark:text-slate-400">
              <p><span className="font-bold text-slate-800 dark:text-slate-200">Customer Name:</span> {billingDetails.name}</p>
              <p><span className="font-bold text-slate-800 dark:text-slate-200">Billing Email:</span> {billingDetails.email}</p>
              {billingDetails.phone && <p><span className="font-bold text-slate-800 dark:text-slate-200">Phone Contact:</span> {billingDetails.phone}</p>}
              <p><span className="font-bold text-slate-800 dark:text-slate-200">Address:</span> {billingDetails.address}, {billingDetails.city}, {billingDetails.state} {billingDetails.zip}</p>
            </div>

            {/* Select Method */}
            <label className="block text-xs font-bold text-slate-500 uppercase mb-3">Choose Payment Method</label>
            <div className="space-y-2.5">
              {[
                { id: "razorpay", label: "Razorpay Checkout (UPI/Netbanking/Wallets)", icon: ShieldCheck },
                { id: "upi", label: "Direct UPI payment (Prefill)", icon: CreditCard },
                { id: "card", label: "Debit/Credit Card (Prefill)", icon: CreditCard },
              ].map((m) => {
                const Icon = m.icon;
                const isSelected = selectedPaymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedPaymentMethod(m.id as any)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-xs font-bold transition-all ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/20 text-emerald-800 dark:text-emerald-400"
                        : "border-slate-200 hover:border-slate-350 text-slate-700 dark:border-slate-800 dark:text-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4.5 w-4.5 text-slate-400" />
                      <span>{m.label}</span>
                    </div>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        isSelected ? "border-emerald-600 bg-emerald-600 text-white text-[8px]" : "border-slate-300"
                      }`}
                    >
                      {isSelected && "✓"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Total display */}
            <div className="mt-6 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-5 text-slate-900 dark:text-white">
              <span className="text-xs font-bold">Total Price:</span>
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                INR {total.toFixed(2)}
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="flex h-11 items-center justify-center gap-1 border border-slate-200 px-5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
              <button
                onClick={submitPayment}
                disabled={isProcessingPayment}
                className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-900 font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 dark:hover:bg-slate-200 transition-colors shadow-md disabled:opacity-50"
              >
                {isProcessingPayment ? "Processing..." : `Pay INR ${total.toFixed(2)}`}
              </button>
            </div>
          </div>
        );

      case 4:
        return (
          /* STEP 4: ORDER CONFIRMATION SUCCESS */
          <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800/50 text-center">
            <div className="flex justify-center text-emerald-600">
              <CheckCircle2 className="h-16 w-16" />
            </div>
            
            <h2 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Order Placed Successfully!</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Thank you for purchasing from TexStitch. Your payment has been verified.
            </p>

            {completedOrder && (
              <div className="mt-6 inline-block bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-400">
                Order ID: {completedOrder.id}
              </div>
            )}

            {/* List purchased items with download buttons */}
            <div className="mt-8 text-left border-t border-slate-100 dark:border-slate-800 pt-6">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4">Purchased Designs</h3>
              <div className="space-y-3">
                {completedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-slate-50/50 p-3 rounded-xl border border-slate-100 dark:bg-slate-950/20 dark:border-slate-800/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg overflow-hidden shrink-0 border">
                        <NetworkImage src={item.image} alt={item.title} className="h-full w-full object-contain" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-900 dark:text-white block">{item.title}</span>
                        <span className="text-[10px] text-slate-400">{item.license}</span>
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        if (item.designFilePath) {
                          await downloadFile(item.designFilePath, `${item.title}.zip`);
                        } else {
                          toast.error("No design file is linked. Please contact support.");
                        }
                      }}
                      className="rounded-full bg-slate-900 p-2 text-white hover:bg-slate-850 dark:bg-slate-50 dark:text-slate-950 transition-colors shadow-sm"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Next navigation */}
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/profile?tab=Orders"
                className="flex h-11 items-center justify-center gap-1.5 border border-slate-200 px-6 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
              >
                <FileText className="h-4 w-4" />
                View Purchases & Invoices
              </Link>

              <Link
                href="/browse"
                className="flex h-11 items-center justify-center bg-emerald-600 px-6 rounded-full text-xs font-bold text-white hover:bg-emerald-500 shadow-md"
              >
                Continue Browsing
              </Link>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 flex-1">
        {renderStepperHeader()}
        {renderStepContent()}
      </main>

      <Footer />
    </div>
  );
}
