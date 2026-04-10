#!/usr/bin/env node
/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║          Musical Vibe  —  Video Generator  (4K Edition)         ║
 * ║──────────────────────────────────────────────────────────────── ║
 * ║  Converts the 11 SVG screenshots into 4K demo videos:           ║
 * ║    • video/mp4/Musical-Vibe-Demo.mp4   (3840×2160, H.264)       ║
 * ║    • video/mov/Musical-Vibe-Demo.mov   (3840×2160, QuickTime)   ║
 * ║                                                                  ║
 * ║  Prerequisites (one-time):                                       ║
 * ║    cd docs && npm install                                        ║
 * ║                                                                  ║
 * ║  Run:                                                            ║
 * ║    node docs/generate-videos.js                                 ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

'use strict';

const path   = require('path');
const fs     = require('fs');
const os     = require('os');
const { execSync, spawnSync } = require('child_process');

// ─── Dependency check ───────────────────────────────────────────────
let sharp, ffmpeg, ffmpegPath;
try {
  sharp      = require('sharp');
  ffmpeg     = require('fluent-ffmpeg');
  ffmpegPath = require('ffmpeg-static');
  ffmpeg.setFfmpegPath(ffmpegPath);
} catch (e) {
  console.error('\n❌  Missing dependencies.\n');
  console.error('    Run this first:\n');
  console.error('      cd docs && npm install\n');
  process.exit(1);
}

// ─── Scene manifest ────────────────────────────────────────────────
const SCENES = [
  { svg: '01-landing-page.svg',      title: '1. Landing Page',          duration: 7 },
  { svg: '02-authentication.svg',    title: '2. Authentication',         duration: 6 },
  { svg: '03-dashboard.svg',         title: '3. Dashboard',             duration: 6 },
  { svg: '04-studio-record.svg',     title: '4. Studio — Record Audio', duration: 7 },
  { svg: '05-studio-style.svg',      title: '5. Studio — Style Select', duration: 6 },
  { svg: '06-studio-generating.svg', title: '6. AI Generation',         duration: 8 },
  { svg: '07-studio-preview.svg',    title: '7. Track Preview',         duration: 6 },
  { svg: '08-library.svg',           title: '8. Library',               duration: 6 },
  { svg: '09-distribution.svg',      title: '9. Distribution',          duration: 7 },
  { svg: '10-plans-pricing.svg',     title: '10. Plans & Pricing',      duration: 6 },
  { svg: '11-mobile-app.svg',        title: '11. Mobile App',           duration: 6 },
];

const TOTAL_SECS = SCENES.reduce((s, sc) => s + sc.duration, 0);

// ─── Resolution — 4K UHD ─────────────────────────────────────────
const W   = 3840;
const H   = 2160;
const FPS = 60;   // 60fps for silky smooth 4K playback

// ─── Paths ──────────────────────────────────────────────────────────
const ROOT     = path.resolve(__dirname, '..');
const SS_DIR   = path.join(ROOT, 'Screenshot');
const OUT_MP4  = path.join(__dirname, 'video', 'mp4');
const OUT_MOV  = path.join(__dirname, 'video', 'mov');
const TMP_DIR  = path.join(os.tmpdir(), 'mv-video-4k-' + Date.now());

// ─── Helpers ────────────────────────────────────────────────────────
function log(msg)  { console.log('  ' + msg); }
function step(msg) { console.log('\n▸ ' + msg); }
function ok(msg)   { console.log('  ✔  ' + msg); }
function err(msg)  { console.error('  ✗  ' + msg); }

function fmtSeconds(s) {
  const m = Math.floor(s / 60);
  return m + ':' + String(s % 60).padStart(2, '0');
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// ─── Step 1: SVG → PNG at 4K ──────────────────────────────────────
async function renderFrames() {
  step(`Rendering ${SCENES.length} SVG frames to PNG at 4K (${W}×${H}) …`);
  ensureDir(TMP_DIR);

  const pngPaths = [];

  for (const [i, sc] of SCENES.entries()) {
    const svgPath = path.join(SS_DIR, sc.svg);
    const pngPath = path.join(TMP_DIR, `frame${String(i).padStart(2,'0')}.png`);

    if (!fs.existsSync(svgPath)) {
      err(`SVG not found: ${sc.svg}`);
      process.exit(1);
    }

    await sharp(svgPath)
      .resize(W, H, {
        fit: 'contain',
        background: { r: 5, g: 5, b: 8, alpha: 1 },
        kernel: sharp.kernel.lanczos3,   // high-quality upscale
      })
      .png({ compressionLevel: 1 })      // fast write; ffmpeg re-encodes anyway
      .toFile(pngPath);

    ok(`Frame ${i + 1}/${SCENES.length}: ${sc.svg}`);
    pngPaths.push(pngPath);
  }

  return pngPaths;
}

// ─── Step 2: Build ffmpeg xfade filter ──────────────────────────────
function buildXfadeFilter(scenes) {
  const FADE = 0.8;   // slightly longer fade looks great at 4K
  let parts  = [];

  // Scale each input to exact 4K
  scenes.forEach((_, i) => {
    parts.push(
      `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,` +
      `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=050508,` +
      `setsar=1,fps=${FPS}[v${i}]`
    );
  });

  // xfade chain
  let runningOffset = 0;
  let lastLabel = 'v0';

  for (let i = 0; i < scenes.length - 1; i++) {
    runningOffset += scenes[i].duration - FADE;
    const nextLabel = `x${i}`;
    parts.push(
      `[${lastLabel}][v${i + 1}]xfade=transition=fade:duration=${FADE}:offset=${runningOffset.toFixed(2)}[${nextLabel}]`
    );
    lastLabel = nextLabel;
  }

  return { filter: parts.join('; '), finalLabel: lastLabel };
}

// ─── Step 3: Encode 4K video ────────────────────────────────────────
function encodeVideo(pngPaths, scenes, outPath, format) {
  return new Promise((resolve, reject) => {
    const { filter, finalLabel } = buildXfadeFilter(scenes);

    let cmd = ffmpeg();

    // Add all PNG inputs with durations
    scenes.forEach((sc, i) => {
      cmd.addInput(pngPaths[i])
         .inputOptions(['-loop 1', `-t ${sc.duration + 0.8}`]);
    });

    //
    // 4K H.264 quality settings
    //   -crf 12      → visually lossless (range 0–51, lower = better)
    //   -preset slow  → more compression passes = smaller file, better detail
    //   -profile:v high → H.264 High profile supports 4K
    //   -level 5.1    → H.264 level for 4K 60fps
    //   -b:v 40M      → target 40 Mbps peak bitrate (broadcast 4K standard)
    //   -bufsize 80M  → VBV buffer = 2× bitrate
    //   -maxrate 50M  → hard cap
    //
    const codecOpts = [
      '-c:v libx264',
      '-crf 12',
      '-preset slow',
      '-profile:v high',
      '-level 5.1',
      '-b:v 40M',
      '-maxrate 50M',
      '-bufsize 80M',
      '-pix_fmt yuv420p',
      `-r ${FPS}`,
      '-movflags +faststart',
    ];

    cmd
      .complexFilter(filter)
      .outputOptions([`-map [${finalLabel}]`, ...codecOpts])
      .output(outPath)
      .on('start', () => {
        process.stdout.write(`    Encoding ${format.toUpperCase()} 4K… 0%`);
      })
      .on('progress', (p) => {
        const pct = Math.min(Math.round(p.percent || 0), 100);
        process.stdout.write(`\r    Encoding ${format.toUpperCase()} 4K… ${pct}%`);
      })
      .on('end', () => {
        process.stdout.write('\r    Encoding ' + format.toUpperCase() + ' 4K… 100%\n');
        const size = (fs.statSync(outPath).size / 1024 / 1024).toFixed(1);
        ok(`${path.basename(outPath)}  (${size} MB)`);
        resolve();
      })
      .on('error', (e, stdout, stderr) => {
        console.error('\n');
        err('ffmpeg error: ' + e.message);
        if (stderr) console.error(stderr.slice(-1200));
        reject(e);
      })
      .run();
  });
}

// ─── Step 4: Fallback — slideshow (no xfade) ────────────────────────
function encodeSlideshow(pngPaths, scenes, outPath) {
  return new Promise((resolve, reject) => {
    const concatPath = path.join(TMP_DIR, 'concat.txt');
    const lines = scenes.map((sc, i) =>
      `file '${pngPaths[i].replace(/\\/g, '/')}'\nduration ${sc.duration}`
    );
    lines.push(`file '${pngPaths[pngPaths.length - 1].replace(/\\/g, '/')}'`);
    fs.writeFileSync(concatPath, lines.join('\n'));

    const ext = path.extname(outPath).slice(1).toUpperCase();
    process.stdout.write(`    Encoding ${ext} 4K (slideshow)… 0%`);

    ffmpeg()
      .input(concatPath)
      .inputOptions(['-f concat', '-safe 0'])
      .videoFilter(
        `scale=${W}:${H}:force_original_aspect_ratio=decrease,` +
        `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=050508,setsar=1,fps=${FPS}`
      )
      .outputOptions([
        '-c:v libx264', '-crf 12', '-preset slow',
        '-profile:v high', '-level 5.1',
        '-b:v 40M', '-maxrate 50M', '-bufsize 80M',
        '-pix_fmt yuv420p', `-r ${FPS}`, '-movflags +faststart',
      ])
      .output(outPath)
      .on('progress', p => {
        process.stdout.write(`\r    Encoding ${ext} 4K (slideshow)… ${Math.min(Math.round(p.percent||0),100)}%`);
      })
      .on('end', () => {
        process.stdout.write('\r    Encoding ' + ext + ' 4K (slideshow)… 100%\n');
        const size = (fs.statSync(outPath).size / 1024 / 1024).toFixed(1);
        ok(`${path.basename(outPath)}  (${size} MB)`);
        resolve();
      })
      .on('error', (e) => reject(e))
      .run();
  });
}

// ─── Main ───────────────────────────────────────────────────────────
async function main() {
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║    ♪  Musical Vibe — 4K Video Generator  ♪            ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log(`\n  Resolution : ${W}×${H} (4K UHD)`);
  console.log(`  Frame rate : ${FPS} fps`);
  console.log(`  Scenes     : ${SCENES.length}`);
  console.log(`  Runtime    : ~${fmtSeconds(TOTAL_SECS)}`);
  console.log(`  Quality    : CRF 12 / 40 Mbps / H.264 High`);
  console.log(`  MP4 output : docs/video/mp4/`);
  console.log(`  MOV output : docs/video/mov/`);

  // Ensure output folders exist
  ensureDir(OUT_MP4);
  ensureDir(OUT_MOV);

  // 1. Render 4K PNGs
  const pngPaths = await renderFrames();

  // 2. Encode MP4
  const mp4 = path.join(OUT_MP4, 'Musical-Vibe-Demo.mp4');
  step('Encoding Musical-Vibe-Demo.mp4 (4K UHD, H.264, 3840×2160, 60fps)…');
  try {
    await encodeVideo(pngPaths, SCENES, mp4, 'mp4');
  } catch (e) {
    log('xfade unavailable — using slideshow fallback…');
    await encodeSlideshow(pngPaths, SCENES, mp4);
  }

  // 3. Encode MOV
  const mov = path.join(OUT_MOV, 'Musical-Vibe-Demo.mov');
  step('Encoding Musical-Vibe-Demo.mov (4K UHD, QuickTime-compatible)…');
  try {
    await encodeVideo(pngPaths, SCENES, mov, 'mov');
  } catch (e) {
    log('xfade unavailable — using slideshow fallback…');
    await encodeSlideshow(pngPaths, SCENES, mov);
  }

  // 4. Clean up temp frames
  step('Cleaning up temporary files…');
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  ok('Temp directory removed');

  // 5. Summary
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║  ✅  4K Videos created successfully!                   ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  [mp4, mov].forEach(f => {
    if (fs.existsSync(f)) {
      const size = (fs.statSync(f).size / 1024 / 1024).toFixed(1);
      console.log(`  📹  ${path.relative(ROOT, f)}  (${size} MB)`);
    }
  });

  console.log('\n  Folder layout:');
  console.log('    docs/video/');
  console.log('    ├── mp4/');
  console.log('    │   └── Musical-Vibe-Demo.mp4');
  console.log('    └── mov/');
  console.log('        └── Musical-Vibe-Demo.mov\n');
}

main().catch(e => {
  err('Fatal: ' + e.message);
  process.exit(1);
});
