const framesByImage = {
  '/media/bengali-wedding.webp': 'couple',
  '/media/gaye-holud.webp': 'marigold',
  '/media/rajbari-wedding.webp': 'rajbari',
  '/media/odisha-coast.webp': 'coast',
}

const framesByCategory = {
  wedding: 'rajbari',
  decor: 'marigold',
  destination: 'coast',
  film: 'couple',
}

export function photoFrame(src, category) {
  return framesByImage[src] ?? framesByCategory[category] ?? 'rajbari'
}
