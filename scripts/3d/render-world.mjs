#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const THREE_BUILD_DIR = path.join(ROOT, 'node_modules/three/build');

const PREVIEW = process.argv.includes('--preview');
const FPS = 24;
const DURATION_S = 10;
const TOTAL_FRAMES = FPS * DURATION_S; // 240 frames (0..239)

function findChromeExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const pwCache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  if (fs.existsSync(pwCache)) {
    const dirs = fs
      .readdirSync(pwCache)
      .filter((d) => d.startsWith('chromium-'))
      .sort()
      .reverse();
    for (const dir of dirs) {
      const base = path.join(pwCache, dir);
      const subdirs = fs.readdirSync(base).filter((s) => s.startsWith('chrome-mac'));
      for (const sub of subdirs) {
        const candidate = path.join(
          base,
          sub,
          'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'
        );
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }

  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (fs.existsSync(macChrome)) return macChrome;

  throw new Error(
    'No local Chromium/Chrome binary found. Set CHROME_PATH or install Playwright Chromium.'
  );
}

function startStaticServer() {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.svg': 'image/svg+xml',
  };

  const server = http.createServer((req, res) => {
    const urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname;
    let filePath = null;

    if (urlPath.startsWith('/vendor/')) {
      const name = path.basename(urlPath);
      filePath = path.join(THREE_BUILD_DIR, name);
    } else if (urlPath === '/couple-cutout.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(buildCoupleCutoutHtml());
      return;
    } else {
      const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
      filePath = path.join(__dirname, safe === '/' ? 'mihrab-scene.html' : safe);
    }

    if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args], {
    stdio: 'inherit',
  });
}

let hasCwebpCache = null;
function hasCwebp() {
  if (hasCwebpCache !== null) return hasCwebpCache;
  try {
    execFileSync('cwebp', ['-version'], { stdio: 'ignore' });
    hasCwebpCache = true;
  } catch {
    hasCwebpCache = false;
  }
  return hasCwebpCache;
}

function encodeWebp(srcPng, dstWebp, { quality = 84, alpha = false } = {}) {
  if (hasCwebp()) {
    const args = ['-quiet', '-q', String(quality)];
    if (alpha) args.push('-alpha_q', '100');
    args.push(srcPng, '-o', dstWebp);
    execFileSync('cwebp', args, { stdio: 'inherit' });
    return;
  }
  const args = ['-y', '-i', srcPng, '-c:v', 'libwebp', '-quality', String(quality)];
  if (alpha) args.push('-pix_fmt', 'yuva420p');
  args.push(dstWebp);
  runFfmpeg(args);
}

function buildCoupleCutoutHtml() {
  // 1080x1620 refined editorial couple silhouette (bottom-aligned, generous top headroom)
  // Modest wedding attire: groom in tailored beskap + peci/kopiah; bride in draped veil/hijab & flowing kebaya gown.
  // Warm deep umber/bronze tones with subtle backlit antique-gold rim light matching the sunlit mihrab arch.
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    width: 1080px;
    height: 1620px;
    background: transparent;
    overflow: hidden;
  }
  svg {
    display: block;
    width: 1080px;
    height: 1620px;
  }
</style>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1620" width="1080" height="1620">
  <defs>
    <!-- Sculptural warm umber/bronze gradients matching Cahaya Mihrab shadow palette -->
    <linearGradient id="groomBody" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#433325" />
      <stop offset="40%" stop-color="#2E231A" />
      <stop offset="100%" stop-color="#1E1711" />
    </linearGradient>

    <linearGradient id="brideBody" x1="0.8" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stop-color="#4B3929" />
      <stop offset="35%" stop-color="#35281D" />
      <stop offset="78%" stop-color="#271D15" />
      <stop offset="100%" stop-color="#1C1510" />
    </linearGradient>

    <!-- Translucent flowing bridal tulle veil catching warm golden mihrab light -->
    <linearGradient id="veilOuter" x1="0.1" y1="0" x2="0.95" y2="0.85">
      <stop offset="0%" stop-color="#D7B26B" stop-opacity="0.34" />
      <stop offset="35%" stop-color="#8C6D44" stop-opacity="0.46" />
      <stop offset="75%" stop-color="#4A3826" stop-opacity="0.32" />
      <stop offset="100%" stop-color="#C8A25B" stop-opacity="0.24" />
    </linearGradient>

    <linearGradient id="veilInner" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F6E0AF" stop-opacity="0.42" />
      <stop offset="55%" stop-color="#6B5134" stop-opacity="0.36" />
      <stop offset="100%" stop-color="#2A1F15" stop-opacity="0.18" />
    </linearGradient>

    <!-- Warm golden mihrab backlight rim highlights -->
    <linearGradient id="goldRimLeft" x1="0" y1="0" x2="1" y2="0.35">
      <stop offset="0%" stop-color="#FBE9BE" stop-opacity="0.96" />
      <stop offset="50%" stop-color="#D6AE64" stop-opacity="0.72" />
      <stop offset="100%" stop-color="#B89352" stop-opacity="0.0" />
    </linearGradient>

    <linearGradient id="goldRimRight" x1="1" y1="0" x2="0" y2="0.35">
      <stop offset="0%" stop-color="#FCEBC3" stop-opacity="0.98" />
      <stop offset="52%" stop-color="#DAB36B" stop-opacity="0.78" />
      <stop offset="100%" stop-color="#B89352" stop-opacity="0.0" />
    </linearGradient>

    <linearGradient id="petalLight" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F9ECCE" />
      <stop offset="60%" stop-color="#D4AE68" />
      <stop offset="100%" stop-color="#8C6B3B" />
    </linearGradient>

    <filter id="softRim" x="-12%" y="-12%" width="124%" height="124%">
      <feGaussianBlur stdDeviation="3.4" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>

  <!-- Soft grounded floor contact shadow -->
  <ellipse cx="536" cy="1615" rx="330" ry="16" fill="#18120C" opacity="0.34" />

  <!-- ═══════════════════════════════════════════════════════ -->
  <!-- GROOM (Left-Center: Tailored Beskap & Peci/Kopiah)      -->
  <!-- Graceful slight turn toward bride, clean tailored lines -->
  <!-- ═══════════════════════════════════════════════════════ -->
  <g id="groom">
    <!-- Backlit golden rim light along left shoulder, arm, and peci crown -->
    <path d="
      M 380 732
      C 380 698, 408 684, 444 684
      C 478 684, 504 696, 505 726
      L 502 752
      C 507 770, 506 792, 498 810
      C 492 823, 488 838, 496 850
      C 528 864, 558 880, 574 912
      L 560 1620
      L 322 1620
      C 314 1475, 314 1345, 320 1236
      C 304 1170, 294 1072, 304 974
      C 310 918, 336 882, 386 860
      C 396 852, 396 832, 390 818
      C 380 800, 377 772, 381 752
      Z"
      fill="none"
      stroke="url(#goldRimLeft)"
      stroke-width="6.5"
      stroke-linejoin="round"
      filter="url(#softRim)"
      opacity="0.86"
    />

    <!-- Groom sculpted silhouette -->
    <path d="
      M 382 732
      C 382 700, 408 686, 444 686
      C 477 686, 502 698, 503 727
      L 500 752
      C 506 768, 506 782, 509 791
      C 511 796, 506 802, 501 805
      C 498 816, 492 824, 487 830
      C 484 838, 487 848, 495 854
      C 526 866, 556 884, 570 914
      C 582 942, 584 1005, 578 1080
      L 562 1620
      L 454 1620
      L 442 1368
      C 436 1364, 430 1364, 425 1368
      L 408 1620
      L 322 1620
      C 316 1480, 317 1350, 324 1236
      C 312 1188, 304 1120, 303 1046
      C 302 992, 308 946, 322 912
      C 334 884, 356 870, 388 858
      C 398 850, 398 832, 391 818
      C 382 800, 379 772, 383 752
      Z"
      fill="url(#groomBody)"
    />

    <!-- Tailored beskap collar, asymmetrical Javanese/Malay front wrap & left sleeve contour -->
    <path d="M 398 858 Q 442 878 486 856" fill="none" stroke="#CFA860" stroke-width="2.4" opacity="0.62" />
    <path d="M 444 875 C 458 920, 466 992, 460 1126 C 456 1152, 444 1168, 422 1172" fill="none" stroke="#B6904E" stroke-width="2" opacity="0.38" />
    <!-- Subtle peci crown rim line -->
    <path d="M 384 745 Q 442 736 500 746" fill="none" stroke="#DFBC7A" stroke-width="2.2" opacity="0.48" />
    <!-- Left shoulder & outer sleeve golden backlight catch -->
    <path d="M 314 958 C 322 908, 348 878, 394 862" fill="none" stroke="#F0D395" stroke-width="3.2" stroke-linecap="round" opacity="0.62" />
    <!-- Subtle inner sleeve crease defining tailored arm -->
    <path d="M 352 982 C 348 1068, 344 1150, 340 1218" fill="none" stroke="#6E5536" stroke-width="2.2" opacity="0.42" />
  </g>

  <!-- ═══════════════════════════════════════════════════════ -->
  <!-- BRIDE (Right-Center: Modest Draped Veil & Kebaya Gown)  -->
  <!-- Graceful slight tilt toward groom, cinched waist, train -->
  <!-- ═══════════════════════════════════════════════════════ -->
  <g id="bride">
    <!-- Outer sweeping translucent bridal veil train catching sunlit mihrab glow -->
    <path d="
      M 656 774
      C 702 810, 742 894, 774 1018
      C 810 1158, 852 1388, 908 1620
      L 764 1620
      C 740 1440, 718 1258, 696 1122
      C 682 1038, 670 952, 650 874
      Z"
      fill="url(#veilOuter)"
    />
    <!-- Second inner sheer veil layer for depth -->
    <path d="
      M 642 782
      C 680 826, 712 912, 740 1034
      C 772 1172, 804 1396, 854 1620
      L 720 1620
      C 704 1445, 686 1264, 670 1130
      C 660 1044, 652 962, 636 882
      Z"
      fill="url(#veilInner)"
    />

    <!-- Backlit golden rim light hugging bride's veiled crown, shoulder & gown sweep -->
    <path d="
      M 616 756
      C 648 754, 678 772, 692 802
      C 708 836, 714 878, 728 920
      C 748 978, 766 1052, 782 1146
      C 806 1278, 844 1450, 886 1620
      L 462 1620
      C 488 1482, 510 1338, 526 1212
      C 530 1174, 522 1130, 522 1084
      C 522 1020, 528 958, 542 918
      C 554 888, 574 874, 588 866
      C 574 850, 566 824, 570 798
      C 574 772, 592 757, 616 756 Z"
      fill="none"
      stroke="url(#goldRimRight)"
      stroke-width="6.5"
      stroke-linejoin="round"
      filter="url(#softRim)"
      opacity="0.90"
    />

    <!-- Bride sculpted silhouette: modest crowned hijab, delicate chin tilt, tailored kebaya bodice & flowing A-line gown -->
    <path d="
      M 616 756
      C 648 755, 676 774, 688 804
      C 700 834, 704 868, 716 902
      C 732 946, 744 996, 742 1056
      C 740 1096, 726 1126, 718 1152
      C 726 1186, 742 1244, 762 1326
      C 786 1424, 816 1528, 846 1620
      L 464 1620
      C 492 1484, 514 1344, 528 1216
      C 532 1178, 528 1144, 522 1112
      C 514 1068, 512 1006, 524 948
      C 534 904, 558 880, 586 868
      C 574 854, 568 834, 569 814
      C 568 806, 565 802, 568 796
      C 572 772, 590 757, 616 756 Z"
      fill="url(#brideBody)"
    />

    <!-- Delicate bridal tiara/siger-inspired gold crown highlight & layered hijab drapery folds -->
    <path d="M 588 776 Q 624 758 662 776" fill="none" stroke="#F8E2AF" stroke-width="3.2" stroke-linecap="round" opacity="0.80" />
    <path d="M 596 768 Q 624 754 654 768" fill="none" stroke="#CFA962" stroke-width="1.6" stroke-linecap="round" opacity="0.65" />
    <path d="M 578 860 C 608 884, 654 880, 690 852" fill="none" stroke="#D2AC64" stroke-width="2.2" opacity="0.50" />
    <path d="M 556 914 C 602 952, 658 946, 706 904" fill="none" stroke="#B89352" stroke-width="2" opacity="0.38" />

    <!-- Subtle kebaya waistline sash & flowing pleated gown highlights -->
    <path d="M 538 1138 Q 626 1160 716 1144" fill="none" stroke="#C59F5A" stroke-width="2" opacity="0.34" />
    <path d="M 604 1164 C 586 1296, 562 1450, 534 1620" fill="none" stroke="#8C6E42" stroke-width="2" opacity="0.30" />
    <path d="M 656 1164 C 680 1300, 714 1458, 752 1620" fill="none" stroke="#C8A25B" stroke-width="2.2" opacity="0.34" />
    <path d="M 700 1126 C 736 1266, 782 1442, 834 1620" fill="none" stroke="#E8C684" stroke-width="2.6" opacity="0.46" />
    <path d="M 684 824 C 734 958, 796 1244, 874 1620" fill="none" stroke="#F5DDAA" stroke-width="2" opacity="0.40" />

    <!-- Organic refined bridal bouquet (layered floral petals + slender botanical ribbons) -->
    <g id="bouquet" transform="translate(556, 1124)">
      <!-- Soft botanical leaves fanning gently -->
      <path d="M -38 -6 C -54 -18, -56 -2, -32 8 Z" fill="#5D4B33" opacity="0.82" />
      <path d="M 36 -8 C 56 -20, 58 -2, 32 8 Z" fill="#6D583B" opacity="0.82" />
      <path d="M -26 14 C -46 28, -36 44, -14 22 Z" fill="#54432C" opacity="0.78" />
      <path d="M 28 12 C 48 26, 42 42, 16 20 Z" fill="#6B5538" opacity="0.78" />

      <!-- Layered golden-ivory jasmine/rose clusters -->
      <ellipse cx="-18" cy="-8" rx="13" ry="10" transform="rotate(-18 -18 -8)" fill="url(#petalLight)" opacity="0.84" />
      <ellipse cx="18" cy="-7" rx="13" ry="10" transform="rotate(16 18 -7)" fill="url(#petalLight)" opacity="0.84" />
      <ellipse cx="0" cy="-16" rx="14" ry="11" fill="url(#petalLight)" opacity="0.92" />
      <ellipse cx="-9" cy="4" rx="12" ry="9" transform="rotate(-10 -9 4)" fill="#EAD2A4" opacity="0.80" />
      <ellipse cx="11" cy="5" rx="12" ry="9" transform="rotate(12 11 5)" fill="#DFBE7F" opacity="0.78" />
      <circle cx="0" cy="-4" r="9" fill="#FBF0D6" opacity="0.90" />

      <!-- Graceful cascading silk ribbon & jasmine strands -->
      <path d="M -14 14 C -24 46, -28 74, -30 104" fill="none" stroke="#C8A25B" stroke-width="2" opacity="0.65" />
      <path d="M 0 16 C -2 52, -4 88, -6 124" fill="none" stroke="#EAD09D" stroke-width="2.2" opacity="0.68" />
      <path d="M 14 14 C 22 46, 26 74, 28 100" fill="none" stroke="#B89352" stroke-width="1.8" opacity="0.60" />
    </g>
  </g>
</svg>
</body>
</html>`;
}

async function waitForReady(page) {
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
}

async function captureFrameSequence(browser, baseUrl, { width, height, frameDir, times }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    console.error('[scene pageerror]', err);
  });

  const url = `${baseUrl}/mihrab-scene.html?layer=full&res=${width}x${height}`;
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await waitForReady(page);

  for (let i = 0; i < times.length; i++) {
    const t = times[i];
    await page.evaluate((sec) => window.__seek(sec), t);
    const outPng = path.join(frameDir, `f${String(i).padStart(4, '0')}.png`);
    await page.screenshot({ path: outPng, type: 'png' });
    if ((i + 1) % 40 === 0 || i === times.length - 1) {
      console.log(`  [${width}x${height}] captured ${i + 1}/${times.length} (t=${t.toFixed(2)}s)`);
    }
  }

  await context.close();
}

async function captureStill(browser, url, { width, height, outPng, omitBackground = false, seekT = null }) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    console.error('[still pageerror]', err);
  });

  await page.goto(url, { waitUntil: 'domcontentloaded' });
  if (seekT !== null) {
    await waitForReady(page);
    await page.evaluate((sec) => window.__seek(sec), seekT);
  }
  await page.screenshot({ path: outPng, type: 'png', omitBackground });
  await context.close();
}

async function main() {
  const chromePath = findChromeExecutable();
  console.log(`Using Chromium: ${chromePath}`);

  const { server, baseUrl } = await startStaticServer();
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'mihrab-render-'));

  let browser;
  try {
    browser = await chromium.launch({
      executablePath: chromePath,
      headless: true,
      args: [
        '--enable-unsafe-swiftshader',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--no-sandbox',
        '--disable-dev-shm-usage',
      ],
    });

    if (PREVIEW) {
      const previewOut = path.join(os.tmpdir(), 'antigravity/mihrab-preview');
      fs.mkdirSync(previewOut, { recursive: true });
      const previewTimes = [0, 5, 10];

      console.log('Rendering preview frames (t = 0, 5, 10)...');
      for (const preset of [
        { name: 'mobile', width: 720, height: 1280 },
        { name: 'desktop', width: 1280, height: 720 },
      ]) {
        const dir = path.join(tmpBase, preset.name);
        fs.mkdirSync(dir, { recursive: true });
        await captureFrameSequence(browser, baseUrl, {
          width: preset.width,
          height: preset.height,
          frameDir: dir,
          times: previewTimes,
        });
        previewTimes.forEach((t, idx) => {
          const src = path.join(dir, `f${String(idx).padStart(4, '0')}.png`);
          const dst = path.join(previewOut, `${preset.name}-t${t}.jpg`);
          runFfmpeg(['-y', '-i', src, '-vf', 'scale=540:-2', '-q:v', '4', dst]);
        });
      }

      // Preview transparent layers composited over warm ivory & dark check + gallery
      const midPng = path.join(tmpBase, 'mid.png');
      const fgPng = path.join(tmpBase, 'fg.png');
      const couplePng = path.join(tmpBase, 'couple.png');

      await captureStill(browser, `${baseUrl}/mihrab-scene.html?layer=mid&res=1080x1620`, {
        width: 1080,
        height: 1620,
        outPng: midPng,
        omitBackground: true,
        seekT: 10,
      });
      await captureStill(browser, `${baseUrl}/mihrab-scene.html?layer=fg&res=1080x1620`, {
        width: 1080,
        height: 1620,
        outPng: fgPng,
        omitBackground: true,
        seekT: 10,
      });
      await captureStill(browser, `${baseUrl}/couple-cutout.html`, {
        width: 1080,
        height: 1620,
        outPng: couplePng,
        omitBackground: true,
      });

      // Composite preview showing bg(t=10) + arch-mid + couple-cutout + fg-mashrabiya together!
      const mobileEndPng = path.join(tmpBase, 'mobile/f0002.png');
      runFfmpeg([
        '-y',
        '-i', mobileEndPng,
        '-i', midPng,
        '-i', couplePng,
        '-i', fgPng,
        '-filter_complex',
        '[0:v]scale=1080:1620:force_original_aspect_ratio=increase,crop=1080:1620[bg];' +
          '[bg][1:v]overlay=0:0[s1];[s1][2:v]overlay=0:0[s2];[s2][3:v]overlay=0:0,scale=540:-2[out]',
        '-map', '[out]',
        '-q:v', '4',
        path.join(previewOut, 'stage-composite.jpg'),
      ]);

      // Also save individual thumbnails of mid, fg, couple over subtle warm cream to check isolation
      for (const [label, src] of [
        ['arch-mid', midPng],
        ['fg-mashrabiya', fgPng],
        ['couple-cutout', couplePng],
      ]) {
        runFfmpeg([
          '-y',
          '-f', 'lavfi', '-i', 'color=c=0xEFE7D8:s=1080x1620:d=1',
          '-i', src,
          '-filter_complex', '[0:v][1:v]overlay=0:0,scale=480:-2[out]',
          '-map', '[out]',
          '-frames:v', '1',
          '-q:v', '4',
          path.join(previewOut, `layer-${label}.jpg`),
        ]);
      }

      // Gallery previews
      for (const idx of [1, 2, 3]) {
        const gPng = path.join(tmpBase, `gallery${idx}.png`);
        await captureStill(browser, `${baseUrl}/mihrab-scene.html?layer=gallery${idx}&res=1200x900`, {
          width: 1200,
          height: 900,
          outPng: gPng,
          seekT: 10,
        });
        runFfmpeg([
          '-y', '-i', gPng, '-vf', 'scale=540:-2', '-q:v', '4',
          path.join(previewOut, `gallery-${idx}.jpg`),
        ]);
      }

      console.log(`Preview thumbnails written to ${previewOut}`);
      return;
    }

    // Full production render
    const worldDir = path.join(ROOT, 'public/world');
    const stageDir = path.join(ROOT, 'public/stage');
    const galleryDir = path.join(ROOT, 'public/gallery');
    fs.mkdirSync(worldDir, { recursive: true });
    fs.mkdirSync(stageDir, { recursive: true });
    fs.mkdirSync(galleryDir, { recursive: true });

    const times = Array.from({ length: TOTAL_FRAMES }, (_, i) => (i / (TOTAL_FRAMES - 1)) * DURATION_S);

    // 1. Mobile walkthrough (720x1280, 240 frames)
    console.log('Rendering mobile walkthrough (720x1280, 240 frames)...');
    const mobileFrames = path.join(tmpBase, 'mobile');
    fs.mkdirSync(mobileFrames, { recursive: true });
    await captureFrameSequence(browser, baseUrl, {
      width: 720,
      height: 1280,
      frameDir: mobileFrames,
      times,
    });

    console.log('Encoding public/world/mihrab-mobile.mp4 & posters...');
    runFfmpeg([
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(mobileFrames, 'f%04d.png'),
      '-an',
      '-vf', 'unsharp=5:5:0.6:5:5:0.0',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', '22',
      '-maxrate', '2800k',
      '-bufsize', '5600k',
      '-pix_fmt', 'yuv420p',
      '-g', '4',
      '-keyint_min', '4',
      '-sc_threshold', '0',
      '-movflags', '+faststart',
      path.join(worldDir, 'mihrab-mobile.mp4'),
    ]);
    encodeWebp(
      path.join(mobileFrames, 'f0000.png'),
      path.join(worldDir, 'mihrab-mobile-start.webp'),
      { quality: 84 }
    );
    encodeWebp(
      path.join(mobileFrames, 'f0239.png'),
      path.join(worldDir, 'mihrab-mobile-end.webp'),
      { quality: 84 }
    );

    // 2. Desktop walkthrough (1280x720, 240 frames)
    console.log('Rendering desktop walkthrough (1280x720, 240 frames)...');
    const desktopFrames = path.join(tmpBase, 'desktop');
    fs.mkdirSync(desktopFrames, { recursive: true });
    await captureFrameSequence(browser, baseUrl, {
      width: 1280,
      height: 720,
      frameDir: desktopFrames,
      times,
    });

    console.log('Encoding public/world/mihrab-desktop.mp4 & posters...');
    runFfmpeg([
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(desktopFrames, 'f%04d.png'),
      '-an',
      '-vf', 'unsharp=5:5:0.6:5:5:0.0',
      '-c:v', 'libx264',
      '-preset', 'slow',
      '-crf', '20',
      '-maxrate', '4200k',
      '-bufsize', '8400k',
      '-pix_fmt', 'yuv420p',
      '-g', '8',
      '-keyint_min', '8',
      '-sc_threshold', '0',
      '-movflags', '+faststart',
      path.join(worldDir, 'mihrab-desktop.mp4'),
    ]);
    encodeWebp(
      path.join(desktopFrames, 'f0000.png'),
      path.join(worldDir, 'mihrab-desktop-start.webp'),
      { quality: 84 }
    );
    encodeWebp(
      path.join(desktopFrames, 'f0239.png'),
      path.join(worldDir, 'mihrab-desktop-end.webp'),
      { quality: 84 }
    );

    // 3. Transparent RGBA stage layers (1080x1620)
    console.log('Rendering transparent RGBA stage layers (1080x1620)...');
    const midPng = path.join(tmpBase, 'arch-mid.png');
    const fgPng = path.join(tmpBase, 'fg-mashrabiya.png');
    const couplePng = path.join(tmpBase, 'couple-cutout.png');

    await captureStill(browser, `${baseUrl}/mihrab-scene.html?layer=mid&res=1080x1620`, {
      width: 1080,
      height: 1620,
      outPng: midPng,
      omitBackground: true,
      seekT: 10,
    });
    await captureStill(browser, `${baseUrl}/mihrab-scene.html?layer=fg&res=1080x1620`, {
      width: 1080,
      height: 1620,
      outPng: fgPng,
      omitBackground: true,
      seekT: 10,
    });
    await captureStill(browser, `${baseUrl}/couple-cutout.html`, {
      width: 1080,
      height: 1620,
      outPng: couplePng,
      omitBackground: true,
    });

    for (const [src, dst] of [
      [midPng, path.join(stageDir, 'arch-mid.webp')],
      [fgPng, path.join(stageDir, 'fg-mashrabiya.webp')],
      [couplePng, path.join(stageDir, 'couple-cutout.webp')],
    ]) {
      encodeWebp(src, dst, { quality: 88, alpha: true });
    }

    // 4. Architectural gallery stills (1200x900)
    console.log('Rendering architectural gallery stills (1200x900)...');
    for (const idx of [1, 2, 3]) {
      const gPng = path.join(tmpBase, `gallery-${idx}.png`);
      await captureStill(browser, `${baseUrl}/mihrab-scene.html?layer=gallery${idx}&res=1200x900`, {
        width: 1200,
        height: 900,
        outPng: gPng,
        seekT: 10,
      });
      encodeWebp(gPng, path.join(galleryDir, `${idx}.webp`), { quality: 85 });
    }

    console.log('All Cahaya Mihrab 3D assets rendered cleanly.');
  } finally {
    if (browser) await browser.close();
    server.close();
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
