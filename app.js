let guests = [];
try { guests = JSON.parse(localStorage.getItem('guests')) || []; } catch {}

function save() {
  try { localStorage.setItem('guests', JSON.stringify(guests)); }
  catch { alert('List save nahi hui. CSV save kar lijiye.'); }
  render();
}

function addGuest(name, phone, group) {
  name = (name || '').trim();
  let num = (phone || '').replace(/\D/g, '').replace(/^0+/, '');
  if (num.length === 10) num = '91' + num;
  if (!name || num.length < 11) return false;
  if (guests.some(g => g.phone === num && g.name === name)) return false;
  guests.push({ name, phone: num, group: (group || '').trim() });
  return true;
}

function button(text, onClick) {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = onClick;
  return b;
}

const cardBlob = () => new Promise(r => $('card').toBlob(r, 'image/png'));

async function shareCard(g) {
  await drawCard(g.name);
  const file = new File([await cardBlob()], 'invite.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch {}
  } else download(file, `${g.name}.png`);
}

function download(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function render() {
  $('count').textContent = `Kul guest: ${guests.length}`;
  $('list').replaceChildren(...guests.map((g, i) => {
    const li = document.createElement('li');
    li.append(`${g.name}, +${g.phone} ${g.group}`, document.createElement('br'),
      button('Card share', () => shareCard(g)),
      button('WhatsApp message', () => {
        const text = $('message').value.replaceAll('{name}', g.name);
        window.open(`https://wa.me/${g.phone}?text=${encodeURIComponent(text)}`, '_blank');
      }),
      button('Hatayein', () => { guests.splice(i, 1); save(); }));
    return li;
  }));
}

$('add').onclick = () => {
  if (!addGuest($('gname').value, $('gphone').value, $('ggroup').value))
    return alert('Naam aur sahi number daalein (ya guest pehle se hai).');
  $('gname').value = $('gphone').value = '';
  save();
};

$('csv').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  // Simple CSV: naam ke andar comma nahi hona chahiye
  for (const row of (await file.text()).split(/\r?\n/)) addGuest(...row.split(','));
  save();
  e.target.value = '';
};

$('export').onclick = () => {
  const clean = v => v.replace(/,/g, ' ').replace(/^[=+\-@]+/, '');
  const csv = guests.map(g => [clean(g.name), g.phone, clean(g.group)].join(',')).join('\n');
  download(new Blob(['\ufeff' + csv], { type: 'text/csv' }), 'guests.csv');
};

$('ai').onclick = async () => {
  $('ai').disabled = true;
  try {
    const res = await fetch('/api/message', {
      method: 'POST',
      body: JSON.stringify({ occasion: $('occasion').value, lang: $('lang').value, title: $('title').value })
    });
    if (!res.ok) throw new Error();
    const list = await res.json();
    $('options').replaceChildren(...list.map(t =>
      button(t, () => { $('message').value = t; drawCard(); })));
  } catch {
    alert('AI abhi available nahi hai. Message khud likh lijiye.');
  }
  $('ai').disabled = false;
};

$('download').onclick = async () => {
  await drawCard();
  download(await cardBlob(), 'invite.png');
};

['occasion', 'lang', 'title', 'date', 'venue', 'message']
  .forEach(id => $(id).addEventListener('input', () => drawCard()));
render();
drawCard();
