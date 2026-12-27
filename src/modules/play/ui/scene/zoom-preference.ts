const STORAGE_KEY = "lanche-mania:zoom";

/** The last zoom the player chose, remembered per browser: a phone and a computer ask for different ones. */
export const zoomPreference = {
  read: (): number | null => {
    const zoom = Number(localStorage.getItem(STORAGE_KEY));
    return zoom > 0 && Number.isFinite(zoom) ? zoom : null;
  },
  write: (zoom: number): void => localStorage.setItem(STORAGE_KEY, zoom.toFixed(3)),
};
