<?php
require_once __DIR__ . '/includes/bootstrap.php';
$user = current_user();
if ($user) {
    redirect('dashboard.php');
}
$pair = $pdo->query('SELECT lp.label, s.flag AS sf, t.flag AS tf FROM language_pairs lp
    JOIN languages s ON s.id = lp.source_lang_id JOIN languages t ON t.id = lp.target_lang_id
    WHERE lp.is_active = 1 ORDER BY lp.id LIMIT 1')->fetch();
?>
<!doctype html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>ISN Lexi · Dijital Kelime Öğrenme Platformu</title>
    <meta name="description" content="Almanca kelime dağarcığınızı kelime kartları, interaktif antrenmanlar ve aralıklı tekrar sistemiyle sistematik biçimde geliştirin.">
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<header class="app-header">
    <div class="header-inner">
        <a class="brand" href="index.php">
            <span class="brand-mark">L</span>
            <span><strong>ISN</strong> Lexi<small>Kelime öğrenme platformu</small></span>
        </a>
        <div class="header-right">
            <a class="btn btn-outline btn-sm" href="login.php">Giriş</a>
            <a class="btn btn-primary btn-sm" href="register.php">Ücretsiz başla</a>
        </div>
    </div>
</header>

<section class="hero">
    <div class="container hero-grid">
        <div>
            <span class="badge badge-teal">GER / CEFR uyumlu · A1–C2</span>
            <h1 style="margin-top:14px">Kelime öğrenmeyi<br>düzenli ve ölçülebilir hâle getirin.</h1>
            <p class="lead">ISN Lexi; kelime kartları, interaktif antrenmanlar ve akıllı tekrar sistemiyle Almanca kelime dağarcığınızı kalıcı biçimde geliştirmenizi sağlar.</p>
            <div class="hero-actions">
                <a class="btn btn-primary btn-lg" href="register.php">Öğrenmeye başla</a>
                <a class="btn btn-outline btn-lg" href="login.php">Hesabıma giriş</a>
            </div>
            <p class="small muted mt-2"><?= $pair ? e(($pair['sf'] ?? '') . ' ' . $pair['label'] . ' ' . ($pair['tf'] ?? '')) : 'Almanca – Türkçe' ?> ile başlayın; yeni dil kombinasyonları yakında.</p>
        </div>
        <div class="hero-card" aria-hidden="true">
            <div class="preview-top"><span>A1 · Yiyecek ve İçecekler</span><span>4 / 12</span></div>
            <div class="preview-word">
                <div class="word"><span style="color:var(--teal)">der</span> Apfel</div>
                <div class="translation">🍎 Elma</div>
            </div>
            <div class="preview-options">
                <div class="ok">Elma ✓</div>
                <div>Armut</div>
                <div>Ekmek</div>
                <div>Peynir</div>
            </div>
            <div class="progress mt-2"><span style="width:35%"></span></div>
        </div>
    </div>
</section>

<section class="container" style="padding-bottom:56px">
    <div class="feature-grid">
        <div class="feature">
            <div class="fi">🗂️</div>
            <h3>Yapılandırılmış üniteler</h3>
            <p>Seviye ve konu bazlı üniteler; kelime kartları, artikel ve çoğul bilgisiyle birlikte.</p>
        </div>
        <div class="feature">
            <div class="fi">🎯</div>
            <h3>İnteraktif antrenman</h3>
            <p>Görsel eşleştirme, dinleme, yazma ve çeviri egzersizleriyle aktif pekiştirme.</p>
        </div>
        <div class="feature">
            <div class="fi">🔁</div>
            <h3>Akıllı tekrar</h3>
            <p>Zorlandığınız kelimeler daha sık, öğrendikleriniz uygun aralıklarla yeniden karşınıza gelir.</p>
        </div>
    </div>
</section>

<footer class="landing-footer">
    <div class="container flex-between wrap-gap">
        <span>© <?= date('Y') ?> ISN Bildungsakademie · ISN Lexi</span>
        <span>Kelime öğrenimi · Seviye testleri · İlerleme takibi</span>
    </div>
</footer>
</body>
</html>
