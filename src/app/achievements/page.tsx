import SitePage from '../components/site-page';

const milestones = [
  { value: '07', label: 'Projects & labs published', detail: 'Seven project and lab entries are presented in the portfolio.' },
  { value: '20', label: 'CV / resume templates', detail: 'A twenty-template resume builder is included in the published web-tools suite.' },
  { value: '2', label: 'AI provider integrations', detail: 'VIRAJ AI STUDIO 1.3 is described with OpenRouter and NVIDIA NIM integrations.' },
  { value: '433MHz', label: 'Embedded RF work', detail: 'Arduino RF gate-control work is included alongside ESP32 and 12V DC builds.' },
];

const platforms = ['Kali Linux', 'VirtualBox', 'Cisco Packet Tracer', 'Hack The Box', 'TryHackMe'];

export default function AchievementsPage() {
  return (
    <SitePage eyebrow="Milestones / Credentials" title="Achievements & verified credentials." description="A record of tangible project milestones and a dedicated place for certificates. The portfolio only presents credentials when their details can be checked; no qualifications are invented.">
      <section aria-labelledby="milestone-heading">
        <div className="mb-5"><p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-emerald-300">Build milestones</p><h2 id="milestone-heading" className="mt-2 font-display text-2xl font-bold text-white">Work you can explore.</h2></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{milestones.map((item) => <article key={item.label} className="rounded-[22px] border border-white/[.09] bg-[#0b1421]/90 p-5"><p className="font-display text-3xl font-bold text-emerald-200">{item.value}</p><h3 className="mt-4 text-sm font-bold text-white">{item.label}</h3><p className="mt-2 text-xs leading-6 text-slate-400">{item.detail}</p></article>)}</div>
      </section>
      <section className="mt-10 rounded-[24px] border border-cyan-300/15 bg-cyan-300/[.035] p-6 sm:p-8">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200">Practice environments</p>
        <h2 className="mt-2 font-display text-xl font-bold text-white">Security learning toolkit</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">These are tools and platforms used for authorised learning and lab practice. They are not presented as professional certifications or proof of course completion.</p>
        <div className="mt-5 flex flex-wrap gap-2">{platforms.map((platform) => <span key={platform} className="rounded-lg border border-cyan-200/15 bg-[#07111c] px-3 py-2 text-xs font-medium text-cyan-100">{platform}</span>)}</div>
      </section>
      <section className="mt-10 rounded-[24px] border border-dashed border-white/15 bg-[#0b1421]/80 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-amber-200">Credentials / Verification</p><h2 className="mt-2 font-display text-xl font-bold text-white">Certificates will appear here when verified.</h2></div><span className="rounded-full border border-amber-200/20 bg-amber-200/[.06] px-3 py-1.5 font-mono text-[9px] text-amber-100">AWAITING VERIFIED RECORDS</span></div>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-400">No certificate has been published in this portfolio yet. Official certificate titles, issuers, dates and credential links can be added after the original records are provided and checked.</p>
        <a href="mailto:tharaka.viraj7@gmail.com?subject=Portfolio%20certificate%20update" className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-4 text-xs font-semibold text-slate-200 transition hover:border-emerald-300/30 hover:text-emerald-200">Contact to update credentials <span aria-hidden="true">↗</span></a>
      </section>
    </SitePage>
  );
}
