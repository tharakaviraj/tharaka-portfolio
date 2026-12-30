tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'sans-serif'],
            display: ['Plus Jakarta Sans', 'sans-serif'],
            mono: ['JetBrains Mono', 'monospace'],
          },
          colors: {
            accent: {
              DEFAULT: 'var(--accent-primary, #38bdf8)',
              secondary: 'var(--accent-secondary, #f59e0b)',
            },
          },
        },
      },
    };
