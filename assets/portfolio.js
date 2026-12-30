(function () {
      'use strict';

      function setSafeText(el, text) {
        if (!el) return;
        el.textContent = String(text ?? '');
      }

      function sanitizePlainText(input, maxLen = 200, preserveNewlines = false) {
        if (typeof input !== 'string') return '';
        let normalized = input.replace(/\r\n?/g, '\n');
        if (preserveNewlines) {
          normalized = normalized.replace(/[^\S\n]+/g, ' ').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ');
        } else {
          normalized = normalized.replace(/[\u0000-\u001F\u007F]/g, ' ');
        }
        return normalized.trim().slice(0, maxLen);
      }

      function createBadgeElement(text, className) {
        const span = document.createElement('span');
        span.className = className;
        span.textContent = String(text ?? '');
        return span;
      }

      function isSafeMailtoHref(href) {
        return typeof href === 'string' && /^mailto:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(href);
      }

      const PROJECTS = [
        {
          id: 'chess-arena-pro',
          title: 'CHESS ARENA PRO',
          category: 'AI & Full-Stack',
          summary: 'A global online chess platform featuring Google authentication, multiplayer gameplay, real-time communication, and a modern dark gaming interface.',
          metric: 'GLOBAL ONLINE CHESS · MULTIPLAYER',
          role: 'Creator & Full-Stack Developer',
          gradient: 'linear-gradient(135deg, rgba(56,189,248,0.26), rgba(16,185,129,0.20), rgba(139,92,246,0.18))',
          liveUrl: 'https://chess-arena-pro.softviraj.workers.dev/',
          description: 'CHESS ARENA PRO is an online chess platform built for players to connect and play through a modern, responsive interface. It includes Google sign-in, multiplayer gameplay, real-time game communication, and a Cloudflare Workers backend backed by Neon PostgreSQL.',
          highlights: [
            'Google authentication with server-side token verification before issuing an authenticated session.',
            'Multiplayer chess gameplay with real-time communication and a responsive dark gaming interface.',
            'Cloudflare Workers deployment with Neon PostgreSQL persistence and GitHub Actions automation.'
          ],
          tags: ['Cloudflare Workers', 'Neon PostgreSQL', 'Google OAuth', 'GitHub Actions', 'Online Chess']
        },
        {
          id: 'viraj-ai-studio',
          title: 'VIRAJ AI STUDIO 1.3',
          category: 'AI & Full-Stack',
          summary: 'Multi-provider AI studio powered by Python FastAPI, OpenRouter, and NVIDIA NIM for flexible model execution and studio workflows.',
          metric: 'v1.3 · FastAPI + OpenRouter + NVIDIA NIM',
          role: 'Creator & Full-Stack AI Developer',
          gradient: 'linear-gradient(135deg, rgba(56,189,248,0.22), rgba(245,158,11,0.18))',
          description: 'Engineered VIRAJ AI STUDIO 1.3 with a Python FastAPI backend integrating OpenRouter and NVIDIA NIM providers, enabling structured prompting, model switching, and responsive studio execution.',
          highlights: [
            'Modular FastAPI backend routing requests across OpenRouter and NVIDIA NIM models.',
            'Environment-driven API key handling and error boundaries to protect credentials.',
            'Designed for low-friction prompt experimentation and clean UI state transitions.'
          ],
          tags: ['Python FastAPI', 'OpenRouter', 'NVIDIA NIM', 'AI Studio 1.3']
        },
        {
          id: 'cv-builder-billing-speed-chat',
          title: '20-Template CV Builder, Shop Billing, Speed Test & Private Chat',
          category: 'AI & Full-Stack',
          summary: 'Suite of practical web apps including a 20-Template CV & Resume Builder, Repair Shop Billing & Job Card System, Speed Test app, and Private Chat app.',
          metric: '20 CV Templates · Billing · Speed & Chat',
          role: 'Full-Stack Web & Systems Builder',
          gradient: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(56,189,248,0.18))',
          description: 'Built multiple standalone web tools: a 20-template CV & Resume Builder with instant layout switching, a Repair Shop Billing & Job Card Management System for service tickets and invoices, a Speed Test app, and a Private Chat app.',
          highlights: [
            '20 distinct CV/resume layouts with consistent data binding and clean print hierarchy.',
            'Job card intake, fault notes, parts/service totals, and billing records for repair counters.',
            'Dedicated speed test and private chat interfaces engineered for fast browser response.'
          ],
          tags: ['20-Template CV', 'Shop Billing & Job Cards', 'Speed Test', 'Private Chat']
        },
        {
          id: 'ethical-hacking-netsec-labs',
          title: 'Ethical Hacking & Network Security Labs',
          category: 'Ethical Hacking & NetSec',
          summary: 'Hands-on security & networking labs using Kali Linux, VirtualBox, Cisco Packet Tracer, Hack The Box, and TryHackMe.',
          metric: 'Kali · VirtualBox · Packet Tracer · HTB · THM',
          role: 'Ethical Hacking & Networking Practitioner',
          gradient: 'linear-gradient(135deg, rgba(56,189,248,0.24), rgba(16,185,129,0.18))',
          description: 'Continuous lab practice covering Linux security tooling in Kali Linux, isolated virtual lab networks in VirtualBox, routing and switching simulations in Cisco Packet Tracer, and offensive/defensive challenges on Hack The Box and TryHackMe.',
          highlights: [
            'Isolated network sandboxes in VirtualBox with Kali Linux and target lab machines.',
            'Network segmentation, routing, and packet-flow verification in Cisco Packet Tracer.',
            'Structured enumeration, privilege escalation, and defensive hardening notes from HTB & TryHackMe.'
          ],
          tags: ['Kali Linux', 'VirtualBox', 'Cisco Packet Tracer', 'Hack The Box', 'TryHackMe']
        },
        {
          id: 'pc-laptop-printer-gpu-repair',
          title: 'PC, Laptop, Printer & GPU Component-Level Repair',
          category: 'Hardware & IoT',
          summary: 'Diagnostic and component-level repair workflows for desktops, laptops, printers, and graphics cards in Kegalle, Sri Lanka.',
          metric: 'PC · Laptop · Printer · GPU Diagnostics',
          role: 'Hardware Diagnostic & Repair Specialist',
          gradient: 'linear-gradient(135deg, rgba(245,158,11,0.24), rgba(251,113,133,0.16))',
          description: 'Hands-on hardware troubleshooting across PCs, laptops, printers, and GPUs—isolating power rails, thermal faults, display/GPU artifacts, and mechanical/feed issues before replacing or repairing components.',
          highlights: [
            'Systematic fault isolation across motherboards, GPUs, laptop power/cooling, and printer assemblies.',
            'Thermal and reliability stress testing to verify stability under sustained load.',
            'Clear job-card documentation and transparent repair diagnostics.'
          ],
          tags: ['PC & Laptop Repair', 'Printer Repair', 'GPU Repair', 'Diagnostics']
        },
        {
          id: 'esp32-rover-arduino-433mhz-gate',
          title: 'ESP32 Smart Rover & Arduino 12V 433MHz RF Gate + RGB/Audio',
          category: 'Hardware & IoT',
          summary: 'Custom ESP32 smart rover and Arduino 12V DC 433MHz RF gate controller paired with addressable RGB lighting and custom speaker enclosures.',
          metric: 'ESP32 Rover · Arduino 12V 433MHz RF',
          role: 'Embedded Electronics & Maker Builder',
          gradient: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(56,189,248,0.18))',
          description: 'Designed and wired embedded hardware builds including an ESP32 smart rover, an Arduino-controlled 12V DC 433MHz RF gate system, addressable RGB LED effects, and acoustic speaker enclosures.',
          highlights: [
            '12V DC relay/driver isolation for Arduino 433MHz RF gate control and fail-safe state handling.',
            'ESP32 rover control and telemetry with modular sensor and actuator wiring.',
            'Addressable RGB controllers and custom speaker enclosures built with clean cable routing.'
          ],
          tags: ['ESP32 Smart Rover', 'Arduino 12V 433MHz', 'Addressable RGB', 'Speaker Enclosures']
        },
        {
          id: 'local-llms-n8n-piper-ffmpeg',
          title: 'Local LLMs (Ollama, LM Studio, nanoGPT) & n8n / Piper TTS / FFmpeg',
          category: 'Local AI & Automation',
          summary: 'Local inference and workflow automation stack combining Ollama, LM Studio, and nanoGPT with n8n, Piper TTS, and FFmpeg.',
          metric: 'Ollama · LM Studio · nanoGPT · n8n · FFmpeg',
          role: 'Local AI & Workflow Automation Builder',
          gradient: 'linear-gradient(135deg, rgba(16,185,129,0.22), rgba(245,158,11,0.18))',
          description: 'Built local AI and media automation pipelines using Ollama, LM Studio, and nanoGPT for local model inference, orchestrated with n8n automation nodes, Piper TTS speech generation, and FFmpeg audio/video processing.',
          highlights: [
            'Local LLM execution with Ollama, LM Studio, and nanoGPT for privacy and offline control.',
            'Automated multi-step pipelines in n8n chained with Piper TTS voice synthesis.',
            'Scripted FFmpeg encoding, trimming, and format normalization for repeatable media output.'
          ],
          tags: ['Ollama', 'LM Studio', 'nanoGPT', 'n8n', 'Piper TTS', 'FFmpeg']
        }
      ];

      const ALLOWED_CATEGORIES = new Set([
        'All',
        'AI & Full-Stack',
        'Ethical Hacking & NetSec',
        'Hardware & IoT',
        'Local AI & Automation'
      ]);

      const THEME_CONFIGS = {
        default: { bodyClass: '', meshPrimary: 0x38bdf8, meshSecondary: 0xf59e0b },
        emerald: { bodyClass: 'theme-emerald', meshPrimary: 0x10b981, meshSecondary: 0x38bdf8 },
        crimson: { bodyClass: 'theme-crimson', meshPrimary: 0xfb7185, meshSecondary: 0xf59e0b }
      };

      const SAFE_RECON_COMMANDS = {
        help: 'Commands: whoami, labs, stack, hardware, security, clear',
        whoami: 'Tharaka Viraj Chathuranga — Security, Full-Stack AI & Hardware Engineer (Kegalle, Sri Lanka)',
        labs: 'Kali Linux, VirtualBox, Cisco Packet Tracer, Hack The Box, TryHackMe',
        stack: 'VIRAJ AI STUDIO 1.3 (Python FastAPI, OpenRouter, NVIDIA NIM), 20-Template CV, Shop Billing, Speed Test, Private Chat',
        hardware: 'PC/Laptop/Printer/GPU Repair, ESP32 Smart Rover, Arduino 12V 433MHz RF Gate, Addressable RGB & Speaker Enclosures',
        security: 'Strict CSP (no unsafe-eval), Referrer-Policy, nosniff, Permissions-Policy, textContent DOM, Formspree rate limiting'
      };

      let activeCategory = 'All';
      let currentThemeKey = 'default';
      let meshModeIndex = 0;
      let pointerNormX = 0;
      let pointerNormY = 0;
      let scrollNorm = 0;

      let isPageVisible = !document.hidden;
      let isCanvasInView = true;
      let rafId = null;
      let appInitialized = false;

      const contactTimestamps = [];
      const MAX_CONTACTS_PER_WINDOW = 3;
      const RATE_WINDOW_MS = 60000;
      const MIN_SUBMIT_INTERVAL_MS = 8000;

      let scene, camera, renderer, primaryMesh, secondaryPoints, outerWireframe;

      const scrollProgressBar = document.getElementById('scroll-progress-bar');
      const navbar = document.getElementById('navbar');
      const navLinks = document.querySelectorAll('[data-nav-link]');
      const mobileMenuBtn = document.getElementById('mobile-menu-btn');
      const mobileMenu = document.getElementById('mobile-menu');
      const mobileNavItems = document.querySelectorAll('.mobile-nav-item');

      const appearanceToggle = document.getElementById('appearance-toggle');
      const appearanceDrawer = document.getElementById('appearance-drawer');
      const themePresetBtns = document.querySelectorAll('.theme-preset-btn');
      const toggleCalmMotionBtn = document.getElementById('toggle-calm-motion');
      const cycle3dMeshBtns = document.querySelectorAll('[data-cycle-3d]');

      const reconTypedLine = document.getElementById('recon-typed-line');
      const reconCmdBtns = document.querySelectorAll('.recon-cmd-btn');
      const reconCommandForm = document.getElementById('recon-command-form');
      const reconCommandInput = document.getElementById('recon-command-input');

      const projectsGrid = document.getElementById('projects-grid');
      const filterPills = document.querySelectorAll('.filter-pill');

      const modal = document.getElementById('project-modal');
      const modalPanel = document.getElementById('project-modal-panel');
      const closeModalBtn = document.getElementById('close-modal-btn');
      const modalSecondaryClose = document.getElementById('modal-secondary-close');
      let modalReturnFocus = null;

      const copyEmailBtn = document.getElementById('copy-email-btn');
      const copyBtnLabel = document.getElementById('copy-btn-label');
      const copyFeedback = document.getElementById('copy-feedback');
      const contactEmailText = document.getElementById('contact-email-text');

      const contactForm = document.getElementById('contact-form');
      const formStatusBanner = document.getElementById('form-status-banner');
      const submitContactBtn = document.getElementById('submit-contact-btn');
      const submitBtnText = document.getElementById('submit-btn-text');
      const submitBtnSpinner = document.getElementById('submit-btn-spinner');

      function getCappedDpr() {
        return Math.min(window.devicePixelRatio || 1, 1.75);
      }

      function initThreeSecurityMesh() {
        try {
          const canvas = document.getElementById('webgl-security-canvas');
          if (!canvas || typeof THREE === 'undefined') return;

          scene = new THREE.Scene();
          camera = new THREE.PerspectiveCamera(48, Math.max(1, window.innerWidth) / Math.max(1, window.innerHeight), 0.1, 100);
          camera.position.z = 5.6;

          renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
          renderer.setSize(window.innerWidth, window.innerHeight);
          renderer.setPixelRatio(getCappedDpr());

          const cfg = THEME_CONFIGS[currentThemeKey] || THEME_CONFIGS.default;

          const icoGeo = new THREE.IcosahedronGeometry(1.75, 1);
          const icoMat = new THREE.MeshBasicMaterial({
            color: cfg.meshPrimary,
            wireframe: true,
            transparent: true,
            opacity: 0.11
          });
          primaryMesh = new THREE.Mesh(icoGeo, icoMat);
          primaryMesh.position.set(1.6, 0.15, -0.6);
          scene.add(primaryMesh);

          const cageGeo = new THREE.OctahedronGeometry(2.35, 1);
          const cageMat = new THREE.MeshBasicMaterial({
            color: cfg.meshSecondary,
            wireframe: true,
            transparent: true,
            opacity: 0.07
          });
          outerWireframe = new THREE.Mesh(cageGeo, cageMat);
          outerWireframe.position.set(1.6, 0.15, -0.6);
          scene.add(outerWireframe);

          const particleCount = 160;
          const positions = new Float32Array(particleCount * 3);
          for (let i = 0; i < particleCount; i++) {
            const radius = 1.8 + Math.random() * 3.6;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi) - 1.2;
          }

          const ptGeo = new THREE.BufferGeometry();
          ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const ptMat = new THREE.PointsMaterial({
            color: cfg.meshPrimary,
            size: 0.03,
            transparent: true,
            opacity: 0.42
          });
          secondaryPoints = new THREE.Points(ptGeo, ptMat);
          scene.add(secondaryPoints);

          if ('IntersectionObserver' in window) {
            const canvasObserver = new IntersectionObserver(
              (entries) => {
                entries.forEach((entry) => {
                  isCanvasInView = Boolean(entry.isIntersecting);
                  syncThreeLoopState();
                });
              },
              { threshold: 0.01 }
            );
            canvasObserver.observe(canvas);
          }

          document.addEventListener('visibilitychange', () => {
            isPageVisible = !document.hidden;
            syncThreeLoopState();
          });
        } catch (err) {
          console.warn('3D WebGL fallback active:', err);
        }
      }

      function resizeThreeRenderer() {
        if (!renderer || !camera) return;
        const w = Math.max(1, window.innerWidth);
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(getCappedDpr());
      }

      function updateThreeMeshColors() {
        const cfg = THEME_CONFIGS[currentThemeKey] || THEME_CONFIGS.default;
        if (primaryMesh && primaryMesh.material) primaryMesh.material.color.setHex(cfg.meshPrimary);
        if (outerWireframe && outerWireframe.material) outerWireframe.material.color.setHex(cfg.meshSecondary);
        if (secondaryPoints && secondaryPoints.material) secondaryPoints.material.color.setHex(cfg.meshPrimary);
      }

      function cycleThreeMeshMode() {
        meshModeIndex = (meshModeIndex + 1) % 3;
        if (!primaryMesh) return;

        const oldGeo = primaryMesh.geometry;
        if (meshModeIndex === 0) primaryMesh.geometry = new THREE.IcosahedronGeometry(1.75, 1);
        else if (meshModeIndex === 1) primaryMesh.geometry = new THREE.TorusKnotGeometry(1.15, 0.3, 64, 12);
        else primaryMesh.geometry = new THREE.DodecahedronGeometry(1.85, 0);

        if (oldGeo && typeof oldGeo.dispose === 'function') oldGeo.dispose();
        syncThreeLoopState();
      }

      function stepThreeFrame() {
        if (!renderer || !scene || !camera) return;
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const calmFactor = prefersReduced ? 0.08 : (document.body.classList.contains('motion-calm') ? 0.25 : 0.85);

        const targetRotX = pointerNormY * 0.45 * calmFactor + scrollNorm * 1.2;
        const targetRotY = pointerNormX * 0.55 * calmFactor + scrollNorm * 1.8;

        if (primaryMesh) {
          primaryMesh.rotation.x += 0.0025 * calmFactor + (targetRotX - primaryMesh.rotation.x) * 0.035;
          primaryMesh.rotation.y += 0.0038 * calmFactor + (targetRotY - primaryMesh.rotation.y) * 0.035;
          primaryMesh.position.x = 1.6 - scrollNorm * 2.5 + pointerNormX * 0.2 * calmFactor;
        }

        if (outerWireframe) {
          outerWireframe.rotation.x -= 0.0018 * calmFactor - pointerNormY * 0.2 * calmFactor;
          outerWireframe.rotation.y -= 0.0024 * calmFactor - pointerNormX * 0.2 * calmFactor;
          outerWireframe.position.x = primaryMesh ? primaryMesh.position.x : 1.6;
        }

        if (secondaryPoints) {
          secondaryPoints.rotation.y += 0.0009 * calmFactor;
          secondaryPoints.rotation.x = pointerNormY * 0.14 * calmFactor;
        }

        renderer.render(scene, camera);
      }

      function animateThreeScene() {
        rafId = null;
        if (!isPageVisible || !isCanvasInView) return;
        try {
          stepThreeFrame();
        } catch (err) {
          console.error('Three render loop error:', err);
        }
        rafId = requestAnimationFrame(animateThreeScene);
      }

      function syncThreeLoopState() {
        if (!renderer) return;
        if (isPageVisible && isCanvasInView) {
          try { stepThreeFrame(); } catch (e) {}
          if (rafId === null) rafId = requestAnimationFrame(animateThreeScene);
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      cycle3dMeshBtns.forEach((btn) => {
        btn.addEventListener('click', cycleThreeMeshMode);
      });

      function renderProjects() {
        try {
          if (!projectsGrid) return;
          const safeCategory = ALLOWED_CATEGORIES.has(activeCategory) ? activeCategory : 'All';
          const filtered = safeCategory === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === safeCategory);
          const fragment = document.createDocumentFragment();

          filtered.forEach((project, idx) => {
            const article = document.createElement('article');
            article.dataset.projectId = project.id;
            article.className = 'tilt-card surface-card group cursor-pointer rounded-3xl p-5 sm:p-6 flex flex-col justify-between scroll-reveal is-visible';
            article.style.setProperty('--stagger-delay', `${idx * 55}ms`);
            article.dataset.tiltMax = '6';
            article.tabIndex = 0;
            article.setAttribute('role', 'group');
            article.setAttribute('aria-label', 'Project ' + project.title + '. Press Enter or Space to open details.');

            const sheen = document.createElement('div');
            sheen.className = 'tilt-sheen';
            article.appendChild(sheen);

            const topWrap = document.createElement('div');
            const banner = document.createElement('div');
            banner.className = 'relative flex h-36 w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] p-4';
            banner.style.background = project.gradient;

            const bannerTopRow = document.createElement('div');
            bannerTopRow.className = 'flex items-center justify-between';

            bannerTopRow.appendChild(
              createBadgeElement(project.category, 'rounded-lg bg-black/50 px-2.5 py-1 font-mono text-[10px] font-medium text-slate-200 backdrop-blur-md')
            );
            bannerTopRow.appendChild(
              createBadgeElement('↗', 'flex h-7 w-7 items-center justify-center rounded-lg bg-black/40 font-mono text-xs text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5')
            );

            const metricP = document.createElement('p');
            metricP.className = 'font-mono text-xs font-semibold text-white';
            metricP.textContent = project.metric;

            banner.appendChild(bannerTopRow);
            banner.appendChild(metricP);

            const titleH3 = document.createElement('h3');
            titleH3.className = 'mt-5 font-display text-lg font-bold text-white transition-colors group-hover:text-sky-300';
            titleH3.textContent = project.title;

            const summaryP = document.createElement('p');
            summaryP.className = 'mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm';
            summaryP.textContent = project.summary;

            topWrap.appendChild(banner);
            topWrap.appendChild(titleH3);
            topWrap.appendChild(summaryP);

            const tagsWrap = document.createElement('div');
            tagsWrap.className = 'mt-5 flex flex-wrap gap-1.5 pt-3.5 border-t border-white/[0.06]';
            project.tags.forEach((tag) => {
              tagsWrap.appendChild(createBadgeElement(tag, 'rounded-lg border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] font-medium text-slate-300'));
            });

            article.appendChild(topWrap);
            article.appendChild(tagsWrap);

            if (typeof project.liveUrl === 'string' && project.liveUrl.startsWith('https://')) {
              const actionsWrap = document.createElement('div');
              actionsWrap.className = 'mt-5 flex flex-wrap gap-2 border-t border-white/[0.06] pt-4';

              const liveLink = document.createElement('a');
              liveLink.href = project.liveUrl;
              liveLink.target = '_blank';
              liveLink.rel = 'noopener noreferrer';
              liveLink.className = 'inline-flex items-center gap-2 rounded-xl bg-sky-400 px-3.5 py-2.5 text-xs font-bold text-slate-950 transition-all hover:bg-sky-300';
              liveLink.textContent = 'Live Demo ↗';
              liveLink.addEventListener('click', (event) => event.stopPropagation());
              actionsWrap.appendChild(liveLink);

              article.appendChild(actionsWrap);
            }

            fragment.appendChild(article);
          });

          projectsGrid.replaceChildren(fragment);
          bindProjectCardEvents();
          bindTiltCards();
        } catch (err) {
          console.error('Error rendering projects:', err);
        }
      }

      function bindProjectCardEvents() {
        if (!projectsGrid) return;
        projectsGrid.querySelectorAll('[data-project-id]').forEach((card) => {
          const openHandler = () => {
            const id = card.getAttribute('data-project-id');
            const selected = PROJECTS.find((item) => item.id === id);
            if (selected) {
              card.focus();
              openProjectModal(selected);
            }
          };
          card.addEventListener('click', openHandler);
          card.addEventListener('keydown', (e) => {
            if (e.target !== card) return;
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openHandler();
            }
          });
        });
      }

      filterPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const requested = pill.getAttribute('data-filter') || 'All';
          activeCategory = ALLOWED_CATEGORIES.has(requested) ? requested : 'All';

          filterPills.forEach((p) => {
            const isSelected = p === pill;
            p.classList.toggle('active', isSelected);
            if (isSelected) {
              p.classList.add('bg-white', 'text-slate-950', 'font-semibold');
              p.classList.remove('border', 'border-white/10', 'bg-white/[0.03]', 'text-slate-300', 'font-medium');
            } else {
              p.classList.remove('bg-white', 'text-slate-950', 'font-semibold');
              p.classList.add('border', 'border-white/10', 'bg-white/[0.03]', 'text-slate-300', 'font-medium');
            }
          });

          renderProjects();
        });
      });

      function openProjectModal(project) {
        try {
          if (!modal || !modalPanel) return;
          if (!modalReturnFocus && document.activeElement && !modal.contains(document.activeElement)) {
            modalReturnFocus = document.activeElement;
          }
          modal.setAttribute('aria-hidden', 'false');
          setSafeText(document.getElementById('modal-project-category'), project.category);
          setSafeText(document.getElementById('modal-project-title'), project.title);
          setSafeText(document.getElementById('modal-project-metric'), project.metric);
          setSafeText(document.getElementById('modal-project-role'), project.role);
          const bannerEl = document.getElementById('modal-project-banner');
          if (bannerEl) bannerEl.style.background = project.gradient;

          const liveDemoCta = document.getElementById('modal-live-demo-cta');
          if (liveDemoCta) {
            if (typeof project.liveUrl === 'string' && project.liveUrl.startsWith('https://')) {
              liveDemoCta.href = project.liveUrl;
              liveDemoCta.classList.remove('hidden');
            } else {
              liveDemoCta.removeAttribute('href');
              liveDemoCta.classList.add('hidden');
            }
          }

          setSafeText(document.getElementById('modal-project-description'), project.description);

          const highlightsList = document.getElementById('modal-project-highlights');
          if (highlightsList) {
            const highlightsFrag = document.createDocumentFragment();
            project.highlights.forEach((h) => {
              const li = document.createElement('li');
              li.className = 'flex items-start gap-2.5';
              const dot = document.createElement('span');
              dot.className = 'mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400';
              const textSpan = document.createElement('span');
              textSpan.textContent = String(h);
              li.appendChild(dot);
              li.appendChild(textSpan);
              highlightsFrag.appendChild(li);
            });
            highlightsList.replaceChildren(highlightsFrag);
          }

          const tagsContainer = document.getElementById('modal-project-tags');
          if (tagsContainer) {
            const tagsFrag = document.createDocumentFragment();
            project.tags.forEach((t) => {
              tagsFrag.appendChild(createBadgeElement(t, 'rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200'));
            });
            tagsContainer.replaceChildren(tagsFrag);
          }

          const mailCta = document.getElementById('modal-mail-cta');
          if (mailCta && isSafeMailtoHref('mailto:tharaka.viraj7@gmail.com')) {
            mailCta.setAttribute('href', 'mailto:tharaka.viraj7@gmail.com');
            mailCta.setAttribute('rel', 'noopener noreferrer');
          }

          modal.classList.remove('hidden');
          modal.classList.add('flex');
          document.body.style.overflow = 'hidden';

          requestAnimationFrame(() => {
            modalPanel.classList.remove('scale-95', 'opacity-0');
            modalPanel.classList.add('scale-100', 'opacity-100');
            if (closeModalBtn) closeModalBtn.focus();
            else modalPanel.focus();
          });
        } catch (err) {
          console.error('Failed to open modal:', err);
        }
      }

      function closeProjectModal() {
        if (!modal || !modalPanel) return;
        modalPanel.classList.remove('scale-100', 'opacity-100');
        modalPanel.classList.add('scale-95', 'opacity-0');

        setTimeout(() => {
          modal.classList.add('hidden');
          modal.classList.remove('flex');
          modal.setAttribute('aria-hidden', 'true');
          document.body.style.overflow = '';
          const restoreTarget = modalReturnFocus;
          modalReturnFocus = null;
          if (restoreTarget && restoreTarget.isConnected && typeof restoreTarget.focus === 'function') {
            restoreTarget.focus();
          }
        }, 200);
      }

      if (closeModalBtn) closeModalBtn.addEventListener('click', closeProjectModal);
      if (modalSecondaryClose) modalSecondaryClose.addEventListener('click', closeProjectModal);
      const modalContactCta = document.getElementById('modal-contact-cta');
      const modalMailCta = document.getElementById('modal-mail-cta');
      if (modalContactCta) modalContactCta.addEventListener('click', closeProjectModal);
      if (modalMailCta) modalMailCta.addEventListener('click', closeProjectModal);

      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) closeProjectModal();
        });
      }

      document.addEventListener('keydown', (e) => {
        if (!modal || modal.classList.contains('hidden')) return;
        if (e.key === 'Escape') {
          closeProjectModal();
          return;
        }
        if (e.key !== 'Tab') return;

        const focusable = Array.from(
          modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.getClientRects().length > 0 && el.getAttribute('aria-hidden') !== 'true');

        if (focusable.length === 0) {
          e.preventDefault();
          modalPanel.focus();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || !modal.contains(active))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !modal.contains(active))) {
          e.preventDefault();
          first.focus();
        }
      });

      function bindTiltCards() {
        document.querySelectorAll('.tilt-card').forEach((card) => {
          if (card.dataset.tiltBound === 'true') return;
          card.dataset.tiltBound = 'true';

          const baseTilt = parseFloat(card.getAttribute('data-tilt-max') || '6');

          const handleMove = (clientX, clientY) => {
            const intensity = parseFloat(getComputedStyle(document.body).getPropertyValue('--tilt-intensity') || '1');
            const effectiveTilt = baseTilt * intensity;
            const rect = card.getBoundingClientRect();
            const px = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
            const py = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
            const rotateY = (px - 0.5) * effectiveTilt * 2;
            const rotateX = -(py - 0.5) * effectiveTilt * 2;

            card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
            card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
            card.classList.remove('is-resetting');
            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
          };

          const handleReset = () => {
            card.classList.add('is-resetting');
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
          };

          card.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
          card.addEventListener('mouseleave', handleReset);

          card.addEventListener('touchmove', (e) => {
            if (e.touches && e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
          }, { passive: true });
          card.addEventListener('touchend', handleReset);
        });
      }

      function runSafeReconCommand(rawInput) {
        const sanitizedCmd = sanitizePlainText(rawInput, 32).toLowerCase();
        if (!sanitizedCmd) return;

        if (sanitizedCmd === 'clear') {
          setSafeText(reconTypedLine, 'Console cleared. Available: whoami, labs, stack, hardware, security.');
          return;
        }

        if (Object.prototype.hasOwnProperty.call(SAFE_RECON_COMMANDS, sanitizedCmd)) {
          setSafeText(reconTypedLine, SAFE_RECON_COMMANDS[sanitizedCmd]);
          return;
        }

        setSafeText(
          reconTypedLine,
          `Unknown command "${sanitizedCmd}". Try: whoami, labs, stack, hardware, security, clear.`
        );
      }

      reconCmdBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const cmd = btn.getAttribute('data-cmd') || '';
          if (reconCommandInput) reconCommandInput.value = sanitizePlainText(cmd, 32);
          runSafeReconCommand(cmd);
        });
      });

      if (reconCommandForm && reconCommandInput) {
        reconCommandForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = sanitizePlainText(reconCommandInput.value, 32);
          reconCommandInput.value = '';
          runSafeReconCommand(val);
        });
      }

      let revealObserver;

      function setupScrollReveals() {
        const elements = document.querySelectorAll('.scroll-reveal');
        if (revealObserver) revealObserver.disconnect();

        if (!('IntersectionObserver' in window)) {
          elements.forEach((el) => {
            el.classList.remove('scroll-reveal-pending');
            el.classList.add('is-visible');
            const bar = el.querySelector('.skill-bar');
            if (bar && bar.dataset.width) bar.style.width = bar.dataset.width;
            const counter = el.querySelector('.counter-val');
            if (counter) counter.textContent = String(counter.dataset.target || '0');
          });
          return;
        }

        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.remove('scroll-reveal-pending');
                entry.target.classList.add('is-visible');

                const bar = entry.target.querySelector('.skill-bar');
                if (bar && bar.dataset.width) {
                  requestAnimationFrame(() => { bar.style.width = bar.dataset.width; });
                }

                const counter = entry.target.querySelector('.counter-val');
                if (counter && !counter.dataset.animated) {
                  counter.dataset.animated = 'true';
                  animateCounter(counter, parseInt(counter.dataset.target || '0', 10));
                }
              }
            });
          },
          { threshold: 0.06, rootMargin: '0px 0px -10px 0px' }
        );

        elements.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;
          if (alreadyVisible) {
            el.classList.remove('scroll-reveal-pending');
            el.classList.add('is-visible');
            const bar = el.querySelector('.skill-bar');
            if (bar && bar.dataset.width) bar.style.width = bar.dataset.width;
            const counter = el.querySelector('.counter-val');
            if (counter && !counter.dataset.animated) {
              counter.dataset.animated = 'true';
              counter.textContent = String(counter.dataset.target || '0');
            }
          } else {
            el.classList.add('scroll-reveal-pending');
          }
          revealObserver.observe(el);
        });
      }

      function animateCounter(el, target) {
        const duration = 800;
        const startTime = performance.now();

        function step(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = String(Math.round(eased * target));
          if (progress < 1) requestAnimationFrame(step);
          else el.textContent = String(target);
        }

        requestAnimationFrame(step);
      }

      function updateScrollProgressAndNav() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        scrollNorm = pct / 100;

        if (scrollProgressBar) scrollProgressBar.style.width = `${pct}%`;
        if (navbar) navbar.classList.toggle('shadow-xl', scrollTop > 16);

        const sectionIds = ['about', 'projects', 'experience', 'contact'];
        let currentSection = '';
        for (const id of sectionIds) {
          const sec = document.getElementById(id);
          if (sec && sec.getBoundingClientRect().top <= 180) currentSection = id;
        }

        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('data-nav-link') === currentSection);
        });
      }

      let scrollTicking = false;
      window.addEventListener('scroll', () => {
        if (!scrollTicking) {
          scrollTicking = true;
          requestAnimationFrame(() => {
            updateScrollProgressAndNav();
            scrollTicking = false;
          });
        }
      }, { passive: true });

      let pointerTicking = false;
      let latestClientX = 0;
      let latestClientY = 0;
      window.addEventListener('mousemove', (e) => {
        latestClientX = e.clientX;
        latestClientY = e.clientY;
        if (!pointerTicking) {
          pointerTicking = true;
          requestAnimationFrame(() => {
            const w = Math.max(1, window.innerWidth);
            const h = Math.max(1, window.innerHeight);
            pointerNormX = (latestClientX / w - 0.5) * 2;
            pointerNormY = (latestClientY / h - 0.5) * 2;
            pointerTicking = false;
          });
        }
      }, { passive: true });

      let resizeTimer = null;
      window.addEventListener('resize', () => {
        if (resizeTimer !== null) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          resizeThreeRenderer();
          updateScrollProgressAndNav();
          resizeTimer = null;
        }, 120);
      }, { passive: true });

      if (appearanceToggle && appearanceDrawer) {
        appearanceToggle.addEventListener('click', () => {
          const isHidden = appearanceDrawer.classList.contains('hidden');
          appearanceDrawer.classList.toggle('hidden', !isHidden);
          appearanceToggle.setAttribute('aria-expanded', String(isHidden));
        });
      }

      themePresetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-theme') || 'default';
          currentThemeKey = Object.prototype.hasOwnProperty.call(THEME_CONFIGS, key) ? key : 'default';

          document.body.classList.remove('theme-emerald', 'theme-crimson');
          if (currentThemeKey === 'emerald') document.body.classList.add('theme-emerald');
          if (currentThemeKey === 'crimson') document.body.classList.add('theme-crimson');

          themePresetBtns.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('bg-white/15', active);
            b.classList.toggle('text-white', active);
            b.classList.toggle('text-slate-400', !active);
          });

          updateThreeMeshColors();
          syncThreeLoopState();
        });
      });

      if (toggleCalmMotionBtn) {
        toggleCalmMotionBtn.addEventListener('click', () => {
          const isCalm = document.body.classList.toggle('motion-calm');
          setSafeText(toggleCalmMotionBtn, isCalm ? 'Reduced Motion: On' : 'Reduced Motion: Off');
        });
      }

      if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
          const willOpen = mobileMenu.classList.contains('hidden');
          mobileMenu.classList.toggle('hidden', !willOpen);
          mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
        });
      }

      mobileNavItems.forEach((item) => {
        item.addEventListener('click', () => {
          if (mobileMenu) mobileMenu.classList.add('hidden');
          if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
      });

      if (copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
          const email = sanitizePlainText(contactEmailText ? contactEmailText.textContent : 'tharaka.viraj7@gmail.com', 120);
          let copied = false;

          try {
            const helperInput = document.createElement('input');
            helperInput.value = email;
            document.body.appendChild(helperInput);
            helperInput.select();
            copied = document.execCommand('copy');
            document.body.removeChild(helperInput);
          } catch (err) {
            copied = false;
          }

          if (copied) {
            setSafeText(copyBtnLabel, 'Copied');
            if (copyFeedback) copyFeedback.classList.remove('hidden');
            setTimeout(() => {
              setSafeText(copyBtnLabel, 'Copy');
              if (copyFeedback) copyFeedback.classList.add('hidden');
            }, 2400);
          }
        });
      }

      function setFieldError(inputEl, errorEl, message) {
        if (inputEl) {
          if (message) {
            inputEl.setAttribute('aria-invalid', 'true');
            inputEl.classList.remove('border-white/10');
            inputEl.classList.add('border-rose-500/60');
          } else {
            inputEl.removeAttribute('aria-invalid');
            inputEl.classList.remove('border-rose-500/60');
            inputEl.classList.add('border-white/10');
          }
        }
        if (errorEl) {
          if (message) {
            errorEl.classList.remove('hidden');
            setSafeText(errorEl, message);
          } else {
            errorEl.classList.add('hidden');
            setSafeText(errorEl, '');
          }
        }
      }

      function showFormStatus(type, message) {
        if (!formStatusBanner) return;
        formStatusBanner.classList.remove(
          'hidden',
          'border-rose-500/40',
          'bg-rose-500/10',
          'text-rose-200',
          'border-emerald-500/40',
          'bg-emerald-500/10',
          'text-emerald-200'
        );
        if (type === 'error') {
          formStatusBanner.classList.add('border-rose-500/40', 'bg-rose-500/10', 'text-rose-200');
        } else {
          formStatusBanner.classList.add('border-emerald-500/40', 'bg-emerald-500/10', 'text-emerald-200');
        }
        setSafeText(formStatusBanner, sanitizePlainText(message, 260, false));
      }

      function checkContactRateLimit(nowMs) {
        while (contactTimestamps.length > 0 && (nowMs - contactTimestamps[0]) > RATE_WINDOW_MS) {
          contactTimestamps.shift();
        }

        if (contactTimestamps.length > 0 && (nowMs - contactTimestamps[contactTimestamps.length - 1]) < MIN_SUBMIT_INTERVAL_MS) {
          const waitSec = Math.ceil((MIN_SUBMIT_INTERVAL_MS - (nowMs - contactTimestamps[contactTimestamps.length - 1])) / 1000);
          return `Please wait ${waitSec}s before sending another message.`;
        }

        if (contactTimestamps.length >= MAX_CONTACTS_PER_WINDOW) {
          return 'Rate limit reached (max 3 messages per minute). Please try again shortly or email tharaka.viraj7@gmail.com.';
        }

        return null;
      }

      if (contactForm) {
        const nameInput = document.getElementById('sender-name');
        const emailInput = document.getElementById('sender-email');
        const topicInput = document.getElementById('project-topic');
        const messageInput = document.getElementById('sender-message');
        const honeypotInput = document.getElementById('form-website');

        const nameError = document.getElementById('sender-name-error');
        const emailError = document.getElementById('sender-email-error');
        const messageError = document.getElementById('sender-message-error');

                if (nameInput) {
          nameInput.addEventListener('input', () => {
            if (sanitizePlainText(nameInput.value, 80, false)) setFieldError(nameInput, nameError, '');
          });
        }
        if (emailInput) {
          emailInput.addEventListener('input', () => {
            const v = sanitizePlainText(emailInput.value, 120, false);
            if (v && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) setFieldError(emailInput, emailError, '');
          });
        }
        if (messageInput) {
          messageInput.addEventListener('input', () => {
            if (sanitizePlainText(messageInput.value, 1500, true)) setFieldError(messageInput, messageError, '');
          });
        }

        contactForm.addEventListener('submit', async (e) => {
          e.preventDefault();

          const nowMs = Date.now();
          const limitErr = checkContactRateLimit(nowMs);
          if (limitErr) {
            showFormStatus('error', limitErr);
            return;
          }

          const nameVal = sanitizePlainText(nameInput ? nameInput.value : '', 80, false);
          const emailVal = sanitizePlainText(emailInput ? emailInput.value : '', 120, false);
          const topicVal = sanitizePlainText(topicInput ? topicInput.value : 'General', 80, false);
          const msgVal = sanitizePlainText(messageInput ? messageInput.value : '', 1500, true);

          setFieldError(nameInput, nameError, '');
          setFieldError(emailInput, emailError, '');
          setFieldError(messageInput, messageError, '');

          const missingFields = [];
          if (!nameVal) {
            setFieldError(nameInput, nameError, 'Your name is required.');
            missingFields.push('your name');
          }
          if (!emailVal) {
            setFieldError(emailInput, emailError, 'Email address is required.');
            missingFields.push('your email address');
          }
          if (!msgVal) {
            setFieldError(messageInput, messageError, 'Message is required.');
            missingFields.push('your message');
          }

          if (missingFields.length > 0) {
            showFormStatus('error', `Please enter ${missingFields.join(', ')}.`);
            if (!nameVal && nameInput) nameInput.focus();
            else if (!emailVal && emailInput) emailInput.focus();
            else if (!msgVal && messageInput) messageInput.focus();
            return;
          }

          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(emailVal)) {
            setFieldError(emailInput, emailError, 'Enter a valid email address (e.g. kasun@example.com).');
            showFormStatus('error', 'Please enter a valid email address.');
            if (emailInput) emailInput.focus();
            return;
          }

          contactTimestamps.push(nowMs);
          if (submitContactBtn) submitContactBtn.disabled = true;
          setSafeText(submitBtnText, 'Sending...');
          if (submitBtnSpinner) submitBtnSpinner.classList.remove('hidden');
          if (formStatusBanner) formStatusBanner.classList.add('hidden');

          try {
            const response = await fetch('https://formspree.io/f/xyewayje', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              body: JSON.stringify({
                name: nameVal,
                email: emailVal,
                topic: topicVal,
                message: msgVal,
                _gotcha: honeypotInput ? sanitizePlainText(honeypotInput.value, 200, false) : '',
                _subject: `Portfolio Inquiry (${topicVal}) from ${nameVal}`
              })
            });

            const data = await response.json().catch(() => ({}));

            if (response.ok) {
              contactForm.reset();
              setFieldError(nameInput, nameError, '');
              setFieldError(emailInput, emailError, '');
              setFieldError(messageInput, messageError, '');
              showFormStatus(
                'success',
                `Message delivered (${topicVal}) from ${nameVal}. Thank you for reaching out!`
              );
            } else {
              const errMsg = data && Array.isArray(data.errors) && data.errors.length > 0
                ? data.errors.map((err) => err.message).filter(Boolean).join(', ')
                : `Submission failed (HTTP ${response.status}).`;
              showFormStatus('error', errMsg);
            }
          } catch (networkErr) {
            showFormStatus(
              'error',
              'Network error while sending message. Please check your connection or email tharaka.viraj7@gmail.com.'
            );
          } finally {
            if (submitContactBtn) submitContactBtn.disabled = false;
            setSafeText(submitBtnText, 'Send Message');
            if (submitBtnSpinner) submitBtnSpinner.classList.add('hidden');
          }
        });
      }

      function bindPortraitFallbacks() {
        const pairs = [
          { imgId: 'hero-operator-portrait', fallbackId: 'hero-portrait-fallback' },
          { imgId: 'about-operator-portrait', fallbackId: 'about-portrait-fallback' }
        ];

        pairs.forEach(({ imgId, fallbackId }) => {
          const imgEl = document.getElementById(imgId);
          const fbEl = document.getElementById(fallbackId);
          if (!imgEl || !fbEl) return;

          const showFallback = () => {
            imgEl.classList.add('hidden');
            fbEl.classList.remove('hidden');
            if (fallbackId === 'about-portrait-fallback') fbEl.classList.add('flex');
          };

          imgEl.addEventListener('error', showFallback);
          if (imgEl.complete && imgEl.naturalWidth === 0) showFallback();
        });
      }

      function initApp() {
        if (appInitialized) return;
        appInitialized = true;

        try {
          const yearEl = document.getElementById('footer-year');
          if (yearEl) setSafeText(yearEl, String(new Date().getFullYear()));

          bindPortraitFallbacks();
          initThreeSecurityMesh();
          renderProjects();
          setupScrollReveals();
          bindTiltCards();
          updateScrollProgressAndNav();
          syncThreeLoopState();
          document.body.classList.add('hero-ready');
        } catch (err) {
          console.error('Initialization error:', err);
          document.body.classList.add('hero-ready');
        }
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp, { once: true });
      } else {
        initApp();
      }
    })();
