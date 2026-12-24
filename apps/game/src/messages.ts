// English key followed by Spanish, French, German, Arabic, Italian, Portuguese and Turkish.
export const columns = ["es","fr","de","ar","it","pt"] as const;
type Row = readonly [string,string,string,string,string,string];
export const messages: Record<string,Row> = Object.create(null);
export const turkish: Record<string,string> = Object.create(null);
const text = `Unread|Sin leer|Non lus|Ungelesen|غير مقروءة|Non letti|Não lidas|Okunmamış
Mark all as read|Marcar todo como leído|Tout marquer comme lu|Alle als gelesen markieren|تحديد الكل كمقروء|Segna tutti come letti|Marcar todas como lidas|Tümünü okundu işaretle
Mark unread|Marcar como no leído|Marquer comme non lu|Als ungelesen markieren|تحديد كغير مقروء|Segna come non letto|Marcar como não lida|Okunmadı işaretle
Mark read|Marcar como leído|Marquer comme lu|Als gelesen markieren|تحديد كمقروء|Segna come letto|Marcar como lida|Okundu işaretle
View inbox|Ver bandeja|Voir les messages|Zum Posteingang|عرض الوارد|Apri posta|Abrir mensagens|Gelen kutusunu aç
All caught up|Todo al día|Tout est lu|Alles gelesen|قرأت كل الرسائل|Tutto letto|Tudo em dia|Okunmamış mesaj yok
Import previous device careers|Importar carreras anteriores|Importer les anciennes carrières|Frühere Karrieren importieren|استيراد المسيرات السابقة|Importa carriere precedenti|Importar carreiras anteriores|Eski yerel kariyerleri aktar
Previous careers copied.|Carreras copiadas.|Carrières copiées.|Karrieren kopiert.|تم نسخ المسيرات.|Carriere copiate.|Carreiras copiadas.|Eski kariyerler kopyalandı.
No previous careers found.|No hay carreras anteriores.|Aucune ancienne carrière.|Keine früheren Karrieren.|لا توجد مسيرات سابقة.|Nessuna carriera precedente.|Nenhuma carreira anterior.|Eski kariyer bulunamadı.
Copy previous local careers to this account? Only continue on your own device.|¿Copiar las carreras locales a esta cuenta? Solo en tu propio dispositivo.|Copier les carrières locales dans ce compte ? Uniquement sur ton appareil.|Lokale Karrieren in dieses Konto kopieren? Nur auf deinem eigenen Gerät fortfahren.|هل تنسخ المسيرات المحلية إلى هذا الحساب؟ تابع على جهازك فقط.|Copiare le carriere locali in questo account? Continua solo sul tuo dispositivo.|Copiar carreiras locais para esta conta? Continua apenas no teu dispositivo.|Eski kariyerler bu hesaba aktarılsın mı? Yalnızca kendi cihazında devam et.
Import unavailable. You can still import a saved file.|Importación no disponible. Puedes importar un archivo.|Import indisponible. Tu peux importer un fichier.|Import nicht verfügbar. Dateiimport ist möglich.|تعذر الاستيراد. يمكنك استيراد ملف محفوظ.|Importazione non disponibile. Puoi importare un file.|Importação indisponível. Podes importar um ficheiro.|Aktarım yapılamadı. Kayıt dosyasından içe aktarabilirsin.
No updates in this filter|Sin novedades con este filtro|Aucune actualité avec ce filtre|Keine Neuigkeiten für diesen Filter|لا تحديثات بهذا الفلتر|Nessuna novità con questo filtro|Sem novidades com este filtro|Bu filtrede haber yok
Season ends|Fin de temporada|Fin de saison|Saisonende|نهاية الموسم|Fine stagione|Fim de época|Sezon sonu
Playing career ended.|Fin de carrera.|Carrière terminée.|Karriere beendet.|انتهت مسيرتك كلاعب.|Carriera conclusa.|Carreira terminada.|Futbolculuk kariyerin sona erdi.
No more club fixtures. Press Next to advance the calendar.|No quedan partidos. Pulsa Siguiente para avanzar.|Plus de matchs en club. Clique sur Suivant pour avancer.|Keine Vereinsspiele mehr. Mit Weiter zum nächsten Tag.|انتهت مباريات النادي. اضغط التالي للتقدم.|Partite del club finite. Premi Avanti per proseguire.|Sem mais jogos do clube. Carrega em Seguinte para avançar.|Kulüp maçları bitti. Takvimi ilerletmek için İleri tuşuna bas.
No fixtures in this selection|Sin partidos|Aucun match|Keine Spiele|لا توجد مباريات|Nessuna partita|Sem jogos|Bu seçimde maç yok
Reports start with your next match.|Los informes aparecerán tras el próximo partido.|Les rapports commenceront au prochain match.|Berichte gibt es ab dem nächsten Spiel.|تبدأ التقارير من مباراتك القادمة.|I rapporti iniziano dalla prossima partita.|Os relatórios começam no próximo jogo.|İlk rapor bir sonraki maçtan sonra hazır olacak.
Account & cloud saves|Cuenta y nube|Compte et sauvegardes cloud|Konto & Cloud-Speicher|الحساب والحفظ السحابي|Account e salvataggi cloud|Conta e gravações na nuvem|Hesap ve bulut kayıtları
International · Awards and records|Selección · Premios y récords|Sélection · Prix et records|Nationalteam · Preise und Rekorde|المنتخب · الجوائز والأرقام القياسية|Nazionale · Premi e record|Seleção · Prémios e recordes|Milli takım · Ödüller ve rekorlar
Loading careers…|Cargando carreras…|Chargement des carrières…|Karrieren werden geladen…|جارٍ تحميل المسيرات…|Caricamento carriere…|A carregar carreiras…|Kariyerler yükleniyor…
PLAYER CAREER SIMULATOR|SIMULADOR DE CARRERA|SIMULATEUR DE CARRIÈRE|KARRIERESIMULATOR|محاكي مسيرة اللاعب|SIMULATORE DI CARRIERA|SIMULADOR DE CARREIRA|FUTBOLCU KARİYER SİMÜLATÖRÜ
Start new career|Nueva carrera|Nouvelle carrière|Neue Karriere|مسيرة جديدة|Nuova carriera|Nova carreira|Yeni kariyer başlat
Continue career|Continuar carrera|Continuer la carrière|Karriere fortsetzen|متابعة المسيرة|Continua carriera|Continuar carreira|Kariyere devam et
Load career|Cargar carrera|Charger une carrière|Karriere laden|تحميل مسيرة|Carica carriera|Carregar carreira|Kariyer yükle
Settings|Ajustes|Paramètres|Einstellungen|الإعدادات|Impostazioni|Definições|Ayarlar
Game speed|Velocidad del juego|Vitesse du jeu|Spieltempo|سرعة اللعبة|Velocità di gioco|Velocidade do jogo|Oyun hızı
Menu animations|Animaciones del menú|Animations du menu|Menüanimationen|حركة القوائم|Animazioni del menu|Animações do menu|Menü animasyonları
Show key moment odds|Mostrar probabilidades|Afficher les probabilités|Erfolgschancen anzeigen|عرض احتمالات اللحظات الحاسمة|Mostra probabilità|Mostrar probabilidades|Kritik an olasılıklarını göster
High contrast|Alto contraste|Contraste élevé|Hoher Kontrast|تباين عالٍ|Contrasto elevato|Alto contraste|Yüksek kontrast
Match sounds|Sonidos del partido|Sons du match|Spielgeräusche|أصوات المباراة|Suoni partita|Sons do jogo|Maç sesleri
Next career seed (optional)|Semilla de carrera (opcional)|Graine de carrière (facultatif)|Startwert (optional)|رمز المسيرة (اختياري)|Seme carriera (facoltativo)|Código da carreira (opcional)|Yeni kariyer kodu (isteğe bağlı)
Use the same seed and choices to replay a career.|Repite la semilla y las decisiones para recrear una carrera.|Rejoue avec la même graine et les mêmes choix.|Mit demselben Startwert und denselben Entscheidungen kannst du die Karriere wiederholen.|استخدم الرمز والخيارات نفسها لإعادة المسيرة.|Usa lo stesso seme e le stesse scelte per ripetere una carriera.|Usa o mesmo código e as mesmas escolhas para repetir a carreira.|Bir kariyeri yeniden oynamak için aynı kodu ve seçimleri kullan.
Next advances the calendar and stops at every match. After full time, press Next to continue.|Siguiente avanza hasta cada partido. Al terminar, vuelve a pulsar Siguiente.|Suivant avance jusqu’à chaque match. Après le match, appuie à nouveau sur Suivant.|Weiter hält bei jedem Spiel an. Nach Abpfiff erneut Weiter drücken.|يتوقف التقويم عند كل مباراة. اضغط التالي بعد صافرة النهاية للمتابعة.|Avanti si ferma a ogni partita. Dopo il fischio finale premi ancora Avanti.|Seguinte para em cada jogo. Após o apito final, volta a premir Seguinte.|İleri tuşuyla takvimi ilerlet. Her maçta oyun durur. Maç bittikten sonra tekrar İleri tuşuna bas.
Done|Listo|Terminé|Fertig|تم|Fatto|Concluído|Tamam
Day|Día|Jour|Tag|يوم|Giorno|Dia|Günlük
Weekly|Semanal|Semaine|Wöchentlich|أسبوعي|Settimana|Semanal|Haftalık
Monthly|Mensual|Mois|Monatlich|شهري|Mese|Mensal|Aylık
Season|Temporada|Saison|Saison|موسم|Stagione|Época|Sezon
Match to match|Partido a partido|Match par match|Spiel für Spiel|من مباراة لأخرى|Di partita in partita|Jogo a jogo|Maçtan maça
All sections|Todas las secciones|Toutes les rubriques|Alle Bereiche|كل الأقسام|Tutte le sezioni|Todas as secções|Tüm menü
My player|Mi jugador|Mon joueur|Mein Spieler|لاعبي|Il mio giocatore|O meu jogador|Oyuncum
Off the pitch|Fuera del campo|Hors terrain|Abseits des Platzes|خارج الملعب|Fuori campo|Fora de campo|Saha dışı
Needs attention|Requiere atención|À traiter|Handlungsbedarf|يتطلب انتباهك|Da gestire|Requer atenção|Bekleyen işler
Updates|Novedades|Actualités|Neuigkeiten|التحديثات|Novità|Novidades|Gelişmeler
Updates appear after your first match.|Las novedades aparecerán tras tu primer partido.|Les actualités apparaîtront après ton premier match.|Neuigkeiten nach deinem ersten Spiel.|تظهر التحديثات بعد أول مباراة.|Novità dopo la prima partita.|Novidades após o primeiro jogo.|İlk maçından sonra gelişmeler burada görünür.
No pending decisions|Sin decisiones pendientes|Aucune décision en attente|Keine offenen Entscheidungen|لا قرارات معلقة|Nessuna decisione in sospeso|Sem decisões pendentes|Bekleyen karar yok
Negative balance|Saldo negativo|Solde négatif|Negativer Kontostand|رصيد سالب|Saldo negativo|Saldo negativo|Eksi bakiye
Summer decision|Decisión de verano|Décision estivale|Sommerentscheidung|قرار الصيف|Decisione estiva|Decisão de verão|Sezon sonu kararı
Contract expiring|Contrato por vencer|Fin de contrat proche|Vertrag läuft aus|العقد يوشك على الانتهاء|Contratto in scadenza|Contrato a terminar|Sözleşme bitiyor
Recovery update|Evolución de la recuperación|Point sur la récupération|Genesungsstand|تحديث التعافي|Recupero|Recuperação|Tedavi durumu
Review offers|Revisar ofertas|Voir les offres|Angebote prüfen|مراجعة العروض|Esamina offerte|Ver propostas|Teklifleri incele
The manager wants a word|El entrenador quiere hablar|Le coach veut te parler|Der Trainer möchte reden|المدرب يريد التحدث معك|Il tecnico vuole parlarti|O treinador quer falar|Teknik direktör görüşmek istiyor
New question|Nueva pregunta|Nouvelle question|Neue Frage|سؤال جديد|Nuova domanda|Nova pergunta|Yeni soru
Personal decision|Decisión personal|Décision personnelle|Persönliche Entscheidung|قرار شخصي|Decisione personale|Decisão pessoal|Kişisel karar
Career Hub|Mi carrera|Ma carrière|Karriere|مسيرتي|La mia carriera|A minha carreira|Kariyer
Player details|Ficha del jugador|Fiche joueur|Spielerdetails|تفاصيل اللاعب|Scheda giocatore|Ficha do jogador|Oyuncu profili
Training|Entrenamiento|Entraînement|Training|التدريب|Allenamento|Treino|Antrenman
League|Liga|Championnat|Liga|الدوري|Campionato|Liga|Lig
Inbox|Bandeja de entrada|Messagerie|Posteingang|البريد الوارد|Posta|Mensagens|Gelen kutusu
International|Selección|Sélection|Nationalteam|المنتخب|Nazionale|Seleção|Milli takım
Awards|Premios|Récompenses|Auszeichnungen|الجوائز|Premi|Prémios|Ödüller
Results|Resultados|Résultats|Ergebnisse|النتائج|Risultati|Resultados|Sonuçlar
Fixtures|Partidos|Calendrier|Spielplan|المباريات|Calendario|Calendário|Fikstür
Medical|Centro médico|Santé|Medizin|الطب الرياضي|Salute|Saúde|Sağlık
Transfers|Fichajes|Transferts|Transfers|الانتقالات|Trasferimenti|Transferências|Transferler
Finances|Finanzas|Finances|Finanzen|المالية|Finanze|Finanças|Mali durum
Personal life|Vida personal|Vie privée|Privatleben|الحياة الشخصية|Vita privata|Vida pessoal|Özel hayat
Media|Medios|Médias|Medien|الإعلام|Media|Imprensa|Medya
World|Mundo|Monde|Welt|العالم|Mondo|Mundo|Dünya
Manager|Entrenador|Entraîneur|Trainer|المدرب|Allenatore|Treinador|Teknik direktör
Career stats|Estadísticas|Statistiques|Karrierestatistik|إحصائيات المسيرة|Statistiche|Estatísticas|İstatistikler
Career review|Resumen de carrera|Bilan de carrière|Karrierebilanz|ملخص المسيرة|Bilancio carriera|Resumo de carreira|Kariyer özeti
Legacy|Legado|Héritage|Vermächtnis|الإرث|Eredità|Legado|Miras
Football world|Mundo del fútbol|Monde du foot|Fußballwelt|عالم كرة القدم|Mondo del calcio|Mundo do futebol|Futbol dünyası
Save centre|Partidas guardadas|Sauvegardes|Spielstände|مركز الحفظ|Salvataggi|Gravações|Kayıt merkezi
Main menu|Menú principal|Menu principal|Hauptmenü|القائمة الرئيسية|Menu principale|Menu principal|Ana menü
Search career|Buscar en la carrera|Rechercher|Karriere durchsuchen|بحث في المسيرة|Cerca nella carriera|Procurar na carreira|Kariyerde ara
Search career…|Buscar en la carrera…|Rechercher…|Karriere durchsuchen…|بحث في المسيرة…|Cerca nella carriera…|Procurar na carreira…|Kariyerde ara…
Search football world|Buscar en el fútbol|Recherche mondiale|Fußballwelt durchsuchen|بحث في عالم الكرة|Cerca nel calcio|Procurar no futebol|Futbol dünyasında ara
Clubs & players ›|Clubes y jugadores ›|Clubs et joueurs ›|Vereine & Spieler ›|الأندية واللاعبون ‹|Club e giocatori ›|Clubes e jogadores ›|Kulüpler ve oyuncular ›
Next|Siguiente|Suivant|Weiter|التالي|Avanti|Seguinte|İleri
Review|Revisar|Bilan|Rückblick|مراجعة|Riepilogo|Rever|İncele
Next season|Próxima temporada|Saison suivante|Nächste Saison|الموسم القادم|Prossima stagione|Próxima época|Yeni sezon
Contract|Contrato|Contrat|Vertrag|العقد|Contratto|Contrato|Sözleşme
Matchday|Día de partido|Jour de match|Spieltag|يوم المباراة|Giornata|Dia de jogo|Maç günü
Matchday · 15:00|Partido · 15:00|Match · 15:00|Spieltag · 15:00|المباراة · 15:00|Partita · 15:00|Jogo · 15:00|Maç günü · 15:00
Season complete|Temporada completada|Saison terminée|Saison beendet|اكتمل الموسم|Stagione conclusa|Época concluída|Sezon tamamlandı
Simulate match|Simular partido|Simuler le match|Spiel simulieren|محاكاة المباراة|Simula partita|Simular jogo|Maçı simüle et
Play key moment|Jugar momento clave|Jouer le moment clé|Schlüsselszene spielen|العب اللحظة الحاسمة|Gioca il momento chiave|Jogar momento decisivo|Kritik anı oyna
Next match|Próximo partido|Prochain match|Nächstes Spiel|المباراة القادمة|Prossima partita|Próximo jogo|Sıradaki maç
Match centre|Centro del partido|Centre du match|Spielzentrum|مركز المباراة|Centro partita|Centro de jogo|Maç merkezi
Match report|Informe del partido|Rapport du match|Spielbericht|تقرير المباراة|Rapporto partita|Relatório do jogo|Maç raporu
Next highlight|Siguiente jugada|Action suivante|Nächste Szene|اللقطة التالية|Azione successiva|Próximo lance|Sonraki pozisyon
Skip to result »|Ir al resultado »|Voir le résultat »|Zum Ergebnis »|تخطي إلى النتيجة «|Vai al risultato »|Ver resultado »|Sonuca geç »
Pause|Pausa|Pause|Pause|إيقاف مؤقت|Pausa|Pausa|Duraklat
Resume|Reanudar|Reprendre|Fortsetzen|متابعة|Riprendi|Retomar|Devam
Full time|Final|Fin du match|Abpfiff|نهاية المباراة|Fine partita|Fim do jogo|Maç sonu
× speed|× velocidad|× vitesse|× Tempo|× السرعة|× velocità|× velocidade|× hız
Goal|Gol|But|Tor|هدف|Gol|Golo|Gol
Your save|Tu parada|Ton arrêt|Deine Parade|تصديك|La tua parata|A tua defesa|Kurtarışın
You created a chance|Creaste una ocasión|Tu as créé une occasion|Chance vorbereitet|صنعت فرصة|Hai creato un’occasione|Criaste uma oportunidade|Pozisyon yarattın
You scored|Marcaste|Tu as marqué|Du hast getroffen|سجلت هدفًا|Hai segnato|Marcaste|Gol attın
Goal · Your assist|Gol · Tu asistencia|But · Ta passe décisive|Tor · Deine Vorlage|هدف · بتمريرتك|Gol · Tuo assist|Golo · A tua assistência|Gol · Asist senin
Chance missed|Ocasión fallada|Occasion manquée|Chance vergeben|فرصة ضائعة|Occasione persa|Oportunidade perdida|Fırsat kaçtı
Your shot saved|Pararon tu disparo|Ton tir est arrêté|Dein Schuss wurde gehalten|تصدى الحارس لتسديدتك|Tiro parato|Remate defendido|Şutun kurtarıldı
You shot wide|Disparaste fuera|Tu as tiré à côté|Du hast vorbeigeschossen|سددت خارج المرمى|Hai tirato fuori|Remataste para fora|Şutun dışarı gitti
Shot saved|Disparo detenido|Tir arrêté|Schuss gehalten|تصدٍّ|Tiro parato|Remate defendido|Kurtarış
0′ · Kick-off ·|0′ · Inicio ·|0′ · Coup d’envoi ·|0′ · Anpfiff ·|0′ · البداية ·|0′ · Calcio d’inizio ·|0′ · Início ·|0′ · Başlama vuruşu ·
Back to hub|Volver al inicio|Retour à l’accueil|Zurück zur Übersicht|العودة للرئيسية|Torna alla home|Voltar ao início|Kariyere dön
Selection|Convocatoria|Sélection|Aufstellung|التشكيلة|Convocazione|Convocatória|Kadro seçimi
Manager review|Evaluación del entrenador|Avis du coach|Trainerurteil|تقييم المدرب|Giudizio del tecnico|Avaliação do treinador|Teknik direktör yorumu
Team stats|Estadísticas del equipo|Stats de l’équipe|Teamstatistik|إحصائيات الفريق|Statistiche squadra|Estatísticas da equipa|Takım istatistikleri
Match timeline|Cronología|Fil du match|Spielverlauf|أحداث المباراة|Cronaca|Cronologia|Maç akışı
Shots|Tiros|Tirs|Schüsse|التسديدات|Tiri|Remates|Şut
Saves|Paradas|Arrêts|Paraden|التصديات|Parate|Defesas|Kurtarış
Tackles|Entradas|Tacles|Zweikämpfe|التدخلات|Contrasti|Desarmes|Top kapma
Chances created|Ocasiones creadas|Occasions créées|Chancen kreiert|الفرص المصنوعة|Occasioni create|Oportunidades criadas|Yaratılan fırsat
Passes|Pases|Passes|Pässe|التمريرات|Passaggi|Passes|Pas
Possession|Posesión|Possession|Ballbesitz|الاستحواذ|Possesso|Posse|Topa sahip olma
On target|A puerta|Cadrés|Aufs Tor|على المرمى|In porta|À baliza|İsabetli
Minutes|Minutos|Minutes|Minuten|الدقائق|Minuti|Minutos|Dakika
Starting XI|Once inicial|Onze titulaire|Startelf|التشكيلة الأساسية|Titolari|Onze inicial|İlk 11
Unused substitute|Suplente sin jugar|Remplaçant non utilisé|Ohne Einsatz|بديل لم يشارك|Riserva non utilizzata|Suplente não utilizado|Oynamadı
On the bench|En el banquillo|Sur le banc|Auf der Bank|على الدكة|In panchina|No banco|Yedek
Not selected|No convocado|Non retenu|Nicht nominiert|خارج القائمة|Non convocato|Não convocado|Kadro dışı
Injured|Lesionado|Blessé|Verletzt|مصاب|Infortunato|Lesionado|Sakat
Suspended|Sancionado|Suspendu|Gesperrt|موقوف|Squalificato|Suspenso|Cezalı
Bench|Banquillo|Banc|Bank|البدلاء|Panchina|Banco|Yedek
Home|Local|Domicile|Heim|على أرضنا|Casa|Casa|İç saha
Away|Visitante|Extérieur|Auswärts|خارج أرضنا|Trasferta|Fora|Deplasman
Cup|Copa|Coupe|Pokal|الكأس|Coppa|Taça|Kupa
Career|Carrera|Carrière|Karriere|المسيرة|Carriera|Carreira|Kariyer
All|Todo|Tout|Alle|الكل|Tutto|Tudo|Tümü
Competition|Competición|Compétition|Wettbewerb|البطولة|Competizione|Competição|Organizasyon
All seasons|Todas las temporadas|Toutes les saisons|Alle Saisons|كل المواسم|Tutte le stagioni|Todas as épocas|Tüm sezonlar
Career history|Trayectoria|Parcours|Karriereverlauf|سجل المسيرة|Storico carriera|Percurso|Kariyer geçmişi
Match history|Historial de partidos|Historique des matchs|Spielhistorie|سجل المباريات|Storico partite|Histórico de jogos|Maç geçmişi
Match history ›|Historial de partidos ›|Historique des matchs ›|Spielhistorie ›|سجل المباريات ‹|Storico partite ›|Histórico de jogos ›|Maç geçmişi ›
Last 10 appearances · Select a bar for the report|Últimos 10 partidos · Pulsa una barra para ver el informe|10 derniers matchs · Sélectionne une barre pour le rapport|Letzte 10 Einsätze · Balken für Bericht wählen|آخر 10 مشاركات · اختر عمودًا لعرض التقرير|Ultime 10 presenze · Seleziona una barra per il rapporto|Últimos 10 jogos · Seleciona uma barra para ver o relatório|Son 10 maç · Rapor için bir sütun seç
No appearances in this selection.|Sin partidos disputados.|Aucun match joué.|Keine Einsätze.|لا مشاركات هنا.|Nessuna presenza.|Sem participações.|Bu seçimde oynanan maç yok.
Opponent|Rival|Adversaire|Gegner|الخصم|Avversario|Adversário|Rakip
G+A / 90|G+A / 90|B+PD / 90|T+V / 90|مساهمات / 90|G+A / 90|G+A / 90|G+A / 90
Compare with|Comparar con|Comparer à|Vergleichen mit|مقارنة مع|Confronta con|Comparar com|Karşılaştır
Pin player|Fijar jugador|Épingler|Spieler merken|تثبيت اللاعب|Fissa giocatore|Fixar jogador|Oyuncuyu sabitle
Pinned|Fijado|Épinglé|Gemerkt|مثبت|Fissato|Fixado|Sabitlendi
Unpin|Desfijar|Détacher|Lösen|إلغاء التثبيت|Rimuovi|Desafixar|Sabitlemeyi kaldır
Clear|Borrar|Effacer|Löschen|مسح|Cancella|Limpar|Temizle
Overall|General|Général|Gesamt|التقييم العام|Generale|Geral|Genel
Energy|Energía|Énergie|Energie|الطاقة|Energia|Energia|Enerji
Apps|PJ|MJ|Sp.|مشاركات|Pres.|Jogos|Maç
Goals|Goles|Buts|Tore|الأهداف|Gol|Golos|Gol
Assists|Asistencias|Passes décisives|Vorlagen|التمريرات الحاسمة|Assist|Assistências|Asist
Ast|As.|PD|Vorl.|صناعة|Ass.|Ass.|Asist
Avg|Med.|Moy.|Ø|معدل|Med.|Méd.|Ort.
Avg rating|Nota media|Note moyenne|Ø Note|متوسط التقييم|Voto medio|Nota média|Puan ort.
Rating|Nota|Note|Note|التقييم|Voto|Nota|Puan
Player form|Forma|Forme|Form|المستوى|Forma|Forma|Oyuncu formu
Career stats ›|Estadísticas ›|Statistiques ›|Karrierestatistik ›|إحصائيات المسيرة ‹|Statistiche ›|Estatísticas ›|İstatistikler ›
Play your first match to track your last five ratings here.|Juega tu primer partido para ver tus últimas cinco notas.|Joue ton premier match pour suivre tes cinq dernières notes.|Spiele dein erstes Spiel, um deine letzten fünf Noten zu sehen.|العب مباراتك الأولى لتتابع آخر خمسة تقييمات.|Gioca la prima partita per vedere gli ultimi cinque voti.|Joga a primeira partida para veres as últimas cinco notas.|Son beş maç puanını görmek için ilk maçını oyna.
Awaiting debut|Sin debutar|En attente de débuts|Vor dem Debüt|بانتظار الظهور الأول|In attesa del debutto|À espera da estreia|İlk maç bekleniyor
Head coach|Entrenador|Entraîneur|Cheftrainer|المدرب|Allenatore|Treinador|Teknik direktör
Table ›|Clasificación ›|Classement ›|Tabelle ›|الترتيب ‹|Classifica ›|Classificação ›|Puan durumu ›
Club|Club|Club|Verein|النادي|Club|Clube|Kulüp
Pl|PJ|MJ|Sp.|لعب|PG|J|O
Pts|Pts|Pts|Pkt.|نقاط|Pt|Pts|P
Schedule|Calendario|Calendrier|Termine|الجدول|Calendario|Calendário|Takvim
All fixtures ›|Todos los partidos ›|Tous les matchs ›|Alle Spiele ›|كل المباريات ‹|Tutte le partite ›|Todos os jogos ›|Tüm fikstür ›
Recent results|Últimos resultados|Résultats récents|Letzte Ergebnisse|أحدث النتائج|Ultimi risultati|Resultados recentes|Son sonuçlar
All results ›|Todos los resultados ›|Tous les résultats ›|Alle Ergebnisse ›|كل النتائج ‹|Tutti i risultati ›|Todos os resultados ›|Tüm sonuçlar ›
Your next match report will appear here with highlights, team stats and feedback from your manager.|Aquí verás las mejores jugadas, estadísticas y comentarios del entrenador tras el partido.|Retrouve ici les temps forts, les statistiques et l’avis du coach après ton prochain match.|Nach dem nächsten Spiel findest du hier Highlights, Teamstatistiken und die Meinung des Trainers.|سيظهر هنا تقرير مباراتك القادمة مع أبرز اللقطات وإحصائيات الفريق ورأي المدرب.|Qui troverai le azioni chiave, le statistiche e il parere del tecnico dopo la prossima partita.|Aqui verás os destaques, estatísticas e comentários do treinador após o próximo jogo.|Bir sonraki maçın özeti, takım istatistikleri ve teknik direktörün yorumu burada görünecek.
Season targets|Objetivos de temporada|Objectifs de saison|Saisonziele|أهداف الموسم|Obiettivi stagionali|Objetivos da época|Sezon hedefleri
Training ›|Entrenamiento ›|Entraînement ›|Training ›|التدريب ‹|Allenamento ›|Treino ›|Antrenman ›
Manager · Selection details ›|Entrenador · Convocatoria ›|Coach · Sélection ›|Trainer · Aufstellung ›|المدرب · التشكيلة ‹|Allenatore · Convocazioni ›|Treinador · Convocatória ›|Teknik direktör · Kadro detayları ›
Saved|Guardado|Sauvegardé|Gespeichert|محفوظ|Salvato|Guardado|Kaydedildi
Could not load players. Your save is unchanged. Press sign again to retry.|No se pudieron cargar los jugadores. Tu partida sigue intacta. Vuelve a pulsar firmar.|Chargement des joueurs impossible. Sauvegarde intacte. Appuyez à nouveau sur Signer.|Spieler konnten nicht geladen werden. Spielstand unverändert. Erneut unterschreiben.|تعذّر تحميل اللاعبين. لم يتغير الحفظ. اضغط على التوقيع مجددًا.|Caricamento giocatori fallito. Salvataggio invariato. Premi di nuovo Firma.|Erro ao carregar jogadores. O jogo guardado permanece intacto. Prima Assinar novamente.|Oyuncular yüklenemedi. Kaydın değişmedi. Tekrar denemek için yeniden imzala.
Saving…|Guardando…|Sauvegarde…|Speichern…|جارٍ الحفظ…|Salvataggio…|A guardar…|Kaydediliyor…
Unsaved|Sin guardar|Non sauvegardé|Ungespeichert|غير محفوظ|Non salvato|Por guardar|Kaydedilmedi
Save checkpoint|Guardar punto de control|Créer un point de reprise|Kontrollpunkt speichern|حفظ نقطة استعادة|Salva punto di controllo|Guardar ponto de controlo|Kayıt noktası oluştur
Save centre ›|Partidas guardadas ›|Sauvegardes ›|Spielstände ›|مركز الحفظ ‹|Salvataggi ›|Gravações ›|Kayıt merkezi ›
Export career ↓|Exportar carrera ↓|Exporter la carrière ↓|Karriere exportieren ↓|تصدير المسيرة ↓|Esporta carriera ↓|Exportar carreira ↓|Kariyeri indir ↓
Load career ›|Cargar carrera ›|Charger une carrière ›|Karriere laden ›|تحميل مسيرة ‹|Carica carriera ›|Carregar carreira ›|Kariyer yükle ›
Import career from file|Importar carrera desde archivo|Importer une carrière|Karriere aus Datei importieren|استيراد مسيرة من ملف|Importa carriera da file|Importar carreira de ficheiro|Dosyadan kariyer yükle
Profile ›|Perfil ›|Profil ›|Profil ›|الملف ‹|Profilo ›|Perfil ›|Profil ›
Report ›|Informe ›|Rapport ›|Bericht ›|التقرير ‹|Rapporto ›|Relatório ›|Rapor ›
Respond ›|Responder ›|Répondre ›|Antworten ›|الرد ‹|Rispondi ›|Responder ›|Yanıtla ›
Media · New question|Prensa · Nueva pregunta|Presse · Nouvelle question|Medien · Neue Frage|الإعلام · سؤال جديد|Media · Nuova domanda|Imprensa · Nova pergunta|Medya · Yeni soru
My club ›|Mi club ›|Mon club ›|Mein Verein ›|ناديّ ‹|Il mio club ›|O meu clube ›|Kulübüm ›
World search|Búsqueda mundial|Recherche mondiale|Weltsuche|بحث عالمي|Ricerca mondiale|Pesquisa mundial|Dünyada ara
League country|País de la liga|Pays du championnat|Ligaland|بلد الدوري|Paese del campionato|País da liga|Lig ülkesi
Division|División|Division|Spielklasse|الدرجة|Divisione|Divisão|Lig seviyesi
Position|Posición|Poste|Position|المركز|Ruolo|Posição|Pozisyon
Points|Puntos|Points|Punkte|النقاط|Punti|Pontos|Puan
W–D–L|G–E–P|V–N–D|S–U–N|ف–ت–خ|V–N–P|V–E–D|G–B–M
GF / GA|GF / GC|BP / BC|T / GT|له / عليه|GF / GS|GM / GS|AG / YG
Sort results|Ordenar resultados|Trier les résultats|Ergebnisse sortieren|ترتيب النتائج|Ordina risultati|Ordenar resultados|Sıralama
Player, nationality or club|Jugador, nacionalidad o club|Joueur, nationalité ou club|Spieler, Nationalität oder Verein|لاعب أو جنسية أو نادٍ|Giocatore, nazionalità o club|Jogador, nacionalidade ou clube|Oyuncu, ülke veya kulüp
Club or country|Club o país|Club ou pays|Verein oder Land|نادٍ أو بلد|Club o paese|Clube ou país|Kulüp veya ülke
All levels|Todos los niveles|Tous niveaux|Alle Stufen|كل المستويات|Tutti i livelli|Todos os níveis|Tüm seviyeler
Division 1|División 1|Division 1|1. Liga|الدرجة الأولى|Divisione 1|Divisão 1|1. Lig
Division 2|División 2|Division 2|2. Liga|الدرجة الثانية|Divisione 2|Divisão 2|2. Lig
All countries|Todos los países|Tous les pays|Alle Länder|كل البلدان|Tutti i paesi|Todos os países|Tüm ülkeler
All positions|Todas las posiciones|Tous les postes|Alle Positionen|كل المراكز|Tutti i ruoli|Todas as posições|Tüm pozisyonlar
Default order|Orden original|Ordre par défaut|Standardreihenfolge|الترتيب الافتراضي|Ordine predefinito|Ordem original|Varsayılan sıralama
Reset filters|Restablecer filtros|Réinitialiser|Filter zurücksetzen|إعادة ضبط الفلاتر|Azzera filtri|Limpar filtros|Filtreleri temizle
‹ Previous|‹ Anterior|‹ Précédent|‹ Zurück|› السابق|‹ Precedente|‹ Anterior|‹ Önceki
Next ›|Siguiente ›|Suivant ›|Weiter ›|التالي ‹|Avanti ›|Seguinte ›|İleri ›
Player search|Buscar jugador|Recherche de joueurs|Spielersuche|بحث عن لاعب|Cerca giocatore|Procurar jogador|Oyuncu arama
Club directory|Directorio de clubes|Annuaire des clubs|Vereinsverzeichnis|دليل الأندية|Elenco club|Diretório de clubes|Kulüp listesi
Clubs|Clubes|Clubs|Vereine|الأندية|Club|Clubes|Kulüpler
Players|Jugadores|Joueurs|Spieler|اللاعبون|Giocatori|Jogadores|Oyuncular
countries|países|pays|Länder|بلدان|paesi|países|ülke
divisions|divisiones|divisions|Ligen|درجات|divisioni|divisões|lig
academies|academias|académies|Akademien|أكاديميات|accademie|academias|akademi
Attributes · out of 20|Atributos · sobre 20|Attributs · sur 20|Attribute · von 20|المهارات · من 20|Attributi · su 20|Atributos · em 20|Özellikler · 20 üzerinden
View full squad ›|Ver plantilla ›|Voir l’effectif ›|Gesamter Kader ›|عرض الفريق ‹|Vedi rosa ›|Ver plantel ›|Tüm kadro ›
Squad ·|Plantilla ·|Effectif ·|Kader ·|الفريق ·|Rosa ·|Plantel ·|Kadro ·
Power|Potencia|Puissance|Stärke|القوة|Potenza|Potência|Güç
Attack|Ataque|Attaque|Angriff|الهجوم|Attacco|Ataque|Hücum
Defence|Defensa|Défense|Abwehr|الدفاع|Difesa|Defesa|Savunma
Midfield|Centro del campo|Milieu|Mittelfeld|الوسط|Centrocampo|Meio-campo|Orta saha
Squad|Plantilla|Effectif|Kader|الفريق|Rosa|Plantel|Kadro
Reputation|Reputación|Réputation|Ruf|السمعة|Reputazione|Reputação|İtibar
Academy|Academia|Académie|Akademie|الأكاديمية|Accademia|Academia|Akademi
Age|Edad|Âge|Alter|العمر|Età|Idade|Yaş
pace|velocidad|vitesse|Tempo|السرعة|velocità|velocidade|Hız
finishing|definición|finition|Abschluss|الإنهاء|finalizzazione|finalização|Bitiricilik
passing|pase|passe|Passspiel|التمرير|passaggi|passe|Pas
dribbling|regate|dribble|Dribbling|المراوغة|dribbling|drible|Top sürme
tackling|entradas|tacle|Zweikampf|الافتكاك|contrasti|desarme|Top kapma
positioning|colocación|placement|Stellungsspiel|التمركز|posizionamento|posicionamento|Pozisyon alma
strength|fuerza|force|Kraft|القوة|forza|força|Güç
stamina|resistencia|endurance|Ausdauer|التحمل|resistenza|resistência|Dayanıklılık
heading|cabeceo|jeu de tête|Kopfball|الرأسيات|colpo di testa|cabeceamento|Kafa vuruşu
composure|calma|sang-froid|Ruhe|الهدوء|freddezza|calma|Soğukkanlılık
flair|creatividad|créativité|Kreativität|الإبداع|estro|criatividade|Yaratıcılık
goalkeeping|portería|gardien|Torwartspiel|حراسة المرمى|parate|guarda-redes|Kalecilik
Identity|Identidad|Identité|Identität|الهوية|Identità|Identidade|Kimlik
Football|Fútbol|Football|Fußball|كرة القدم|Calcio|Futebol|Futbol
Appearance|Aspecto|Apparence|Aussehen|المظهر|Aspetto|Aparência|Görünüm
Kit|Equipación|Tenue|Trikot|الطقم|Divisa|Equipamento|Forma
Personality|Personalidad|Personnalité|Persönlichkeit|الشخصية|Personalità|Personalidade|Kişilik
Offers|Ofertas|Offres|Angebote|العروض|Offerte|Propostas|Teklifler
Create your player|Crea tu jugador|Crée ton joueur|Spieler erstellen|أنشئ لاعبك|Crea il tuo giocatore|Cria o teu jogador|Oyuncunu oluştur
Football background|Trayectoria futbolística|Parcours footballistique|Fußballerischer Werdegang|الخلفية الكروية|Percorso calcistico|Percurso no futebol|Futbol geçmişi
Player appearance|Aspecto del jugador|Apparence du joueur|Aussehen|مظهر اللاعب|Aspetto del giocatore|Aparência do jogador|Oyuncu görünümü
Matchday kit|Equipación de partido|Tenue de match|Spielkleidung|طقم المباراة|Divisa da gara|Equipamento de jogo|Maç forması
Player personality|Personalidad del jugador|Personnalité du joueur|Persönlichkeit|شخصية اللاعب|Personalità del giocatore|Personalidade do jogador|Oyuncu kişiliği
Exit setup ×|Salir ×|Quitter ×|Beenden ×|خروج ×|Esci ×|Sair ×|Çıkış ×
Your age and nationality shape your first offers.|Tu edad y nacionalidad influyen en las primeras ofertas.|Ton âge et ta nationalité influencent tes premières offres.|Alter und Nationalität beeinflussen deine ersten Angebote.|يؤثر عمرك وجنسيتك في عروضك الأولى.|Età e nazionalità influenzano le prime offerte.|A idade e a nacionalidade influenciam as primeiras propostas.|Yaşın ve uyruğun ilk tekliflerini etkiler.
First name|Nombre|Prénom|Vorname|الاسم الأول|Nome|Nome|Ad
Surname|Apellido|Nom|Nachname|اسم العائلة|Cognome|Apelido|Soyad
(optional)|(opcional)|(facultatif)|(optional)|(اختياري)|(facoltativo)|(opcional)|(isteğe bağlı)
Starting age|Edad inicial|Âge de départ|Startalter|العمر عند البداية|Età iniziale|Idade inicial|Başlangıç yaşı
16 to 35 years|De 16 a 35 años|16 à 35 ans|16 bis 35 Jahre|من 16 إلى 35 سنة|Da 16 a 35 anni|16 a 35 anos|16–35 yaş
Nationality|Nacionalidad|Nationalité|Nationalität|الجنسية|Nazionalità|Nacionalidade|Uyruk
(required)|(obligatorio)|(obligatoire)|(erforderlich)|(مطلوب)|(obbligatorio)|(obrigatório)|(zorunlu)
Select nationality|Elige nacionalidad|Choisir la nationalité|Nationalität wählen|اختر الجنسية|Scegli nazionalità|Escolher nacionalidade|Uyruk seç
Football base|Base futbolística|Base footballistique|Fußballstandort|بلد التدريب|Base calcistica|Base futebolística|Kariyer başlangıcı
Select league country|Elige país de la liga|Choisir le pays du championnat|Ligaland wählen|اختر بلد الدوري|Scegli paese del campionato|Escolher país da liga|Lig ülkesi seç
Position ·|Posición ·|Poste ·|Position ·|المركز ·|Ruolo ·|Posição ·|Pozisyon ·
Natural positions in this game ·|Posiciones naturales ·|Postes naturels ·|Natürliche Positionen ·|المراكز الأساسية ·|Ruoli naturali ·|Posições naturais ·|Doğal pozisyonlar ·
Preferred foot|Pie preferido|Pied fort|Starker Fuß|القدم المفضلة|Piede preferito|Pé preferido|Tercih edilen ayak
Right|Derecho|Droit|Rechts|اليمنى|Destro|Direito|Sağ
Left|Izquierdo|Gauche|Links|اليسرى|Sinistro|Esquerdo|Sol
Both|Ambos|Les deux|Beide|كلتاهما|Entrambi|Ambos|İkisi de
Childhood|Infancia|Enfance|Kindheit|الطفولة|Infanzia|Infância|Çocukluk
Physical profile|Perfil físico|Profil physique|Körperprofil|البنية البدنية|Profilo fisico|Perfil físico|Fiziksel özellikler
Street football|Fútbol callejero|Foot de rue|Straßenfußball|كرة الشوارع|Calcio di strada|Futebol de rua|Sokak futbolu
Big club academy|Cantera de un gran club|Grand centre de formation|Top-Akademie|أكاديمية نادٍ كبير|Vivaio di un grande club|Academia de grande clube|Büyük kulüp altyapısı
Late starter|Inicio tardío|Débuts tardifs|Späteinstieg|بداية متأخرة|Inizio tardivo|Início tardio|Geç başlayan
Tall and strong|Alto y fuerte|Grand et fort|Groß und kräftig|طويل وقوي|Alto e forte|Alto e forte|Uzun ve güçlü
Explosive|Explosivo|Explosif|Explosiv|انفجاري|Esplosivo|Explosivo|Patlayıcı
Endless engine|Incansable|Infatigable|Unermüdlich|لا يتعب|Instancabile|Incansável|Yorulmak bilmez
Skin tone|Tono de piel|Teint|Hautton|لون البشرة|Carnagione|Tom de pele|Ten rengi
Body shape|Complexión|Silhouette|Körperbau|شكل الجسم|Corporatura|Corpo|Vücut tipi
Hairstyle|Peinado|Coiffure|Frisur|تصفيفة الشعر|Acconciatura|Penteado|Saç modeli
Hair colour|Color de pelo|Couleur des cheveux|Haarfarbe|لون الشعر|Colore dei capelli|Cor do cabelo|Saç rengi
Shirt type|Camiseta|Maillot|Trikotart|نوع القميص|Maglia|Camisola|Forma tipi
Shorts length|Largo del pantalón|Longueur du short|Hosenlänge|طول الشورت|Lunghezza pantaloncini|Comprimento dos calções|Şort boyu
Boot style|Tipo de botas|Type de chaussures|Schuhtyp|نوع الحذاء|Tipo di scarpe|Tipo de botas|Krampon tipi
Boot colour|Color de botas|Couleur des chaussures|Schuhfarbe|لون الحذاء|Colore scarpe|Cor das botas|Krampon rengi
Accessory|Accesorio|Accessoire|Accessoire|إكسسوار|Accessorio|Acessório|Aksesuar
Character|Carácter|Caractère|Charakter|الطبع|Carattere|Caráter|Karakter
Professional|Profesional|Professionnel|Profi|محترف|Professionista|Profissional|Profesyonel
Leader|Líder|Leader|Anführer|قائد|Leader|Líder|Lider
Quiet|Reservado|Discret|Ruhig|هادئ|Riservato|Reservado|Sessiz
Showman|Espectacular|Spectaculaire|Showman|استعراضي|Showman|Espetacular|Şovmen
You’re left out of the starting XI. What do you do?|No estás en el once titular. ¿Qué haces?|Tu n’es pas titulaire. Que fais-tu ?|Du stehst nicht in der Startelf. Was tust du?|لست في التشكيلة الأساسية. ماذا تفعل؟|Non sei titolare. Cosa fai?|Ficaste fora do onze inicial. O que fazes?|İlk 11’e alınmadın. Ne yaparsın?
Ask the coach for feedback|Pido consejo al entrenador|Je demande conseil au coach|Den Trainer um Feedback bitten|أطلب رأي المدرب|Chiedo consigli al tecnico|Peço conselhos ao treinador|Hocaya neyi geliştirmem gerektiğini sorarım
Put in an extra session|Hago una sesión extra|Je fais une séance de plus|Eine Extraschicht einlegen|أتدرب حصة إضافية|Faccio una seduta in più|Faço um treino extra|Ek antrenman yaparım
Encourage the starter|Animo al titular|J’encourage le titulaire|Den Stammspieler anfeuern|أشجع اللاعب الأساسي|Incoraggio il titolare|Apoio o titular|Yerime oynayanı desteklerim
It’s the last minute. Who takes the penalty?|Último minuto. ¿Quién tira el penalti?|Dernière minute. Qui tire le penalty ?|Letzte Minute. Wer schießt den Elfmeter?|الدقيقة الأخيرة. من يسدد ركلة الجزاء؟|Ultimo minuto. Chi tira il rigore?|Último minuto. Quem marca o penálti?|Son dakika. Penaltıyı kim kullanacak?
I step up|Lo tiro yo|Je le tire|Ich trete an|أتقدم للتسديد|Tiro io|Eu avanço|Ben kullanırım
I trust our usual taker|Confío en el lanzador habitual|Je fais confiance au tireur habituel|Ich vertraue dem üblichen Schützen|أثق بالمسدد المعتاد|Mi fido del rigorista|Confio no marcador habitual|Her zamanki penaltıcımıza güvenirim
I ask who feels ready|Pregunto quién se siente preparado|Je demande qui se sent prêt|Ich frage, wer bereit ist|أسأل من يشعر بالاستعداد|Chiedo chi se la sente|Pergunto quem está pronto|Kimin hazır olduğunu sorarım
Two clubs offer you a contract. What matters most?|Dos clubes te ofrecen contrato. ¿Qué importa más?|Deux clubs te proposent un contrat. Ta priorité ?|Zwei Vertragsangebote. Was zählt am meisten?|عرضان من ناديين. ما الأهم؟|Due club ti offrono un contratto. Cosa conta di più?|Dois clubes oferecem contrato. O que importa mais?|İki kulüpten teklif aldın. En önemli kriterin ne?
Regular first-team minutes|Minutos en el primer equipo|Jouer régulièrement en équipe première|Regelmäßige Einsätze im Profiteam|اللعب بانتظام مع الفريق الأول|Giocare spesso in prima squadra|Jogar regularmente na equipa principal|A takımda düzenli süre
A club close to home|Un club cerca de casa|Un club près de chez moi|Ein Verein in der Nähe|نادٍ قريب من المنزل|Un club vicino a casa|Um clube perto de casa|Evime yakın bir kulüp
A chance to win trophies|Ganar títulos|Gagner des titres|Chancen auf Titel|فرصة للفوز بالألقاب|Vincere trofei|Ganhar troféus|Kupa kazanma şansı
View offers|Ver ofertas|Voir les offres|Angebote ansehen|عرض العروض|Vedi offerte|Ver propostas|Teklifleri gör
Choose your first club|Elige tu primer club|Choisis ton premier club|Wähle deinen ersten Verein|اختر ناديك الأول|Scegli il primo club|Escolhe o primeiro clube|İlk kulübünü seç
‹ Edit player|‹ Editar jugador|‹ Modifier le joueur|‹ Spieler bearbeiten|› تعديل اللاعب|‹ Modifica giocatore|‹ Editar jogador|‹ Oyuncuyu düzenle
Per week|Por semana|Par semaine|Pro Woche|أسبوعيًا|A settimana|Por semana|Haftalık
Playing chance|Probabilidad de jugar|Chances de jouer|Einsatzchance|فرصة اللعب|Probabilità di giocare|Hipótese de jogar|Oynama şansı
Inspect squad ·|Ver plantilla ·|Voir l’effectif ·|Kader ansehen ·|عرض الفريق ·|Vedi rosa ·|Ver plantel ·|Kadroyu incele ·
Review offer|Revisar oferta|Examiner l’offre|Angebot prüfen|مراجعة العرض|Esamina offerta|Rever proposta|Teklifi incele
Sign & start career|Firmar e iniciar carrera|Signer et démarrer|Unterschreiben & starten|وقّع وابدأ المسيرة|Firma e inizia|Assinar e começar|İmzala ve kariyere başla
Confirm your decision|Confirma tu decisión|Confirme ta décision|Entscheidung bestätigen|أكد قرارك|Conferma la scelta|Confirma a decisão|Kararını onayla
‹ All offers|‹ Todas las ofertas|‹ Toutes les offres|‹ Alle Angebote|› كل العروض|‹ Tutte le offerte|‹ Todas as propostas|‹ Tüm teklifler
Back|Atrás|Retour|Zurück|رجوع|Indietro|Voltar|Geri
Cancel|Cancelar|Annuler|Abbrechen|إلغاء|Annulla|Cancelar|İptal
Continue|Continuar|Continuer|Weiter|متابعة|Continua|Continuar|Devam
Close|Cerrar|Fermer|Schließen|إغلاق|Chiudi|Fechar|Kapat
Striker|Delantero|Avant-centre|Stürmer|مهاجم|Punta|Ponta de lança|Santrfor
Goalkeeper|Portero|Gardien|Torwart|حارس مرمى|Portiere|Guarda-redes|Kaleci
Right-back|Lateral derecho|Latéral droit|Rechtsverteidiger|ظهير أيمن|Terzino destro|Lateral direito|Sağ bek
Left-back|Lateral izquierdo|Latéral gauche|Linksverteidiger|ظهير أيسر|Terzino sinistro|Lateral esquerdo|Sol bek
Centre-back|Central|Défenseur central|Innenverteidiger|قلب دفاع|Difensore centrale|Defesa central|Stoper
Defensive midfielder|Mediocentro defensivo|Milieu défensif|Defensives Mittelfeld|وسط دفاعي|Mediano|Médio defensivo|Ön libero
Central midfielder|Mediocentro|Milieu central|Zentrales Mittelfeld|وسط مركزي|Centrocampista|Médio centro|Merkez orta saha
Attacking midfielder|Mediapunta|Milieu offensif|Offensives Mittelfeld|وسط هجومي|Trequartista|Médio ofensivo|Ofansif orta saha
Right winger|Extremo derecho|Ailier droit|Rechtsaußen|جناح أيمن|Ala destra|Extremo direito|Sağ kanat
Left winger|Extremo izquierdo|Ailier gauche|Linksaußen|جناح أيسر|Ala sinistra|Extremo esquerdo|Sol kanat
National team|Selección nacional|Équipe nationale|Nationalmannschaft|المنتخب الوطني|Nazionale|Seleção nacional|Milli takım
Records|Récords|Records|Rekorde|الأرقام القياسية|Record|Recordes|Rekorlar
Timeline|Cronología|Chronologie|Verlauf|التسلسل الزمني|Cronologia|Cronologia|Zaman çizelgesi
Story|Historia|Histoire|Geschichte|القصة|Storia|História|Hikâye
Decision|Decisión|Décision|Entscheidung|القرار|Decisione|Decisão|Karar
Newsroom|Noticias|Actualités|Nachrichten|الأخبار|Notizie|Notícias|Haberler
Relationships|Relaciones|Relations|Beziehungen|العلاقات|Rapporti|Relações|İlişkiler
Social|Redes|Réseaux|Soziales|التواصل|Social|Redes|Sosyal
Fans|Afición|Supporters|Fans|الجماهير|Tifosi|Adeptos|Taraftarlar
Press|Prensa|Presse|Presse|الصحافة|Stampa|Imprensa|Basın
Fame|Fama|Célébrité|Ruhm|الشهرة|Fama|Fama|Şöhret
PUBLIC REPUTATION|REPUTACIÓN PÚBLICA|RÉPUTATION PUBLIQUE|ÖFFENTLICHES ANSEHEN|السمعة العامة|REPUTAZIONE PUBBLICA|REPUTAÇÃO PÚBLICA|KAMUOYU
Balance|Saldo|Solde|Kontostand|الرصيد|Saldo|Saldo|Bakiye
Lifestyle|Estilo de vida|Style de vie|Lebensstil|نمط الحياة|Stile di vita|Estilo de vida|Yaşam tarzı
Cash|Efectivo|Liquidités|Bargeld|السيولة|Contanti|Dinheiro|Nakit
Net worth|Patrimonio neto|Patrimoine net|Nettovermögen|صافي الثروة|Patrimonio netto|Património líquido|Net servet
Recent activity|Actividad reciente|Activité récente|Letzte Aktivitäten|النشاط الأخير|Attività recente|Atividade recente|Son işlemler
Confirm purchase|Confirmar compra|Confirmer l’achat|Kauf bestätigen|تأكيد الشراء|Conferma acquisto|Confirmar compra|Satın almayı onayla
Confirm sale|Confirmar venta|Confirmer la vente|Verkauf bestätigen|تأكيد البيع|Conferma vendita|Confirmar venda|Satışı onayla
Training focus|Enfoque del entrenamiento|Objectif d’entraînement|Trainingsschwerpunkt|محور التدريب|Obiettivo allenamento|Foco do treino|Antrenman odağı
Weekly plan ·|Plan semanal ·|Plan hebdomadaire ·|Wochenplan ·|الخطة الأسبوعية ·|Piano settimanale ·|Plano semanal ·|Haftalık plan ·
Optional session|Sesión opcional|Séance facultative|Optionale Einheit|حصة اختيارية|Seduta facoltativa|Sessão opcional|İsteğe bağlı çalışma
Once per week|Una vez por semana|Une fois par semaine|Einmal pro Woche|مرة أسبوعيًا|Una volta a settimana|Uma vez por semana|Haftada bir
Starts|Titularidades|Titularisations|Startelfeinsätze|مشاركات أساسية|Da titolare|Titularidades|İlk 11
Talk to the manager|Hablar con el entrenador|Parler au coach|Mit dem Trainer reden|تحدث مع المدرب|Parla con il tecnico|Falar com o treinador|Teknik direktörle konuş
Train harder|Entrenar más|M’entraîner davantage|Härter trainieren|تدرب بجدية أكبر|Allenati di più|Treinar mais|Daha çok çalış
Accept the role|Aceptar el rol|Accepter le rôle|Rolle akzeptieren|اقبل الدور|Accetta il ruolo|Aceitar o papel|Rolü kabul et
Keep my position|Mantener mi posición|Garder mon poste|Position behalten|احتفظ بمركزي|Mantieni la posizione|Manter a posição|Pozisyonumu koru
Recovery plan|Plan de recuperación|Plan de récupération|Genesungsplan|خطة التعافي|Piano di recupero|Plano de recuperação|Tedavi planı
Fitness report|Estado físico|Bilan physique|Fitnessbericht|تقرير اللياقة|Forma fisica|Relatório físico|Kondisyon raporu
Week|Semana|Semaine|Woche|الأسبوع|Settimana|Semana|Hafta
Search priority|Prioridad de búsqueda|Priorité de recherche|Suchpriorität|أولوية البحث|Priorità di ricerca|Prioridade da pesquisa|Arama önceliği
History|Historial|Historique|Verlauf|السجل|Storico|Histórico|Geçmiş
Agents|Agentes|Agents|Berater|الوكلاء|Agenti|Agentes|Menajerler
Plan|Plan|Plan|Plan|الخطة|Piano|Plano|Plan
Skills|Habilidades|Compétences|Fähigkeiten|المهارات|Abilità|Competências|Yetenekler
Experts|Expertos|Experts|Experten|الخبراء|Esperti|Especialistas|Uzmanlar
Shop|Tienda|Boutique|Shop|المتجر|Negozio|Loja|Mağaza
Assets|Activos|Biens|Besitz|الأصول|Beni|Bens|Varlıklar
Statements|Extractos|Relevés|Auszüge|الكشوف|Estratti|Extratos|Hesap hareketleri
Breakthrough|Revelación|Révélation|Durchbruch|الانطلاقة|Rivelazione|Revelação|Çıkış
Prime time|Plenitud|Apogée|Blütezeit|القمة|Apice|Auge|Zirve
Late bloomer|Talento tardío|Éclosion tardive|Spätstarter|تألق متأخر|Talento tardivo|Talento tardio|Geç gelişen
Last dance|Último baile|Dernière danse|Letzter Tanz|الرقصة الأخيرة|Ultimo ballo|Última dança|Son dans
/ week|/ semana|/ semaine|/ Woche|/ أسبوع|/ settimana|/ semana|/ hafta
/week|/semana|/semaine|/Woche|/أسبوع|/settimana|/semana|/hafta
· Age|· Edad|· Âge|· Alter|· العمر|· Età|· Idade|· Yaş
View result|Ver resultado|Voir le résultat|Ergebnis ansehen|عرض النتيجة|Vedi risultato|Ver resultado|Sonucu gör
Overview|Resumen|Aperçu|Übersicht|نظرة عامة|Panoramica|Resumo|Genel bakış
Your player|Tu jugador|Ton joueur|Dein Spieler|لاعبك|Il tuo giocatore|O teu jogador|Oyuncun
Nationality pending|Nacionalidad pendiente|Nationalité à choisir|Nationalität offen|لم تحدد الجنسية|Nazionalità da scegliere|Nacionalidade por escolher|Uyruk seçilmedi
Random name|Nombre aleatorio|Nom aléatoire|Zufallsname|اسم عشوائي|Nome casuale|Nome aleatório|Rastgele isim
Randomise look|Aspecto aleatorio|Apparence aléatoire|Zufälliges Aussehen|مظهر عشوائي|Aspetto casuale|Aparência aleatória|Rastgele görünüm
Your answers shape the personality on your player profile.|Tus respuestas definen la personalidad del jugador.|Tes réponses définissent la personnalité du joueur.|Deine Antworten prägen die Persönlichkeit deines Spielers.|تحدد إجاباتك شخصية اللاعب.|Le risposte definiscono la personalità del giocatore.|As respostas definem a personalidade do jogador.|Cevapların oyuncunun kişiliğini belirler.
Choose one answer for each question.|Elige una respuesta por pregunta.|Choisis une réponse par question.|Wähle eine Antwort pro Frage.|اختر إجابة لكل سؤال.|Scegli una risposta per ogni domanda.|Escolhe uma resposta por pergunta.|Her soruya bir cevap seç.
Enter a first name or use Random name.|Escribe un nombre o usa Nombre aleatorio.|Saisis un prénom ou utilise Nom aléatoire.|Vorname eingeben oder Zufallsname wählen.|أدخل اسمًا أو اختر اسمًا عشوائيًا.|Inserisci un nome o usa Nome casuale.|Introduz um nome ou usa Nome aleatório.|Adını gir veya rastgele bir isim seç.
Available now|Disponible ahora|Disponible|Jetzt verfügbar|متاح الآن|Disponibile ora|Disponível agora|Hemen katıl
Hometown club|Club local|Club local|Heimatverein|نادي المدينة|Club locale|Clube local|Memleket takımı
Money league|Liga rica|Ligue lucrative|Finanzstarke Liga|دوري الأثرياء|Lega ricca|Liga rica|Yüksek maaşlı lig
First team chance|Oportunidad en el primer equipo|Chance en équipe première|Profichance|فرصة في الفريق الأول|Occasione in prima squadra|Oportunidade na equipa principal|A takım fırsatı
Big club squad|Plantilla de élite|Grand club|Topverein|فريق كبير|Grande club|Grande clube|Büyük kulüp kadrosu
Regular starter|Titular habitual|Titulaire régulier|Stammspieler|أساسي دائم|Titolare fisso|Titular habitual|Düzenli ilk 11
Player-coach|Jugador-entrenador|Entraîneur-joueur|Spielertrainer|لاعب ومدرب|Allenatore-giocatore|Jogador-treinador|Oyuncu-antrenör
Lean|Delgado|Mince|Schlank|نحيف|Snello|Magro|İnce
Athletic|Atlético|Athlétique|Athletisch|رياضي|Atletico|Atlético|Atletik
Powerful|Potente|Puissant|Kräftig|قوي|Robusto|Forte|Güçlü
Fade|Degradado|Dégradé|Übergang|متدرج|Sfumatura|Degradê|Geçişli
Curls|Rizos|Boucles|Locken|مجعد|Ricci|Caracóis|Kıvırcık
Quiff|Tupé|Banane|Tolle|مرفوع|Ciuffo|Poupa|Kabarık
Buzz cut|Rapado|Coupe courte|Kurzschnitt|قصير جدًا|Corto|Muito curto|Kısa kesim
Bun|Moño|Chignon|Dutt|كعكة|Chignon|Coque|Topuz
Shaved|Afeitado|Rasé|Rasiert|محلوق|Rasato|Rapado|Kazınmış
Short sleeve|Manga corta|Manches courtes|Kurzarm|كم قصير|Maniche corte|Manga curta|Kısa kollu
Long sleeve|Manga larga|Manches longues|Langarm|كم طويل|Maniche lunghe|Manga comprida|Uzun kollu
Base layer|Camiseta interior|Sous-maillot|Unterhemd|قميص داخلي|Sottomaglia|Camisola interior|İçlik
Short|Corto|Court|Kurz|قصير|Corti|Curto|Kısa
Regular|Normal|Normal|Normal|عادي|Normali|Normal|Normal
Long|Largo|Long|Lang|طويل|Lunghi|Comprido|Uzun
Low cut|Bajas|Basses|Niedrig|منخفض|Basse|Baixas|Bileksiz
High top|Altas|Montantes|Hoch|مرتفع|Alte|Altas|Bilekli
Laceless|Sin cordones|Sans lacets|Schnürsenkellos|بلا أربطة|Senza lacci|Sem atacadores|Bağcıksız
None|Ninguno|Aucun|Keine|لا شيء|Nessuno|Nenhum|Yok
Wrist tape|Cinta de muñeca|Bande au poignet|Handgelenkband|شريط المعصم|Fascia da polso|Fita de pulso|Bileklik
Headband|Cinta para el pelo|Bandeau|Stirnband|عصابة رأس|Fascia per capelli|Fita de cabelo|Saç bandı
Gloves|Guantes|Gants|Handschuhe|قفازات|Guanti|Luvas|Eldiven
My week|Mi semana|Ma semaine|Meine Woche|أسبوعي|La mia settimana|A minha semana|Haftam
My people|Mi gente|Mes proches|Mein Umfeld|المقربون|I miei cari|Os meus|Yakınlarım
My team|Mi equipo|Mon équipe|Mein Team|فريقي|La mia squadra|A minha equipa|Ekibim
Questions|Preguntas|Questions|Fragen|الأسئلة|Domande|Perguntas|Sorular
Match calendar|Calendario de partidos|Calendrier des matchs|Spielkalender|جدول المباريات|Calendario partite|Calendário de jogos|Maç takvimi
Football legacy|Legado futbolístico|Héritage sportif|Fußballerbe|الإرث الكروي|Eredità calcistica|Legado no futebol|Futbol mirası
Retire now|Retirarme ahora|Prendre ma retraite|Jetzt aufhören|الاعتزال الآن|Ritirati ora|Retirar-me agora|Şimdi emekli ol
Make a comeback|Volver a jugar|Faire mon retour|Comeback starten|العودة للملاعب|Torna a giocare|Voltar a jogar|Futbola geri dön
Announce a farewell season|Anunciar la última temporada|Annoncer ma dernière saison|Abschiedssaison ankündigen|إعلان موسم الوداع|Annuncia l’ultima stagione|Anunciar época de despedida|Veda sezonunu duyur
Become player-coach|Ser jugador-entrenador|Devenir entraîneur-joueur|Spielertrainer werden|العمل كلاعب ومدرب|Diventa allenatore-giocatore|Ser jogador-treinador|Oyuncu-antrenör ol
Close comeback window|Cerrar opción de regreso|Renoncer au retour|Comeback ausschließen|إغلاق باب العودة|Rinuncia al ritorno|Desistir do regresso|Geri dönüş hakkından vazgeç
The retirement talk|Hablar de la retirada|Parler de la retraite|Karriereende besprechen|حديث الاعتزال|Parliamo del ritiro|Conversa sobre a reforma|Emeklilik görüşmesi
LIFE AFTER FOOTBALL|VIDA TRAS EL FÚTBOL|APRÈS LE FOOTBALL|NACH DEM FUSSBALL|الحياة بعد كرة القدم|DOPO IL CALCIO|DEPOIS DO FUTEBOL|FUTBOL SONRASI HAYAT
RETIREMENT BUDGET|PRESUPUESTO DE RETIRO|BUDGET RETRAITE|RUHESTANDSBUDGET|ميزانية الاعتزال|BUDGET PENSIONE|ORÇAMENTO DE REFORMA|EMEKLİLİK BÜTÇESİ
Confirm|Confirmar|Confirmer|Bestätigen|تأكيد|Conferma|Confirmar|Onayla
Score 20 goals|Marcar 20 goles|Marquer 20 buts|20 Tore erzielen|سجّل 20 هدفًا|Segna 20 gol|Marcar 20 golos|20 gol at
Provide 10 assists|Dar 10 asistencias|Faire 10 passes décisives|10 Vorlagen geben|اصنع 10 أهداف|Fornisci 10 assist|Fazer 10 assistências|10 asist yap
Season debrief|Resumen de temporada|Bilan de saison|Saisonbilanz|مراجعة الموسم|Bilancio stagionale|Balanço da época|Sezon değerlendirmesi
Season finished|Temporada terminada|Saison terminée|Saison beendet|انتهى الموسم|Stagione finita|Época terminada|Sezon bitti
Final standings|Clasificación final|Classement final|Abschlusstabelle|الترتيب النهائي|Classifica finale|Classificação final|Son sıralama
All fixtures played.|Todos los partidos jugados.|Tous les matchs joués.|Alle Spiele absolviert.|لُعبت كل المباريات.|Tutte le partite giocate.|Todos os jogos disputados.|Tüm maçlar oynandı.
Height (cm)|Altura (cm)|Taille (cm)|Größe (cm)|الطول (سم)|Altezza (cm)|Altura (cm)|Boy (cm)
Weight (kg)|Peso (kg)|Poids (kg)|Gewicht (kg)|الوزن (كغ)|Peso (kg)|Peso (kg)|Kilo (kg)
Fit|En forma|En forme|Fit|جاهز|In forma|Em forma|Hazır
Limited|Limitado|Limité|Eingeschränkt|محدود|Limitato|Limitado|Sınırlı
Renewal|Renovación|Prolongation|Verlängerung|تجديد|Rinnovo|Renovação|Yenileme
Transfer|Traspaso|Transfert|Wechsel|انتقال|Trasferimento|Transferência|Transfer
Loan|Cesión|Prêt|Leihe|إعارة|Prestito|Empréstimo|Kiralık
Free transfer|Fichaje libre|Transfert libre|Ablösefrei|انتقال حر|Trasferimento gratuito|Transferência livre|Bonservissiz
Club news|Noticias del club|Actualités du club|Vereinsnews|أخبار النادي|Notizie del club|Notícias do clube|Kulüp haberleri
Rumour|Rumor|Rumeur|Gerücht|إشاعة|Voce|Rumor|Transfer söylentisi
Supporter|Aficionado|Supporter|Fan|مشجع|Tifoso|Adepto|Taraftar
Personal decisions|Decisiones personales|Décisions personnelles|Persönliche Entscheidungen|قرارات شخصية|Decisioni personali|Decisões pessoais|Kişisel kararlar
Choose how to play|Elige cómo jugar|Choisis comment jouer|Wie möchtest du spielen?|اختر طريقة اللعب|Scegli come giocare|Escolhe como jogar|Nasıl oynamak istersin?
Use the same Google account on every device to access your cloud saves.|Usa la misma cuenta de Google en todos tus dispositivos para acceder a la nube.|Utilise le même compte Google sur tous tes appareils pour accéder aux sauvegardes cloud.|Nutze auf allen Geräten dasselbe Google-Konto für deine Cloud-Spielstände.|استخدم حساب Google نفسه على كل أجهزتك للوصول إلى محفوظاتك السحابية.|Usa lo stesso account Google su ogni dispositivo per accedere ai salvataggi cloud.|Usa a mesma conta Google em todos os dispositivos para aceder às gravações na nuvem.|Bulut kayıtlarına erişmek için her cihazda aynı Google hesabını kullan.
Sign-in failed. Check your connection and try again.|Error al iniciar sesión. Revisa la conexión e inténtalo de nuevo.|Connexion échouée. Vérifie ton réseau et réessaie.|Anmeldung fehlgeschlagen. Prüfe deine Verbindung und versuche es erneut.|تعذر تسجيل الدخول. تحقق من اتصالك وحاول مجددًا.|Accesso non riuscito. Controlla la connessione e riprova.|Falha ao iniciar sessão. Verifica a ligação e tenta novamente.|Giriş başarısız. Bağlantını kontrol et ve tekrar dene.
Connecting…|Conectando…|Connexion…|Verbinden…|جارٍ الاتصال…|Connessione…|A ligar…|Bağlanıyor…
Google sign-in is awaiting configuration.|Inicio de sesión de Google pendiente de configuración.|Connexion Google en attente de configuration.|Google-Anmeldung noch nicht eingerichtet.|تسجيل الدخول باستخدام Google بانتظار الإعداد.|Accesso Google in attesa di configurazione.|Início de sessão Google por configurar.|Google girişi yapılandırma bekliyor.
Try again|Reintentar|Réessayer|Erneut versuchen|حاول مجددًا|Riprova|Tentar novamente|Tekrar dene
Coming soon|Próximamente|Bientôt|Demnächst|قريبًا|In arrivo|Em breve|Yakında
Play as Guest|Jugar como invitado|Jouer en invité|Als Gast spielen|العب كضيف|Gioca come ospite|Jogar como convidado|Misafir olarak oyna
One career, unlimited seasons. Saved only in this browser. Sign in later to keep your progress.|Una carrera sin límite de temporadas. Solo se guarda en este navegador. Inicia sesión después para protegerla.|Une carrière, des saisons illimitées. Sauvegarde sur ce navigateur uniquement. Connecte-toi plus tard pour la protéger.|Eine Karriere, unbegrenzte Saisons. Nur in diesem Browser gespeichert. Melde dich später an, um sie zu sichern.|مسيرة واحدة ومواسم بلا حدود. تُحفظ في هذا المتصفح فقط. سجّل الدخول لاحقًا لحفظ تقدمك.|Una carriera, stagioni illimitate. Salvataggio solo in questo browser. Accedi più tardi per proteggere i progressi.|Uma carreira, épocas ilimitadas. Guardada apenas neste navegador. Inicia sessão mais tarde para proteger o progresso.|Tek kariyer, sınırsız sezon. Kayıt yalnızca bu tarayıcıda tutulur. İlerleyişini korumak için daha sonra giriş yap.
Career moved to your account. Cloud backup verified.|Carrera transferida. Copia en la nube verificada.|Carrière transférée. Sauvegarde cloud vérifiée.|Karriere übertragen. Cloud-Sicherung geprüft.|نُقلت المسيرة وتأكدنا من النسخة السحابية.|Carriera trasferita. Copia cloud verificata.|Carreira transferida. Cópia na nuvem verificada.|Kariyer hesabına taşındı. Bulut kaydı doğrulandı.
Career moved to your account on this device. Cloud slots are full. Choose a slot in Account & cloud saves.|Carrera transferida en este dispositivo. Nube llena. Elige un espacio en Cuenta y nube.|Carrière transférée sur cet appareil. Cloud plein. Choisis un emplacement dans Compte et sauvegardes cloud.|Karriere lokal übertragen. Cloud voll. Wähle einen Platz unter Konto & Cloud-Speicher.|نُقلت المسيرة محليًا. السحابة ممتلئة. اختر خانة في الحساب والحفظ السحابي.|Carriera trasferita sul dispositivo. Cloud pieno. Scegli uno spazio in Account e salvataggi cloud.|Carreira transferida neste dispositivo. Nuvem cheia. Escolhe um espaço em Conta e gravações na nuvem.|Kariyer bu cihazda hesabına taşındı. Bulut dolu. Hesap ve bulut kayıtlarından bir alan seç.
Career moved to your account on this device. Check your backup in Account & cloud saves before switching devices.|Carrera transferida localmente. Comprueba la copia en Cuenta y nube antes de cambiar de dispositivo.|Carrière transférée localement. Vérifie la sauvegarde cloud avant de changer d’appareil.|Karriere lokal übertragen. Prüfe die Cloud-Sicherung vor dem Gerätewechsel.|نُقلت المسيرة محليًا. تحقق من النسخة السحابية قبل تبديل الجهاز.|Carriera trasferita in locale. Verifica il backup prima di cambiare dispositivo.|Carreira transferida localmente. Verifica a cópia antes de mudar de dispositivo.|Kariyer bu cihazda hesabına taşındı. Cihaz değiştirmeden önce bulut kaydını kontrol et.
Transfer incomplete. Reload to check your careers and retry.|Transferencia incompleta. Recarga y vuelve a intentarlo.|Transfert incomplet. Recharge et réessaie.|Übertragung unvollständig. Neu laden und erneut versuchen.|النقل غير مكتمل. أعد تحميل الصفحة وحاول مجددًا.|Trasferimento incompleto. Ricarica e riprova.|Transferência incompleta. Atualiza a página e tenta novamente.|Aktarım tamamlanamadı. Kayıtlarını kontrol etmek için sayfayı yenile.
Replace your guest progress with this save?|¿Reemplazar tu progreso de invitado?|Remplacer ta progression d’invité ?|Gastspielstand ersetzen?|هل تستبدل تقدمك كضيف بهذا الحفظ؟|Sostituire i progressi ospite?|Substituir o progresso de convidado?|Misafir kaydın bu kayıtla değiştirilsin mi?
Starting this career will replace your only guest save. Continue?|Esta carrera reemplazará tu única partida de invitado. ¿Continuar?|Cette carrière remplacera ton unique sauvegarde d’invité. Continuer ?|Die neue Karriere ersetzt deinen einzigen Gastspielstand. Fortfahren?|ستستبدل هذه المسيرة حفظ الضيف الوحيد. هل تتابع؟|Questa carriera sostituirà l’unico salvataggio ospite. Continuare?|Esta carreira substituirá a única gravação de convidado. Continuar?|Bu kariyer tek misafir kaydının yerine geçecek. Devam edilsin mi?
Guest career found|Carrera de invitado encontrada|Carrière d’invité trouvée|Gastkarriere gefunden|عثرنا على مسيرة ضيف|Carriera ospite trovata|Carreira de convidado encontrada|Misafir kariyeri bulundu
Move it to this account and back it up in a free cloud slot. Existing careers stay intact.|Pásala a esta cuenta y a un espacio libre en la nube. Las demás carreras se conservan.|Transfère-la sur ce compte et dans un emplacement cloud libre. Les autres carrières sont conservées.|In dieses Konto übertragen und in einem freien Cloud-Platz sichern. Andere Karrieren bleiben erhalten.|انقلها إلى هذا الحساب وانسخها إلى خانة سحابية فارغة. ستبقى المسيرات الأخرى محفوظة.|Trasferiscila qui e in uno spazio cloud libero. Le altre carriere restano intatte.|Transfere para esta conta e guarda num espaço livre na nuvem. As outras carreiras ficam intactas.|Bu hesaba taşı ve boş bulut alanına yedekle. Diğer kariyerlerin korunur.
Move my career|Transferir mi carrera|Transférer ma carrière|Karriere übertragen|انقل مسيرتي|Trasferisci carriera|Transferir carreira|Kariyerimi taşı
Keep separate|Mantener separada|Garder séparée|Getrennt lassen|إبقاؤها منفصلة|Tieni separata|Manter separada|Ayrı tut
GUEST · THIS BROWSER ONLY|INVITADO · SOLO ESTE NAVEGADOR|INVITÉ · CE NAVIGATEUR UNIQUEMENT|GAST · NUR DIESER BROWSER|ضيف · هذا المتصفح فقط|OSPITE · SOLO QUESTO BROWSER|CONVIDADO · SÓ NESTE NAVEGADOR|MİSAFİR · YALNIZCA BU TARAYICI
Sign in with Google|Acceder con Google|Connexion avec Google|Mit Google anmelden|تسجيل الدخول عبر Google|Accedi con Google|Iniciar sessão com Google|Google ile giriş yap
Your career is saved in this browser. Sign in to back it up.|Carrera guardada en este navegador. Inicia sesión para hacer una copia.|Carrière enregistrée dans ce navigateur. Connecte-toi pour la sauvegarder en ligne.|In diesem Browser gespeichert. Melde dich für eine Sicherung an.|مسيرتك محفوظة في هذا المتصفح. سجّل الدخول لنسخها احتياطيًا.|Carriera salvata nel browser. Accedi per il backup.|Carreira guardada no navegador. Inicia sessão para criar uma cópia.|Kariyerin bu tarayıcıya kaydedildi. Yedeklemek için giriş yap.
Save my career|Guardar mi carrera|Sauvegarder ma carrière|Karriere sichern|احفظ مسيرتي|Salva carriera|Guardar carreira|Kariyerimi kaydet
Maybe later|Más tarde|Plus tard|Später|لاحقًا|Più tardi|Mais tarde|Daha sonra
Guest|Invitado|Invité|Gast|ضيف|Ospite|Convidado|Misafir
Saved in this browser only. Clearing site data removes this career. Sign in, then choose Move my career to add it to your account.|Solo en este navegador. Borrar los datos del sitio elimina la carrera. Inicia sesión y elige Transferir mi carrera.|Sur ce navigateur uniquement. Effacer les données du site supprime la carrière. Connecte-toi et choisis Transférer ma carrière.|Nur in diesem Browser. Das Löschen der Websitedaten entfernt die Karriere. Anmelden und Karriere übertragen wählen.|محفوظة في هذا المتصفح فقط. مسح بيانات الموقع يزيل المسيرة. سجّل الدخول واختر انقل مسيرتي.|Solo in questo browser. Cancellare i dati del sito elimina la carriera. Accedi e scegli Trasferisci carriera.|Só neste navegador. Limpar os dados do site elimina a carreira. Inicia sessão e escolhe Transferir carreira.|Yalnızca bu tarayıcıya kaydedildi. Site verilerini temizlersen kayıt silinir. Giriş yapıp Kariyerimi taşı seçeneğine bas.
Save failed. Export your career before leaving.|Error al guardar. Exporta la carrera antes de salir.|Échec de sauvegarde. Exporte ta carrière avant de quitter.|Speichern fehlgeschlagen. Karriere vor dem Verlassen exportieren.|فشل الحفظ. صدّر مسيرتك قبل المغادرة.|Salvataggio fallito. Esporta la carriera prima di uscire.|Falha ao guardar. Exporta a carreira antes de sair.|Kayıt başarısız. Ayrılmadan önce kariyerini dışa aktar.
Continue with Google|Continuar con Google|Continuer avec Google|Weiter mit Google|المتابعة باستخدام Google|Continua con Google|Continuar com Google|Google ile devam et
Restoring a checkpoint replaces your guest progress.|Restaurar un punto de control reemplaza tu progreso.|Restaurer un point de reprise remplace ta progression.|Ein Kontrollpunkt ersetzt deinen Gastspielstand.|استعادة نقطة حفظ تستبدل تقدم الضيف.|Ripristinare un punto di controllo sostituisce i progressi.|Restaurar um ponto de controlo substitui o progresso.|Kontrol noktasına dönmek mevcut ilerleyişin yerine geçer.
Previous cloud saves copied.|Copias anteriores transferidas.|Anciennes sauvegardes copiées.|Alte Cloud-Spielstände kopiert.|نُسخت المحفوظات السابقة.|Copiati i salvataggi precedenti.|Gravações anteriores copiadas.|Eski bulut kayıtları kopyalandı.
Cloud backup saved and verified.|Copia guardada y verificada.|Sauvegarde cloud vérifiée.|Cloud-Sicherung gespeichert und geprüft.|تم حفظ النسخة السحابية والتحقق منها.|Backup cloud salvato e verificato.|Cópia guardada e verificada.|Bulut kaydı oluşturuldu ve doğrulandı.
Backup verified. No local changes.|Copia verificada. Sin cambios locales.|Copie vérifiée. Aucune modification locale.|Sicherung geprüft. Keine lokalen Änderungen.|تم التحقق بلا تغييرات محلية.|Backup verificato. Nessuna modifica locale.|Cópia verificada. Sem alterações locais.|Kayıt doğrulandı. Yerel kariyer değişmedi.
Check your old key and make sure all cloud slots are empty.|Comprueba la clave anterior y vacía todos los espacios de la nube antes de importar.|Vérifie l’ancienne clé et que tous les emplacements cloud sont libres.|Prüfe den alten Schlüssel und ob alle Cloud-Plätze frei sind.|تحقق من مفتاحك السابق ومن أن جميع الخانات السحابية فارغة.|Controlla la vecchia chiave e che tutti gli spazi cloud siano liberi.|Confirma a chave antiga e se todos os espaços estão livres.|Eski anahtarını ve bulut alanlarının boş olduğunu kontrol et.
Upload accepted, but verification could not finish. Refresh and verify before switching devices.|Copia subida sin verificar. Actualiza y verifica antes de cambiar de dispositivo.|Envoi accepté. Actualise et vérifie avant de changer d’appareil.|Hochgeladen. Vor dem Gerätewechsel aktualisieren und prüfen.|تم الرفع. حدّث وتحقق قبل تبديل الجهاز.|Caricato. Aggiorna e verifica prima di cambiare dispositivo.|Envio aceite. Atualiza e verifica antes de mudar de dispositivo.|Yükleme kabul edildi ancak doğrulama tamamlanamadı. Cihaz değiştirmeden önce yenile ve doğrula.
Check your key or sign in again.|Comprueba tu clave o vuelve a iniciar sesión.|Vérifie ta clé ou reconnecte-toi.|Schlüssel prüfen oder erneut anmelden.|تحقق من المفتاح أو سجّل الدخول مجددًا.|Controlla la chiave o accedi di nuovo.|Confirma a chave ou volta a iniciar sessão.|Anahtarını kontrol et veya tekrar giriş yap.
Cloud data changed. Refresh before continuing.|La nube ha cambiado. Actualiza antes de continuar.|Données modifiées. Actualise avant de continuer.|Cloud-Daten geändert. Bitte aktualisieren.|تغيرت البيانات السحابية. حدّث قبل المتابعة.|Dati cloud cambiati. Aggiorna prima di continuare.|Dados alterados. Atualiza antes de continuar.|Bulut kaydı değişti. Devam etmeden önce yenile.
Save too large. Export it from Save centre.|Archivo demasiado grande. Expórtalo desde Partidas guardadas.|Fichier trop volumineux. Exporte-le depuis Sauvegardes.|Datei zu groß. Unter Spielstände exportieren.|الملف كبير جدًا. صدّره من مركز الحفظ.|File troppo grande. Esportalo da Salvataggi.|Ficheiro demasiado grande. Exporta em Gravações.|Kayıt çok büyük. Kayıt merkezinden dışa aktar.
Incompatible save. Try the previous copy.|Archivo incompatible. Prueba la copia anterior.|Fichier incompatible. Essaie la copie précédente.|Inkompatibler Spielstand. Vorherige Kopie versuchen.|الحفظ غير متوافق. جرّب النسخة السابقة.|File incompatibile. Prova la copia precedente.|Ficheiro incompatível. Tenta a cópia anterior.|Uyumsuz kayıt. Önceki sürümü dene.
Too many attempts. Try again in ten minutes.|Demasiados intentos. Espera diez minutos.|Trop de tentatives. Réessaie dans dix minutes.|Zu viele Versuche. Warte zehn Minuten.|محاولات كثيرة. أعد المحاولة بعد عشر دقائق.|Troppi tentativi. Riprova tra dieci minuti.|Demasiadas tentativas. Espera dez minutos.|Çok fazla deneme. On dakika sonra tekrar dene.
Cloud unavailable. Your local careers are unchanged.|Nube no disponible. Tus carreras locales siguen intactas.|Cloud indisponible. Carrières locales intactes.|Cloud nicht verfügbar. Lokale Karrieren unverändert.|السحابة غير متاحة. لم تتغير المسيرات المحلية.|Cloud non disponibile. Carriere locali intatte.|Nuvem indisponível. Carreiras locais intactas.|Buluta erişilemiyor. Yerel kayıtların değişmedi.
Play across devices|Juega en varios dispositivos|Joue sur plusieurs appareils|Geräteübergreifend spielen|العب على عدة أجهزة|Gioca su più dispositivi|Joga em vários dispositivos|Cihazlar arasında oyna
Local autosaves stay on this device. Upload a snapshot to continue elsewhere.|Los autoguardados son locales. Sube una copia para jugar en otro dispositivo.|Les sauvegardes automatiques sont locales. Envoie une copie pour jouer ailleurs.|Automatische Spielstände bleiben lokal. Lade eine Kopie für andere Geräte hoch.|الحفظ التلقائي محلي. ارفع نسخة للمتابعة على جهاز آخر.|I salvataggi automatici sono locali. Carica una copia per giocare altrove.|As gravações automáticas são locais. Envia uma cópia para jogar noutro dispositivo.|Otomatik kayıtlar bu cihazda kalır. Başka cihazda devam etmek için buluta kaydet.
Cloud transfers need a browser with gzip stream support. Use Save centre to export or import a file.|La nube requiere compatibilidad con gzip. Usa Partidas guardadas para transferir archivos.|Le cloud nécessite gzip. Utilise Sauvegardes pour transférer un fichier.|Cloud benötigt gzip. Dateien unter Spielstände übertragen.|تتطلب السحابة دعم gzip. انقل الملفات من مركز الحفظ.|Il cloud richiede gzip. Usa Salvataggi per trasferire file.|A nuvem requer gzip. Usa Gravações para transferir ficheiros.|Bulut aktarımı gzip desteği gerektirir. Kayıt merkezinden dosya aktarabilirsin.
On this device|En este dispositivo|Sur cet appareil|Auf diesem Gerät|على هذا الجهاز|Su questo dispositivo|Neste dispositivo|Bu cihazda
Sign out|Cerrar sesión|Déconnexion|Abmelden|تسجيل الخروج|Esci|Terminar sessão|Çıkış yap
Loading creates a separate local career. Local saves are kept separately for each account.|Cargar crea otra carrera local. Las cuentas guardan sus carreras por separado.|Le chargement crée une carrière distincte. Chaque compte a ses propres sauvegardes.|Laden erstellt eine separate lokale Karriere. Jedes Konto hat eigene Spielstände.|التحميل ينشئ مسيرة محلية منفصلة. لكل حساب محفوظاته.|Il caricamento crea una carriera distinta. Ogni account ha salvataggi separati.|Carregar cria uma carreira separada. Cada conta tem gravações próprias.|Yükleme ayrı bir yerel kariyer oluşturur. Yerel kayıtlar her hesap için ayrı saklanır.
CLOUD|NUBE|CLOUD|CLOUD|السحابة|CLOUD|NUVEM|BULUT
Empty slot|Espacio libre|Emplacement libre|Freier Platz|خانة فارغة|Spazio libero|Espaço livre|Boş alan
Verified|Verificado|Vérifié|Geprüft|مؤكد|Verificato|Verificado|Doğrulandı
Replace this backup with|Reemplazar esta copia por|Remplacer par|Sicherung ersetzen durch|استبدال النسخة بـ|Sostituisci con|Substituir por|Bu kaydın yerine geçecek kariyer
Confirm replacement|Confirmar reemplazo|Confirmer le remplacement|Ersetzen bestätigen|تأكيد الاستبدال|Conferma sostituzione|Confirmar substituição|Değişimi onayla
Load a copy|Cargar una copia|Charger une copie|Kopie laden|تحميل نسخة|Carica una copia|Carregar cópia|Kopya yükle
Replace|Reemplazar|Remplacer|Ersetzen|استبدال|Sostituisci|Substituir|Değiştir
Save here|Guardar aquí|Sauvegarder ici|Hier speichern|حفظ هنا|Salva qui|Guardar aqui|Buraya kaydet
Verify backup|Verificar copia|Vérifier|Sicherung prüfen|التحقق من النسخة|Verifica backup|Verificar cópia|Kaydı doğrula
Previous copy|Copia anterior|Copie précédente|Vorherige Kopie|النسخة السابقة|Copia precedente|Cópia anterior|Önceki kopya
Session ends|Fin de sesión|Fin de session|Sitzungsende|انتهاء الجلسة|Fine sessione|Fim da sessão|Oturum bitişi
Checking cloud copy…|Verificando copia…|Vérification de la copie…|Cloud-Kopie wird geprüft…|جارٍ فحص النسخة…|Verifica della copia…|A verificar cópia…|Bulut kaydı doğrulanıyor…
Previous copy verified. Load it separately?|Copia anterior verificada. ¿Cargarla por separado?|Copie précédente vérifiée. La charger séparément ?|Vorherige Kopie geprüft. Separat laden?|تم التحقق من النسخة السابقة. تحميلها بشكل منفصل؟|Copia precedente verificata. Caricarla separatamente?|Cópia anterior verificada. Carregar em separado?|Önceki kopya doğrulandı. Ayrı olarak yüklensin mi?
Stop auto backup|Desactivar copia automática|Arrêter la sauvegarde automatique|Automatische Sicherung stoppen|إيقاف النسخ التلقائي|Disattiva backup automatico|Parar cópia automática|Otomatik yedeklemeyi durdur
Auto backup this career for this session|Guardar esta carrera automáticamente durante esta sesión|Sauvegarder cette carrière automatiquement pour cette session|Karriere für diese Sitzung automatisch sichern|نسخ هذه المسيرة تلقائيًا خلال هذه الجلسة|Backup automatico della carriera per questa sessione|Guardar carreira automaticamente nesta sessão|Bu oturumda kariyeri otomatik yedekle
Sync paused. Check your backup.|Sincronización pausada. Revisa la copia.|Synchronisation en pause. Vérifiez la copie.|Synchronisierung pausiert. Sicherung prüfen.|توقفت المزامنة مؤقتًا. تحقق من نسختك.|Sincronizzazione in pausa. Controlla il backup.|Sincronização em pausa. Verifique a cópia.|Eşitleme durdu. Yedeğini kontrol et.
Backup queued|Copia pendiente|Sauvegarde en attente|Sicherung ausstehend|النسخ قيد الانتظار|Backup in attesa|Cópia em espera|Yedekleme bekliyor
Import older test account|Importar cuenta de prueba anterior|Importer un ancien compte test|Altes Testkonto importieren|استيراد حساب اختبار سابق|Importa vecchio account di prova|Importar conta de teste antiga|Eski test hesabını aktar
Previous private key|Clave privada anterior|Ancienne clé privée|Alter privater Schlüssel|المفتاح الخاص السابق|Chiave privata precedente|Chave privada antiga|Önceki özel anahtar
Copy old cloud saves|Copiar partidas antiguas|Copier les anciennes sauvegardes|Alte Cloud-Spielstände kopieren|نسخ المحفوظات القديمة|Copia vecchi salvataggi|Copiar gravações antigas|Eski kayıtları kopyala
Language|Idioma|Langue|Sprache|اللغة|Lingua|Idioma|Dil
Refresh|Actualizar|Actualiser|Aktualisieren|تحديث|Aggiorna|Atualizar|Yenile
Random|Aleatorio|Aléatoire|Zufällig|عشوائي|Casuale|Aleatório|Rastgele
England|Inglaterra|Angleterre|England|إنجلترا|Inghilterra|Inglaterra|İngiltere
Scotland|Escocia|Écosse|Schottland|اسكتلندا|Scozia|Escócia|İskoçya
Wales|Gales|Pays de Galles|Wales|ويلز|Galles|País de Gales|Galler
Northern Ireland|Irlanda del Norte|Irlande du Nord|Nordirland|أيرلندا الشمالية|Irlanda del Nord|Irlanda do Norte|Kuzey İrlanda
Choose a nationality and a starting age from 16 to 35.|Elige nacionalidad y edad de 16 a 35 años.|Choisis une nationalité et un âge de 16 à 35 ans.|Wähle Nationalität und Alter von 16 bis 35.|اختر الجنسية والعمر من 16 إلى 35 سنة.|Scegli nazionalità ed età da 16 a 35 anni.|Escolhe a nacionalidade e a idade entre 16 e 35 anos.|Uyruk ve 16 ile 35 arasında bir yaş seç.
Choose a starting league. Your nationality stays the same.|Elige una liga inicial. Tu nacionalidad no cambia.|Choisis un championnat de départ. Ta nationalité reste la même.|Wähle eine Startliga. Deine Nationalität bleibt gleich.|اختر دوري البداية. لن تتغير جنسيتك.|Scegli un campionato iniziale. La nazionalità resta invariata.|Escolhe a liga inicial. A nacionalidade não muda.|Başlangıç ligi seç. Uyruğun aynı kalır.
H|L|D|H|د|C|C|İ
A|V|E|A|خ|T|F|D
New|Nuevo|Nouveau|Neu|جديد|Nuovo|Novo|Yeni
Team news on matchday|Convocatoria el día del partido|Sélection le jour du match|Kader am Spieltag|التشكيلة يوم المباراة|Convocazioni il giorno della gara|Convocatória no dia do jogo|Maç günü kadro bilgisi
Round|Jornada|Journée|Spieltag|الجولة|Giornata|Jornada|Hafta
Balanced|Equilibrado|Équilibré|Ausgewogen|متوازن|Equilibrato|Equilibrado|Dengeli
Training available|Entrenamiento disponible|Entraînement disponible|Training verfügbar|التدريب متاح|Allenamento disponibile|Treino disponível|Antrenmana hazır
Session complete|Sesión completada|Séance terminée|Einheit beendet|اكتملت الحصة|Seduta conclusa|Sessão concluída|Antrenman tamamlandı
Recovery only|Solo recuperación|Récupération uniquement|Nur Erholung|التعافي فقط|Solo recupero|Só recuperação|Yalnızca toparlanma
Review after Next season|Revisar la próxima temporada|Bilan la saison prochaine|Nächste Saison prüfen|راجع في الموسم القادم|Rivedi la prossima stagione|Rever na próxima época|Yeni sezonda gözden geçir
To be decided|Por definir|À déterminer|Noch offen|لم يُحدد|Da definire|A definir|Henüz belli değil
Choose where to begin your football career.|Elige dónde empezar tu carrera.|Choisis où débuter ta carrière.|Wähle den Startort deiner Karriere.|اختر أين تبدأ مسيرتك.|Scegli dove iniziare la carriera.|Escolhe onde começar a carreira.|Kariyerine nerede başlayacağını seç.
Opportunities|Oportunidades|Possibilités|Chancen|الفرص|Opportunità|Oportunidades|Fırsatlar
Development from age 16|Evolución desde los 16|Progression depuis 16 ans|Entwicklung ab 16|التطور منذ سن 16|Crescita dai 16 anni|Evolução desde os 16 anos|16 yaşından itibaren gelişim
Highest level at|Mejor nivel a los|Meilleur niveau à|Höchststand mit|أعلى مستوى في سن|Livello massimo a|Melhor nível aos|Zirve yaşı
Compare wages, academy quality and playing chances. Form, trust, fatigue and competition affect selection.|Compara salarios, cantera y opciones de jugar. Influyen la forma, la confianza, el cansancio y la competencia.|Compare salaires, formation et temps de jeu. Forme, confiance, fatigue et concurrence influencent la sélection.|Vergleiche Gehalt, Akademie und Einsatzchancen. Form, Vertrauen, Müdigkeit und Konkurrenz beeinflussen die Aufstellung.|قارن الرواتب والأكاديميات وفرص اللعب. يؤثر المستوى والثقة والإرهاق والمنافسة في الاختيار.|Confronta stipendi, vivaio e possibilità di giocare. Forma, fiducia, stanchezza e concorrenza influenzano le scelte.|Compara salários, academia e hipóteses de jogar. Forma, confiança, cansaço e concorrência afetam a escolha.|Maaşları, altyapıyı ve oynama şansını karşılaştır. Form, güven, yorgunluk ve rekabet kadro seçimini etkiler.
Local academy|Academia local|Académie locale|Lokale Akademie|أكاديمية محلية|Accademia locale|Academia local|Yerel akademi
Big club|Gran club|Grand club|Topverein|نادٍ كبير|Grande club|Grande clube|Büyük kulüp
First division|Primera división|Première division|Erste Liga|الدرجة الأولى|Prima divisione|Primeira divisão|Birinci lig
Second division|Segunda división|Deuxième division|Zweite Liga|الدرجة الثانية|Seconda divisione|Segunda divisão|İkinci lig
Foreign club|Club extranjero|Club étranger|Auslandsverein|نادٍ أجنبي|Club estero|Clube estrangeiro|Yabancı kulüp
Step up|Salto de nivel|Niveau supérieur|Aufstieg|خطوة للأمام|Salto di livello|Subida de nível|Üst seviyeye çık
Step up abroad|Salto al extranjero|Progresser à l’étranger|Aufstieg im Ausland|التقدم في الخارج|Crescere all’estero|Evoluir no estrangeiro|Yurt dışında yüksel
Star of the team|Estrella del equipo|Star de l’équipe|Teamstar|نجم الفريق|Stella della squadra|Estrela da equipa|Takımın yıldızı
Safe choice|Opción segura|Choix sûr|Sichere Wahl|خيار آمن|Scelta sicura|Escolha segura|Güvenli seçim
Part-time contract|Contrato parcial|Contrat à temps partiel|Teilzeitvertrag|عقد جزئي|Contratto part-time|Contrato parcial|Yarı zamanlı sözleşme
One-week trial|Prueba de una semana|Essai d’une semaine|Probewoche|تجربة لأسبوع|Prova di una settimana|Uma semana à experiência|Bir haftalık deneme
Bench at a big club|Suplente en un gran club|Remplaçant dans un grand club|Bank beim Topverein|بديل في نادٍ كبير|Riserva in un grande club|Suplente num grande clube|Büyük kulüpte yedek
Join at|Incorporación a los|Arrivée à|Wechsel mit|الانضمام في سن|Ingresso a|Entrada aos|Katılma yaşı
Review trial|Ver prueba|Voir l’essai|Probetraining ansehen|عرض التجربة|Vedi prova|Ver teste|Denemeyi incele
Stay at a home club until 18.|Juega en tu país hasta los 18.|Reste au pays jusqu’à 18 ans.|Bis 18 im Heimatland spielen.|العب في بلدك حتى سن 18.|Resta in patria fino a 18 anni.|Fica no teu país até aos 18 anos.|18 yaşına kadar ülkende oyna.
Move abroad now.|Vete al extranjero ahora.|Pars à l’étranger maintenant.|Sofort ins Ausland wechseln.|انتقل للخارج الآن.|Vai subito all’estero.|Vai já para o estrangeiro.|Hemen yurt dışına çık.
Stay close to home.|Quédate cerca de casa.|Reste près de chez toi.|Bleib in der Nähe deiner Heimat.|ابق قريبًا من المنزل.|Resta vicino a casa.|Fica perto de casa.|Evine yakın kal.
Limited minutes. A loan may help.|Pocos minutos. Una cesión puede ayudar.|Peu de temps de jeu. Un prêt peut aider.|Wenig Spielzeit. Eine Leihe kann helfen.|دقائق قليلة. قد تفيدك الإعارة.|Pochi minuti. Un prestito può aiutare.|Poucos minutos. Um empréstimo pode ajudar.|Süren kısıtlı. Kiralık gitmek faydalı olabilir.
Compete for a place.|Lucha por un puesto.|Bats-toi pour une place.|Kämpfe um einen Platz.|نافس على مركز.|Lotta per un posto.|Luta por um lugar.|Forma için mücadele et.
Prioritise playing time.|Prioriza los minutos.|Privilégie le temps de jeu.|Spielzeit hat Vorrang.|أعط الأولوية للعب.|Dai priorità ai minuti.|Dá prioridade ao tempo de jogo.|Oynama süresine öncelik ver.
Build experience in Division 2.|Gana experiencia en segunda.|Gagne en expérience en deuxième division.|Erfahrung in Liga 2 sammeln.|اكتسب الخبرة في الدرجة الثانية.|Fai esperienza in seconda divisione.|Ganha experiência na segunda divisão.|İkinci ligde deneyim kazan.
Adapt to a new league.|Adáptate a otra liga.|Adapte-toi à un autre championnat.|Gewöhne dich an eine neue Liga.|تأقلم مع دوري جديد.|Adattati a un nuovo campionato.|Adapta-te a uma nova liga.|Yeni bir lige uyum sağla.
What a performance from {name}!|¡Qué actuación de {name}!|Quelle prestation de {name} !|Was für ein Spiel von {name}!|يا له من أداء من {name}!|Che prestazione di {name}!|Que exibição de {name}!|{name} harika oynadı!
That’s the standard we want from {name}.|Eso esperamos de {name}.|C’est ce qu’on attend de {name}.|Das erwarten wir von {name}.|هذا ما ننتظره من {name}.|È quello che vogliamo da {name}.|É o que esperamos de {name}.|{name} için beklediğimiz seviye bu.
We need more from {name} next time.|Esperamos más de {name} la próxima vez.|On attend mieux de {name} la prochaine fois.|Nächstes Mal erwarten wir mehr von {name}.|نريد المزيد من {name} في المرة القادمة.|Ci aspettiamo di più da {name}.|Esperamos mais de {name} no próximo jogo.|Gelecek maçta {name} daha iyi oynamalı.
Hope we see {name} back on the pitch soon.|Esperamos ver pronto a {name} en el campo.|Vivement le retour de {name} sur le terrain.|Hoffentlich spielt {name} bald wieder.|نتمنى عودة {name} قريبًا.|Speriamo di rivedere presto {name} in campo.|Esperamos ver {name} de volta em breve.|Umarım {name} yakında sahalara döner.
That dismissal hurt us. We need more discipline.|La expulsión nos perjudicó. Falta disciplina.|Cette expulsion nous a fait mal. Il faut plus de discipline.|Der Platzverweis hat uns geschadet. Mehr Disziplin!|أضر بنا الطرد. نحتاج إلى انضباط أكبر.|L’espulsione ci ha penalizzati. Serve disciplina.|A expulsão prejudicou-nos. Precisamos de mais disciplina.|Kırmızı kart bize zarar verdi. Daha disiplinli olmalıyız.
Table|Clasificación|Classement|Tabelle|الترتيب|Classifica|Classificação|Puan durumu
Upcoming|Próximos|À venir|Demnächst|القادمة|In programma|Próximos|Yaklaşan
Rounds|Jornadas|Journées|Spieltage|الجولات|Giornate|Jornadas|Haftalar
Domestic cup|Copa nacional|Coupe nationale|Landespokal|الكأس المحلية|Coppa nazionale|Taça nacional|Ulusal kupa
Season history|Historial de temporadas|Historique des saisons|Saisonverlauf|سجل المواسم|Storico stagioni|Histórico de épocas|Sezon geçmişi
Academies|Academias|Académies|Akademien|الأكاديميات|Accademie|Academias|Akademiler
Country|País|Pays|Land|البلد|Paese|País|Ülke
Confirmed|Confirmado|Confirmé|Bestätigt|مؤكد|Confermato|Confirmado|Onaylandı
Final match|Último partido|Dernier match|Letztes Spiel|المباراة الأخيرة|Ultima partita|Último jogo|Son maç
Quarter-final|Cuartos de final|Quart de finale|Viertelfinale|ربع النهائي|Quarti di finale|Quartos de final|Çeyrek final
Semi-final|Semifinal|Demi-finale|Halbfinale|نصف النهائي|Semifinale|Meia-final|Yarı final
Final|Final|Finale|Finale|النهائي|Finale|Final|Final
High expectations after a big move.|Grandes expectativas tras el fichaje.|De grandes attentes après ce transfert.|Hohe Erwartungen nach dem Wechsel.|توقعات كبيرة بعد الانتقال.|Grandi aspettative dopo il trasferimento.|Grandes expectativas após a transferência.|Büyük transfer sonrası beklentiler yüksek.
Prove yourself overseas.|Demuestra tu valía fuera.|Fais tes preuves à l’étranger.|Bewähre dich im Ausland.|أثبت نفسك في الخارج.|Dimostra il tuo valore all’estero.|Mostra o teu valor no estrangeiro.|Yurt dışında kendini kanıtla.
The squad is built around you.|El equipo gira en torno a ti.|L’équipe se construit autour de toi.|Das Team wird um dich aufgebaut.|الفريق مبني حولك.|La squadra è costruita intorno a te.|A equipa é construída à tua volta.|Takım senin etrafında kuruluyor.
A familiar level of competition.|Un nivel conocido.|Un niveau familier.|Vertrautes Spielniveau.|مستوى تنافسي مألوف.|Un livello familiare.|Um nível competitivo familiar.|Alışık olduğun rekabet seviyesi.
Keep your day job.|Conserva tu empleo.|Garde ton emploi.|Behalte deinen Hauptberuf.|احتفظ بوظيفتك.|Mantieni il tuo lavoro.|Mantém o teu emprego.|Gündüz işine devam et.
Build match experience.|Gana experiencia.|Gagne de l’expérience.|Sammle Spielpraxis.|اكتسب خبرة المباريات.|Fai esperienza.|Ganha experiência.|Maç tecrübesi kazan.
Compete for a starting spot.|Lucha por la titularidad.|Bats-toi pour être titulaire.|Kämpfe um einen Stammplatz.|نافس على مركز أساسي.|Lotta per un posto da titolare.|Luta pela titularidade.|İlk 11 için mücadele et.
Earn a 7.0 match rating to win the contract.|Consigue un 7,0 para firmar.|Obtiens 7,0 pour décrocher le contrat.|Erreiche Note 7,0 für den Vertrag.|احصل على تقييم 7.0 لنيل العقد.|Ottieni 7,0 per il contratto.|Consegue 7,0 para garantir o contrato.|Sözleşme için maç puanın en az 7,0 olmalı.
Strong support from the fans.|Gran apoyo de la afición.|Les supporters te soutiennent.|Starker Rückhalt bei den Fans.|دعم جماهيري قوي.|Grande sostegno dei tifosi.|Forte apoio dos adeptos.|Güçlü taraftar desteği.
Chase a trophy with fewer minutes.|Busca un título con menos minutos.|Vise un titre avec moins de temps de jeu.|Titelchance bei weniger Spielzeit.|نافس على لقب بدقائق أقل.|Punta al titolo con meno minuti.|Luta por um título com menos minutos.|Daha az süreyle kupa peşinde koş.
Higher wages, less exposure.|Más sueldo, menos visibilidad.|Meilleur salaire, moins de visibilité.|Mehr Gehalt, weniger Aufmerksamkeit.|أجر أعلى وظهور أقل.|Stipendio più alto, meno visibilità.|Salário maior, menos visibilidade.|Daha yüksek maaş, daha az görünürlük.
Begin your coaching journey.|Empieza a entrenar.|Deviens entraîneur.|Starte als Trainer.|ابدأ مسيرتك التدريبية.|Inizia ad allenare.|Começa a treinar uma equipa.|Antrenörlüğe adım at.
Choose your home academy|Elige tu academia local|Choisis ton académie locale|Wähle deine Heimatakademie|اختر أكاديميتك المحلية|Scegli la tua accademia locale|Escolhe a tua academia local|Yerel akademini seç
Take the shot|Disparar|Tirer|Schießen|سدد|Tira|Rematar|Şut çek
Find a teammate|Pasar a un compañero|Faire la passe|Abspielen|مرر لزميل|Passa al compagno|Passar a um colega|Pas ver
Trial match|Partido de prueba|Match d’essai|Probespiel|مباراة تجريبية|Partita di prova|Jogo à experiência|Deneme maçı
Choose how to finish the attack.|Elige cómo acabar la jugada.|Choisis comment finir l’action.|Wie schließt du den Angriff ab?|اختر كيف تنهي الهجمة.|Scegli come concludere l’azione.|Escolhe como terminar o ataque.|Hücumu nasıl bitireceğini seç.
Trial passed. Your contract is ready.|Prueba superada. Contrato listo.|Essai réussi. Ton contrat est prêt.|Bestanden. Dein Vertrag ist bereit.|نجحت في التجربة. عقدك جاهز.|Prova superata. Contratto pronto.|Teste superado. Contrato pronto.|Denemeyi geçtin. Sözleşmen hazır.
The club declined. Return to your other offers.|El club te rechazó. Vuelve a las ofertas.|Le club a refusé. Retourne aux offres.|Absage. Zurück zu den Angeboten.|رفض النادي. عد إلى العروض.|Il club ha rifiutato. Torna alle offerte.|O clube recusou. Volta às propostas.|Kulüp reddetti. Diğer tekliflere dön.
Checkpoint|Punto de control|Point de reprise|Kontrollpunkt|نقطة استعادة|Punto di controllo|Ponto de controlo|Kontrol noktası
Previous autosave|Autoguardado anterior|Sauvegarde auto précédente|Letzter Autospeicherstand|الحفظ التلقائي السابق|Salvataggio automatico precedente|Gravação automática anterior|Önceki otomatik kayıt
Checkpoint saved.|Punto de control guardado.|Point de reprise créé.|Kontrollpunkt gespeichert.|حُفظت نقطة الاستعادة.|Punto di controllo salvato.|Ponto de controlo guardado.|Kontrol noktası kaydedildi.
Loaded as a separate career.|Cargada como carrera independiente.|Chargée séparément.|Als separate Karriere geladen.|تم التحميل كمسيرة منفصلة.|Caricata come carriera separata.|Carregada como carreira separada.|Ayrı bir kariyer olarak yüklendi.
Guest save loaded.|Partida de invitado cargada.|Sauvegarde invité chargée.|Gastspielstand geladen.|تم تحميل حفظ الضيف.|Salvataggio ospite caricato.|Gravação de convidado carregada.|Misafir kaydı yüklendi.
Session only|Solo esta sesión|Cette session seulement|Nur diese Sitzung|هذه الجلسة فقط|Solo questa sessione|Só nesta sessão|Yalnızca bu oturum
Autosaved on this device|Guardado en este dispositivo|Sauvegarde auto sur cet appareil|Auf diesem Gerät gespeichert|محفوظ تلقائيًا على الجهاز|Salvato su questo dispositivo|Guardado neste dispositivo|Bu cihaza otomatik kaydedildi
Seed|Semilla|Graine|Startwert|الرمز|Seme|Código|Başlangıç kodu
Engine|Motor|Moteur|Engine|المحرك|Motore|Motor|Motor
Slot|Espacio|Emplacement|Platz|الخانة|Spazio|Espaço|Kayıt alanı`;
for (const line of text.split("\n")) {
  const [key,es,fr,de,ar,it,pt,tr] = line.split("|");
  if (!key || !es || !fr || !de || !ar || !it || !pt || !tr || messages[key]) throw Error("Invalid translation row");
  messages[key] = [es,fr,de,ar,it,pt];
  turkish[key] = tr;
}
