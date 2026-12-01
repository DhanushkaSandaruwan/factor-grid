/**
 * Keyboard shortcuts for the app. Pure rules, no I/O.
 *
 * "g" starts a two-key shortcut: press g, then d, w or s within a moment.
 */

export const NAV_SHORTCUTS = {
  d: { href: '/dashboard', label: 'Dashboard' },
  w: { href: '/my-work', label: 'My work' },
  s: { href: '/settings', label: 'Settings' },
};

/** The list shown by the help window. */
export const SHORTCUT_LIST = [
  { keys: '/', description: 'Search projects and issues' },
  { keys: 'g then d', description: 'Go to the Dashboard' },
  { keys: 'g then w', description: 'Go to My work' },
  { keys: 'g then s', description: 'Go to Settings' },
  { keys: '?', description: 'Show this list' },
];

/** Tags and fields where typing a letter must not trigger a shortcut. */
export function isTypingTarget(element) {
  if (!element) return false;
  if (element.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName);
}

/**
 * What a key press means, given whether "g" was just pressed.
 * @param {string} key
 * @param {boolean} afterG - true when the previous key was "g"
 * @returns {{ type: 'nav', href: string } | { type: 'search' } | { type: 'help' } | { type: 'pending' } | null}
 */
export function shortcutAction(key, afterG = false) {
  if (afterG && NAV_SHORTCUTS[key]) return { type: 'nav', href: NAV_SHORTCUTS[key].href };
  if (key === 'g') return { type: 'pending' };
  if (key === '/') return { type: 'search' };
  if (key === '?') return { type: 'help' };
  return null;
}
