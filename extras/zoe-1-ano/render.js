const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30;
(async () => {
  const mode = process.argv[2] || 'video';
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.resolve('zoe.html') + '?render=1');
  await p.evaluate(() => window.ready);
  const grab = t => p.evaluate(t => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', .96).split(',')[1]; }, t);
  if (mode === 'stills') {
    fs.mkdirSync('stills', { recursive: true });
    for (const t of process.argv.slice(3).map(Number)) fs.writeFileSync(`stills/t${t}.jpg`, Buffer.from(await grab(t), 'base64'));
  } else {
    const dur = await p.evaluate(() => CFG.DURATION), n = Math.round(dur * FPS);
    const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', process.argv[3] || 'zoe.mp4'], { stdio: ['pipe', 'ignore', 'inherit'] });
    for (let i = 0; i < n; i++) { const buf = Buffer.from(await grab(i / FPS), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 === 0) console.log(i, '/', n); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
