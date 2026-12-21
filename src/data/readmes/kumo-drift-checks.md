# kumo-drift-check

Automated CLI tool, ESLint plugin, and AST linter for enforcing **Kumo UI** design system compliance, prop validation, dark mode compatibility, Storybook audits, and preventing design drift in React/TypeScript codebases.

## Features

- 🚫 **Raw HTML Form Controls**: Detects unwrapped native `<button>`, `<input>`, `<select>`, `<textarea>` elements.
- 🎨 **Hardcoded Colors**: Flags inline hex codes (e.g., `#ff6b6b`, `#333`).
- 🏷️ **Legacy CSS Classes**: Catches legacy `cf-*` class patterns.
- 💅 **Unsafe Tailwind Utilities**: Identifies arbitrary or hardcoded Tailwind color utility classes (`bg-red-500`, `text-[#...]`).
- 🌙 **Dark Mode Compatibility**: Flags hardcoded non-themeable colors (`bg-white`, `text-black`) that break when toggling dark mode.
- 📐 **Component Prop Validation**: Validates variant/size props passed to Kumo components (`Button`, `Badge`, `Text`) against the official Kumo UI component specification.
- 📖 **Storybook Audit**: Audits component story files (`*.stories.tsx`) for Kumo component compliance.
- 🪄 **Automated Auto-Fix (`--fix`)**: Automatically refactors raw controls to Kumo components, replaces legacy `cf-*` classes, and injects required imports.
- 🧩 **ESLint Plugin**: Includes `eslint-plugin-kumo-drift` for real-time IDE linting.
- 🤖 **PR Comment Bot & GitHub Actions**: Generate inline PR annotations (`--github-actions`) and automated sticky Markdown summary PR comments.
- ⚡ **Git Staged Mode**: Scan only staged files with `--staged` for fast pre-commit hooks.
- 📊 **Kumo Adoption Score (%)**: Calculates design system adoption percentage across all JSX elements.

## Usage

### Run via CLI

```bash
# Standard check
npx kumo-drift-check

# Auto-fix raw controls & legacy classes
npx kumo-drift-check --fix

# Print detailed line-by-line violation snippets & fix suggestions
npx kumo-drift-check --verbose

# Update the baseline JSON
npx kumo-drift-check --update

# Scan only Git staged files (pre-commit)
npx kumo-drift-check --staged

# Generate GitHub Actions inline annotations
npx kumo-drift-check --github-actions

# Generate Markdown audit report for PRs
npx kumo-drift-check --format markdown --output kumo-audit.md
```

### Pre-Commit Git Hook Integration (`lint-staged` / `husky`)

In your `package.json`:

```json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "kumo-drift-check --staged"
    ]
  }
}
```

### GitHub Action PR Comment Bot

Copy [templates/pr-comment-bot.yml](file:///Users/bhubbard/PROJECTS/kumo-drift-check/templates/pr-comment-bot.yml) to `.github/workflows/kumo-pr-comment.yml` to automatically post or update a design system audit summary comment on every open Pull Request!

### ESLint Integration (`eslint.config.js` / `.eslintrc.js`)

You can use the built-in ESLint rules directly:

```js
import { eslintPlugin } from "kumo-drift-check";

export default [
  {
    plugins: {
      "kumo-drift": eslintPlugin,
    },
    rules: {
      "kumo-drift/no-drift": "error",
    },
  },
];
```

### Project Configuration (`kumo-drift.config.json`)

Create `kumo-drift.config.json` in your repository root:

```json
{
  "src": "src",
  "baseline": "scripts/kumo-drift-baseline.json",
  "ignorePatterns": ["vendor", "build"]
}
```
