
'use strict';

const params = new URLSearchParams(location.search);

const DESIGN_MAP = {
  'royal-wedding': 'backgrounds/Shaadi_Card3.png',
  'classic-wedding': 'backgrounds/shaadi-1.jpg',
  'heritage-wedding': 'backgrounds/shaadi-2.jpg',
  'new-beginnings': 'backgrounds/Inaguration_1.jpg'
};

let currentDesign = params.get('design') || 'royal-wedding';
if (!DESIGN_MAP[currentDesign]) currentDesign = 'royal-wedding';

let swapped = false;
let guests = [];
let activeOccasion = 'shaadi';
let renderVersion = 0;
let resizeTimer;

const background = new Image();
background.src = DESIGN_MAP[currentDesign];

const wedding = () => ['shaadi', 'engagement'].includes($('occasion').value);

function storageKey() {
  return `nimantrika_guests_${$('occasion').value}`;
}

function loadGuests() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey()) || '[]');
    guests = Array.isArray(data) ? data : [];
  } catch {
    guests = [];
  }
}

function saveGuests() {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(guests));
  } catch {
    alert('Storage full. Please export your guest list.');
  }
}

function getNames() {
  let first = $('n1').value.trim();
  let second = $('n2').value.trim();

  if (swapped) [first, second] = [second, first];

  if (!wedding()) return first;
  return [first, second].filter(Boolean).join(` ${t('and')} `);
}

function formatDate(id) {
  const value = $(id)?.value;
  if (!value) return '';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';

  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

function getMessage() {
  const selected = $('msg').value;

  if (selected === 'own') {
    return $('own').value.trim() || t('ownDefault');
  }

  const key = `msg${selected}`;
  return t(key).replace('{n}', getNames() || t('dear'));
}

function getMapUrl() {
  const entered = $('map').value.trim();

  if (/^https?:\/\//i.test(entered)) {
    try {
      const url = new URL(entered);
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        return url.href;
      }
    } catch {}
  }

  if ($('venue').value.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent($('venue').value.trim())}`;
  }

  return '';
}

function drawBackground(ctx) {
  ctx.fillStyle = '#fff8ec';
  ctx.fillRect(0, 0, 1080, 1440);

  if (!background.complete || !background.naturalWidth) return;

  const scale = Math.max(
    1080 / background.naturalWidth,
    1440 / background.naturalHeight
  );

  const width = background.naturalWidth * scale;
  const height = background.naturalHeight * scale;

  ctx.drawImage(
    background,
    (1080 - width) / 2,
    (1440 - height) / 2,
    width,
    height
  );
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;

    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }

  if (line) lines.push(line);
  return lines;
}

function drawText(ctx, text, y, size, color = '#76233d', maxWidth = 760) {
  if (!text) return y;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.font = `${size}px "Tiro Devanagari Hindi", serif`;

  const lines = wrapText(ctx, text, maxWidth);
  const lineHeight = size * 1.55;

  lines.forEach((line, index) => {
    ctx.fillText(line, 540, y + index * lineHeight, maxWidth);
  });

  return y + lines.length * lineHeight;
}

function drawDivider(ctx, y) {
  ctx.strokeStyle = '#b18a54';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(350, y);
  ctx.lineTo(730, y);
  ctx.stroke();

  ctx.fillStyle = '#a77c42';
  ctx.font = '23px serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦', 540, y);
}

function drawQR(ctx, url, y = 1090) {
  if (!url || typeof qrcode !== 'function') return;

  try {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();

    const count = qr.getModuleCount();
    const size = Math.min(210 / count, 7);
    const total = count * size;
    const left = (1080 - total) / 2;

    ctx.fillStyle = '#fff';
    ctx.fillRect(left - 15, y - 15, total + 30, total + 30);

    ctx.fillStyle = '#231b1d';

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(
            left + col * size,
            y + row * size,
            size,
            size
          );
        }
      }
    }

    ctx.font = '22px "Tiro Devanagari Hindi", serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#76233d';
    ctx.fillText(t('scan'), 540, y + total + 65);
  } catch (error) {
    console.error('QR generation failed:', error);
  }
}

function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  return canvas;
}

function paintCover(guest = '') {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');

  drawBackground(ctx);

  const occasionName = t($('occasion').value);
  const guestName = guest || $('guestPreview').value.trim();

  let y = 450;

  if (guestName) {
    y = drawText(ctx, guestName, y, 34);
    y += 24;
  } else {
    y = drawText(ctx, t('dear'), y, 31);
    y += 20;
  }

  y = drawText(ctx, '✦', y, 35, '#b18a54');
  y += 24;

  const title = getNames() || occasionName;
  y = drawText(ctx, title, y, 65, '#641b35', 780);
  y += 20;

  drawDivider(ctx, y);
  y += 60;

  const message = getMessage();
  y = drawText(ctx, message, y, 33, '#71384a', 760);
  y += 35;

  drawText(ctx, '✦', y, 28, '#b18a54');
  y += 45;

  const date = formatDate('d2');
  if (date) {
    drawText(ctx, date, y, 32);
    y += 60;
  }

  if ($('venue').value.trim()) {
    drawText(ctx, $('venue').value.trim(), y, 28, '#71384a');
  }

  return canvas;
}

function paintProgram(guest = '') {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');

  drawBackground(ctx);

  let y = 390;

  if (guest) {
    y = drawText(ctx, guest, y, 30);
    y += 20;
  }

  y = drawText(ctx, t('occasion'), y, 29);
  y += 25;

  y = drawText(ctx, '✦', y, 34, '#b18a54');
  y += 35;

  const events = [];

  if ($('d0').value) events.push([t('mehndi'), formatDate('d0')]);
  if ($('d1').value) events.push([t('haldi'), formatDate('d1')]);
  if ($('d2').value) events.push([t('shaadi'), formatDate('d2')]);

  if (!events.length) {
    events.push([t('date'), t('ownDefault')]);
  }

  for (const [title, date] of events) {
    y = drawText(ctx, title, y, 40);
    y += 10;
    y = drawText(ctx, date, y, 27, '#71384a');
    y += 55;
    drawDivider(ctx, y);
    y += 55;
  }

  return canvas;
}

function paintVenue(guest = '') {
  const canvas = createCanvas();
  const ctx = canvas.getContext('2d');

  drawBackground(ctx);

  let y = 490;

  if (guest) {
    y = drawText(ctx, guest, y, 29);
    y += 25;
  }

  y = drawText(ctx, t('venue'), y, 38);
  y += 30;

  drawDivider(ctx, y);
  y += 70;

  const venue = $('venue').value.trim();
  if (venue) {
    y = drawText(ctx, venue, y, 40);
    y += 25;
  }

  const url = getMapUrl();

  if (url) {
    drawQR(ctx, url, 930);
  } else if (!venue) {
    drawText(ctx, t('date'), y, 26);
  }

  return canvas;
}

function buildCards(guest = '') {
  if ($('occasion').value === 'shaadi') {
    return [
      paintCover(guest),
      paintProgram(guest),
      paintVenue(guest)
    ];
  }

  return [
    paintCover(guest),
    paintVenue(guest)
  ];
}

async function render() {
  const version = ++renderVersion;

  $('secondNameField').hidden = !wedding();
  $('swap').hidden = !wedding();
  $('weddingDates').hidden = $('occasion').value !== 'shaadi';

  const mainLabel = $('mainDateLabel');
  mainLabel.textContent = t('date');

  $('customMessageField').hidden = $('msg').value !== 'own';

  await document.fonts.ready;
  await background.decode().catch(() => {});

  if (version !== renderVersion) return;

  const cards = buildCards();

  $('pages').replaceChildren(...cards);
}

function fillMessages() {
  const oldValue = $('msg').value || '0';

  $('msg').replaceChildren(
    ...[0, 1, 2, 3].map(index =>
      new Option(t(`msg${index}`).replace('{n}', '…'), String(index))
    ),
    new Option(t('messageOwn'), 'own')
  );

  $('msg').value = ['0', '1', '2', '3', 'own'].includes(oldValue)
    ? oldValue
    : '0';
}

function saveBlob(blob, filename) {
  if (!blob) throw new Error('Canvas image could not be created.');

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Image export failed.'));
    }, 'image/png');
  });
}

async function downloadCards(guest = '') {
  await document.fonts.ready;
  await background.decode().catch(() => {});

  const cards = buildCards(guest);

  for (let i = 0; i < cards.length; i++) {
    const blob = await canvasToBlob(cards[i]);
    const filename = `nimantrika-${$('occasion').value}-${i + 1}.png`;
    saveBlob(blob, filename);
  }
}

function renderGuests() {
  const list = $('list');
  const count = $('guestCount');

  count.textContent = `${guests.length} ${t('guestCount')}`;

  if (!guests.length) {
    const empty = document.createElement('li');
    empty.className = 'guest-empty';
    empty.textContent = t('noGuests');
    list.replaceChildren(empty);
    return;
  }

  list.replaceChildren(...guests.map((guest, index) => {
    const row = document.createElement('li');

    const info = document.createElement('span');
    info.textContent = `${guest.name} · +${guest.phone}`;

    const actions = document.createElement('div');

    const share = document.createElement('button');
    share.type = 'button';
    share.textContent = t('share');
    share.addEventListener('click', () => shareGuest(guest));

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = t('remove');
    remove.addEventListener('click', () => {
      guests.splice(index, 1);
      saveGuests();
      renderGuests();
    });

    actions.append(share, remove);
    row.append(info, actions);
    return row;
  }));
}

async function shareGuest(guest) {
  const text = [
    `${guest.name}, ${getMessage()}`,
    formatDate('d2'),
    $('venue').value.trim(),
    getMapUrl()
  ].filter(Boolean).join('\n');

  const cards = buildCards(guest.name);

  try {
    const files = await Promise.all(cards.map(async (canvas, index) => {
      const blob = await canvasToBlob(canvas);
      return new File([blob], `nimantrika-${index + 1}.png`, {
        type: 'image/png'
      });
    }));

    if (navigator.canShare && navigator.canShare({ files })) {
      await navigator.share({ files, title: 'Nimantrika Invitation', text });
      return;
    }
  } catch (error) {
    if (error.name === 'AbortError') return;
  }

  window.open(
    `https://wa.me/${guest.phone}?text=${encodeURIComponent(text)}`,
    '_blank',
    'noopener'
  );
}

function addGuest() {
  const name = $('gname').value.trim();

  let phone = $('gphone').value.replace(/\D/g, '').replace(/^0+/, '');

  if (!name) {
    alert(t('noName'));
    return;
  }

  if (phone.length === 10) phone = '91' + phone;

  if (!/^91\d{10}$/.test(phone)) {
    alert(t('badPhone'));
    return;
  }

  if (guests.some(guest => guest.name.toLowerCase() === name.toLowerCase()
    && guest.phone === phone)) {
    alert(t('guestExists'));
    return;
  }

  guests.push({ name, phone });

  $('gname').value = '';
  $('gphone').value = '';

  saveGuests();
  renderGuests();
}

function exportGuests() {
  if (!guests.length) {
    alert(t('noGuests'));
    return;
  }

  const escapeCSV = value => `"${String(value).replace(/"/g, '""')}"`;

  const rows = [
    ['Name', 'Phone'],
    ...guests.map(guest => [guest.name, guest.phone])
  ];

  const csv = '\ufeff' + rows.map(row => row.map(escapeCSV).join(',')).join('\r\n');

  saveBlob(
    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
    'nimantrika-guests.csv'
  );
}

function changeOccasion() {
  activeOccasion = $('occasion').value;

  loadGuests();
  fillMessages();
  renderGuests();
  render();
}

function initialise() {
  $('occasion').value = params.get('occasion') || 'shaadi';

  if (!['shaadi', 'engagement', 'birthday', 'inauguration'].includes($('occasion').value)) {
    $('occasion').value = 'shaadi';
  }

  activeOccasion = $('occasion').value;

  loadGuests();
  fillMessages();

  $('occasion').addEventListener('change', changeOccasion);
  $('swap').addEventListener('click', () => {
    swapped = !swapped;
    render();
  });

  $('add').addEventListener('click', addGuest);
  $('download').addEventListener('click', async () => {
    const button = $('download');
    button.disabled = true;

    try {
      await downloadCards();
    } catch (error) {
      console.error(error);
      alert(t('downloadError'));
    } finally {
      button.disabled = false;
    }
  });

  $('exportGuests').addEventListener('click', exportGuests);

  $('form').addEventListener('input', event => {
    if (event.target.id === 'occasion') return;
    render();
  });

  $('msg').addEventListener('change', render);

  $('venue').addEventListener('change', () => {
    const map = getMapUrl();
    const mapView = $('mapview');

    if (mapView) {
      mapView.hidden = !map;
      if (map) mapView.src = `https://www.google.com/maps?q=${encodeURIComponent($('venue').value)}&output=embed`;
    }
  });

  document.addEventListener('langchange', () => {
    fillMessages();
    renderGuests();
    render();
  });

  $('year').textContent = new Date().getFullYear();

  renderGuests();
  render();
}

initialise();

