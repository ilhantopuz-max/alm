# ISN Lexi – Web Tabanlı Kelime Öğrenme Uygulaması

ISN Lexi, ISN Bildungsakademie için geliştirilen; Almanca–Türkçe kelime öğrenimini kelime kartları, interaktif antrenmanlar, aralıklı tekrar ve seviye testleriyle destekleyen cPanel uyumlu bir web uygulamasıdır.

Bu sürüm, proje tanımındaki temel akışı uçtan uca çalışır biçimde uygular: kullanıcı kaydı, A1 üniteleri, kelime kartları, altı farklı egzersiz türü, akıllı tekrar, ünite ve seviye testleri, ilerleme paneli, yönetim paneli ve CSV ile toplu içerik aktarımı.

## 1. Teknik yapı

| Bileşen | Teknoloji |
| --- | --- |
| Sunucu tarafı | PHP 8.0+ (PDO, saf PHP; framework ve Composer gerekmez) |
| Veritabanı | MySQL 5.7+ / MariaDB 10.3+ (utf8mb4) |
| İstemci | HTML5, CSS3, vanilla JavaScript (harici CDN yok) |
| Ortam | Apache / cPanel (LiteSpeed uyumlu), HTTPS önerilir |

Gerekli PHP eklentileri: `pdo_mysql`, `mbstring`, `fileinfo`. Görsel işleme zorunlu değildir.

## 2. cPanel kurulumu

1. **Dosyaları yükleyin.** ZIP içeriğini cPanel → Dosya Yöneticisi ile `public_html` altına (veya bir alt klasöre, örneğin `public_html/isnlexi`) çıkarın.
2. **Veritabanı oluşturun.** cPanel → MySQL Databases:
   - Veritabanı: örn. `kullanici_isnlexi`
   - Kullanıcı: örn. `kullanici_isn`
   - Kullanıcıya veritabanı üzerinde **ALL PRIVILEGES** yetkisi verin.
3. **İzinleri ayarlayın.** Klasörler `755`, dosyalar `644`. `uploads/` klasörü yazılabilir olmalıdır.
4. **Kurulumu çalıştırın.** Tarayıcıda `https://alanadiniz.com/install.php` adresini açın; veritabanı bilgilerini ve yönetici hesabını girin.
   Kurulum; tabloları oluşturur, A1 Almanca–Türkçe örnek içeriklerini (6 ünite, 64 kelime) yükler ve yönetici hesabınızı tanımlar.
5. **Kurulum dosyalarını kaldırın.** Kurulum tamamlandıktan sonra `install.php` ve `install.lock` dosyalarını sunucudan silin.
6. **Giriş yapın.** `login.php` üzerinden yönetici hesabıyla giriş yapın; yönetim paneli üst menüdeki **Yönetim** bağlantısındadır.

> PHP sürümünü cPanel → Select PHP Version bölümünden 8.0 veya üzerine ayarlayın.

### Demo hesapları

Kurulum sırasında iki hesap oluşturulur:

- Yönetici: kurulumda girdiğiniz e-posta ve şifre
- Demo kullanıcı: `demo@isn-lexi.local` / `demo1234`

Demo hesabı canlı ortamda pasifleştirmeniz veya silmeniz önerilir (Yönetim → Kullanıcılar).

## 3. Kullanıcı akışı

1. Kullanıcı kayıt olur ve A1 seviyesiyle başlar.
2. Panelde seviyeler, üniteler ve kişisel istatistikler görünür. Bir seviyenin kilidi, önceki seviyenin bitirme testi geçilmeden açılmaz.
3. **Öğren** ekranında kelime kartları çevrilerek çalışılır; “Biliyorum / Bilmiyorum” cevabı aralıklı tekrar verisini günceller.
4. **Antrenman** ekranında görsel eşleştirme, iki yönlü çeviri, dinleme, yazma ve artikel soruları sorulur.
5. **Tekrar** oturumu, zamanı gelen kelimeleri (en fazla 20) yeniden sunar.
6. **Test** ekranında ünite testi çözülür; ünite başarı barajını geçtiğinde tamamlanır. Tüm üniteler tamamlanınca seviye bitirme testi açılır; test geçilirse sonraki seviye açılır.
7. Panelde öğrenilen kelime, tekrar havuzu, günlük/haftalık çalışma ve test sonuçları izlenir.

## 4. Yönetim paneli

| Bölüm | İşlev |
| --- | --- |
| Genel bakış | Kullanıcı, kelime, ünite ve test özetleri |
| Kelimeler | Arama, seviye/ünite filtresi, ekleme, düzenleme, silme, görsel/ses yükleme |
| Üniteler | Ünite oluşturma, sıralama, başarı barajı ve silme |
| Seviyeler | Seviye tanımları, sıralama, başarı barajı, aktiflik |
| Diller | Dil ve dil çifti yönetimi (yeni kombinasyonların eklenmesi) |
| Toplu içe aktarma | CSV/Excel dışa aktarımıyla kelime yükleme, şablon indirme |
| Kullanıcılar | Kullanıcı listesi, öğrenme özetleri, aktiflik ve rol yönetimi |
| Ayarlar | Uygulama adı, destek e-postası, günlük hedef, oturum soru sayısı, kayıt açma/kapama |

### CSV biçimi

Noktalı virgül (`;`) ayraçlı, UTF-8 kodlamalı dosya kullanın. Başlık satırı:

```
seviye;unite;kelime;artikel;cogul;tur;ceviri;ornek_cumle;emoji
A1;Yiyecek ve İçecekler;Apfel;der;die Äpfel;noun;Elma;Ich esse einen Apfel.;🍎
```

`tur` değerleri: `noun`, `verb`, `adjective`, `adverb`, `phrase`, `other`. Var olmayan üniteler otomatik oluşturulur; aynı ünitedeki aynı kelime yeniden yüklenirse güncellenir.

## 5. Klasör yapısı

```
/
├── index.php               Tanıtım sayfası
├── login.php, register.php, logout.php
├── dashboard.php           Kullanıcı paneli
├── learn.php               Kelime kartları / tekrar oturumu
├── practice.php            Antrenman
├── test.php                Ünite ve seviye testleri
├── install.php             Kurulum sihirbazı
├── config.php              Kurulumla üretilir (paket içinde yer almaz)
├── api/progress.php        Kart ve antrenman sonuçlarını kaydeden uç nokta
├── admin/                  Yönetim paneli sayfaları
├── includes/               Çekirdek: bootstrap, auth, ilerleme, soru üretimi, yerleşim
├── assets/css, assets/js   Arayüz stilleri ve betikler
├── database/               Şema ve başlangıç içerikleri
└── uploads/                Görsel ve ses dosyaları
```

## 6. Güvenlik notları

- Tüm formlar CSRF token ile korunur; girişler `password_hash` / `password_verify` ile doğrulanır.
- Veritabanı erişimi hazırlıklı sorgular (PDO) ile yapılır.
- `.htaccess` dosyaları `config.php`, `includes/`, `database/` ve `install.*` erişimini kısıtlar; `uploads/` altında betik çalıştırılmasını engeller.
- Canlıya almadan önce: HTTPS etkinleştirin, yönetici şifresini güçlü tutun, demo hesabını kapatın, düzenli veritabanı yedeği alın.
- Yüklenen dosyalar yalnızca izin verilen uzantılarla (görsel/ses) kabul edilir ve 8 MB ile sınırlıdır.

## 7. Sonraki adımlar

- A2–C2 içeriklerinin CSV ile yüklenmesi ve her seviye için ünite planının tamamlanması
- İngilizce, Fransızca vb. dil çiftlerinin yönetim panelinden açılması
- E-posta doğrulama, şifre sıfırlama ve kurumsal kullanıcı grupları
- Ses dosyalarının stüdyo kayıtlarıyla değiştirilmesi (şu an tarayıcı konuşma sentezi yedeği kullanılır)
- İlk web sürümünün kabulünden sonra mobil uygulama (APK) dönüşümü

## 8. Sürüm

- Sürüm: 1.0 (web / cPanel)
- Tarih: Aralık 2026
- Geliştirme: ISN Bildungsakademie proje tanımı esas alınarak hazırlanmıştır.
