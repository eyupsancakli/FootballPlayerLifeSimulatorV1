const rows=`question will be decided without you.|pregunta se resolverá sin ti.|question sera tranchée sans toi.|Frage wird ohne dich entschieden.|سؤال سيُحسم دونك.|decisione verrà presa senza di te.|questão será decidida sem ti.|soru senin yerine yanıtlanacak.
Trust|Confianza|Confiance|Vertrauen|الثقة|Fiducia|Confiança|Güven
left|restantes|restants|übrig|متبقية|rimanenti|restantes|kaldı
Pre-season starts|Inicio de pretemporada|Reprise|Vorbereitungsbeginn|بداية التحضير|Inizio preparazione|Início da pré-época|Sezon hazırlıkları başlıyor
See offer|Ver oferta|Voir l’offre|Angebot ansehen|عرض العرض|Vedi offerta|Ver oferta|Teklifi gör
Change appearance|Cambiar aspecto|Modifier l’apparence|Aussehen ändern|تغيير المظهر|Cambia aspetto|Mudar aparência|Görünümü değiştir
Letters, spaces, hyphens and apostrophes only.|Solo letras, espacios, guiones y apóstrofos.|Lettres, espaces, traits d’union et apostrophes uniquement.|Nur Buchstaben, Leerzeichen, Bindestriche und Apostrophe.|حروف ومسافات وشرطات وفواصل عليا فقط.|Solo lettere, spazi, trattini e apostrofi.|Apenas letras, espaços, hífens e apóstrofos.|Yalnızca harf, boşluk, kısa çizgi ve kesme işareti kullan.
Leave? Your player will be lost.|¿Salir? Perderás al jugador.|Quitter ? Ton joueur sera perdu.|Verlassen? Dein Spieler geht verloren.|مغادرة؟ ستفقد لاعبك.|Uscire? Perderai il giocatore.|Sair? Perderás o jogador.|Çıkarsan oyuncun silinecek. Çıkmak istiyor musun?
This career is open in another tab.|Esta carrera está abierta en otra pestaña.|Cette carrière est ouverte dans un autre onglet.|Diese Karriere ist in einem anderen Tab geöffnet.|هذه المسيرة مفتوحة في علامة تبويب أخرى.|Carriera aperta in un’altra scheda.|Esta carreira está aberta noutro separador.|Bu kariyer başka bir sekmede açık.
Load the newest|Cargar la última versión|Charger la dernière version|Neuesten Stand laden|تحميل أحدث نسخة|Carica l’ultima versione|Carregar a versão mais recente|En son kaydı yükle
Since your last match|Desde tu último partido|Depuis ton dernier match|Seit deinem letzten Spiel|منذ آخر مباراة|Dall’ultima partita|Desde o último jogo|Son maçından bu yana
Skip to the result|Ir al resultado|Aller au résultat|Zum Ergebnis|تخطَّ إلى النتيجة|Vai al risultato|Ir para o resultado|Sonuca geç
Your pass|Tu pase|Ta passe|Dein Pass|تمريرتك|Il tuo passaggio|O teu passe|Pasın
Go to summer|Ir al verano|Passer à l’été|Zur Sommerpause|الانتقال للصيف|Vai all’estate|Avançar para o verão|Yaz dönemine geç
See season results|Ver resultados de temporada|Voir le bilan de la saison|Saisonbilanz ansehen|عرض نتائج الموسم|Risultati stagionali|Ver resultados da época|Sezon sonuçlarını gör
Other continents|Otros continentes|Autres continents|Andere Kontinente|قارات أخرى|Altri continenti|Outros continentes|Diğer kıtalar
Open Medical|Ver parte médico|Voir le bilan médical|Medizinbereich öffnen|فتح التقرير الطبي|Apri referto|Ver relatório médico|Sağlık raporunu aç
questions will be decided without you.|preguntas se resolverán sin ti.|questions seront tranchées sans toi.|Fragen werden ohne dich entschieden.|أسئلة سيتم حسمها من دونك.|decisioni verranno prese senza di te.|questões serão decididas sem ti.|soru senin yerine yanıtlanacak.
Answer now|Responder ahora|Répondre maintenant|Jetzt antworten|أجب الآن|Rispondi ora|Responder agora|Şimdi yanıtla
Complete a season with appearances to qualify.|Completa una temporada jugando partidos.|Termine une saison en disputant des matchs.|Schließe eine Saison mit Einsätzen ab.|أكمل موسماً شاركت فيه.|Completa una stagione con presenze.|Termina uma época com jogos disputados.|Maça çıktığın bir sezonu tamamla.
won|ganó|a gagné|gewann|فاز|ha vinto|venceu|kazandı
on penalties|en penaltis|aux tirs au but|im Elfmeterschießen|بركلات الترجيح|ai rigori|nos penáltis|penaltılarda
No offers yet|Aún sin ofertas|Aucune offre|Noch keine Angebote|لا عروض بعد|Ancora nessuna offerta|Sem propostas|Henüz teklif yok
Search for clubs|Buscar clubes|Chercher des clubs|Vereine suchen|البحث عن أندية|Cerca club|Procurar clubes|Kulüp ara
Opened|Inaugurado|Ouverture|Eröffnet|الافتتاح|Inaugurato|Inaugurado|Açılış`.split("\n").map(row=>row.split("|"))
export const corrections75=new Map(rows.map(row=>[row[0]!,row]))

const revision48=`Loading…|Yükleniyor…|Wird geladen…|جارٍ التحميل…
Start|Başla|Start|ابدأ
Cup winners|Kupa şampiyonu|Pokalsieger|أبطال الكأس
Privacy|Gizlilik|Datenschutz|الخصوصية
National cup|Ulusal kupa|Landespokal|الكأس المحلية
Seasons|Sezonlar|Spielzeiten|المواسم
Exit setup|Kurulumdan çık|Einrichtung verlassen|مغادرة الإعداد
New career|Yeni kariyer|Neue Karriere|مسيرة جديدة
Play-off|Play-off|Play-off|الملحق
Final|Final|Finale|النهائي
League champions|Lig şampiyonu|Ligameister|أبطال الدوري
Promoted|Üst lige çıktı|Aufgestiegen|صعد إلى الدرجة الأعلى
Relegated|Küme düştü|Abgestiegen|هبط إلى الدرجة الأدنى
Average|Ortalama|Durchschnitt|المتوسط
Days|Gün|Tage|أيام
Form|Form|Form|المستوى
Market value|Piyasa değeri|Marktwert|القيمة السوقية
Trophies|Kupalar|Titel|البطولات
Last match|Son maç|Letztes Spiel|المباراة الأخيرة
Training|Antrenman|Training|التدريب
Details|Ayrıntılar|Details|التفاصيل
(optional)|(isteğe bağlı)|(optional)|(اختياري)
Position|Mevki|Position|المركز
Comeback|Geri dönüş|Comeback|العودة
Transfers|Transferler|Transfers|الانتقالات
Fans|Taraftarlar|Fans|الجماهير
Pause|Duraklat|Pause|إيقاف مؤقت
Calf strain|Baldır zorlanması|Wadenzerrung|شد في عضلة الساق
Thigh bruise|Uyluk ezilmesi|Oberschenkelprellung|كدمة في الفخذ
Ankle sprain|Ayak bileği burkulması|Knöchelverstauchung|التواء الكاحل
Hamstring tear|Arka adale yırtığı|Muskelfaserriss im hinteren Oberschenkel|تمزق العضلة الخلفية للفخذ
Knee ligament injury|Diz bağı sakatlığı|Kniebandverletzung|إصابة في أربطة الركبة
Burnout|Tükenmişlik|Burnout|الإرهاق الشديد
Offline|Çevrimdışı|Offline|غير متصل`
const local48=new Map(revision48.split("\n").map(line=>{const parts=line.split("|");return [parts[0]!,parts] as const}))
export const reviewed48=(key:string,lang:string)=>local48.get(key)?.[["","tr","de","ar"].indexOf(lang)]
