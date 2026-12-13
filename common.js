const $ = id => document.getElementById(id);
const T = { // [Hindi, English, Hinglish]
  tag: ['अपनों को बुलाइए, अपने अंदाज़ में।', 'Invite your loved ones, your way.', 'Apno ko bulaiye, apne andaaz mein.'],
  custom: ['टेम्पलेट चुनें', 'Customise template', 'Customise template'],
  choose: ['टेम्पलेट चुनिए', 'Choose a template', 'Template chuniye'],
  occasion: ['अवसर', 'Occasion', 'Occasion'],
  shaadi: ['विवाह', 'Wedding', 'Shaadi'], birthday: ['जन्मदिन', 'Birthday', 'Birthday'],
  engagement: ['सगाई', 'Engagement', 'Sagai'], inauguration: ['उद्घाटन', 'Inauguration', 'Udghatan'],
  name1: ['नाम', 'Name', 'Naam'], name2: ['दूसरा नाम', 'Second name', 'Doosra naam'],
  swap: ['नाम उलटें', 'Swap names', 'Naam ulte karein'],
  mehndi: ['मेहंदी', 'Mehndi', 'Mehndi'], haldi: ['हल्दी', 'Haldi', 'Haldi'],
  date: ['तारीख और समय', 'Date and time', 'Date aur time'],
  venue: ['स्थान', 'Venue', 'Venue'],
  map: ['गूगल मैप लिंक (वैकल्पिक)', 'Google Maps link (optional)', 'Google Maps link (optional)'],
  message: ['संदेश', 'Message', 'Message'], own: ['खुद लिखें', 'Write my own', 'Khud likhein'],
  download: ['कार्ड डाउनलोड करें', 'Download card', 'Card download karein'],
  guests: ['मेहमान सूची', 'Guest list', 'Guest list'],
  phone: ['मोबाइल', 'Mobile', 'Mobile'], add: ['जोड़ें', 'Add', 'Jodein'],
  share: ['कार्ड भेजें', 'Share card', 'Card bhejein'], remove: ['हटाएँ', 'Remove', 'Hatayein'],
  scan: ['रास्ता देखने के लिए स्कैन करें', 'Scan for directions', 'Location ke liye scan karein'],
  dear: ['प्रिय अतिथि', 'Dear Guest', 'Priya Atithi'], and: ['और', '&', 'aur']
};
let lang = 'hl';
try { lang = localStorage.getItem('lang') || 'hl'; } catch {}
const li = () => ['hi', 'en', 'hl'].indexOf(lang);
const t = key => T[key][li()];
function applyLang() {
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
  document.dispatchEvent(new Event('langchange'));
}
$('lang').value = lang;
$('lang').onchange = () => {
  lang = $('lang').value;
  try { localStorage.setItem('lang', lang); } catch {}
  applyLang();
};
