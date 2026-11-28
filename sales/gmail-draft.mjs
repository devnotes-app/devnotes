// The only devnotes code that talks to Gmail. It creates drafts.
// There is no send here, on purpose: a human sends from Gmail.
//   node --env-file=.env sales/gmail-draft.mjs sales/out/<id>/draft.md
import { readFileSync } from 'node:fs';

const API = 'https://gmail.googleapis.com/gmail/v1/users/me';
const file = process.argv[2];
if (!file) fail('usage: make draft LEAD=<contact id>');

// draft.md: To: and Subject: lines, a blank line, then the body.
const { to, subject, body } = parse(readFileSync(file, 'utf8'));
const token = await accessToken();

// users.drafts.create, and nothing else.
const draft = await fetch(`${API}/drafts`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ message: { raw: toRaw(to, subject, body) } }),
}).then((r) => r.json());
if (!draft.id) fail(`Gmail: ${JSON.stringify(draft.error ?? draft)}`);
console.log(`draft ${draft.id} for ${to}. Not sent.`);

// A short-lived access token from the refresh token in .env
async function accessToken() {
  const env = process.env;
  if (!env.GMAIL_REFRESH_TOKEN) fail('GMAIL_* values are missing from .env');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env.GMAIL_CLIENT_ID ?? '',
      client_secret: env.GMAIL_CLIENT_SECRET ?? '',
      refresh_token: env.GMAIL_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  const { access_token } = await res.json();
  if (!access_token) fail('Gmail sign-in failed: check GMAIL_* in .env');
  return access_token;
}

function parse(text) {
  const t = text.replace(/\r\n/g, '\n');
  const cut = t.indexOf('\n\n');
  if (cut < 0) fail(`${file}: To:, Subject:, a blank line, then the body`);
  const head = t.slice(0, cut).split('\n');
  const field = (name) => {
    const line = head.find((l) => l.startsWith(`${name}:`));
    return line ? line.slice(name.length + 1).trim() : '';
  };
  const to = field('To');
  const subject = field('Subject');
  if (!to || !subject) fail(`${file}: needs To: and Subject: lines`);
  return { to, subject, body: t.slice(cut + 2) };
}

// One RFC 2822 message, base64url-encoded, as the Gmail API wants it.
function toRaw(to, subject, body) {
  const mime = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    '',
    body.replace(/\n/g, '\r\n'),
  ].join('\r\n');
  return Buffer.from(mime).toString('base64url');
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}
