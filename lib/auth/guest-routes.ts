/** Explicit showcase page allowlist. API authorization remains in each handler. */
export function isGuestPage(pathname: string): boolean {
  return pathname === '/' || pathname === '/learn' || pathname === '/quiz' || pathname === '/faq' || pathname === '/transliterator' ||
    pathname === '/ai/sketch' || pathname === '/ai/vision' || pathname === '/ai/chat' ||
    /^\/lesson\/(?:all|[^/]+)(?:\/[^/]+\/view)?$/.test(pathname) ||
    /^\/quiz\/(?:all|[^/]+\/view|take\/[^/]+)$/.test(pathname);
}
