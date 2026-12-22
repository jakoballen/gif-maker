/* Palette: median cut over 15-bit color counts */
function palette (samples) {
  const hist = new Uint32Array(32768)
  for (const d of samples)
    for (let i = 0; i < d.length; i += 4)
      hist[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++
  const all = []
  hist.forEach((n, c) => {
    if (n) all.push({ n, v: [c >> 10, (c >> 5) & 31, c & 31] })
  })
  const measure = list => {
    let best = 0,
      ch = 0,
      n = 0
    list.forEach(c => (n += c.n))
    for (let k = 0; k < 3; k++) {
      let lo = 31,
        hi = 0
      for (const c of list) {
        lo = Math.min(lo, c.v[k])
        hi = Math.max(hi, c.v[k])
      }
      if (hi - lo > best) {
        best = hi - lo
        ch = k
      }
    }
    return { list, ch, n, score: best * Math.sqrt(n) }
  }
  const boxes = [measure(all)]
  while (boxes.length < 255) {
    boxes.sort((a, b) => b.score - a.score)
    const b = boxes[0]
    if (!b.score) break
    b.list.sort((p, q) => p.v[b.ch] - q.v[b.ch])
    let acc = 0,
      i = 0
    while (i < b.list.length - 1 && acc < b.n / 2) acc += b.list[i++].n
    boxes.splice(0, 1, measure(b.list.slice(0, i)), measure(b.list.slice(i)))
  }
  return boxes.map(b =>
    [0, 1, 2].map(k =>
      Math.round(
        ((b.list.reduce((s, c) => s + c.v[k] * c.n, 0) / b.n) * 255) / 31
      )
    )
  )
}

function lzw (px, out) {
  let size = 9,
    next = 258,
    buf = 0,
    bits = 0
  const dict = new Map(),
    bytes = []
  const emit = c => {
    buf |= c << bits
    bits += size
    while (bits >= 8) {
      bytes.push(buf & 255)
      buf >>= 8
      bits -= 8
    }
  }
  emit(256)
  let pre = px[0]
  for (let i = 1; i < px.length; i++) {
    const k = px[i],
      key = (pre << 8) | k,
      c = dict.get(key)
    if (c !== undefined) {
      pre = c
      continue
    }
    emit(pre)
    if (next === 4096) {
      emit(256)
      dict.clear()
      next = 258
      size = 9
    } else {
      if (next >= 1 << size) size++
      dict.set(key, next++)
    }
    pre = k
  }
  emit(pre)
  if (next >= 1 << size && size < 12) size++
  emit(257)
  if (bits) bytes.push(buf & 255)
  out.push(8)
  for (let i = 0; i < bytes.length; i += 255) {
    const s = bytes.slice(i, i + 255)
    out.push(s.length, ...s)
  }
  out.push(0)
}
