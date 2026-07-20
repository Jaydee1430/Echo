# Design System & UI/UX Guidelines

## Brand Identity
**Brand Name:** Echo
**Style:** Modern, Premium, Minimal, Apple + Linear + Notion inspired.
**Philosophy:** An AI-first web platform that feels highly sophisticated and curated.
**Avoid:** Cartoon illustrations, bright overly saturated gradients, generic "AI website" tropes (e.g., glowing purple brains), and excessive glassmorphism.

## Color Palette (HSL-based)
Instead of generic defaults, Echo utilizes a highly tailored, low-saturation premium palette.
- **Primary (Brand):** `hsl(210, 100%, 50%)` (A crisp, tech-forward blue)
- **Background (Light Mode):** `hsl(0, 0%, 98%)` (Soft off-white)
- **Background (Dark Mode):** `hsl(220, 10%, 10%)` (Deep, elegant charcoal)
- **Surface (Light Mode):** `hsl(0, 0%, 100%)`
- **Surface (Dark Mode):** `hsl(220, 10%, 14%)`
- **Text (Primary):** `hsl(220, 10%, 10%)` / `hsl(0, 0%, 98%)` (Dark mode)
- **Text (Muted):** `hsl(220, 10%, 40%)` / `hsl(220, 10%, 60%)` (Dark mode)
- **Border:** `hsl(220, 10%, 90%)` / `hsl(220, 10%, 20%)` (Dark mode)

## Typography
- **Primary Font:** Inter or Outfit (sans-serif, highly legible).
- **Headings:** Large typography, tight letter spacing (-0.02em), strong contrast.
- **Body:** Spacious line height (1.6), highly readable for learners.

## Spacing & Geometry
- **Grid System:** 8px baseline grid.
- **Border Radii:** Rounded corners universally (12px for smaller components, 16px to 24px for larger cards and modals).
- **Shadows:** Soft, diffused shadows. 
  - Ex: `box-shadow: 0 4px 24px -4px rgba(0,0,0,0.05);`

## Animations & Micro-interactions
- **Engine:** Framer Motion.
- **Transition Timings:** Fast and snappy (e.g., 200ms - 300ms).
- **Physics:** Spring-based animations for modal reveals and hover states (stiffness: 400, damping: 30).
- **Micro-interactions:** Buttons subtly scale down on click (`scale: 0.98`), elements fade and slide up gently on mount.

## Accessibility (a11y) Standards
- Ensure WCAG AA compliance.
- Minimum contrast ratio of 4.5:1 for standard text.
- Full keyboard navigation support and focus states for all interactive elements.
- Semantic HTML (proper `<h1>` to `<h6>` hierarchy).

## Anti-Slop Component Rules
1. **No Default Shadcn:** Override default shadcn colors and border radii to match the Echo design system. Remove heavy borders and rely more on subtle backgrounds and shadows.
2. **Intentional White Space:** Do not cramp elements. Give content room to breathe.
3. **High-Quality Icons:** Exclusively use Lucide icons with consistent stroke widths (e.g., 1.5px or 2px).
4. **Clean AI Outputs:** Do not display raw Markdown from the AI. Render it into beautiful UI components (e.g., a dedicated card for "Vocabulary", an inline highlight for "Grammar Correction").
