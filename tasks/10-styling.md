# Task 10: UI/UX Styling

## Objective
Create a consistent, clean design system for the app.

## Steps

### 1. Create Global Styles

`src/app.css`:
```css
/* Reset & Base */
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  /* Colors */
  --color-primary: #0066cc;
  --color-primary-dark: #0055aa;
  --color-background: #ffffff;
  --color-surface: #f9f9f9;
  --color-surface-hover: #f0f0f0;
  --color-text: #111111;
  --color-text-secondary: #666666;
  --color-text-muted: #999999;
  --color-border: #e5e5e5;
  --color-error: #dc3545;
  --color-success: #22c55e;
  --color-warning: #eab308;

  /* Score Colors */
  --score-excellent: #22c55e;
  --score-good: #84cc16;
  --score-fair: #eab308;
  --score-poor: #f97316;
  --score-bad: #ef4444;

  /* Spacing */
  --space-xs: 0.25rem;
  --space-sm: 0.5rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2rem;
  --space-2xl: 3rem;

  /* Typography */
  --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  --font-mono: 'SF Mono', SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;

  /* Borders */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
}

html {
  font-family: var(--font-sans);
  color: var(--color-text);
  background: var(--color-background);
  line-height: 1.5;
}

body {
  min-height: 100vh;
}

a {
  color: var(--color-primary);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

/* Typography */
h1, h2, h3 {
  line-height: 1.2;
  font-weight: 600;
}

h1 { font-size: 2rem; }
h2 { font-size: 1.5rem; }
h3 { font-size: 1.25rem; }

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border: none;
  border-radius: var(--radius-sm);
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s, opacity 0.2s;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--color-primary);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--color-primary-dark);
}

.btn-secondary {
  background: var(--color-surface);
  color: var(--color-text);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--color-surface-hover);
}

.btn-danger {
  background: var(--color-error);
  color: white;
}

/* Forms */
.form-group {
  margin-bottom: var(--space-lg);
}

.form-label {
  display: block;
  margin-bottom: var(--space-xs);
  font-weight: 500;
}

.form-input {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.form-input:disabled {
  background: var(--color-surface);
}

.form-hint {
  margin-top: var(--space-xs);
  font-size: 0.875rem;
  color: var(--color-text-muted);
}

.form-error {
  padding: var(--space-sm) var(--space-md);
  background: #fee;
  border: 1px solid #fcc;
  border-radius: var(--radius-sm);
  color: var(--color-error);
  margin-bottom: var(--space-md);
}

/* Cards */
.card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
}

/* Layout */
.container {
  max-width: 800px;
  margin: 0 auto;
  padding: var(--space-md);
}

.container-sm {
  max-width: 400px;
}

/* Utilities */
.text-center { text-align: center; }
.text-muted { color: var(--color-text-muted); }
.text-secondary { color: var(--color-text-secondary); }
.mt-md { margin-top: var(--space-md); }
.mb-md { margin-bottom: var(--space-md); }
.mb-lg { margin-bottom: var(--space-lg); }
```

### 2. Import Global Styles

`src/routes/+layout.svelte`:
```svelte
<script lang="ts">
  import '../app.css';
  import type { LayoutData } from './$types';
  export let data: LayoutData;
</script>

<nav class="navbar">
  <a href="/" class="nav-brand">Sleepover</a>
  <div class="nav-links">
    {#if data.user}
      <a href="/profile">Profile</a>
      <form action="/logout" method="POST" style="display: inline">
        <button type="submit" class="nav-link-btn">Logout</button>
      </form>
    {:else}
      <a href="/login">Login</a>
    {/if}
  </div>
</nav>

<main>
  <slot />
</main>

<style>
  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--space-md) var(--space-lg);
    border-bottom: 1px solid var(--color-border);
  }

  .nav-brand {
    font-size: 1.25rem;
    font-weight: 600;
    color: var(--color-text);
  }

  .nav-brand:hover {
    text-decoration: none;
  }

  .nav-links {
    display: flex;
    gap: var(--space-md);
    align-items: center;
  }

  .nav-link-btn {
    background: none;
    border: none;
    color: var(--color-primary);
    font-size: 1rem;
    cursor: pointer;
  }

  .nav-link-btn:hover {
    text-decoration: underline;
  }

  main {
    padding: var(--space-lg) 0;
  }
</style>
```

### 3. Create Loading Spinner Component

`src/lib/components/Spinner.svelte`:
```svelte
<script lang="ts">
  export let size: 'sm' | 'md' | 'lg' = 'md';
</script>

<div class="spinner {size}" />

<style>
  .spinner {
    border: 2px solid var(--color-border);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  .sm { width: 16px; height: 16px; }
  .md { width: 24px; height: 24px; }
  .lg { width: 40px; height: 40px; }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
```

### 4. Update Components to Use Design System

Update all components to use CSS variables and consistent class names.

### 5. Add Responsive Breakpoints

Add to `src/app.css`:
```css
/* Responsive */
@media (max-width: 640px) {
  h1 { font-size: 1.5rem; }
  h2 { font-size: 1.25rem; }

  .container {
    padding: var(--space-sm);
  }
}
```

## Design Principles

1. **Clean and Minimal**: Focus on data, reduce visual noise
2. **Score-Focused**: Sleep scores are the hero, prominently displayed
3. **Color-Coded Scores**: Consistent color scale for quick comprehension
4. **Mobile-First**: Works well on phones (common use case)
5. **Fast**: No heavy assets, minimal CSS

## Score Color Scale

| Score Range | Color | Meaning |
|-------------|-------|---------|
| 85-100 | Green (#22c55e) | Excellent |
| 70-84 | Yellow-green (#84cc16) | Good |
| 55-69 | Yellow (#eab308) | Fair |
| 40-54 | Orange (#f97316) | Poor |
| 0-39 | Red (#ef4444) | Bad |

## Acceptance Criteria
- [ ] Global CSS variables defined
- [ ] Consistent button styles
- [ ] Consistent form styles
- [ ] Navigation bar on all pages
- [ ] Mobile-responsive layout
- [ ] Score colors consistent across components
- [ ] Loading spinner component

## Files Created/Modified
- `src/app.css`
- `src/routes/+layout.svelte`
- `src/lib/components/Spinner.svelte`
- All existing components (use CSS variables)
