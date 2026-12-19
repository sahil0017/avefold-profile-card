/**
 * Zero-dependency ISO/IEC 18004 QR Code encoder & SVG renderer.
 * Supports Byte mode, ECC Level M, Versions 1–6 (up to 106 UTF-8 bytes),
 * automatic optimal mask selection, and clean path-merged SVG output.
 */

const ECC_M_SPEC = {
  1: { dataPerBlock: 16, ecPerBlock: 10, blocks: 1, align: [] },
  2: { dataPerBlock: 28, ecPerBlock: 16, blocks: 1, align: [6, 18] },
  3: { dataPerBlock: 44, ecPerBlock: 26, blocks: 1, align: [6, 22] },
  4: { dataPerBlock: 32, ecPerBlock: 18, blocks: 2, align: [6, 26] },
  5: { dataPerBlock: 43, ecPerBlock: 24, blocks: 2, align: [6, 30] },
  6: { dataPerBlock: 27, ecPerBlock: 16, blocks: 4, align: [6, 34] },
};

// GF(256) log / antilog tables with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(function initGaloisField() {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function polyMul(p, q) {
  const out = new Uint8Array(p.length + q.length - 1);
  for (let i = 0; i < p.length; i += 1) {
    for (let j = 0; j < q.length; j += 1) {
      out[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return out;
}

function buildGeneratorPoly(degree) {
  let g = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    g = polyMul(g, new Uint8Array([1, GF_EXP[i]]));
  }
  return g;
}

function computeEcc(data, ecCount) {
  const gen = buildGeneratorPoly(ecCount);
  const buf = new Uint8Array(data.length + ecCount);
  buf.set(data, 0);
  for (let i = 0; i < data.length; i += 1) {
    const coef = buf[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        buf[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return buf.slice(data.length);
}

function chooseVersion(byteLen) {
  for (let v = 1; v <= 6; v += 1) {
    const totalData = ECC_M_SPEC[v].dataPerBlock * ECC_M_SPEC[v].blocks;
    // Mode (4 bits) + char count (8 bits) + data + terminator (up to 4 bits)
    const capacity = totalData - 2;
    if (byteLen <= capacity) return v;
  }
  throw new Error(`QR payload too long (${byteLen} bytes; max 106).`);
}

function encodeCodewords(bytes, version) {
  const spec = ECC_M_SPEC[version];
  const totalData = spec.dataPerBlock * spec.blocks;
  const bits = [];

  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >> i) & 1);
    }
  };

  // Byte mode indicator (0100) + 8-bit byte count (valid for versions 1–9)
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (let i = 0; i < bytes.length; i += 1) {
    pushBits(bytes[i], 8);
  }

  const maxBits = totalData * 8;
  const termLen = Math.min(4, maxBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(totalData);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) {
      b = (b << 1) | bits[i * 8 + j];
    }
    data[i] = b;
  }

  const padBytes = [0xec, 0x11];
  for (let i = bits.length / 8, p = 0; i < totalData; i += 1, p = 1 - p) {
    data[i] = padBytes[p];
  }

  // Split into RS blocks & interleave data + EC codewords
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < spec.blocks; b += 1) {
    const start = b * spec.dataPerBlock;
    const block = data.slice(start, start + spec.dataPerBlock);
    dataBlocks.push(block);
    ecBlocks.push(computeEcc(block, spec.ecPerBlock));
  }

  const interleaved = [];
  for (let i = 0; i < spec.dataPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      interleaved.push(dataBlocks[b][i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) {
      interleaved.push(ecBlocks[b][i]);
    }
  }
  return interleaved;
}

function createMatrix(size) {
  return {
    size,
    modules: Array.from({ length: size }, () => new Uint8Array(size)),
    isFunc: Array.from({ length: size }, () => new Uint8Array(size)),
  };
}

function setFunc(mat, r, c, val) {
  mat.modules[r][c] = val ? 1 : 0;
  mat.isFunc[r][c] = 1;
}

function placeFinder(mat, top, left) {
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = top + r;
      const cc = left + c;
      if (rr < 0 || rr >= mat.size || cc < 0 || cc >= mat.size) continue;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6 && (r === 0 || r === 6 || c === 0 || c === 6);
      const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      setFunc(mat, rr, cc, inOuter || inCore);
    }
  }
}

function placeAlignment(mat, cr, cc) {
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const isDark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      setFunc(mat, cr + r, cc + c, isDark);
    }
  }
}

function reserveFormatAreas(mat) {
  const n = mat.size;
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      mat.isFunc[8][i] = 1;
      mat.isFunc[i][8] = 1;
    }
  }
  for (let i = n - 8; i < n; i += 1) {
    mat.isFunc[8][i] = 1;
    mat.isFunc[i][8] = 1;
  }
  setFunc(mat, n - 8, 8, 1); // Dark module
}

function placeCodewords(mat, codewords) {
  const n = mat.size;
  const totalBits = codewords.length * 8;
  let bitIdx = 0;
  let up = true;

  for (let col = n - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < n; step += 1) {
      const r = up ? n - 1 - step : step;
      for (let dc = 0; dc < 2; dc += 1) {
        const c = col - dc;
        if (mat.isFunc[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx += 1;
        }
        mat.modules[r][c] = bit;
      }
    }
    up = !up;
  }
}

function computeFormatBits(mask) {
  // ECC Level M = 00
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  for (let i = 4; i >= 0; i -= 1) {
    if ((rem >> (i + 10)) & 1) {
      rem ^= 0x537 << i;
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function applyMaskAndFormat(base, mask) {
  const n = base.size;
  const out = createMatrix(n);
  const maskPred = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ][mask];

  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      const val = base.modules[r][c];
      out.modules[r][c] = base.isFunc[r][c] ? val : maskPred(r, c) ? val ^ 1 : val;
      out.isFunc[r][c] = base.isFunc[r][c];
    }
  }

  const fmt = computeFormatBits(mask);
  for (let i = 0; i <= 5; i += 1) out.modules[8][i] = (fmt >> (14 - i)) & 1;
  out.modules[8][7] = (fmt >> 8) & 1;
  out.modules[8][8] = (fmt >> 7) & 1;
  out.modules[7][8] = (fmt >> 6) & 1;
  for (let i = 0; i <= 5; i += 1) out.modules[i][8] = (fmt >> i) & 1;

  for (let i = 0; i <= 7; i += 1) out.modules[8][n - 1 - i] = (fmt >> i) & 1;
  for (let i = 0; i <= 6; i += 1) out.modules[n - 1 - i][8] = (fmt >> (14 - i)) & 1;

  return out;
}

function penaltyScore(mat) {
  const n = mat.size;
  const m = mat.modules;
  let score = 0;

  // Rule 1: Runs of >=5 same-colored modules in rows/cols
  const scanLine = (get) => {
    let runColor = get(0);
    let runLen = 1;
    for (let i = 1; i < n; i += 1) {
      const v = get(i);
      if (v === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = v;
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  };
  for (let i = 0; i < n; i += 1) {
    scanLine((c) => m[i][c]);
    scanLine((r) => m[r][i]);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < n - 1; r += 1) {
    for (let c = 0; c < n - 1; c += 1) {
      const v = m[r][c];
      if (m[r][c + 1] === v && m[r + 1][c] === v && m[r + 1][c + 1] === v) {
        score += 3;
      }
    }
  }

  // Rule 3: Finder-like 1:1:3:1:1 patterns
  const p1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
  const p2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
  const matchPat = (get, start) => {
    let m1 = true;
    let m2 = true;
    for (let k = 0; k < 11; k += 1) {
      const v = get(start + k);
      if (v !== p1[k]) m1 = false;
      if (v !== p2[k]) m2 = false;
    }
    return (m1 || m2) ? 40 : 0;
  };
  for (let i = 0; i < n; i += 1) {
    for (let s = 0; s <= n - 11; s += 1) {
      score += matchPat((c) => m[i][c], s);
      score += matchPat((r) => m[r][i], s);
    }
  }

  // Rule 4: Dark module balance
  let dark = 0;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      dark += m[r][c];
    }
  }
  const pct = (dark * 100) / (n * n);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

export function encodeQrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const version = chooseVersion(bytes.length);
  const spec = ECC_M_SPEC[version];
  const size = 17 + 4 * version;

  const base = createMatrix(size);
  placeFinder(base, 0, 0);
  placeFinder(base, 0, size - 7);
  placeFinder(base, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const dark = i % 2 === 0;
    setFunc(base, 6, i, dark);
    setFunc(base, i, 6, dark);
  }

  // Alignment patterns (skip corners occupied by finders)
  for (const r of spec.align) {
    for (const c of spec.align) {
      const nearTopLeft = r < 9 && c < 9;
      const nearTopRight = r < 9 && c > size - 10;
      const nearBottomLeft = r > size - 10 && c < 9;
      if (!nearTopLeft && !nearTopRight && !nearBottomLeft) {
        placeAlignment(base, r, c);
      }
    }
  }

  reserveFormatAreas(base);
  const codewords = encodeCodewords(bytes, version);
  placeCodewords(base, codewords);

  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = applyMaskAndFormat(base, mask);
    const s = penaltyScore(candidate);
    if (s < bestScore) {
      bestScore = s;
      best = candidate;
    }
  }
  return best;
}

/**
 * Renders a crisp, quiet-zoned inline SVG QR code inheriting `currentColor`.
 */
export function renderQrSvg(text, { quietZone = 2, className = "qr-svg" } = {}) {
  const { size, modules } = encodeQrMatrix(text);
  const dim = size + quietZone * 2;
  let d = "";
  for (let r = 0; r < size; r += 1) {
    let runStart = -1;
    for (let c = 0; c <= size; c += 1) {
      const isDark = c < size && modules[r][c] === 1;
      if (isDark && runStart === -1) {
        runStart = c;
      } else if (!isDark && runStart !== -1) {
        const w = c - runStart;
        d += `M${runStart + quietZone} ${r + quietZone}h${w}v1h-${w}z`;
        runStart = -1;
      }
    }
  }
  return `<svg class="${className}" width="148" height="148" viewBox="0 0 ${dim} ${dim}" shape-rendering="crispEdges" role="img" aria-label="QR code linking to profile card"><path fill="currentColor" d="${d}"/></svg>`;
}
