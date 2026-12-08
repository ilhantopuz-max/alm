<?php
require_once __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$userId = (int) $user['id'];
$pair = selected_pair($userId);
$targetCode = $pair['target_code'] ?? 'tr';

$mode = ($_GET['mode'] ?? '') === 'review' ? 'review' : 'unit';
$unit = null;
$cards = [];
$sessionTitle = 'Kelime kartları';
$sessionSubtitle = '';

if ($mode === 'unit') {
    $unitId = (int) ($_GET['unit'] ?? 0);
    $unit = $unitId ? unit_by_id($unitId) : null;
    if (!$unit || !level_unlocked($userId, (int) $unit['level_id'])) {
        flash('error', 'Bu üniteye erişim sağlanamadı. Lütfen panelden bir ünite seçin.');
        redirect('dashboard.php');
    }
    $cards = words_for_unit($unitId, $targetCode);
    $sessionTitle = $unit['title'];
    $sessionSubtitle = $unit['level_code'] . ' seviyesi · ' . count($cards) . ' kelime';
} else {
    $stmt = $pdo->prepare('SELECT w.*, t.translation, u.title AS unit_title, l.code AS level_code
        FROM word_progress wp
        JOIN words w ON w.id = wp.word_id AND w.is_active = 1
        JOIN units u ON u.id = w.unit_id AND u.is_active = 1
        JOIN levels l ON l.id = u.level_id
        LEFT JOIN languages tl ON tl.code = ?
        LEFT JOIN word_translations t ON t.word_id = w.id AND t.language_id = tl.id
        WHERE wp.user_id = ? AND (wp.due_at IS NULL OR wp.due_at <= NOW()) AND wp.status <> "learned"
        ORDER BY wp.due_at ASC LIMIT 20');
    $stmt->execute([$targetCode, $userId]);
    $cards = $stmt->fetchAll();
    $sessionTitle = 'Tekrar oturumu';
    $sessionSubtitle = count($cards) . ' kelime tekrar bekliyor';
    if (!$cards) {
        flash('info', 'Şu anda tekrar bekleyen kelimeniz bulunmuyor. Yeni ünitelerden çalışmaya devam edebilirsiniz.');
        redirect('dashboard.php');
    }
}

$payload = [];
foreach ($cards as $card) {
    $payload[] = [
        'id' => (int) $card['id'],
        'word' => $card['word'],
        'article' => $card['article'],
        'plural' => $card['plural_form'],
        'type' => $card['word_type'],
        'translation' => $card['translation'] ?? '',
        'example' => $card['example_sentence'] ?? '',
        'emoji' => $card['emoji'] ?? '',
        'image' => public_upload_url($card['image_path'] ?? null),
        'audio' => public_upload_url($card['audio_path'] ?? null),
        'unit' => $card['unit_title'] ?? ($unit['title'] ?? ''),
    ];
}

$pageTitle = $sessionTitle . ' · Kelime kartları';
$navActive = 'learn';
$assetBase = '';
$pageScripts = ['assets/js/learn.js'];
require __DIR__ . '/includes/header.php';
?>
<div class="page">
    <div class="container-narrow">
        <div class="flex-between wrap-gap mb-2">
            <div>
                <a class="small" href="dashboard.php">← Panele dön</a>
                <h1 style="margin:6px 0 2px"><?= e($sessionTitle) ?></h1>
                <p class="small muted mb-0"><?= e($sessionSubtitle) ?></p>
            </div>
            <?php if ($unit): ?>
                <a class="btn btn-outline btn-sm" href="practice.php?unit=<?= (int) $unit['id'] ?>">Antrenmana geç</a>
            <?php endif; ?>
        </div>

        <div class="flash-wrap">
            <div class="flash-meta">
                <span id="flashCounter">1 / <?= count($payload) ?></span>
                <span>Kartı çevirmek için üzerine dokunun</span>
            </div>
            <div class="progress mb-2"><span id="flashProgress" style="width:0%"></span></div>

            <div class="flash-scene">
                <div class="flashcard" id="flashcard" tabindex="0" role="button" aria-label="Kartı çevir">
                    <div class="flash-face front">
                        <span class="flash-level" id="flashUnit"><?= e($sessionSubtitle) ?></span>
                        <div class="flash-emoji" id="flashEmoji">📘</div>
                        <div class="flash-word" id="flashWord">—</div>
                        <div class="flash-hint">Anlamını görmek için karta dokunun</div>
                    </div>
                    <div class="flash-face back">
                        <span class="flash-level">Karşılığı</span>
                        <div class="flash-translation" id="flashTranslation">—</div>
                        <div class="small muted" id="flashPlural"></div>
                        <div class="flash-example" id="flashExample"></div>
                        <div class="flash-hint">Tekrar karta dokunarak kelimeye dönebilirsiniz</div>
                    </div>
                </div>
            </div>

            <div class="flash-toolbar">
                <button class="icon-btn" type="button" id="speakWord" title="Telaffuzu dinle">🔊</button>
                <button class="icon-btn" type="button" id="flipCard" title="Kartı çevir">↻</button>
            </div>

            <div class="flash-actions" id="flashActions" hidden>
                <button class="btn btn-danger btn-lg" type="button" id="btnWrong">Bilmiyorum</button>
                <button class="btn btn-teal btn-lg" type="button" id="btnCorrect">Biliyorum</button>
            </div>

            <div class="card text-center mt-3 hidden" id="sessionDone">
                <div style="font-size:44px">🎉</div>
                <h2>Oturum tamamlandı</h2>
                <p class="muted">Bu oturumda <strong id="doneTotal">0</strong> kelime çalıştınız.</p>
                <div class="stat-grid" style="grid-template-columns:1fr 1fr;max-width:380px;margin:0 auto 18px">
                    <div class="stat"><div class="stat-label">Biliyorum</div><div class="stat-value" id="doneCorrect">0</div></div>
                    <div class="stat"><div class="stat-label">Bilmiyorum</div><div class="stat-value" id="doneWrong">0</div></div>
                </div>
                <div class="flex" style="justify-content:center;flex-wrap:wrap">
                    <?php if ($unit): ?>
                        <a class="btn btn-primary" href="practice.php?unit=<?= (int) $unit['id'] ?>">Antrenmana geç</a>
                        <a class="btn btn-outline" href="learn.php?unit=<?= (int) $unit['id'] ?>">Tekrar çalış</a>
                    <?php else: ?>
                        <a class="btn btn-primary" href="learn.php?mode=review">Yeni tekrar oturumu</a>
                    <?php endif; ?>
                    <a class="btn btn-ghost" href="dashboard.php">Panele dön</a>
                </div>
            </div>
        </div>
    </div>
</div>
<script>
window.ISN_LEARN = <?= json_encode([
    'cards' => $payload,
    'mode' => $mode,
    'unitId' => $unit ? (int) $unit['id'] : null,
    'api' => 'api/progress.php',
    'csrf' => csrf_token(),
], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
</script>
<?php require __DIR__ . '/includes/footer.php'; ?>
