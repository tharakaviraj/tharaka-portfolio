import SitePage from '../components/site-page';

const cases = [
  {
    code: 'CASE / 001',
    name: 'CHESS ARENA PRO',
    subtitle: 'Online multiplayer chess',
    summary: 'A browser-based chess platform designed to connect players through authenticated access and live multiplayer sessions.',
    challenge: 'Create a web experience where players can sign in and take part in online chess games without exposing trusted identity checks to the browser.',
    build: [
      'Google sign-in with server-side token verification before issuing an authenticated session.',
      'Multiplayer gameplay with real-time communication and a responsive interface.',
      'Cloudflare Workers for the application backend and Neon PostgreSQL for persistent data.',
    ],
    flow: ['Player browser', 'Cloudflare Worker', 'Neon PostgreSQL'],
    security: ['Verify identity on the server before creating an authenticated session.', 'Keep service credentials in server-side configuration, not in browser bundles.', 'Use HTTPS endpoints and validate requests at the application boundary.'],
    tags: ['Cloudflare Workers', 'Neon PostgreSQL', 'Google OAuth', 'GitHub Actions'],
    url: 'https://chess-arena-pro.softviraj.workers.dev/',
  },
  {
    code: 'CASE / 002',
    name: 'VIRAJ AI STUDIO 1.3',
    subtitle: 'Multi-provider AI application',
    summary: 'A FastAPI-based AI studio connecting more than one model provider behind a practical web workflow.',
    challenge: 'Make model experimentation easier by giving the application a consistent backend path for different provider options.',
    build: [
      'Python FastAPI backend with provider routing for OpenRouter and NVIDIA NIM.',
      'Model selection and structured prompt experimentation.',
      'Environment-driven API key handling so credentials remain on the server side.',
    ],
    flow: ['Web interface', 'FastAPI backend', 'OpenRouter / NVIDIA NIM'],
    security: ['Keep provider API keys in environment variables or managed secrets.', 'Avoid returning credentials or internal provider configuration to the client.', 'Handle provider failures with clear, bounded error responses.'],
    tags: ['Python', 'FastAPI', 'OpenRouter', 'NVIDIA NIM'],
  },
  {
    code: 'CASE / 003',
    name: 'CV BUILDER, BILLING & WEB TOOLS',
    subtitle: 'Practical browser utilities',
    summary: 'A collection of focused tools for resumes, repair-shop operations and everyday browser workflows.',
    challenge: 'Bring several practical tasks into simple interfaces that are quick to use and easy to understand.',
    build: [
      'A CV and resume builder with 20 template designs and print-friendly layouts.',
      'Repair-shop billing and job-card workflows for fault notes, parts and service totals.',
      'Separate speed-test and private-chat tools.',
    ],
    flow: ['Browser tools', 'Task-specific UI', 'Ready-to-use output'],
    security: ['Treat user-entered information as untrusted input.', 'Avoid placing private customer or chat data in public pages.', 'Keep each utility focused on the task it needs to perform.'],
    tags: ['Web UI', 'CV templates', 'Job cards', 'Billing', 'Browser tools'],
  },
];

function Flow({ steps }: { steps: string[] }) {
  return <div className="mt-5 flex flex-wrap items-center gap-2" aria-label={'Architecture flow: ' + steps.join(' to ')}>{steps.map((step, index) => <div key={step} className="flex items-center gap-2"><span className="rounded-xl border border-cyan-300/20 bg-cyan-300/[.06] px-3 py-3 text-center font-mono text-[10px] leading-5 text-cyan-100">{step}</span>{index < steps.length - 1 && <span className="font-mono text-emerald-300" aria-hidden="true">→</span>}</div>)}</div>;
}

export default function CaseStudiesPage() {
  return (
    <SitePage eyebrow="Build log / Architecture notes" title="Project case studies." description="A closer look at selected builds: the problem, the implementation choices, the high-level system flow and the security considerations. Architecture diagrams are intentionally high-level and do not reveal secrets or private deployment configuration.">
      <div className="space-y-6">
        {cases.map((item) => (
          <article key={item.code} className="overflow-hidden rounded-[26px] border border-white/[.09] bg-[#0b1421]/90">
            <div className="border-b border-white/[.07] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3"><p className="font-mono text-[10px] font-bold tracking-[.18em] text-emerald-300">{item.code}</p><span className="rounded-full border border-white/10 px-3 py-1 text-[10px] text-slate-400">{item.subtitle}</span></div>
              <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">{item.name}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">{item.summary}</p>
              <div className="mt-6 flex flex-wrap gap-2">{item.tags.map((tag) => <span key={tag} className="rounded-lg border border-white/[.08] bg-white/[.03] px-3 py-2 font-mono text-[9px] text-slate-300">{tag}</span>)}</div>
              {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-xl bg-emerald-300 px-4 text-xs font-bold text-[#062016] transition hover:bg-emerald-200">Open live project <span aria-hidden="true">↗</span></a>}
            </div>
            <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-2">
              <section><h3 className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200">01 / Challenge</h3><p className="mt-3 text-sm leading-7 text-slate-300">{item.challenge}</p><h3 className="mt-7 font-mono text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200">02 / Implementation</h3><ul className="mt-3 space-y-3">{item.build.map((entry) => <li key={entry} className="flex gap-3 text-xs leading-6 text-slate-400"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" />{entry}</li>)}</ul></section>
              <section><h3 className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200">03 / High-level architecture</h3><Flow steps={item.flow} /><h3 className="mt-8 font-mono text-[10px] font-bold uppercase tracking-[.18em] text-cyan-200">04 / Security considerations</h3><ul className="mt-3 space-y-3">{item.security.map((entry) => <li key={entry} className="flex gap-3 text-xs leading-6 text-slate-400"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />{entry}</li>)}</ul></section>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-7 text-[11px] leading-6 text-slate-500">These are concise portfolio case studies, not independent security audits. Private keys, customer information, internal IP addresses and sensitive implementation details are intentionally excluded.</p>
    </SitePage>
  );
}
