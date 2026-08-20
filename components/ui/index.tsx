"use client";

import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";

// ================= SHIMMER LOADER =================
export const Shimmer: React.FC<{ className?: string }> = ({ className = "" }) => {
  return (
    <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded ${className}`}></div>
  );
};

// ================= NETWORK IMAGE WITH FALLBACK =================
interface NetworkImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  fallbackSrc?: string;
  alt?: string;
}

export const NetworkImage: React.FC<NetworkImageProps> = ({
  src,
  fallbackSrc = "https://images.unsplash.com/photo-1544816155-12df9643f363?q=80&w=600",
  alt = "Image",
  className = "",
  ...props
}) => {
  const [imageSrc, setImageSrc] = useState<string>(src || fallbackSrc);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isError, setIsError] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (src) {
      setImageSrc(src);
      if (imgRef.current && imgRef.current.complete) {
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }
      setIsError(false);
    } else {
      setImageSrc(fallbackSrc);
      setIsLoading(false);
    }
  }, [src, fallbackSrc]);

  const isContain = className.includes("object-contain");
  const fitClass = isContain ? "object-contain" : "object-cover";
  const cleanClassName = className
    .replace(/\bobject-contain\b/g, "")
    .replace(/\bobject-cover\b/g, "");

  return (
    <div className={`relative overflow-hidden ${cleanClassName}`}>
      {isLoading && (
        <Shimmer className="absolute inset-0 w-full h-full z-10" />
      )}
      <img
        ref={imgRef}
        {...props}
        src={imageSrc}
        alt={alt}
        className={`w-full h-full ${fitClass} transition-opacity duration-300 ${
          isLoading ? "opacity-0" : "opacity-100"
        }`}
        onLoad={() => setIsLoading(false)}
        onError={() => {
          if (!isError) {
            setIsError(true);
            setImageSrc(fallbackSrc);
          } else {
            setIsLoading(false);
          }
        }}
      />
    </div>
  );
};

// ================= MODAL SHELL =================
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 overflow-y-auto pr-1 flex-1">{children}</div>
      </div>
    </div>
  );
};
