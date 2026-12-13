
const $ = id => document.getElementById(id);

const T = {
  tag: [
    'हर खास पल की शुरुआत,<br>एक खूबसूरत निमंत्रण से।',
    'Every beautiful moment<br>begins with an invitation.',
    'Har khaas pal ki shuruaat,<br>ek khoobsurat nimantran se.'
  ],
  navTemplates: ['डिज़ाइन', 'Designs', 'Designs'],
  navHow: ['कैसे काम करता है', 'How it works', 'Kaise kaam karta hai'],
  navAbout: ['हमारे बारे में', 'Our story', 'Hamari kahani'],
  navCreate: ['निमंत्रण बनाएँ', 'Create invitation', 'Nimantran banayein'],
  heroEyebrow: ['हर निमंत्रण में थोड़ी कला', 'A LITTLE ART. A LOT OF HEART.', 'Har nimantran mein thodi kala'],
  heroSub: [
    'रिश्तों की गर्माहट और भारतीय परंपराओं की खूबसूरती — अब आपके अपने अंदाज़ में।',
    'The warmth of relationships and the beauty of Indian traditions, in your own style.',
    'Rishton ki garmahat aur Bharatiya paramparaon ki khoobsurati — aapke apne andaaz mein.'
  ],
  start: ['अपना निमंत्रण बनाएँ', 'Create your invitation', 'Apna nimantran banayein'],
  explore: ['डिज़ाइन देखें', 'Explore designs', 'Designs dekhein'],
  heroNote: ['बिना अकाउंट · आपके लिए बनाया गया', 'No account needed · Made with love', 'Bina account · Aapke liye banaya gaya'],
  heroBottom: ['आपके खास पलों के लिए', 'MADE FOR YOUR MOMENTS', 'Aapke khaas palon ke liye'],
  collectionEyebrow: ['अपना अवसर चुनें', 'FIND YOUR OCCASION', 'Apna avsar chunein'],
  pick: ['हर खुशी का अपना एक अंदाज़।', 'Every celebration has its own style.', 'Har khushi ka apna ek andaaz.'],
  collectionSub: [
    'एक अवसर चुनें। हम आपके निमंत्रण को यादगार बनाने में मदद करेंगे।',
    'Choose a celebration. We will help you make its invitation memorable.',
    'Ek avsar chunein. Hum aapka nimantran yaadgaar banane mein madad karenge.'
  ],
  shaadi: ['विवाह', 'Wedding', 'Shaadi'],
  engagement: ['सगाई', 'Engagement', 'Sagai'],
  birthday: ['जन्मदिन', 'Birthday', 'Birthday'],
  inauguration: ['उद्घाटन', 'Inauguration', 'Udghatan'],
  weddingDesc: ['दो दिलों का उत्सव', 'A celebration of two hearts', 'Do dilon ka jashn'],
  engagementDesc: ['हमेशा की शुरुआत', 'The beginning of forever', 'Hamesha ki shuruaat'],
  birthdayDesc: ['नई यादों का एक और साल', 'Another year, more memories', 'Nayi yaadon ka ek aur saal'],
  inaugurationDesc: ['एक खूबसूरत नई शुरुआत', 'A beautiful new beginning', 'Ek khoobsurat nayi shuruaat'],
  storyEyebrow: ['हर निमंत्रण के पीछे एक भावना', 'A THOUGHT BEHIND EVERY INVITATION', 'Har nimantran ke peeche ek bhavna'],
  whyTitle: ['निमंत्रण सिर्फ़ एक कार्ड नहीं,<br>एक एहसास है।', 'An invitation is more<br>than just a card.', 'Nimantran sirf ek card nahi,<br>ek ehsaas hai.'],
  whyText: [
    'हर उत्सव की शुरुआत अपनों को याद करने से होती है। Nimantrika उसी भावना को खूबसूरत डिजिटल निमंत्रण में बदलता है।',
    'Every celebration begins with remembering the people who matter. Nimantrika turns that feeling into a beautiful digital invitation.',
    'Har utsav ki shuruaat apnon ko yaad karne se hoti hai. Nimantrika usi bhavna ko khoobsurat digital nimantran mein badalta hai.'
  ],
  f1: ['आपकी भाषा, आपका अंदाज़', 'Your language, your style', 'Aapki bhasha, aapka andaaz'],
  f2: ['खूबसूरत कार्ड और लोकेशन QR', 'Beautiful cards and location QR', 'Khoobsurat card aur location QR'],
  f3: ['बिना लॉगिन, सीधे आपके डिवाइस पर', 'No login, right on your device', 'Bina login, seedha aapke device par'],
  storyLink: ['अपना कार्ड बनाएँ', 'Create your card', 'Apna card banayein'],
  how: ['तीन आसान कदम। एक यादगार निमंत्रण।', 'Three simple steps. One memorable invitation.', 'Teen aasan kadam. Ek yaadgaar nimantran.'],
  howEyebrow: ['बनाना आसान है', 'SIMPLE BY DESIGN', 'Banana aasan hai'],
  step1Title: ['अपना अवसर चुनें', 'Choose your occasion', 'Apna avsar chunein'],
  step2Title: ['अपने अंदाज़ में सजाएँ', 'Make it your own', 'Apne andaaz mein sajayein'],
  step3Title: ['अपनों तक पहुँचाएँ', 'Share with loved ones', 'Apnon tak pahunchayein'],
  s1: ['शादी, सगाई, जन्मदिन या कोई नई शुरुआत।', 'Wedding, engagement, birthday or a new beginning.', 'Shaadi, sagai, birthday ya koi nayi shuruaat.'],
  s2: ['नाम, तारीख, जगह और संदेश जोड़ें।', 'Add names, dates, venue and your message.', 'Naam, tareekh, jagah aur sandesh jodein.'],
  s3: ['डाउनलोड करें और WhatsApp पर साझा करें।', 'Download and share it on WhatsApp.', 'Download karein aur WhatsApp par share karein.'],
  closingEyebrow: ['आपका पल एक खूबसूरत शुरुआत का हकदार है', 'YOUR MOMENT DESERVES A BEAUTIFUL BEGINNING', 'Aapka pal ek khoobsurat shuruaat ka haqdar hai'],
  closingTitle: ['तो, किस खुशी का निमंत्रण है?', 'So, what are we celebrating?', 'Toh, kis khushi ka nimantran hai?'],
  footerText: ['हर रिश्ते के नाम, एक खूबसूरत निमंत्रण।', 'A beautiful invitation for every bond.', 'Har rishte ke naam, ek khoobsurat nimantran.'],

  backHome: ['होम पर वापस', 'Back to home', 'Home par wapas'],
  choose: ['एक डिज़ाइन चुनें। अपनी कहानी सजाएँ।', 'Choose a design. Make it yours.', 'Ek design chunein. Apni kahani sajayein.'],
  chooseSub: [
    'हर अवसर के लिए सोच-समझकर चुने गए डिज़ाइन। अपना पसंदीदा चुनें और उसे अपना बनाएँ।',
    'Thoughtfully selected designs for special occasions. Choose your favourite and make it yours.',
    'Har avsar ke liye chune gaye designs. Apna favourite chunein aur use apna banayein.'
  ],
  allDesigns: ['सभी डिज़ाइन', 'All designs', 'Sabhi designs'],
  templateRoyal: ['रॉयल बारात', 'The Royal Baraat', 'Royal Baraat'],
  templateRoyalSub: ['फूलों की सजावट · पारंपरिक · भव्य', 'Floral · Traditional · Grand', 'Floral · Traditional · Grand'],
  templateClassic: ['क्लासिक वचन', 'The Classic Vows', 'Classic Vows'],
  templateClassicSub: ['सादगी · गर्माहट · सदाबहार', 'Elegant · Warm · Timeless', 'Elegant · Warm · Timeless'],
  templateHeritage: ['हेरिटेज संग्रह', 'The Heritage Edit', 'Heritage Collection'],
  templateHeritageSub: ['कला · संस्कृति · समृद्ध', 'Artisan · Cultural · Rich', 'Artisan · Cultural · Rich'],
  templateNew: ['नई शुरुआत', 'New Beginnings', 'Nayi Shuruaat'],
  templateNewSub: ['सादगी · उत्सव · खुशियाँ', 'Minimal · Festive · Joyful', 'Minimal · Festive · Joyful'],
  emptyTitle: ['इस श्रेणी में अभी डिज़ाइन उपलब्ध नहीं हैं।', 'No designs available in this category yet.', 'Is category mein abhi designs nahi hain.'],
  emptySub: ['दूसरी श्रेणी चुनकर देखें।', 'Try another category.', 'Doosri category chunein.'],

  changeTemplate: ['डिज़ाइन बदलें', 'Change design', 'Design badlein'],
  editorEyebrow: ['आपका निमंत्रण स्टूडियो', 'YOUR INVITATION STUDIO', 'Aapka invitation studio'],
  editorTitle: ['आपका निमंत्रण, आपकी कहानी।', 'Your invitation, your story.', 'Aapka nimantran, aapki kahani.'],
  editorSub: ['अपनी जानकारी भरें और सामने अपने कार्ड को बनते हुए देखें।', 'Fill in your details and watch your card take shape.', 'Apni details bharein aur card ko bante hue dekhein.'],
  savedLocally: ['इस डिवाइस पर सेव', 'Saved on this device', 'Is device par saved'],
  detailsTitle: ['समारोह की जानकारी', 'Event details', 'Samaroh ki details'],
  detailsSub: ['वे जानकारियाँ जो इसे आपका बनाएँ।', 'The details that make it yours.', 'Woh details jo ise aapka banayein.'],
  occasion: ['अवसर', 'Occasion', 'Avsar'],
  name1: ['पहला नाम', 'First name', 'Pehla naam'],
  name2: ['दूसरा नाम', 'Second name', 'Doosra naam'],
  swap: ['⇄ नाम बदलें', '⇄ Swap names', '⇄ Naam badlein'],
  mehndi: ['मेहंदी', 'Mehndi', 'Mehndi'],
  haldi: ['हल्दी', 'Haldi', 'Haldi'],
  date: ['तारीख और समय', 'Date and time', 'Tareekh aur samay'],
  venue: ['स्थान', 'Venue', 'Venue'],
  map: ['Google Maps लिंक (वैकल्पिक)', 'Google Maps link (optional)', 'Google Maps link (optional)'],
  message: ['निमंत्रण संदेश', 'Invitation message', 'Nimantran sandesh'],
  own: ['अपना संदेश लिखें', 'Write your own', 'Apna sandesh likhein'],
  guestPersonal: ['मेहमान का नाम', 'Guest personalisation', 'Mehmaan ka naam'],
  guestPersonalSub: ['हर मेहमान के लिए कार्ड को व्यक्तिगत बनाएँ।', 'Personalise a card for each guest.', 'Har mehmaan ke liye card personalise karein.'],
  guestName: ['मेहमान का नाम (वैकल्पिक)', 'Guest name (optional)', 'Mehmaan ka naam (optional)'],
  phone: ['मोबाइल नंबर', 'Mobile number', 'Mobile number'],
  guests: ['मेहमान सूची', 'Guest list', 'Mehmaan suchi'],
  guestListSub: ['अपनी सूची इस डिवाइस पर व्यवस्थित रखें।', 'Keep your invitees organised on this device.', 'Apni list is device par rakhein.'],
  add: ['मेहमान जोड़ें +', 'Add guest +', 'Mehmaan jodein +'],
  exportGuests: ['CSV डाउनलोड करें ↓', 'Export CSV ↓', 'CSV download karein ↓'],
  livePreview: ['लाइव प्रीव्यू', 'LIVE PREVIEW', 'LIVE PREVIEW'],
  previewHint: ['लिखते ही डिज़ाइन अपडेट होगा', 'Your design updates as you type', 'Likhte hi design update hoga'],
  readyTitle: ['आपका निमंत्रण तैयार है?', 'Your invitation is ready?', 'Aapka nimantran taiyaar hai?'],
  readySub: ['अपना निमंत्रण अच्छी क्वालिटी में डाउनलोड करें।', 'Download your invitation as a high-quality image.', 'Apna invitation high-quality image mein download karein.'],
  download: ['कार्ड डाउनलोड करें', 'Download invitation', 'Card download karein'],
  privacyNote: ['आपकी जानकारी और मेहमान सूची इसी ब्राउज़र में रहती है।', 'Your details and guest list stay in this browser. No account required.', 'Aapki details aur guest list isi browser mein rehti hai.'],
  dateLabel: ['तारीख', 'Date', 'Tareekh'],
  scan: ['रास्ता देखने के लिए QR स्कैन करें', 'Scan for directions', 'Raasta dekhne ke liye QR scan karein'],
  dear: ['प्रिय अतिथि', 'Dear Guest', 'Priya Atithi'],
  and: ['और', '&', 'aur'],
  share: ['साझा करें', 'Share', 'Share karein'],
  remove: ['हटाएँ', 'Remove', 'Hatayein'],
  noGuests: ['अभी कोई मेहमान नहीं जोड़ा गया।', 'No guests added yet.', 'Abhi koi mehmaan nahi joda gaya.'],
  guestCount: ['मेहमान', 'guests', 'mehmaan'],
  ownDefault: ['आपकी उपस्थिति हमारे लिए अनमोल होगी।', 'Your presence would mean the world to us.', 'Aapki upasthiti hamare liye anmol hogi.'],
  msg0: ['{n} के शुभ अवसर पर आप सादर आमंत्रित हैं।', 'You are cordially invited to celebrate {n}.', '{n} ke shubh avsar par aap sadar aamantrit hain.'],
  msg1: ['आपकी उपस्थिति इस खुशी को और खास बनाएगी।', 'Your presence will make this celebration even more special.', 'Aapki upasthiti is khushi ko aur khaas banayegi.'],
  msg2: ['आइए, मिलकर इस यादगार पल का जश्न मनाएँ।', 'Join us as we celebrate this memorable occasion together.', 'Aaiye, milkar is yaadgaar pal ka jashn manayein.'],
  msg3: ['हमारी खुशी में शामिल होकर हमें अपना आशीर्वाद दें।', 'Join our celebration and bless us with your presence.', 'Hamari khushi mein shamil hokar humein aashirwad dein.'],
  messageOwn: ['अपना संदेश लिखें…', 'Write your own message…', 'Apna sandesh likhein…'],
  noName: ['कृपया नाम भरें।', 'Please enter a name.', 'Kripya naam bharein.'],
  badPhone: ['सही 10 अंकों का मोबाइल नंबर भरें।', 'Enter a valid 10-digit mobile number.', 'Sahi 10 digit mobile number bharein.'],
  guestExists: ['यह मेहमान पहले से सूची में है।', 'This guest is already on your list.', 'Yeh guest pehle se list mein hai.'],
  downloadError: ['कार्ड डाउनलोड नहीं हो पाया। कृपया दोबारा कोशिश करें।', 'Could not create the card. Please try again.', 'Card download nahi ho paya. Dobara koshish karein.']
};

let lang = 'hi';

try {
  const saved = localStorage.getItem('lang');
  if (['hi', 'en', 'hl'].includes(saved)) lang = saved;
} catch {}

const li = () => ['hi', 'en', 'hl'].indexOf(lang);
const t = key => T[key]?.[li()] ?? key;

function applyLang() {
  document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';

  document.querySelectorAll('[data-t]').forEach(element => {
    const value = t(element.dataset.t);
    if (element.dataset.t === 'tag' || element.dataset.t === 'whyTitle') {
      element.innerHTML = value;
    } else {
      element.textContent = value;
    }
  });

  const languageSelect = $('lang');
  if (languageSelect) languageSelect.value = lang;

  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

const languageSelect = $('lang');

if (languageSelect) {
  languageSelect.value = lang;
  languageSelect.addEventListener('change', () => {
    const next = languageSelect.value;
    if (!['hi', 'en', 'hl'].includes(next)) return;

    lang = next;
    try {
      localStorage.setItem('lang', lang);
    } catch {}
    applyLang();
  });
}
