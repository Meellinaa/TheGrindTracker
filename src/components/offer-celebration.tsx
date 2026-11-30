import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { JobState } from "@/hooks/use-job-tracker";
import { shouldCelebrateOffer } from "@/lib/offer-celebration";

const SESSION_KEY = "job-tracker-offer-celebration-time";

export function OfferCelebration({ map, hydrated }: { map: Record<string, JobState>; hydrated: boolean }) {
  const previous = useRef<Set<string> | null>(null);
  const lastCelebrated = useRef(0);
  const [pieces, setPieces] = useState<CSSProperties[]>([]);

  useEffect(() => {
    if (!hydrated) return;
    const offers = new Set(Object.keys(map).filter((id) => map[id]?.status === "offer"));
    const newOffer = previous.current !== null && [...offers].some((id) => !previous.current?.has(id));
    if (previous.current === null) {
      try { lastCelebrated.current = Number(sessionStorage.getItem(SESSION_KEY)) || 0; } catch { /* Session storage is optional. */ }
    }
    previous.current = offers;
    const celebrate = (isNewOffer = false) => {
      const now = Date.now();
      if (document.visibilityState !== "visible" || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !shouldCelebrateOffer(offers.size > 0, isNewOffer, lastCelebrated.current, now)) return;
      lastCelebrated.current = now;
      try { sessionStorage.setItem(SESSION_KEY, String(now)); } catch { /* Never change tracker storage. */ }
      setPieces(Array.from({ length: 75 }, () => ({
        left: `${Math.random() * 100}%`,
        "--confetti-drift": `${(Math.random() - 0.5) * 160}px`,
        "--confetti-spin": `${(Math.random() - 0.5) * 1440}deg`,
        animationDuration: `${3.5 + Math.random() * 2}s`,
        animationDelay: `${Math.random() * 0.7}s`,
      } as CSSProperties)));
    };
    celebrate(newOffer);
    if (offers.size === 0) return;
    // Existing offers celebrate again without any status edits or reloads.
    const timer = window.setInterval(() => celebrate(), 30_000);
    const onVisible = () => celebrate();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [map, hydrated]);

  useEffect(() => {
    if (pieces.length === 0) return;
    const timer = window.setTimeout(() => setPieces([]), 6500);
    return () => window.clearTimeout(timer);
  }, [pieces]);

  if (pieces.length === 0) return null;
  return <div className="offer-confetti" aria-hidden="true">
    {pieces.map((style, index) => <span key={index} className={`offer-confetti-piece offer-confetti-color-${index % 5}`} style={style} />)}
  </div>;
}