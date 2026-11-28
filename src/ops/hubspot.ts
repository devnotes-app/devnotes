import { createHash, timingSafeEqual } from 'node:crypto';

// HubSpot workflow webhooks sign each request: X-HubSpot-Signature is the
// SHA-256 hex of app secret + HTTP method + URI + the unparsed body.
export function hubspotSignature(secret: string, method: string, uri: string, body: string): string {
  return createHash('sha256').update(secret + method + uri + body).digest('hex');
}

export function verifyHubSpot(
  secret: string, method: string, uri: string, body: string, header: string | undefined,
): boolean {
  if (!header) return false;
  const want = Buffer.from(hubspotSignature(secret, method, uri, body));
  const got = Buffer.from(header);
  return want.length === got.length && timingSafeEqual(want, got);
}
