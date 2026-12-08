<?php
require_once __DIR__ . '/includes/bootstrap.php';

if (current_user()) {
    redirect('dashboard.php');
}

$error = '';
$email = '';
$next = $_GET['next'] ?? ($_POST['next'] ?? 'dashboard.php');
if (!is_string($next) || !preg_match('#^[a-zA-Z0-9_\-./?=&%]+$#', $next) || str_contains($next, '//') || str_starts_with($next, 'http')) {
    $next = 'dashboard.php';
}

if (is_post()) {
    csrf_check();
    $email = trim((string) ($_POST['email'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');
    if ($email === '' || $password === '') {
        $error = 'E-posta ve şifre alanlarını doldurun.';
    } elseif (!attempt_login($email, $password)) {
        $error = 'E-posta adresi veya şifre hatalı.';
    } else {
        redirect($next);
    }
}
?>
<!doctype html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Giriş · <?= e(app_name()) ?></title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<div class="auth-page">
    <aside class="auth-aside">
        <a class="brand" href="index.php">
            <span class="brand-mark">L</span>
            <span><strong>ISN</strong> Lexi<small>Kelime öğrenme platformu</small></span>
        </a>
        <div>
            <h2>Kelimeler, düzenli tekrar ve ölçülebilir ilerlemeyle kalıcı hâle gelir.</h2>
            <p>ISN Lexi; kelime kartları, interaktif antrenmanlar ve aralıklı tekrar sistemiyle Almanca kelime dağarcığınızı sistematik biçimde geliştirmenizi sağlar.</p>
            <ul class="auth-points">
                <li><span class="tick">✓</span><span>A1–C2 seviyelerinde yapılandırılmış üniteler</span></li>
                <li><span class="tick">✓</span><span>Görsel, işitsel ve yazılı egzersiz türleri</span></li>
                <li><span class="tick">✓</span><span>Kişisel ilerleme ve tekrar takibi</span></li>
            </ul>
        </div>
        <span style="font-size:12px;color:#9fb3cd">© <?= date('Y') ?> ISN Bildungsakademie</span>
    </aside>
    <main class="auth-main">
        <div class="auth-card">
            <h1>Tekrar hoş geldiniz</h1>
            <p class="lead">Öğrenme profilinize erişmek için giriş yapın.</p>
            <?php if ($error): ?>
                <div class="alert alert-error"><?= e($error) ?></div>
            <?php endif; ?>
            <form method="post" novalidate>
                <?= csrf_field() ?>
                <input type="hidden" name="next" value="<?= e($next) ?>">
                <div class="form-row">
                    <label for="email">E-posta</label>
                    <input type="email" id="email" name="email" value="<?= e($email) ?>" autocomplete="email" required>
                </div>
                <div class="form-row">
                    <label for="password">Şifre</label>
                    <input type="password" id="password" name="password" autocomplete="current-password" required>
                </div>
                <button class="btn btn-primary btn-block btn-lg" type="submit">Giriş yap</button>
            </form>
            <p class="auth-foot">Hesabınız yok mu? <a href="register.php">Kayıt olun</a></p>
            <div class="demo-box"><strong>Demo hesabı:</strong> demo@isn-lexi.local / demo1234</div>
        </div>
    </main>
</div>
</body>
</html>
