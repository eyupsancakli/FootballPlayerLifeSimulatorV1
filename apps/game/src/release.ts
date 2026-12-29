export const release = "Gameplay 3.6.10 · Build 17.7.2";
export const buildNumber = release.split("Build ")[1]!;
export const channel = globalThis.location?.hostname === "footballplayersimulator.com" ? "" : " / TEST";
