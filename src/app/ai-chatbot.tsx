'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const quickPrompts = [
  'What projects have you built?',
  'Tell me about your skills',
  'How can I contact Tharaka?',
];

export default function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: 'ආයුබෝවන්! 👋 මම VIRAJ AI Assistant. Tharaka ගේ projects, skills සහ services ගැන මගෙන් අහන්න.' },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  async function sendMessage(value: string) {
    const content = value.trim();
    if (!content || busy || content.length > 1000) return;
    const next = [...messages, { role: 'user' as const, content }];
    setMessages(next);
    setInput('');
    setError('');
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-[90] font-sans sm:bottom-6 sm:right-6" data-testid="ai-chatbot">
      {open && (
        <section aria-label="VIRAJ AI Assistant chat" className="mb-3 flex h-[min( min(680px,calc(100dvh-110px)),560px)] w-[min( calc(100vw-28px),390px)] flex-col overflow-hidden rounded-3xl border border-sky-300/20 bg-[#08111e] shadow-[0_24px_90px_-24px_rgba(0,0,0,.9)]">
          <header className="flex items-center gap-3 border-b border-white/10 bg-[#0d1b2b] px-4 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-300/25 bg-sky-300/10 text-xl text-sky-200">✳</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">VIRAJ AI Assistant</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Portfolio support · Sinhala / English</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-lg text-slate-400 hover:bg-white/10 hover:text-white">×</button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            <p className="text-center text-[10px] text-slate-600">Ask about projects, skills, services or contact details.</p>
            {messages.map((message, index) => (
              <div key={index} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div className={message.role === 'user' ? 'max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-sky-300 px-3.5 py-3 text-xs leading-6 text-[#06101c]' : 'max-w-[90%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-white/10 bg-[#101d2d] px-3.5 py-3 text-xs leading-6 text-slate-200'}>
                  {message.content}
                </div>
              </div>
            ))}
            {busy && <div className="text-xs text-sky-200" role="status">VIRAJ AI is thinking…</div>}
            {error && <div className="rounded-xl border border-rose-300/20 bg-rose-300/5 p-3 text-xs leading-5 text-rose-200">{error}</div>}
            {messages.length === 1 && <div className="flex flex-wrap gap-2 pt-1">{quickPrompts.map((prompt) => <button key={prompt} type="button" onClick={() => void sendMessage(prompt)} className="rounded-full border border-sky-300/20 bg-sky-300/[.06] px-3 py-2 text-[10px] text-sky-100 transition hover:bg-sky-300/15">{prompt}</button>)}</div>}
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
