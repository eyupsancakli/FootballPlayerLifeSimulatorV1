/** Everything needed to continue a career. Stored as JSON on the player's device. */
export interface Career {
  /** Raise this when the shape changes, and convert older saves in parseCareer. */
  version: 1;
  playerName: string;
}

export function createCareer(playerName: string): Career {
  const name = playerName.trim();
  if (!name) throw new Error("A player needs a name");
  return { version: 1, playerName: name };
}

/** Reads a saved career. Returns null when the save is missing or unreadable. */
export function parseCareer(json: string | null): Career | null {
  if (!json) return null;
  try {
    const data = JSON.parse(json) as Partial<Career> | null;
    if (data?.version !== 1 || typeof data.playerName !== "string") return null;
    return createCareer(data.playerName);
  } catch {
    return null;
  }
}
