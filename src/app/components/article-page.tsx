import type { ReactNode } from 'react';
import SitePage from './site-page';

export default function ArticlePage({ category, title, summary, children }: { category: string; title: string; summary: string; children: ReactNode }) {
  return (
    <SitePage eyebrow={'Field note / ' + category} title={title} description={summary}>
      <article className="article-content max-w-4xl rounded-[24px] border border-white/[.09] bg-[#0b1421]/90 p-6 sm:p-9">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/[.08] pb-5"><span className="font-mono text-[9px] font-bold tracking-[.18em] text-emerald-300">THARAKA VIRAJ / FIELD NOTES</span><time dateTime="2026-12-30" className="font-mono text-[9px] text-slate-500">30 DEC 2026</time></div>
        {children}
        <div className="mt-10 border-t border-white/[.08] pt-6"><a href="/blog" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-cyan-300/20 px-4 text-xs font-bold text-cyan-200 transition hover:bg-cyan-300/[.08]">← All field notes</a></div>
      </article>
      <p className="mt-5 max-w-4xl text-[10px] leading-6 text-slate-600">Educational information only. Apply security guidance only to systems you own or are explicitly authorised to test.</p>
    </SitePage>
  );
}
