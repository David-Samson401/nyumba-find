/**
 * Returns `value` only if it is a path within this site, otherwise `fallback`.
 * Parsing with URL (rather than checking prefixes) matches how browsers treat
 * tricks such as "/\\evil.com" or "/<tab>/evil.com".
 */
export function safeRedirectPath(value: string | null | undefined, fallback: string): string {
  if (!value || !value.startsWith('/')) return fallback
  try {
    const base = 'http://internal.invalid'
    const url = new URL(value, base)
    if (url.origin !== base || url.pathname.startsWith('//')) return fallback
    return url.pathname + url.search + url.hash
  } catch {
    return fallback
  }
}
