// Minutes to read a post: words / 200, rounded (DEV-180).
// 400 words -> 2, 1,000 words -> 5.
export function readingMinutes(body: string): number {
  const words = body.split(/\s+/).filter(Boolean).length;
  return Math.round(words / 200);
}
