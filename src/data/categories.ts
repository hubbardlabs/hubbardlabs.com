// Lab benches: how repos are grouped on the home page.
// To move a repo, move its name between lists. Any public repo not listed here
// lands on the "Fresh off the bench" shelf automatically.

export interface Category {
  id: string;
  title: string;
  blurb: string;
  repos: string[];
}

export const categories: Category[] = [
  {
    id: 'on-device-ai',
    title: 'On-device AI',
    blurb: 'Models that run on the machine in front of you: Apple Silicon, MLX and the Neural Engine.',
    repos: [
      'apfel-rs', 'translate-rs', 'nanoswarm-rs', 'zev-rs', 'zevos', 'mlx-gen-rs', 'mlx-embeddings-rs',
      'mlx-audio-rs', 'mlx-video-rs', 'mflux-rs', 'comfyui-ltxvideo-mlx-rs', 'mlx-d1-gestures-rs',
      'open-generative-ai-rs', 'timesfm-rs',
    ],
  },
  {
    id: 'llm-systems',
    title: 'LLM systems & research ports',
    blurb: 'Papers and research code rebuilt in Rust: quantization, kernels, agents and data pipelines.',
    repos: [
      'lmql-rs', 'skypilot-rs', 'thunderkittens-rs', 'quip-sharp-rs', 'qtip-rs', 'qserve-rs', 'minions-rs',
      'docetl-rs', 'matchgpt-rs', 'llmcer-rs', 'genie-worksheets-rs', 'storm-rs', 'littlebit-rs', 'tufazip-rs',
      'gs-quant-skills-rs', 'paperclip-rs', 'agentarena-rs',
    ],
  },
  {
    id: 'media',
    title: 'Video, audio & generative media',
    blurb: 'Editors, encoders, lip-sync, dubbing and generation pipelines, mostly as pure-Rust ports.',
    repos: [
      'musetalk-rs', 'auge-rs', 'openmontage-rs', 'voicestudio-rs', 'upscayl-rs', 'auto-editor-rs', 'neteq-rs',
      'yt-dlp-rs', 'wav2lip-rs', 'void-model-rs', 'video-retalking-rs', 'toontalker-rs', 'sadtalker-rs',
      'opensource-clipping-rs', 'open-higgsfield-ai-rs', 'olive-rs', 'mlt-rs', 'lossless-cut-rs',
      'longcat-video-rs', 'latentsync-rs', 'kubeezcut-rs', 'handbrake-rs', 'ffmpeg-skill-rs', 'freevideo-rs',
      'sfxr-rs',
    ],
  },
  {
    id: 'graphics',
    title: '3D, rendering & simulation',
    blurb: 'Renderers, shading, meshes, physics and city-scale traffic, in pure Rust.',
    repos: [
      'rhayes-rs', 'shading-library-rs', 'blender-rs', 'watertight-meshes-rs', 'lux-rs', 'lyra-rs',
      'hunyuan3d-rs', 'generate-glb-rs', 'clearwater-rs', 'sdf-math-rs', 'partikel', 'bullet3-rs', 'box3d-rs',
      'uxsim-rs', 'sumo-rs',
    ],
  },
  {
    id: 'games',
    title: 'Game systems',
    blurb: 'Small, sharp gameplay systems: vehicles, cameras, netcode, crowds and AI.',
    repos: [
      'vhud-rs', 'tlab-vehicle-physics-rs', 'tactical-ai-rs', 'simplecar2-rs', 'radial-menu-rs',
      'poormans-camera-rs', 'openrw-rs', 'minimal-hud-rs', 'gambetta-netcode-rs', 'detour-crowd-rs',
      'dialogger-rs', 'defy-rs', 'active-ragdoll-rs', 'aesir-utils-rs',
    ],
  },
  {
    id: 'edge',
    title: 'Edge & Cloudflare',
    blurb: 'Linting, security, performance budgets and tooling for Workers and the edge.',
    repos: [
      'flarelint', 'flareperf', 'flareguard', 'flareops', 'clippy-cf-reporter', 'vite-plus-commitlint',
      'vite-plus-kumo-ui', 'vite-plus-wrangler', 'kumo-drift-checks', 'plugin-updater-cf-worker',
      'astro-compress-rs',
    ],
  },
  {
    id: 'astro',
    title: 'Astro & Chrome built-in AI',
    blurb: 'Dev Toolbar apps and integrations that put Gemini Nano to work while you build.',
    repos: [
      'astro-client-directive-ai', 'astro-rehype-nano-code', 'astro-prefetch-ai-brief', 'astro-dev-audit-nano',
      'astro-dev-copy-optimizer', 'astro-og-smart-crop', 'astro-schema-ld-verifier', 'astro-dev-i18n-coverage',
      'astro-dev-content-linter', 'astro-dev-schema-scaffolder', 'astro-dev-mock-generator',
      'astro-dev-broken-anchor-healer', 'astro-dev-island-hydration-advisor',
    ],
  },
  {
    id: 'legal',
    title: 'Open legal data',
    blurb: 'Self-hosted legal lookup engines, each served from one memory-mapped .pack file.',
    repos: ['opencite', 'openstatute', 'openvenue', 'openbar', 'opencrash'],
  },
  {
    id: 'wordpress',
    title: 'WordPress',
    blurb: 'API clients, Cloudflare backends, blocks and CI gates for WordPress.',
    repos: [
      'wp-cloudflare-d1', 'wp-cloudflare-kv', 'wp-blockmarkup-mcp', 'wp-pressable-api', 'wp-clio-api',
      'wp-lawmatics-api', 'wp-givebutter-api', 'wp-theme-check-cli', 'pressable-cli', 'yoast-seo-audit',
      'wp-plugin-uninstalls', 'wp-cleanup-scripts', 'sensitive-image-block', 'post-navigation-block',
      'animated-gradient-cover-block',
    ],
  },
  {
    id: 'tools',
    title: 'Developer tools',
    blurb: 'CLIs, agent skills and the plumbing that ships everything else.',
    repos: ['humancut', 'skills', 'homebrew-tap', 'desktop-rs', 'unlighthouse-rs', 'sitemap-scan', 'searchphone'],
  },
];

export const BENCH: Category = {
  id: 'bench',
  title: 'Fresh off the bench',
  blurb: 'Just pushed. Notes and descriptions are still being written.',
  repos: [],
};

// Repos that have a full write-up page (src/pages/projects/<name>.astro).
export const featured = ['apfel-rs'];

// Release stage shown on project pages. Anything not listed is "In the lab".
export const stages: Record<string, string> = {
  'apfel-rs': 'Beta · v0.1.2',
};
