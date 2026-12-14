// Path profile page
// zlib inflate (RFC 1950 / 1951) for the terrain files: small, synchronous, no third-party code.
const inflate = (() => {
  const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  const fail = m => { throw new Error('inflate: ' + m); };

  // Canonical Huffman code: how many codes of each length, and the symbols in code order.
  function table(lengths) {
    const count = new Uint16Array(16), sym = new Uint16Array(lengths.length), offs = new Uint16Array(16);
    for (const l of lengths) count[l]++;
    count[0] = 0;
    for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
    lengths.forEach((l, i) => { if (l) sym[offs[l]++] = i; });
    return { count, sym };
  }
  const fixedLen = new Uint8Array(288).fill(8, 0, 144).fill(9, 144, 256).fill(7, 256, 280).fill(8, 280, 288);
  const FIXED_L = table(fixedLen), FIXED_D = table(new Uint8Array(30).fill(5));

  return function inflate(src) {
    if (src.length < 2 || (src[0] & 15) !== 8 || ((src[0] << 8) | src[1]) % 31) fail('not a zlib stream');
    if (src[1] & 32) fail('preset dictionaries are not supported');
    let pos = 2, bb = 0, bc = 0, out = new Uint8Array(Math.max(1024, src.length * 4)), op = 0;
    const bits = n => {
      while (bc < n) {
        if (pos >= src.length) fail('unexpected end of data');
        bb |= src[pos++] << bc;
        bc += 8;
      }
      const v = bb & ((1 << n) - 1);
      bb >>>= n;
      bc -= n;
      return v;
    };
    const room = n => {
      if (op + n <= out.length) return;
      const bigger = new Uint8Array(Math.max(out.length * 2, op + n));
      bigger.set(out.subarray(0, op));
      out = bigger;
    };
    const decode = t => {
      let code = 0, first = 0, index = 0;
      for (let len = 1; len < 16; len++) {
        code |= bits(1);
        const c = t.count[len];
        if (code - c < first) return t.sym[index + code - first];
        index += c;
        first = (first + c) << 1;
        code <<= 1;
      }
      return fail('bad Huffman code');
    };
    let last = 0;
    while (!last) {
      last = bits(1);
      const type = bits(2);
      if (type === 0) {
        bb = 0; bc = 0;
        if (pos + 4 > src.length) fail('unexpected end of data');
        const len = src[pos] | (src[pos + 1] << 8), nlen = src[pos + 2] | (src[pos + 3] << 8);
        pos += 4;
        if (len !== (~nlen & 0xffff)) fail('bad stored block length');
        if (pos + len > src.length) fail('unexpected end of data');
        room(len);
        out.set(src.subarray(pos, pos + len), op);
        op += len; pos += len;
        continue;
      }
      let lt, dt;
      if (type === 1) { lt = FIXED_L; dt = FIXED_D; }
      else if (type === 2) {
        const nlen = bits(5) + 257, ndist = bits(5) + 1, ncode = bits(4) + 4;
        const cl = new Uint8Array(19);
        for (let i = 0; i < ncode; i++) cl[ORDER[i]] = bits(3);
        const ct = table(cl), lens = new Uint8Array(nlen + ndist);
        for (let i = 0; i < nlen + ndist;) {
          const s = decode(ct);
          if (s < 16) { lens[i++] = s; continue; }
          let rep = 0, val = 0;
          if (s === 16) { if (!i) fail('repeat with no previous length'); val = lens[i - 1]; rep = 3 + bits(2); }
          else if (s === 17) rep = 3 + bits(3);
          else rep = 11 + bits(7);
          if (i + rep > nlen + ndist) fail('too many code lengths');
          lens.fill(val, i, i + rep);
          i += rep;
        }
        lt = table(lens.subarray(0, nlen));
        dt = table(lens.subarray(nlen));
      } else fail('invalid block type');
      for (;;) {
        let s = decode(lt);
        if (s < 256) { room(1); out[op++] = s; continue; }
        if (s === 256) break;
        s -= 257;
        if (s >= 29) fail('bad length code');
        const len = LBASE[s] + bits(LEXT[s]);
        const ds = decode(dt);
        if (ds >= 30) fail('bad distance code');
        const dist = DBASE[ds] + bits(DEXT[ds]);
        if (dist > op) fail('distance too far back');
        room(len);
        for (let k = 0; k < len; k++, op++) out[op] = out[op - dist];
      }
    }
    // Adler-32 of the output, stored big-endian right after the last block: catches damaged downloads.
    if (pos + 4 > src.length) fail('checksum missing (the data is cut short)');
    const want = ((src[pos] << 24) | (src[pos + 1] << 16) | (src[pos + 2] << 8) | src[pos + 3]) >>> 0;
    let a = 1, b = 0;
    for (let i = 0; i < op;) {
      const end = Math.min(op, i + 5552);
      for (; i < end; i++) { a += out[i]; b += a; }
      a %= 65521; b %= 65521;
    }
    if ((((b << 16) | a) >>> 0) !== want) fail('checksum mismatch (the data is damaged)');
    return out.slice(0, op);
  };
})();
