import { neon } from './neonClient'

export async function upsertHistory({
  userId,
  videoId,
  title,
  thumbnailUrl,
  loopStart,
  loopEnd,
  speed,
}) {
  if (!neon || !userId || !videoId) return
  const { error } = await neon.from('history').upsert(
    {
      user_id: userId,
      video_id: videoId,
      title,
      thumbnail_url: thumbnailUrl,
      loop_start: loopStart,
      loop_end: loopEnd,
      speed,
      watched_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,video_id' },
  )
  if (error) console.error('[repit] upsertHistory:', error.message)
}

export async function fetchHistory(userId, limit = 30) {
  if (!neon || !userId) return []
  const { data, error } = await neon
    .from('history')
    .select('*')
    .eq('user_id', userId)
    .order('watched_at', { ascending: false })
    .limit(limit)
  if (error) {
    console.error('[repit] fetchHistory:', error.message)
    return []
  }
  return data ?? []
}

export async function deleteHistoryItem(userId, id) {
  if (!neon || !userId) return
  const { error } = await neon
    .from('history')
    .delete()
    .eq('user_id', userId)
    .eq('id', id)
  if (error) console.error('[repit] deleteHistoryItem:', error.message)
}

export async function clearHistory(userId) {
  if (!neon || !userId) return
  const { error } = await neon.from('history').delete().eq('user_id', userId)
  if (error) console.error('[repit] clearHistory:', error.message)
}
