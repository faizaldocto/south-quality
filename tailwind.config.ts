import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Brand Palette — South Quality Cane Furniture
        ivory: {
          DEFAULT: "#F8F3EB",
          50: "#FDFAF5",
          100: "#F8F3EB",
          200: "#EFE3D3",
          300: "#E5D9C9",
        },
        forest: {
          DEFAULT: "#203B29",
          50: "#EBF0EC",
          100: "#C2D3C7",
          200: "#7DA98A",
          300: "#4B7A5C",
          400: "#2D5239",
          500: "#203B29",
          600: "#1A3022",
          700: "#13241A",
        },
        cane: {
          DEFAULT: "#B88753",
          50: "#F7EFE3",
          100: "#ECCFA4",
          200: "#D9B78D",
          300: "#C89C6A",
          400: "#B88753",
          500: "#9A6E3E",
          600: "#7A5530",
        },
        muted: {
          DEFAULT: "#77736B",
          foreground: "#A09A91",
        },
        // shadcn/ui compatible tokens
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          "1": "hsl(var(--chart-1))",
          "2": "hsl(var(--chart-2))",
          "3": "hsl(var(--chart-3))",
          "4": "hsl(var(--chart-4))",
          "5": "hsl(var(--chart-5))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "hero": ["clamp(3.5rem, 8vw, 7rem)", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        "hero-sub": ["clamp(1.1rem, 2vw, 1.35rem)", { lineHeight: "1.6", letterSpacing: "0" }],
        "section": ["clamp(2rem, 4vw, 3.25rem)", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
        "product": ["clamp(1.25rem, 2.5vw, 1.75rem)", { lineHeight: "1.3" }],
      },
      spacing: {
        "section": "5rem",
        "section-sm": "3rem",
        "container": "1.5rem",
      },
      maxWidth: {
        "site": "1440px",
        "content": "1200px",
        "narrow": "800px",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "card": "0.75rem",
        "product": "0.5rem",
      },
      boxShadow: {
        "card": "0 2px 12px rgba(32, 59, 41, 0.08)",
        "card-hover": "0 8px 32px rgba(32, 59, 41, 0.14)",
        "product": "0 4px 20px rgba(32, 59, 41, 0.1)",
        "nav": "0 1px 0 rgba(32, 59, 41, 0.08)",
        "elevated": "0 16px 48px rgba(32, 59, 41, 0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-10px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      backgroundImage: {
        "hero-pattern": "radial-gradient(ellipse at top, #EFE3D3 0%, #F8F3EB 60%)",
        "section-pattern": "radial-gradient(ellipse at bottom right, #EFE3D3 0%, #F8F3EB 70%)",
        "cane-texture": "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(184,135,83,0.03) 2px, rgba(184,135,83,0.03) 4px)",
      },
      transitionTimingFunction: {
        "smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
        "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
