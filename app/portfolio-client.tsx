"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";

const EMAIL = "tharaka.viraj7@gmail.com";
const FORM_ENDPOINT = "https://formspree.io/f/xyewayje";

type Theme = "cyan" | "emerald" | "rose";
type Project = {
  id: string;
  title: string;
  category: string;
  summary: string;
  metric: string;
  role: string;
  gradient: string;
  liveUrl?: string;
  description: string;
  highlights: string[];
  tags: string[];
};

const PROJECTS: Project[] = [
  {
    id: "chess-arena-pro",
    title: "CHESS ARENA PRO",
    category: "AI & Full-Stack",
    summary: "A global online chess platform featuring Google authentication, multiplayer gameplay, real-time communication, and a modern dark gaming interface.",
    metric: "GLOBAL ONLINE CHESS · MULTIPLAYER",
    role: "Creator & Full-Stack Developer",
    gradient: "linear-gradient(135deg, rgba(56,189,248,.28), rgba(16,185,129,.2), rgba(139,92,246,.2))",
    liveUrl: "https://chess-arena-pro.softviraj.workers.dev/",
    description: "CHESS ARENA PRO is an online chess platform built for players to connect and play through a modern, responsive interface. It includes Google sign-in, multiplayer gameplay, real-time game communication, and a Cloudflare Workers backend backed by Neon PostgreSQL.",
    highlights: [
      "Google authentication with server-side token verification before issuing an authenticated session.",
      "Multiplayer chess gameplay with real-time communication and a responsive dark gaming interface.",
      "Cloudflare Workers deployment with Neon PostgreSQL persistence and GitHub Actions automation."
    ],
    tags: ["Cloudflare Workers", "Neon PostgreSQL", "Google OAuth", "GitHub Actions", "Online Chess"]
  },
  {
    id: "viraj-ai-studio",
    title: "VIRAJ AI STUDIO 1.3",
    category: "AI & Full-Stack",
    summary: "Multi-provider AI studio powered by Python FastAPI, OpenRouter, and NVIDIA NIM for flexible model execution and studio workflows.",
    metric: "v1.3 · FastAPI + OpenRouter + NVIDIA NIM",
    role: "Creator & Full-Stack AI Developer",
    gradient: "linear-gradient(135deg, rgba(56,189,248,.24), rgba(245,158,11,.2))",
    description: "Engineered VIRAJ AI STUDIO 1.3 with a Python FastAPI backend integrating OpenRouter and NVIDIA NIM providers, enabling structured prompting, model switching, and responsive studio execution.",
    highlights: [
      "Modular FastAPI backend routing requests across OpenRouter and NVIDIA NIM models.",
      "Environment-driven API key handling and error boundaries to protect credentials.",
      "Designed for low-friction prompt experimentation and clean UI state transitions."
    ],
    tags: ["Python FastAPI", "OpenRouter", "NVIDIA NIM", "AI Studio 1.3"]
  },
  {
    id: "cv-builder-billing-speed-chat",
    title: "20-Template CV Builder, Shop Billing, Speed Test & Private Chat",
    category: "AI & Full-Stack",
    summary: "A suite of practical web apps: a 20-template CV & Resume Builder, Repair Shop Billing & Job Card System, Speed Test app, and Private Chat app.",
    metric: "20 CV TEMPLATES · BILLING · SPEED & CHAT",
    role: "Full-Stack Web & Systems Builder",
    gradient: "linear-gradient(135deg, rgba(16,185,129,.24), rgba(56,189,248,.2))",
    description: "Built multiple standalone web tools: a 20-template CV & Resume Builder with instant layout switching, a Repair Shop Billing & Job Card Management System for service tickets and invoices, a Speed Test app, and a Private Chat app.",
    highlights: [
      "20 distinct CV/resume layouts with consistent data binding and clean print hierarchy.",
      "Job card intake, fault notes, parts/service totals, and billing records for repair counters.",
      "Dedicated speed test and private chat interfaces engineered for fast browser response."
    ],
    tags: ["20-Template CV", "Shop Billing & Job Cards", "Speed Test", "Private Chat"]
  },
  {
    id: "ethical-hacking-netsec-labs",
    title: "Ethical Hacking & Network Security Labs",
    category: "Ethical Hacking & NetSec",
    summary: "Hands-on security and networking labs using Kali Linux, VirtualBox, Cisco Packet Tracer, Hack The Box, and TryHackMe.",
    metric: "KALI · VIRTUALBOX · PACKET TRACER · HTB · THM",
    role: "Ethical Hacking & Networking Practitioner",
    gradient: "linear-gradient(135deg, rgba(56,189,248,.24), rgba(16,185,129,.2))",
    description: "Continuous lab practice covering Linux security tooling in Kali Linux, isolated virtual lab networks in VirtualBox, routing and switching simulations in Cisco Packet Tracer, and offensive/defensive challenges on Hack The Box and TryHackMe.",
    highlights: [
      "Isolated network sandboxes in VirtualBox with Kali Linux and target lab machines.",
      "Network segmentation, routing, and packet-flow verification in Cisco Packet Tracer.",
      "Structured enumeration, privilege escalation, and defensive hardening notes from HTB and TryHackMe."
    ],
    tags: ["Kali Linux", "VirtualBox", "Cisco Packet Tracer", "Hack The Box", "TryHackMe"]
  },
  {
    id: "pc-laptop-printer-gpu-repair",
    title: "PC, Laptop, Printer & GPU Component-Level Repair",
    category: "Hardware & IoT",
    summary: "Diagnostic and component-level repair workflows for desktops, laptops, printers, and graphics cards in Kegalle, Sri Lanka.",
    metric: "PC · LAPTOP · PRINTER · GPU DIAGNOSTICS",
    role: "Hardware Diagnostic & Repair Specialist",
    gradient: "linear-gradient(135deg, rgba(245,158,11,.25), rgba(251,113,133,.18))",
    description: "Hands-on hardware troubleshooting across PCs, laptops, printers, and GPUs—isolating power rails, thermal faults, display/GPU artifacts, and mechanical/feed issues before replacing or repairing components.",
    highlights: [
      "Systematic fault isolation across motherboards, GPUs, laptop power/cooling, and printer assemblies.",
      "Thermal and reliability stress testing to verify stability under sustained load.",
      "Clear job-card documentation and transparent repair diagnostics."
    ],
    tags: ["PC & Laptop Repair", "Printer Repair", "GPU Repair", "Diagnostics"]
  },
  {
    id: "esp32-rover-arduino-433mhz-gate",
    title: "ESP32 Smart Rover & Arduino 12V 433MHz RF Gate",
    category: "Hardware & IoT",
    summary: "Custom ESP32 smart rover and Arduino 12V DC 433MHz RF gate controller paired with addressable RGB lighting and custom speaker enclosures.",
    metric: "ESP32 ROVER · ARDUINO 12V 433MHz RF",
    role: "Embedded Electronics & Maker Builder",
    gradient: "linear-gradient(135deg, rgba(245,158,11,.23), rgba(56,189,248,.2))",
    description: "Designed and wired embedded hardware builds including an ESP32 smart rover, an Arduino-controlled 12V DC 433MHz RF gate system, addressable RGB LED effects, and acoustic speaker enclosures.",
    highlights: [
      "12V DC relay/driver isolation for Arduino 433MHz RF gate control and fail-safe state handling.",
      "ESP32 rover control and telemetry with modular sensor and actuator wiring.",
      "Addressable RGB controllers and custom speaker enclosures built with clean cable routing."
    ],
    tags: ["ESP32 Smart Rover", "Arduino 12V 433MHz", "Addressable RGB", "Speaker Enclosures"]
  },
  {
    id: "local-llms-n8n-piper-ffmpeg",
    title: "Local LLMs & Workflow Automation",
    category: "Local AI & Automation",
    summary: "Local inference and workflow automation combining Ollama, LM Studio, and nanoGPT with n8n, Piper TTS, and FFmpeg.",
    metric: "OLLAMA · LM STUDIO · n8n · PIPER TTS · FFMPEG",
    role: "Local AI & Workflow Automation Builder",
    gradient: "linear-gradient(135deg, rgba(16,185,129,.24), rgba(245,158,11,.2))",
    description: "Built local AI and media automation pipelines using Ollama, LM Studio, and nanoGPT for local model inference, orchestrated with n8n automation nodes, Piper TTS speech generation, and FFmpeg audio/video processing.",
    highlights: [
      "Local LLM execution with Ollama, LM Studio, and nanoGPT for privacy and offline control.",
      "Automated multi-step pipelines in n8n chained with Piper TTS voice synthesis.",
      "Scripted FFmpeg encoding, trimming, and format normalization for repeatable media output."
    ],
    tags: ["Ollama", "LM Studio", "nanoGPT", "n8n", "Piper TTS", "FFmpeg"]
  }
];

const CATEGORIES = [
  { label: "All work", value: "All", testId: "filter-all" },
  { label: "AI & Full-Stack", value: "AI & Full-Stack", testId: "filter-ai" },
  { label: "Ethical Hacking", value: "Ethical Hacking & NetSec", testId: "filter-security" },
  { label: "Hardware & IoT", value: "Hardware & IoT", testId: "filter-hardware" },
  { label: "Local AI", value: "Local AI & Automation", testId: "filter-local-ai" }
];

const COMMAND_OUTPUTS: Record<string, string> = {
  help: "Available commands: whoami, labs, stack, hardware, security, clear",
  whoami: "Tharaka Viraj Chathuranga — Security, Full-Stack AI & Hardware Engineering. Based in Kegalle, Sri Lanka.",
  labs: "Kali Linux · VirtualBox · Cisco Packet Tracer · Hack The Box · TryHackMe",
  stack: "Python FastAPI · OpenRouter · NVIDIA NIM · Cloudflare Workers · Neon PostgreSQL · TypeScript",
  hardware: "PC / Laptop / Printer / GPU diagnostics · ESP32 rover · Arduino 12V 433MHz RF gate",
  security: "Practice in isolated labs. Focus: network fundamentals, ethical hacking workflows, and defensive hardening."
};

type TerminalEntry = { command: string; output: string };
type FormStatus = { type: "success" | "error"; message: string } | null;

function ArrowIcon({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="icon-arrow">
      {diagonal ? (
        <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function SectionHeading({ number, eyebrow, title, description }: { number: string; eyebrow: string; title: string; description?: string }) {
  return (
    <div className="section-heading">
      <p className="section-kicker"><span>{number}</span>{eyebrow}</p>
      <h2 className="section-title">{title}</h2>
      {description ? <p className="section-description">{description}</p> : null}
    </div>
  );
}

export default function PortfolioClient() {
  const prefersReducedMotion = useReducedMotion();
  const reduceMotion = Boolean(prefersReducedMotion);
  const { scrollYProgress } = useScroll();

  const [theme, setTheme] = useState<Theme>("cyan");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalHistory, setTerminalHistory] = useState<TerminalEntry[]>([
    { command: "whoami", output: COMMAND_OUTPUTS.whoami }
  ]);
  const [formStatus, setFormStatus] = useState<FormStatus>(null);
  const [sending, setSending] = useState(false);
  const [copyLabel, setCopyLabel] = useState("Copy email");
  const recentSubmissions = useRef<number[]>([]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const filteredProjects = useMemo(
    () => activeFilter === "All" ? PROJECTS : PROJECTS.filter((project) => project.category === activeFilter),
    [activeFilter]
  );

  useEffect(() => {
    if (!activeProject) return;

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveProject(null);
        return;
      }

      if (event.key !== "Tab") return;
      const dialog = document.querySelector<HTMLElement>('[data-testid="project-modal-dialog"]');
      const focusable = dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable || focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [activeProject]);

  const runCommand = (rawCommand: string) => {
    const command = rawCommand.trim().toLowerCase().slice(0, 40);
    if (!command) return;

    if (command === "clear") {
      setTerminalHistory([]);
      return;
    }

    const output = COMMAND_OUTPUTS[command] || "Command not found. Type help to see the available commands.";
    setTerminalHistory((current) => [...current.slice(-3), { command, output }]);
  };

  const handleTerminalSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCommand(terminalInput);
    setTerminalInput("");
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopyLabel("Copied");
    } catch {
      setCopyLabel("Copy unavailable");
    }
    window.setTimeout(() => setCopyLabel("Copy email"), 2200);
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const honeypot = String(data.get("website") || "").trim();

    if (honeypot) {
      setFormStatus({ type: "success", message: "Thank you. Your message has been received." });
      form.reset();
      return;
    }

    const name = String(data.get("name") || "").trim().slice(0, 80);
    const email = String(data.get("email") || "").trim().slice(0, 120);
    const topic = String(data.get("topic") || "General").trim().slice(0, 80);
    const message = String(data.get("message") || "").trim().slice(0, 1500);

    if (!name || !email || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormStatus({ type: "error", message: "Please check your name, email address, and message." });
      return;
    }

    const now = Date.now();
    const recent = recentSubmissions.current.filter((timestamp) => now - timestamp < 60_000);
    const lastSubmission = recent[recent.length - 1];

    if (lastSubmission && now - lastSubmission < 8_000) {
      setFormStatus({ type: "error", message: "Please wait a few seconds before sending another message." });
      return;
    }
    if (recent.length >= 3) {
      setFormStatus({ type: "error", message: "Message limit reached. Please try again in a minute or email me directly." });
      return;
    }

    recentSubmissions.current = [...recent, now];
    setSending(true);
    setFormStatus(null);

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          topic,
          message,
          _gotcha: "",
          _subject: "Portfolio Inquiry (" + topic + ") from " + name
        })
      });

      const result = await response.json().catch(() => ({})) as { errors?: Array<{ message?: string }> };
      if (!response.ok) {
        const detail = Array.isArray(result.errors) ? result.errors.map((item) => item.message).filter(Boolean).join(", ") : "";
        throw new Error(detail || "Message could not be sent. Please try again.");
      }

      form.reset();
      setFormStatus({ type: "success", message: "Message delivered. Thank you for reaching out!" });
    } catch (error) {
      setFormStatus({
        type: "error",
        message: error instanceof Error ? error.message : "Network error. Please try again or email me directly."
      });
    } finally {
      setSending(false);
    }
  };

  const themeOrder: Theme[] = ["cyan", "emerald", "rose"];
  const nextTheme = () => {
    const index = themeOrder.indexOf(theme);
    setTheme(themeOrder[(index + 1) % themeOrder.length]);
  };

  return (
    <div className="site-shell" data-theme={theme}>
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <div className="ambient-grid" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-one" aria-hidden="true" />
      <div className="ambient-orb ambient-orb-two" aria-hidden="true" />

      <header className="site-header">
        <div className="header-inner page-container">
          <a className="brand" href="#hero" aria-label="Tharaka Viraj — back to top">
            <span className="brand-mark">TV<span className="brand-mark-dot">.</span></span>
            <span className="brand-copy">
              <strong>THARAKA VIRAJ</strong>
              <small>SECURITY · AI · SYSTEMS</small>
            </span>
          </a>

          <nav className="desktop-nav" aria-label="Primary navigation">
            <a href="#about" className="nav-link">Overview</a>
            <a href="#projects" className="nav-link">Projects</a>
            <a href="#workflow" className="nav-link">Workflow</a>
            <a href="#contact" className="nav-link">Contact</a>
          </nav>

          <div className="header-actions">
            <button className="theme-toggle" type="button" onClick={nextTheme} aria-label={"Change accent theme. Current theme: " + theme} data-testid="theme-toggle">
              <span className="theme-swatch" />
              <span>Theme</span>
            </button>
            <a className="header-cta" href="#contact">Let's talk <ArrowIcon diagonal /></a>
            <button
              className="mobile-menu-toggle"
              type="button"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              data-testid="mobile-menu-toggle"
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileMenuOpen ? (
            <motion.nav
              id="mobile-navigation"
              className="mobile-nav page-container"
              aria-label="Mobile navigation"
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
              data-testid="mobile-navigation"
            >
              <a href="#about" onClick={() => setMobileMenuOpen(false)}>Overview</a>
              <a href="#projects" onClick={() => setMobileMenuOpen(false)}>Projects</a>
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)}>Workflow</a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</a>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>

      <main>
        <section id="hero" className="hero-section page-container">
          <div className="hero-grid">
            <div className="hero-copy">
              <motion.div
                className="availability-pill"
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
              >
                <span className="availability-dot"><span /></span>
                KEGALLE, SRI LANKA <span className="pill-separator">/</span> OPEN TO PROJECTS
              </motion.div>

              <motion.p className="hero-overline" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}>
                INDEPENDENT BUILDER · SECURITY-MINDED ENGINEERING
              </motion.p>

              <motion.h1
                id="hero-title"
                className="hero-title"
                initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.12 }}
              >
                I build secure software<span className="title-punctuation">,</span><br />
                intelligent tools<span className="title-punctuation">,</span><br />
                <span className="hero-title-accent">real-world systems.</span>
              </motion.h1>

              <motion.p
                className="hero-description"
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 }}
              >
                I'm <strong>Tharaka Viraj Chathuranga</strong>—working across ethical hacking labs, full-stack AI software, component-level hardware diagnostics, microcontroller automation, and local LLM workflows.
              </motion.p>

              <motion.div
                className="hero-actions"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.3 }}
              >
                <a href="#projects" className="button button-primary">Explore my work <ArrowIcon /></a>
                <a href="#contact" className="button button-ghost">Start a conversation <ArrowIcon diagonal /></a>
              </motion.div>

              <div className="hero-footnote">
                <span className="footnote-line" />
                <span>SOFTWARE · CYBERSECURITY · HARDWARE · LOCAL AI</span>
              </div>
            </div>

            <motion.aside
              className="hero-visual"
              initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              aria-label="Interactive profile terminal"
            >
              <div className="operator-card">
                <div className="operator-card-top">
                  <span className="micro-label">OPERATOR PROFILE</span>
                  <span className="operator-code">TV / 001</span>
                </div>
                <div className="portrait-wrap">
                  <img src="/portrait.png" alt="Portrait of Tharaka Viraj Chathuranga" className="operator-portrait" />
                  <div className="portrait-overlay" />
                  <div className="portrait-caption">
                    <span className="portrait-caption-label">ENGINEERING PROFILE</span>
                    <strong>Tharaka Viraj</strong>
                    <span>Security · AI · Hardware</span>
                  </div>
                  <span className="portrait-corner portrait-corner-tl" />
                  <span className="portrait-corner portrait-corner-br" />
                </div>
                <div className="operator-status">
                  <span className="status-indicator" />
                  <span>AVAILABLE FOR COLLABORATION</span>
                  <span className="operator-status-right">LK / 06</span>
                </div>
              </div>

              <div className="terminal-panel">
                <div className="terminal-topbar">
                  <div className="terminal-lights"><i /><i /><i /></div>
                  <span>tharaka@portfolio:~</span>
                  <span className="terminal-live">LIVE</span>
                </div>
                <div className="terminal-content" aria-live="polite" aria-label="Terminal output">
                  {terminalHistory.map((entry, index) => (
                    <div className="terminal-entry" key={entry.command + "-" + index}>
                      <p><span className="terminal-prompt">➜</span> {entry.command}</p>
                      <p className="terminal-result">{entry.output}</p>
                    </div>
                  ))}
                </div>
                <form className="terminal-input-row" onSubmit={handleTerminalSubmit}>
                  <label className="terminal-prompt" htmlFor="terminal-command">➜</label>
                  <input
                    id="terminal-command"
                    value={terminalInput}
                    onChange={(event) => setTerminalInput(event.target.value)}
                    placeholder="type help..."
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={40}
                    data-testid="terminal-input"
                  />
                  <button type="submit" aria-label="Run terminal command">RUN</button>
                </form>
                <div className="terminal-shortcuts">
                  {["labs", "stack", "hardware", "security"].map((command) => (
                    <button key={command} type="button" onClick={() => runCommand(command)}>{command}</button>
                  ))}
                </div>
              </div>
            </motion.aside>
          </div>

          <div className="hero-stats" aria-label="Portfolio highlights">
            <div className="stat-item"><strong>20<span>+</span></strong><small>CV templates</small></div>
            <div className="stat-item"><strong>05</strong><small>security platforms</small></div>
            <div className="stat-item"><strong>433<span>MHz</span></strong><small>RF hardware builds</small></div>
            <div className="stat-item"><strong>03</strong><small>local LLM runtimes</small></div>
          </div>
        </section>

        <section id="about" className="section-block page-container">
          <div className="about-layout">
            <div className="about-intro">
              <SectionHeading
                number="01"
                eyebrow="Overview"
                title="Practical engineering, from code to components."
                description="I enjoy solving problems across software, networks, and physical systems—then documenting the details that make a build useful and reliable."
              />
              <div className="about-note">
                <span className="about-note-mark">TV</span>
                <div>
                  <strong>Tharaka Viraj Chathuranga</strong>
                  <p>Kegalle, Sri Lanka · <a href={"mailto:" + EMAIL}>{EMAIL}</a></p>
                </div>
              </div>
            </div>

            <div className="domain-grid">
              <motion.article className="domain-card" whileHover={reduceMotion ? undefined : { y: -4 }} transition={{ duration: 0.2 }}>
                <span className="domain-number">01 / SECURITY</span>
                <h3>Ethical hacking & networking</h3>
                <p>Kali Linux, VirtualBox, Cisco Packet Tracer, Hack The Box, and TryHackMe hands-on security and routing labs.</p>
                <div className="domain-tags"><span>Kali Linux</span><span>Network labs</span><span>HTB / THM</span></div>
              </motion.article>
              <motion.article className="domain-card" whileHover={reduceMotion ? undefined : { y: -4 }} transition={{ duration: 0.2 }}>
                <span className="domain-number">02 / SOFTWARE</span>
                <h3>AI & web applications</h3>
                <p>VIRAJ AI STUDIO 1.3 with Python FastAPI, OpenRouter, and NVIDIA NIM, plus CV, billing, speed test, and private chat apps.</p>
                <div className="domain-tags"><span>FastAPI</span><span>AI workflows</span><span>Web apps</span></div>
              </motion.article>
              <motion.article className="domain-card" whileHover={reduceMotion ? undefined : { y: -4 }} transition={{ duration: 0.2 }}>
                <span className="domain-number">03 / HARDWARE</span>
                <h3>Repair & embedded systems</h3>
                <p>PC, laptop, printer, and GPU repair, ESP32 smart rover, Arduino 12V DC 433MHz RF gate controller, RGB, and speaker builds.</p>
                <div className="domain-tags"><span>Diagnostics</span><span>ESP32</span><span>Arduino</span></div>
              </motion.article>
              <motion.article className="domain-card" whileHover={reduceMotion ? undefined : { y: -4 }} transition={{ duration: 0.2 }}>
                <span className="domain-number">04 / LOCAL AI</span>
                <h3>Local models & automation</h3>
                <p>Ollama, LM Studio, nanoGPT, n8n workflow automation, Piper TTS voice synthesis, and FFmpeg media processing.</p>
                <div className="domain-tags"><span>Ollama</span><span>n8n</span><span>FFmpeg</span></div>
              </motion.article>
            </div>
          </div>
        </section>

        <section id="projects" className="section-block page-container">
          <div className="section-heading-row">
            <SectionHeading
              number="02"
              eyebrow="Selected work"
              title="Projects, experiments & technical labs."
              description="Explore the builds by category. Open a case study to see its role, architecture notes, and tools."
            />
            <span className="project-count">{String(filteredProjects.length).padStart(2, "0")} / {String(PROJECTS.length).padStart(2, "0")} PROJECTS</span>
          </div>

          <div className="filter-row" role="group" aria-label="Filter projects by category">
            {CATEGORIES.map((category) => (
              <button
                key={category.value}
                type="button"
                className={"filter-button" + (activeFilter === category.value ? " is-active" : "")}
                onClick={() => setActiveFilter(category.value)}
                aria-pressed={activeFilter === category.value}
                data-testid={category.testId}
              >
                {category.label}
              </button>
            ))}
          </div>

          <motion.div className="project-grid" layout>
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project, index) => (
                <motion.article
                  className="project-card"
                  key={project.id}
                  layout
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: reduceMotion ? 0 : 0.28, delay: reduceMotion ? 0 : Math.min(index * 0.035, 0.16) }}
                  data-project={project.id}
                >
                  <div className="project-visual" style={{ background: project.gradient }}>
                    <span className="project-category">{project.category}</span>
                    <span className="project-index">BUILD / {String(PROJECTS.indexOf(project) + 1).padStart(2, "0")}</span>
                    <div className="project-graphic" aria-hidden="true">
                      <span className="graphic-ring graphic-ring-one" />
                      <span className="graphic-ring graphic-ring-two" />
                      <span className="graphic-core">{project.id === "chess-arena-pro" ? "♞" : project.id === "viraj-ai-studio" ? "AI" : project.category === "Hardware & IoT" ? "⌘" : project.id === "ethical-hacking-netsec-labs" ? "◇" : "◎"}</span>
                    </div>
                    <span className="project-metric">{project.metric}</span>
                  </div>
                  <div className="project-card-content">
                    <p className="project-role">{project.role}</p>
                    <h3>{project.title}</h3>
                    <p className="project-summary">{project.summary}</p>
                    <div className="project-card-footer">
                      <button
                        type="button"
                        className="text-action"
                        onClick={() => setActiveProject(project)}
                        data-testid={"open-project-" + project.id}
                      >
                        View case study <ArrowIcon diagonal />
                      </button>
                      {project.liveUrl ? (
                        <a className="live-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                          Live demo <ArrowIcon diagonal />
                        </a>
                      ) : null}
                    </div>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </section>

        <section id="workflow" className="section-block page-container">
          <div className="workflow-layout">
            <div className="workflow-main">
              <SectionHeading
                number="03"
                eyebrow="How I work"
                title="From first inspection to a working system."
                description="A practical approach shaped by security labs, software builds, and hands-on hardware troubleshooting."
              />
              <div className="workflow-list">
                <article className="workflow-item">
                  <span className="workflow-marker">01</span>
                  <div className="workflow-card">
                    <div className="workflow-card-heading">
                      <h3>Security & network labs</h3>
                      <span>KALI · HTB · THM</span>
                    </div>
                    <p className="workflow-tools">Kali Linux · VirtualBox · Cisco Packet Tracer · Hack The Box · TryHackMe</p>
                    <p>Practicing ethical hacking methodologies, virtualized lab environments, network topology design, and challenge rooms in controlled learning environments.</p>
                  </div>
                </article>
                <article className="workflow-item">
                  <span className="workflow-marker">02</span>
                  <div className="workflow-card">
                    <div className="workflow-card-heading">
                      <h3>Full-stack web & AI apps</h3>
                      <span>VIRAJ AI STUDIO</span>
                    </div>
                    <p className="workflow-tools">Python FastAPI · OpenRouter · NVIDIA NIM · CV Builder · Billing · Speed Test · Private Chat</p>
                    <p>Building VIRAJ AI STUDIO 1.3 and practical web tools with clear interfaces, structured requests, and environment-driven API key handling.</p>
                  </div>
                </article>
                <article className="workflow-item">
                  <span className="workflow-marker">03</span>
                  <div className="workflow-card">
                    <div className="workflow-card-heading">
                      <h3>Hardware repair & local AI</h3>
                      <span>BENCH · AUTOMATION</span>
                    </div>
                    <p className="workflow-tools">PC / Laptop / Printer / GPU · ESP32 · Arduino · Ollama · n8n · FFmpeg</p>
                    <p>Diagnosing physical systems, building embedded projects, and connecting local model runtimes with repeatable automation workflows.</p>
                  </div>
                </article>
              </div>
            </div>

            <aside className="services-aside">
              <div className="services-heading">
                <p className="section-kicker"><span>04</span>Services & collaboration</p>
                <h2>What I can help build.</h2>
              </div>
              <div className="service-list">
                <article className="service-card">
                  <span>01</span>
                  <div><h3>Full-stack & AI tools</h3><p>FastAPI backends, AI provider integrations, CV builders, billing tools, speed tests, and private chat apps.</p></div>
                </article>
                <article className="service-card">
                  <span>02</span>
                  <div><h3>Device repair & embedded circuits</h3><p>PC, laptop, printer, and GPU diagnostics alongside ESP32 and Arduino automation projects.</p></div>
                </article>
                <article className="service-card">
                  <span>03</span>
                  <div><h3>Security practice & local AI ops</h3><p>Networking and ethical hacking lab discussions, local LLM setup, n8n workflows, and media automation.</p></div>
                </article>
              </div>
              <a href="#contact" className="aside-contact-link">Discuss a project <ArrowIcon diagonal /></a>
            </aside>
          </div>
        </section>

        <section id="contact" className="section-block contact-section page-container">
          <div className="contact-feature">
            <div className="contact-feature-copy">
              <p className="section-kicker"><span>FEATURED BUILD</span> LIVE PROJECT</p>
              <h2>CHESS ARENA PRO</h2>
              <p>A global online chess platform featuring Google authentication, multiplayer gameplay, real-time communication, and a modern dark gaming interface.</p>
              <div className="contact-feature-tags"><span>Cloudflare Workers</span><span>Neon PostgreSQL</span><span>Google OAuth</span><span>GitHub Actions</span></div>
            </div>
            <a href="https://chess-arena-pro.softviraj.workers.dev/" target="_blank" rel="noopener noreferrer" className="button button-primary">
              Play live demo <ArrowIcon diagonal />
            </a>
            <div className="feature-orbit" aria-hidden="true"><span>♞</span></div>
          </div>

          <div className="contact-layout">
            <div className="contact-copy">
              <SectionHeading
                number="05"
                eyebrow="Get in touch"
                title="Have a build, repair, or idea in mind?"
                description="Reach out about full-stack and AI app builds, device diagnostics in Kegalle, ESP32/Arduino projects, security lab discussions, or local AI automation."
              />
              <div className="contact-email-card">
                <div>
                  <span className="micro-label">DIRECT EMAIL</span>
                  <a href={"mailto:" + EMAIL} className="contact-email">{EMAIL}</a>
                </div>
                <button type="button" onClick={handleCopyEmail} className="copy-button" data-testid="copy-email">
                  {copyLabel}
                </button>
              </div>
              <div className="contact-location"><span className="location-pin" /> Kegalle, Sri Lanka <span className="contact-divider">/</span> Available for selected projects</div>
            </div>

            <div className="contact-form-card">
              <div className="form-card-heading">
                <span className="micro-label">SEND AN INQUIRY</span>
                <span className="form-secure-label"><span /> SECURE FORM</span>
              </div>
              <form action={FORM_ENDPOINT} method="POST" onSubmit={handleContactSubmit} className="contact-form" data-testid="contact-form">
                <div className="honeypot-field" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="form-row">
                  <label className="form-field">
                    <span>Your name</span>
                    <input name="name" type="text" placeholder="Name" maxLength={80} autoComplete="name" required />
                  </label>
                  <label className="form-field">
                    <span>Email address</span>
                    <input name="email" type="email" placeholder="you@example.com" maxLength={120} autoComplete="email" required />
                  </label>
                </div>

                <label className="form-field">
                  <span>What is this about?</span>
                  <select name="topic" defaultValue="AI & Full-Stack">
                    <option>AI & Full-Stack</option>
                    <option>Cybersecurity & Networking</option>
                    <option>PC / Laptop / Printer / GPU Repair</option>
                    <option>ESP32 / Arduino Hardware</option>
                    <option>Local AI & Automation</option>
                    <option>General Inquiry</option>
                  </select>
                </label>

                <label className="form-field">
                  <span>Project or inquiry details</span>
                  <textarea name="message" rows={4} maxLength={1500} placeholder="Tell me a little about what you are planning..." required />
                </label>

                <div className="form-submit-row">
                  <button type="submit" className="button button-primary form-submit" disabled={sending} id="contact-submit">
                    {sending ? "Sending..." : "Send message"} <ArrowIcon />
                  </button>
                  <span className="form-privacy-note">Your details are used only to respond to this inquiry.</span>
                </div>
                {formStatus ? (
                  <p id="form-status" className={"form-status " + formStatus.type} role="status" aria-live="polite" data-testid="form-status">
                    {formStatus.message}
                  </p>
                ) : null}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner page-container">
          <a className="brand footer-brand" href="#hero">
            <span className="brand-mark">TV<span className="brand-mark-dot">.</span></span>
            <span className="brand-copy"><strong>THARAKA VIRAJ</strong><small>SECURITY · AI · SYSTEMS</small></span>
          </a>
          <p>© {new Date().getFullYear()} Tharaka Viraj Chathuranga · Kegalle, Sri Lanka</p>
          <a href="#hero" className="back-to-top">Back to top ↑</a>
        </div>
      </footer>

      <AnimatePresence>
        {activeProject ? (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActiveProject(null);
            }}
          >
            <motion.section
              className="project-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              data-testid="project-modal-dialog"
              initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.99 }}
              transition={{ duration: reduceMotion ? 0 : 0.24 }}
            >
              <div className="modal-topline">
                <span className="section-kicker"><span>CASE STUDY</span> / {activeProject.category}</span>
                <button type="button" ref={closeButtonRef} className="modal-close" onClick={() => setActiveProject(null)} aria-label="Close project details">×</button>
              </div>
              <div className="modal-visual" style={{ background: activeProject.gradient }}>
                <span className="modal-visual-label">{activeProject.metric}</span>
                <span className="modal-visual-symbol">TV<span>.</span></span>
              </div>
              <p className="project-role">{activeProject.role}</p>
              <h2 id="project-modal-title">{activeProject.title}</h2>
              <p className="modal-description">{activeProject.description}</p>
              <div className="modal-details-grid">
                <div>
                  <h3>Architecture & reliability notes</h3>
                  <ul>{activeProject.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                </div>
                <div>
                  <h3>Tooling stack</h3>
                  <div className="modal-tags">{activeProject.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                </div>
              </div>
              <div className="modal-footer">
                {activeProject.liveUrl ? (
                  <a href={activeProject.liveUrl} target="_blank" rel="noopener noreferrer" className="button button-primary">Open live demo <ArrowIcon diagonal /></a>
                ) : null}
                <a href="#contact" onClick={() => setActiveProject(null)} className="button button-ghost">Discuss a similar build <ArrowIcon diagonal /></a>
              </div>
            </motion.section>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
