import { createHmac, timingSafeEqual } from 'node:crypto';
import express, { Router } from 'express';

// DEV-201: Sentry's issue webhooks become a repository_dispatch
// (prod-error) for the triage workflow. Sentry can't send a GitHub
// token, so this route checks Sentry's signature and adds one.
export type Dispatch = (payload: Record<string, string>) => Promise<boolean>;

export const githubDispatch: Dispatch = async (payload) => {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}/dispatches`, {
    method: 'POST',
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${process.env.GITHUB_DISPATCH_TOKEN}`,
    },
    body: JSON.stringify({ event_type: 'prod-error', client_payload: payload }),
  });
  return res.status === 204;
};

// HMAC-SHA256 of the exact bytes, keyed with the integration's client secret.
function signedBySentry(body: unknown, signature?: string): boolean {
  const secret = process.env.SENTRY_CLIENT_SECRET;
  if (!secret || !signature || !Buffer.isBuffer(body)) return false;
  const want = createHmac('sha256', secret).update(body).digest('hex');
  return signature.length === want.length
    && timingSafeEqual(Buffer.from(signature), Buffer.from(want));
}

export function hookRoutes(dispatch: Dispatch = githubDispatch) {
  const router = Router();
  router.post('/hooks/sentry', express.raw({ type: 'application/json' }), async (req, res) => {
    if (!signedBySentry(req.body, req.get('sentry-hook-signature'))) {
      res.status(401).end();
      return;
    }
    const event = JSON.parse(req.body.toString('utf8'));
    if (req.get('sentry-hook-resource') !== 'issue' || event.action !== 'created') {
      res.status(204).end();
      return;
    }
    const issue = event.data.issue;
    const ok = await dispatch({
      source: 'sentry', id: issue.shortId, title: issue.title,
      where: issue.culprit, url: issue.web_url,
    });
    res.status(ok ? 202 : 502).end();
  });
  return router;
}
