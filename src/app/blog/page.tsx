import SitePage from '../components/site-page';

const articles = [
  { title: 'A practical security baseline for static portfolio sites', slug: 'static-site-security-baseline', category: 'WEB SECURITY', read: '5 MIN READ', summary: 'A practical checklist for security headers, content policies, secret handling and keeping serverless endpoints small.' },
  { title: 'Running local AI workflows with Ollama and Qwen', slug: 'local-ai-ollama-qwen', category: 'LOCAL AI', read: '6 MIN READ', summary: 'How local inference fits into a practical development workflow, and the trade-offs to consider when choosing a model.' },
  { title: 'Building an isolated cybersecurity practice lab', slug: 'isolated-cybersecurity-lab', category: 'CYBERSECURITY', read: '5 MIN READ', summary: 'A safe learning setup using virtual machines, network simulation and authorised training platforms.' },
];

export default function BlogPage() {
  return (
    <SitePage eyebrow="Field notes / Technical writing" title="Tech blog & build logs." description="Practical notes from the intersection of cybersecurity, software engineering, local AI and hardware. The articles focus on safe, repeatable approaches rather than unverified claims.">
      <div className="grid gap-4 lg:grid-cols-2">
        {articles.map((article, index) => (
          <article key={article.slug} className="group flex min-h-[250px] flex-col rounded-[24px] border border-white/[.09] bg-[#0b1421]/90 p-6 transition hover:-translate-y-1 hover:border-cyan-300/25">
            <div className="flex items-center justify-between gap-3"><span className="font-mono text-[9px] font-bold tracking-[.16em] text-emerald-300">{article.category}</span><span className="font-mono text-[9px] text-slate-600">{article.read}</span></div>
            <p className="mt-7 font-mono text-[10px] text-slate-600">FIELD NOTE / {String(index + 1).padStart(2, '0')}</p>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug text-white">{article.title}</h2>
            <p className="mt-3 flex-1 text-sm leading-7 text-slate-400">{article.summary}</p>
            <a href={'/blog/' + article.slug} className="mt-6 inline-flex min-h-10 items-center gap-2 self-start rounded-xl border border-cyan-300/20 px-4 text-xs font-bold text-cyan-200 transition hover:bg-cyan-300/[.08]">Read article <span aria-hidden="true">↗</span></a>
          </article>
        ))}
      </div>
      <p className="mt-7 font-mono text-[10px] text-slate-600">PUBLISHED: 30 DEC 2026 · TECHNICAL FIELD NOTES</p>
    </SitePage>
  );
}
