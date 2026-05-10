# Repository Guidelines

## Project Structure & Module Organization

This repository contains a standalone static login page.

- `index.html` defines the page structure, authentication form modes, and script/style includes.
- `styles.css` contains all visual design, responsive behavior, animations, and form states.
- `script.js` handles the particle canvas, mode switching, password visibility, validation, loading states, and simulated responses.

There is currently no build system, package manager metadata, test directory, or separate assets folder. If assets are added later, place them under `assets/` and reference them with relative paths.

## Build, Test, and Development Commands

- `node --check script.js` checks JavaScript syntax without running the browser UI.
- Open `index.html` directly in a browser to run the page locally.
- Optional local server: `python -m http.server 8000`, then visit `http://localhost:8000/`.

No install or build command is required because the project uses plain HTML, CSS, and JavaScript.

## Coding Style & Naming Conventions

Use 2-space indentation in HTML, CSS, and JavaScript. Keep code dependency-free unless a new tool is clearly justified.

Naming conventions:

- CSS classes use kebab-case, such as `.login-card`, `.form-alert`, and `.password-toggle`.
- JavaScript variables and functions use camelCase, such as `setMode`, `validateForm`, and `showAlert`.
- DOM IDs should be descriptive and stable, such as `auth-form` and `particle-canvas`.

Preserve the existing dark technology style: glass panels, neon cyan/green accents, compact 8px radii, and responsive layouts.

## Testing Guidelines

There is no automated test framework yet. Before submitting changes:

- Run `node --check script.js`.
- Manually test login, register, forgot-password mode switching, validation errors, password show/hide, loading state, and success/error messages.
- Check at least one mobile-width viewport to ensure fields and buttons do not overlap.

If tests are introduced, place them in `tests/` and document the runner here.

## Commit & Pull Request Guidelines

Git history is not available in this environment. Use concise Conventional Commit-style messages, for example:

- `feat: add registration form mode`
- `fix: correct password validation state`
- `docs: add contributor guide`

Pull requests should include a short summary, manual test notes, and screenshots or screen recordings for visual changes. Link related issues when applicable and call out any behavior changes in form validation or UI state handling.

## Agent-Specific Instructions

Keep edits scoped to the static page unless asked otherwise. Do not introduce frameworks, bundlers, or external services without a clear repository need.
