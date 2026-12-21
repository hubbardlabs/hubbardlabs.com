// Re-render the rastercut motion pieces into public/media.
// Usage: RASTERCUT=../rastercut/target/release/rastercut npm run media
// Pieces live in media-src/pieces/<name>.html; names starting "apfel-" go to public/media/apfel-rs/.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';

const rc = process.env.RASTERCUT || 'rastercut';
const posterAt = { 'apfel-hero': 10.6, 'apfel-arch': 8.2, 'apfel-bench': 3.8 };

execFileSync('python3', ['media-src/build.py'], { stdio: 'inherit' });
for (const f of readdirSync('media-src/pieces').filter((f) => f.endsWith('.html'))) {
  const name = f.replace(/\.html$/, '');
  const project = name.startsWith('apfel-') ? 'apfel-rs' : name.split('-')[0];
  const dir = `public/media/${project}`;
  mkdirSync(dir, { recursive: true });
  console.log(`\n▶ ${name}`);
  execFileSync(rc, ['check', `media-src/build/${name}`], { stdio: 'inherit' });
  execFileSync(rc, ['render', `media-src/build/${name}`, '-o', `${dir}/${name}.mp4`], { stdio: 'inherit' });
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-ss',
      String(posterAt[name] ?? 1),
      '-i',
      `${dir}/${name}.mp4`,
      '-frames:v',
      '1',
      '-q:v',
      '4',
      `${dir}/${name}.jpg`,
    ],
    { stdio: 'inherit' },
  );
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/${name}.jpg`, '-c:v', 'libwebp', '-quality', '80', `${dir}/${name}.webp`], {
    stdio: 'inherit',
  });
}
