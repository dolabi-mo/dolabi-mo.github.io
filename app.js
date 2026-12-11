/* دولابي — the real app. No framework, no network: everything lives on the device. */

/* ------------------------------------------------------------------ */
/* data                                                               */
/* ------------------------------------------------------------------ */

const CATS = [
  { id: 'top', label: 'علوي', hint: 'تيشيرت، قميص، بلوزة' },
  { id: 'bottom', label: 'سفلي', hint: 'بنطلون، جيبة، شورت' },
  { id: 'dress', label: 'فستان أو طقم', hint: 'قطعة كاملة' },
  { id: 'outer', label: 'جاكيت', hint: 'حاجة فوق الهدوم' },
  { id: 'shoes', label: 'حذاء', hint: 'كوتشي، صندل، بوت' }
];

const COLORS = [
  { id: 'white', label: 'أبيض', hex: '#f6f3ee' },
  { id: 'beige', label: 'بيج', hex: '#e2d3b9' },
  { id: 'brown', label: 'بني', hex: '#8a6449' },
  { id: 'black', label: 'أسود', hex: '#2a2526' },
  { id: 'grey', label: 'رمادي', hex: '#a3a0a1' },
  { id: 'navy', label: 'كحلي', hex: '#2f3d5c' },
  { id: 'blue', label: 'أزرق', hex: '#5c7fbf' },
  { id: 'green', label: 'أخضر', hex: '#6d8a63' },
  { id: 'red', label: 'أحمر', hex: '#b8453f' },
  { id: 'pink', label: 'وردي', hex: '#dda2a8' },
  { id: 'yellow', label: 'أصفر', hex: '#dcc16a' },
  { id: 'orange', label: 'برتقالي', hex: '#d07a44' },
  { id: 'multi', label: 'مطبّع', hex: '#8f8377' }
];

const WARMS = [
  { id: 1, label: 'حر' },
  { id: 2, label: 'وسط' },
  { id: 3, label: 'برد' }
];

/* الشياكة: ١ كاجوال، ٢ سيمي كلاسيك، ٣ كلاسيك */
const STYLES = [
  { id: 'casual', label: 'كاجوال', f: 1 },
  { id: 'smart', label: 'سيمي كلاسيك', f: 2 },
  { id: 'classic', label: 'كلاسيك', f: 3 }
];

/* المناسبات: أقل وأعلى شياكة مقبولة، وملاحظات على اللون */
const OCCASIONS = [
  { id: 'everyday', label: 'كل يوم', min: 1, max: 2 },
  { id: 'work', label: 'شغل', min: 2, max: 3 },
  { id: 'out', label: 'خروج', min: 2, max: 3 },
  { id: 'wedding', label: 'فرح', min: 3, max: 3 },
  { id: 'interview', label: 'إنترفيو', min: 3, max: 3 }
];

const COOLDOWN = 3;
const NEUTRAL = ['white', 'beige', 'black', 'grey', 'navy', 'brown'];
const OWNER = 'محمد';

const catLabel = (id) => (CATS.find((c) => c.id === id) || {}).label || '';
const colorOf = (id) => COLORS.find((c) => c.id === id) || COLORS[0];
const warmLabel = (id) => (WARMS.find((w) => w.id === id) || {}).label || '';
const isNeutral = (id) => NEUTRAL.includes(id);
const styleOf = (id) => STYLES.find((style) => style.id === id) || STYLES[1];
const occasionOf = (id) => OCCASIONS.find((occasion) => occasion.id === id) || OCCASIONS[0];
const formalityOf = (item) => ([1, 2, 3].includes(Number(item.f)) ? Number(item.f) : 2);

/* كل ستايل عايز مستوى شياكة معين في كل نوع قطعة */
const STYLE_NEEDS = {
  casual: { top: 1, bottom: 1, shoes: 1, outer: 1, dress: 1 },
  smart: { top: 2, bottom: 2, shoes: 2, outer: 2, dress: 2 },
  classic: { top: 3, bottom: 3, shoes: 3, outer: 3, dress: 3 }
};

/* الناقص في الدولاب عشان المناسبة دي تشتغل صح */
function occasionGaps(items, occasion) {
  const occ = occasionOf(occasion);
  const gaps = [];
  const formal = items.filter((item) => formalityOf(item) >= occ.min);
  if (occ.min >= 3 && !formal.length) gaps.push('حاجة رسمية (كلاسيك)');
  if (occ.id === 'work' && !items.some((item) => formalityOf(item) >= 2)) gaps.push('حاجة سيمي كلاسيك على الأقل');
  if (!items.some((item) => item.c === 'shoes')) gaps.push('حذاء');
  if (!items.some((item) => item.c === 'top' || item.c === 'dress')) gaps.push('قطعة علوية');
  if (!items.some((item) => item.c === 'bottom' || item.c === 'dress')) gaps.push('قطعة سفلية');
  return gaps;
}

/* قد إيه القطعة دي ماشية مع الستايل والمناسبة اللي اتختاروا */
function situationScore(item, style, occasion) {
  const f = formalityOf(item);
  const need = (STYLE_NEEDS[styleOf(style).id] || STYLE_NEEDS.smart)[item.c] || 2;
  const occ = occasionOf(occasion);
  const distance = Math.abs(f - need);
  const weight = item.c === 'outer' || item.c === 'dress' ? 3 : 6;
  let value = -distance * weight;
  if (distance === 2) value -= 16;
  if (f < occ.min) value -= (occ.min - f) * (occ.min >= 3 ? 18 : 9);
  if (f > occ.max) value -= (f - occ.max) * 3;
  if (occ.id === 'interview') {
    if (isNeutral(item.l)) value += 2.6;
    if (['red', 'pink', 'yellow', 'orange', 'multi', 'green'].includes(item.l)) value -= 5;
  }
  if (occ.id === 'wedding') {
    if (['black', 'navy', 'beige', 'brown'].includes(item.l)) value += 1.8;
    if (item.l === 'multi') value -= 2;
    if (item.c === 'dress') value += 3;
  }
  if (occ.id === 'out' && !isNeutral(item.l)) value += 1.2;
  if (occ.id === 'everyday' && f === 1) value += 1.2;
  return value;
}

function today() {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

const daysSince = (day) => (day ? today() - day : -1);

function agoText(day) {
  const n = daysSince(day);
  if (n < 0) return 'لسه متلبستش';
  if (n === 0) return 'اتلبست النهارده';
  if (n === 1) return 'اتلبست إمبارح';
  if (n === 2) return 'اتلبست من يومين';
  if (n <= 10) return `اتلبست من ${n} أيام`;
  return 'اتلبست من مدة';
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'صباح الخير';
  if (h < 17) return 'نهارك سعيد';
  return 'مساء الخير';
}

function todayLine() {
  try {
    return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
  } catch (error) {
    return '';
  }
}

/* ------------------------------------------------------------------ */
/* storage                                                            */
/* ------------------------------------------------------------------ */

const DB_NAME = 'dolabi';
const DB_VERSION = 1;
let dbPromise = null;

function db() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, DB_VERSION);
    open.onupgradeneeded = () => {
      const database = open.result;
      if (!database.objectStoreNames.contains('items')) database.createObjectStore('items', { keyPath: 'i' });
      if (!database.objectStoreNames.contains('photos')) database.createObjectStore('photos', { keyPath: 'i' });
      if (!database.objectStoreNames.contains('state')) database.createObjectStore('state', { keyPath: 'k' });
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
  return dbPromise;
}

function ask(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function all(store) {
  const database = await db();
  return ask(database.transaction(store).objectStore(store).getAll());
}

async function put(store, value) {
  const database = await db();
  return ask(database.transaction(store, 'readwrite').objectStore(store).put(value));
}

async function drop(store, key) {
  const database = await db();
  return ask(database.transaction(store, 'readwrite').objectStore(store).delete(key));
}

async function readState(key, fallback) {
  const database = await db();
  const row = await ask(database.transaction('state').objectStore('state').get(key));
  return row ? row.v : fallback;
}

async function writeState(key, value) {
  return put('state', { k: key, v: value });
}

/* ------------------------------------------------------------------ */
/* photos                                                             */
/* ------------------------------------------------------------------ */

const FULL_MAX = 1400;
const THUMB_MAX = 420;

function loadImage(file) {
  if (window.createImageBitmap) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => loadImageElement(file));
  }
  return loadImageElement(file);
}

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    image.src = url;
  });
}

function draw(source, max, quality) {
  const width = source.width || source.naturalWidth;
  const height = source.height || source.naturalHeight;
  const scale = Math.min(1, max / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) return Promise.resolve(null);
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

async function processPhoto(file) {
  const image = await loadImage(file);
  const full = await draw(image, FULL_MAX, 0.85);
  const thumb = await draw(image, THUMB_MAX, 0.8);
  if (image.close) image.close();
  return { full, thumb };
}

const urls = new Map();

function photoUrl(id, kind) {
  const entry = S.photos.get(id);
  if (!entry) return '';
  const key = `${id}:${kind}`;
  if (urls.has(key)) return urls.get(key);
  const blob = kind === 'full' ? entry.full || entry.thumb : entry.thumb || entry.full;
  if (!blob) return '';
  const url = URL.createObjectURL(blob);
  urls.set(key, url);
  return url;
}

function forgetPhoto(id) {
  ['full', 'thumb'].forEach((kind) => {
    const key = `${id}:${kind}`;
    if (urls.has(key)) {
      URL.revokeObjectURL(urls.get(key));
      urls.delete(key);
    }
  });
}

/* ------------------------------------------------------------------ */
/* the outfit engine                                                  */
/* ------------------------------------------------------------------ */

function fitScore(item, weather, avoid) {
  const gap = daysSince(item.d);
  let value = Math.random() * 1.6;
  if (item.w === weather) value += 7;
  else if (Math.abs(item.w - weather) === 1) value += 2;
  else value -= 6;
  if (gap < 0) value += 5;
  else if (gap >= COOLDOWN) value += 6;
  else value -= (COOLDOWN - gap) * 6;
  if (avoid.includes(item.i)) value -= 8;
  return value;
}

function pairScore(a, b) {
  const na = isNeutral(a.l);
  const nb = isNeutral(b.l);
  if (na && nb) return a.l === b.l ? 4 : 5;
  if (na || nb) return 4;
  if (a.l === b.l) return 2;
  if (a.l === 'multi' || b.l === 'multi') return 0;
  return -7;
}

function outfitScore(outfit, weather, avoid, style, occasion) {
  let total = outfit.reduce(
    (sum, item) => sum + fitScore(item, weather, avoid) + situationScore(item, style, occasion),
    0
  );
  for (let a = 0; a < outfit.length; a += 1) {
    for (let b = a + 1; b < outfit.length; b += 1) total += pairScore(outfit[a], outfit[b]);
  }
  if (weather === 3 && !outfit.some((item) => item.c === 'outer')) total -= 6;
  if (weather === 1 && outfit.some((item) => item.c === 'outer')) total -= 5;
  const occ = occasionOf(occasion);
  if (occ.id === 'wedding' || occ.id === 'interview') {
    if (!outfit.some((item) => item.c === 'shoes')) total -= 8;
    if (!outfit.some((item) => formalityOf(item) >= 3)) total -= 10;
  }
  if (occ.id === 'work' && !outfit.some((item) => formalityOf(item) >= 2)) total -= 6;
  return total;
}

function shapeOf(items) {
  const of = (c) => items.filter((item) => item.c === c);
  const tops = of('top');
  const bottoms = of('bottom');
  const dresses = of('dress');
  const outers = of('outer');
  const shoes = of('shoes');

  const bases = [];
  dresses.forEach((dress) => bases.push([dress]));
  tops.forEach((top) => bottoms.forEach((bottom) => bases.push([top, bottom])));

  const shapes = [];
  bases.forEach((base) => {
    /* one pair of shoes per outfit, never two */
    const feet = shoes.length ? shoes : [null];
    feet.forEach((shoe) => {
      shapes.push(shoe ? [...base, shoe] : [...base]);
      outers.forEach((outer) => shapes.push(shoe ? [...base, outer, shoe] : [...base, outer]));
    });
  });
  return shapes;
}

function suggest(items, weather, avoid, style, occasion) {
  const shapes = shapeOf(items);
  if (!shapes.length) return null;
  const step = shapes.length > 400 ? Math.ceil(shapes.length / 400) : 1;
  const sample = step > 1 ? shapes.filter((_, index) => index % step === 0) : shapes;
  let winner = null;
  let best = -Infinity;
  sample.forEach((shape) => {
    const value = outfitScore(shape, weather, avoid, style, occasion);
    if (value > best) {
      best = value;
      winner = shape;
    }
  });
  return winner;
}

function reasons(outfit, weather, style, occasion) {
  const out = [];
  const occ = occasionOf(occasion);
  const names = outfit.filter((item) => item.c !== 'shoes').map((item) => item.n);
  const main = names.slice(0, 2).join(' و ') || outfit[0].n;
  const meetsBar = Math.max(...outfit.map(formalityOf)) >= occ.min;
  if (!meetsBar) {
    out.push(`مفيش في دولابك حاجة رسمية كفاية لل${occ.label}، دي أقرب حاجة`);
  } else if (occ.id === 'everyday') {
    out.push(`${main} مناسبين للبس اليومي`);
  } else if (occ.id === 'work') {
    out.push(`${main} شكلهم مرتب للشغل`);
  } else if (occ.id === 'out') {
    out.push(`${main} شكلهم حلو للخروج`);
  } else if (occ.id === 'wedding') {
    out.push(`${main} شكلهم رسمي للفرح`);
  } else if (occ.id === 'interview') {
    out.push(`${main} بألوان هادية، مناسبة للإنترفيو`);
  }
  const styleLine = {
    casual: 'كاجوال على راحتك، حاجات سهلة وخفيفة',
    smart: 'سيمي كلاسيك: مرتب من غير رسمية زيادة',
    classic: 'كلاسيك: شكل رسمي وهادي'
  }[styleOf(style).id] || 'الستايل زي ما اختارت';
  out.push(styleLine);

  const cold = outfit.some((item) => item.c === 'outer');
  if (weather === 3 && cold) out.push('الجاكيت مع الجو ده مش رفاهية');
  if (weather === 1) out.push('كله خفيف على الجو الحر');
  if (weather === 2) out.push('دفا الهدوم مناسب لجو النهارده');
  const fresh = outfit.filter((item) => daysSince(item.d) >= COOLDOWN);
  if (fresh.length === outfit.length) {
    const longest = Math.max(...outfit.map((item) => daysSince(item.d)).filter((n) => n >= 0), 0);
    if (longest > 0) out.push(`مش لبستها من ${longest} أيام`);
  } else {
    const never = outfit.filter((item) => daysSince(item.d) < 0);
    if (never.length) out.push(`${never.length} حاجات لسه جديدة ومتلبستش`);
  }
  if (outfit.filter((item) => isNeutral(item.l)).length >= 2) out.push('الألوان ماشية مع بعض');
  return out.slice(0, 3);
}

/* ------------------------------------------------------------------ */
/* state                                                              */
/* ------------------------------------------------------------------ */

const S = {
  ready: false,
  items: [],
  photos: new Map(),
  weather: 2,
  style: 'smart',
  occasion: 'everyday',
  lastStyle: 2,
  view: 'today',
  outfit: null,
  openId: null,
  swapIndex: null,
  confirmDelete: false,
  filter: 'all',
  draft: { photo: null, cat: null, color: 'black', warm: 2, name: '' },
  queue: [],
  qTotal: 0,
  qSaved: 0,
  busy: false,
  error: '',
  tipDismissed: false,
  installEvent: null
};

const emptyDraft = () => ({ photo: null, cat: null, color: 'black', warm: 2, f: S.lastStyle || 2, name: '' });
const queueMode = () => S.queue.length > 0;
const queuePos = () => S.qTotal - S.queue.length + 1;

const app = document.getElementById('app');
const sheetRoot = document.getElementById('sheet-root');
const toastEl = document.getElementById('toast');
const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ------------------------------------------------------------------ */
/* icons                                                              */
/* ------------------------------------------------------------------ */

const ICON = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.1"/><path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5"/></svg>',
  hanger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.4a2.15 2.15 0 1 1 2.15-2.15"/><path d="M12 7.4v1.7"/><path d="M12 9.1 3.7 15a1.45 1.45 0 0 0 .82 2.6h14.96A1.45 1.45 0 0 0 20.3 15L12 9.1Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 8.5v7M8.5 12h7"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.8h2.9l1.3-2h6.6l1.3 2h2.9a1 1 0 0 1 1 1v8.2a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1V9.8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.4" r="3.2"/></svg>',
  album: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.6" y="5.2" width="16.8" height="13.6" rx="2.4"/><path d="M3.9 16.2l4.3-4.1 3.6 3.4 3-2.7 5.3 4.6"/><circle cx="9" cy="9.6" r="1.2"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15.5V3.9M8.6 7.3 12 3.9l3.4 3.4"/><path d="M5.5 12.6v6.3a1.2 1.2 0 0 0 1.2 1.2h10.6a1.2 1.2 0 0 0 1.2-1.2v-6.3"/></svg>'
};

/* ------------------------------------------------------------------ */
/* small helpers                                                      */
/* ------------------------------------------------------------------ */

const esc = (value) =>
  String(value == null ? '' : value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

function toast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('is-on');
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => toastEl.classList.remove('is-on'), 2600);
}

function vibrate(pattern) {
  if (navigator.vibrate) {
    try { navigator.vibrate(pattern); } catch (error) { /* not supported */ }
  }
}

function photoMarkup(item, kind) {
  const url = photoUrl(item.i, kind === 'tile' ? 'thumb' : kind === 'row' ? 'thumb' : 'full');
  const colour = colorOf(item.l).hex;
  if (url) return `<img class="dl-photo dl-photo-${kind}" src="${url}" alt="" loading="lazy" decoding="async">`;
  return `<div class="dl-photo dl-photo-${kind} dl-swatch" style="background-color:${colour}"></div>`;
}

const hasBase = () =>
  S.items.some((item) => item.c === 'dress') ||
  (S.items.some((item) => item.c === 'top') && S.items.some((item) => item.c === 'bottom'));

const isWornToday = () => Boolean(S.outfit && S.outfit.length && S.outfit.every((item) => item.d === today()));

/* ------------------------------------------------------------------ */
/* render: shell                                                      */
/* ------------------------------------------------------------------ */

function tabsMarkup() {
  const tabs = [
    { id: 'today', label: 'النهارده', icon: ICON.sun },
    { id: 'closet', label: 'الدولاب', icon: ICON.hanger },
    { id: 'add', label: 'ضيف حاجة', icon: ICON.plus }
  ];
  return `<nav class="dl-nav" aria-label="أقسام التطبيق"><div class="dl-nav-inner">${tabs
    .map((tab) => `<button type="button" class="dl-tab${tab.id === 'add' ? ' dl-tab-add' : ''}" data-act="tab" data-tab="${tab.id}" ${S.view === tab.id ? 'aria-current="page"' : ''}>${tab.icon}<span>${tab.label}</span></button>`)
    .join('')}</div></nav>`;
}

function tipMarkup() {
  if (S.tipDismissed || isStandalone()) return '';
  const how = isIOS()
    ? 'من سفاري: اضغط زر المشاركة تحت، وبعدين <b>إضافة إلى الشاشة الرئيسية</b>.'
    : 'من قائمة المتصفح، اختار <b>إضافة إلى الشاشة الرئيسية</b>.';
  const install = S.installEvent
    ? '<button type="button" class="dl-btn dl-btn-secondary" data-act="install">ثبّتها دلوقتي</button>'
    : '';
  return `<div class="dl-tip">
    <span class="dl-tip-icon">${ICON.share}</span>
    <div style="display:flex;flex-direction:column;gap:8px;flex:1">
      <p class="dl-tip-text">خليها أيقونة على الشاشة الرئيسية تفتحها زي أي تطبيق. ${how}</p>
      ${install}
    </div>
    <button type="button" class="dl-tip-close" data-act="dismiss-tip" aria-label="إخفاء">✕</button>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* render: today                                                      */
/* ------------------------------------------------------------------ */

function todayMarkup() {
  if (!S.items.length) {
    return `<div class="dl-stack">
      <div class="dl-empty">
        <div class="dl-empty-mark" aria-hidden="true">${ICON.hanger}</div>
        <p class="dl-empty-title">ابدأ بدولابك</p>
        <p class="dl-empty-body">صوّر هدومك مرة واحدة. بعد كده كل يوم هتلاقي هنا لبسة جاهزة، من غير ما تفكر.</p>
        <button type="button" class="dl-btn dl-btn-primary dl-btn-wide" data-act="tab" data-tab="add">ضيف أول حاجة</button>
      </div>
      ${tipMarkup()}
    </div>`;
  }

  const progress = [
    { done: S.items.some((item) => item.c === 'top') || S.items.some((item) => item.c === 'dress'), label: 'قطعة علوية' },
    { done: S.items.some((item) => item.c === 'bottom') || S.items.some((item) => item.c === 'dress'), label: 'قطعة سفلية' },
    { done: S.items.some((item) => item.c === 'shoes'), label: 'حذاء' }
  ];
  const missing = progress.filter((step) => !step.done).length;
  const worn = isWornToday();

  const outfitCard = S.outfit
    ? `<div class="dl-outfit">
        <div class="dl-outfit-head">
          <p class="dl-outfit-title">لبسة النهارده</p>
          <div class="dl-palette" aria-hidden="true">${Array.from(new Set(S.outfit.map((item) => item.l)))
            .map((id) => `<span style="background-color:${colorOf(id).hex}"></span>`).join('')}</div>
        </div>
        <div class="dl-rows">
          ${S.outfit.map((item, index) => `<div class="dl-row">
            ${photoMarkup(item, 'row')}
            <div class="dl-row-text">
              <p class="dl-row-name">${esc(item.n)}</p>
              <p class="dl-row-meta">${catLabel(item.c)} · ${colorOf(item.l).label} · ${STYLES[formalityOf(item) - 1].label} · ${agoText(item.d)}</p>
            </div>
            ${worn ? '' : `<button type="button" class="dl-swap" data-act="swap" data-index="${index}">بدّل</button>`}
          </div>`).join('')}
        </div>
        <ul class="dl-reasons">${reasons(S.outfit, S.weather, S.style, S.occasion).map((reason) => `<li>${esc(reason)}</li>`).join('')}</ul>
        ${Math.max(...S.outfit.map(formalityOf)) < occasionOf(S.occasion).min
          ? `<p class="dl-error">اللبسة دي أقرب حاجة عندك، بس مش رسمية كفاية لل${occasionOf(S.occasion).label}. ضيف حاجة كلاسيك.</p>`
          : ''}
        ${worn
          ? `<div class="dl-done">
              <p class="dl-done-title">تمام، سجلتها</p>
              <p class="dl-done-body">مش هقترحلك الحاجات دي تاني قبل ${COOLDOWN} أيام.</p>
              <button type="button" class="dl-btn dl-btn-secondary" data-act="roll">اقترح لبسة تانية</button>
            </div>`
          : `<div class="dl-actions">
              <button type="button" class="dl-btn dl-btn-primary" data-act="wear">لبستها النهارده</button>
              <button type="button" class="dl-btn dl-btn-secondary" data-act="roll">غيّر اللبسة</button>
            </div>`}
      </div>`
    : '';

  return `<div class="dl-stack">
    <div>
      <p class="dl-hello-hi">${greeting()} يا ${OWNER}</p>
      <p class="dl-hello-sub">${hasBase() ? `دولابك فيه ${S.items.length} حاجات جاهزة` : `فاضل ${missing} حاجات عشان أول لبسة`}</p>
    </div>

    ${!hasBase()
      ? `<div class="dl-card">
          <p class="dl-card-title">كمّل الأساسيات</p>
          <ul class="dl-progress">${progress.map((step) => `<li class="${step.done ? 'is-done' : ''}"><span class="dl-check" aria-hidden="true">${step.done ? '✓' : ''}</span>${step.label}</li>`).join('')}</ul>
          <button type="button" class="dl-btn dl-btn-secondary" data-act="tab" data-tab="add">ضيف حاجة</button>
        </div>`
      : ''}

    <div class="dl-field">
      <span class="dl-label">المناسبة</span>
      <div class="dl-chips">${OCCASIONS.map((occ) => `<button type="button" class="dl-chip" data-act="occasion" data-occasion="${occ.id}" aria-pressed="${S.occasion === occ.id}">${occ.label}</button>`).join('')}</div>
    </div>

    <div class="dl-field">
      <span class="dl-label">الستايل</span>
      <div class="dl-chips">${STYLES.map((style) => `<button type="button" class="dl-chip" data-act="style" data-style="${style.id}" aria-pressed="${S.style === style.id}">${style.label}</button>`).join('')}</div>
    </div>

    <div class="dl-field">
      <span class="dl-label">الجو النهارده</span>
      <div class="dl-chips">${WARMS.map((warm) => `<button type="button" class="dl-chip" data-act="weather" data-warm="${warm.id}" aria-pressed="${S.weather === warm.id}">${warm.label}</button>`).join('')}</div>
    </div>

    ${hasBase() && occasionGaps(S.items, S.occasion).length
      ? `<div class="dl-card dl-card-warn">
          <p class="dl-card-title">ناقص لل${occasionOf(S.occasion).label}</p>
          <p class="dl-card-body">${occasionGaps(S.items, S.occasion).join('، ')}. ضيف اللي ناقص عشان أقدر أرشح لبسة مناسبة للمناسبة دي.</p>
          <button type="button" class="dl-btn dl-btn-secondary" data-act="tab" data-tab="add">ضيف الناقص</button>
        </div>`
      : ''}

    ${hasBase() && !S.outfit && !occasionGaps(S.items, S.occasion).length
      ? `<button type="button" class="dl-cta" data-act="roll">
          <span class="dl-cta-label">اقترحلي لبس النهارده</span>
          <span class="dl-cta-sub">من ${S.items.length} حاجات في دولابك</span>
        </button>`
      : ''}

    ${outfitCard}
    ${tipMarkup()}
  </div>`;
}

/* ------------------------------------------------------------------ */
/* render: closet                                                     */
/* ------------------------------------------------------------------ */

function closetMarkup() {
  if (!S.items.length) {
    return `<div class="dl-stack">
      <div class="dl-empty">
        <div class="dl-empty-mark" aria-hidden="true">${ICON.hanger}</div>
        <p class="dl-empty-title">الدولاب فاضي</p>
        <p class="dl-empty-body">ضيف حاجاتك واحدة واحدة. كل حاجة بتاخد ثانيتين: صورة، نوع، لون.</p>
        <button type="button" class="dl-btn dl-btn-primary dl-btn-wide" data-act="tab" data-tab="add">ضيف حاجة</button>
      </div>
    </div>`;
  }

  const wornCount = S.items.filter((item) => item.d).length;
  const list = S.items
    .filter((item) => S.filter === 'all' || item.c === S.filter)
    .slice()
    .sort((a, b) => b.a - a.a);

  return `<div class="dl-stack">
    <div>
      <p class="dl-count-big">${S.items.length}</p>
      <p class="dl-count-sub">${wornCount === 0 ? 'لسه مفيش حاجة منهم اتلبست' : wornCount === 1 ? 'حاجة واحدة منهم اتلبست قبل كده' : `منهم ${wornCount} اتلبسوا قبل كده`}</p>
    </div>
    <div class="dl-filters" role="group" aria-label="فلتر الدولاب">
      <button type="button" class="dl-filter" data-act="filter" data-cat="all" aria-pressed="${S.filter === 'all'}">الكل</button>
      ${CATS.filter((cat) => S.items.some((item) => item.c === cat.id))
        .map((cat) => `<button type="button" class="dl-filter" data-act="filter" data-cat="${cat.id}" aria-pressed="${S.filter === cat.id}">${cat.label}</button>`)
        .join('')}
    </div>
    <div class="dl-grid">
      ${list.map((item) => `<button type="button" class="dl-tile" data-act="open" data-id="${item.i}">
        ${photoMarkup(item, 'tile')}
        <span class="dl-tile-name">${esc(item.n)}</span>
        <span class="dl-tile-meta">${daysSince(item.d) < 0 ? 'لسه جديدة' : agoText(item.d)}</span>
      </button>`).join('')}
    </div>
    <button type="button" class="dl-btn dl-btn-secondary" data-act="tab" data-tab="add">ضيف حاجة تانية</button>
    <p class="dl-footer">الصور وبيانات الهدوم محفوظة على الموبايل ده بس، وشغالة من غير نت.</p>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* render: add                                                        */
/* ------------------------------------------------------------------ */

function addMarkup() {
  const draft = S.draft;
  const queue = queueMode();
  const left = S.queue.length;
  const suggestion = draft.cat ? `${catLabel(draft.cat)} ${colorOf(draft.color).label}` : '';
  const preview = draft.photo ? `<img class="dl-drop-photo" src="${draft.photo}" alt="">` : '';
  const heading = queue
    ? `<p class="dl-hello-hi">صورة ${queuePos()} من ${S.qTotal}</p>
       <p class="dl-hello-sub">${S.qSaved ? `اتحفظ ${S.qSaved} · فاضل ${left}` : 'اختار النوع واللون وكمّل'}</p>`
    : `<p class="dl-hello-hi">حاجة جديدة</p>
       <p class="dl-hello-sub">صورة، نوع، لون. وبكده هي جزء من دولابك.</p>`;
  return `<div class="dl-stack">
    <div>${heading}</div>

    <div class="dl-drop ${draft.photo ? 'is-filled' : ''}">
      ${draft.photo
        ? preview
        : `<div class="dl-drop-empty">
            <span class="dl-drop-plus" aria-hidden="true">+</span>
            <span class="dl-drop-title">${S.busy ? 'بتجهز الصورة…' : 'صوّر الحاجة'}</span>
            <span class="dl-drop-sub">${queue ? 'بنحضر الصورة اللي جاية' : 'من الكاميرا أو من الألبوم · اختار كذا صورة مرة واحدة'}</span>
          </div>`}
      ${queue
        ? `<div class="dl-queue-progress" aria-hidden="true"><span style="width:${Math.round(((S.qTotal - left) / S.qTotal) * 100)}%"></span></div>`
        : `<div class="dl-pick">
        <button type="button" class="dl-pick-btn" data-act="pick" data-from="camera">${ICON.camera}<span>${draft.photo ? 'صورة تانية' : 'صوّر'}</span></button>
        <button type="button" class="dl-pick-btn" data-act="pick" data-from="album">${ICON.album}<span>من الألبوم</span></button>
      </div>`}
      <input class="dl-file" type="file" accept="image/*" capture="environment" data-from="camera" tabindex="-1" aria-hidden="true">
      <input class="dl-file" type="file" accept="image/*" multiple data-from="album" tabindex="-1" aria-hidden="true">
    </div>
    ${S.error ? `<p class="dl-error">${esc(S.error)}</p>` : ''}
    ${queue && left === 1 && !draft.photo && !S.busy ? `<p class="dl-hint">دي آخر صورة. عدّيها لو مش عايزها.</p>` : ''}

    <div class="dl-field">
      <span class="dl-label">النوع</span>
      <div class="dl-chips">${CATS.map((cat) => `<button type="button" class="dl-chip" data-act="cat" data-cat="${cat.id}" aria-pressed="${draft.cat === cat.id}">${cat.label}</button>`).join('')}</div>
      ${draft.cat ? `<p class="dl-hint">${CATS.find((cat) => cat.id === draft.cat).hint}</p>` : ''}
    </div>

    <div class="dl-field">
      <span class="dl-label">الشياكة</span>
      <div class="dl-chips">${STYLES.map((style) => `<button type="button" class="dl-chip" data-act="formality" data-f="${style.f}" aria-pressed="${(draft.f || 2) === style.f}">${style.label}</button>`).join('')}</div>
    </div>

    <div class="dl-field">
      <span class="dl-label">اللون</span>
      <div class="dl-colors">${COLORS.map((option) => `<button type="button" class="dl-color" data-act="color" data-color="${option.id}" aria-pressed="${draft.color === option.id}" aria-label="${option.label}">
        <span class="dl-color-dot" style="background-color:${option.hex}"></span>
        <span class="dl-color-name">${option.label}</span>
      </button>`).join('')}</div>
    </div>

    <div class="dl-field">
      <span class="dl-label">تنفع لجو إيه</span>
      <div class="dl-chips">${WARMS.map((warm) => `<button type="button" class="dl-chip" data-act="warm" data-warm="${warm.id}" aria-pressed="${draft.warm === warm.id}">${warm.label}</button>`).join('')}</div>
    </div>

    <div class="dl-field">
      <span class="dl-label">الاسم (اختياري)</span>
      <input class="dl-input" id="dl-name" type="text" value="${esc(draft.name)}" placeholder="${suggestion || 'اسم القطعة'}" autocomplete="off" enterkeyhint="done">
      ${suggestion && !draft.name ? `<p class="dl-hint">لو سيبت الاسم فاضي هيتسمى: ${suggestion}</p>` : ''}
    </div>

    <div class="dl-actions">
      <button type="button" class="dl-btn dl-btn-primary dl-btn-wide" data-act="save" ${draft.cat && !S.busy ? '' : 'disabled'}>${queue ? (left > 1 ? 'احفظ وكمّل' : 'احفظ وخلص') : 'ضيفها للدولاب'}</button>
      ${queue
        ? `<button type="button" class="dl-btn dl-btn-ghost" data-act="skip">عدّي دي</button>
           <button type="button" class="dl-btn dl-btn-ghost" data-act="cancel-queue">إلغاء</button>`
        : `<button type="button" class="dl-btn dl-btn-ghost" data-act="tab" data-tab="${S.items.length ? 'closet' : 'today'}">رجوع</button>`}
    </div>
    <p class="dl-footer">${queue
      ? `صورك محفوظة على الموبايل، وتقدر تقفل التطبيق وتكمّل بعدين.`
      : `الصورة بتتحفظ على الموبايل، وبتفضل موجودة لما تقفل التطبيق وتفتحه تاني.`}</p>
  </div>`;
}

/* ------------------------------------------------------------------ */
/* render: sheets                                                     */
/* ------------------------------------------------------------------ */

let openDialog = null;

function closeSheet() {
  S.openId = null;
  S.swapIndex = null;
  S.confirmDelete = false;
  if (openDialog && openDialog.open) openDialog.close();
  openDialog = null;
  sheetRoot.innerHTML = '';
}

function showSheet(markup) {
  if (openDialog && openDialog.open) openDialog.close();
  sheetRoot.innerHTML = `<dialog class="dl-sheet"><div class="dl-sheet-body">${markup}</div></dialog>`;
  const dialog = sheetRoot.querySelector('dialog');
  openDialog = dialog;
  dialog.addEventListener('close', () => {
    if (openDialog !== dialog) return;
    openDialog = null;
    sheetRoot.innerHTML = '';
    S.openId = null;
    S.swapIndex = null;
    S.confirmDelete = false;
  });
  if (dialog.showModal) dialog.showModal();
  else dialog.setAttribute('open', '');
}

function itemSheetMarkup(item) {
  return `<div class="dl-sheet-top"><button type="button" class="dl-close" data-act="close-sheet">تمام</button></div>
    <div class="dl-sheet-photo">
      ${photoMarkup(item, 'big')}
      <input class="dl-file" type="file" accept="image/*" data-rephoto="${item.i}" tabindex="-1" aria-hidden="true">
    </div>
    <p class="dl-sheet-name">${esc(item.n)}</p>
    <p class="dl-sheet-meta">${catLabel(item.c)} · ${colorOf(item.l).label} · ينفع لجو ${warmLabel(item.w)}</p>
    <p class="dl-sheet-meta">${item.k ? `${agoText(item.d)} · اتلبست ${item.k} مرة` : 'لسه متلبستش ولا مرة'}</p>
    <div class="dl-actions">
      <button type="button" class="dl-btn dl-btn-secondary" data-act="rephoto" data-id="${item.i}">غيّر الصورة</button>
      <button type="button" class="dl-btn dl-btn-danger" data-act="delete" data-id="${item.i}">${S.confirmDelete ? 'متأكد؟ اضغط تاني' : 'امسحها'}</button>
    </div>`;
}

function swapSheetMarkup() {
  if (!S.outfit || S.swapIndex === null) return '';
  const current = S.outfit[S.swapIndex];
  const rest = S.outfit.filter((item) => item.i !== current.i);
  const options = S.items
    .filter((item) => item.c === current.c && !S.outfit.some((other) => other.i === item.i))
    .map((item) => ({
      item,
      value: fitScore(item, S.weather, [])
        + situationScore(item, S.style, S.occasion)
        + rest.reduce((sum, other) => sum + pairScore(item, other), 0)
    }))
    .sort((a, b) => b.value - a.value)
    .map((entry) => entry.item);

  return `<div class="dl-sheet-top"><button type="button" class="dl-close" data-act="close-sheet">إلغاء</button></div>
    <p class="dl-sheet-name">بدّل ${catLabel(current.c)}</p>
    ${options.length === 0
      ? '<p class="dl-sheet-meta">مفيش بديل تاني في الدولاب من النوع ده. ضيف حاجة جديدة الأول.</p>'
      : `<div class="dl-swap-list">${options.map((item) => `<button type="button" class="dl-swap-option" data-act="pick-swap" data-id="${item.i}">
          ${photoMarkup(item, 'row')}
          <span class="dl-swap-text">
            <span class="dl-row-name">${esc(item.n)}</span>
            <span class="dl-row-meta">${colorOf(item.l).label} · ${warmLabel(item.w)} · ${agoText(item.d)}</span>
          </span>
        </button>`).join('')}</div>`}`;
}

function renderSheet() {
  if (S.openId) {
    const item = S.items.find((entry) => entry.i === S.openId);
    if (!item) return closeSheet();
    showSheet(itemSheetMarkup(item));
    return;
  }
  if (S.swapIndex !== null && S.outfit) {
    showSheet(swapSheetMarkup());
    return;
  }
  if (openDialog) closeSheet();
}

/* ------------------------------------------------------------------ */
/* render                                                             */
/* ------------------------------------------------------------------ */

function render() {
  const dateLine = todayLine();
  app.innerHTML = `<header class="dl-bar" id="dl-bar">
      <div class="dl-bar-inner">
        <div class="dl-brand">${ICON.hanger}<span>دولابي</span></div>
        <div class="dl-bar-side">${dateLine}</div>
      </div>
    </header>
    <main class="dl-main">${S.view === 'today' ? todayMarkup() : S.view === 'closet' ? closetMarkup() : addMarkup()}</main>
    ${tabsMarkup()}`;
  const name = document.getElementById('dl-name');
  if (name && document.activeElement !== name && S.draft.name) name.value = S.draft.name;
}

/* ------------------------------------------------------------------ */
/* actions                                                            */
/* ------------------------------------------------------------------ */

async function persistOutfit() {
  if (!S.outfit) return writeState('outfit', null);
  return writeState('outfit', { day: today(), ids: S.outfit.map((item) => item.i) });
}

function roll() {
  const gaps = occasionGaps(S.items, S.occasion);
  if (gaps.length) {
    toast(`ال${occasionOf(S.occasion).label} محتاج: ${gaps.join('، ')}`);
    render();
    return;
  }
  const previous = S.outfit ? S.outfit.map((item) => item.i) : [];
  let next = suggest(S.items, S.weather, previous, S.style, S.occasion)
    || suggest(S.items, S.weather, [], S.style, S.occasion);
  const same = next && previous.length && next.length === previous.length
    && next.every((item) => previous.includes(item.i));
  if (same) {
    next = suggest(S.items, S.weather, [...previous, ...next.map((item) => item.i)], S.style, S.occasion) || next;
  }
  if (!next) {
    toast('محتاج قطعة علوية وسفلية، أو فستان، عشان أقدر أرشحلك لبسة');
    return;
  }
  S.outfit = next;
  void persistOutfit();
  vibrate(8);
  render();
}

function wear() {
  if (!S.outfit) return;
  const day = today();
  const ids = S.outfit.map((item) => item.i);
  S.items = S.items.map((item) =>
    ids.includes(item.i) ? { ...item, d: day, k: (item.k || 0) + 1 } : item
  );
  S.outfit = S.outfit.map((item) => (ids.includes(item.i) ? { ...item, d: day, k: (item.k || 0) + 1 } : item));
  S.items.forEach((item) => void put('items', item));
  void persistOutfit();
  vibrate([10, 30, 12]);
  render();
}

async function saveItem() {
  const draft = S.draft;
  if (!draft.cat || S.busy) return;
  S.busy = true;
  S.error = '';
  render();
  const id = `i${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const name = draft.name.trim() || `${catLabel(draft.cat)} ${colorOf(draft.color).label}`;
  const formality = [1, 2, 3].includes(Number(draft.f)) ? Number(draft.f) : 2;
  const item = { i: id, n: name, c: draft.cat, l: draft.color, w: draft.warm, f: formality, a: today(), d: 0, k: 0 };
  try {
    if (draft.blobs) {
      await put('photos', { i: id, full: draft.blobs.full, thumb: draft.blobs.thumb });
      S.photos.set(id, { full: draft.blobs.full, thumb: draft.blobs.thumb });
    }
    await put('items', item);
    S.items = [...S.items, item];
    S.lastStyle = formality;
    S.outfit = null;
    await persistOutfit();
    S.busy = false;
    if (queueMode()) {
      S.qSaved += 1;
      const left = S.queue.length - 1;
      if (left > 0) toast(`اتحفظت · فاضل ${left}`);
      vibrate(10);
      advanceQueue();
      return;
    }
    S.draft = emptyDraft();
    S.view = 'closet';
    toast(`اتضافت · عندك ${S.items.length} حاجات`);
    vibrate(10);
    render();
  } catch (error) {
    S.busy = false;
    S.error = 'الصورة ماقدرتش تتحفظ. جرّب صورة تانية أو مساحة أكبر على الموبايل.';
    render();
  }
}

async function removeItem(id) {
  await drop('items', id);
  await drop('photos', id);
  S.items = S.items.filter((item) => item.i !== id);
  S.photos.delete(id);
  forgetPhoto(id);
  S.outfit = S.outfit ? S.outfit.filter((item) => item.i !== id) : null;
  if (S.outfit && !S.outfit.length) S.outfit = null;
  void persistOutfit();
  closeSheet();
  toast('اتمسحت من الدولاب');
  render();
}

function startQueue(files) {
  if (!files || !files.length) return;
  S.queue = files.slice();
  S.qTotal = files.length;
  S.qSaved = 0;
  S.draft = emptyDraft();
  S.error = '';
  S.view = 'add';
  void loadQueuePhoto();
}

async function loadQueuePhoto() {
  const file = S.queue[0];
  if (!file) return;
  S.busy = true;
  S.error = '';
  render();
  try {
    const blobs = await processPhoto(file);
    if (S.queue[0] !== file) return;
    S.draft = { ...emptyDraft(), photo: URL.createObjectURL(blobs.thumb), blobs };
    S.busy = false;
    render();
  } catch (error) {
    if (S.queue[0] !== file) return;
    S.busy = false;
    S.error = 'الصورة دي مافتحتش. عدّيها وكمّل، أو اختارها تاني.';
    render();
  }
}

function advanceQueue() {
  S.queue = S.queue.slice(1);
  if (!S.queue.length) {
    const saved = S.qSaved;
    S.qTotal = 0;
    S.qSaved = 0;
    S.draft = emptyDraft();
    S.busy = false;
    S.error = '';
    S.view = 'closet';
    toast(saved ? `خلصت · اتضافت ${saved} حاجات` : 'خلصت الصور');
    render();
    return;
  }
  S.draft = emptyDraft();
  S.error = '';
  void loadQueuePhoto();
}

function skipPhoto() {
  if (!queueMode()) return;
  advanceQueue();
}

function cancelQueue() {
  S.queue = [];
  S.qTotal = 0;
  S.qSaved = 0;
  S.draft = emptyDraft();
  S.error = '';
  render();
}

async function setPhotoFromFile(file, id) {
  if (!file) return;
  S.busy = true;
  S.error = '';
  render();
  try {
    const blobs = await processPhoto(file);
    if (id) {
      await put('photos', { i: id, full: blobs.full, thumb: blobs.thumb });
      S.photos.set(id, { full: blobs.full, thumb: blobs.thumb });
      forgetPhoto(id);
      S.busy = false;
      renderSheet();
      render();
      toast('الصورة اتغيرت');
      return;
    }
    const url = URL.createObjectURL(blobs.thumb);
    S.draft = { ...S.draft, photo: url, blobs };
    S.busy = false;
    render();
  } catch (error) {
    S.busy = false;
    S.error = 'الصورة مافتحتش. جرّب صورة تانية.';
    render();
  }
}

/* ------------------------------------------------------------------ */
/* events                                                             */
/* ------------------------------------------------------------------ */

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-act]');
  if (!target) return;
  const act = target.dataset.act;

  if (act === 'tab') {
    S.view = target.dataset.tab;
    if (S.view !== 'add') {
      S.error = '';
      S.busy = false;
    }
    render();
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    return;
  }

  if (act === 'weather') {
    S.weather = Number(target.dataset.warm);
    void writeState('weather', S.weather);
    S.outfit = null;
    void persistOutfit();
    render();
    return;
  }

  if (act === 'roll') {
    roll();
    return;
  }

  if (act === 'wear') {
    wear();
    return;
  }

  if (act === 'swap') {
    S.swapIndex = Number(target.dataset.index);
    renderSheet();
    return;
  }

  if (act === 'pick-swap') {
    const picked = S.items.find((item) => item.i === target.dataset.id);
    if (picked && S.outfit && S.swapIndex !== null) {
      S.outfit = S.outfit.map((item, index) => (index === S.swapIndex ? picked : item));
      void persistOutfit();
    }
    closeSheet();
    vibrate(6);
    render();
    return;
  }

  if (act === 'close-sheet') {
    closeSheet();
    return;
  }

  if (act === 'open') {
    S.openId = target.dataset.id;
    S.confirmDelete = false;
    renderSheet();
    return;
  }

  if (act === 'delete') {
    if (!S.confirmDelete) {
      S.confirmDelete = true;
      renderSheet();
      return;
    }
    void removeItem(target.dataset.id);
    return;
  }

  if (act === 'rephoto') {
    const input = sheetRoot.querySelector('input[type=file]');
    if (input) input.click();
    return;
  }

  if (act === 'pick') {
    const from = target.dataset.from;
    const input = app.querySelector(`input.dl-file[data-from="${from}"]`);
    if (input) input.click();
    return;
  }

  if (act === 'cat') {
    S.draft = { ...S.draft, cat: target.dataset.cat };
    render();
    return;
  }

  if (act === 'formality') {
    S.draft = { ...S.draft, f: Number(target.dataset.f) };
    render();
    return;
  }

  if (act === 'style') {
    S.style = target.dataset.style;
    void writeState('style', S.style);
    if (S.outfit && !isWornToday()) roll();
    else render();
    return;
  }

  if (act === 'occasion') {
    S.occasion = target.dataset.occasion;
    void writeState('occasion', S.occasion);
    if (S.outfit && !isWornToday()) roll();
    else render();
    return;
  }

  if (act === 'color') {
    S.draft = { ...S.draft, color: target.dataset.color };
    render();
    return;
  }

  if (act === 'warm') {
    S.draft = { ...S.draft, warm: Number(target.dataset.warm) };
    render();
    return;
  }

  if (act === 'save') {
    void saveItem();
    return;
  }

  if (act === 'skip') {
    skipPhoto();
    return;
  }

  if (act === 'cancel-queue') {
    cancelQueue();
    return;
  }

  if (act === 'filter') {
    S.filter = target.dataset.cat;
    render();
    return;
  }

  if (act === 'dismiss-tip') {
    S.tipDismissed = true;
    void writeState('tip', true);
    render();
    return;
  }

  if (act === 'install' && S.installEvent) {
    S.installEvent.prompt();
    S.installEvent = null;
    return;
  }
});

document.addEventListener('change', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.type !== 'file') return;
  const files = input.files ? Array.from(input.files) : [];
  input.value = '';
  if (!files.length) return;
  if (input.dataset.rephoto) {
    void setPhotoFromFile(files[0], input.dataset.rephoto);
    return;
  }
  if (files.length > 1) {
    startQueue(files);
    return;
  }
  void setPhotoFromFile(files[0], null);
});

document.addEventListener('input', (event) => {
  const target = event.target;
  if (target && target.id === 'dl-name') S.draft = { ...S.draft, name: target.value };
});

window.addEventListener('scroll', () => {
  const bar = document.getElementById('dl-bar');
  if (bar) bar.classList.toggle('is-stuck', window.scrollY > 4);
}, { passive: true });

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  S.installEvent = event;
  render();
});

/* ------------------------------------------------------------------ */
/* boot                                                               */
/* ------------------------------------------------------------------ */

async function boot() {
  try {
    const [items, photos, weather, outfit, tip, style, occasion] = await Promise.all([
      all('items'),
      all('photos'),
      readState('weather', 2),
      readState('outfit', null),
      readState('tip', false),
      readState('style', 'smart'),
      readState('occasion', 'everyday')
    ]);
    S.items = Array.isArray(items) ? items : [];
    S.photos = new Map((photos || []).map((row) => [row.i, row]));
    S.weather = [1, 2, 3].includes(weather) ? weather : 2;
    S.tipDismissed = Boolean(tip);
    S.style = STYLES.some((entry) => entry.id === style) ? style : 'smart';
    S.occasion = OCCASIONS.some((entry) => entry.id === occasion) ? occasion : 'everyday';
    if (outfit && outfit.day === today() && Array.isArray(outfit.ids)) {
      const picked = outfit.ids.map((id) => S.items.find((item) => item.i === id)).filter(Boolean);
      S.outfit = picked.length ? picked : null;
    }
    S.ready = true;
  } catch (error) {
    S.ready = true;
  }
  render();

  if ('storage' in navigator && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
}

void boot();
