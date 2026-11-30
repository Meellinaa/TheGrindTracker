export const OFFER_CELEBRATION_INTERVAL = 30 * 60 * 1000;

export function shouldCelebrateOffer(hasOffer: boolean, newOffer: boolean, lastCelebrated: number, now: number) {
  return hasOffer && (newOffer ? now - lastCelebrated >= 10_000 : now - lastCelebrated >= OFFER_CELEBRATION_INTERVAL);
}