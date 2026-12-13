
'use strict';

/* Nimantrika Invitation Editor */

const params = new URLSearchParams(window.location.search);

const OCCASIONS = ['shaadi', 'engagement', 'birthday', 'inauguration'];

const DESIGN_BACKGROUNDS = {
  'royal-wedding': 'backgrounds/Shaadi_Card3.png',
  'classic-wedding': 'backgrounds/shaadi-1.jpg',
  'heritage-wedding': 'backgrounds/shaadi-2.jpg',
  'new-beginnings': 'backgrounds/Inaguration_1.jpg'
};

const OCCASION_BACKGROUNDS = {
  shaadi: 'backgrounds/Shaadi_Card3.png',
  engagement: 'backgrounds/shaadi-1.jpg',
  birthday: 'backgrounds/shaadi-2.jpg',
  inauguration: 'backgrounds/Inaguration_1.jpg'
};

const selectedDesign = params.get('design');
const selectedOccasion = params.get('occasion');

let occasion = OCCASIONS.includes(selectedOccasion)
  ? selectedOccasion
  : 'shaadi';

let swapped = false;
let guests = [];
let renderSequence = 0;
let aiSequence = 0;

const aiCache = new Map();
const imageCache = new Map();

const get = id => document.getElementById(id);

const safeText = value => String(value ?? '').trim();

const currentLanguage = () =>
  typeof lang === 'string' ? lang : 'hi';

const translate = key =>
  typeof t === 'function' ? t(key) : key;


/* =========================================
   GUEST STORAGE
========================================= */

function storageKey() {
  return `nimantrika_guests_${get('occasion').value}`;
}

function loadGuests() {
  try {
    const parsed = JSON.parse(
      localStorage.getItem(storageKey()) || '[]'
    );

    guests = Array.isArray(parsed)
      ? parsed.filter(item =>
          item &&
          typeof item.name === 'string' &&
          typeof item.phone === 'string'
        )
      : [];

  } catch {
    guests = [];
  }
}

function saveGuests() {
  try {
    localStorage.setItem(
      storageKey(),
      JSON.stringify(guests)
    );

    return true;

  } catch (error) {
    console.warn('Could not save guest list:', error);

    alert(
      'Guest list could not be saved. Please export your CSV.'
    );

    return false;
  }
}


/* =========================================
   BACKGROUND MANAGEMENT
========================================= */

function getBackgroundPath() {

  if (selectedDesign && DESIGN_BACKGROUNDS[selectedDesign]) {
    return DESIGN_BACKGROUNDS[selectedDesign];
  }

  return OCCASION_BACKGROUNDS[
    get('occasion').value
  ] || OCCASION_BACKGROUNDS.shaadi;
}

function loadBackground() {

  const path = getBackgroundPath();

  if (imageCache.has(path)) {
    return imageCache.get(path);
  }

  const promise = new Promise(resolve => {

    const image = new Image();

    image.onload = () => resolve(image);

    image.onerror = () => resolve(null);

    image.src = path;

  });

  imageCache.set(path, promise);

  return promise;
}


/* =========================================
   DATE FORMATTING
========================================= */

function dateValue(id) {

  const value = get(id)?.value;

  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date;
}

function formatDate(id, includeTime = true) {

  const date = dateValue(id);

  if (!date) return '';

  const locale = currentLanguage() === 'hi'
    ? 'hi-IN'
    : 'en-IN';

  const options = {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  };

  if (includeTime) {
    options.hour = 'numeric';
    options.minute = '2-digit';
  }

  return new Intl.DateTimeFormat(
    locale,
    options
  ).format(date);
}


/* =========================================
   AI NAME TRANSLITERATION
========================================= */

function originalName(id) {
  return safeText(get(id)?.value);
}

function displayName(id) {

  const original = originalName(id);

  if (!original) return '';

  const translated = aiCache.get(original);

  if (!translated) return original;

  if (currentLanguage() === 'hi') {
    return safeText(translated.hi) || original;
  }

  if (currentLanguage() === 'en') {
    return safeText(translated.en) || original;
  }

  return original;
}


/* =========================================
   INVITATION DETAILS
========================================= */

function getNames() {

  const first = displayName(
    swapped ? 'n2' : 'n1'
  );

  const second = displayName(
    swapped ? 'n1' : 'n2'
  );

  if (!['shaadi', 'engagement'].includes(
    get('occasion').value
  )) {
    return first;
  }

  return [first, second]
    .filter(Boolean)
    .join(` ${translate('and')} `);
}

function getOccasionLabel() {
  return translate(get('occasion').value);
}

function getMessage() {

  const selected = get('msg').value;

  if (selected === 'own') {
    return safeText(get('own').value) ||
      translate('ownDefault');
  }

  const key = `msg${selected}`;

  const template = translate(key);

  return String(template).replaceAll(
    '{n}',
    getNames() || translate('dear')
  );
}

function getMapUrl() {

  const entered = safeText(get('map').value);

  if (entered) {

    try {

      const url = new URL(entered);

      if (
        url.protocol === 'https:' ||
        url.protocol === 'http:'
      ) {
        return url.href;
      }

    } catch {}
  }

  const venue = safeText(get('venue').value);

  return venue
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`
    : '';
}


/* =========================================
   CANVAS UTILITIES
========================================= */

function makeCanvas() {

  const canvas = document.createElement('canvas');

  canvas.width = 1080;
  canvas.height = 1440;

  return canvas;
}

function drawBackground(ctx, image) {

  ctx.fillStyle = '#fff8ed';

  ctx.fillRect(0, 0, 1080, 1440);

  if (!image) return;

  const scale = Math.max(
    1080 / image.naturalWidth,
    1440 / image.naturalHeight
  );

  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;

  ctx.drawImage(
    image,
    (1080 - width) / 2,
    (1440 - height) / 2,
    width,
    height
  );
}

function wrapLines(ctx, text, maxWidth) {

  const words = String(text || '')
    .split(/\s+/)
    .filter(Boolean);

  const lines = [];

  let line = '';

  for (const word of words) {

    const candidate = line
      ? `${line} ${word}`
      : word;

    if (
      line &&
      ctx.measureText(candidate).width > maxWidth
    ) {
      lines.push(line);
      line = word;

    } else {
      line = candidate;
    }
  }

  if (line) lines.push(line);

  return lines;
}

function drawCenteredText(
  ctx,
  text,
  y,
  size,
  options = {}
) {

  const value = safeText(text);

  if (!value) return y;

  const maxWidth = options.maxWidth || 760;
  const color = options.color || '#76233d';

  const family =
    options.font || '"Tiro Devanagari Hindi", serif';

  const lineHeight =
    options.lineHeight || size * 1.55;

  ctx.font = `${options.weight || 400} ${size}px ${family}`;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;

  const lines = wrapLines(ctx, value, maxWidth);

  lines.forEach((line, index) => {

    ctx.fillText(
      line,
      540,
      y + index * lineHeight,
      maxWidth
    );

  });

  return y + lines.length * lineHeight;
}

function drawDivider(ctx, y) {

  ctx.save();

  ctx.strokeStyle = '#b18a54';
  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.moveTo(350, y);
  ctx.lineTo(730, y);

  ctx.stroke();

  ctx.fillStyle = '#a77c42';
  ctx.font = '26px serif';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillText('✦', 540, y);

  ctx.restore();
}


/* =========================================
   QR CODE GENERATION
========================================= */

function drawQR(ctx, url, top = 1040) {

  if (!url || typeof window.qrcode !== 'function') {
    return false;
  }

  try {

    const qr = window.qrcode(0, 'M');

    qr.addData(url);
    qr.make();

    const count = qr.getModuleCount();

    const cell = Math.max(
      2,
      Math.floor(210 / count)
    );

    const total = count * cell;

    const left = Math.round(
      (1080 - total) / 2
    );

    ctx.fillStyle = '#fffdf8';

    ctx.fillRect(
      left - 18,
      top - 18,
      total + 36,
      total + 36
    );

    ctx.fillStyle = '#20191b';

    for (let row = 0; row < count; row++) {

      for (let col = 0; col < count; col++) {

        if (qr.isDark(row, col)) {

          ctx.fillRect(
            left + col * cell,
            top + row * cell,
            cell,
            cell
          );

        }
      }
    }

    drawCenteredText(
      ctx,
      translate('scan'),
      top + total + 55,
      23,
      {
        color: '#76233d',
        maxWidth: 700
      }
    );

    return true;

  } catch (error) {

    console.warn('QR generation failed:', error);

    return false;
  }
}


/* =========================================
   COVER PAGE
========================================= */

async function paintCover(guestName = '') {

  const canvas = makeCanvas();

  const ctx = canvas.getContext('2d');

  const image = await loadBackground();

  drawBackground(ctx, image);

  let y = 440;

  const personalName =
    safeText(guestName) ||
    safeText(get('guestPreview').value);

  if (personalName) {

    y = drawCenteredText(
      ctx,
      personalName,
      y,
      32,
      { color: '#7b2941' }
    );

    y += 18;

  } else {

    y = drawCenteredText(
      ctx,
      translate('dear'),
      y,
      31
    );

    y += 15;
  }

  y = drawCenteredText(
    ctx,
    '✦',
    y,
    34,
    { color: '#a77c42' }
  );

  y += 22;

  y = drawCenteredText(
    ctx,
    getNames() || getOccasionLabel(),
    y,
    62,
    {
      color: '#641b35',
      maxWidth: 800,
      weight: 500
    }
  );

  y += 20;

  drawDivider(ctx, y);

  y += 55;

  y = drawCenteredText(
    ctx,
    getMessage(),
    y,
    31,
    {
      color: '#71384a',
      maxWidth: 750
    }
  );

  y += 34;

  const mainDate = formatDate('d2');

  if (mainDate) {

    y = drawCenteredText(
      ctx,
      mainDate,
      y,
      30,
      { color: '#641b35' }
    );

    y += 20;
  }

  const venue = displayName('venue');

  if (venue) {

    drawCenteredText(
      ctx,
      venue,
      Math.min(y + 5, 1190),
      27,
      { color: '#71384a' }
    );
  }

  return canvas;
}


/* =========================================
   EVENT DETAILS PAGE
========================================= */

async function paintProgram(guestName = '') {

  const canvas = makeCanvas();

  const ctx = canvas.getContext('2d');

  const image = await loadBackground();

  drawBackground(ctx, image);

  let y = 390;

  if (guestName) {

    y = drawCenteredText(
      ctx,
      guestName,
      y,
      30
    );

    y += 18;
  }

  y = drawCenteredText(
    ctx,
    getOccasionLabel(),
    y,
    31
  );

  y += 20;

  y = drawCenteredText(
    ctx,
    '✦',
    y,
    34,
    { color: '#a77c42' }
  );

  y += 35;

  const events = [];

  if (get('occasion').value === 'shaadi') {

    if (formatDate('d0')) {
      events.push([
        translate('mehndi'),
        formatDate('d0')
      ]);
    }

    if (formatDate('d1')) {
      events.push([
        translate('haldi'),
        formatDate('d1')
      ]);
    }
  }

  if (formatDate('d2')) {

    events.push([
      getOccasionLabel(),
      formatDate('d2')
    ]);
  }

  if (!events.length) {

    events.push([
      translate('date'),
      translate('ownDefault')
    ]);
  }

  for (const [title, date] of events) {

    y = drawCenteredText(
      ctx,
      title,
      y,
      38,
      { color: '#641b35' }
    );

    y += 8;

    y = drawCenteredText(
      ctx,
      date,
      y,
      27,
      { color: '#71384a' }
    );

    y += 42;

    drawDivider(ctx, y);

    y += 48;
  }

  const venue = displayName('venue');

  if (venue) {

    drawCenteredText(
      ctx,
      venue,
      Math.min(y, 1190),
      27,
      { color: '#71384a' }
    );
  }

  return canvas;
}


/* =========================================
   VENUE PAGE
========================================= */

async function paintVenue(guestName = '') {

  const canvas = makeCanvas();

  const ctx = canvas.getContext('2d');

  const image = await loadBackground();

  drawBackground(ctx, image);

  let y = 430;

  if (guestName) {

    y = drawCenteredText(
      ctx,
      guestName,
      y,
      29
    );

    y += 20;
  }

  y = drawCenteredText(
    ctx,
    translate('venue'),
    y,
    38,
    { color: '#641b35' }
  );

  y += 28;

  drawDivider(ctx, y);

  y += 65;

  const venue = displayName('venue');

  if (venue) {

    y = drawCenteredText(
      ctx,
      venue,
      y,
      37,
      {
        color: '#71384a',
        maxWidth: 760
      }
    );

    y += 22;
  }

  const date = formatDate('d2');

  if (date) {

    y = drawCenteredText(
      ctx,
      date,
      y,
      27,
      { color: '#71384a' }
    );

    y += 22;
  }

  const mapUrl = getMapUrl();

  if (mapUrl) {

    drawQR(
      ctx,
      mapUrl,
      Math.min(Math.max(y + 15, 890), 1080)
    );
  }

  return canvas;
}


/* =========================================
   BUILD INVITATION PAGES
========================================= */

async function buildCards(guestName = '') {

  const cards = [
    await paintCover(guestName)
  ];

  if (get('occasion').value === 'shaadi') {

    cards.push(
      await paintProgram(guestName)
    );
  }

  cards.push(
    await paintVenue(guestName)
  );

  return cards;
}


/* =========================================
   LIVE PREVIEW
========================================= */

async function renderPreview() {

  const sequence = ++renderSequence;

  const selected = get('occasion').value;

  get('secondNameField').hidden =
    !['shaadi', 'engagement'].includes(selected);

  get('swap').hidden =
    !['shaadi', 'engagement'].includes(selected);

  get('weddingDates').hidden =
    selected !== 'shaadi';

  get('customMessageField').hidden =
    get('msg').value !== 'own';

  await document.fonts.ready;

  await loadBackground();

  if (sequence !== renderSequence) return;

  const cards = await buildCards();

  if (sequence !== renderSequence) return;

  get('pages').replaceChildren(...cards);
}


/* =========================================
   MESSAGE OPTIONS
========================================= */

function fillMessageOptions() {

  const select = get('msg');

  const previous = select.value || '0';

  const options = [0, 1, 2, 3].map(index => {

    const template = String(
      translate(`msg${index}`) || ''
    ).replaceAll('{n}', '…');

    return new Option(
      template,
      String(index)
    );
  });

  options.push(
    new Option(
      translate('messageOwn'),
      'own'
    )
  );

  select.replaceChildren(...options);

  select.value = [
    '0', '1', '2', '3', 'own'
  ].includes(previous)
    ? previous
    : '0';

  get('customMessageField').hidden =
    select.value !== 'own';
}


/* =========================================
   DOWNLOAD UTILITIES
========================================= */

function canvasToBlob(canvas) {

  return new Promise((resolve, reject) => {

    canvas.toBlob(blob => {

      if (blob) {
        resolve(blob);
      } else {
        reject(
          new Error('Could not export invitation image.')
        );
      }

    }, 'image/png');

  });
}

function downloadBlob(blob, filename) {

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.setTimeout(
    () => URL.revokeObjectURL(url),
    1500
  );
}

function safeFilename(value) {

  return String(value || 'invitation')
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 45) || 'invitation';
}

async function downloadInvitation(guestName = '') {

  await document.fonts.ready;

  const cards = await buildCards(guestName);

  const base = safeFilename(
    getNames() || getOccasionLabel()
  );

  for (let index = 0; index < cards.length; index++) {

    const blob = await canvasToBlob(cards[index]);

    downloadBlob(
      blob,
      `nimantrika-${base}-${index + 1}.png`
    );

    if (index < cards.length - 1) {

      await new Promise(resolve =>
        window.setTimeout(resolve, 350)
      );
    }
  }
}


/* =========================================
   GUEST LIST UI
========================================= */

function renderGuestList() {

  const list = get('list');

  get('guestCount').textContent =
    `${guests.length} ${translate('guestCount')}`;

  if (!guests.length) {

    const empty = document.createElement('li');

    empty.className = 'guest-empty';

    empty.textContent = translate('noGuests');

    list.replaceChildren(empty);

    return;
  }

  const rows = guests.map((guest, index) => {

    const row = document.createElement('li');

    const label = document.createElement('span');

    label.textContent =
      `${guest.name} · +${guest.phone}`;

    const actions = document.createElement('div');

    const shareButton = document.createElement('button');

    shareButton.type = 'button';

    shareButton.textContent = translate('share');

    shareButton.addEventListener('click', () => {
      shareInvitationWithGuest(guest);
    });

    const removeButton = document.createElement('button');

    removeButton.type = 'button';

    removeButton.textContent = translate('remove');

    removeButton.addEventListener('click', () => {

      guests.splice(index, 1);

      saveGuests();

      renderGuestList();
    });

    actions.append(
      shareButton,
      removeButton
    );

    row.append(
      label,
      actions
    );

    return row;
  });

  list.replaceChildren(...rows);
}


/* =========================================
   ADD GUEST
========================================= */

function normalisePhone(value) {

  let phone = String(value || '')
    .replace(/\D/g, '')
    .replace(/^0+/, '');

  if (phone.length === 10) {
    phone = `91${phone}`;
  }

  return /^91\d{10}$/.test(phone)
    ? phone
    : '';
}

function addGuest() {

  const name = safeText(get('gname').value);

  const phone = normalisePhone(
    get('gphone').value
  );

  if (!name) {
    return alert(translate('noName'));
  }

  if (!phone) {
    return alert(translate('badPhone'));
  }

  const exists = guests.some(item =>
    item.name.toLowerCase() === name.toLowerCase() &&
    item.phone === phone
  );

  if (exists) {
    return alert(translate('guestExists'));
  }

  guests.push({
    name,
    phone
  });

  get('gname').value = '';
  get('gphone').value = '';

  saveGuests();

  renderGuestList();
}


/* =========================================
   EXPORT CSV
========================================= */

function exportGuestCSV() {

  if (!guests.length) {
    return alert(translate('noGuests'));
  }

  const quote = value =>
    `"${String(value).replace(/"/g, '""')}"`;

  const rows = [
    ['Name', 'Phone'],
    ...guests.map(item => [
      item.name,
      item.phone
    ])
  ];

  const csv =
    '\uFEFF' +
    rows.map(row =>
      row.map(quote).join(',')
    ).join('\r\n');

  downloadBlob(
    new Blob(
      [csv],
      { type: 'text/csv;charset=utf-8' }
    ),
    'nimantrika-guests.csv'
  );
}


/* =========================================
   WHATSAPP AND CARD SHARING
========================================= */

function invitationTextFor(guest) {

  return [
    `${guest.name}, ${getMessage()}`,
    formatDate('d2'),
    displayName('venue'),
    getMapUrl()
  ].filter(Boolean).join('\n');
}

async function shareInvitationWithGuest(guest) {

  const text = invitationTextFor(guest);

  try {

    const cards = await buildCards(guest.name);

    const files = await Promise.all(
      cards.map(async (canvas, index) => {

        const blob = await canvasToBlob(canvas);

        return new File(
          [blob],
          `nimantrika-invitation-${index + 1}.png`,
          { type: 'image/png' }
        );
      })
    );

    if (
      navigator.canShare &&
      navigator.canShare({ files }) &&
      navigator.share
    ) {

      await navigator.share({
        title: 'Nimantrika Invitation',
        text,
        files
      });

      return;
    }

  } catch (error) {

    if (error?.name === 'AbortError') return;

    console.warn(
      'Native invitation sharing unavailable:',
      error
    );
  }

  const whatsappUrl =
    `https://wa.me/${guest.phone}?text=${encodeURIComponent(text)}`;

  window.open(
    whatsappUrl,
    '_blank',
    'noopener,noreferrer'
  );
}


/* =========================================
   AI API INTEGRATION
========================================= */

async function requestNameTranslations() {

  const sequence = ++aiSequence;

  const inputValues = [
    ...new Set(
      ['n1', 'n2', 'venue']
        .map(originalName)
        .filter(Boolean)
    )
  ];

  const missing = inputValues.filter(
    value => !aiCache.has(value)
  );

  if (!missing.length) return;

  try {

    const response = await fetch('/api/names', {

      method: 'POST',

      headers: {
        'Content-Type': 'application/json'
      },

      body: JSON.stringify({
        texts: missing
      })

    });

    if (!response.ok) return;

    const results = await response.json();

    if (!Array.isArray(results)) return;

    results.forEach((result, index) => {

      if (result && typeof result === 'object') {

        aiCache.set(missing[index], {

          en: safeText(result.en),

          hi: safeText(result.hi),

          gender: result.gender || 'u'

        });
      }
    });

    if (sequence === aiSequence) {
      await renderPreview();
    }

  } catch (error) {

    console.warn(
      'Optional AI transliteration unavailable:',
      error
    );
  }
}


/* =========================================
   OCCASION CHANGE
========================================= */

function handleOccasionChange() {

  occasion = get('occasion').value;

  loadGuests();

  fillMessageOptions();

  renderGuestList();

  renderPreview();
}


/* =========================================
   EVENT LISTENERS
========================================= */

function bindEvents() {

  get('occasion').addEventListener(
    'change',
    handleOccasionChange
  );

  get('swap').addEventListener('click', () => {

    swapped = !swapped;

    renderPreview();
  });

  get('form').addEventListener('input', event => {

    if (event.target.id === 'occasion') return;

    renderPreview();
  });

  get('msg').addEventListener(
    'change',
    renderPreview
  );

  ['n1', 'n2', 'venue'].forEach(id => {

    get(id).addEventListener(
      'change',
      requestNameTranslations
    );

    get(id).addEventListener(
      'blur',
      requestNameTranslations
    );
  });

  get('add').addEventListener(
    'click',
    addGuest
  );

  get('exportGuests').addEventListener(
    'click',
    exportGuestCSV
  );

  get('download').addEventListener(
    'click',
    async () => {

      const button = get('download');

      button.disabled = true;

      try {

        await downloadInvitation();

      } catch (error) {

        console.error(
          'Invitation download failed:',
          error
        );

        alert(translate('downloadError'));

      } finally {

        button.disabled = false;
      }
    }
  );

  document.addEventListener(
    'langchange',
    () => {

      fillMessageOptions();

      renderGuestList();

      renderPreview();
    }
  );
}


/* =========================================
   INITIALISE EDITOR
========================================= */

async function initialiseEditor() {

  if (!OCCASIONS.includes(get('occasion').value)) {
    get('occasion').value = occasion;
  }

  if (OCCASIONS.includes(params.get('occasion'))) {
    get('occasion').value = params.get('occasion');
  }

  occasion = get('occasion').value;

  if (typeof applyLang === 'function') {
    applyLang();
  }

  fillMessageOptions();

  loadGuests();

  renderGuestList();

  bindEvents();

  get('year').textContent =
    new Date().getFullYear();

  await renderPreview();
}

initialiseEditor();

