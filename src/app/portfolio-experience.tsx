'use client';

import Image from 'next/image';
import Ambient3DBackground from './ambient-3d-background';
import Hero3DScene from './hero-3d-scene';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { type FormEvent, type PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from 'react';

type Category = 'AI & Full-Stack' | 'Ethical Hacking & NetSec' | 'Hardware & IoT' | 'Local AI & Automation';
type Filter = 'All' | Category;
type Project = {
  id: string; title: string; category: Category; summary: string; metric: string; role: string;
  description: string; highlights: string[]; tags: string[]; icon: string; accent: string; liveUrl?: string;
};

const projects: Project[] = [
  {
    id: 'chess-arena-pro', title: 'CHESS ARENA PRO', category: 'AI & Full-Stack',
    summary: 'A global online chess platform with Google sign-in, multiplayer gameplay and real-time communication.',
    metric: 'GLOBAL ONLINE CHESS · MULTIPLAYER', role: 'Creator & Full-Stack Developer',
    description: 'A responsive online chess platform built to bring players together. It includes Google sign-in, multiplayer gameplay, real-time game communication and a Cloudflare Workers backend backed by Neon PostgreSQL.',
    highlights: ['Google authentication with server-side token verification before issuing an authenticated session.', 'Multiplayer chess gameplay with real-time communication and a responsive interface.', 'Cloudflare Workers deployment, Neon PostgreSQL persistence and GitHub Actions automation.'],
    tags: ['Cloudflare Workers', 'Neon PostgreSQL', 'Google OAuth', 'GitHub Actions', 'Online Chess'], icon: '♟',
    accent: 'rgba(56, 189, 248, .16)', liveUrl: 'https://chess-arena-pro.softviraj.workers.dev/',
  },
  {
    id: 'viraj-ai-studio', title: 'VIRAJ AI STUDIO 1.3', category: 'AI & Full-Stack',
    summary: 'A multi-provider AI studio powered by FastAPI, OpenRouter and NVIDIA NIM.',
    metric: 'FASTAPI · OPENROUTER · NVIDIA NIM', role: 'Creator & Full-Stack AI Developer',
    description: 'A Python FastAPI application integrating OpenRouter and NVIDIA NIM providers, designed for structured prompting, model switching and responsive AI studio workflows.',
    highlights: ['Modular FastAPI backend routing requests across OpenRouter and NVIDIA NIM models.', 'Environment-driven API key handling and clear error boundaries for credential safety.', 'A low-friction interface for prompt experimentation and clean UI state transitions.'],
    tags: ['Python FastAPI', 'OpenRouter', 'NVIDIA NIM', 'AI Studio 1.3'], icon: '✳', accent: 'rgba(139, 92, 246, .16)',
  },
  {
    id: 'cv-billing-speed-chat', title: 'CV Builder, Billing & Web Tools', category: 'AI & Full-Stack',
    summary: 'A practical suite of tools: 20-template CV builder, repair-shop billing, speed test and private chat.',
    metric: '20 CV TEMPLATES · 4 WEB TOOLS', role: 'Full-Stack Web & Systems Builder',
    description: 'A collection of standalone browser tools, including a 20-template CV and resume builder, a repair-shop billing and job-card management system, a speed-test app and a private chat app.',
    highlights: ['Twenty CV/resume layouts with consistent data binding and print-friendly hierarchy.', 'Job-card intake, fault notes, parts and service totals, and billing records for repair counters.', 'Dedicated speed-test and private-chat interfaces designed for fast browser response.'],
    tags: ['20-Template CV', 'Shop Billing', 'Job Cards', 'Speed Test', 'Private Chat'], icon: '▤', accent: 'rgba(16, 185, 129, .15)',
  },
  {
    id: 'ethical-hacking-labs', title: 'Ethical Hacking & Network Labs', category: 'Ethical Hacking & NetSec',
    summary: 'Hands-on security and networking practice with Kali Linux, VirtualBox, Packet Tracer, HTB and THM.',
    metric: 'KALI · PACKET TRACER · HTB · THM', role: 'Ethical Hacking & Networking Practitioner',
    description: 'Continuous lab practice covering Linux security tooling, isolated virtual networks, routing and switching simulations, and authorised offensive and defensive security challenges.',
    highlights: ['Isolated network sandboxes in VirtualBox with Kali Linux and target lab machines.', 'Network segmentation, routing and packet-flow verification in Cisco Packet Tracer.', 'Structured enumeration, privilege-escalation and defensive-hardening notes from HTB and TryHackMe.'],
    tags: ['Kali Linux', 'VirtualBox', 'Cisco Packet Tracer', 'Hack The Box', 'TryHackMe'], icon: '⌘', accent: 'rgba(56, 189, 248, .14)',
  },
  {
    id: 'hardware-repair', title: 'PC, Laptop, Printer & GPU Repair', category: 'Hardware & IoT',
    summary: 'Diagnostics and component-level troubleshooting for computers, printers and graphics cards.',
    metric: 'PC · LAPTOP · PRINTER · GPU', role: 'Hardware Diagnostic & Repair Specialist',
    description: 'Hands-on hardware troubleshooting across PCs, laptops, printers and GPUs—isolating power, thermal, display, graphics and mechanical faults before replacing or repairing components.',
    highlights: ['Systematic fault isolation across motherboards, GPUs, laptop power/cooling and printer assemblies.', 'Thermal and reliability checks to verify stability under sustained load.', 'Clear job-card documentation and transparent repair diagnostics.'],
    tags: ['PC & Laptop Repair', 'Printer Repair', 'GPU Repair', 'Diagnostics'], icon: '⌁', accent: 'rgba(245, 158, 11, .15)',
  },
  {
    id: 'esp32-arduino', title: 'ESP32 Rover & Arduino RF Gate', category: 'Hardware & IoT',
    summary: 'An ESP32 smart rover and 12V 433MHz RF gate controller with RGB lighting and custom speaker work.',
    metric: 'ESP32 · 12V DC · 433MHZ RF', role: 'Embedded Electronics & Maker Builder',
    description: 'Embedded hardware builds including an ESP32 smart rover, an Arduino-controlled 12V DC 433MHz RF gate system, addressable RGB LED effects and custom speaker enclosures.',
    highlights: ['12V DC relay/driver isolation for Arduino RF gate control and safer state handling.', 'ESP32 rover control and telemetry with modular sensor and actuator wiring.', 'Addressable RGB controllers and speaker enclosures with organised cable routing.'],
    tags: ['ESP32 Smart Rover', 'Arduino 433MHz', 'Addressable RGB', 'Speaker Enclosures'], icon: '⌬', accent: 'rgba(245, 158, 11, .13)',
  },
  {
    id: 'local-ai-automation', title: 'Local AI & Media Automation', category: 'Local AI & Automation',
    summary: 'Local model inference and automated media workflows using Ollama, LM Studio, n8n, Piper TTS and FFmpeg.',
    metric: 'OLLAMA · N8N · PIPER TTS · FFMPEG', role: 'Local AI & Workflow Automation Builder',
    description: 'Local AI and media automation pipelines using Ollama, LM Studio and nanoGPT for model inference, orchestrated with n8n, Piper TTS speech generation and FFmpeg audio/video processing.',
    highlights: ['Local LLM execution for privacy and offline control.', 'Automated multi-step pipelines in n8n connected to Piper TTS voice synthesis.', 'Repeatable FFmpeg encoding, trimming and media-format workflows.'],
    tags: ['Ollama', 'LM Studio', 'nanoGPT', 'n8n', 'Piper TTS', 'FFmpeg'], icon: '◉', accent: 'rgba(16, 185, 129, .15)',
  },
];

const filters: Filter[] = ['All', 'AI & Full-Stack', 'Ethical Hacking & NetSec', 'Hardware & IoT', 'Local AI & Automation'];
const consoleCommands: Record<string, string> = {
  whoami: 'Tharaka Viraj Chathuranga — security, full-stack AI and hardware engineering.',
  labs: 'Kali Linux · VirtualBox · Cisco Packet Tracer · Hack The Box · TryHackMe',
  stack: 'Python FastAPI · Next.js · TypeScript · Cloudflare · Neon · Ollama · Qwen',
  hardware: 'PC / Laptop / Printer / GPU diagnostics · ESP32 rover · Arduino 433MHz RF gate',
  security: 'Authorised lab practice · network security · secure web development · defensive hardening',
  clear: 'Console cleared. Choose a command to inspect an engineering domain.',
};
const formEndpoint = 'https://formspree.io/f/xyewayje';
const emailAddress = 'tharaka.viraj7@gmail.com';

function ArrowUpRight() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8"><path d="M7 17 17 7M7 7h10v10" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function ArrowRight() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8"><path d="M4 12h15m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function SectionLabel({ number, children }: { number: string; children: string }) {
  return <div className="mb-3 flex items-center gap-3 font-mono text-[11px] font-semibold uppercase tracking-[.2em] text-sky-300"><span className="text-slate-600">{number}</span><span className="h-px w-8 bg-sky-400/50" /><span>{children}</span></div>;
}
function ProjectCard({ project, onOpen, index }: { project: Project; onOpen: (project: Project) => void; index: number }) {
  function trackCardPointer(event: ReactPointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    event.currentTarget.style.setProperty('--card-x', `${((event.clientX - bounds.left) / bounds.width * 100).toFixed(1)}%`);
    event.currentTarget.style.setProperty('--card-y', `${((event.clientY - bounds.top) / bounds.height * 100).toFixed(1)}%`);
  }

  function resetCardPointer(event: ReactPointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty('--card-x', '50%');
    event.currentTarget.style.setProperty('--card-y', '45%');
  }

  return (
    <motion.article data-testid="project-card" initial={false} whileHover={{ y: -7, rotateX: 1.4, rotateY: -1.2, scale: 1.01 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} onPointerMove={trackCardPointer} onPointerLeave={resetCardPointer} style={{ transformStyle: 'preserve-3d', perspective: 1100 }} className="project-card-3d group relative flex min-h-[330px] flex-col overflow-hidden rounded-[26px] border border-white/[.09] bg-[#0c1421]/85 p-5 shadow-[0_14px_50px_-34px_rgba(0,0,0,.9)] sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-100" style={{ background: project.accent, opacity: 0.75 }} />
      <div className="relative flex items-start justify-between gap-3">
        <span className="project-card-icon flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[.045] font-mono text-2xl text-sky-200">{project.icon}</span>
        <span className="rounded-full border border-white/10 bg-white/[.035] px-3 py-1.5 text-[10px] font-medium text-slate-400">{project.category}</span>
      </div>
      <div className="project-card-content relative mt-7">
        <p className="font-mono text-[10px] font-medium tracking-[.14em] text-sky-300/90">{project.metric}</p>
        <h3 className="mt-2 font-display text-xl font-bold leading-snug tracking-tight text-white">{project.title}</h3>
        <p className="mt-3 text-sm leading-7 text-slate-400">{project.summary}</p>
      </div>
      <div className="project-card-actions relative mt-auto flex flex-wrap items-center justify-between gap-3 pt-7">
        <button type="button" data-project-open={project.id} onClick={() => onOpen(project)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3.5 text-xs font-semibold text-slate-200 transition hover:border-sky-300/40 hover:bg-sky-300/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">Details <ArrowRight /></button>
        {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-sky-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">Live demo <ArrowUpRight /></a> : <span className="text-[10px] font-mono text-slate-600">BUILD / LAB {String(index + 1).padStart(2, '0')}</span>}
      </div>
    </motion.article>
  );
}

export default function PortfolioExperience() {
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState('System ready. Select a command to inspect my work.');
  const [copied, setCopied] = useState(false);
  const [formState, setFormState] = useState<'idle' | 'sending' | 'success' | 'error' | 'rate-limited'>('idle');
  const closeModalRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const visibleProjects = useMemo(() => activeFilter === 'All' ? projects : projects.filter((project) => project.category === activeFilter), [activeFilter]);

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    let changed = false;
    for (const key of [...currentUrl.searchParams.keys()]) {
      if (key.toLowerCase().startsWith('utm_')) {
        currentUrl.searchParams.delete(key);
        changed = true;
      }
    }
    if (changed) {
      const cleanPath = currentUrl.pathname + currentUrl.search + currentUrl.hash;
      window.history.replaceState(window.history.state, '', cleanPath);
    }
  }, []);

  useEffect(() => {
    if (!activeProject) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    closeModalRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setActiveProject(null); };
    document.addEventListener('keydown', handleKeyDown);
    return () => { document.removeEventListener('keydown', handleKeyDown); previousFocus?.focus?.(); };
  }, [activeProject]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(emailAddress);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current || formState === 'sending') return;

    // Formspree checks the hidden _gotcha honeypot on its servers.
    const data = new FormData(formRef.current);

    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!name || !email || !message || name.length > 80 || email.length > 120 || message.length > 1500) {
      setFormState('error');
      return;
    }

    data.set('name', name);
    data.set('email', email);
    data.set('message', message);
    setFormState('sending');
    try {
      const response = await fetch(formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (response.status === 429) {
        setFormState('rate-limited');
        return;
      }
      if (!response.ok) throw new Error('Contact service did not accept the message.');
      setFormState('success');
      formRef.current.reset();
    } catch {
      setFormState('error');
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-hidden">
        <Ambient3DBackground />
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-44 -top-44 h-[34rem] w-[34rem] rounded-full bg-sky-500/[.09] blur-[115px]" />
          <div className="absolute -right-52 top-[34rem] h-[38rem] w-[38rem] rounded-full bg-emerald-500/[.055] blur-[125px]" />
          <div className="absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full bg-indigo-500/[.055] blur-[120px]" />
          <div className="absolute inset-0 opacity-[.12] [background-image:linear-gradient(rgba(148,163,184,.12)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,.12)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
        </div>

        <header className="sticky top-0 z-40 border-b border-white/[.07] bg-[#070b12]/80 backdrop-blur-2xl">
          <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <a href="#hero" className="group flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">
              <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-sky-300/25 bg-sky-300/[.08] font-display text-sm font-bold text-sky-200 shadow-[0_0_30px_-12px_rgba(56,189,248,.7)]">TV</span>
              <span className="leading-tight"><span className="block font-display text-sm font-bold tracking-tight text-white">THARAKA VIRAJ</span><span className="mt-1 block text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500">Engineering Portfolio</span></span>
            </a>
            <nav id="desktop-nav" aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
              <a href="#about" className="nav-item">About</a><a href="#expertise" className="nav-item">Expertise</a><a href="#projects" className="nav-item">Projects</a><a href="#journey" className="nav-item">Journey</a><a href="/explore" className="nav-item">Explore</a>
            </nav>
            <div className="flex items-center gap-3">
              <a href="#contact" className="hidden min-h-10 items-center gap-2 rounded-xl bg-sky-300 px-4 text-xs font-bold text-[#06101c] shadow-[0_10px_30px_-12px_rgba(56,189,248,.55)] transition hover:bg-sky-200 sm:inline-flex">Let's talk <ArrowUpRight /></a>
              <button id="mobile-menu-button" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[.04] text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 md:hidden">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">{menuOpen ? <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}</svg>
              </button>
            </div>
          </div>
          <AnimatePresence>
            {menuOpen && <motion.nav id="mobile-menu" aria-label="Mobile navigation" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: .22 }} className="overflow-hidden border-t border-white/[.07] bg-[#0a111d] px-4 md:hidden">
              <div className="mx-auto flex max-w-6xl flex-col py-3">
                {([['About', '#about'], ['Expertise', '#expertise'], ['Projects', '#projects'], ['Journey', '#journey'], ['Contact', '#contact'], ['Explore', '/explore']] as const).map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/[.05] hover:text-white">{label}</a>)}
              </div>
            </motion.nav>}
          </AnimatePresence>
        </header>

        <main className="relative z-10">
          <section id="hero" className="relative scroll-mt-24 px-4 pb-20 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pt-24">
            <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.15fr_.85fr] lg:gap-16">
              <div className="relative z-10">
                <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }} className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-emerald-300/20 bg-emerald-300/[.06] px-3.5 py-2 text-[11px] font-medium text-emerald-200"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" /><span className="relative h-2 w-2 rounded-full bg-emerald-300" /></span>Kegalle, Sri Lanka <span className="text-emerald-300/40">/</span> Open to meaningful projects</motion.div>
                <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .06 }} className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[.24em] text-sky-300">Cybersecurity · Full-Stack AI · Hardware</motion.p>
                <motion.h1 id="hero-title" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .72, delay: .12 }} className="max-w-3xl font-display text-[2.7rem] font-bold leading-[1.08] tracking-[-.055em] text-white sm:text-6xl lg:text-[4.3rem]">I build secure systems and <span className="bg-gradient-to-r from-sky-300 via-cyan-100 to-emerald-300 bg-clip-text text-transparent">useful experiences.</span></motion.h1>
                <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65, delay: .22 }} className="mt-7 max-w-2xl text-[15px] leading-8 text-slate-400 sm:text-base">I'm <strong className="font-semibold text-slate-100">Tharaka Viraj Chathuranga</strong> — working across ethical hacking labs, full-stack AI applications, component-level hardware diagnostics, embedded systems and local AI workflows. I enjoy taking practical ideas from a rough concept to a working build.</motion.p>
                <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6, delay: .3 }} className="mt-9 flex flex-wrap gap-3">
                  <a href="#projects" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-300 px-5 text-sm font-bold text-[#06101c] shadow-[0_12px_34px_-14px_rgba(56,189,248,.7)] transition hover:-translate-y-0.5 hover:bg-sky-200">Explore my work <ArrowRight /></a>
                  <a href="#contact" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[.035] px-5 text-sm font-semibold text-slate-200 transition hover:border-white/20 hover:bg-white/[.07]">Get in touch <ArrowUpRight /></a>
                </motion.div>
                <div className="mt-10 flex flex-wrap gap-2">{['Python & TypeScript', 'Security Labs', 'Local AI', 'ESP32 / Arduino'].map((item) => <span key={item} className="rounded-lg border border-white/[.08] bg-white/[.025] px-3 py-2 font-mono text-[10px] text-slate-400">{item}</span>)}</div>
              </div>

              <motion.div initial={{ opacity: 0, scale: .96, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .8, delay: .18 }} className="relative mx-auto w-full max-w-[430px]">
                <Hero3DScene>
                  <div className="relative rounded-[34px] border border-white/[.14] bg-gradient-to-br from-white/[.13] via-white/[.055] to-white/[.025] p-3 shadow-[0_34px_100px_-48px_rgba(0,0,0,.95)]">
                    <div className="relative h-[390px] overflow-hidden rounded-[25px] border border-white/[.09] bg-[#121d2b] sm:h-[460px]">
                      <div className="absolute inset-0 bg-gradient-to-b from-sky-300/10 via-transparent to-[#070b12]/70" />
                      <Image src="/profile.png" alt="Portrait of Tharaka Viraj Chathuranga" fill priority sizes="(max-width: 1024px) 80vw, 420px" className="object-cover object-top" />
                      <div className="absolute inset-0 bg-gradient-to-br from-sky-300/[.08] via-transparent to-emerald-300/[.08]" />
                      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#070b12] to-transparent" />
                      <div className="absolute bottom-5 left-5 right-5"><p className="font-mono text-[10px] uppercase tracking-[.2em] text-sky-200">Independent builder</p><p className="mt-1 font-display text-xl font-bold text-white">Think. Build. Secure.</p></div>
                    </div>
                  </div>
                  <div className="absolute -left-3 top-12 hidden rounded-2xl border border-sky-300/25 bg-[#0a1421]/90 px-4 py-3 shadow-xl backdrop-blur-xl sm:block"><p className="font-mono text-[9px] uppercase tracking-[.16em] text-slate-500">Focus</p><p className="mt-1 text-xs font-semibold text-sky-200">Security + AI</p></div>
                  <div className="absolute -right-2 bottom-12 rounded-2xl border border-emerald-300/25 bg-[#0a1421]/95 px-4 py-3 shadow-xl backdrop-blur-xl"><p className="font-mono text-[9px] uppercase tracking-[.16em] text-slate-500">Based in</p><p className="mt-1 text-xs font-semibold text-emerald-200">Sri Lanka</p></div>
                </Hero3DScene>
              </motion.div>
            </div>
            <div className="mx-auto mt-16 grid max-w-6xl grid-cols-2 gap-3 border-t border-white/[.08] pt-7 sm:grid-cols-4 sm:gap-6">
              {([['07', 'Featured builds & labs'], ['20+', 'CV / resume templates'], ['05', 'Security practice platforms'], ['433MHz', 'RF & embedded builds']] as const).map(([value, label]) => <div key={label} className="py-2"><p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{value}</p><p className="mt-1.5 text-xs text-slate-500">{label}</p></div>)}
            </div>
          </section>

          <section className="px-4 pb-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl overflow-hidden rounded-[24px] border border-white/[.09] bg-[#0a111c]/90 shadow-[0_28px_90px_-65px_rgba(0,0,0,.95)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.07] px-5 py-4 sm:px-6"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-300/80" /><span className="ml-2 font-mono text-[10px] text-slate-500">tharaka@kegalle:~ / profile-console</span></div><span className="font-mono text-[9px] uppercase tracking-[.16em] text-slate-600">Interactive profile</span></div>
              <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center"><div aria-live="polite" className="min-h-[50px]"><p className="mb-2 font-mono text-[10px] text-emerald-300">$ profile --inspect</p><p className="font-mono text-xs leading-6 text-slate-300 sm:text-sm">{consoleOutput}</p></div><div className="flex flex-wrap gap-2">{Object.keys(consoleCommands).map((command) => <button key={command} type="button" onClick={() => setConsoleOutput(consoleCommands[command])} className="rounded-lg border border-white/10 bg-white/[.035] px-3 py-2 font-mono text-[10px] text-sky-200 transition hover:border-sky-300/30 hover:bg-sky-300/[.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">{command}</button>)}</div></div>
            </div>
          </section>

          <section id="about" className="scroll-mt-24 border-t border-white/[.07] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
              <div>
                <SectionLabel number="01">About me</SectionLabel>
                <h2 className="max-w-lg font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">Practical engineering, across software and the physical world.</h2>
                <p className="mt-6 text-sm leading-8 text-slate-400 sm:text-base">I work across software, security, devices and automation. From building Python and AI-powered web tools to diagnosing PC hardware and wiring microcontroller projects, I focus on understanding how a system works — then making it more useful and reliable.</p>
                <p className="mt-4 text-sm leading-8 text-slate-400 sm:text-base">My security practice is based around authorised labs, network simulations and defensive learning. I also enjoy running local language models and connecting them to practical workflows.</p>
                <a href="#contact" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-sky-300 transition hover:text-white">Start a conversation <ArrowUpRight /></a>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  { number: '01', title: 'Security & networking', copy: 'Kali Linux, VirtualBox, Cisco Packet Tracer, Hack The Box and TryHackMe.', tags: 'SECURITY LABS', color: 'text-sky-300' },
                  { number: '02', title: 'Full-stack & AI apps', copy: 'Python FastAPI, web applications, AI model integrations and practical browser tools.', tags: 'SOFTWARE', color: 'text-violet-300' },
                  { number: '03', title: 'Hardware & embedded', copy: 'PC, laptop, printer and GPU diagnostics, ESP32 projects and Arduino RF control.', tags: 'HARDWARE', color: 'text-amber-300' },
                  { number: '04', title: 'Local AI & automation', copy: 'Ollama, LM Studio, n8n, Piper TTS and FFmpeg workflow automation.', tags: 'LOCAL AI', color: 'text-emerald-300' },
                ] as const).map((item) => <motion.div key={item.number} initial={false} whileHover={{ y: -4 }} className="rounded-[22px] border border-white/[.08] bg-[#0b131f]/85 p-5 transition-colors hover:border-white/[.15] sm:p-6"><div className="flex items-center justify-between"><span className="font-mono text-[10px] text-slate-600">{item.number} / 04</span><span className={'font-mono text-[9px] font-semibold tracking-[.15em] ' + item.color}>{item.tags}</span></div><h3 className="mt-7 font-display text-lg font-bold text-white">{item.title}</h3><p className="mt-2 text-xs leading-6 text-slate-400 sm:text-sm">{item.copy}</p></motion.div>)}
              </div>
            </div>
          </section>

          <section id="expertise" className="scroll-mt-24 border-t border-white/[.07] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-6xl"><SectionLabel number="02">Core expertise</SectionLabel><div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Four areas. One hands-on mindset.</h2><p className="max-w-md text-sm leading-7 text-slate-500">A cross-disciplinary toolkit for building, testing, troubleshooting and improving real systems.</p></div>
              <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {([
                  { title: 'Ethical hacking', code: 'SEC / 01', copy: 'Authorised lab work, Linux tooling, network fundamentals and defensive security practice.', chips: ['Kali Linux', 'VirtualBox', 'HTB / THM'] },
                  { title: 'AI & web apps', code: 'DEV / 02', copy: 'Useful web applications, API integrations and multi-provider AI workflows.', chips: ['FastAPI', 'TypeScript', 'OpenRouter'] },
                  { title: 'Hardware repair', code: 'LAB / 03', copy: 'Fault isolation and diagnostics across PCs, laptops, printers and GPUs.', chips: ['Diagnostics', 'Thermals', 'Component repair'] },
                  { title: 'Embedded & local AI', code: 'SYS / 04', copy: 'Microcontroller builds, local inference and repeatable automation pipelines.', chips: ['ESP32', 'Ollama', 'n8n'] },
                ] as const).map((item) => <div key={item.code} className="rounded-[22px] border border-white/[.08] bg-[#0a121e]/80 p-5 sm:p-6"><p className="font-mono text-[10px] tracking-[.18em] text-sky-300/80">{item.code}</p><h3 className="mt-6 font-display text-lg font-bold text-white">{item.title}</h3><p className="mt-3 min-h-[88px] text-xs leading-6 text-slate-400 sm:text-sm">{item.copy}</p><div className="mt-4 flex flex-wrap gap-1.5">{item.chips.map((chip) => <span key={chip} className="rounded-lg border border-white/[.07] bg-white/[.025] px-2 py-1.5 font-mono text-[9px] text-slate-500">{chip}</span>)}</div></div>)}
              </div>
            </div>
          </section>

          <section id="projects" className="scroll-mt-24 border-t border-white/[.07] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-6xl"><SectionLabel number="03">Selected work</SectionLabel><div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"><div><h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Projects, systems & labs.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">Explore selected builds and hands-on technical work across software, security and hardware.</p></div>
              <div id="project-filters" role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">{filters.map((filter) => <button key={filter} id={filter === 'AI & Full-Stack' ? 'filter-ai-fullstack' : undefined} type="button" aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)} className={'rounded-xl border px-3 py-2.5 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ' + (activeFilter === filter ? 'border-sky-300/35 bg-sky-300 text-[#07111d]' : 'border-white/10 bg-white/[.025] text-slate-400 hover:border-white/20 hover:text-white')}>{filter}</button>)}</div>
            </div>
            <motion.div layout className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-3"><AnimatePresence mode="popLayout">{visibleProjects.map((project, index) => <motion.div key={project.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }}><ProjectCard project={project} index={index} onOpen={setActiveProject} /></motion.div>)}</AnimatePresence></motion.div>
            <p className="mt-5 font-mono text-[10px] text-slate-600">Showing {visibleProjects.length} of {projects.length} projects / labs</p>
            </div>
          </section>

          <section id="journey" className="scroll-mt-24 border-t border-white/[.07] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.05fr_.95fr]">
              <div><SectionLabel number="04">How I work</SectionLabel><h2 className="max-w-xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">From problem to practical solution.</h2>
                <div className="mt-9 space-y-4">{([
                  { num: '01', title: 'Understand the system', copy: 'Map the goal, constraints and failure points before choosing tools or changing code.' },
                  { num: '02', title: 'Build and test in stages', copy: 'Work in small steps, validate assumptions and keep the changes easy to review.' },
                  { num: '03', title: 'Harden and document', copy: 'Check edge cases, security, usability and reliability before calling a build complete.' },
                ] as const).map((step) => <div key={step.num} className="flex gap-4 rounded-2xl border border-white/[.07] bg-[#0b131f]/75 p-5"><span className="font-mono text-xs text-sky-300">{step.num}</span><div><h3 className="font-display text-base font-bold text-white">{step.title}</h3><p className="mt-1.5 text-xs leading-6 text-slate-500 sm:text-sm">{step.copy}</p></div></div>)}</div>
              </div>
              <div><SectionLabel number="05">Current toolkit</SectionLabel><h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">Tools I work with.</h2>
                <div className="mt-9 space-y-5">{([
                  ['Development', 'Python', 'TypeScript', 'Next.js', 'FastAPI', 'Tailwind CSS'],
                  ['Security & networking', 'Kali Linux', 'VirtualBox', 'Packet Tracer', 'HTB', 'TryHackMe'],
                  ['AI & automation', 'Ollama', 'Qwen', 'LM Studio', 'n8n', 'FFmpeg'],
                  ['Hardware', 'ESP32', 'Arduino', 'PC diagnostics', 'GPU repair', 'RF 433MHz'],
                ] as const).map(([group, ...items]) => <div key={group}><p className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">{group}</p><div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className="rounded-lg border border-white/[.08] bg-white/[.025] px-3 py-2 text-[11px] font-medium text-slate-300">{item}</span>)}</div></div>)}</div>
              </div>
            </div>
          </section>

          <section id="contact" className="scroll-mt-24 border-t border-white/[.07] px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-6xl"><div className="relative overflow-hidden rounded-[30px] border border-sky-300/15 bg-gradient-to-br from-[#0e1a2a] via-[#0b1421] to-[#0c191b] p-6 sm:p-9 lg:p-12"><div aria-hidden="true" className="absolute -right-20 -top-32 h-80 w-80 rounded-full bg-sky-300/[.09] blur-[90px]" />
              <div className="relative grid gap-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-14">
                <div><SectionLabel number="06">Contact</SectionLabel><h2 className="max-w-md font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">Let's build or troubleshoot something useful.</h2><p className="mt-5 text-sm leading-7 text-slate-400">Available for full-stack and AI application builds, authorised security-lab discussions, PC and GPU diagnostics, ESP32 / Arduino projects and local AI automation.</p>
                  <div className="mt-7 rounded-2xl border border-white/[.08] bg-black/20 p-4"><p className="font-mono text-[9px] uppercase tracking-[.18em] text-slate-500">Direct email</p><div className="mt-2 flex flex-wrap items-center justify-between gap-3"><a href="mailto:tharaka.viraj7@gmail.com" className="break-all text-sm font-semibold text-sky-200 hover:text-white">{emailAddress}</a><button type="button" onClick={copyEmail} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-slate-200 transition hover:bg-white/[.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">{copied ? 'Copied ✓' : 'Copy email'}</button></div><p aria-live="polite" className="mt-2 min-h-4 text-[10px] text-emerald-300">{copied ? 'Email address copied to clipboard.' : ''}</p></div>
                  <div data-testid="whatsapp-contact" className="mt-4 rounded-2xl border border-emerald-300/15 bg-emerald-300/[.045] p-4">
                    <p className="font-mono text-[9px] uppercase tracking-[.18em] text-emerald-200/70">WhatsApp</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <a data-testid="whatsapp-number" href="https://wa.me/94754913401?text=Hi%20Tharaka%2C%20I%20found%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-emerald-100 transition hover:text-white">+94 75 491 3401</a>
                      <a data-testid="whatsapp-contact-link" href="https://wa.me/94754913401?text=Hi%20Tharaka%2C%20I%20found%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project." target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 text-xs font-bold text-[#042016] shadow-[0_10px_30px_-14px_rgba(52,211,153,.75)] transition hover:bg-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200">Open WhatsApp <ArrowUpRight /></a>
                    </div>
                    <p className="mt-2 text-[10px] leading-5 text-emerald-100/55">Opens a direct WhatsApp chat in the app or WhatsApp Web.</p>
                  </div>
                  <p className="mt-5 flex items-center gap-2 text-xs text-slate-500"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Kegalle, Sri Lanka</p>
                </div>
                <div className="rounded-[24px] border border-white/[.09] bg-[#080e18]/75 p-5 sm:p-7">
                  <form id="contact-form" ref={formRef} action={formEndpoint} method="POST" onSubmit={handleContactSubmit} className="space-y-4">
                    <div hidden aria-hidden="true"><label htmlFor="form-website">Leave this field empty</label><input id="form-website" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" /></div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div><label htmlFor="sender-name" className="mb-2 block text-xs font-medium text-slate-300">Your name</label><input id="sender-name" name="name" type="text" required maxLength={80} autoComplete="name" placeholder="Your name" className="form-field" /></div>
                      <div><label htmlFor="sender-email" className="mb-2 block text-xs font-medium text-slate-300">Email address</label><input id="sender-email" name="email" type="email" required maxLength={120} autoComplete="email" placeholder="you@example.com" className="form-field" /></div>
                    </div>
                    <div><label htmlFor="project-topic" className="mb-2 block text-xs font-medium text-slate-300">What is this about?</label><select id="project-topic" name="topic" className="form-field"><option value="AI & Full-Stack">AI & Full-Stack</option><option value="Ethical Hacking & NetSec">Ethical Hacking & Networking</option><option value="Hardware & IoT">Hardware & IoT</option><option value="Local AI & Automation">Local AI & Automation</option></select></div>
                    <div><label htmlFor="sender-message" className="mb-2 block text-xs font-medium text-slate-300">Message</label><textarea id="sender-message" name="message" required rows={5} maxLength={1500} placeholder="Tell me a little about your project or question..." className="form-field resize-y" /></div>
                    <div id="form-status-banner" role="status" aria-live="polite" className={'rounded-xl border px-4 py-3 text-xs leading-5 ' + (formState === 'success' ? 'border-emerald-300/20 bg-emerald-300/[.07] text-emerald-200' : formState === 'error' ? 'border-rose-300/20 bg-rose-300/[.07] text-rose-200' : formState === 'rate-limited' ? 'border-amber-300/20 bg-amber-300/[.07] text-amber-200' : formState === 'sending' ? 'border-sky-300/20 bg-sky-300/[.06] text-sky-200' : 'hidden')}>{formState === 'sending' ? 'Sending your message…' : formState === 'success' ? 'Message delivered. Thank you for reaching out!' : formState === 'rate-limited' ? 'Too many messages were sent recently. Please wait a minute and try again.' : formState === 'error' ? 'The message could not be sent. Please check your details and try again, or email me directly.' : ''}</div>
                    <button id="submit-contact-btn" type="submit" disabled={formState === 'sending'} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-300 px-5 text-sm font-bold text-[#06101c] transition hover:bg-sky-200 disabled:cursor-wait disabled:opacity-60 sm:w-auto">{formState === 'sending' ? 'Sending…' : 'Send message'} <ArrowUpRight /></button>
                    <p className="text-[10px] leading-5 text-slate-600">Your message is sent through Formspree. Please do not include passwords, API keys or other sensitive information.</p>
                  </form>
                </div>
              </div>
            </div></div>
          </section>
        </main>

        <footer className="relative z-10 border-t border-white/[.09] px-4 py-9 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div className="space-y-2">
              <p className="font-display text-sm font-bold tracking-wide text-slate-100">THARAKA VIRAJ</p>
              <p className="text-xs font-medium leading-relaxed tracking-wide text-slate-400 sm:text-sm">Cybersecurity · Full-Stack AI · Hardware · Kegalle, Sri Lanka</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-slate-400">
              <a href="/explore" className="transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">Explore more</a>
              <a href="mailto:tharaka.viraj7@gmail.com" className="transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">Email</a>
              <a href="#hero" className="transition-colors hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">Back to top ↑</a>
            </div>
          </div>
          <p className="mx-auto mt-6 max-w-6xl border-t border-white/[.06] pt-4 text-center text-[11px] font-medium tracking-wide text-slate-500 sm:text-xs">© 2026 Tharaka Viraj Chathuranga. Built with care.</p>
        </footer>


        <AnimatePresence>
          {activeProject && <motion.div id="project-dialog-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveProject(null); }} className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-md">
            <motion.section id="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: .98 }} transition={{ duration: .2 }} className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[26px] border border-white/[.12] bg-[#0b1421] p-6 shadow-2xl sm:p-8">
              <div className="flex items-start justify-between gap-5"><div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-sky-300">{activeProject.category}</p><h2 id="project-dialog-title" className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">{activeProject.title}</h2><p className="mt-2 font-mono text-[10px] text-slate-500">{activeProject.metric}</p></div><button id="project-dialog-close" ref={closeModalRef} type="button" onClick={() => setActiveProject(null)} aria-label="Close project details" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-xl text-slate-400 transition hover:bg-white/[.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">×</button></div>
              <p className="mt-7 text-sm leading-8 text-slate-300">{activeProject.description}</p>
              <div className="mt-7"><h3 className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-sky-300">Architecture & reliability notes</h3><ul className="mt-4 space-y-3">{activeProject.highlights.map((item) => <li key={item} className="flex gap-3 text-xs leading-6 text-slate-400 sm:text-sm"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-300" /> {item}</li>)}</ul></div>
              <div className="mt-7"><h3 className="font-mono text-[10px] font-semibold uppercase tracking-[.18em] text-sky-300">Tools & technologies</h3><div className="mt-3 flex flex-wrap gap-2">{activeProject.tags.map((tag) => <span key={tag} className="rounded-lg border border-white/[.08] bg-white/[.035] px-3 py-2 text-[10px] text-slate-300">{tag}</span>)}</div></div>
              <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-white/[.08] pt-5"><button type="button" onClick={() => setActiveProject(null)} className="rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:bg-white/[.06]">Close</button>{activeProject.liveUrl && <a href={activeProject.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-sky-300 px-4 py-3 text-xs font-bold text-[#07111d] transition hover:bg-sky-200">Open live demo <ArrowUpRight /></a>}<a href="#contact" onClick={() => setActiveProject(null)} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-slate-200">Discuss a project <ArrowUpRight /></a></div>
            </motion.section>
          </motion.div>}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
