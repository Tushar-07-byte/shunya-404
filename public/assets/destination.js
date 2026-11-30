const aliases = new Map([
  ['archive', '/archive'],
  ['telegraph archive', '/archive'],
  ['about', '/about'],
  ['station master', '/about'],
  ['home', '/'],
  ['main station', '/'],
]);

export function destinationPath(value) {
  const input = value.trim();
  if (!input) return null;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/|[?#])/i.test(input) || /[\\<>\x00-\x1f\x7f]/.test(input)) return null;
  const alias = aliases.get(input.toLowerCase());
  if (alias) return alias;

  const base = 'https://station.invalid';
  const url = new URL(input.startsWith('/') ? input : '/' + input, base);
  if (url.origin !== base || url.pathname.startsWith('//')) return null;
  return url.pathname + url.search + url.hash;
}
