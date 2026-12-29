/** Player-made country id carried by an invite link: ref_<user>_d<id>. */
export const invitedTo = () => {
  const raw = (window.Telegram?.WebApp as { initDataUnsafe?: { start_param?: string } } | undefined)?.initDataUnsafe?.start_param
    ?? new URLSearchParams(location.search).get('startapp') ?? ''
  return Number(/_d(\d{1,9})$/.exec(raw)?.[1]) || 0
}
