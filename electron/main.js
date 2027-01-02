// MinhDucStudio desktop — Electron main process (MIT License)
// - Tự cập nhật từ GitHub Releases (electron-updater), không cần cài lại
// - Chuyển đổi / xuất mọi định dạng bằng FFmpeg (ffmpeg-static, tiến trình riêng)
// - Đăng video trực tiếp lên YouTube (YouTube Data API v3, OAuth của chính người dùng)
const { app, BrowserWindow, ipcMain, dialog, shell, powerMonitor } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');
const { spawn } = require('child_process');
const { autoUpdater } = require('electron-updater');

const FFMPEG = require('ffmpeg-static').replace('app.asar', 'app.asar.unpacked');
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 980, minHeight: 640,
    backgroundColor: '#121418', title: 'MinhDucStudio',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: false,
      backgroundThrottling: false // giữ tốc độ dựng khi cửa sổ bị che lúc xuất video
    }
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, '..', 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
}

// ---------------- Tự cập nhật / Auto update ----------------
function sendUpdate(state, extra = {}) { if (win && !win.isDestroyed()) win.webContents.send('update-status', { state, ...extra }); }
function setupUpdater() {
  if (!app.isPackaged) return; // chỉ chạy ở bản đã đóng gói
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true; // nếu người dùng không bấm khởi động lại, bản mới tự cài khi thoát app
  autoUpdater.on('checking-for-update', () => sendUpdate('checking'));
  autoUpdater.on('update-available', i => sendUpdate('available', { version: i.version }));
  autoUpdater.on('update-not-available', () => sendUpdate('none'));
  autoUpdater.on('download-progress', p => sendUpdate('progress', { percent: p.percent }));
  autoUpdater.on('update-downloaded', i => sendUpdate('downloaded', { version: i.version }));
  autoUpdater.on('error', e => sendUpdate('error', { message: String(e && e.message || e) }));
  const check = () => autoUpdater.checkForUpdates().catch(() => {});
  setTimeout(check, 4000);
  setInterval(check, 60 * 60 * 1000); // kiểm tra lại mỗi giờ
  let lastFocus = 0; app.on('browser-window-focus', () => { if (Date.now() - lastFocus > 10 * 60 * 1000) { lastFocus = Date.now(); check(); } });
  try { powerMonitor.on('resume', check); } catch (_) {}
}
ipcMain.handle('install-update', () => { autoUpdater.quitAndInstall(false, true); });
// ---------------- ComfyUI trên máy (tạo ảnh AI miễn phí) / local ComfyUI relay ----------------
// Gọi ComfyUI từ tiến trình chính để không cần bật CORS trên ComfyUI.
ipcMain.handle('comfy', async (_e, req) => {
  const u = new URL(req.url);
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only http(s) URLs');
  const opt = { method: req.method || 'GET', headers: {} };
  if (req.json) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(req.json); }
  if (req.form) { const fd = new FormData(); fd.append('image', new Blob([Buffer.from(req.form.b64, 'base64')], { type: req.form.type || 'image/png' }), req.form.name); fd.append('overwrite', 'true'); opt.body = fd; }
  const r = await fetch(u, opt); const ct = r.headers.get('content-type') || '';
  if (ct.includes('json')) return { status: r.status, json: await r.json() };
  const buf = Buffer.from(await r.arrayBuffer());
  return ct.startsWith('image/') ? { status: r.status, b64: buf.toString('base64'), type: ct } : { status: r.status, text: buf.toString('utf8').slice(0, 2000) };
});
ipcMain.handle('app-version', () => app.getVersion());

// ---------------- FFmpeg ----------------
function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-y', ...args]);
    let err = '';
    p.stderr.on('data', d => { err = (err + d.toString()).slice(-4000); });
    p.on('error', reject);
    p.on('close', code => code === 0 ? resolve() : reject(new Error('FFmpeg: ' + err.split('\n').slice(-4).join(' '))));
  });
}
const tmp = ext => path.join(os.tmpdir(), `vstudio-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`);

// Nhập file trình duyệt không đọc được (MKV, AVI, FLV, WMV, MTS…) → chuyển sang MP4/M4A
ipcMain.handle('transcode', async (_e, inputPath, type) => {
  if (!inputPath || !fs.existsSync(inputPath)) throw new Error('File not found');
  const out = tmp(type === 'video' ? 'mp4' : 'm4a');
  const args = type === 'video'
    ? ['-i', inputPath, '-map', '0:v:0', '-map', '0:a:0?', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
    : ['-i', inputPath, '-vn', '-c:a', 'aac', '-b:a', '256k', out];
  await runFfmpeg(args);
  const buf = fs.readFileSync(out); fs.unlink(out, () => {});
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
});

// Xuất: nhận bản dựng từ trình dựng, chuyển sang định dạng người dùng chọn
const FORMATS = {
  mp4:    { ext: 'mp4',  args: fps => ['-r', fps, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart'] },
  mov:    { ext: 'mov',  args: fps => ['-r', fps, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k'] },
  prores: { ext: 'mov',  args: fps => ['-r', fps, '-c:v', 'prores_ks', '-profile:v', '3', '-c:a', 'pcm_s16le'] },
  mkv:    { ext: 'mkv',  args: fps => ['-r', fps, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k'] },
  webm:   { ext: 'webm', args: fps => ['-r', fps, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-row-mt', '1', '-c:a', 'libopus'] },
  avi:    { ext: 'avi',  args: fps => ['-r', fps, '-c:v', 'mpeg4', '-q:v', '3', '-c:a', 'libmp3lame', '-b:a', '192k'] },
  gif:    { ext: 'gif',  args: () => ['-vf', 'fps=15,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse', '-an'] },
  mp3:    { ext: 'mp3',  args: () => ['-vn', '-c:a', 'libmp3lame', '-b:a', '256k'] },
  wav:    { ext: 'wav',  args: () => ['-vn', '-c:a', 'pcm_s16le'] },
  m4a:    { ext: 'm4a',  args: () => ['-vn', '-c:a', 'aac', '-b:a', '256k'] }
};
ipcMain.handle('save-export', async (_e, { data, srcExt, format, fps, name }) => {
  const f = FORMATS[format] || FORMATS.mp4;
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('videos'), `${name || 'video'}.${f.ext}`),
    filters: [{ name: format.toUpperCase(), extensions: [f.ext] }]
  });
  if (canceled || !filePath) return { canceled: true };
  const src = tmp(srcExt);
  fs.writeFileSync(src, Buffer.from(data));
  try { await runFfmpeg(['-i', src, ...f.args(String(fps || 30)), filePath]); }
  finally { fs.unlink(src, () => {}); }
  return { path: filePath };
});

// ---------------- YouTube ----------------
const ytFile = () => path.join(app.getPath('userData'), 'youtube.json');
const readYT = () => { try { return JSON.parse(fs.readFileSync(ytFile(), 'utf8')); } catch { return {}; } };
const writeYT = o => fs.writeFileSync(ytFile(), JSON.stringify(o, null, 2), { mode: 0o600 });
ipcMain.handle('yt-settings', () => { const s = readYT(); return { clientId: s.clientId || '', clientSecret: s.clientSecret || '' }; });

async function getAuthClient(clientId, clientSecret) {
  const { google } = require('googleapis');
  const s = readYT();
  if (clientId) { s.clientId = clientId; s.clientSecret = clientSecret; if (s.clientIdUsed !== clientId) { delete s.tokens; s.clientIdUsed = clientId; } writeYT(s); }
  if (!s.clientId || !s.clientSecret) throw new Error('Missing YouTube OAuth Client ID / Secret');
  if (s.tokens) {
    const c = new google.auth.OAuth2(s.clientId, s.clientSecret, s.redirect);
    c.setCredentials(s.tokens);
    c.on('tokens', t => { const cur = readYT(); cur.tokens = { ...cur.tokens, ...t }; writeYT(cur); });
    return c;
  }
  // Đăng nhập Google qua trình duyệt mặc định (loopback), app không bao giờ thấy mật khẩu
  return new Promise((resolve, reject) => {
    const server = http.createServer(async (req, res) => {
      try {
        const url = new URL(req.url, 'http://127.0.0.1');
        const code = url.searchParams.get('code');
        if (!code) { res.end('No code'); return; }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end('<h2>MinhDucStudio: Đã kết nối YouTube. Bạn có thể đóng tab này. / Connected. You can close this tab.</h2>');
        server.close();
        const { tokens } = await client.getToken(code);
        client.setCredentials(tokens);
        const cur = readYT(); cur.tokens = tokens; cur.redirect = redirect; writeYT(cur);
        resolve(client);
      } catch (e) { reject(e); }
    });
    let client, redirect;
    server.listen(0, '127.0.0.1', () => {
      redirect = `http://127.0.0.1:${server.address().port}`;
      client = new google.auth.OAuth2(s.clientId, s.clientSecret, redirect);
      shell.openExternal(client.generateAuthUrl({ access_type: 'offline', prompt: 'consent', scope: ['https://www.googleapis.com/auth/youtube.upload'] }));
    });
    setTimeout(() => { server.close(); reject(new Error('Google sign-in timed out')); }, 5 * 60 * 1000);
  });
}
ipcMain.handle('yt-upload', async (_e, o) => {
  const { google } = require('googleapis');
  const auth = await getAuthClient(o.clientId, o.clientSecret);
  const yt = google.youtube({ version: 'v3', auth });
  const size = fs.statSync(o.path).size;
  const res = await yt.videos.insert({
    part: ['snippet', 'status'],
    requestBody: { snippet: { title: o.title || 'MinhDucStudio video', description: o.description || '', tags: o.tags || [] }, status: { privacyStatus: o.privacy || 'private' } },
    media: { body: fs.createReadStream(o.path) }
  }, { onUploadProgress: ev => win.webContents.send('yt-progress', Math.round(ev.bytesRead / size * 100)) });
  return { id: res.data.id, url: `https://youtu.be/${res.data.id}` };
});

// Chỉ cho phép một cửa sổ MinhDucStudio
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => { createWindow(); setupUpdater(); });
  app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
}
