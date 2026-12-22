const $ = id => document.getElementById(id),
  v = $('v'),
  box = $('box')
let crop = { x: 0, y: 0, w: 1, h: 1 },
  dur = 0,
  file,
  url,
  cancel = false
const show = id => {
  ;['intro', 'edit', 'work', 'out'].forEach(s => ($(s).hidden = s !== id))
  $(id).querySelector('h2').focus()
}
const PRESETS = {
  tumblr: {
    soft: 3e6,
    max: 9.9e6,
    w: 540,
    note: 'Up to 540 px wide. Aims under 3 MB, never over 10 MB.'
  },
  discord: {
    soft: 10e6,
    max: 19.9e6,
    w: 540,
    note: 'Stays under the 20 MB limit for free accounts.'
  },
  chat: {
    soft: 5e6,
    max: 9.9e6,
    w: 480,
    note: 'A good fit for texts and DMs. Stays under 10 MB.'
  },
  small: {
    soft: 2e6,
    max: 2e6,
    w: 400,
    note: 'Stays under 2 MB, for email and forums.'
  },
  best: {
    soft: 25e6,
    max: 25e6,
    w: 720,
    note: 'Up to 720 px wide and 25 MB. May be too big for some apps.'
  }
}
$('preset').onchange = () =>
  ($('hint').textContent = PRESETS[$('preset').value].note)
const say = t => ($('msg').textContent = t || '')

function load (f) {
  if (!f) return
  say('Opening video…')
  if (v.src) URL.revokeObjectURL(v.src)
  v.src = URL.createObjectURL(f)
  v.load()
}
v.onloadedmetadata = () => {
  dur = v.duration
  if (!isFinite(dur) || !v.videoWidth) {
    v.onerror()
    return
  }
  $('s').max = $('e').max = dur
  $('s').value = 0
  $('e').value = Math.min(dur, 5)
  crop = { x: 0, y: 0, w: 1, h: 1 }
  drawBox()
  labels()
  show('edit')
  say('')
  v.play()
    .then(() => {
      v.pause()
      v.currentTime = 0
    })
    .catch(() => {})
}
v.onerror = () => {
  show('intro')
  say('This browser can’t open that video. Try an MP4 or MOV file.')
}
$('file').onchange = e => {
  load(e.target.files[0])
  e.target.value = ''
}
const drop = $('drop')
drop.ondragover = e => {
  e.preventDefault()
  drop.classList.add('over')
}
drop.ondragleave = () => drop.classList.remove('over')
drop.ondrop = e => {
  e.preventDefault()
  drop.classList.remove('over')
  load(e.dataTransfer.files[0])
}
document.querySelectorAll('.again').forEach(
  b =>
    (b.onclick = () => {
      v.pause()
      show('intro')
      say('')
    })
)

function labels () {
  ;['s', 'e'].forEach(k =>
    $(k).setAttribute('aria-valuetext', (+$(k).value).toFixed(1) + ' seconds')
  )
  $('sl').textContent = (+$('s').value).toFixed(1) + ' s'
  $('el').textContent = (+$('e').value).toFixed(1) + ' s'
}
function trim (moved) {
  let a = +$('s').value,
    b = +$('e').value
  if (moved === 's') {
    if (b < a + 0.5) b = a + 0.5
    if (b > a + 15) b = a + 15
  } else {
    if (a > b - 0.5) a = b - 0.5
    if (a < b - 15) a = b - 15
  }
  $('s').value = Math.max(0, a)
  $('e').value = Math.min(dur, b)
  labels()
  v.pause()
  v.currentTime = +$(moved).value
}
$('s').oninput = () => trim('s')
$('e').oninput = () => trim('e')
$('play').onclick = () => {
  v.currentTime = +$('s').value
  v.play()
}
v.ontimeupdate = () => {
  if (!v.paused && v.currentTime >= +$('e').value) v.pause()
}

const KEYS = { cx: 'x', cy: 'y', cw: 'w', ch: 'h' }
for (const id in KEYS)
  $(id).oninput = () => {
    const k = KEYS[id]
    crop[k] = $(id).value / 100
    crop.x = Math.min(crop.x, 1 - (k === 'x' ? 0.15 : crop.w))
    crop.y = Math.min(crop.y, 1 - (k === 'y' ? 0.15 : crop.h))
    crop.w = Math.min(crop.w, 1 - crop.x)
    crop.h = Math.min(crop.h, 1 - crop.y)
    drawBox()
  }
$('reset').onclick = () => {
  crop = { x: 0, y: 0, w: 1, h: 1 }
  drawBox()
}
function drawBox () {
  for (const id in KEYS) {
    $(id).value = Math.round(crop[KEYS[id]] * 100)
    $(id).setAttribute('aria-valuetext', $(id).value + ' percent')
  }
  Object.assign(box.style, {
    left: crop.x * 100 + '%',
    top: crop.y * 100 + '%',
    width: crop.w * 100 + '%',
    height: crop.h * 100 + '%'
  })
}
box.onpointerdown = e => {
  e.preventDefault()
  box.setPointerCapture(e.pointerId)
  const k = e.target.className,
    o = { ...crop },
    r = v.getBoundingClientRect(),
    sx = e.clientX,
    sy = e.clientY,
    m = 0.15
  box.onpointermove = ev => {
    const dx = (ev.clientX - sx) / r.width,
      dy = (ev.clientY - sy) / r.height,
      cl = (n, a, b) => Math.min(b, Math.max(a, n))
    if (!k) {
      crop.x = cl(o.x + dx, 0, 1 - o.w)
      crop.y = cl(o.y + dy, 0, 1 - o.h)
    } else {
      if (k[1] === 'w') {
        crop.x = cl(o.x + dx, 0, o.x + o.w - m)
        crop.w = o.x + o.w - crop.x
      } else crop.w = cl(o.w + dx, m, 1 - o.x)
      if (k[0] === 'n') {
        crop.y = cl(o.y + dy, 0, o.y + o.h - m)
        crop.h = o.y + o.h - crop.y
      } else crop.h = cl(o.h + dy, m, 1 - o.y)
    }
    drawBox()
  }
  box.onpointerup = box.onpointercancel = () => (box.onpointermove = null)
}

function seek (t) {
  return new Promise(res => {
    const done = () => {
      clearTimeout(timer)
      v.removeEventListener('seeked', done)
      setTimeout(res, 15)
    }
    const timer = setTimeout(done, 2000)
    v.addEventListener('seeked', done)
    v.currentTime = t
  })
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
/* Encodes one attempt. Stops early if it is clearly going to be too big. */
async function encode (set, a, b, limit, note) {
  const sw = crop.w * v.videoWidth,
    sh = crop.h * v.videoHeight
  const w = Math.round(Math.min(set[0], sw)),
    h = Math.max(1, Math.round((w * sh) / sw)),
    fps = set[1]
  const n = Math.max(2, Math.floor((b - a) * fps))
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const g = cv.getContext('2d', { willReadFrequently: true })
  g.imageSmoothingQuality = 'high'
  const grab = async i => {
    if (cancel) throw 'cancel'
    await seek(Math.min(a + i / fps, dur - 0.01))
    g.drawImage(
      v,
      crop.x * v.videoWidth,
      crop.y * v.videoHeight,
      sw,
      sh,
      0,
      0,
      w,
      h
    )
    return g.getImageData(0, 0, w, h).data
  }
  note('Choosing colors…', 0)
  const samples = []
  for (let i = 0; i < 8; i++)
    samples.push(await grab(Math.floor((i * (n - 1)) / 7)))
  const pal = palette(samples),
    near = new Int16Array(32768).fill(-1)
  const find = (r, gr, bl) => {
    const key = ((r >> 3) << 10) | ((gr >> 3) << 5) | (bl >> 3)
    if (near[key] < 0) {
      let best = 1e9
      pal.forEach((p, i) => {
        const d =
          2 * (p[0] - r) ** 2 + 4 * (p[1] - gr) ** 2 + 3 * (p[2] - bl) ** 2
        if (d < best) {
          best = d
          near[key] = i
        }
      })
    }
    return near[key]
  }
  const word = x => [x & 255, x >> 8]
  const head = [71, 73, 70, 56, 57, 97, ...word(w), ...word(h), 247, 0, 0]
  for (let i = 0; i < 256; i++) head.push(...(pal[i] || [0, 0, 0]))
  head.push(
    33,
    255,
    11,
    ...[...'NETSCAPE2.0'].map(c => c.charCodeAt(0)),
    3,
    1,
    0,
    0,
    0
  )
  const parts = [new Uint8Array(head)]
  let total = head.length
  const prev = new Uint8Array(w * h * 3),
    shown = new Uint8Array(w * h),
    px = new Uint8Array(w * h)
  for (let f = 0; f < n; f++) {
    const d = await grab(f)
    for (let y = 0, p = 0; y < h; y++)
      for (let x = 0; x < w; x++, p++) {
        const r = d[p * 4],
          gr = d[p * 4 + 1],
          bl = d[p * 4 + 2]
        if (
          f &&
          Math.abs(r - prev[p * 3]) +
            Math.abs(gr - prev[p * 3 + 1]) +
            Math.abs(bl - prev[p * 3 + 2]) <
            10
        ) {
          px[p] = 255
          continue
        }
        prev[p * 3] = r
        prev[p * 3 + 1] = gr
        prev[p * 3 + 2] = bl
        const t = BAYER[(y & 3) * 4 + (x & 3)] - 7.5,
          c = x => Math.max(0, Math.min(255, x + t)) | 0
        const i = find(c(r), c(gr), c(bl))
        px[p] = f && i === shown[p] ? 255 : i
        shown[p] = i
      }
    const delay =
      Math.round(((f + 1) * 100) / fps) - Math.round((f * 100) / fps)
    const out = [
      33,
      249,
      4,
      f ? 5 : 4,
      ...word(delay),
      255,
      0,
      44,
      0,
      0,
      0,
      0,
      ...word(w),
      ...word(h),
      0
    ]
    lzw(px, out)
    parts.push(new Uint8Array(out))
    total += out.length
    note('Making your GIF…', (f + 1) / n)
    const projected = (total * n) / (f + 1)
    if (total > limit || (f >= 11 && projected > limit * 1.15))
      return { size: Math.max(projected, total) }
  }
  parts.push(new Uint8Array([59]))
  return {
    size: total + 1,
    w,
    h,
    fps,
    blob: total < limit ? new Blob(parts, { type: 'image/gif' }) : null
  }
}

/* Best first: [width, frames per second] */
const LADDER = [
  [720, 15],
  [640, 12],
  [540, 15],
  [540, 12],
  [480, 12],
  [420, 12],
  [400, 10],
  [360, 10],
  [320, 10],
  [268, 10],
  [268, 8],
  [220, 8],
  [180, 6],
  [140, 5]
]
const cost = s => Math.min(s[0], crop.w * v.videoWidth) ** 2 * s[1]

$('go').onclick = async () => {
  cancel = false
  v.pause()
  show('work')
  say('')
  const a = +$('s').value,
    b = +$('e').value
  /* Aim under 3 MB; allow up to 10 MB if 3 MB would mean a small or choppy GIF */
  const p = PRESETS[$('preset').value],
    L = LADDER.filter(r => r[0] <= p.w)
  let limit = p.soft,
    i = 0,
    result
  try {
    while (i < L.length) {
      const r = await encode(L[i], a, b, limit, (t, q) => {
        if ($('status').textContent !== t) $('status').textContent = t
        $('bar').value = q
      })
      if (r.blob) {
        result = r
        break
      }
      let j = i + 1
      while (j < L.length - 1 && (r.size * cost(L[j])) / cost(L[i]) > limit) j++
      if (limit < p.max && (!L[j] || L[j][0] < 400)) {
        limit = p.max
        if (r.size >= limit) i = 0
        continue
      }
      i = j
    }
    if (!result) throw 'big'
    if (url) URL.revokeObjectURL(url)
    url = URL.createObjectURL(result.blob)
    file = new File([result.blob], 'clip.gif', { type: 'image/gif' })
    $('gif').src = $('dl').href = url
    const mb = result.size / 1e6
    $('info').textContent = `${(result.size / 1e6).toFixed(1)} MB, ${
      result.w
    } × ${result.h}, ${result.fps} frames per second.`
    still = matchMedia('(prefers-reduced-motion: reduce)').matches
    await $('gif')
      .decode()
      .catch(() => {})
    motion()
    $('share').hidden = !(
      navigator.canShare && navigator.canShare({ files: [file] })
    )
    show('out')
  } catch (err) {
    show('edit')
    say(
      err === 'cancel'
        ? 'Cancelled.'
        : 'Couldn’t make the GIF. Try a shorter clip or a tighter crop.'
    )
  }
}
$('stop').onclick = () => (cancel = true)
$('back').onclick = () => show('edit')
$('share').onclick = () => navigator.share({ files: [file] }).catch(() => {})
let still = false
function motion () {
  const g = $('gif'),
    c = $('frame')
  if (still) {
    c.width = g.naturalWidth
    c.height = g.naturalHeight
    c.getContext('2d').drawImage(g, 0, 0)
  }
  g.hidden = still
  c.hidden = !still
  $('pause').textContent = still ? 'Play animation' : 'Pause animation'
}
$('pause').onclick = () => {
  still = !still
  motion()
}
