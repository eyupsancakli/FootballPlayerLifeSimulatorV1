const limits = [5000, 10000, 20000, 25000, 35000, 45000, 56000];
export function level(seats: number) {
  return 1 + limits.filter((n) => seats >= n).length;
}
export function expansion(old: number, now: number) {
  return old > 0 && level(now) > level(old);
}
export function validColour(c: unknown) {
  if (typeof c === "string" && /^#[a-f0-9]{6}$/i.test(c))
    return c.toLowerCase();
  console.warn("Invalid stadium colour, using grey");
  return "#888888";
}
export function groundMail(channel: string, text: string) {
  if (channel !== "Stadium") return;
  const m = /^(.+) · (\d+) seats · #(\d+)$/.exec(text);
  if (m) return { name: m[1]!, cap: Number(m[2]), id: Number(m[3]) };
}
const copy = {
  en: "Single stand|Twin stands|Four stands|Horseshoe|Enclosed bowl|Double tier|Oval canopy|Crown roof|{n} new seats, ready in {y}|Stadium expanded|Seat colours|white|black|grey|blue|red|yellow|green|sky blue|navy|claret|orange|purple|pink",
  es: "Grada única|Dos gradas|Cuatro gradas|Herradura|Recinto cerrado|Dos niveles|Cubierta ovalada|Techo de corona|{n} asientos nuevos en {y}|Estadio ampliado|Colores de los asientos|blanco|negro|gris|azul|rojo|amarillo|verde|celeste|azul marino|granate|naranja|morado|rosa",
  fr: "Tribune unique|Deux tribunes|Quatre tribunes|Fer à cheval|Enceinte fermée|Deux niveaux|Toit ovale|Toit en couronne|{n} nouvelles places en {y}|Stade agrandi|Couleurs des sièges|blanc|noir|gris|bleu|rouge|jaune|vert|bleu ciel|bleu marine|bordeaux|orange|violet|rose",
  de: "Einzeltribüne|Zwei Tribünen|Vier Tribünen|Hufeisen|Geschlossene Arena|Zwei Ränge|Ovaldach|Kronendach|{n} neue Plätze ab {y}|Stadion erweitert|Sitzfarben|Weiß|Schwarz|Grau|Blau|Rot|Gelb|Grün|Hellblau|Marineblau|Weinrot|Orange|Violett|Rosa",
  ar: "مدرج واحد|مدرجان|أربعة مدرجات|حدوة حصان|مدرجات مغلقة|طابقان|سقف بيضاوي|سقف تاجي|{n} مقعد إضافي في {y}|تم توسيع الملعب|ألوان المقاعد|أبيض|أسود|رمادي|أزرق|أحمر|أصفر|أخضر|أزرق سماوي|كحلي|عنابي|برتقالي|بنفسجي|وردي",
  it: "Tribuna singola|Due tribune|Quattro tribune|Ferro di cavallo|Anello chiuso|Doppio anello|Copertura ovale|Tetto a corona|{n} nuovi posti nel {y}|Stadio ampliato|Colori dei sedili|bianco|nero|grigio|blu|rosso|giallo|verde|azzurro|blu scuro|granata|arancione|viola|rosa",
  pt: "Bancada única|Duas bancadas|Quatro bancadas|Ferradura|Recinto fechado|Dois anéis|Cobertura oval|Cobertura em coroa|{n} novos lugares em {y}|Estádio ampliado|Cores dos assentos|branco|preto|cinzento|azul|vermelho|amarelo|verde|azul-celeste|azul-marinho|bordô|laranja|roxo|rosa",
  tr: "Tek tribün|İki tribün|Dört tribün|At nalı|Kapalı çanak|İki katlı tribün|Oval çatı|Taç çatı|{n} yeni koltuk {y} yılında hazır|Stadyum genişletildi|Koltuk renkleri|beyaz|siyah|gri|mavi|kırmızı|sarı|yeşil|gök mavisi|lacivert|bordo|turuncu|mor|pembe",
};
export const groundWords = (lang: keyof typeof copy) => copy[lang].split("|");
export const rgb = (c: string) =>
  [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export function colourName(c: string, words: string[]) {
  const target = rgb(c);
  const distances = [
    "ffffff",
    "151515",
    "888888",
    "205bda",
    "df182c",
    "ffd21a",
    "00864a",
    "75c5fa",
    "11285a",
    "761638",
    "fa7712",
    "803dc0",
    "ef77ad",
  ].map((hex) =>
    rgb("#" + hex).reduce((sum, v, i) => sum + (target[i]! - v) ** 2, 0),
  );
  return words[11 + distances.indexOf(Math.min(...distances))];
}
