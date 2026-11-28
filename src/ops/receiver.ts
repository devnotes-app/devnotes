import express from 'express';
import { verifyHubSpot } from './hubspot';

export type DealResult = 'started' | 'duplicate';

export interface ReceiverOptions {
  secret: string; // the HubSpot app's client secret
  publicUrl: string; // the HTTPS address HubSpot calls, no trailing slash
  onDealWon: (dealId: string) => DealResult;
}

// One route: HubSpot's "Send a webhook" when a deal reaches Closed won.
export function createReceiver({ secret, publicUrl, onDealWon }: ReceiverOptions) {
  const app = express();
  // Raw bytes, not express.json(): the signature covers the unparsed body.
  app.post('/hubspot/deal-won', express.raw({ type: '*/*' }), (req, res) => {
    const body = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
    const uri = publicUrl + req.originalUrl;
    if (!verifyHubSpot(secret, 'POST', uri, body, req.get('X-HubSpot-Signature'))) {
      res.status(401).send('bad signature');
      return;
    }
    let dealId = '';
    try {
      dealId = String(JSON.parse(body).hs_object_id ?? '');
    } catch {
      // not JSON: falls through to 400
    }
    if (!/^\d+$/.test(dealId)) {
      res.status(400).send('no deal id');
      return;
    }
    const result = onDealWon(dealId);
    res.status(result === 'started' ? 202 : 200).send(result);
  });
  return app;
}
