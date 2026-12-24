import { useSyncExternalStore } from "react";
import { useLanguage } from "./LanguageMenu.tsx";
type Prompt = Event & {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
let invite: Prompt | undefined;
let state: "guide" | "ready" | "waiting" | "installed" | "accepted" = "guide";
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function change(next: typeof state) {
  state = next;
  listeners.forEach((fn) => fn());
}
let prepared = false;
export function prepareInstall() {
  if (
    prepared ||
    location.origin !== "https://test.footballplayersimulator.com" ||
    location.pathname !== "/play"
  )
    return;
  prepared = true;
  if (!document.querySelector('link[rel="manifest"]')) {
    const link = document.createElement("link");
    link.rel = "manifest";
    link.crossOrigin = "use-credentials";
    link.href = "/fps.webmanifest";
    const icon = document.createElement("link");
    icon.rel = "apple-touch-icon";
    icon.href = "/fps-180.png";
    document.head.append(link);
    document.head.append(icon);
  }
  if (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone
  )
    change("installed");
  window.addEventListener("beforeinstallprompt", (event) => {
    if (state === "installed") return;
    event.preventDefault();
    invite = event as Prompt;
    change("ready");
  });
  window.addEventListener("appinstalled", () => {
    invite = undefined;
    change("installed");
  });
  if ("serviceWorker" in navigator)
    void navigator.serviceWorker
      .register("/fps-worker.js", { scope: "/play", updateViaCache: "none" })
      .catch(() => {});
}
async function install() {
  const pending = invite;
  if (!pending) return;
  invite = undefined;
  change("waiting");
  try {
    await pending.prompt();
    const { outcome } = await pending.userChoice;
    if (state === "waiting")
      change(outcome === "accepted" ? "accepted" : "guide");
  } catch {
    if (state === "waiting") change("guide");
  }
}
const labels = {
  en: [
    "Install FPS27",
    "Installed",
    "Back up your career before switching apps. Connect to launch and sign in to load a cloud copy.",
    "Share → Add to Home Screen",
    "Browser menu → Install app or Add to Home Screen",
  ],
  tr: [
    "FPS27’yi yükle",
    "Yüklendi",
    "Uygulama değiştirmeden önce kariyerini yedekle. Açmak için internete bağlan ve bulut kaydını yüklemek için giriş yap.",
    "Paylaş → Ana Ekrana Ekle",
    "Tarayıcı menüsü → Uygulamayı yükle veya Ana ekrana ekle",
  ],
  es: [
    "Instalar FPS27",
    "Instalado",
    "Guarda una copia antes de cambiar de aplicación. Conéctate para abrir el juego e inicia sesión para cargar la copia.",
    "Compartir → Añadir a pantalla de inicio",
    "Menú → Instalar aplicación o Añadir a pantalla de inicio",
  ],
  fr: [
    "Installer FPS27",
    "Installé",
    "Sauvegardez avant de changer d’application. Le lancement nécessite Internet. Connectez-vous pour charger la copie.",
    "Partager → Sur l’écran d’accueil",
    "Menu → Installer ou Ajouter à l’écran d’accueil",
  ],
  de: [
    "FPS27 installieren",
    "Installiert",
    "Sichere deine Karriere vor dem App-Wechsel. Zum Start ist Internet nötig. Melde dich für den Cloud-Spielstand an.",
    "Teilen → Zum Home-Bildschirm",
    "Browsermenü → App installieren oder Zum Startbildschirm hinzufügen",
  ],
  it: [
    "Installa FPS27",
    "Installato",
    "Salva prima di cambiare app. Serve Internet per avviare il gioco. Accedi per caricare la copia.",
    "Condividi → Aggiungi alla schermata Home",
    "Menu → Installa app o Aggiungi alla schermata Home",
  ],
  pt: [
    "Instalar FPS27",
    "Instalado",
    "Guarda a carreira antes de mudar de aplicação. Liga-te à Internet para abrir e inicia sessão para carregar a cópia.",
    "Partilhar → Adicionar ao ecrã principal",
    "Menu → Instalar ou Adicionar ao ecrã principal",
  ],
  ar: [
    "تثبيت FPS27",
    "تم التثبيت",
    "احفظ نسخة قبل تبديل التطبيق. اتصل بالإنترنت لفتح اللعبة وسجّل الدخول لتحميل النسخة السحابية.",
    "مشاركة ← إضافة إلى الشاشة الرئيسية",
    "قائمة المتصفح ← تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية",
  ],
};
export function Install() {
  const [title, done, tip, apple, menu] = labels[useLanguage()];
  const mode = useSyncExternalStore(
    subscribe,
    () => state,
    () => "guide",
  );
  return (
    <section
      style={{
        background: "var(--raise, #142533)",
        color: "var(--tx, #fff)",
        padding: 16,
        borderRadius: 8,
        overflowWrap: "anywhere",
        marginBlock: 12,
      }}
      aria-live="polite"
    >
      <h3>{mode === "installed" ? "FPS27 · " + done : title}</h3>
      <p style={{ marginBlock: 10 }}>{tip}</p>
      {mode === "ready" ? (
        <button className="primary" style={{ minHeight: 46 }} onClick={install}>
          {title}
        </button>
      ) : mode === "guide" ? (
        <>
          <p>
            <b>iPhone / iPad · Safari</b>
            <br />
            {apple}
          </p>
          <p style={{ marginTop: 8 }}>
            <b>Android / Chrome / Edge</b>
            <br />
            {menu}
          </p>
        </>
      ) : mode === "installed" || mode === "accepted" ? null : (
        <p>{title}…</p>
      )}
    </section>
  );
}
