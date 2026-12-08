<?php
require_once __DIR__ . '/includes/bootstrap.php';

if (current_user()) {
    redirect('dashboard.php');
}
if (setting('registration_open', '1') !== '1') {
    flash('info', 'Yeni kayıtlar şu anda kapalıdır. Lütfen kurum yöneticinizle iletişime geçin.');
    redirect('login.php');
}

$error = '';
$name = '';
$email = '';

if (is_post()) {
    csrf_check();
    $name = trim((string) ($_POST['name'] ?? ''));
    $email = trim((string) ($_POST['email'] ?? ''));
    $password = (string) ($_POST['password'] ?? '');
    $password2 = (string) ($_POST['password2'] ?? '');
    try {
        if ($password !== $password2) {
            throw new RuntimeException('Şifreler birbiriyle eşleşmiyor.');
        }
        register_user($name, $email, $password);
        flash('success', 'Hesabınız oluşturuldu. Öğrenmeye hoş geldiniz.');
        redirect('dashboard.php');
    } catch (RuntimeException $e) {
        $error = $e->getMessage();
    }
}
?>
<!doctype html>
<html lang="tr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Kayıt · <?= e(app_name()) ?></title>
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
            <h2>Bugün başlayın, her gün birkaç dakikayla kelime dağarcığınızı büyütün.</h2>
            <p>Almanca–Türkçe A1 içerikleriyle başlayın; seviye testlerini geçtikçe yeni seviyelerin kilidi otomatik olarak açılır.</p>
            <ul class="auth-points">
                <li><span class="tick">✓</span><span>Kişisel öğrenme profili ve otomatik ilerleme kaydı</span></li>
                <li><span class="tick">✓</span><span>Yanlış cevaplanan kelimelerin tekrar havuzuna alınması</span></li>
                <li><span class="tick">✓</span><span>Günlük ve haftalık çalışma istatistikleri</span></li>
            </ul>
        </div>
        <span style="font-size:12px;color:#9fb3cd">© <?= date('Y') ?> ISN Bildungsakademie</span>
    </aside>
    <main class="auth-main">
        <div class="auth-card">
            <h1>Hesap oluşturun</h1>
            <p class="lead">Öğrenme profilinizi oluşturmak için bilgilerinizi girin.</p>
            <?php if ($error): ?>
                <div class="alert alert-error"><?= e($error) ?></div>
            <?php endif; ?>
            <form method="post" novalidate>
                <?= csrf_field() ?>
                <div class="form-row">
                    <label for="name">Ad Soyad</label>
                    <input type="text" id="name" name="name" value="<?= e($name) ?>" autocomplete="name" required>
                </div>
                <div class="form-row">
                    <label for="email">E-posta</label>
                    <input type="email" id="email" name="email" value="<?= e($email) ?>" autocomplete="email" required>
                </div>
                <div class="form-grid">
                    <div class="form-row">
                        <label for="password">Şifre</label>
                        <input type="password" id="password" name="password" minlength="8" autocomplete="new-password" required>
                    </div>
                    <div class="form-row">
                        <label for="password2">Şifre tekrar</label>
                        <input type="password" id="password2" name="password2" minlength="8" autocomplete="new-password" required>
                    </div>
                </div>
                <p class="form-hint">Şifreniz en az 8 karakter olmalıdır.</p>
                <button class="btn btn-primary btn-block btn-lg mt-2" type="submit">Kayıt ol</button>
            </form>
            <p class="auth-foot">Zaten hesabınız var mı? <a href="login.php">Giriş yapın</a></p>
        </div>
    </main>
</div>
</body>
</html>
