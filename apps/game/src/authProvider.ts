import { request, GUEST } from "./request.ts";
export type Session = {
  owner?: string;
  expires?: number;
  clientId?: string;
  nonce?: string;
};
type Google = {
  initialize: (o: {
    client_id: string;
    nonce: string;
    callback: (r: { credential: string }) => void;
  }) => void;
  renderButton: (el: HTMLElement, options: object) => void;
};
let loader: Promise<Google> | undefined;
function google() {
  return (loader ??= new Promise<Google>((ok, fail) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    const reset = () => {
      clearTimeout(timer);
      script.onload = script.onerror = null;
      script.remove();
      loader = undefined;
      fail(new Error("Google sign-in unavailable"));
    };
    const timer = setTimeout(reset, 12000);
    script.onerror = reset;
    script.onload = () => {
      const api = (
        window as Window & { google?: { accounts?: { id?: Google } } }
      ).google?.accounts?.id;
      if (!api?.initialize || !api.renderButton) return reset();
      clearTimeout(timer);
      script.onload = script.onerror = null;
      ok(api);
    };
    document.head.appendChild(script);
  }));
}

export interface AuthProvider {
  session(): Promise<Session>;
  mount(
    target: HTMLElement,
    clientId: string,
    nonce: string,
    locale: string,
    login: (credential: string) => Promise<void>,
  ): Promise<() => void>;
  exchange(credential: string): Promise<Session>;
}
export function activeSession(s: Session | undefined, now: number) {
  return (
    typeof s?.owner === "string" &&
    !!s.owner.trim() &&
    s.owner !== GUEST &&
    typeof s.expires === "number" &&
    Number.isFinite(s.expires) &&
    s.expires > now
  );
}
export const browserAuth: AuthProvider = {
  async session() {
    return (await request("session")).json();
  },
  async exchange(credential) {
    return (await request("google", "", 0, 0, credential)).json();
  },
  async mount(target, client_id, nonce, locale, login) {
    const api = await google();
    const holder = document.createElement("div");
    if (!target.isConnected) return () => {};
    api.initialize({
      client_id,
      nonce,
      callback: ({ credential }) => login(credential),
    });
    target.replaceChildren(holder);
    api.renderButton(holder, {
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      locale,
      width: Math.min(260, Math.max(200, target.clientWidth || 260)),
    });
    return () => holder.remove();
  },
};
