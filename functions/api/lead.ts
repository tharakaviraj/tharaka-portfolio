interface LeadBody {
  name?: unknown;
  email?: unknown;
  whatsapp?: unknown;
  topic?: unknown;
  message?: unknown;
  consent?: unknown;
}

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xyewayje';
const THARAKA_WHATSAPP = '94754913401';
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 3;
const requestCounts = new Map<string, { count: number; resetAt: number }>();
const allowedTopics = new Set([
  'Website development',
  'AI & Full-Stack',
  'Ethical Hacking & NetSec',
  'Hardware & IoT',
  'Local AI & Automation',
  'General enquiry',
]);

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const current = requestCounts.get(key);
  if (!current || current.resetAt <= now) {
    requestCounts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    if (requestCounts.size > 500) {
      for (const [id, entry] of requestCounts) {
        if (entry.resetAt <= now) requestCounts.delete(id);
      }
    }
    return true;
  }
  if (current.count >= MAX_REQUESTS_PER_WINDOW) return false;
  current.count += 1;
  return true;
}

export const onRequestPost = async ({ request }: { request: Request }) => {
  if (!isAllowedOrigin(request)) return json({ error: 'Request origin not allowed.' }, 403);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (!checkRateLimit(ip)) {
    return json({ error: 'Too many contact requests. Please wait a minute and try again.' }, 429);
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > 8_000) return json({ error: 'Contact request is too large.' }, 413);

  let body: LeadBody;
  try {
    body = await request.json() as LeadBody;
  } catch {
    return json({ error: 'Invalid contact request.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return json({ error: 'Invalid contact request.' }, 400);
  }
  if (JSON.stringify(body).length > 8_000) return json({ error: 'Contact request is too large.' }, 413);

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const whatsapp = typeof body.whatsapp === 'string' ? body.whatsapp.trim() : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const whatsappDigits = whatsapp.replace(/\D/g, '');

  if (body.consent !== true) return json({ error: 'Please confirm that Tharaka may use your contact details to reply.' }, 400);
  if (name.length < 2 || name.length > 80) return json({ error: 'Enter a name between 2 and 80 characters.' }, 400);
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Enter a valid email address.' }, 400);
  if (whatsapp.length > 24 || whatsappDigits.length < 8 || whatsappDigits.length > 15) {
    return json({ error: 'Enter a valid WhatsApp number with its country code.' }, 400);
  }
  if (!allowedTopics.has(topic)) return json({ error: 'Choose a valid project topic.' }, 400);
  if (message.length < 4 || message.length > 1500) return json({ error: 'Your message must be between 4 and 1,500 characters.' }, 400);

  try {
    const formData = new FormData();
    formData.set('name', name);
    formData.set('email', email);
    formData.set('_replyto', email);
    formData.set('whatsapp', whatsapp);
    formData.set('topic', topic);
    formData.set('message', message);
    formData.set('source', 'VIRAJ AI Assistant contact request');
    formData.set('consent', 'The visitor agreed that Tharaka may use these contact details to reply by email or WhatsApp.');
    formData.set('_subject', 'New VIRAJ AI Assistant contact request: ' + topic);
    formData.set('_gotcha', '');

    const emailResponse = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData,
    });

    if (!emailResponse.ok) {
      return json({ error: 'The email service could not accept your request. Please try again or use the contact page.' }, 502);
    }

    const whatsappMessage = [
      'Hello Tharaka, I submitted a contact request through your portfolio.',
      '',
      'CUSTOMER CONTACT DETAILS',
      'Name: ' + name,
      'Email: ' + email,
      'WhatsApp: ' + whatsapp,
      '',
      'TOPIC',
      topic,
      '',
      'MESSAGE',
      message,
    ].join('\n');

    const whatsappUrl = 'https://wa.me/' + THARAKA_WHATSAPP + '?text=' + encodeURIComponent(whatsappMessage);
    return json({ ok: true, whatsappUrl });
  } catch {
    return json({ error: 'The contact service is temporarily unavailable. Please try again shortly.' }, 503);
  }
};
