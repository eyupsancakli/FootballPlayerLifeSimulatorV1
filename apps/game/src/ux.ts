import {currentLanguage} from './language.ts'
const copy={
retryGame:"Game unavailable · Retry|Juego no disponible · Reintentar|Jeu indisponible · Réessayer|Spiel nicht verfügbar · Erneut versuchen|اللعبة غير متاحة · أعد المحاولة|Gioco non disponibile · Riprova|Jogo indisponível · Tentar novamente|Oyun yüklenemedi · Tekrar dene",
quick:"Quick career|Carrera rápida|Carrière rapide|Schnellstart|مسيرة سريعة|Carriera rapida|Carreira rápida|Hızlı kariyer",
custom:"Custom career|Personalizar|Personnaliser|Anpassen|تخصيص المسيرة|Personalizza|Personalizar|Özel kariyer",
guest:"Free · No account needed|Gratis · Sin cuenta|Gratuit · Sans compte|Kostenlos · Ohne Konto|مجاني دون حساب|Gratis · Senza account|Grátis · Sem conta|Ücretsiz · Hesap gerekmez",
demo:"Try a demo career|Probar demo|Essayer la démo|Demo spielen|جرّب العرض التجريبي|Prova la demo|Jogar demonstração|Demoyu dene",
demoInfo:"Demo · Start a career to unlock all features.|Demo · Inicia una carrera para desbloquearlo todo.|Démo · Commence une carrière pour tout débloquer.|Demo · Starte eine Karriere für alle Funktionen.|عرض تجريبي · ابدأ مسيرة لفتح كل الميزات.|Demo · Inizia una carriera per sbloccare tutto.|Demo · Inicie uma carreira para desbloquear tudo.|Demo · Tüm özellikler için kariyere başla.",
form:"Recent form|Forma reciente|Forme récente|Letzte Form|المستوى الأخير|Forma recente|Forma recente|Son form",
compare:"Compare offers|Comparar ofertas|Comparer les offres|Angebote vergleichen|قارن العروض|Confronta offerte|Comparar propostas|Teklifleri karşılaştır",
guide:"Choose your training, check your inbox, then continue to the next event.|Elige tu entrenamiento, revisa el buzón y continúa al siguiente evento.|Choisis ton entraînement, consulte tes messages et passe à la suite.|Wähle dein Training, prüfe die Nachrichten und gehe weiter.|اختر تدريبك وراجع رسائلك ثم تابع للحدث التالي.|Scegli l’allenamento, controlla i messaggi e prosegui.|Escolha o treino, confira as mensagens e avance.|Antrenmanını seç, mesajlarını kontrol et ve ilerle.",
last:"Last played|Última partida|Dernière partie|Zuletzt gespielt|آخر لعب|Ultima partita|Último jogo|Son oyun",
search:"Search messages|Buscar mensajes|Rechercher un message|Nachrichten suchen|البحث في الرسائل|Cerca messaggi|Pesquisar mensagens|Mesaj ara",
preview:"Preview|Vista previa|Aperçu|Vorschau|معاينة|Anteprima|Prévia|Önizleme",
focus:"Needs attention|Requiere atención|À traiter|Zu erledigen|يتطلب الانتباه|Da fare|Requer atenção|Dikkat gerekiyor",
week:"Weekly summary|Resumen semanal|Bilan hebdomadaire|Wochenübersicht|ملخّص الأسبوع|Riepilogo settimanale|Resumo semanal|Haftalık özet",
board:"Player board|Panel de jugadores|Joueurs en ligne|Spielerübersicht|لوحة اللاعبين|Giocatori online|Painel de jogadores|Oyuncu panosu",
quickHint:"Choose a country, age and position. We’ll fill in the rest.|Elige país, edad y posición. Completamos el resto.|Choisis le pays, l’âge et le poste. On complète le reste.|Wähle Land, Alter und Position. Wir ergänzen den Rest.|اختر الدولة والعمر والمركز وسنكمل الباقي.|Scegli paese, età e ruolo. Completiamo il resto.|Escolha país, idade e posição. Completamos o resto.|Ülke, yaş ve pozisyon seç. Kalanını biz tamamlarız."
}
export function ux(k:keyof typeof copy){
 const values=copy[k].split("|")
 return values[["en","es","fr","de","ar","it","pt","tr"].indexOf(currentLanguage())]??values[0]!
}
