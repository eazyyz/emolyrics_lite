export function pickerSpace(anchor, limit) {
  const bounds = anchor.closest('main')?.getBoundingClientRect()
  const { top, bottom } = anchor.getBoundingClientRect()
  const above = top - (bounds?.top ?? 0) - 12
  const below = (bounds?.bottom ?? window.innerHeight) - bottom - 12
  const opensBelow = above < 190 && below > above
  return { maxHeight: Math.min(limit, Math.max(0, opensBelow ? below : above)), opensBelow }
}
