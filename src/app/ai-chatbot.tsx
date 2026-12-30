'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type ChatMessage = { role: 'user' | 'assistant'; content: string };
type LeadStatus = 'idle' | 'sending' | 'sent' | 'error';
type LeadDetails = {
  name: string;
  email: string;
  whatsapp: string;
  topic: string;
  message: string;
};

const quickPrompts = [
  'What projects have you built?',
  'Tell me about your skills',
  'How can I contact Tharaka?',
];

const initialLead: LeadDetails = {
  name: '',
  email: '',
  whatsapp: '',
  topic: 'Website development',
  message: '',
};

function isContactRequest(value: string): boolean {
  return (
    /\b(?:send|write|draft|message|msg|email|whatsapp|call|contact)\b.{0,80}\b(?:me|tharaka|him|you|my|number|details)\b/i.test(value) ||
    /\b(?:i want|i need|i'd like|i would like)\b.{0,80}\b(?:website|web site|contact|quote|service|project|message|email|whatsapp)\b/i.test(value) ||
    /\b(?:website|web site)\b.{0,60}\b(?:hadanna|hadan|build|create|develop|one|ona|need|want)\b/i.test(value) ||
    /\bweb(?:site|sit)\b.{0,80}\b(?:hadanna|hadan|hdaganna|build|create|develop|one|ona|need|want)\b/i.test(value) ||
    /\b(?:whtsapp|whatsapp|emalle|email|mail)\b.{0,80}\b(?:danna|dapan|yawan|karanna)\b/i.test(value) ||
    /\b(?:mata|mage|eyata|tharaka ta)\b.{0,80}\b(?:message|msg|whatsapp|whtsapp|email|emalle|contact|website|websit|web site)\b/i.test(value) ||
    /(?:මට|මගේ|ඔබට).{0,80}(?:පණිවිඩ|වට්ස්ඇප්|ඊමේල්|වෙබ් අඩවිය|වෙබ්සයිට්|කතා කරන්න|සම්බන්ධ)/u.test(value) ||
    /(?:message|msg|whatsapp|email|contact).{0,60}(?:danna|dapan|yawan|karanna|hadanna)/i.test(value)
  );
}

export default function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'ආයුබෝවන්! 👋 මම VIRAJ AI Assistant. Tharaka ගේ projects, skills සහ services ගැන මගෙන් අහන්න.' },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [leadOpen, setLeadOpen] = useState(false);
  const [lead, setLead] = useState<LeadDetails>(initialLead);
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadStatus, setLeadStatus] = useState<LeadStatus>('idle');
  const [leadError, setLeadError] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open, leadOpen, leadStatus]);

  function startContactRequest(message = '') {
    setLead((current) => ({ ...current, message: message.slice(0, 1500) || current.message }));
    setLeadConsent(false);
    setLeadStatus('idle');
    setLeadError('');
    setWhatsappUrl('');
    setLeadOpen(true);
  }

  async function sendMessage(value: string) {
    const content = value.trim();
    if (!content || busy || content.length > 1000) return;

    const next = [...messages, { role: 'user' as const, content }];
    setMessages(next);
    setInput('');
    setError('');

    // Collect contact details directly in this widget instead of sending personal
    // contact information to the AI model.
    if (isContactRequest(content)) {
      setMessages([
        ...next,
        {
          role: 'assistant',
          content: 'ඔව්! ඔබගේ website / project ඉල්ලීම Tharaka වෙත යවන්න පුළුවන්. පහත contact form එකේ නම, email, WhatsApp අංකය සහ අවශ්‍යතාවය පුරවන්න. Submit කළ පසු email එකෙන් request එක යවනවා. එම විස්තරම ඇතුළත් WhatsApp message එකකුත් සූදානම් කරනවා; WhatsApp එකේ Send ඔබන්න ඕන.',
        },
      ]);
      startContactRequest(content);
      return;
    }

    setBusy(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-8) }),
      });
      const data = await response.json() as { reply?: string; error?: string };
      if (!response.ok || !data.reply) throw new Error(data.error || 'The assistant is temporarily unavailable.');
      setMessages((current) => [...current, { role: 'assistant', content: data.reply! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not connect. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function submitContactRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (leadStatus === 'sending' || leadStatus === 'sent') return;
    if (!leadConsent) {
      setLeadError('Please confirm that Tharaka may use these details to reply to your request.');
      return;
    }

    setLeadStatus('sending');
    setLeadError('');
    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...lead, consent: true }),
      });
      const data = await response.json() as { ok?: boolean; error?: string; whatsappUrl?: string };
      if (!response.ok || !data.ok) throw new Error(data.error || 'Your contact request could not be sent. Please try again.');
      setWhatsappUrl(data.whatsappUrl || '');
      setLeadStatus('sent');
      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: 'ඔබගේ contact request එක Tharaka ගේ email එකට යැව්වා. WhatsApp එකටත් එකම විස්තර යවන්න පහත WhatsApp button එක ඔබලා, WhatsApp තුළ Send ඔබන්න.',
        },
      ]);
    } catch (err) {
      setLeadStatus('error');
      setLeadError(err instanceof Error ? err.message : 'Could not send your request. Please try again.');
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90] font-sans sm:bottom-6 sm:right-6" data-testid="ai-chatbot">
      {open && (
        <section aria-label="VIRAJ AI Assistant chat" className="mb-3 flex h-[min(650px,calc(100dvh-110px))] w-[min(410px,calc(100vw-28px))] flex-col overflow-hidden rounded-3xl border border-sky-300/20 bg-[#08111e] shadow-[0_24px_90px_-24px_rgba(0,0,0,.9)]">
          <header className="flex items-center gap-3 border-b border-white/10 bg-[#0d1b2b] px-4 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-300/25 bg-sky-300/10 text-xl text-sky-200">✳</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">VIRAJ AI Assistant</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Portfolio support · Sinhala / English</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-lg text-slate-400 hover:bg-white/10 hover:text-white">×</button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            <p className="text-center text-[10px] text-slate-600">Ask about projects, skills, services or request a call/message.</p>
            {messages.map((message, index) => (
              <div key={index} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div className={message.role === 'user' ? 'max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-sky-300 px-3.5 py-3 text-xs leading-6 text-[#06101c]' : 'max-w-[90%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-white/10 bg-[#101d2d] px-3.5 py-3 text-xs leading-6 text-slate-200'}>
                  {message.content}
                </div>
              </div>
            ))}
            {busy && <div className="text-xs text-sky-200" role="status">VIRAJ AI is thinking…</div>}
            {error && <div className="rounded-xl border border-rose-300/20 bg-rose-300/5 p-3 text-xs leading-5 text-rose-200">{error}</div>}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickPrompts.map((prompt) => <button key={prompt} type="button" onClick={() => void sendMessage(prompt)} className="rounded-full border border-sky-300/20 bg-sky-300/[.06] px-3 py-2 text-[10px] text-sky-100 transition hover:bg-sky-300/15">{prompt}</button>)}
              </div>
            )}

            {!leadOpen && (
              <button type="button" onClick={() => startContactRequest('I would like to discuss a website or project with Tharaka.')} className="w-full rounded-xl border border-sky-300/25 bg-sky-300/[.07] px-3 py-3 text-left text-xs font-semibold text-sky-100 transition hover:bg-sky-300/[.13]">
                <span className="block">Request contact from Tharaka</span>
                <span className="mt-1 block text-[10px] font-normal text-slate-400">Share your name, email, WhatsApp and project details.</span>
              </button>
            )}

            {leadOpen && (
              <form data-testid="chatbot-contact-form" onSubmit={submitContactRequest} className="space-y-3 rounded-2xl border border-sky-300/20 bg-[#0c1928] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">Contact Tharaka</h3>
                    <p className="mt-1 text-[10px] leading-5 text-slate-400">Your details go to Tharaka by email. They are not sent to the AI model.</p>
                  </div>
                  <button type="button" aria-label="Close contact request form" onClick={() => setLeadOpen(false)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-400 hover:bg-white/10">×</button>
                </div>

                {leadStatus !== 'sent' && (
                  <>
                    <div>
                      <label htmlFor="chat-lead-name" className="mb-1.5 block text-[11px] font-medium text-slate-300">Your name</label>
                      <input id="chat-lead-name" name="name" required maxLength={80} autoComplete="name" value={lead.name} onChange={(event) => setLead((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#07101b] px-3 py-2.5 text-xs text-white outline-none focus:border-sky-300/50" placeholder="Your full name" />
                    </div>
                    <div>
                      <label htmlFor="chat-lead-email" className="mb-1.5 block text-[11px] font-medium text-slate-300">Email address</label>
                      <input id="chat-lead-email" name="email" type="email" required maxLength={120} autoComplete="email" value={lead.email} onChange={(event) => setLead((current) => ({ ...current, email: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#07101b] px-3 py-2.5 text-xs text-white outline-none focus:border-sky-300/50" placeholder="you@example.com" />
                    </div>
                    <div>
                      <label htmlFor="chat-lead-whatsapp" className="mb-1.5 block text-[11px] font-medium text-slate-300">WhatsApp number (include country code)</label>
                      <input id="chat-lead-whatsapp" name="whatsapp" type="tel" required minLength={8} maxLength={24} autoComplete="tel" value={lead.whatsapp} onChange={(event) => setLead((current) => ({ ...current, whatsapp: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#07101b] px-3 py-2.5 text-xs text-white outline-none focus:border-sky-300/50" placeholder="+94 77 123 4567" />
                    </div>
                    <div>
                      <label htmlFor="chat-lead-topic" className="mb-1.5 block text-[11px] font-medium text-slate-300">What do you need?</label>
                      <select id="chat-lead-topic" name="topic" value={lead.topic} onChange={(event) => setLead((current) => ({ ...current, topic: event.target.value }))} className="w-full rounded-xl border border-white/10 bg-[#07101b] px-3 py-2.5 text-xs text-white outline-none focus:border-sky-300/50">
                        <option>Website development</option>
                        <option>AI &amp; Full-Stack</option>
                        <option>Ethical Hacking &amp; NetSec</option>
                        <option>Hardware &amp; IoT</option>
                        <option>Local AI &amp; Automation</option>
                        <option>General enquiry</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="chat-lead-message" className="mb-1.5 block text-[11px] font-medium text-slate-300">Your message / project details</label>
                      <textarea id="chat-lead-message" name="message" required minLength={4} maxLength={1500} rows={3} value={lead.message} onChange={(event) => setLead((current) => ({ ...current, message: event.target.value }))} className="w-full resize-y rounded-xl border border-white/10 bg-[#07101b] px-3 py-2.5 text-xs leading-5 text-white outline-none focus:border-sky-300/50" placeholder="Tell Tharaka what you need…" />
                    </div>
                    <label className="flex items-start gap-2 text-[10px] leading-5 text-slate-400">
                      <input type="checkbox" required checked={leadConsent} onChange={(event) => setLeadConsent(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-sky-300" />
                      <span>I agree to share these details with Tharaka so he can reply to my request by email or WhatsApp.</span>
                    </label>
                    <button type="submit" disabled={leadStatus === 'sending'} className="w-full rounded-xl bg-sky-300 px-4 py-3 text-xs font-bold text-[#06101c] transition hover:bg-sky-200 disabled:cursor-wait disabled:opacity-60">
                      {leadStatus === 'sending' ? 'Sending contact request…' : 'Send contact request'}
                    </button>
                  </>
                )}

                {leadStatus === 'sent' && (
                  <div role="status" className="space-y-3 rounded-xl border border-emerald-300/20 bg-emerald-300/[.06] p-3">
                    <p className="text-xs leading-5 text-emerald-200">Your contact request was emailed to Tharaka successfully.</p>
                    {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-[#25D366] px-4 py-3 text-center text-xs font-bold text-[#06101b] transition hover:brightness-110">Open WhatsApp and send the same details</a>}
                    <p className="text-[10px] leading-5 text-slate-400">WhatsApp opens with your name, email, number and project request already filled in. Please press Send in WhatsApp to deliver it.</p>
                  </div>
                )}
                {leadError && <p role="alert" className="rounded-xl border border-rose-300/20 bg-rose-300/[.06] p-2.5 text-[10px] leading-5 text-rose-200">{leadError}</p>}
                <p className="text-[9px] leading-4 text-slate-600">Do not enter passwords, API keys or payment details.</p>
              </form>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-white/10 bg-[#0b1624] p-3">
            <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-[#07101b] p-2 focus-within:border-sky-300/40">
              <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void sendMessage(input); } }} maxLength={1000} rows={1} aria-label="Your message" placeholder="Type your message…" className="max-h-24 min-h-9 flex-1 resize-y bg-transparent px-2 py-2 text-xs leading-5 text-white outline-none placeholder:text-slate-600" />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send message" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-300 text-[#06101c] transition hover:bg-sky-200 disabled:cursor-not-allowed disabled:opacity-40">➤</button>
            </div>
            <p className="mt-2 text-center text-[9px] text-slate-600">AI can make mistakes. Do not share passwords or private information.</p>
          </form>
        </section>
      )}
      <div className="flex justify-end">
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close VIRAJ AI chat' : 'Open VIRAJ AI chat'} className="group flex h-14 items-center gap-2 rounded-full border border-sky-200/30 bg-sky-300 px-5 text-sm font-bold text-[#06101c] shadow-[0_12px_35px_-12px_rgba(56,189,248,.75)] transition hover:-translate-y-1 hover:bg-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <span className="text-xl">{open ? '×' : '✳'}</span><span>{open ? 'Close chat' : 'Chat with AI'}</span>
        </button>
      </div>
    </div>
  );
}
