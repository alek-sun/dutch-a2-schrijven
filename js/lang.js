// Interface language. Russian strings in the code are the keys of the English dictionary.
// A server started before the English version does not serve js/en, then only Russian is offered.
const LANGS = window.EN ? { ru: 'RU', en: 'EN' } : { ru: 'RU' };
// Without a saved choice: Russian for people who already used the app or have Russian in the browser.
let lang = LANGS[LS.get('lang')] ? LS.get('lang') : !LANGS.en || attempts.length || Object.keys(drafts).length || (navigator.languages || []).some(l => l.startsWith('ru')) ? 'ru' : 'en';
const isEn = () => lang === 'en';
function T(s, ...v) {
  const key = Array.isArray(s) ? s.join('{}') : s;
  let i = 0;
  return (isEn() ? EN.UI[key] ?? key : key).replace(/\{\}/g, () => v[i++]);
}
const locale = () => isEn() ? 'en-GB' : 'ru';
const titleOf = t => isEn() ? EN.TITLES[t.id] : t.title;
const topicName = t => isEn() ? EN.DRILLS[t.id][0] : t.ru;
const notes = () => isEn() ? EN.NOTES : NOTES;
function showLang() {
  document.documentElement.lang = lang;
  document.title = T('Письмо А2');
  $('#nav').setAttribute('aria-label', T('Разделы'));
}
function setLang(k) {
  if (k === lang) return;
  lang = k; LS.set('lang', k);
  showLang(); retell(); note(noted); route();
}
