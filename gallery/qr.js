// QR version 5-L. The private link stays in memory and is encoded locally.

  'use strict';
  const size = 37, dataWords = 108, eccWords = 26;

  // Reed–Solomon over GF(256), primitive polynomial x^8 + x^4 + x^3 + x^2 + 1.
  function multiply(a, b) {
    let product = 0;
    while (b) {
      if (b & 1) product ^= a;
      a = (a << 1) ^ ((a & 128) ? 0x11d : 0);
      b >>>= 1;
    }
    return product;
  }

  function codewords(value) {
    const bytes = new TextEncoder().encode(value);
    if (!bytes.length || bytes.length > dataWords - 2) throw new RangeError('Нужна ссылка длиной до 106 байт.');
    // Byte mode (0100), 8-bit length, data, then a 4-bit terminator.
    const words = [0x40 | (bytes.length >>> 4)];
    let carry = (bytes.length & 15) << 4;
    for (const byte of bytes) {
      words.push(carry | (byte >>> 4));
      carry = (byte & 15) << 4;
    }
    words.push(carry);
    for (let pad = 0xec; words.length < dataWords; pad ^= 0xfd) words.push(pad);

    // One data block, so no interleaving is necessary.
    const generator = [1];
    let root = 1;
    for (let i = 0; i < eccWords; i++) {
      generator.push(0);
      for (let j = generator.length - 1; j > 0; j--) generator[j] ^= multiply(generator[j - 1], root);
      root = multiply(root, 2);
    }
    const parity = Array(eccWords).fill(0);
    for (const byte of words) {
      const factor = byte ^ parity.shift();
      parity.push(0);
      for (let i = 0; i < eccWords; i++) parity[i] ^= multiply(generator[i + 1], factor);
    }
    return words.concat(parity);
  }

  function encode(value) {
    const data = codewords(value);
    const cells = Array.from({length: size}, () => Array(size).fill(null));
    for (let i = 0; i < size; i++) cells[i][6] = cells[6][i] = !(i & 1);
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4], [size - 7, size - 7]]) {
      const alignment = cx === size - 7, radius = alignment ? 2 : 4;
      for (let y = Math.max(0, cy - radius); y <= Math.min(size - 1, cy + radius); y++) {
        for (let x = Math.max(0, cx - radius); x <= Math.min(size - 1, cx + radius); x++) {
          const d = Math.max(Math.abs(cx - x), Math.abs(cy - y));
          cells[y][x] = alignment ? d !== 1 : d !== 2 && d !== 4;
        }
      }
    }
    // BCH-encoded format for level L and checkerboard mask 0, both copies.
    const format = 0x77c4;
    for (let i = 0; i < 15; i++) {
      const dark = Boolean(format & (1 << i));
      if (i < 8) cells[i < 6 ? i : i + 1][8] = cells[8][size - 1 - i] = dark;
      else cells[8][i === 8 ? 7 : 14 - i] = cells[size - 15 + i][8] = dark;
    }
    cells[size - 8][8] = true;
    let bit = 0, up = true;
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right--; // Skip the vertical timing pattern.
      for (let row = 0; row < size; row++) {
        const y = up ? size - 1 - row : row;
        for (let x = right; x >= right - 1; x--) {
          if (cells[y][x] !== null) continue;
          const byte = data[bit >>> 3] ?? 0; // Seven zero remainder bits.
          cells[y][x] = Boolean(byte & (0x80 >>> (bit & 7))) !== ((x + y) % 2 === 0);
          bit++;
        }
      }
      up = !up;
    }
    return cells;
  }

  export function qr(value) {
    const cells = encode(value);
    const canvas = document.createElement('canvas'), margin = 4, scale = 24;
    canvas.width = canvas.height = (size + margin * 2) * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Не удалось создать QR-код.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    cells.forEach((row, y) => row.forEach((dark, x) => {
      if (dark) ctx.fillRect((x + margin) * scale, (y + margin) * scale, scale, scale);
    }));
    return canvas;
  }
