"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Leaf } from "lucide-react";

export function SplashLoader() {
  const pathname = usePathname();
  const [showSplash, setShowSplash] = useState(false);
  const [fading, setFading] = useState(false);
  const [navProgress, setNavProgress] = useState(0);

  // First-visit-per-session branded splash screen
  useEffect(() => {
    try {
      const seen = sessionStorage.getItem("sq_splash_seen");
      if (!seen) {
        setShowSplash(true);
        sessionStorage.setItem("sq_splash_seen", "1");
        const t1 = setTimeout(() => setFading(true), 750);
        const t2 = setTimeout(() => setShowSplash(false), 1150);
        return () => {
          clearTimeout(t1);
          clearTimeout(t2);
        };
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Subtle top progress bar on route transitions
  useEffect(() => {
    setNavProgress(35);
    const t1 = setTimeout(() => setNavProgress(85), 120);
    const t2 = setTimeout(() => setNavProgress(100), 300);
    const t3 = setTimeout(() => setNavProgress(0), 500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [pathname]);

  return (
    <>
      {/* Top Route Progress Bar */}
      {navProgress > 0 && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 z-[100] h-[3px] pointer-events-none"
        >
          <div
            className="h-full bg-gradient-to-r from-[#B88753] via-[#D9B78D] to-[#203B29] transition-all duration-200 ease-out"
            style={{ width: `${navProgress}%` }}
          />
        </div>
      )}

      {/* Branded Splash Overlay */}
      {showSplash && (
        <div
          aria-label="Loading South Quality Cane Furniture"
          className={`fixed inset-0 z-[120] bg-[#1E3526] flex flex-col items-center justify-center px-6 transition-opacity duration-400 ${
            fading ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full border-2 border-[#D9B78D]/60 bg-[#264431] flex items-center justify-center shadow-lg animate-pulse">
              <Leaf size={30} className="text-[#D9B78D]" />
            </div>

            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF6F0] tracking-tight">
                South Quality
              </h2>
              <p className="text-xs tracking-[0.24em] uppercase text-[#D9B78D] mt-1">
                Cane Furniture
              </p>
            </div>

            <div className="w-44 h-1 rounded-full bg-[#2E4F39] overflow-hidden mt-2">
              <div
                className="h-full bg-[#D9B78D] rounded-full transition-all duration-700 ease-out"
                style={{ width: fading ? "100%" : "65%" }}
              />
            </div>

            <p className="text-xs text-[#C2D3C7] tracking-wide">
              Handcrafted in Tamil Nadu
            </p>
          </div>
        </div>
      )}
    </>
  );
}
