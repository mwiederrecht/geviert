/** Install English hyphenation from the optional `hyphen` package (TeX patterns). */
export function useEnglishHyphenation(): Promise<void>;
/** Install hyphenation for any `hyphen/<lang>` module path. */
export function useHyphenation(languageModulePath: string): Promise<void>;
