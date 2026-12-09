export function filterTracks(tracks, query) {
  const search = query.trim().toLocaleLowerCase('ru')
  if (!search) return tracks

  return tracks.filter(({ title, artist }) =>
    `${title ?? ''} ${artist ?? ''}`.toLocaleLowerCase('ru').includes(search),
  )
}
