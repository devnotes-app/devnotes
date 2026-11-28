// Minutes to read a post: words / 200, rounded (DEV-180), never below 1 (DEV-189).
// 400 words -> 2, 1,000 words -> 5, one sentence -> 1.
export function readingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
