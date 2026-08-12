// components/SplashGate.tsx
"use client";

import { useEffect, useState } from "react";

type Phase = "hold" | "zoom" | "reveal";

export default function SplashGate({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("hold");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("zoom"), 700);
    const t2 = setTimeout(() => setPhase("reveal"), 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <>
      {phase !== "reveal" && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink overflow-hidden">
          <div
            className={`flex items-center gap-3 transition-all duration-700 ease-in ${
              phase === "zoom" ? "scale-[8] opacity-0" : "scale-100 opacity-100"
            }`}
            style={{ transformOrigin: "center center" }}
          >
            <div className="w-10 h-10 rounded-xl bg-ink border-2 border-redpen flex items-center justify-center shrink-0">
              <div
                className="w-3 h-3 rounded-full border-2 border-highlight"
                style={{ transform: "rotate(-8deg)" }}
              />
            </div>
            <span className="font-display font-semibold text-2xl text-paper">RoastMyResume</span>
          </div>
        </div>
      )}

      <div className={phase === "reveal" ? "animate-fadeIn" : "opacity-0"}>{children}</div>
    </>
  );
}