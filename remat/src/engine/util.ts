/** Round to one decimal place, matching the legacy extractor's `Math.round(v*10)/10`. */
export function round1(v: number): number {
  return Math.round(v * 10) / 10;
}
