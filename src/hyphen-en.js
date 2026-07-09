// Optional adapter: wire the `hyphen` package (ISC, zero deps, TeX's own
// Liang pattern files) into geviert's hyphenation hook.
//
//   npm i hyphen
//   import { useEnglishHyphenation } from 'geviert/hyphen-en';
//   useEnglishHyphenation();
//
// geviert's core does not depend on `hyphen`; this module does. Swap in any
// language — `hyphen/de`, `hyphen/fr` — or any splitter of your own.

import { setHyphenator, syllablesFrom } from './hyphenate.js';

export async function useEnglishHyphenation() {
  const mod = await import('hyphen/en/index.js');
  const api = mod.default ?? mod;
  const fn = api.hyphenateSync ?? api.hyphenate;
  if (!fn) throw new Error('hyphen/en exposes no hyphenateSync');
  const split = syllablesFrom((word) => fn(word));
  setHyphenator(split);
  return split;
}

export async function useHyphenation(languageModulePath) {
  const mod = await import(languageModulePath);
  const api = mod.default ?? mod;
  const fn = api.hyphenateSync ?? api.hyphenate;
  if (!fn) throw new Error(`${languageModulePath} exposes no hyphenateSync`);
  const split = syllablesFrom((word) => fn(word));
  setHyphenator(split);
  return split;
}
