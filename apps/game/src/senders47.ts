const labels=new Map<string,string[]>(Object.entries({
 "Mum": [
  "Anne",
  "Mama",
  "أمي"
 ],
 "Dad": [
  "Baba",
  "Papa",
  "أبي"
 ],
 "Your grandmother": [
  "Büyükannen",
  "Deine Großmutter",
  "جدتك"
 ],
 "Your sister": [
  "Kız kardeşin",
  "Deine Schwester",
  "أختك"
 ],
 "Your little brother": [
  "Küçük erkek kardeşin",
  "Dein kleiner Bruder",
  "أخوك الصغير"
 ],
 "Cousin": [
  "Kuzenin",
  "Cousin",
  "قريبك"
 ],
 "Your parents": [
  "Ebeveynlerin",
  "Deine Eltern",
  "والداك"
 ],
 "Your partner": [
  "Partnerin",
  "Dein Partner",
  "شريك حياتك"
 ],
 "Head coach": [
  "Teknik direktör",
  "Cheftrainer",
  "المدرب الرئيسي"
 ],
 "Assistant coach": [
  "Yardımcı antrenör",
  "Co-Trainer",
  "مساعد المدرب"
 ],
 "Goalkeeping coach": [
  "Kaleci antrenörü",
  "Torwarttrainer",
  "مدرب الحراس"
 ],
 "Captain": [
  "Kaptan",
  "Kapitän",
  "القائد"
 ],
 "Team-mate": [
  "Takım arkadaşın",
  "Mitspieler",
  "زميل الفريق"
 ],
 "Kit man": [
  "Malzemeci",
  "Zeugwart",
  "مسؤول المعدات"
 ],
 "Goalkeeper": [
  "Kaleci",
  "Torwart",
  "حارس المرمى"
 ],
 "Academy player": [
  "Altyapı oyuncusu",
  "Nachwuchsspieler",
  "لاعب الأكاديمية"
 ],
 "Club doctor": [
  "Kulüp doktoru",
  "Vereinsarzt",
  "طبيب النادي"
 ],
 "Physio": [
  "Fizyoterapist",
  "Physiotherapeut",
  "أخصائي العلاج الطبيعي"
 ],
 "Fitness coach": [
  "Kondisyon antrenörü",
  "Fitnesstrainer",
  "مدرب اللياقة"
 ],
 "Dietitian": [
  "Diyetisyen",
  "Ernährungsberater",
  "أخصائي التغذية"
 ],
 "Sports psychologist": [
  "Spor psikoloğu",
  "Sportpsychologe",
  "الأخصائي النفسي الرياضي"
 ],
 "Agent": [
  "Menajer",
  "Berater",
  "وكيل الأعمال"
 ],
 "Club president": [
  "Kulüp başkanı",
  "Vereinspräsident",
  "رئيس النادي"
 ],
 "Sporting director": [
  "Sportif direktör",
  "Sportdirektor",
  "المدير الرياضي"
 ],
 "Press officer": [
  "Basın sorumlusu",
  "Pressesprecher",
  "المسؤول الإعلامي"
 ],
 "Journalist": [
  "Gazeteci",
  "Journalist",
  "صحفي"
 ],
 "Social media": [
  "Sosyal medya",
  "Soziale Medien",
  "وسائل التواصل"
 ],
 "Fan club": [
  "Taraftar kulübü",
  "Fanclub",
  "رابطة المشجعين"
 ],
 "Sponsor": [
  "Sponsorun",
  "Sponsor",
  "الراعي"
 ],
 "Best friend": [
  "En iyi arkadaşın",
  "Bester Freund",
  "صديقك المفضل"
 ],
 "Old school friend": [
  "Eski okul arkadaşın",
  "Alter Schulfreund",
  "صديق المدرسة"
 ],
 "Neighbour": [
  "Komşun",
  "Nachbar",
  "الجار"
 ],
 "Landlord": [
  "Ev sahibin",
  "Vermieter",
  "مالك المنزل"
 ],
 "Your bank": [
  "Bankan",
  "Deine Bank",
  "مصرفك"
 ],
 "Your teacher": [
  "Öğretmenin",
  "Dein Lehrer",
  "معلمك"
 ],
 "National youth coach": [
  "Genç millî takım antrenörü",
  "Jugendnationaltrainer",
  "مدرب منتخب الشباب"
 ],
 "Your landlady": [
  "Ev sahibin",
  "Deine Vermieterin",
  "مالكة المنزل"
 ],
 "Language teacher": [
  "Dil öğretmenin",
  "Sprachlehrer",
  "مدرس اللغة"
 ],
 "Friend from home": [
  "Memleketten arkadaşın",
  "Freund aus der Heimat",
  "صديق من بلدك"
 ],
 "Your rival": [
  "Rakibin",
  "Dein Rivale",
  "منافسك"
 ],
 "The referee": [
  "Hakem",
  "Der Schiedsrichter",
  "الحكم"
 ],
 "Your first coach": [
  "İlk antrenörün",
  "Dein erster Trainer",
  "مدربك الأول"
 ],
 "Children's hospital": [
  "Çocuk hastanesi",
  "Kinderklinik",
  "مستشفى الأطفال"
 ],
 "Animal shelter": [
  "Hayvan barınağı",
  "Tierheim",
  "ملجأ الحيوانات"
 ],
 "The bus driver": [
  "Otobüs şoförü",
  "Der Busfahrer",
  "سائق الحافلة"
 ],
 "Hotel": [
  "Otel",
  "Hotel",
  "الفندق"
 ],
 "Everyone": [
  "Herkes",
  "Alle",
  "الجميع"
 ],
 "Your barber": [
  "Berberin",
  "Dein Friseur",
  "حلاقك"
 ],
 "Music teacher": [
  "Müzik öğretmeni",
  "Musiklehrer",
  "معلم الموسيقى"
 ],
 "Chess club": [
  "Satranç kulübü",
  "Schachverein",
  "نادي الشطرنج"
 ],
 "The vet": [
  "Veteriner",
  "Tierarzt",
  "الطبيب البيطري"
 ],
 "The builder": [
  "İnşaat ustası",
  "Bauunternehmer",
  "البنّاء"
 ],
 "Your child's teacher": [
  "Çocuğunun öğretmeni",
  "Lehrer deines Kindes",
  "معلم طفلك"
 ],
 "Your child": [
  "Çocuğun",
  "Dein Kind",
  "طفلك"
 ],
 "Old team-mate": [
  "Eski takım arkadaşın",
  "Ehemaliger Mitspieler",
  "زميل سابق"
 ],
 "Young team-mate": [
  "Genç takım arkadaşın",
  "Junger Mitspieler",
  "زميل شاب"
 ],
 "New head coach": [
  "Yeni teknik direktör",
  "Neuer Cheftrainer",
  "المدرب الرئيسي الجديد"
 ],
 "The groundsman": [
  "Saha görevlisi",
  "Platzwart",
  "مسؤول الملعب"
 ],
 "Delivery man": [
  "Kurye",
  "Lieferant",
  "عامل التوصيل"
 ],
 "Driving instructor": [
  "Sürücü eğitmeni",
  "Fahrlehrer",
  "مدرب القيادة"
 ],
 "Video analyst": [
  "Video analisti",
  "Videoanalyst",
  "محلل الفيديو"
 ],
 "Team chat": [
  "Takım sohbeti",
  "Teamchat",
  "دردشة الفريق"
 ],
 "The mascot": [
  "Maskot",
  "Maskottchen",
  "التميمة"
 ],
 "Security guard": [
  "Güvenlik görevlisi",
  "Sicherheitsdienst",
  "حارس الأمن"
 ],
 "Team-mate at your new club": [
  "Yeni kulübündeki takım arkadaşın",
  "Mitspieler im neuen Verein",
  "زميل في ناديك الجديد"
 ],
 "Tax adviser": [
  "Vergi danışmanı",
  "Steuerberater",
  "مستشار الضرائب"
 ],
 "TV producer": [
  "TV yapımcısı",
  "Fernsehproduzent",
  "منتج تلفزيوني"
 ],
 "Stylist": [
  "Stilist",
  "Stylist",
  "خبير المظهر"
 ],
 "Book writer": [
  "Yazar",
  "Autor",
  "الكاتب"
 ],
 "Your parents-in-law": [
  "Eşinin ailesi",
  "Deine Schwiegereltern",
  "أهل زوجتك"
 ],
 "National head coach": [
  "Millî takım teknik direktörü",
  "Nationaltrainer",
  "مدرب المنتخب"
 ],
 "A former champion": [
  "Eski bir şampiyon",
  "Ehemaliger Meister",
  "بطل سابق"
 ],
 "Your flatmate": [
  "Ev arkadaşın",
  "Mitbewohner",
  "زميل السكن"
 ],
 "The club cook": [
  "Kulüp aşçısı",
  "Vereinskoch",
  "طاهي النادي"
 ],
 "Everyday life": [
  "Günlük yaşam",
  "Alltag",
  "الحياة اليومية"
 ],
 "Travel agency": [
  "Seyahat acentesi",
  "Reisebüro",
  "وكالة السفر"
 ],
 "Family dinner": [
  "Aile yemeği",
  "Familienessen",
  "عشاء عائلي"
 ],
 "The mayor": [
  "Belediye başkanı",
  "Bürgermeister",
  "رئيس البلدية"
 ],
 "New signing": [
  "Yeni transfer",
  "Neuzugang",
  "الوافد الجديد"
 ],
 "Yourself": [
  "Kendin",
  "Du selbst",
  "أنت"
 ],
 "Family": [
  "Aile",
  "Familie",
  "العائلة"
 ],
 "School": [
  "Okul",
  "Schule",
  "المدرسة"
 ],
 "Friends": [
  "Arkadaşlar",
  "Freunde",
  "الأصدقاء"
 ],
 "Late career": [
  "Kariyer sonu",
  "Karriereende",
  "نهاية المسيرة"
 ],
 "Children": [
  "Çocuklar",
  "Kinder",
  "الأطفال"
 ],
 "Life abroad": [
  "Yurt dışında yaşam",
  "Leben im Ausland",
  "الحياة في الخارج"
 ],
 "Referee": [
  "Hakem",
  "Schiedsrichter",
  "حكم"
 ],
 "Star life": [
  "Yıldız hayatı",
  "Starleben",
  "حياة النجوم"
 ],
 "Dressing room": [
  "Soyunma odası",
  "Kabine",
  "غرفة الملابس"
 ],
 "National team": [
  "Millî takım",
  "Nationalmannschaft",
  "المنتخب"
 ],
 "New coach": [
  "Yeni antrenör",
  "Neuer Trainer",
  "مدرب جديد"
 ],
 "Sleep coach": [
  "Uyku koçu",
  "Schlafcoach",
  "مدرب النوم"
 ],
 "Dentist": [
  "Diş hekimi",
  "Zahnarzt",
  "طبيب الأسنان"
 ],
 "Good cause": [
  "Yardım kampanyası",
  "Guter Zweck",
  "عمل خيري"
 ],
 "Captain and older player": [
  "Kaptan ve deneyimli oyuncu",
  "Kapitän und Routinier",
  "القائد ولاعب مخضرم"
 ],
 "Skill": [
  "Beceri",
  "Fähigkeit",
  "المهارة"
 ],
 "Position": [
  "Pozisyon",
  "Position",
  "المركز"
 ],
 "Continental": [
  "Kıta kupaları",
  "Kontinental",
  "قاري"
 ],
 "TV": [
  "Televizyon",
  "Fernsehen",
  "التلفزيون"
 ],
 "Host family": [
  "Ev sahibi aile",
  "Gastfamilie",
  "العائلة المضيفة"
 ],
 "Weather": [
  "Hava durumu",
  "Wetter",
  "الطقس"
 ],
 "Animals": [
  "Hayvanlar",
  "Tiere",
  "الحيوانات"
 ],
 "Hobby": [
  "Hobi",
  "Hobby",
  "الهواية"
 ],
 "Street": [
  "Sokak",
  "Straße",
  "الشارع"
 ],
 "Restaurant": [
  "Restoran",
  "Restaurant",
  "المطعم"
 ],
 "Scout": [
  "Yetenek avcısı",
  "Talentsucher",
  "الكشاف"
 ],
 "Set-piece coach": [
  "Duran top antrenörü",
  "Standardtrainer",
  "مدرب الكرات الثابتة"
 ],
 "Bus driver": [
  "Otobüs şoförü",
  "Busfahrer",
  "سائق الحافلة"
 ],
 "Groundsman": [
  "Saha görevlisi",
  "Platzwart",
  "مسؤول الملعب"
 ],
 "Club secretary": [
  "Kulüp sekreteri",
  "Vereinssekretär",
  "سكرتير النادي"
 ],
 "Small wins": [
  "Küçük zaferler",
  "Kleine Erfolge",
  "انتصارات صغيرة"
 ],
 "Home": [
  "Ev",
  "Zuhause",
  "المنزل"
 ],
 "Club museum": [
  "Kulüp müzesi",
  "Vereinsmuseum",
  "متحف النادي"
 ],
 "Lawyer": [
  "Avukat",
  "Anwalt",
  "محامٍ"
 ],
 "Yoga teacher": [
  "Yoga eğitmeni",
  "Yogalehrer",
  "مدرب اليوغا"
 ],
 "Financial adviser": [
  "Finans danışmanı",
  "Finanzberater",
  "المستشار المالي"
 ],
 "Library": [
  "Kütüphane",
  "Bibliothek",
  "المكتبة"
 ],
 "Barber": [
  "Berber",
  "Friseur",
  "الحلاق"
 ],
 "Train": [
  "Tren",
  "Zug",
  "القطار"
 ],
 "Masseur": [
  "Masör",
  "Masseur",
  "المدلك"
 ],
 "New player": [
  "Yeni oyuncu",
  "Neuer Spieler",
  "لاعب جديد"
 ],
 "Optician": [
  "Optisyen",
  "Optiker",
  "اختصاصي البصريات"
 ],
 "Kit designer": [
  "Forma tasarımcısı",
  "Trikotdesigner",
  "مصمم القمصان"
 ],
 "Lifestyle": [
  "Yaşam tarzı",
  "Lebensstil",
  "نمط الحياة"
 ],
 "Club": [
  "Kulüp",
  "Verein",
  "النادي"
 ],
 "Last years": [
  "Son yıllar",
  "Letzte Jahre",
  "السنوات الأخيرة"
 ],
 "Balance": [
  "Denge",
  "Gleichgewicht",
  "التوازن"
 ],
 "Your experts": [
  "Uzmanların",
  "Deine Experten",
  "خبراؤك"
 ],
 "Mind": [
  "Zihin",
  "Mentalität",
  "العقل"
 ],
 "On the road": [
  "Yolda",
  "Unterwegs",
  "على الطريق"
 ],
 "The fitness coach wrote a plan with the word 'pain' in it eleven times.": [
  "Kondisyon antrenörü, içinde on bir kez 'acı' geçen bir plan yazdı.",
  "Der Fitnesstrainer hat einen Plan mit elfmal dem Wort „Schmerz“ geschrieben.",
  "كتب مدرب اللياقة خطة وردت فيها كلمة الألم إحدى عشرة مرة."
 ],
 "Do all of it": [
  "Hepsini yap",
  "Alles machen",
  "نفذها بالكامل"
 ],
 "Ask him to delete five": [
  "Beşini silmesini iste",
  "Bitte ihn, fünf zu streichen",
  "اطلب منه حذف خمس منها"
 ]
}))
export const inbox47=(key:string,lang:string)=>labels.get(key)?.[["tr","de","ar"].indexOf(lang)]
