// Kept apart from Games, so the games are not downloaded before the home screen opens.
export let storyLink = ''
export const setStoryLink = (url: string | null | undefined) => { storyLink = url ?? '' }
