<?php
declare(strict_types=1);

$root = __DIR__;
$configFile = $root . '/config.php';
$lockFile = $root . '/install.lock';
$errors = [];
$done = false;

$defaults = [
    'db_host' => 'localhost',
    'db_name' => '',
    'db_user' => '',
    'db_pass' => '',
    'admin_name' => '',
    'admin_email' => '',
];

if (is_file($lockFile) && is_file($configFile)) {
    $done = true;
}

if (!$done && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = [];
    foreach ($defaults as $key => $value) {
        $data[$key] = trim((string) ($_POST[$key] ?? ''));
    }
    $adminPassword = (string) ($_POST['admin_password'] ?? '');
    $adminPassword2 = (string) ($_POST['admin_password2'] ?? '');

    if ($data['db_host'] === '' || $data['db_name'] === '' || $data['db_user'] === '') {
        $errors[] = 'Veritabanı sunucusu, veritabanı adı ve kullanıcı adı zorunludur.';
    }
    if ($data['admin_name'] === '' || !filter_var($data['admin_email'], FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Yönetici adı ve geçerli bir e-posta adresi girin.';
    }
    if (mb_strlen($adminPassword) < 8) {
        $errors[] = 'Yönetici şifresi en az 8 karakter olmalıdır.';
    }
    if ($adminPassword !== $adminPassword2) {
        $errors[] = 'Şifreler birbiriyle eşleşmiyor.';
    }

    if (!$errors) {
        try {
            $pdo = new PDO('mysql:host=' . $data['db_host'] . ';charset=utf8mb4', $data['db_user'], $data['db_pass'], [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
            try {
                $pdo->exec('CREATE DATABASE IF NOT EXISTS `' . str_replace('`', '', $data['db_name']) . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
            } catch (PDOException $ignored) {
                // cPanel'de veritabanı genellikle panelden oluşturulur; yoksa hata aşağıda raporlanır.
            }
            $pdo->exec('USE `' . str_replace('`', '', $data['db_name']) . '`');

            $schema = file_get_contents($root . '/database/schema.sql');
            if ($schema === false) {
                throw new RuntimeException('Şema dosyası okunamadı.');
            }
            $pdo->exec($schema);
            require_once $root . '/database/seed.php';
            seed_database($pdo, $data['admin_name'], $data['admin_email'], $adminPassword);

            $config = "<?php\n"
                . "// ISN Lexi yapılandırması – install.php tarafından üretildi.\n"
                . "define('DB_HOST', " . var_export($data['db_host'], true) . ");\n"
                . "define('DB_NAME', " . var_export($data['db_name'], true) . ");\n"
                . "define('DB_USER', " . var_export($data['db_user'], true) . ");\n"
                . "define('DB_PASS', " . var_export($data['db_pass'], true) . ");\n"
                . "define('APP_TIMEZONE', 'Europe/Berlin');\n"
                . "define('APP_DEBUG', false);\n"
                . "define('APP_NAME', 'ISN Lexi');\n";
            if (file_put_contents($configFile, $config) === false) {
                throw new RuntimeException('config.php yazılamadı. Klasör yazma iznini kontrol edin.');
            }
            file_put_contents($lockFile, date('c'));
            $done = true;
        } catch (Throwable $e) {
            $errors[] = 'Kurulum tamamlanamadı: ' . $e->getMessage();
        }
    }
    $defaults = array_merge($defaults, $data);
}
?>
<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ISN Lexi – Kurulum</title>
<style>
    :root { --navy:#0b2545; --blue:#1d4e89; --teal:#2a9d8f; --paper:#f6f8fb; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif; background:var(--paper); color:#16233a; }
    .wrap { max-width:620px; margin:48px auto; padding:0 20px; }
    .card { background:#fff; border:1px solid #e3e9f2; border-radius:16px; padding:32px; box-shadow:0 10px 30px rgba(11,37,69,.06); }
    h1 { margin:0 0 6px; font-size:26px; color:var(--navy); }
    .lead { color:#5b6b82; margin:0 0 24px; line-height:1.5; }
    label { display:block; font-size:13px; font-weight:600; margin:16px 0 6px; color:#33445c; }
    input { width:100%; padding:11px 13px; border:1px solid #cfd9e6; border-radius:9px; font-size:14px; }
    input:focus { outline:2px solid #bcd6f0; border-color:var(--blue); }
    .grid { display:grid; grid-template-columns:1fr 1fr; gap:0 16px; }
    button { margin-top:24px; width:100%; padding:13px; border:0; border-radius:10px; background:var(--blue); color:#fff; font-size:15px; font-weight:600; cursor:pointer; }
    button:hover { background:var(--navy); }
    .err { background:#fdecec; border:1px solid #f5c2c2; color:#8a1f1f; padding:12px 14px; border-radius:9px; margin-bottom:12px; font-size:14px; }
    .ok { background:#e9f7f1; border:1px solid #bfe6d5; color:#145c45; padding:14px; border-radius:9px; }
    .hint { font-size:12.5px; color:#6b7a90; margin-top:6px; }
    code { background:#eef3f9; padding:2px 6px; border-radius:5px; }
    a { color:var(--blue); }
    @media (max-width:560px) { .grid { grid-template-columns:1fr; } .card { padding:22px; } }
</style>
</head>
<body>
<div class="wrap">
    <div class="card">
        <?php if ($done): ?>
            <h1>Kurulum tamamlandı</h1>
            <p class="ok">ISN Lexi kurulumu başarıyla gerçekleştirildi. Güvenlik için <code>install.php</code> ve <code>install.lock</code> dosyalarını sunucudan silmeniz önerilir.</p>
            <p><a href="login.php">Yönetim girişine git →</a></p>
        <?php else: ?>
            <h1>ISN Lexi kurulumu</h1>
            <p class="lead">cPanel'de veritabanı ve kullanıcı bilgilerinizi girin. Veritabanını cPanel → MySQL Databases bölümünden önceden oluşturmanız gerekir.</p>
            <?php foreach ($errors as $error): ?>
                <div class="err"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
            <?php endforeach; ?>
            <form method="post" autocomplete="off">
                <div class="grid">
                    <div>
                        <label>Veritabanı sunucusu</label>
                        <input name="db_host" value="<?= htmlspecialchars($defaults['db_host']) ?>" required>
                    </div>
                    <div>
                        <label>Veritabanı adı</label>
                        <input name="db_name" value="<?= htmlspecialchars($defaults['db_name']) ?>" placeholder="kullanici_isnlexi" required>
                    </div>
                    <div>
                        <label>Veritabanı kullanıcısı</label>
                        <input name="db_user" value="<?= htmlspecialchars($defaults['db_user']) ?>" required>
                    </div>
                    <div>
                        <label>Veritabanı şifresi</label>
                        <input type="password" name="db_pass" value="<?= htmlspecialchars($defaults['db_pass']) ?>">
                    </div>
                </div>
                <label>Yönetici adı</label>
                <input name="admin_name" value="<?= htmlspecialchars($defaults['admin_name']) ?>" placeholder="Ad Soyad" required>
                <label>Yönetici e-posta</label>
                <input type="email" name="admin_email" value="<?= htmlspecialchars($defaults['admin_email']) ?>" required>
                <div class="grid">
                    <div>
                        <label>Yönetici şifresi</label>
                        <input type="password" name="admin_password" minlength="8" required>
                    </div>
                    <div>
                        <label>Şifre tekrar</label>
                        <input type="password" name="admin_password2" minlength="8" required>
                    </div>
                </div>
                <p class="hint">Kurulum; gerekli tabloları oluşturur, A1 Almanca–Türkçe örnek içeriklerini yükler ve yönetici hesabınızı tanımlar.</p>
                <button type="submit">Kurulumu başlat</button>
            </form>
        <?php endif; ?>
    </div>
</div>
</body>
</html>
