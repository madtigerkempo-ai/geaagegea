@import 'tailwindcss';
@import 'tw-animate-css';
@import 'shadcn/tailwind.css';

@custom-variant dark (&:is(.dark *));

@theme inline {
  --font-serif: var(--font-playfair);
  --font-mono: var(--font-plex-mono);
  --font-sans: var(--font-plex-mono);

  --color-ring: var(--ring);
  --color-input: var(--input);
  --color-border: var(--border);
  --color-destructive: var(--destructive);
  --color-accent-foreground: var(--accent-foreground);
  --color-accent: var(--accent);
  --color-muted-foreground: var(--muted-foreground);
  --color-muted: var(--muted);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-secondary: var(--secondary);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary: var(--primary);
  --color-popover-foreground: var(--popover-foreground);
  --color-popover: var(--popover);
  --color-card-foreground: var(--card-foreground);
  --color-card: var(--card);
  --color-foreground: var(--foreground);
  --color-background: var(--background);

  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
}

:root {
  color-scheme: light;
  /* warm archival paper */
  --background: oklch(0.949 0.016 83);
  --foreground: oklch(0.245 0.022 55);
  --card: oklch(0.974 0.012 88);
  --card-foreground: oklch(0.245 0.022 55);
  --popover: oklch(0.974 0.012 88);
  --popover-foreground: oklch(0.245 0.022 55);
  /* brass / amber */
  --primary: oklch(0.605 0.13 58);
  --primary-foreground: oklch(0.98 0.012 88);
  --secondary: oklch(0.9 0.022 82);
  --secondary-foreground: oklch(0.3 0.02 55);
  --muted: oklch(0.905 0.017 82);
  --muted-foreground: oklch(0.47 0.022 58);
  /* faded elvis red */
  --accent: oklch(0.505 0.17 30);
  --accent-foreground: oklch(0.98 0.012 88);
  --destructive: oklch(0.505 0.17 30);
  --border: oklch(0.815 0.022 75);
  --input: oklch(0.815 0.022 75);
  --ring: oklch(0.605 0.13 58);
  --radius: 0.35rem;
}

.dark {
  color-scheme: dark;
  /* darkroom: near-black warm brown, safelight amber/red glow */
  --background: oklch(0.16 0.018 40);
  --foreground: oklch(0.92 0.014 80);
  --card: oklch(0.205 0.02 42);
  --card-foreground: oklch(0.92 0.014 80);
  --popover: oklch(0.205 0.02 42);
  --popover-foreground: oklch(0.92 0.014 80);
  --primary: oklch(0.74 0.15 58);
  --primary-foreground: oklch(0.16 0.018 40);
  --secondary: oklch(0.27 0.02 46);
  --secondary-foreground: oklch(0.88 0.016 80);
  --muted: oklch(0.245 0.02 45);
  --muted-foreground: oklch(0.64 0.02 68);
  --accent: oklch(0.58 0.19 27);
  --accent-foreground: oklch(0.96 0.01 80);
  --destructive: oklch(0.58 0.19 27);
  --border: oklch(0.33 0.022 48);
  --input: oklch(0.33 0.022 48);
  --ring: oklch(0.74 0.15 58);
}

@layer base {
  * {
    @apply border-border outline-ring/40;
  }
  body {
    @apply bg-background text-foreground;
  }
  html {
    scroll-behavior: smooth;
  }
}

@layer utilities {
  /* faint archival blueprint grid, like the design reference */
  .bg-archive-grid {
    background-image:
      linear-gradient(to right, color-mix(in oklch, var(--border) 55%, transparent) 1px, transparent 1px),
      linear-gradient(to bottom, color-mix(in oklch, var(--border) 55%, transparent) 1px, transparent 1px);
    background-size: 56px 56px;
  }
  .text-outline {
    -webkit-text-stroke: 1px var(--foreground);
    color: transparent;
  }
  .photo-frame {
    background: var(--card);
    box-shadow:
      0 1px 1px oklch(0.2 0.02 55 / 0.08),
      0 10px 30px -12px oklch(0.2 0.02 55 / 0.35);
  }
  .paper-vignette::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(120% 80% at 50% 0%, transparent 60%, oklch(0.2 0.02 55 / 0.1) 100%);
  }
  .grain {
    position: relative;
  }
  .grain::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    mix-blend-mode: multiply;
    opacity: 0.5;
    background-image: radial-gradient(oklch(0.4 0.03 60 / 0.14) 0.5px, transparent 0.6px);
    background-size: 3px 3px;
  }
  .projector-overlay {
    background-image: repeating-linear-gradient(
      to bottom,
      rgba(255, 255, 255, 0.05) 0px,
      rgba(255, 255, 255, 0.05) 1px,
      transparent 1px,
      transparent 3px
    );
    animation: projector-flicker 2.3s steps(1) infinite;
  }
  @keyframes projector-flicker {
    0%, 19%, 21%, 100% { opacity: 0.06; }
    20% { opacity: 0.14; }
    55% { opacity: 0.03; }
    56% { opacity: 0.1; }
  }
  @keyframes flash-in {
    0% { opacity: 0; transform: translateY(24px) scale(0.9) rotate(var(--r, 0deg)); }
    60% { opacity: 1; transform: translateY(-6px) scale(1.04) rotate(var(--r, 0deg)); }
    100% { opacity: 1; transform: translateY(0) scale(1) rotate(var(--r, 0deg)); }
  }
  .animate-flash-in {
    animation: flash-in 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
  }
  @keyframes pulse-ring {
    0%, 100% { box-shadow: 0 0 0 0 oklch(0.605 0.13 58 / 0.5); }
    50% { box-shadow: 0 0 0 8px oklch(0.605 0.13 58 / 0); }
  }
  .animate-pulse-ring { animation: pulse-ring 1.4s ease-out infinite; }

  @keyframes shutter-flash {
    0% { opacity: 0; filter: brightness(2.3) contrast(1.05); }
    45% { opacity: 1; filter: brightness(1.25); }
    100% { opacity: 1; filter: brightness(1); }
  }
  .animate-shutter { animation: shutter-flash 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }

  @keyframes tag-float {
    0%, 100% { transform: translate(0, 0) rotate(var(--tr, 0deg)); }
    50% { transform: translate(var(--tx, 0px), var(--ty, -4px)) rotate(var(--tr, 0deg)); }
  }
  .animate-tag-float { animation: tag-float var(--tdur, 4s) ease-in-out infinite; }

  @keyframes hd-impact {
    0% { filter: brightness(1); }
    30% { filter: brightness(1.15); }
  }

  @keyframes hd-letter-jitter {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    25% { transform: translateY(-2px) rotate(-3deg); }
    50% { transform: translateY(1px) rotate(2deg); }
    75% { transform: translateY(-1px) rotate(-1deg); }
  }

  /* title letters that scatter on hover */
  .hover-letter {
    display: inline-block;
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), color 0.3s ease;
    will-change: transform;
  }
  .hover-letter:hover {
    transform: translate(var(--lx, 0), var(--ly, -0.14em)) rotate(var(--lr, 0deg)) scale(1.12);
    color: var(--primary);
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-tag-float { animation: none; }
    .hover-letter { transition: none; }
    .hover-letter:hover { transform: none; }
    .animate-shutter { animation: none; }
    html { scroll-behavior: auto; }
  }
}
