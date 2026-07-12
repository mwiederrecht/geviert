/**
 * Route GREEDY line breaking through @chenglou/pretext (optional peer):
 * identical lines, ~30x faster once prepared. Knuth–Plass is never delegated.
 * Pass the same families you gave useBrowserFonts. usePretext(null) uninstalls.
 */
export function usePretext(opts: { families?: Record<string, string> } | null): Promise<void>;
