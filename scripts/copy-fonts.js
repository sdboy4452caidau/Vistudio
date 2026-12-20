// Sao chép font tiếng Việt (giấy phép SIL OFL / Apache) vào app/fonts để bản desktop chạy offline
const fs = require('fs');
const path = require('path');
const PKGS = ['be-vietnam-pro', 'roboto', 'montserrat', 'oswald', 'lora', 'playfair-display', 'nunito', 'dancing-script', 'pacifico', 'bangers'];
const out = path.join(__dirname, '..', 'app', 'fonts');
fs.mkdirSync(out, { recursive: true });
const imports = [];
for (const p of PKGS) {
  const src = path.join(__dirname, '..', 'node_modules', '@fontsource', p);
  if (!fs.existsSync(src)) { console.warn('[fonts] missing', p); continue; }
  const dst = path.join(out, p);
  fs.cpSync(path.join(src, 'files'), path.join(dst, 'files'), { recursive: true });
  for (const w of ['400', '700']) {
    const css = path.join(src, `${w}.css`);
    if (fs.existsSync(css)) { fs.copyFileSync(css, path.join(dst, `${w}.css`)); imports.push(`@import "./${p}/${w}.css";`); }
  }
}
fs.writeFileSync(path.join(out, 'fonts.css'), imports.join('\n') + '\n');
console.log('[fonts] copied', imports.length, 'font files');
