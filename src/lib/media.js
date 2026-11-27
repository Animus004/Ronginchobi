export function imageSource(value) {
  if (/^\/media\/[\w./-]+$/i.test(value || '') && !value.includes('..')) return value
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''
  } catch {
    return ''
  }
}

export function videoSource(value) {
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || url.username || url.password) return null
    const host = url.hostname.replace(/^www\./, '')
    const [, section, slug] = url.pathname.split('/')
    let youtubeId
    if (host === 'youtu.be') youtubeId = section
    if (['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host)) {
      youtubeId = section === 'watch' ? url.searchParams.get('v') : ['embed', 'shorts'].includes(section) ? slug : null
    }
    if (/^[\w-]{11}$/.test(youtubeId ?? '')) {
      return { embed: `https://www.youtube-nocookie.com/embed/${youtubeId}`, page: `https://www.youtube.com/watch?v=${youtubeId}` }
    }
    if (host === 'instagram.com' && ['p', 'reel', 'tv'].includes(section) && /^[\w-]{5,32}$/.test(slug ?? '')) {
      const page = `https://www.instagram.com/${section}/${slug}/`
      return { embed: `${page}embed/`, page }
    }
  } catch {
    return null
  }
  return null
}
