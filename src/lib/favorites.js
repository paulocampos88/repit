import { neon } from './neonClient'

export async function fetchFavorites(userId) {
  if (!neon || !userId) return []
  const { data, error } = await neon
    .from('favorites')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('[repit] fetchFavorites:', error.message)
    return []
  }
  return data ?? []
}

export async function isFavorite(userId, videoId) {
  if (!neon || !userId || !videoId) return false
  const { data, error } = await neon
    .from('favorites')
    .select('id')
    .eq('user_id', userId)
    .eq('video_id', videoId)
    .maybeSingle()
  if (error) {
    console.error('[repit] isFavorite:', error.message)
    return false
  }
  return Boolean(data)
}

export async function addFavorite({ userId, videoId, title, thumbnailUrl }) {
  if (!neon || !userId || !videoId) return
  const { error } = await neon.from('favorites').upsert(
    { user_id: userId, video_id: videoId, title, thumbnail_url: thumbnailUrl },
    { onConflict: 'user_id,video_id' },
  )
  if (error) console.error('[repit] addFavorite:', error.message)
}

export async function removeFavorite(userId, videoId) {
  if (!neon || !userId || !videoId) return
  const { error } = await neon
    .from('favorites')
    .delete()
    .eq('user_id', userId)
    .eq('video_id', videoId)
  if (error) console.error('[repit] removeFavorite:', error.message)
}
