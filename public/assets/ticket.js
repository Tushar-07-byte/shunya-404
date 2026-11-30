import { language } from './language.js';

const status = 'DESTINATION NOT FOUND';
const englishBrand = 'SHUNYA RAIL';
const hindiBrand = 'शून्य रेल';
const ticketTitle = 'Lost Passenger Ticket';
const fictionNotice = 'Fictional railway • No travel validity';
const mono = '"Courier New", "Liberation Mono", "Nirmala UI", Mangal, monospace';

function displayPathname(pathname) {
  let display = pathname;
  try {
    display = decodeURI(pathname);
  } catch {
    // Keep invalid runs while decoding valid escapes elsewhere in the path.
    display = pathname.replace(/(?:%[\da-f]{2})+/gi, (run) => {
      try {
        return decodeURI(run);
      } catch {
        return run;
      }
    });
  }
  return display.replace(/[\p{Cc}\p{Bidi_Control}\p{Zl}\p{Zp}]/gu, (character) => {
    const hex = character.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
    return `\\u${hex}`;
  });
}

export async function makeTicket(pathname) {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(pathname));
  const seed = new DataView(digest);
  const id = [0, 4, 8, 12].map((offset) => (
    seed.getUint32(offset).toString(16).toUpperCase().padStart(8, '0')
  )).join('-');
  const minutes = seed.getUint16(22) % (24 * 60);
  const twoDigits = (number) => String(number).padStart(2, '0');

  return {
    id: `SHN-${id}`,
    train: `SH-${10000 + seed.getUint32(16) % 90000}`,
    platform: twoDigits(1 + seed.getUint16(20) % 12),
    departure: `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)} IST`,
    destination: displayPathname(pathname),
    status,
  };
}

function element(tag, suffix, content) {
  const node = document.createElement(tag);
  if (suffix) node.className = `shunya-ticket__${suffix}`;
  if (content !== undefined) node.textContent = content;
  return node;
}

function translateElement(node, key) {
  node.setAttribute('data-i18n', key);
  language.apply(node);
  return node;
}

function ticketFields(ticket) {
  return [
    ['Train no.', ticket.train],
    ['Platform', ticket.platform],
    ['Departure', ticket.departure],
  ];
}

function field(label, value) {
  const group = element('div');
  const description = element('dd');
  description.append(value);
  group.append(element('dt', 'label', label), description);
  return group;
}

function drawBarcode(context, id, x, y, width, height) {
  const hex = id.slice(4).replaceAll('-', '');
  const runs = Array.from(hex, (digit) => {
    const bits = Number.parseInt(digit, 16);
    return [1 + (bits >> 2), 1 + (bits & 3)];
  });
  const units = runs.reduce((total, [bar, gap]) => total + bar + gap, 0);
  let offset = 0;
  for (const [bar, gap] of runs) {
    context.fillRect(x + offset * width / units, y, bar * width / units, height);
    offset += bar + gap;
  }
}

function createPaper(ticket) {
  const paper = element('section', 'paper');
  paper.lang = 'en';
  paper.setAttribute('aria-labelledby', 'shunya-ticket-heading');

  const header = element('header', 'header');
  const brand = element('div');
  const hindi = element('p', 'hindi', hindiBrand);
  hindi.lang = 'hi';
  brand.append(hindi, element('p', 'brand', englishBrand));
  const stamp = element('p', 'stamp');
  stamp.append(element('strong', 'void', 'VOID'), element('span', 'verdict', ticket.status));
  header.append(brand, stamp);

  const heading = translateElement(element('h2', 'heading'), 'lostPassengerTicket');
  heading.id = 'shunya-ticket-heading';
  const details = element('dl', 'details');
  const pathname = element('bdi', 'path', ticket.destination);
  pathname.dir = 'ltr';
  const destination = field('Destination', pathname);
  destination.className = 'shunya-ticket__destination';
  details.append(destination, ...ticketFields(ticket).map(([label, value]) => field(label, value)));

  const stub = element('footer', 'stub');
  const serial = element('dl', 'serial');
  serial.append(field('Ticket ID', ticket.id));
  const barcode = element('canvas', 'barcode');
  barcode.width = 384;
  barcode.height = 46;
  barcode.setAttribute('aria-hidden', 'true');
  const context = barcode.getContext('2d');
  if (context) {
    context.fillStyle = '#493426';
    drawBarcode(context, ticket.id, 0, 0, barcode.width, barcode.height);
  }
  stub.append(serial, barcode, element('p', 'fiction', fictionNotice));
  paper.append(header, heading, details, stub);
  return paper;
}

export function wrapForExport(context, pathname, width) {
  const maxLines = 40;
  // Bound canvas measurement work even for very long or zero-width text.
  const maxUnits = 8192;
  const segments = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(pathname)
    : pathname;
  const lines = [];
  let line = '';
  let units = 0;
  for (const item of segments) {
    const segment = typeof item === 'string' ? item : item.segment;
    units += segment.length;
    if (units > maxUnits) return [...lines, line + '…'];

    const next = line + segment;
    if (context.measureText(next).width <= width) {
      line = next;
    } else {
      if (lines.length === maxLines - 1) {
        lines.push(line + '…');
        return lines;
      }
      if (line) lines.push(line);
      line = segment;
    }
  }
  lines.push(line);
  return lines;
}

function renderPng(ticket) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is unavailable');

  const width = 640;
  const inset = 38;
  const ink = '#342319';
  const red = '#8c2b25';
  context.font = `700 20px ${mono}`;
  // Reserve room for an ellipsis on the final line of an unusually long path.
  const available = width - 2 * inset - context.measureText('…').width;
  const lines = wrapForExport(context, ticket.destination, available);
  const detailsY = 224 + lines.length * 27;
  const stubY = detailsY + 81;
  const height = stubY + 146;
  canvas.width = width * 2;
  canvas.height = height * 2;
  context.scale(2, 2);
  context.direction = 'ltr';

  context.fillStyle = '#f2e4c8';
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#60422a19';
  let grain = 404;
  for (let index = 0; index < height * 4; index += 1) {
    grain = (Math.imul(grain, 1664525) + 1013904223) >>> 0;
    context.fillRect(grain % width, Math.floor(grain / width) % height, 1, 1);
  }

  context.strokeStyle = '#8c785e';
  context.setLineDash([2, 5]);
  context.beginPath();
  context.moveTo(14, 0);
  context.lineTo(14, height);
  context.moveTo(width - 14, 0);
  context.lineTo(width - 14, height);
  context.stroke();
  context.setLineDash([6, 4]);
  context.beginPath();
  context.moveTo(inset, stubY);
  context.lineTo(width - inset, stubY);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = ink;
  context.font = '700 32px "Nirmala UI", Mangal, sans-serif';
  context.fillText(hindiBrand, inset, 61);
  context.font = `700 17px ${mono}`;
  context.fillText(englishBrand, inset, 86);
  context.font = `700 36px ${mono}`;
  context.fillText(ticketTitle, inset, 153);

  context.fillStyle = red;
  context.strokeStyle = red;
  context.lineWidth = 3;
  context.strokeRect(width - inset - 200, 32, 200, 71);
  context.textAlign = 'center';
  context.font = `700 38px ${mono}`;
  context.fillText('VOID', width - inset - 100, 70);
  context.font = `700 13px ${mono}`;
  context.fillText(ticket.status, width - inset - 100, 89);
  context.textAlign = 'left';

  context.fillStyle = ink;
  context.font = `700 15px ${mono}`;
  context.fillText('DESTINATION', inset, 196);
  context.font = `700 20px ${mono}`;
  lines.forEach((line, index) => {
    context.fillText(line, inset, 223 + index * 27, width - 2 * inset);
  });

  context.strokeStyle = '#8c785e';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(inset, detailsY - 7);
  context.lineTo(width - inset, detailsY - 7);
  context.stroke();
  ticketFields(ticket).forEach(([label, value], index) => {
    const x = inset + index * (width - 2 * inset) / 3;
    context.font = `700 15px ${mono}`;
    context.fillText(label.toUpperCase(), x, detailsY + 17);
    context.font = `700 22px ${mono}`;
    context.fillText(value, x, detailsY + 46);
  });

  context.font = `700 15px ${mono}`;
  context.fillText('TICKET ID', inset, stubY + 29);
  context.font = `700 18px ${mono}`;
  context.fillText(ticket.id, inset, stubY + 53);
  drawBarcode(context, ticket.id, inset, stubY + 67, 232, 23);
  context.font = `16px ${mono}`;
  context.fillText(fictionNotice, inset, stubY + 121);
  return canvas;
}

async function downloadPng(ticket) {
  const canvas = renderPng(ticket);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG encoding failed');

  const link = element('a');
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = `${ticket.id}.png`;
  link.hidden = true;
  try {
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

async function mountTicket(mount) {
  const actions = element('div', 'actions');
  const home = translateElement(element('a', 'home'), 'returnHome');
  home.href = '/';
  const feedback = element('p', 'feedback');
  feedback.lang = 'en';
  feedback.setAttribute('role', 'status');
  actions.append(home);
  mount.append(actions, feedback);

  if (!globalThis.crypto?.subtle) {
    feedback.textContent = 'Ticket generation needs HTTPS or a localhost preview.';
    return;
  }

  let ticket;
  try {
    ticket = await makeTicket(window.location.pathname);
  } catch {
    feedback.textContent = 'The lost passenger ticket is unavailable.';
    return;
  }

  const toggle = translateElement(element('button', 'toggle'), 'showTicket');
  toggle.type = 'button';
  toggle.setAttribute('aria-controls', 'shunya-ticket-panel');
  toggle.setAttribute('aria-expanded', 'false');
  const panel = element('div', 'panel');
  panel.id = 'shunya-ticket-panel';
  panel.hidden = true;

  const download = translateElement(element('button', 'download'), 'downloadTicket');
  download.type = 'button';
  download.addEventListener('click', async () => {
    if (download.getAttribute('aria-disabled') === 'true') return;
    download.setAttribute('aria-disabled', 'true');
    feedback.textContent = '';
    try {
      await downloadPng(ticket);
    } catch {
      feedback.textContent = 'The PNG could not be created. Try downloading again.';
    } finally {
      download.removeAttribute('aria-disabled');
    }
  });

  toggle.addEventListener('click', () => {
    const expanded = panel.hidden;
    panel.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    translateElement(toggle, expanded ? 'hideTicket' : 'showTicket');
    if (!expanded) feedback.textContent = '';
  });

  panel.append(createPaper(ticket), download);
  actions.prepend(toggle);
  mount.insertBefore(panel, feedback);
}

if (typeof document !== 'undefined') {
  const mount = document.querySelector('[data-shunya-ticket]');
  if (mount) void mountTicket(mount);
}
