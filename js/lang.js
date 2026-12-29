// Interface language. Russian strings in the code are the keys of the English dictionary.
const LANGS = { ru: 'RU', en: 'EN' };
// Without a saved choice: Russian for people who already used the app or have Russian in the browser.
let lang = LANGS[LS.get('lang')] ? LS.get('lang') : attempts.length || Object.keys(drafts).length || (navigator.languages || []).some(l => l.startsWith('ru')) ? 'ru' : 'en';
LS.set('lang', lang); // the first choice stays: later there are drafts and answers, and they do not mean Russian
const isEn = () => lang === 'en';
function T(s, ...v) {
  const key = Array.isArray(s) ? s.join('{}') : s;
  let i = 0;
  return (isEn() ? EN.UI[key] ?? key : key).replace(/\{\}/g, () => v[i++]);
}
const locale = () => isEn() ? 'en-GB' : 'ru';
const titleOf = t => t.made ? say(t.title) : isEn() ? EN.TITLES[t.id] : t.title;
const topicName = t => isEn() ? EN.DRILLS[t.id][0] : t.ru;
const notes = () => isEn() ? EN.NOTES : NOTES;
function showLang() {
  document.documentElement.lang = lang;
  $('#nav').setAttribute('aria-label', T('Разделы'));
}
// Explanations by Claude are saved in both languages; older rows are plain strings.
const say = x => typeof x === 'object' && x ? x[lang] || x.ru || x.en || '' : x || '';
const noteOf = x => x?.[lang] || ''; // a remark that may exist in one language only
// Some blocks build their contents only when they are opened.
const openDetails = (d, on) => { if (on) d.dispatchEvent(new Event('fill')); d.open = !!on; };
let switching = false; // pages keep their state while this is on
function setLang(k) {
  if (k === lang) return;
  const open = [...document.querySelectorAll('main details')].map(d => d.open), y = scrollY, root = document.documentElement;
  lang = k; LS.set('lang', k);
  showLang(); retell(); note(noted);
  root.classList.add('still');
  switching = true; route(); switching = false;
  document.querySelectorAll('main details').forEach((d, i) => openDetails(d, open[i]));
  scrollTo(0, y);
  setTimeout(() => root.classList.remove('still'), 60);
}
