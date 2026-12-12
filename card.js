const $ = id => document.getElementById(id);
const FONT = '"Tiro Devanagari Hindi", serif';

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrap(ctx, text, y, size) {
  ctx.font = `${size}px ${FONT}`;
  let line = '';
  for (const word of text.split(/\s+/)) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > 720 && line) {
      ctx.fillText(line, 540, y);
      line = word;
      y += size * 1.4;
    } else line = test;
  }
  ctx.fillText(line, 540, y);
  return y + size * 1.8;
}

let drawId = 0;
async function drawCard(guest = '') {
  const id = ++drawId;
  const img = await loadImage(`backgrounds/${$('occasion').value}-1.jpg`);
  await document.fonts.load(`40px ${FONT}`, 'अ A');
  if (id !== drawId) return;
  const ctx = $('card').getContext('2d');
  ctx.fillStyle = '#fff6e5';
  ctx.fillRect(0, 0, 1080, 1350);
  if (img) ctx.drawImage(img, 0, 0, 1080, 1350);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7a1028';
  const date = $('date').value
    ? new Date($('date').value + 'T00:00').toLocaleDateString(
        $('lang').value === 'Hindi' ? 'hi-IN' : 'en-IN',
        { day: 'numeric', month: 'long', year: 'numeric' })
    : '';
  const msg = $('message').value.replaceAll('{name}', guest || 'Aadarniya atithi');
  let y = wrap(ctx, $('title').value, 430, 72);
  y = wrap(ctx, msg, y, 40);
  y = wrap(ctx, date, y + 20, 44);
  wrap(ctx, $('venue').value, y, 38);
}
