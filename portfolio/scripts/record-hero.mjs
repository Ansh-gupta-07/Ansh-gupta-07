import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const portfolioDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(portfolioDir, '..');
const assetsDir = path.join(repoRoot, 'assets');
const tmpDir = path.join(portfolioDir, '.tmp-hero-frames');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);

function findChrome() {
  for (const candidate of CHROME_CANDIDATES) {
    if (candidate && fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Chrome/Chromium binary not found. Set CHROME_PATH environment variable.');
}

function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) return resolve();
      } catch {
        // Server starting
      }
      if (Date.now() - start > timeoutMs) {
        return reject(new Error(`Timed out waiting for ${url}`));
      }
      setTimeout(attempt, 200);
    };
    attempt();
  });
}

async function captureThemeLoop(browser, url, theme, outGifPath) {
  const frameDir = path.join(tmpDir, theme);
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });

  const context = await browser.newContext({
    viewport: { width: 1080, height: 620 },
    deviceScaleFactor: 1,
    colorScheme: theme,
  });

  await context.addInitScript((selectedTheme) => {
    window.localStorage.setItem('theme', selectedTheme);
  }, theme);

  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.custom-cursor-dot { display: none !important; } header { display: none !important; }' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForSelector('canvas', { timeout: 10000 });
  await page.waitForTimeout(950);

  const fps = 12;
  const durationSeconds = 6;
  const totalFrames = fps * durationSeconds;
  const intervalMs = Math.round(1000 / fps);

  for (let i = 0; i < totalFrames; i += 1) {
    const t = (i / totalFrames) * Math.PI * 2;
    const px = 640 + Math.cos(t) * 160;
    const py = 270 + Math.sin(t) * 90;
    await page.mouse.move(px, py);
    await page.screenshot({
      path: path.join(frameDir, `frame_${String(i).padStart(4, '0')}.png`),
      clip: { x: 0, y: 0, width: 1080, height: 520 },
    });
    await page.waitForTimeout(intervalMs);
  }

  await context.close();

  const hasFfmpeg = spawnSync('which', ['ffmpeg']).status === 0;
  if (hasFfmpeg) {
    const palettePath = path.join(frameDir, 'palette.png');
    const inputPattern = path.join(frameDir, 'frame_%04d.png');
    spawnSync(
      'ffmpeg',
      ['-y', '-framerate', String(fps), '-i', inputPattern, '-vf', 'fps=12,scale=760:-1:flags=lanczos,palettegen=max_colors=48', palettePath],
      { stdio: 'inherit' },
    );
    spawnSync(
      'ffmpeg',
      ['-y', '-framerate', String(fps), '-i', inputPattern, '-i', palettePath, '-lavfi', 'fps=12,scale=760:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=none', outGifPath],
      { stdio: 'inherit' },
    );
  } else {
    const pyScript = path.join(__dirname, 'frames_to_gif.py');
    const res = spawnSync('python3', [pyScript, frameDir, outGifPath, String(fps), '760'], {
      stdio: 'inherit',
    });
    if (res.status !== 0) {
      throw new Error('Failed to assemble GIF using frames_to_gif.py');
    }
  }
}

async function main() {
  const chromePath = findChrome();
  fs.mkdirSync(assetsDir, { recursive: true });

  const port = 4173;
  const previewUrl = `http://127.0.0.1:${port}/`;
  const localVite = path.join(portfolioDir, 'node_modules', '.bin', 'vite');
  const viteCmd = fs.existsSync(localVite) ? localVite : 'npx';
  const viteArgs = fs.existsSync(localVite)
    ? ['preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort']
    : ['vite', 'preview', '--port', String(port), '--host', '127.0.0.1', '--strictPort'];
  const server = spawn(viteCmd, viteArgs, {
    cwd: portfolioDir,
    stdio: 'ignore',
  });

  try {
    await waitForServer(previewUrl);
    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true,
      args: ['--enable-webgl', '--ignore-gpu-blocklist'],
    });

    try {
      await captureThemeLoop(browser, previewUrl, 'light', path.join(assetsDir, 'hero-preview-light.gif'));
      await captureThemeLoop(browser, previewUrl, 'dark', path.join(assetsDir, 'hero-preview-dark.gif'));
    } finally {
      await browser.close();
    }
  } finally {
    server.kill('SIGTERM');
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
