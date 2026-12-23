import { currentLanguage, tx } from "./language.ts";
const rows =
  `Weekly plan|Plan semanal|Programme hebdo|Wochenplan|الخطة الأسبوعية|Piano settimanale|Plano semanal|Haftalık plan
My sessions|Mis sesiones|Mes séances|Meine Einheiten|حصصي|Le mie sessioni|Minhas sessões|Antrenmanlarım
Manager|Entrenador|Entraîneur|Trainer|المدرب|Allenatore|Treinador|Teknik direktör
Intensity|Intensidad|Intensité|Intensität|الشدة|Intensità|Intensidade|Yoğunluk
Light|Ligera|Légère|Leicht|خفيفة|Leggera|Leve|Hafif
Normal|Normal|Normale|Normal|عادية|Normale|Normal|Normal
Hard|Alta|Forte|Hart|عالية|Alta|Elevada|Ağır
Extreme|Extrema|Extrême|Extrem|قصوى|Estrema|Extrema|Aşırı
Body & mind|Cuerpo y mente|Corps et mental|Körper und Geist|الجسم والعقل|Corpo e mente|Corpo e mente|Beden ve zihin
Projects|Proyectos|Projets|Projekte|المشاريع|Progetti|Projetos|Projeler
New position|Nueva posición|Nouveau poste|Neue Position|مركز جديد|Nuovo ruolo|Nova posição|Yeni mevki
Start project|Iniciar proyecto|Lancer le projet|Projekt starten|ابدأ المشروع|Avvia progetto|Iniciar projeto|Projeye başla
Change position|Cambiar posición|Changer de poste|Position wechseln|تغيير المركز|Cambia ruolo|Mudar posição|Mevki değiştir
Fatigue|Fatiga|Fatigue|Ermüdung|الإرهاق|Fatica|Fadiga|Yorgunluk
muscle|Músculo|Muscles|Muskelkraft|العضلات|Muscoli|Músculo|Kas
mobility|Movilidad|Mobilité|Mobilität|المرونة|Mobilità|Mobilidade|Hareketlilik
engine|Resistencia|Endurance|Ausdauer|التحمل|Resistenza|Resistência|Dayanıklılık
professional|Profesionalidad|Professionnalisme|Professionalität|الاحتراف|Professionalità|Profissionalismo|Profesyonellik
confidence|Confianza|Confiance|Selbstvertrauen|الثقة|Fiducia|Confiança|Özgüven
pressure|Bajo presión|Sous pression|Druckresistenz|تحمل الضغط|Sotto pressione|Sob pressão|Baskı yönetimi
leadership|Liderazgo|Leadership|Führung|القيادة|Leadership|Liderança|Liderlik
resilience|Resiliencia|Résilience|Belastbarkeit|الصمود|Resilienza|Resiliência|Direnç
discipline|Disciplina|Discipline|Disziplin|الانضباط|Disciplina|Disciplina|Disiplin
Medical outlook|Pronóstico médico|Bilan médical|Gesundheitsbericht|التقييم الطبي|Prognosi medica|Prognóstico médico|Sağlık raporu
Hamstring|Isquiotibiales|Ischios|Oberschenkel hinten|العضلة الخلفية|Flessori|Posterior da coxa|Arka adale
Thigh|Muslo|Cuisse|Oberschenkel|الفخذ|Coscia|Coxa|Uyluk
Groin|Ingle|Aine|Leiste|الأربية|Inguine|Virilha|Kasık
Knee|Rodilla|Genou|Knie|الركبة|Ginocchio|Joelho|Diz
Ankle|Tobillo|Cheville|Knöchel|الكاحل|Caviglia|Tornozelo|Ayak bileği
Calf and Achilles|Gemelo y Aquiles|Mollet et tendon|Wade und Achillessehne|السمانة ووتر أخيل|Polpaccio e Achille|Gémeos e Aquiles|Baldır ve Aşil
Back|Espalda|Dos|Rücken|الظهر|Schiena|Costas|Sırt
Healthy|Saludable|Sain|Gesund|سليم|Sano|Saudável|Sağlıklı
Monitor|Vigilar|À surveiller|Beobachten|للمراقبة|Monitorare|Vigiar|Takip et
High concern|Riesgo alto|Risque élevé|Hohes Risiko|خطر مرتفع|Rischio alto|Risco elevado|Yüksek risk
Rush back|Volver antes|Reprise rapide|Schnell zurück|عودة سريعة|Rientro rapido|Regresso rápido|Erken dönüş
Normal plan|Plan normal|Plan normal|Normaler Plan|خطة عادية|Piano normale|Plano normal|Normal plan
Full rehab|Rehabilitación completa|Rééducation complète|Volle Reha|تأهيل كامل|Recupero completo|Reabilitação completa|Tam rehabilitasyon
Continental football|Fútbol continental|Football continental|Kontinentalfußball|كرة القدم القارية|Calcio continentale|Futebol continental|Kıta kupaları
League rankings|Clasificación de ligas|Classement des ligues|Ligarangliste|تصنيف الدوريات|Classifica campionati|Ranking das ligas|Lig sıralaması
Qualification|Clasificación|Qualification|Qualifikation|التأهل|Qualificazione|Qualificação|Eleme
Second nationality|Segunda nacionalidad|Seconde nationalité|Zweite Nationalität|الجنسية الثانية|Seconda nazionalità|Segunda nacionalidade|İkinci vatandaşlık
Represent|Representar|Représenter|Vertreten|تمثيل|Rappresenta|Representar|Milli takımı seç
Competitive caps|Partidos oficiales|Sélections officielles|Pflichtspiele|المباريات الرسمية|Presenze ufficiali|Jogos oficiais|Resmî maçlar
Finals|Fases finales|Phases finales|Endrunden|النهائيات|Fasi finali|Fases finais|Finaller
Choose once|Elige una vez|Choix unique|Einmalige Wahl|اختر مرة واحدة|Scelta unica|Escolha única|Tek seçim
Custom|Personalizado|Personnalisé|Individuell|مخصص|Personalizzato|Personalizado|Özel
Balanced|Equilibrado|Équilibré|Ausgewogen|متوازن|Bilanciato|Equilibrado|Dengeli
Technique first|Técnica|Technique|Technik|المهارة|Tecnica|Técnica|Teknik
Speed|Velocidad|Vitesse|Tempo|السرعة|Velocità|Velocidade|Hız
Power|Potencia|Puissance|Kraft|القوة|Potenza|Potência|Güç
Engine|Fondo|Endurance|Kondition|اللياقة|Resistenza|Resistência|Kondisyon
Football brain|Inteligencia táctica|Intelligence de jeu|Spielintelligenz|الذكاء الكروي|Intelligenza di gioco|Leitura de jogo|Oyun zekâsı
Leader|Líder|Leader|Anführer|القائد|Leader|Líder|Lider
Protect the body|Cuidar el cuerpo|Prévention|Schonung|حماية الجسم|Prevenzione|Proteção física|Vücudu koru
No limits|Sin límites|Sans limites|Ohne Grenzen|بلا حدود|Senza limiti|Sem limites|Sınır yok
Ball control and dribbling|Control y regate|Contrôle et dribble|Ballkontrolle und Dribbling|التحكم والمراوغة|Controllo e dribbling|Controlo e drible|Top kontrolü ve çalım
Finishing|Definición|Finition|Abschluss|الإنهاء|Finalizzazione|Finalização|Bitiricilik
Passing and vision|Pase y visión|Passes et vision|Passspiel und Übersicht|التمرير والرؤية|Passaggi e visione|Passe e visão|Pas ve görüş
Crossing and set pieces|Centros y balón parado|Centres et coups de pied arrêtés|Flanken und Standards|العرضيات والكرات الثابتة|Cross e calci piazzati|Cruzamentos e bolas paradas|Orta ve duran top
Tackling school|Entradas|Tacles|Zweikämpfe|الافتكاك|Contrasti|Desarmes|Top kapma
Heading and jumping|Cabeceo y salto|Tête et détente|Kopfball und Sprung|الرأسيات والقفز|Testa ed elevazione|Cabeceamento e salto|Kafa vuruşu ve sıçrama
Skill moves|Filigranas|Gestes techniques|Tricks|المهارات|Finte|Fintas|Teknik hareketler
Goalkeeper school|Portería|Gardiens|Torwarttraining|حراسة المرمى|Portieri|Guarda-redes|Kaleci antrenmanı
Small-sided games|Partidos reducidos|Jeux réduits|Kleinfeldspiele|ألعاب مصغرة|Partitelle|Jogos reduzidos|Dar alan oyunu
Sprint training|Esprints|Sprints|Sprints|العدو السريع|Scatti|Sprints|Sprint
Heavy gym|Pesas|Musculation|Krafttraining|الأوزان|Pesi|Musculação|Ağırlık
Jump training|Saltos|Sauts|Sprünge|القفز|Salti|Saltos|Sıçrama
Interval running|Intervalos|Fractionné|Intervalllauf|الجري المتقطع|Ripetute|Intervalos|Aralıklı koşu
Swimming and bike|Natación y bici|Natation et vélo|Schwimmen und Rad|السباحة والدراجة|Nuoto e bici|Natação e bicicleta|Yüzme ve bisiklet
Injury prevention|Prevención|Prévention|Verletzungsprävention|الوقاية من الإصابة|Prevenzione infortuni|Prevenção|Sakatlık önleme
Mobility and yoga|Movilidad y yoga|Mobilité et yoga|Mobilität und Yoga|المرونة واليوغا|Mobilità e yoga|Mobilidade e ioga|Esneklik ve yoga
Recovery day|Recuperación|Récupération|Erholung|الاستشفاء|Recupero|Recuperação|Dinlenme
Position play|Juego posicional|Jeu de position|Positionsspiel|اللعب الموضعي|Gioco di posizione|Jogo posicional|Pozisyon oyunu
Video room|Vídeo|Vidéo|Videoanalyse|تحليل الفيديو|Video|Vídeo|Video analizi
Mind coach|Entrenador mental|Préparateur mental|Mentaltrainer|المدرب الذهني|Mental coach|Treinador mental|Zihin koçu
Pressure games|Juegos bajo presión|Jeu sous pression|Druckspiele|اللعب تحت الضغط|Giochi sotto pressione|Jogos sob pressão|Baskı altında oyun
Leadership group|Liderazgo|Groupe de leaders|Führungsgruppe|مجموعة القيادة|Gruppo leader|Grupo de líderes|Liderlik grubu
New position school|Nueva posición|Nouveau poste|Positionsschule|تعلم المركز|Nuovo ruolo|Nova posição|Yeni mevki çalışması
Weak foot|Pie débil|Pied faible|Schwacher Fuß|القدم الضعيفة|Piede debole|Pé fraco|Zayıf ayak
Free-kick specialist|Especialista en faltas|Coups francs|Freistoßspezialist|الركلات الحرة|Punizioni|Livres|Frikik uzmanı
Penalty taker|Lanzador de penaltis|Tireur de penalty|Elfmeterschütze|ركلات الجزاء|Rigorista|Penáltis|Penaltıcı
New running style|Nueva carrera|Nouvelle foulée|Neuer Laufstil|أسلوب جري جديد|Nuova corsa|Nova passada|Yeni koşu stili
Five kilos of muscle|Cinco kilos de músculo|Cinq kilos de muscle|Fünf Kilo Muskeln|خمسة كيلو عضلات|Cinque chili di muscoli|Cinco quilos de músculo|Beş kilo kas
Lighter and faster|Más ligero y rápido|Plus léger et rapide|Leichter und schneller|أخف وأسرع|Più leggero e veloce|Mais leve e rápido|Daha hafif ve hızlı
Marathon lungs|Fondo de maratón|Souffle de marathonien|Marathon-Ausdauer|تحمل الماراثون|Fiato da maratona|Fôlego de maratona|Maraton nefesi
Steel body|Cuerpo de acero|Corps d’acier|Stahlkörper|جسم فولاذي|Corpo d’acciaio|Corpo de aço|Çelik vücut
Captain school|Capitanía|Capitanat|Kapitänsschule|مدرسة القائد|Scuola capitani|Capitania|Kaptanlık
Learn to lose|Aprende a perder|Apprendre à perdre|Verlieren lernen|تعلّم الخسارة|Imparare a perdere|Aprender a perder|Kaybetmeyi öğren
Study with a chess master|Ajedrez|Échecs|Schach|الشطرنج|Scacchi|Xadrez|Satranç
Street football summer|Fútbol callejero|Foot de rue|Straßenfußball|كرة الشوارع|Calcio di strada|Futebol de rua|Sokak futbolu
Train with a legend|Entrena con una leyenda|Avec une légende|Mit einer Legende|تدرّب مع أسطورة|Con una leggenda|Treinar com uma lenda|Efsaneyle çalış
Reinvent yourself|Reinvéntate|Se réinventer|Neu erfinden|جدّد نفسك|Reinventati|Reinventar-se|Kendini yenile
Everything clicks|Todo encaja|Tout fonctionne|Alles passt|كل شيء ينجح|Tutto funziona|Tudo resulta|Her şey yolunda
Good week|Buena semana|Bonne semaine|Gute Woche|أسبوع جيد|Buona settimana|Boa semana|İyi hafta
Normal week|Semana normal|Semaine normale|Normale Woche|أسبوع عادي|Settimana normale|Semana normal|Normal hafta
Flat week|Semana floja|Semaine terne|Schwache Woche|أسبوع باهت|Settimana fiacca|Semana fraca|Durgun hafta
Bad week|Mala semana|Mauvaise semaine|Schlechte Woche|أسبوع سيئ|Brutta settimana|Má semana|Kötü hafta
Rehab|Rehabilitación|Rééducation|Reha|تأهيل|Riabilitazione|Reabilitação|Rehabilitasyon
Repeats weekly. Over 100 match minutes, only two personal sessions count. A project takes the last slot.|Se repite cada semana. Tras 100 minutos solo cuentan dos sesiones. Un proyecto ocupa la última.|Chaque semaine, au-delà de 100 minutes, seules deux séances comptent. Le projet prend la dernière.|Wöchentlich. Über 100 Spielminuten zählen zwei Einheiten. Ein Projekt belegt die letzte.|تتكرر أسبوعياً. بعد 100 دقيقة تُحسب حصتان فقط ويشغل المشروع آخر حصة.|Ogni settimana. Oltre 100 minuti contano due sessioni. Il progetto occupa l’ultima.|Repete semanalmente. Acima de 100 minutos contam duas sessões. O projeto ocupa a última.|Her hafta tekrarlanır. 100 dakikayı aşınca iki çalışma sayılır. Proje son sırayı alır.`
    .split("\n")
    .map((s) => s.split("|"));
const map = new Map(rows.map((row) => [row[0], row]));
export function tr(k: string) {
  return (
    map.get(k)?.[
      ["en", "es", "fr", "de", "ar", "it", "pt", "tr"].indexOf(
        currentLanguage(),
      )
    ] ?? tx(k)
  );
}
