// Paste your ID only: G-XXXXXXXXXX (Google Analytics) or GTM-XXXXXXX (Tag Manager).
// Don't add Google's snippet to the HTML. Leave empty for no tracking and no banner.
const GA_ID = 'GTM-P3CG3N4T'
;(() => {
  if (!GA_ID) return
  const el = id => document.getElementById(id),
    KEY = 'analytics-consent'
  const read = () => {
    try {
      return localStorage.getItem(KEY)
    } catch {
      return null
    }
  }
  let loaded = false
  function load () {
    if (loaded) return
    loaded = true
    window.dataLayer = window.dataLayer || []
    function gtag () {
      dataLayer.push(arguments)
    }
    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    })
    const gtm = GA_ID.startsWith('GTM-')
    if (gtm) dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
    else {
      gtag('js', new Date())
      gtag('config', GA_ID)
    }
    const s = document.createElement('script')
    s.src =
      'https://www.googletagmanager.com/' +
      (gtm ? 'gtm.js' : 'gtag/js') +
      '?id=' +
      GA_ID
    document.head.append(s)
  }
  // Padding at the bottom lets people scroll anything out from under the pop-up.
  function open (yes) {
    el('consent').hidden = !yes
    const space = yes ? el('consent').offsetHeight + 32 + 'px' : ''
    document.body.style.paddingBottom =
      document.documentElement.style.scrollPaddingBottom = space
  }
  function choose (value) {
    try {
      localStorage.setItem(KEY, value)
    } catch {}
    open(false)
    if (value === 'yes') {
      window['ga-disable-' + GA_ID] = false
      load()
      return
    }
    window['ga-disable-' + GA_ID] = true
    const parts = location.hostname.split('.')
    for (const c of document.cookie.split(';')) {
      const name = c.split('=')[0].trim()
      if (!name.startsWith('_ga')) continue
      const gone = name + '=; Max-Age=0; path=/'
      document.cookie = gone
      parts.forEach(
        (_, i) =>
          (document.cookie = gone + '; domain=.' + parts.slice(i).join('.'))
      )
    }
  }
  el('accept').onclick = () => choose('yes')
  el('reject').onclick = () => choose('no')
  // The settings button appears only on the privacy page.
  if (!el('file')) {
    const button = el('cookie-settings')
    document.querySelector('main').append(button)
    button.hidden = false
    button.onclick = () => {
      open(true)
      el('ct').focus()
    }
  }
  // A browser "Global Privacy Control" signal counts as a rejection until the person chooses otherwise.
  const saved = read() || (navigator.globalPrivacyControl ? 'no' : null)
  if (saved === 'yes') load()
  else if (!saved) open(true)
})()
