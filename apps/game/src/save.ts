import { parseCareer, type Career } from "@fpls/simulator";

const KEY = "fpls.career";

// Browsers can block storage, for example in private windows. The game still runs then.
export function loadCareer(): Career | null {
  try {
    return parseCareer(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

/** Returns false when the career could not be saved. */
export function saveCareer(career: Career | null): boolean {
  try {
    if (career) localStorage.setItem(KEY, JSON.stringify(career));
    else localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
