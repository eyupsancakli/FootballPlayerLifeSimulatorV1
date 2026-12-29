import { currentLanguage } from "./language.ts";
// One headline for each release: en|es|fr|de|ar|it|pt|tr
const headlines: Record<string, string> = {
  "17.7.2": "A bigger pitch|Un campo más grande|Un terrain plus grand|Ein größeres Spielfeld|ملعب أكبر|Un campo più grande|Um campo maior|Daha büyük saha",
  "17.7.1": "Questions are optional|Las preguntas son opcionales|Les questions sont facultatives|Fragen sind freiwillig|الأسئلة اختيارية|Le domande sono facoltative|As perguntas são opcionais|Sorular isteğe bağlı",
  "17.7.0": "A Home page for your career|Una página de inicio para tu carrera|Une page d’accueil pour ta carrière|Eine Startseite für deine Karriere|صفحة رئيسية لمسيرتك|Una pagina Home per la tua carriera|Uma página inicial para a tua carreira|Kariyerin için bir ana sayfa",
  "17.6.8": "Saves you can trust|Partidas guardadas más seguras|Des sauvegardes plus sûres|Spielstände, auf die du dich verlassen kannst|حفظ يمكنك الوثوق به|Salvataggi più sicuri|Jogos guardados mais seguros|Güvenebileceğin kayıtlar",
  "17.6.7": "Your coach remembers|Tu entrenador se acuerda|Ton coach s’en souvient|Dein Trainer erinnert sich|مدربك يتذكر|Il tuo allenatore si ricorda|O teu treinador lembra-se|Antrenörün unutmuyor",
  "17.6.6": "Meet your rival|Conoce a tu rival|Découvre ton rival|Lerne deinen Rivalen kennen|تعرّف على منافسك|Conosci il tuo rivale|Conhece o teu rival|Rakibinle tanış",
  "17.6.5": "Welcome back to your career|Bienvenido de nuevo a tu carrera|Bon retour dans ta carrière|Willkommen zurück in deiner Karriere|مرحبًا بعودتك إلى مسيرتك|Bentornato nella tua carriera|Bem-vindo de volta à tua carreira|Kariyerine tekrar hoş geldin",
  "17.6.4": "One question at a time|Una pregunta cada vez|Une question à la fois|Eine Frage nach der anderen|سؤال واحد في كل مرة|Una domanda alla volta|Uma pergunta de cada vez|Her seferinde tek soru",
  "17.6.3": "A clearer match day|Un día de partido más claro|Un jour de match plus clair|Ein übersichtlicherer Spieltag|يوم مباراة أوضح|Un giorno partita più chiaro|Um dia de jogo mais claro|Daha anlaşılır bir maç günü",
  "17.6.2": "Training and match minutes together|Entrenamiento y minutos, juntos|Entraînement et temps de jeu réunis|Training und Spielzeit im Vergleich|التدريب ودقائق اللعب معًا|Allenamento e minuti a confronto|Treino e minutos lado a lado|Antrenman ve maç süresi bir arada",
  "17.5": "Your profile and your backups|Tu perfil y tus copias|Ton profil et tes sauvegardes|Dein Profil und deine Sicherungen|ملفك ونسخك الاحتياطية|Il tuo profilo e i tuoi backup|O teu perfil e as tuas cópias|Profilin ve yedeklerin",
  "17.4": "A guided first week|Una primera semana guiada|Une première semaine guidée|Eine geführte erste Woche|أسبوع أول مع إرشادات|Una prima settimana guidata|Uma primeira semana guiada|Rehberli ilk hafta",
  "17.3": "Weekly rewards and records|Premios semanales y récords|Récompenses de la semaine et records|Wochenprämien und Rekorde|مكافآت أسبوعية وأرقام قياسية|Premi settimanali e record|Prémios semanais e recordes|Haftalık ödüller ve rekorlar",
  "17.2": "A quicker start on your phone|Un inicio más rápido en el móvil|Un départ plus rapide sur mobile|Schneller Start auf dem Handy|بداية أسرع على هاتفك|Un inizio più rapido sul telefono|Um início mais rápido no telemóvel|Telefonda daha hızlı başlangıç",
  "17.1": "Search the guides in your language|Busca las guías en tu idioma|Cherche les guides dans ta langue|Durchsuche die Guides in deiner Sprache|ابحث في الأدلة بلغتك|Cerca le guide nella tua lingua|Procura os guias na tua língua|Rehberlerde kendi dilinde ara",
  "2.0": "Plan your training week|Planifica tu semana de entrenamiento|Planifie ta semaine d’entraînement|Plane deine Trainingswoche|خطط لأسبوعك التدريبي|Pianifica la settimana di allenamento|Planeia a tua semana de treino|Antrenman haftanı planla",
  "0.29": "You decide about statistics|Tú decides sobre las estadísticas|Tu décides pour les statistiques|Du entscheidest über Statistiken|أنت تقرر بشأن الإحصاءات|Decidi tu sulle statistiche|Tu decides sobre as estatísticas|İstatistiklere sen karar ver",
  "0.28": "Seven guides for new players|Siete guías para empezar|Sept guides pour débuter|Sieben Guides für den Einstieg|سبعة أدلة للاعبين الجدد|Sette guide per iniziare|Sete guias para começar|Yeni oyuncular için yedi rehber",
  "0.27": "Share a page in your language|Comparte una página en tu idioma|Partage une page dans ta langue|Teile eine Seite in deiner Sprache|شارك صفحة بلغتك|Condividi una pagina nella tua lingua|Partilha uma página na tua língua|Kendi dilinde sayfa paylaş",
  "0.26": "Contact the team|Contacta con el equipo|Contacte l’équipe|Schreib dem Team|تواصل مع الفريق|Contatta il team|Contacta a equipa|Ekiple iletişime geç",
  "0.25": "Report a bug or share an idea|Avisa de un error o comparte una idea|Signale un bug ou partage une idée|Melde einen Fehler oder teile eine Idee|أبلغ عن خطأ أو شارك فكرة|Segnala un errore o un’idea|Comunica um erro ou uma ideia|Hata bildir ya da fikir paylaş",
  "0.24": "A new homepage|Una nueva portada|Une nouvelle page d’accueil|Eine neue Startseite|صفحة رئيسية جديدة للموقع|Una nuova homepage|Uma nova página inicial|Yeni site ana sayfası",
};
const order = ["en", "es", "fr", "de", "ar", "it", "pt", "tr"];
export const headlineKeys = Object.keys(headlines);
export function headline(version: string) {
  const parts = headlines[version]!.split("|");
  return parts[order.indexOf(currentLanguage())] || parts[0]!;
}
