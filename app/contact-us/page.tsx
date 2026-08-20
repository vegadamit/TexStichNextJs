"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import toast from "react-hot-toast";
import { doc, getDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/firebase/firebaseClient";

export default function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [contactInfo, setContactInfo] = useState({
    email: "support@texstitch.com",
    phone: "+91 99999 88888 (10 AM to 6 PM IST)",
    address: "Embroidery Digitizing Tower, Ring Road, Surat, Gujarat, 395003"
  });

  useEffect(() => {
    const fetchContactInfo = async () => {
      try {
        const docRef = doc(db, "settings", "contact");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setContactInfo({
            email: data.email || "support@texstitch.com",
            phone: data.phone || "+91 99999 88888 (10 AM to 6 PM IST)",
            address: data.address || "Embroidery Digitizing Tower, Ring Road, Surat, Gujarat, 395003"
          });
        }
      } catch (err) {
        console.error("Error fetching contact info:", err);
      }
    };
    fetchContactInfo();
  }, []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "messages"), {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        status: "Pending",
        createdAt: serverTimestamp(),
      });
      toast.success("Thank you! Your message has been sent to our digitizing support team.");
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      console.error("Error sending contact message:", err);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <Header />

      <main className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-4 mb-8">
          Contact Us
        </h1>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Left Column: Details */}
          <div className="flex-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
              <h3 className="font-bold text-slate-900 dark:text-white mb-4">Support Channels</h3>
              
              <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>{contactInfo.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>{contactInfo.phone}</span>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-emerald-600 shrink-0" />
                  <span>{contactInfo.address}</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-100 p-5 rounded-2xl text-xs dark:bg-slate-900 text-slate-500 dark:text-slate-400 border dark:border-slate-800">
              <span className="font-bold text-slate-800 dark:text-slate-200 block mb-1">Custom Digitizing Orders:</span>
              Want to convert your custom brand logo SVG/PNG into a stitched embroidery file? Mail us details at custom@texstitch.com with size guidelines and fabric choices.
            </div>
          </div>

          {/* Right Column: Message Form */}
          <div className="flex-1 bg-white p-6 rounded-2xl border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Send a Message</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Email *</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Mobile Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="+91 99999 88888"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Message *</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Stitch adjustments, custom format requests, invoice corrections..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-full bg-slate-900 py-3 text-xs font-bold text-white hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-950 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
