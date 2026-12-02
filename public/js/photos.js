// Fotos: reduzidas no próprio celular antes do envio (JPEG, lado maior até 1280 px, ~150–300 KB),
// para caber no Firestore (documento de até 1 MB) e no plano gratuito do Firebase.
const MAX_SIDE = 1280;
const TARGET_CHARS = 420000; // ~300 KB de imagem em base64

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Não foi possível ler esta imagem. Tire a foto de novo ou escolha outra.')); };
    img.src = url;
  });
}

export async function compressImage(file) {
  if (!file || !/^image\//.test(file.type || 'image/')) throw new Error('Escolha uma foto (imagem).');
  let src;
  try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { src = await loadImage(file); }
  const w0 = src.width, h0 = src.height;
  let side = MAX_SIDE, quality = 0.72, data = '';
  for (let i = 0; i < 6; i++) {
    const k = Math.min(1, side / Math.max(w0, h0));
    const c = document.createElement('canvas');
    c.width = Math.round(w0 * k); c.height = Math.round(h0 * k);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(src, 0, 0, c.width, c.height);
    data = c.toDataURL('image/jpeg', quality);
    if (data.length <= TARGET_CHARS) break;
    if (quality > 0.5) quality -= 0.1; else side = Math.round(side * 0.8);
  }
  src.close?.();
  return data;
}
