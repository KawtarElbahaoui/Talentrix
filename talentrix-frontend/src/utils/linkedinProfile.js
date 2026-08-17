/**
 * LinkedIn helpers.
 *
 * A public LinkedIn URL cannot be scraped reliably from the browser because
 * LinkedIn blocks cross-origin scraping. We therefore store the URL, derive a
 * safe display name from the profile slug as a fallback, and use an avatar
 * proxy for the profile photo. A real LinkedIn OAuth integration can later
 * replace these values with the official profile response without changing the
 * rest of the UI.
 */
export function normalizeLinkedInUrl(value = '') {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withProtocol);
    if (!/^(www\.)?linkedin\.com$/i.test(url.hostname)) return '';
    const match = url.pathname.match(/^\/in\/([^/?#]+)/i);
    if (!match) return '';
    return `https://www.linkedin.com/in/${match[1]}`;
  } catch {
    return '';
  }
}

export function getLinkedInUsername(value = '') {
  const normalized = normalizeLinkedInUrl(value);
  if (!normalized) return '';
  try {
    return new URL(normalized).pathname.split('/').filter(Boolean).pop() || '';
  } catch {
    return '';
  }
}

export function inferNameFromLinkedIn(value = '') {
  const username = getLinkedInUsername(value);
  if (!username) return '';
  const cleaned = decodeURIComponent(username)
    .replace(/[-_.]+/g, ' ')
    .replace(/\d+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getLinkedInAvatar(value = '') {
  const username = getLinkedInUsername(value);
  return username ? `https://unavatar.io/linkedin/${encodeURIComponent(username)}` : '';
}

export function getLinkedInIdentity(value = '') {
  const linkedinUrl = normalizeLinkedInUrl(value);
  if (!linkedinUrl) return { linkedinUrl: '', linkedinUsername: '', linkedinName: '', linkedinImage: '' };
  return {
    linkedinUrl,
    linkedinUsername: getLinkedInUsername(linkedinUrl),
    linkedinName: inferNameFromLinkedIn(linkedinUrl),
    linkedinImage: getLinkedInAvatar(linkedinUrl),
  };
}
