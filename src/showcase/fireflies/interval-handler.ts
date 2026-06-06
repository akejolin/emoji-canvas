declare global {
  interface Window {
    gameIntervals?: Record<string, ReturnType<typeof setInterval>>
  }
}

export const removeInterval = (intervalName: string): null => {
  if (window.hasOwnProperty('gameIntervals')) {
    if (window.gameIntervals?.hasOwnProperty(intervalName)) {
      clearInterval(window.gameIntervals[intervalName])
    }
  }
  return null
}

export const addInterval = (intervalName: string, time: number, callback: () => void = () => {}): null => {
  if (!window.gameIntervals) {
    window.gameIntervals = {}
  }
  removeInterval(intervalName)
  window.gameIntervals[intervalName] = setInterval(() => {
    callback()
  }, Number(time))
  return null
}

export const clearAllIntervals = (): null => {
  if (!window.gameIntervals) {
    return null
  }
  const keys = Object.keys(window.gameIntervals)
  for (const key of keys) {
    removeInterval(key)
  }
  return null
}
