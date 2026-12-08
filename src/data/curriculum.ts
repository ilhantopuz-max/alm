import { Level, Unit, Word } from '../types/lexi';

export const LEVELS: Level[] = [
  {
    id: 'a1',
    code: 'A1',
    name: 'Başlangıç Seviyesi',
    description: 'Günlük selamlaşma, temel kavramlar, yiyecek, aile ve şehir yaşamı.',
    passPercent: 75,
    sortOrder: 1,
  },
  {
    id: 'a2',
    code: 'A2',
    name: 'Temel İletişim',
    description: 'İş ve ofis ortamı, seyahat, sağlık ve günlük rutin ifadeleri.',
    passPercent: 75,
    sortOrder: 2,
  },
  {
    id: 'b1',
    code: 'B1',
    name: 'Orta Düzey İletişim',
    description: 'Kurumsal yazışmalar, toplantı dili, eğitim ve mesleki terminoloji.',
    passPercent: 80,
    sortOrder: 3,
  },
  {
    id: 'b2',
    code: 'B2',
    name: 'İleri Orta Düzey',
    description: 'Akademik sunumlar, müzakere ve karmaşık metin analizi.',
    passPercent: 80,
    sortOrder: 4,
  },
  {
    id: 'c1',
    code: 'C1',
    name: 'Yetkin Kullanım',
    description: 'Yönetici iletişimi, hukuk ve kurumsal strateji kelime dağarcığı.',
    passPercent: 85,
    sortOrder: 5,
  },
  {
    id: 'c2',
    code: 'C2',
    name: 'Uzmanlık Seviyesi',
    description: 'Ana dil düzeyinde nüanslar, bilimsel ve edebi ifadeler.',
    passPercent: 85,
    sortOrder: 6,
  },
];

export const UNITS: Unit[] = [
  {
    id: 'a1-u1',
    levelId: 'a1',
    title: 'Selamlaşma ve Tanışma',
    subtitle: 'Begrüßung & Vorstellung',
    passPercent: 75,
    sortOrder: 1,
  },
  {
    id: 'a1-u2',
    levelId: 'a1',
    title: 'Yiyecek ve İçecekler',
    subtitle: 'Essen & Trinken',
    passPercent: 75,
    sortOrder: 2,
  },
  {
    id: 'a1-u3',
    levelId: 'a1',
    title: 'Aile ve Kişiler',
    subtitle: 'Familie & Personen',
    passPercent: 75,
    sortOrder: 3,
  },
  {
    id: 'a1-u4',
    levelId: 'a1',
    title: 'Günlük Yaşam ve Ev',
    subtitle: 'Alltag & Zuhause',
    passPercent: 75,
    sortOrder: 4,
  },
  {
    id: 'a1-u5',
    levelId: 'a1',
    title: 'Sayılar ve Zaman',
    subtitle: 'Zahlen & Zeit',
    passPercent: 75,
    sortOrder: 5,
  },
  {
    id: 'a1-u6',
    levelId: 'a1',
    title: 'Şehir ve Ulaşım',
    subtitle: 'Stadt & Verkehr',
    passPercent: 75,
    sortOrder: 6,
  },
  {
    id: 'a2-u1',
    levelId: 'a2',
    title: 'İş ve Ofis Hayatı',
    subtitle: 'Beruf & Büroalltag',
    passPercent: 75,
    sortOrder: 1,
  },
  {
    id: 'a2-u2',
    levelId: 'a2',
    title: 'Sağlık ve Seyahat',
    subtitle: 'Gesundheit & Reisen',
    passPercent: 75,
    sortOrder: 2,
  },
  {
    id: 'b1-u1',
    levelId: 'b1',
    title: 'Kurumsal İletişim',
    subtitle: 'Unternehmenskommunikation',
    passPercent: 80,
    sortOrder: 1,
  },
];

export const WORDS: Word[] = [
  // A1 - Unit 1: Selamlaşma ve Tanışma
  { id: 'w1', unitId: 'a1-u1', word: 'Guten Morgen', wordType: 'phrase', translation: 'Günaydın', exampleDe: 'Guten Morgen, Frau Weber!', exampleTr: 'Günaydın, Bayan Weber!' },
  { id: 'w2', unitId: 'a1-u1', word: 'Guten Tag', wordType: 'phrase', translation: 'İyi günler', exampleDe: 'Guten Tag, wie geht es Ihnen?', exampleTr: 'İyi günler, nasılsınız?' },
  { id: 'w3', unitId: 'a1-u1', word: 'Auf Wiedersehen', wordType: 'phrase', translation: 'Hoşça kalın (resmi)', exampleDe: 'Auf Wiedersehen, bis morgen!', exampleTr: 'Hoşça kalın, yarına kadar!' },
  { id: 'w4', unitId: 'a1-u1', word: 'Danke schön', wordType: 'phrase', translation: 'Çok teşekkür ederim', exampleDe: 'Danke schön für Ihre Hilfe.', exampleTr: 'Yardımınız için çok teşekkür ederim.' },
  { id: 'w5', unitId: 'a1-u1', word: 'Entschuldigung', article: 'die', plural: 'die Entschuldigungen', wordType: 'noun', translation: 'Özür / Affedersiniz', exampleDe: 'Entschuldigung, wo ist der Kursraum?', exampleTr: 'Affedersiniz, derslik nerede?' },
  { id: 'w6', unitId: 'a1-u1', word: 'Name', article: 'der', plural: 'die Namen', wordType: 'noun', translation: 'İsim / Ad', exampleDe: 'Mein Name ist Emre Yılmaz.', exampleTr: 'Benim adım Emre Yılmaz.' },
  { id: 'w7', unitId: 'a1-u1', word: 'Sprache', article: 'die', plural: 'die Sprachen', wordType: 'noun', translation: 'Dil / Lisan', exampleDe: 'Ich lerne eine neue Sprache.', exampleTr: 'Yeni bir dil öğreniyorum.' },
  { id: 'w8', unitId: 'a1-u1', word: 'heißen', wordType: 'verb', translation: 'Adı olmak / çağrılmak', exampleDe: 'Wie heißen Sie bitte?', exampleTr: 'Adınız nedir lütfen?' },
  { id: 'w9', unitId: 'a1-u1', word: 'verstehen', wordType: 'verb', translation: 'Anlamak', exampleDe: 'Ich verstehe diesen Satz gut.', exampleTr: 'Bu cümleyi iyi anlıyorum.' },
  { id: 'w10', unitId: 'a1-u1', word: 'willkommen', wordType: 'adjective', translation: 'Hoş geldiniz', exampleDe: 'Herzlich willkommen an der Akademie.', exampleTr: 'Akademiye hoş geldiniz.' },

  // A1 - Unit 2: Yiyecek ve İçecekler
  { id: 'w11', unitId: 'a1-u2', word: 'Apfel', article: 'der', plural: 'die Äpfel', wordType: 'noun', translation: 'Elma', exampleDe: 'Ich esse jeden Tag einen Apfel.', exampleTr: 'Her gün bir elma yerim.' },
  { id: 'w12', unitId: 'a1-u2', word: 'Brot', article: 'das', plural: 'die Brote', wordType: 'noun', translation: 'Ekmek', exampleDe: 'Das frische Brot schmeckt sehr gut.', exampleTr: 'Taze ekmek çok lezzetli.' },
  { id: 'w13', unitId: 'a1-u2', word: 'Wasser', article: 'das', plural: 'die Wässer', wordType: 'noun', translation: 'Su', exampleDe: 'Ein Glas Wasser, bitte.', exampleTr: 'Bir bardak su lütfen.' },
  { id: 'w14', unitId: 'a1-u2', word: 'Kaffee', article: 'der', plural: 'die Kaffees', wordType: 'noun', translation: 'Kahve', exampleDe: 'Am Morgen trinke ich schwarzen Kaffee.', exampleTr: 'Sabahları sade kahve içerim.' },
  { id: 'w15', unitId: 'a1-u2', word: 'Käse', article: 'der', plural: 'die Käse', wordType: 'noun', translation: 'Peynir', exampleDe: 'Wir kaufen Käse für das Frühstück.', exampleTr: 'Kahvaltı için peynir alıyoruz.' },
  { id: 'w16', unitId: 'a1-u2', word: 'Milch', article: 'die', wordType: 'noun', translation: 'Süt', exampleDe: 'Trinken Sie Ihren Tee mit Milch?', exampleTr: 'Çayınızı sütlü mü içersiniz?' },
  { id: 'w17', unitId: 'a1-u2', word: 'Suppe', article: 'die', plural: 'die Suppen', wordType: 'noun', translation: 'Çorba', exampleDe: 'Die heiße Suppe ist fertig.', exampleTr: 'Sıcak çorba hazır.' },
  { id: 'w18', unitId: 'a1-u2', word: 'trinken', wordType: 'verb', translation: 'İçmek', exampleDe: 'Ich möchte einen Tee trinken.', exampleTr: 'Bir çay içmek istiyorum.' },
  { id: 'w19', unitId: 'a1-u2', word: 'frisch', wordType: 'adjective', translation: 'Taze', exampleDe: 'Das Obst auf dem Markt ist frisch.', exampleTr: 'Pazardaki meyveler taze.' },
  { id: 'w20', unitId: 'a1-u2', word: 'Rechnung', article: 'die', plural: 'die Rechnungen', wordType: 'noun', translation: 'Hesap / Fatura', exampleDe: 'Die Rechnung, bitte!', exampleTr: 'Hesabı alabilir miyim lütfen?' },

  // A1 - Unit 3: Aile ve Kişiler
  { id: 'w21', unitId: 'a1-u3', word: 'Familie', article: 'die', plural: 'die Familien', wordType: 'noun', translation: 'Aile', exampleDe: 'Meine Familie wohnt in Ankara.', exampleTr: 'Ailem Ankara’da yaşıyor.' },
  { id: 'w22', unitId: 'a1-u3', word: 'Mutter', article: 'die', plural: 'die Mütter', wordType: 'noun', translation: 'Anne', exampleDe: 'Meine Mutter arbeitet als Ärztin.', exampleTr: 'Annem doktor olarak çalışıyor.' },
  { id: 'w23', unitId: 'a1-u3', word: 'Vater', article: 'der', plural: 'die Väter', wordType: 'noun', translation: 'Baba', exampleDe: 'Mein Vater kocht am Wochenende.', exampleTr: 'Babam hafta sonu yemek yapar.' },
  { id: 'w24', unitId: 'a1-u3', word: 'Kind', article: 'das', plural: 'die Kinder', wordType: 'noun', translation: 'Çocuk', exampleDe: 'Das Kind geht in die Schule.', exampleTr: 'Çocuk okula gidiyor.' },
  { id: 'w25', unitId: 'a1-u3', word: 'Bruder', article: 'der', plural: 'die Brüder', wordType: 'noun', translation: 'Erkek kardeş', exampleDe: 'Mein Bruder studiert Informatik.', exampleTr: 'Erkek kardeşim bilgisayar mühendisliği okuyor.' },
  { id: 'w26', unitId: 'a1-u3', word: 'Schwester', article: 'die', plural: 'die Schwestern', wordType: 'noun', translation: 'Kız kardeş', exampleDe: 'Seine Schwester spricht drei Sprachen.', exampleTr: 'Kız kardeşi üç dil konuşuyor.' },
  { id: 'w27', unitId: 'a1-u3', word: 'Freund', article: 'der', plural: 'die Freunde', wordType: 'noun', translation: 'Arkadaş (erkek)', exampleDe: 'Er ist ein guter Freund von mir.', exampleTr: 'O benim iyi bir arkadaşımdır.' },
  { id: 'w28', unitId: 'a1-u3', word: 'Lehrer', article: 'der', plural: 'die Lehrer', wordType: 'noun', translation: 'Öğretmen', exampleDe: 'Unser Lehrer erklärt die Grammatik klar.', exampleTr: 'Öğretmenimiz dilbilgisini açıkça anlatıyor.' },
  { id: 'w29', unitId: 'a1-u3', word: 'helfen', wordType: 'verb', translation: 'Yardım etmek', exampleDe: 'Kann ich Ihnen helfen?', exampleTr: 'Size yardım edebilir miyim?' },

  // A1 - Unit 4: Günlük Yaşam ve Ev
  { id: 'w30', unitId: 'a1-u4', word: 'Wohnung', article: 'die', plural: 'die Wohnungen', wordType: 'noun', translation: 'Daire / Ev', exampleDe: 'Die Wohnung hat drei helle Zimmer.', exampleTr: 'Dairenin üç aydınlık odası var.' },
  { id: 'w31', unitId: 'a1-u4', word: 'Tisch', article: 'der', plural: 'die Tische', wordType: 'noun', translation: 'Masa', exampleDe: 'Das Buch liegt auf dem Tisch.', exampleTr: 'Kitap masanın üzerinde duruyor.' },
  { id: 'w32', unitId: 'a1-u4', word: 'Buch', article: 'das', plural: 'die Bücher', wordType: 'noun', translation: 'Kitap', exampleDe: 'Ich lese abends ein deutsches Buch.', exampleTr: 'Akşamları Almanca bir kitap okuyorum.' },
  { id: 'w33', unitId: 'a1-u4', word: 'Fenster', article: 'das', plural: 'die Fenster', wordType: 'noun', translation: 'Pencere', exampleDe: 'Bitte öffnen Sie das Fenster.', exampleTr: 'Lütfen pencereyi açınız.' },
  { id: 'w34', unitId: 'a1-u4', word: 'Schlüssel', article: 'der', plural: 'die Schlüssel', wordType: 'noun', translation: 'Anahtar', exampleDe: 'Wo ist mein Hausschlüssel?', exampleTr: 'Ev anahtarım nerede?' },
  { id: 'w35', unitId: 'a1-u4', word: 'arbeiten', wordType: 'verb', translation: 'Çalışmak', exampleDe: 'Ich arbeite von neun bis siebzehn Uhr.', exampleTr: 'Dokuzdan beşe kadar çalışıyorum.' },
  { id: 'w36', unitId: 'a1-u4', word: 'lernen', wordType: 'verb', translation: 'Öğrenmek', exampleDe: 'Wir lernen täglich zwanzig Wörter.', exampleTr: 'Her gün yirmi kelime öğreniyoruz.' },
  { id: 'w37', unitId: 'a1-u4', word: 'ruhig', wordType: 'adjective', translation: 'Sakin / Sessiz', exampleDe: 'Unsere Straße ist sehr ruhig.', exampleTr: 'Sokağımız çok sakin.' },

  // A1 - Unit 5: Sayılar ve Zaman
  { id: 'w38', unitId: 'a1-u5', word: 'Uhr', article: 'die', plural: 'die Uhren', wordType: 'noun', translation: 'Saat', exampleDe: 'Der Unterricht beginnt um neun Uhr.', exampleTr: 'Ders saat dokuzda başlıyor.' },
  { id: 'w39', unitId: 'a1-u5', word: 'Woche', article: 'die', plural: 'die Wochen', wordType: 'noun', translation: 'Hafta', exampleDe: 'Nächste Woche haben wir eine Prüfung.', exampleTr: 'Gelecek hafta sınavımız var.' },
  { id: 'w40', unitId: 'a1-u5', word: 'Monat', article: 'der', plural: 'die Monate', wordType: 'noun', translation: 'Ay (takvim)', exampleDe: 'Ein Jahr hat zwölf Monate.', exampleTr: 'Bir yılda on iki ay vardır.' },
  { id: 'w41', unitId: 'a1-u5', word: 'Jahr', article: 'das', plural: 'die Jahre', wordType: 'noun', translation: 'Yıl / Sene', exampleDe: 'Dieses Jahr lerne ich intensiv Deutsch.', exampleTr: 'Bu yıl yoğun şekilde Almanca öğreniyorum.' },
  { id: 'w42', unitId: 'a1-u5', word: 'heute', wordType: 'adverb', translation: 'Bugün', exampleDe: 'Heute ist ein wichtiger Kurstag.', exampleTr: 'Bugün önemli bir kurs günü.' },
  { id: 'w43', unitId: 'a1-u5', word: 'morgen', wordType: 'adverb', translation: 'Yarın', exampleDe: 'Morgen schreiben wir den Test.', exampleTr: 'Yarın testi yazacağız.' },
  { id: 'w44', unitId: 'a1-u5', word: 'pünktlich', wordType: 'adjective', translation: 'Dakik / Tam vaktinde', exampleDe: 'Der Zug kommt immer pünktlich an.', exampleTr: 'Tren her zaman tam vaktinde gelir.' },
  { id: 'w45', unitId: 'a1-u5', word: 'Termin', article: 'der', plural: 'die Termine', wordType: 'noun', translation: 'Randevu', exampleDe: 'Ich habe am Montag einen Termin.', exampleTr: 'Pazartesi günü bir randevum var.' },

  // A1 - Unit 6: Şehir ve Ulaşım
  { id: 'w46', unitId: 'a1-u6', word: 'Bahnhof', article: 'der', plural: 'die Bahnhöfe', wordType: 'noun', translation: 'Tren istasyonu', exampleDe: 'Der Bahnhof liegt im Stadtzentrum.', exampleTr: 'Tren istasyonu şehir merkezindedir.' },
  { id: 'w47', unitId: 'a1-u6', word: 'Straße', article: 'die', plural: 'die Straßen', wordType: 'noun', translation: 'Cadde / Sokak', exampleDe: 'Überqueren Sie diese Straße vorsichtig.', exampleTr: 'Bu caddeden dikkatlice geçiniz.' },
  { id: 'w48', unitId: 'a1-u6', word: 'Auto', article: 'das', plural: 'die Autos', wordType: 'noun', translation: 'Araba / Otomobil', exampleDe: 'Viele Menschen fahren mit dem Bus statt mit dem Auto.', exampleTr: 'Birçok insan araba yerine otobüsle gider.' },
  { id: 'w49', unitId: 'a1-u6', word: 'Fahrkarte', article: 'die', plural: 'die Fahrkarten', wordType: 'noun', translation: 'Bilet (ulaşım)', exampleDe: 'Haben Sie schon eine Fahrkarte gekauft?', exampleTr: 'Biletinizi satın aldınız mı?' },
  { id: 'w50', unitId: 'a1-u6', word: 'Flughafen', article: 'der', plural: 'die Flughäfen', wordType: 'noun', translation: 'Havalimanı', exampleDe: 'Der Bus fährt direkt zum Flughafen.', exampleTr: 'Otobüs doğrudan havalimanına gider.' },
  { id: 'w51', unitId: 'a1-u6', word: 'abfahren', wordType: 'verb', translation: 'Hareket etmek (araç)', exampleDe: 'Wann fährt der Zug nach Berlin ab?', exampleTr: 'Berlin treni ne zaman hareket ediyor?' },
  { id: 'w52', unitId: 'a1-u6', word: 'rechts', wordType: 'adverb', translation: 'Sağda / Sağa', exampleDe: 'Gehen Sie an der Ampel nach rechts.', exampleTr: 'Trafik ışığından sağa dönün.' },
  { id: 'w53', unitId: 'a1-u6', word: 'links', wordType: 'adverb', translation: 'Solda / Sola', exampleDe: 'Die Bibliothek ist auf der linken Seite.', exampleTr: 'Kütüphane sol taraftadır.' },

  // A2 - Unit 1: İş ve Ofis Hayatı
  { id: 'w54', unitId: 'a2-u1', word: 'Besprechung', article: 'die', plural: 'die Besprechungen', wordType: 'noun', translation: 'Toplantı / Görüşme', exampleDe: 'Die Besprechung beginnt um zehn Uhr.', exampleTr: 'Toplantı saat onda başlıyor.' },
  { id: 'w55', unitId: 'a2-u1', word: 'Vertrag', article: 'der', plural: 'die Verträge', wordType: 'noun', translation: 'Sözleşme', exampleDe: 'Bitte unterschreiben Sie den Vertrag.', exampleTr: 'Lütfen sözleşmeyi imzalayınız.' },
  { id: 'w56', unitId: 'a2-u1', word: 'Abteilung', article: 'die', plural: 'die Abteilungen', wordType: 'noun', translation: 'Departman / Bölüm', exampleDe: 'Sie leitet die Personalabteilung.', exampleTr: 'İnsan kaynakları departmanını yönetiyor.' },
  { id: 'w57', unitId: 'a2-u1', word: 'Kollege', article: 'der', plural: 'die Kollegen', wordType: 'noun', translation: 'İş arkadaşı', exampleDe: 'Mein Kollege hilft mir beim Projekt.', exampleTr: 'İş arkadaşım projede bana yardım ediyor.' },
  { id: 'w58', unitId: 'a2-u1', word: 'Bewerbung', article: 'die', plural: 'die Bewerbungen', wordType: 'noun', translation: 'İş başvurusu', exampleDe: 'Er schickt seine Bewerbung per E-Mail.', exampleTr: 'Başvurusunu e-posta ile gönderiyor.' },
  { id: 'w59', unitId: 'a2-u1', word: 'Erfahrung', article: 'die', plural: 'die Erfahrungen', wordType: 'noun', translation: 'Deneyim / Tecrübe', exampleDe: 'Sie hat fünf Jahre Berufserfahrung.', exampleTr: 'Beş yıllık mesleki deneyime sahip.' },
  { id: 'w60', unitId: 'a2-u1', word: 'organisieren', wordType: 'verb', translation: 'Organize etmek', exampleDe: 'Wir organisieren eine Fortbildung.', exampleTr: 'Bir mesleki eğitim düzenliyoruz.' },
  { id: 'w61', unitId: 'a2-u1', word: 'zuverlässig', wordType: 'adjective', translation: 'Güvenilir', exampleDe: 'Unser Team arbeitet sehr zuverlässig.', exampleTr: 'Ekibimiz çok güvenilir çalışır.' },

  // A2 - Unit 2: Sağlık ve Seyahat
  { id: 'w62', unitId: 'a2-u2', word: 'Gesundheit', article: 'die', wordType: 'noun', translation: 'Sağlık', exampleDe: 'Gesundheit ist das Wichtigste im Leben.', exampleTr: 'Sağlık hayattaki en önemli şeydir.' },
  { id: 'w63', unitId: 'a2-u2', word: 'Krankenhaus', article: 'das', plural: 'die Krankenhäuser', wordType: 'noun', translation: 'Hastane', exampleDe: 'Das Krankenhaus ist zehn Minuten entfernt.', exampleTr: 'Hastane on dakika uzaklıktadır.' },
  { id: 'w64', unitId: 'a2-u2', word: 'Rezept', article: 'das', plural: 'die Rezepte', wordType: 'noun', translation: 'Reçete / Tarif', exampleDe: 'Der Arzt schreibt mir ein Rezept.', exampleTr: 'Doktor bana bir reçete yazıyor.' },
  { id: 'w65', unitId: 'a2-u2', word: 'Unterkunft', article: 'die', plural: 'die Unterkünfte', wordType: 'noun', translation: 'Konaklama', exampleDe: 'Wir haben eine ruhige Unterkunft gebucht.', exampleTr: 'Sakin bir konaklama rezervasyonu yaptık.' },
  { id: 'w66', unitId: 'a2-u2', word: 'Gepäck', article: 'das', wordType: 'noun', translation: 'Bagaj / Bavul', exampleDe: 'Bitte geben Sie Ihr Gepäck hier auf.', exampleTr: 'Lütfen bagajınızı buraya teslim ediniz.' },
  { id: 'w67', unitId: 'a2-u2', word: 'empfehlen', wordType: 'verb', translation: 'Tavsiye etmek', exampleDe: 'Welches Hotel können Sie empfehlen?', exampleTr: 'Hangi oteli tavsiye edebilirsiniz?' },

  // B1 - Unit 1: Kurumsal İletişim
  { id: 'w68', unitId: 'b1-u1', word: 'Verantwortung', article: 'die', wordType: 'noun', translation: 'Sorumluluk', exampleDe: 'Er übernimmt die Verantwortung für das Team.', exampleTr: 'Ekibin sorumluluğunu üstleniyor.' },
  { id: 'w69', unitId: 'b1-u1', word: 'Vereinbarung', article: 'die', plural: 'die Vereinbarungen', wordType: 'noun', translation: 'Mutabakat / Anlaşma', exampleDe: 'Wir treffen eine klare Vereinbarung.', exampleTr: 'Açık bir anlaşmaya varıyoruz.' },
  { id: 'w70', unitId: 'b1-u1', word: 'Qualifikation', article: 'die', plural: 'die Qualifikationen', wordType: 'noun', translation: 'Nitelik / Yetkinlik', exampleDe: 'Diese Weiterbildung verbessert Ihre Qualifikation.', exampleTr: 'Bu ileri eğitim yetkinliğinizi artırır.' },
  { id: 'w71', unitId: 'b1-u1', word: 'Entscheidung', article: 'die', plural: 'die Entscheidungen', wordType: 'noun', translation: 'Karar', exampleDe: 'Die Geschäftsleitung trifft eine Entscheidung.', exampleTr: 'Yönetim kurulu bir karar veriyor.' },
  { id: 'w72', unitId: 'b1-u1', word: 'präsentieren', wordType: 'verb', translation: 'Sunmak', exampleDe: 'Morgen präsentieren wir die Ergebnisse.', exampleTr: 'Yarın sonuçları sunuyoruz.' },
  { id: 'w73', unitId: 'b1-u1', word: 'zusammenfassen', wordType: 'verb', translation: 'Özetlemek', exampleDe: 'Lassen Sie mich die Punkte kurz zusammenfassen.', exampleTr: 'Noktaları kısaca özetlememe izin verin.' },
];

export const ARTICLE_META: Record<'der' | 'die' | 'das', { label: string; colorClass: string }> = {
  der: { label: 'der · eril', colorClass: 'text-[#1D4E89]' },
  die: { label: 'die · dişil', colorClass: 'text-[#B91C1C]' },
  das: { label: 'das · nötr', colorClass: 'text-[#0F766E]' },
};
