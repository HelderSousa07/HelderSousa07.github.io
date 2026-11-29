// Gera src/assets/foto-recorte.png a partir de src/assets/foto-helder.jpg. Rode de novo se a foto mudar.
// recorta o fundo cinza liso da foto: flood fill a partir das bordas sobre pixels neutros e claros
import sharp from 'sharp';

const { data, info } = await sharp('src/assets/foto-helder.jpg').raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h, channels: c } = info;
const fundo = new Uint8Array(w * h);
const ehFundo = (i) => {
  const r = data[i * c], g = data[i * c + 1], b = data[i * c + 2];
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return max - min < 16 && max > 72;
};
const fila = [];
for (let x = 0; x < w; x++) { fila.push(x, (h - 1) * w + x); }
for (let y = 0; y < h; y++) { fila.push(y * w, y * w + w - 1); }
while (fila.length) {
  const p = fila.pop();
  if (fundo[p] || !ehFundo(p)) continue;
  fundo[p] = 1;
  const x = p % w, y = (p / w) | 0;
  if (x > 0) fila.push(p - 1); if (x < w - 1) fila.push(p + 1);
  if (y > 0) fila.push(p - w); if (y < h - 1) fila.push(p + w);
}
// encolhe a pessoa 2px: tira a franja clara do fundo que sobra na borda
for (let passo = 0; passo < 2; passo++) {
  const borda = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const p = y * w + x;
    if (!fundo[p] && (fundo[p - 1] || fundo[p + 1] || fundo[p - w] || fundo[p + w])) borda.push(p);
  }
  for (const p of borda) fundo[p] = 1;
}
const alfa = Buffer.alloc(w * h);
for (let i = 0; i < w * h; i++) alfa[i] = fundo[i] ? 0 : 255;
// sobra de fundo no canto inferior direito, fora do corpo
for (let y = 1120; y < h; y++) for (let x = 940; x < w; x++) alfa[y * w + x] = 0;
const mascara = await sharp(alfa, { raw: { width: w, height: h, channels: 1 } }).blur(1.2).extractChannel(0).raw().toBuffer();
await sharp(data, { raw: { width: w, height: h, channels: c } }).joinChannel(mascara, { raw: { width: w, height: h, channels: 1 } })
  .png().toFile('src/assets/foto-recorte.png');
let n = 0; for (const v of fundo) n += v; console.log('fundo removido:', (100 * n / (w * h)).toFixed(1) + '%');

