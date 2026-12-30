/* MinhDucStudio — gói hiệu ứng tự cập nhật.
   Muốn thêm hiệu ứng/chuyển cảnh mới cho mọi người dùng: thêm vào đây, tăng "version", đẩy lên GitHub.
   App (web, iPhone, máy tính) tự tải gói này khi mở, không cần cài lại.
   Chuyển cảnh: draw(g, A, B, p, e, W, H, h) — A/B là khung hình trước/sau, p = tiến độ 0→1, e = p đã làm mượt,
   h = {img, clipB, imgP, shadow, black, cross}.  Hiệu ứng: draw(g, W, H, t, lt, d, k[, src]) — giống EFX trong app. */
MDS_PACK({
 version: 1,
 transitions: {
  curtain: { cat: 'wipe', label: { vi: 'Rèm sân khấu', en: 'Stage curtain' }, draw(g, A, B, p, e, W, H, h) {
    h.img(p < .5 ? A : B); const c = p < .5 ? ease(p * 2) : 1 - ease(p * 2 - 1), w = W / 2 * c;
    [0, 1].forEach(z => { const x = z ? W - w : 0, gr = g.createLinearGradient(x, 0, x + w, 0);
      for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, i % 2 ? '#7a0010' : '#b3001b');
      g.fillStyle = gr; g.fillRect(x, 0, w, H); }); } },
  plusWipe: { cat: 'shape', label: { vi: 'Dấu cộng', en: 'Plus' }, draw(g, A, B, p, e, W, H, h) {
    h.img(A); const a = e * Math.max(W, H) * .75, b = e * Math.max(W, H) * .25;
    h.clipB(() => { g.rect(W / 2 - b, H / 2 - a, b * 2, a * 2); g.rect(W / 2 - a, H / 2 - b, a * 2, b * 2); }); } },
  cardSwap: { cat: 'motion', label: { vi: 'Đổi thẻ', en: 'Card swap' }, draw(g, A, B, p, e, W, H, h) {
    h.black(); const s = Math.sin(Math.PI * p), x = s * W * .55;
    const draw = (S, dx, sc) => h.shadow(() => h.img(S, dx, 0, sc));
    if (p < .5) { draw(B, x, .8 + .2 * e); draw(A, -x, 1 - .2 * e); } else { draw(A, -x, 1 - .2 * e); draw(B, x, .8 + .2 * e); } } }
 },
 effects: {
  confettiCannon: { cat: 'season', label: { vi: 'Pháo giấy bắn', en: 'Confetti cannon' }, draw(g, W, H, t, lt, d, k) {
    const s = Math.min(W, H) / 720, life = (lt % 2.5) / 2.5;
    [[0, H, -1], [W, H, 1]].forEach(([ox, oy, dir], z) => { for (let i = 0; i < Math.round(60 * k); i++) {
      const a = -Math.PI / 2 - dir * (.25 + hs(i, z) * .6), v = (500 + hs(i, z + 2) * 700) * s, x = ox + Math.cos(a) * v * life, y = oy + Math.sin(a) * v * life + life * life * 900 * s;
      ga(g, 1 - life * .7); g.fillStyle = PAL[i % PAL.length]; g.save(); g.translate(x, y); g.rotate(life * 12 + i); g.fillRect(-5 * s, -3 * s, 10 * s, 6 * s); g.restore(); } }); } },
  cometTrail: { cat: 'air', label: { vi: 'Sao chổi', en: 'Comets' }, draw(g, W, H, t, lt, d, k) {
    const s = Math.min(W, H) / 720; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < Math.round(4 * k); i++) { const q = (t * .35 + hs(i, 1)) % 1, x = W * (1.1 - q * 1.4) + hs(i, 2) * W * .3, y = H * (hs(i, 3) * .5 + q * .5), L = 180 * s;
      const gr = g.createLinearGradient(x, y, x + L, y - L * .5); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(120,180,255,0)');
      g.strokeStyle = gr; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y - L * .5); g.stroke(); } } }
 },
 occasions: { newyear: ['confettiCannon'], tet: ['confettiCannon'], winter: ['cometTrail'] }
});
