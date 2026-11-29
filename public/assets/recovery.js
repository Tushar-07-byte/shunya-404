import { distance } from './signals.js';

const home = Object.freeze({ path: '/', label: 'Main Station', labelHi: 'मुख्य स्टेशन' });
const about = Object.freeze({ path: '/about', label: 'Station Information', labelHi: 'स्टेशन की जानकारी' });
const archive = Object.freeze({ path: '/archive', label: 'Recovered Transmission Archive', labelHi: 'प्राप्त संदेशों का अभिलेख' });

const aliases = new Map([
  [home, ['home', 'main-station', 'station', 'shunya', 'शून्य', 'मुख्य-स्टेशन']],
  [about, ['about', 'station-info', 'information', 'जानकारी', 'स्टेशन-जानकारी']],
  [archive, ['archive', 'archives', 'transmissions', 'अभिलेख']],
].flatMap(([destination, names]) => names.map((name) => [name, destination])));

function readSegments(input) {
  if (typeof input !== 'string' || !input.startsWith('/') || input.startsWith('//')) return [];
  const suffix = input.search(/[?#]/);
  const pathLength = suffix === -1 ? input.length : suffix;
  if (pathLength > 512) return [];

  const path = input.slice(1, pathLength).replace(/\/+$/, '');
  if (!path) return [];
  try {
    const segments = path.split('/').map((segment) => decodeURIComponent(segment).normalize('NFC').toLowerCase());
    return segments.every((segment) => /^[\p{L}\p{M}\p{N}._~-]+$/u.test(segment) && segment !== '.' && segment !== '..')
      ? segments : [];
  } catch {
    return [];
  }
}

function isAdjacentSwap(word, expected) {
  if (word.length !== expected.length) return false;
  let index = 0;
  while (index < word.length && word[index] === expected[index]) index += 1;
  return index < word.length - 1
    && word[index] === expected[index + 1]
    && word[index + 1] === expected[index]
    && word.slice(index + 2) === expected.slice(index + 2);
}

export function suggestDestinations(input) {
  const [first, second] = readSegments(input);
  if (!first) return [];

  // Station prefixes provide context rather than a competing Home suggestion.
  if (second && (first === 'station' || first === 'shunya' || first === 'शून्य')) {
    const nested = aliases.get(second);
    return nested ? [nested] : [];
  }

  const primary = aliases.get(first);
  if (primary) {
    const nested = aliases.get(second);
    return nested && nested !== primary ? [primary, nested] : [primary];
  }

  if (!/^[a-z]+$/.test(first)) return [];
  return [about, archive].filter(({ path }) => {
    const name = path.slice(1);
    return Math.abs(first.length - name.length) <= 1
      && (distance(first, name) === 1 || isAdjacentSwap(first, name));
  });
}

function bilingual(element, english, hindi) {
  const primary = document.createElement('span');
  primary.lang = 'en';
  primary.textContent = english;
  const translation = document.createElement('span');
  translation.className = 'shunya-recovery__translation';
  translation.lang = 'hi';
  translation.textContent = hindi;
  element.append(primary, document.createTextNode(' '), translation);
  return element;
}

function recoveryLink(destination, english = destination.label, hindi = destination.labelHi) {
  const link = document.createElement('a');
  link.href = destination.path;
  return bilingual(link, english, hindi);
}

function renderEnquiry(mount, pathname) {
  const suggestions = suggestDestinations(pathname);
  const alternatives = suggestions.filter((destination) => destination !== home);
  const board = document.createElement('section');
  board.className = 'shunya-recovery__board';
  board.setAttribute('aria-labelledby', 'shunya-recovery-title');

  const heading = bilingual(document.createElement('h2'), 'Destination Enquiry', 'पूछताछ');
  heading.id = 'shunya-recovery-title';
  const explanation = bilingual(document.createElement('p'),
    'This destination is missing from the station register.', 'यह मंज़िल स्टेशन के रजिस्टर में नहीं मिली।');
  board.append(heading, explanation);

  if (alternatives.length) {
    const cue = bilingual(document.createElement('p'),
      'A nearby route may still be open.', 'आस-पास का कोई रास्ता अब भी खुला हो सकता है।');
    const list = document.createElement('ul');
    for (const destination of alternatives) {
      const item = document.createElement('li');
      item.append(recoveryLink(destination));
      list.append(item);
    }
    board.append(cue, list);
  }

  const returnLink = recoveryLink(home, 'Return to Main Station', 'मुख्य स्टेशन लौटें');
  returnLink.className = 'shunya-recovery__home';
  board.append(returnLink);
  mount.append(board);
}

if (typeof document !== 'undefined') {
  const mount = document.querySelector('[data-shunya-recovery]');
  if (mount) renderEnquiry(mount, window.location.pathname);
}
