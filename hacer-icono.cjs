const sharp = require('sharp');
const fs = require('fs');

const dir = 'fotos-equipo';
const archivos = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
const n = archivos.length;
if (n === 0) { console.log('No hay fotos en fotos-equipo'); process.exit(1); }

const lienzo = 1024, area = 640, gap = 10;
const cols = Math.ceil(Math.sqrt(n));
const filas = Math.ceil(n / cols);
const lado = Math.max(cols, filas);
const celda = Math.floor((area - gap * (lado - 1)) / lado);

(async () => {
  const piezas = [];
  for (let i = 0; i < n; i++) {
    const fila = Math.floor(i / cols);
    const col = i % cols;
    const enFila = fila < filas - 1 ? cols : n - cols * (filas - 1);
    const x = Math.round((lienzo - (enFila * celda + gap * (enFila - 1))) / 2) + col * (celda + gap);
    const y = Math.round((lienzo - (filas * celda + gap * (filas - 1))) / 2) + fila * (celda + gap);
    const mascara = Buffer.from(`<svg width="${celda}" height="${celda}"><circle cx="${celda / 2}" cy="${celda / 2}" r="${celda / 2}"/></svg>`);
    const input = await sharp(`${dir}/${archivos[i]}`)
      .resize(celda, celda, { fit: 'cover', position: 'attention' })
      .composite([{ input: mascara, blend: 'dest-in' }])
      .png().toBuffer();
    piezas.push({ input, left: x, top: y });
  }
  const transparente = { create: { width: lienzo, height: lienzo, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } };
  const blanco = { create: { width: lienzo, height: lienzo, channels: 4, background: '#ffffff' } };
  await sharp(transparente).composite(piezas).png().toFile('assets/icon-foreground.png');
  await sharp(blanco).png().toFile('assets/icon-background.png');
  await sharp(blanco).composite(piezas).png().toFile('assets/icon-only.png');
  console.log('Icono generado con ' + n + ' caras');
})();
