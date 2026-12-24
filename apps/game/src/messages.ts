// English key followed by Spanish, French, German, Arabic, Italian, Portuguese and Turkish.
export const columns = ["es","fr","de","ar","it","pt"] as const;
type Row = readonly [string,string,string,string,string,string];
export const messages: Record<string,Row> = Object.create(null);
export const turkish: Record<string,string> = Object.create(null);
const text = `Account & cloud saves|Cuenta y nube|Compte et sauvegardes cloud|Konto & Cloud-Speicher|الحساب والحفظ السحابي|Account e salvataggi cloud|Conta e gravações na nuvem|Hesap ve bulut kayıtları
Start new career|Nueva carrera|Nouvelle carrière|Neue Karriere|مسيرة جديدة|Nuova carriera|Nova carreira|Yeni kariyer başlat
Training|Entrenamiento|Entraînement|Training|التدريب|Allenamento|Treino|Antrenman
Inbox|Bandeja de entrada|Messagerie|Posteingang|البريد الوارد|Posta|Mensagens|Gelen kutusu
International|Selección|Sélection|Nationalteam|المنتخب|Nazionale|Seleção|Milli takım
Transfers|Fichajes|Transferts|Transfers|الانتقالات|Trasferimenti|Transferências|Transferler
Manager|Entrenador|Entraîneur|Trainer|المدرب|Allenatore|Treinador|Teknik direktör
Main menu|Menú principal|Menu principal|Hauptmenü|القائمة الرئيسية|Menu principale|Menu principal|Ana menü
Matchday|Día de partido|Jour de match|Spieltag|يوم المباراة|Giornata|Dia de jogo|Maç günü
Leader|Líder|Leader|Anführer|قائد|Leader|Líder|Lider
Choose your first club|Elige tu primer club|Choisis ton premier club|Wähle deinen ersten Verein|اختر ناديك الأول|Scegli il primo club|Escolhe o primeiro clube|İlk kulübünü seç
Back|Atrás|Retour|Zurück|رجوع|Indietro|Voltar|Geri
Close|Cerrar|Fermer|Schließen|إغلاق|Chiudi|Fechar|Kapat
Supporter|Aficionado|Supporter|Fan|مشجع|Tifoso|Adepto|Taraftar
Choose how to play|Elige cómo jugar|Choisis comment jouer|Wie möchtest du spielen?|اختر طريقة اللعب|Scegli come giocare|Escolhe como jogar|Nasıl oynamak istersin?
Use the same Google account on every device to access your cloud saves.|Usa la misma cuenta de Google en todos tus dispositivos para acceder a la nube.|Utilise le même compte Google sur tous tes appareils pour accéder aux sauvegardes cloud.|Nutze auf allen Geräten dasselbe Google-Konto für deine Cloud-Spielstände.|استخدم حساب Google نفسه على كل أجهزتك للوصول إلى محفوظاتك السحابية.|Usa lo stesso account Google su ogni dispositivo per accedere ai salvataggi cloud.|Usa a mesma conta Google em todos os dispositivos para aceder às gravações na nuvem.|Bulut kayıtlarına erişmek için her cihazda aynı Google hesabını kullan.
Sign-in failed. Check your connection and try again.|Error al iniciar sesión. Revisa la conexión e inténtalo de nuevo.|Connexion échouée. Vérifie ton réseau et réessaie.|Anmeldung fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.|تعذر تسجيل الدخول. تحقق من اتصالك وحاول مجددًا.|Accesso non riuscito. Controlla la connessione e riprova.|Falha ao iniciar sessão. Verifica a ligação e tenta novamente.|Giriş başarısız. Bağlantını kontrol et ve tekrar dene.
Connecting…|Conectando…|Connexion…|Verbinden…|جارٍ الاتصال…|Connessione…|A ligar…|Bağlanıyor…
Google sign-in is awaiting configuration.|Inicio de sesión de Google pendiente de configuración.|Connexion Google en attente de configuration.|Google-Anmeldung noch nicht eingerichtet.|تسجيل الدخول باستخدام Google بانتظار الإعداد.|Accesso Google in attesa di configurazione.|Início de sessão Google por configurar.|Google girişi yapılandırma bekliyor.
Try again|Reintentar|Réessayer|Erneut versuchen|حاول مجددًا|Riprova|Tentar novamente|Tekrar dene
Coming soon|Próximamente|Bientôt|Demnächst|قريبًا|In arrivo|Em breve|Yakında
Play as Guest|Jugar como invitado|Jouer en invité|Als Gast spielen|العب كضيف|Gioca come ospite|Jogar como convidado|Misafir olarak oyna
One career, unlimited seasons. Saved only in this browser. Sign in later to keep your progress.|Una carrera sin límite de temporadas. Solo se guarda en este navegador. Inicia sesión después para protegerla.|Une carrière, des saisons illimitées. Sauvegarde sur ce navigateur uniquement. Connecte-toi plus tard pour la protéger.|Eine Karriere, unbegrenzte Saisons. Nur in diesem Browser gespeichert. Melde dich später an, um sie zu sichern.|مسيرة واحدة ومواسم بلا حدود. تُحفظ في هذا المتصفح فقط. سجّل الدخول لاحقًا لحفظ تقدمك.|Una carriera, stagioni illimitate. Salvataggio solo in questo browser. Accedi più tardi per proteggere i progressi.|Uma carreira, épocas ilimitadas. Guardada apenas neste navegador. Inicia sessão mais tarde para proteger o progresso.|Tek kariyer, sınırsız sezon. Kayıt yalnızca bu tarayıcıda tutulur. İlerleyişini korumak için daha sonra giriş yap.
Language|Idioma|Langue|Sprache|اللغة|Lingua|Idioma|Dil
Balanced|Equilibrado|Équilibré|Ausgewogen|متوازن|Equilibrato|Equilibrado|Dengeli
Engine|Motor|Moteur|Engine|المحرك|Motore|Motor|Motor`;
for (const line of text.split("\n")) {
  const [key,es,fr,de,ar,it,pt,tr] = line.split("|");
  if (!key || !es || !fr || !de || !ar || !it || !pt || !tr || messages[key]) throw Error("Invalid translation row");
  messages[key] = [es,fr,de,ar,it,pt];
  turkish[key] = tr;
}
