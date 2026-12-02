// Pixel font (3x5) and canvas helpers.

const PAL = {
  cork: '#b5864f', corkDark: '#a17341', corkLight: '#c79a63', corkDeep: '#8f6535',
  wood: '#5a3a22', woodDark: '#3e2716', woodLight: '#74502f',
  cream: '#efe6cf', creamDark: '#cfc4a8', ink: '#1d1a1a',
  red: '#d02a30', redDark: '#8e161c',
  gold: '#e8c14a', green: '#58d36a', greenDark: '#24402e',
  blue: '#7fb7e6', violet: '#c59be8',
  panel: '#14171b', panelLine: '#1a1e23', dim: '#5d6870',
};

const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '101111111111101', O: '111101101101111', P: '110101110100100',
  Q: '111101101111001', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  0: '010101101101010', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010',
  8: '111101111101111', 9: '111101111001110',
  '.': '000000000000010', ',': '000000000010100', ':': '000010000010000',
  '+': '000010111010000', '-': '000000111000000', '/': '001001010100100',
  '%': '101001010100101', '!': '010010010000010', '?': '110001010000010',
  '(': '001010010010001', ')': '100010010010100', "'": '010010000000000',
  '$': '011110010011110', '=': '000111000111000', '>': '100010001010100',
  '<': '001010100010001', '*': '000101010101000',
};

function drawText(ctx, str, x, y, color, scale) {
  scale = scale || 1;
  ctx.fillStyle = color;
  str = String(str).toUpperCase();
  let cx = x;
  for (const ch of str) {
    if (ch !== ' ') {
      const g = FONT[ch] || FONT['?'];
      for (let i = 0; i < 15; i++) {
        if (g[i] === '1') ctx.fillRect(cx + (i % 3) * scale, y + ((i / 3) | 0) * scale, scale, scale);
      }
    }
    cx += 4 * scale;
  }
  return cx;
}

function textW(str, scale) { return String(str).length * 4 * (scale || 1) - (scale || 1); }

function wrapText(str, n) {
  const lines = []; let cur = '';
  for (const w of String(str).split(' ')) {
    if (cur && (cur + ' ' + w).length > n) { lines.push(cur); cur = w; }
    else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) lines.push(cur);
  return lines;
}

function mkCanvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  return [c, x];
}

