const MSG = {
  shaadi: [
    ['{n} के शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं।', 'You and your family are cordially invited to the wedding of {n}.', '{n} ki shaadi mein aap saparivaar aamantrit hain.'],
    ['{n} के विवाह पर पधारकर नवदंपति को आशीर्वाद दें।', 'Join us to bless {n} as they begin their life together.', '{n} ki shaadi mein padhaar kar nav-dampati ko aashirwad dein.'],
    ['दो दिल, दो परिवार, एक बंधन। {n} के विवाह में आपका इंतज़ार रहेगा।', 'Two hearts, two families, one bond. Celebrate the wedding of {n} with us.', 'Do dil, do parivaar, ek bandhan. {n} ki shaadi mein aapka intezaar rahega.'],
    ['आपकी उपस्थिति से {n} के विवाह की शोभा बढ़ेगी।', 'Your presence will grace the wedding celebration of {n}.', 'Aapki maujoodgi se {n} ki shaadi ki shobha badhegi.']
  ],
  other: [
    ['{n} के {o} समारोह में आप सपरिवार आमंत्रित हैं।', 'You and your family are invited to the {o} celebration of {n}.', '{n} ke {o} function mein aap saparivaar aamantrit hain.'],
    ['{n} के {o} के अवसर पर पधारकर खुशियाँ बढ़ाएँ।', 'Join us for the {o} of {n} and add to our joy.', '{n} ke {o} par aakar hamari khushi badhaiye.'],
    ['{n}: {o} के शुभ अवसर पर आपका हार्दिक स्वागत है।', '{n}: we warmly welcome you to the {o}.', '{n}: {o} ke shubh avsar par aapka swagat hai.'],
    ['{o} की खुशी आपके बिना अधूरी है। {n}', 'Our {o} celebration is incomplete without you. {n}', '{o} ki khushi aapke bina adhoori hai. {n}']
  ]
};
const params = new URLSearchParams(location.search);
const design = /^image-[1-9]$/.test(params.get('design')) ? params.get('design') : 'image-1';
const bg = new Image();
bg.src = `backgrounds/${design}.jpg`;
let ai = {}, swapped = false, job = 0;

const shown = id => ai[$(id).value]?.[lang === 'hi' ? 'hi' : 'en'] || $(id).value;
const wedding = () => ['shaadi', 'engagement'].includes($('occasion').value);
function names() {
  if (!wedding()) return shown('n1');
  const list = [shown('n1'), shown('n2')];
  if (swapped) list.reverse();
  return list.filter(Boolean).join(` ${t('and')} `);
}
const when = id => $(id).value ? new Date($(id).value).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN',
  { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
const mapLink = () => $('map').value.startsWith('https://') ? $('map').value
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent($('venue').value)}`;
function message() {
  if ($('msg').value === 'own') return $('own').value;
  const set = MSG[$('occasion').value === 'shaadi' ? 'shaadi' : 'other'];
  return set[$('msg').value || 0][li()].replace('{n}', names()).replace('{o}', t($('occasion').value));
}

function paint(type, guest) {
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1440;
  const x = c.getContext('2d');
  x.fillStyle = '#fff6e5';
  x.fillRect(0, 0, 1080, 1440);
  if (bg.naturalWidth) {
    const s = Math.max(1080 / bg.naturalWidth, 1440 / bg.naturalHeight);
    const w = bg.naturalWidth * s, h = bg.naturalHeight * s;
    x.drawImage(bg, (1080 - w) / 2, (1440 - h) / 2, w, h);
  }
  const main = `${t('date')}: ${when('d2')}`;
  let blocks;
  if (type === 'cover') blocks = [[guest || t('dear'), 36], [names(), 68], [message(), 42], [when('d2'), 40]];
  else if (type === 'program') blocks = [['mehndi', 'd0'], ['haldi', 'd1'], ['shaadi', 'd2']]
    .filter(([, d]) => $(d).value).flatMap(([k, d]) => [[t(k), 60], [when(d), 36]]);
  else blocks = [[t('venue'), 56], [shown('venue'), 44], [$('occasion').value === 'shaadi' ? '' : main, 32], [t('scan'), 30]];

  const layout = scale => blocks.filter(b => b[0]).map(([text, size]) => {
    size *= scale;
    x.font = `${size}px "Tiro Devanagari Hindi", serif`;
    const lines = [''];
    for (const word of text.split(/\s+/)) {
      const last = lines.length - 1;
      const test = `${lines[last]} ${word}`.trim();
      if (lines[last] && x.measureText(test).width > 660) lines.push(word);
      else lines[last] = test;
    }
    return { lines, size };
  });
  const room = type === 'venue' ? 360 : 640;
  let scale = 1, out = layout(scale);
  const height = () => out.reduce((h, b) => h + b.lines.length * b.size * 1.35 + 20, 0);
  while (height() > room && scale > 0.5) out = layout(scale -= 0.05);
  let y = 620;
  x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = '#7a1028';
  for (const b of out) {
    x.font = `${b.size}px "Tiro Devanagari Hindi", serif`;
    for (const line of b.lines) { x.fillText(line, 540, y, 660); y += b.size * 1.35; }
    y += 20;
  }
  if (type === 'venue' && $('venue').value) {
    const qr = qrcode(0, 'M');
    qr.addData(mapLink()); qr.make();
    const n = qr.getModuleCount(), cell = Math.floor(240 / n), left = 540 - n * cell / 2;
    x.fillStyle = '#fff'; x.fillRect(left - 16, 994, n * cell + 32, n * cell + 32);
    x.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++)
      if (qr.isDark(r, k)) x.fillRect(left + k * cell, 1010 + r * cell, cell, cell);
  }
  return c;
}

const build = guest => (($('occasion').value === 'shaadi') ? ['cover', 'program', 'venue'] : ['cover', 'venue'])
  .map(type => paint(type, guest));

async function render() {
  const id = ++job;
  const shaadi = $('occasion').value === 'shaadi';
  $('second').hidden = !wedding();
  $('r0').hidden = $('r1').hidden = !shaadi;
  $('mainlabel').textContent = shaadi ? t('shaadi') : t('date');
  $('own').hidden = $('msg').value !== 'own';
  await document.fonts.load('40px "Tiro Devanagari Hindi"', 'अ A');
  await bg.decode().catch(() => {});
  if (id === job) $('pages').replaceChildren(...build());
}

function fillMessages() {
  const old = $('msg').value || '0';
  const set = MSG[$('occasion').value === 'shaadi' ? 'shaadi' : 'other'];
  $('msg').replaceChildren(...set.map((m, i) =>
    new Option(m[li()].replace('{n}', '…').replace('{o}', t($('occasion').value)), i)), new Option(t('own'), 'own'));
  $('msg').value = old;
}

async function askAI() {
  const texts = ['n1', 'n2', 'venue'].map(i => $(i).value).filter(v => v && !ai[v]);
  if (!texts.length) return;
  try {
    const res = await fetch('/api/names', { method: 'POST', body: JSON.stringify({ texts }) });
    if (!res.ok) return;
    (await res.json()).forEach((r, i) => ai[texts[i]] = r);
    swapped = ai[$('n1').value]?.gender === 'f' && ai[$('n2').value]?.gender === 'm';
    render();
  } catch {}
}

const files = async guest => Promise.all(build(guest).map((c, i) =>
  new Promise(r => c.toBlob(b => r(new File([b], `card-${i + 1}.png`, { type: 'image/png' })), 'image/png'))));
function save(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
}

let guests = [];
try { guests = JSON.parse(localStorage.getItem('guests')) || []; } catch {}
function btn(text, fn) {
  const b = document.createElement('button');
  b.textContent = text; b.onclick = fn;
  return b;
}
function list() {
  try { localStorage.setItem('guests', JSON.stringify(guests)); } catch {}
  $('list').replaceChildren(...guests.map((g, i) => {
    const row = document.createElement('li');
    row.append(`${g.name} (+${g.phone}) `,
      btn(t('share'), async () => {
        const f = await files(g.name);
        if (navigator.canShare?.({ files: f })) navigator.share({ files: f }).catch(() => {});
        else f.forEach(save);
      }),
      btn('WhatsApp', () => window.open(`https://wa.me/${g.phone}?text=${encodeURIComponent(
        `${g.name}, ${message()}\n${when('d2')}\n${$('venue').value}\n${mapLink()}`)}`, '_blank')),
      btn(t('remove'), () => { guests.splice(i, 1); list(); }));
    return row;
  }));
}

$('add').onclick = () => {
  let phone = $('gphone').value.replace(/\D/g, '').replace(/^0+/, '');
  if (phone.length === 10) phone = '91' + phone;
  if (!$('gname').value.trim() || phone.length < 11) return;
  guests.push({ name: $('gname').value.trim(), phone });
  $('gname').value = $('gphone').value = '';
  list();
};
$('download').onclick = async () => (await files()).forEach(save);
$('swap').onclick = () => { swapped = !swapped; render(); };
$('form').addEventListener('input', render);
$('occasion').addEventListener('change', () => { fillMessages(); render(); });
['n1', 'n2', 'venue'].forEach(i => $(i).addEventListener('change', askAI));
$('venue').addEventListener('change', () => {
  $('mapview').hidden = !$('venue').value;
  $('mapview').src = `https://www.google.com/maps?q=${encodeURIComponent($('venue').value)}&output=embed`;
});
document.addEventListener('langchange', () => { fillMessages(); render(); list(); });
applyLang();
