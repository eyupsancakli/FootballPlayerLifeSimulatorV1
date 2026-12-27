import {currentLanguage} from './language.ts'
const copy={
quests:"Challenges|Desafíos|Défis|Aufgaben|التحديات|Sfide|Desafios|Görevler",
cards:"Milestones & cards|Hitos y tarjetas|Jalons et cartes|Meilensteine & Karten|الإنجازات والبطاقات|Traguardi e carte|Marcos e cartões|Başarılar ve kartlar",
welcome:"Welcome back|Te damos la bienvenida|Bon retour|Willkommen zurück|مرحبًا بعودتك|Bentornato|Boas-vindas|Tekrar hoş geldin",
day:"Today · Finish one fixture|Hoy · Completa un partido|Aujourd’hui · Terminer un match|Heute · Ein Spiel abschließen|اليوم · أكمل مباراة|Oggi · Completa una partita|Hoje · Conclui um jogo|Bugün · Bir maçı tamamla",
weekly:"This week · Finish three fixtures|Esta semana · Completa tres partidos|Cette semaine · Terminer trois matchs|Diese Woche · Drei Spiele abschließen|هذا الأسبوع · أكمل ثلاث مباريات|Settimana · Completa tre partite|Esta semana · Conclui três jogos|Bu hafta · Üç maçı tamamla",
reset:"Resets at midnight UTC and Mondays. Card colours stay on this device.|Reinicio a medianoche UTC y los lunes. Colores en este dispositivo.|Minuit UTC et lundi. Couleurs sur cet appareil.|Mitternacht UTC und montags. Farben auf diesem Gerät.|التحديث منتصف الليل UTC ويوم الاثنين. الألوان على هذا الجهاز.|Ripristino a mezzanotte UTC e lunedì. Colori su questo dispositivo.|Reinicia à meia-noite UTC e às segundas. Cores neste dispositivo.|UTC gece yarısı ve pazartesi yenilenir. Renkler bu cihazda.",
streak:"Day streak|Días seguidos|Jours de suite|Tage in Folge|أيام متتالية|Giorni di fila|Dias seguidos|Gün serisi",
png:"Download PNG|Descargar PNG|Télécharger PNG|PNG speichern|تنزيل PNG|Scarica PNG|Transferir PNG|PNG indir",
share:"Share or copy text|Compartir o copiar|Partager ou copier|Teilen oder kopieren|مشاركة أو نسخ|Condividi o copia|Partilhar ou copiar|Paylaş veya kopyala",
copied:"Text copied|Texto copiado|Texte copié|Text kopiert|تم النسخ|Testo copiato|Texto copiado|Metin kopyalandı",
retryShare:"Try downloading the card.|Descarga la tarjeta.|Télécharge la carte.|Karte herunterladen.|نزّل البطاقة.|Scarica la carta.|Transfere o cartão.|Kartı indir.",
safeShare:"Your name and account stay private.|Sin nombre ni cuenta.|Nom et compte masqués.|Name und Konto bleiben privat.|اسمك وحسابك مخفيان.|Nome e account nascosti.|Nome e conta ocultos.|Adın ve hesabın gizli.",
rank:"Global career leaderboard|Clasificación mundial|Classement mondial|Weltrangliste|الترتيب العالمي|Classifica globale|Classificação mundial|Dünya sıralaması",
best:"Top 50 · Best career per account. Completed seasons with appearances only. Player-submitted stats.|50 mejores · Una carrera por cuenta. Temporadas completas con partidos. Datos de jugadores.|Top 50 · Une carrière par compte. Saisons terminées et jouées. Données des joueurs.|Top 50 · Eine Karriere je Konto. Beendete Saisons mit Einsätzen. Spielerangaben.|أفضل 50 · مسيرة واحدة لكل حساب. مواسم مكتملة بمشاركات. بيانات اللاعبين.|Top 50 · Una carriera per account. Stagioni concluse con presenze. Dati dei giocatori.|Top 50 · Uma carreira por conta. Épocas completas com jogos. Dados de jogadores.|İlk 50 · Hesap başına en iyi kariyer. Oynanan tamamlanmış sezonlar. Oyuncu verileri.",
emptyRanks:"No qualifying careers yet.|Aún no hay carreras válidas.|Aucune carrière éligible.|Noch keine Einträge.|لا توجد نتائج بعد.|Nessuna carriera idonea.|Sem carreiras elegíveis.|Henüz uygun kariyer yok.",
consentRank:"Publish your nickname and career totals, including past seasons, even when offline. Separate from online visibility.|Publica tu apodo y totales históricos incluso sin conexión. Independiente del estado en línea.|Publie ton pseudo et les totaux passés même hors ligne. Indépendant de la présence.|Spitzname und bisherige Karrieredaten auch offline veröffentlichen. Unabhängig vom Onlinestatus.|نشر لقبك ومجموع إحصاءاتك السابقة حتى دون اتصال. مستقل عن ظهورك المباشر.|Pubblica nome utente e totali storici anche offline. Separato dalla visibilità online.|Publica alcunha e totais anteriores mesmo offline. Independente da presença.|Takma adın ve geçmiş sezon toplamların çevrimdışıyken de görünür. Çevrimiçi durumundan bağımsızdır.",
saveNick:"Save a nickname above first.|Primero guarda un apodo.|Enregistre un pseudo.|Erst Spitznamen speichern.|احفظ لقبك أولاً.|Salva un soprannome.|Guarda uma alcunha.|Önce takma adını kaydet.",
join:"Join leaderboard|Participar|Participer|Teilnehmen|انضم للترتيب|Partecipa|Participar|Sıralamaya katıl",
leave:"Leave leaderboard|Salir de la clasificación|Quitter le classement|Rangliste verlassen|غادر الترتيب|Esci dalla classifica|Sair da classificação|Sıralamadan çık",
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
