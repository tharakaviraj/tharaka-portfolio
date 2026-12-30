import SitePage from '../components/site-page';
import PrintResumeButton from './print-button';

const groups = [
  { title: 'Software & development', items: ['Python', 'TypeScript', 'Next.js', 'FastAPI', 'Tailwind CSS', 'REST APIs'] },
  { title: 'Cybersecurity & networking', items: ['Kali Linux', 'VirtualBox', 'Cisco Packet Tracer', 'Hack The Box', 'TryHackMe', 'Defensive security practice'] },
  { title: 'AI & automation', items: ['Ollama', 'Qwen', 'LM Studio', 'OpenRouter', 'NVIDIA NIM', 'n8n', 'Piper TTS', 'FFmpeg'] },
  { title: 'Hardware & embedded', items: ['PC / laptop diagnostics', 'Printer & GPU troubleshooting', 'ESP32', 'Arduino', '433MHz RF projects'] },
];

export default function ResumePage() {
  return (
    <SitePage eyebrow="Profile / Resume" title="Technical resume." description="A concise overview of published technical focus areas, tools and selected builds. Use the print control to save a PDF copy from your browser.">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-300/15 bg-emerald-300/[.045] p-4">
        <p className="max-w-xl text-xs leading-6 text-emerald-100/80">This resume uses project and skill information already published on the portfolio. It does not invent employers, job dates, education or certificates.</p>
        <PrintResumeButton />
      </div>
      <article id="resume-print-area" className="resume-paper overflow-hidden rounded-[26px] border border-white/[.10] bg-[#f8fafc] text-slate-900 shadow-2xl">
        <header className="resume-header border-b-4 border-emerald-500 bg-[#0b1421] px-6 py-8 text-white sm:px-10 sm:py-10">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[.25em] text-emerald-300">Cybersecurity / Full-Stack AI / Hardware</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">Tharaka Viraj Chathuranga</h2>
          <p className="mt-3 text-sm text-slate-300">Technical Profile · Kegalle, Sri Lanka</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-300"><a href="mailto:tharaka.viraj7@gmail.com">tharaka.viraj7@gmail.com</a><a href="https://wa.me/94754913401">+94 75 491 3401</a><a href="https://tharaka-portfolio.pages.dev">tharaka-portfolio.pages.dev</a></div>
        </header>
        <div className="resume-body grid gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.25fr_.75fr]">
          <div className="space-y-8">
            <section><h3 className="resume-section-title">Professional profile</h3><p className="resume-copy mt-3 text-sm leading-7 text-slate-700">Hands-on technical builder working across secure web applications, AI integrations, authorised cybersecurity learning environments, hardware diagnostics, embedded electronics and local AI automation. Focused on understanding systems, building practical solutions, testing carefully and improving reliability.</p></section>
            <section><h3 className="resume-section-title">Selected projects</h3><div className="mt-4 space-y-5">
              <div><h4 className="text-sm font-bold text-slate-900">CHESS ARENA PRO</h4><p className="resume-copy mt-1 text-xs leading-6 text-slate-600">Online multiplayer chess platform with Google sign-in and real-time communication, using Cloudflare Workers and Neon PostgreSQL.</p></div>
              <div><h4 className="text-sm font-bold text-slate-900">VIRAJ AI STUDIO 1.3</h4><p className="resume-copy mt-1 text-xs leading-6 text-slate-600">FastAPI-based AI studio integrating OpenRouter and NVIDIA NIM for model selection and prompt workflows.</p></div>
              <div><h4 className="text-sm font-bold text-slate-900">CV Builder, Billing & Web Tools</h4><p className="resume-copy mt-1 text-xs leading-6 text-slate-600">Browser tools including a 20-template CV builder, repair-shop billing and job cards, speed testing and private chat.</p></div>
              <div><h4 className="text-sm font-bold text-slate-900">Ethical Hacking & Network Labs</h4><p className="resume-copy mt-1 text-xs leading-6 text-slate-600">Authorised security practice, virtual lab environments and network simulations using Kali Linux, VirtualBox and Packet Tracer.</p></div>
              <div><h4 className="text-sm font-bold text-slate-900">ESP32 Rover & Arduino RF Gate</h4><p className="resume-copy mt-1 text-xs leading-6 text-slate-600">Embedded projects combining an ESP32 rover, Arduino control, 12V DC and 433MHz RF hardware.</p></div>
            </div></section>
          </div>
          <aside className="space-y-8">
            <section><h3 className="resume-section-title">Technical skills</h3><div className="mt-4 space-y-5">{groups.map((group) => <div key={group.title}><h4 className="text-xs font-bold text-slate-800">{group.title}</h4><p className="resume-copy mt-2 text-xs leading-6 text-slate-600">{group.items.join(' · ')}</p></div>)}</div></section>
            <section><h3 className="resume-section-title">Working principles</h3><ul className="resume-copy mt-3 list-disc space-y-2 pl-4 text-xs leading-6 text-slate-600"><li>Use isolated, authorised environments for security learning.</li><li>Keep application secrets out of browser code and public repositories.</li><li>Test changes in stages and document reliability considerations.</li><li>Prefer practical, maintainable and accessible interfaces.</li></ul></section>
            <section><h3 className="resume-section-title">Portfolio</h3><a className="resume-link mt-3 inline-block text-xs font-semibold text-emerald-700 underline" href="https://tharaka-portfolio.pages.dev">View projects and technical notes</a></section>
          </aside>
        </div>
        <div className="resume-footer border-t border-slate-200 px-6 py-4 text-[10px] text-slate-500 sm:px-10">THARAKA VIRAJ · Technical Profile · Updated December 2026</div>
      </article>
      <p className="mt-5 text-[11px] leading-6 text-slate-500">PDF tip: choose “Save as PDF” in your browser’s print destination. You can update this resume later as new verified experience and credentials are added.</p>
    </SitePage>
  );
}
