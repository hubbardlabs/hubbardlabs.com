import { defineConfig } from 'vite-plus';

// Vite+ settings for `vp check` (format, lint, type-check) and the pre-commit
// hook. Astro still owns the build: `vp run build` runs `astro build`.
export default defineConfig({
  staged: {
    '*': 'vp check --fix',
  },
  fmt: {
    // Match the existing code style.
    singleQuote: true,
    printWidth: 140,
    ignorePatterns: ['dist/**', '.astro/**', 'media-src/**', 'public/**', 'src/data/readmes/**', 'src/data/repos.json', '*.md'],
  },
  lint: {
    ignorePatterns: ['dist/**', '.astro/**', 'media-src/**', 'public/**'],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: { 'vite-plus/prefer-vite-plus-imports': 'error' },
    options: { typeAware: true, typeCheck: true },
  },
});
