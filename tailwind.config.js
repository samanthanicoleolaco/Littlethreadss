/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./resources/**/*.blade.php",
    "./resources/**/*.js",
    "./resources/**/*.tsx",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "oklch(0.82 0.052 235)",
          foreground: "oklch(0.22 0.05 245)",
          soft: "oklch(0.93 0.03 230)",
        },
        secondary: {
          DEFAULT: "oklch(0.95 0.025 230)",
          foreground: "oklch(0.3 0.05 245)",
        },
        muted: {
          DEFAULT: "oklch(0.96 0.012 230)",
          foreground: "oklch(0.5 0.03 240)",
        },
        accent: {
          DEFAULT: "oklch(0.9 0.04 230)",
          foreground: "oklch(0.25 0.05 245)",
        },
        background: "oklch(0.985 0.01 230)",
        foreground: "oklch(0.25 0.04 245)",
        card: "oklch(1 0 0)",
        "card-foreground": "oklch(0.25 0.04 245)",
        popover: "oklch(1 0 0)",
        "popover-foreground": "oklch(0.25 0.04 245)",
        border: "oklch(0.9 0.02 230)",
        input: "oklch(0.94 0.02 230)",
        ring: "oklch(0.75 0.07 235)",
        destructive: "oklch(0.68 0.18 25)",
        "destructive-foreground": "oklch(0.99 0 0)",
        success: "oklch(0.7 0.13 155)",
        "success-foreground": "oklch(0.99 0 0)",
        mint: "oklch(0.9 0.06 160)",
        butter: "oklch(0.94 0.08 95)",
        peach: "oklch(0.88 0.07 50)",
        "peach-foreground": "oklch(0.35 0.1 40)",
        sidebar: {
          DEFAULT: "oklch(0.97 0.018 230)",
          foreground: "oklch(0.28 0.04 245)",
          primary: "oklch(0.82 0.052 235)",
          "primary-foreground": "oklch(0.22 0.05 245)",
          accent: "oklch(0.93 0.03 230)",
          "accent-foreground": "oklch(0.25 0.05 245)",
          border: "oklch(0.9 0.02 230)",
          ring: "oklch(0.75 0.07 235)",
        },
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Nunito", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 12px)",
        "4xl": "calc(var(--radius) + 16px)",
      },
      boxShadow: {
        soft: "0 4px 20px -8px oklch(0.75 0.06 230 / 0.25)",
        card: "0 8px 30px -12px oklch(0.7 0.07 230 / 0.3)",
        lift: "0 18px 45px -18px oklch(0.55 0.1 230 / 0.4)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "fade-in": "fade-in 0.5s ease-out",
        "slide-up": "slide-up 0.5s ease-out",
      },
    },
  },
  plugins: [],
}
