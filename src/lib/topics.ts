// GitHub topics as browsable pages: /topics/<topic>/.
import { repos, type Repo } from './repos';
import { byRank } from './rank';

export const MIN_INDEXED = 3; // topics with fewer projects stay clickable but out of search

const WORDS: Record<string, string> = {
  ai: 'AI',
  ml: 'ML',
  llm: 'LLM',
  llms: 'LLMs',
  cli: 'CLI',
  api: 'API',
  mlx: 'MLX',
  php: 'PHP',
  seo: 'SEO',
  ast: 'AST',
  sql: 'SQL',
  gpu: 'GPU',
  cpu: 'CPU',
  tts: 'TTS',
  ocr: 'OCR',
  ui: 'UI',
  ux: 'UX',
  css: 'CSS',
  html: 'HTML',
  json: 'JSON',
  mcp: 'MCP',
  wasm: 'WASM',
  simd: 'SIMD',
  ci: 'CI',
  cd: 'CD',
  '3d': '3D',
  '2d': '2D',
  d1: 'D1',
  kv: 'KV',
  r2: 'R2',
  gta: 'GTA',
  npm: 'npm',
  vite: 'Vite',
  wordpress: 'WordPress',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  github: 'GitHub',
  macos: 'macOS',
  ios: 'iOS',
  fivem: 'FiveM',
  comfyui: 'ComfyUI',
  webgpu: 'WebGPU',
  webrtc: 'WebRTC',
  ffmpeg: 'FFmpeg',
  devops: 'DevOps',
  gamedev: 'Game dev',
  oxc: 'Oxc',
  cloudflare: 'Cloudflare',
  workers: 'Workers',
  pages: 'Pages',
  apple: 'Apple',
  astro: 'Astro',
  rust: 'Rust',
  google: 'Google',
  chrome: 'Chrome',
  gutenberg: 'Gutenberg',
  nvidia: 'NVIDIA',
  openai: 'OpenAI',
  ollama: 'Ollama',
  blender: 'Blender',
  wrangler: 'Wrangler',
  zod: 'Zod',
  huggingface: 'Hugging Face',
  pytorch: 'PyTorch',
  onnx: 'ONNX',
  cuda: 'CUDA',
  metal: 'Metal',
  webgl: 'WebGL',
  gltf: 'glTF',
  glb: 'GLB',
  pressable: 'Pressable',
  yoast: 'Yoast',
  lighthouse: 'Lighthouse',
  homebrew: 'Homebrew',
  node: 'Node',
  nodejs: 'Node.js',
  claude: 'Claude',
  gemini2: 'Gemini',
  rag: 'RAG',
  nlp: 'NLP',
  gemini: 'Gemini',
  nano: 'Nano',
  wcag: 'WCAG',
  a11y: 'a11y',
  og: 'OG',
  jsonld: 'JSON-LD',
  crm: 'CRM',
  dsp: 'DSP',
  idm: 'IDM',
  mlt: 'MLT',
  rvo: 'RVO',
  sdf: 'SDF',
  sfxr: 'sfxr',
  stg: 'STG',
  vfx: 'VFX',
  waf: 'WAF',
  wan: 'Wan',
  hud: 'HUD',
  dx: 'DX',
  deepl: 'DeepL',
  phpcs: 'PHPCS',
  box3d: 'Box3D',
  flux1: 'FLUX.1',
  flux: 'FLUX',
  kumo: 'Kumo',
  clio: 'Clio',
};

const WHOLE: Record<string, string> = { '8-bit': '8-bit', 'ci-cd': 'CI/CD', 'text-to-speech': 'Text-to-speech', 'on-device': 'On-device' };

export const topicLabel = (t: string) =>
  WHOLE[t] ??
  t
    .split('-')
    .map((w, i) => WORDS[w] ?? (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');

export const topicUrl = (t: string) => `/topics/${t}/`;

let index: Map<string, Repo[]> | null = null;
export function topics(): Map<string, Repo[]> {
  if (index) return index;
  index = new Map();
  for (const r of repos) for (const t of r.topics) (index.get(t) ?? index.set(t, []).get(t)!).push(r);
  for (const list of index.values()) list.sort(byRank);
  return index;
}

export const topicIndexable = (t: string) => (topics().get(t)?.length ?? 0) >= MIN_INDEXED;

/** Topics that most often appear alongside this one. */
export function relatedTopics(t: string, n = 12): [string, number][] {
  const counts = new Map<string, number>();
  for (const r of topics().get(t) ?? []) for (const o of r.topics) if (o !== t) counts.set(o, (counts.get(o) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || topics().get(b[0])!.length - topics().get(a[0])!.length).slice(0, n);
}
