// Browser wordings of a failed dynamic import (Safari, Chrome, Firefox) and Vite's CSS preload failure
const CHUNK_LOAD_ERROR =
  /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|Unable to preload CSS/i

export const isChunkLoadError = (message: string) => CHUNK_LOAD_ERROR.test(message)
