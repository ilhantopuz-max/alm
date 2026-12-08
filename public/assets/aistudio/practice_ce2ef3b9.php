<?php
require_once __DIR__ . '/includes/bootstrap.php';
require_once __DIR__ . '/includes/questions.php';
$user = require_login();
$userId = (int) $user['id'];
$pair = selected_pair($userId);

$unitId = (int) ($_GET['unit'] ?? 0);
$unit = $unitId ? unit_by_id($unitId) : null;
if (!$unit || !level_unlocked($userId, (int) $unit['level_id'])) {
    flash('error', 'Antrenman için geçerli bir ünite seçin.');
    redirect('dashboard.php');
}

$words = question_pool($unitId, $pair['target_code'] ?? 'tr');
if (count($words) < 2) {
    flash('error', 'Bu ünitede antrenman oluşturmak için yeterli kelime bulunmuyor.');
    redirect('dashboard.php');
}

$limit = max(4, (int) setting('session_size', '10'));
$questions = build_questions($words, $limit);

$pageTitle = $unit['title'] . ' · Antrenman';
$navActive = 'learn';
$assetBase = '';
$pageScripts = ['assets/js/practice.js'];
require __DIR__ . '/includes/header.php';
?>
<div class="page">
    <div class="container-narrow">
        <div class="flex-between wrap-gap mb-2">
            <div>
                <a class="small" href="dashboard.php">← Panele dön</a>
                <h1 style="margin:6px 0 2px"><?= e($unit['title']) ?> · Antrenman</h1>
                <p class="small muted mb-0"><?= e($unit['level_code']) ?> seviyesi · <?= count($questions) ?> soru · Başarı barajı %<?= (int) $unit['pass_percent'] ?></p>
            </div>
            <a class="btn btn-outline btn-sm" href="learn.php?unit=<?= (int) $unit['id'] ?>">Kartlara dön</a>
        </div>

        <div class="quiz-shell" id="quiz" data-mode="practice">
            <div class="quiz-top">
                <div class="progress"><span id="quizProgress" style="width:0%"></span></div>
                <span class="quiz-counter" id="quizCounter">1 / <?= count($questions) ?></span>
            </div>

            <div class="card question-card" id="questionCard">
                <div class="question-kicker" id="qKicker">Soru</div>
                <div class="question-text" id="qText">Yükleniyor…</div>
                <div class="question-sub" id="qSub"></div>
                <div class="quiz-image hidden" id="qImage"></div>
                <div class="options" id="qOptions"></div>
                <div class="quiz-input-row hidden" id="qInputRow">
                    <input type="text" id="qInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Almanca karşılığını yazın">
                    <button class="btn btn-primary" type="button" id="qSubmit">Kontrol et</button>
                </div>
                <div class="feedback" id="qFeedback"></div>
                <div class="quiz-footer">
                    <button class="btn btn-ghost" type="button" id="qSpeak">🔊 Telaffuz</button>
                    <button class="btn btn-primary hidden" type="button" id="qNext">Devam et →</button>
                </div>
            </div>

            <div class="card result-hero hidden" id="quizResult">
                <div style="font-size:44px">📊</div>
                <h2>Antrenman tamamlandı</h2>
                <div class="result-score"><span id="resCorrect">0</span><span> / <span id="resTotal">0</span></span></div>
                <p class="result-status" id="resStatus"></p>
                <div class="flex" style="justify-content:center;flex-wrap:wrap">
                    <a class="btn btn-primary" href="test.php?unit=<?= (int) $unit['id'] ?>">Ünite testine geç</a>
                    <a class="btn btn-outline" href="practice.php?unit=<?= (int) $unit['id'] ?>">Yeniden antrenman</a>
                    <a class="btn btn-ghost" href="dashboard.php">Panele dön</a>
                </div>
            </div>
        </div>
    </div>
</div>
<script>
window.ISN_QUIZ = <?= json_encode([
    'mode' => 'practice',
    'unitId' => (int) $unit['id'],
    'passPercent' => (int) $unit['pass_percent'],
    'questions' => $questions,
    'api' => 'api/progress.php',
    'csrf' => csrf_token(),
], JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
</script>
<?php require __DIR__ . '/includes/footer.php'; ?>
