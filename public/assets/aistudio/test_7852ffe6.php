<?php
require_once __DIR__ . '/includes/bootstrap.php';
require_once __DIR__ . '/includes/questions.php';
$user = require_login();
$userId = (int) $user['id'];
$pair = selected_pair($userId);
$targetCode = $pair['target_code'] ?? 'tr';

$unitId = (int) ($_GET['unit'] ?? 0);
$levelId = (int) ($_GET['level'] ?? 0);
$unit = $unitId ? unit_by_id($unitId) : null;
$level = null;
if ($levelId) {
    $stmt = $pdo->prepare('SELECT * FROM levels WHERE id = ? AND is_active = 1');
    $stmt->execute([$levelId]);
    $level = $stmt->fetch() ?: null;
}

if (!$unit && !$level) {
    flash('error', 'Test için bir ünite veya seviye seçin.');
    redirect('dashboard.php');
}

$testType = $unit ? 'unit' : 'level';
$passPercent = (int) ($unit ? $unit['pass_percent'] : $level['pass_percent']);
$testTitle = $unit ? $unit['title'] . ' · Ünite testi' : $level['code'] . ' · Seviye bitirme testi';

// Erişim kontrolleri
if ($unit) {
    if (!level_unlocked($userId, (int) $unit['level_id'])) {
        flash('error', 'Bu üniteye erişim sağlanamadı.');
        redirect('dashboard.php');
    }
} else {
    if (!level_unlocked($userId, (int) $level['id'])) {
        flash('error', 'Bu seviyenin kilidi henüz açılmamış.');
        redirect('dashboard.php');
    }
    if (!level_ready_for_exam($userId, (int) $level['id'])) {
        flash('info', 'Seviye bitirme testi için önce tüm ünitelerin tamamlanması gerekir.');
        redirect('dashboard.php?level=' . (int) $level['id']);
    }
}

$errors = [];
$result = null;

if (is_post()) {
    csrf_check();
    $token = (string) ($_POST['test_token'] ?? '');
    $stored = $_SESSION['tests'][$token] ?? null;
    if (!$stored) {
        $errors[] = 'Test oturumunun süresi dolmuş. Lütfen testi yeniden başlatın.';
    } else {
        $correct = 0;
        $details = [];
        foreach ($stored['questions'] as $index => $question) {
            $given = trim((string) ($_POST['q' . $index] ?? ''));
            $isCorrect = $question['input']
                ? normalize_answer($given) === normalize_answer($question['answer'])
                : $given === $question['answer'];
            if ($isCorrect) { $correct++; }
            $details[] = [
                'prompt' => $question['prompt'],
                'given' => $given,
                'answer' => $question['answer'],
                'correct' => $isCorrect,
            ];
        }
        $total = count($stored['questions']);
        $percent = $total > 0 ? (int) round($correct / $total * 100) : 0;
        $passed = $percent >= (int) $stored['pass_percent'];

        $stmt = $pdo->prepare('INSERT INTO test_results (user_id, unit_id, level_id, test_type, score, total, percent, passed)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->execute([
            $userId,
            $stored['unit_id'] ?: null,
            $stored['level_id'] ?: null,
            $stored['type'],
            $correct,
            $total,
            $percent,
            $passed ? 1 : 0,
        ]);

        if ($stored['type'] === 'unit' && $stored['unit_id']) {
            $stmt = $pdo->prepare('INSERT INTO unit_progress (user_id, unit_id, best_score, completed_at)
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE best_score = GREATEST(best_score, VALUES(best_score)),
                completed_at = IF(completed_at IS NULL AND VALUES(completed_at) IS NOT NULL, VALUES(completed_at), completed_at)');
            $stmt->execute([$userId, (int) $stored['unit_id'], $percent, $passed ? date('Y-m-d H:i:s') : null]);
        }

        if ($stored['type'] === 'level' && $passed && $stored['level_id']) {
            $stmt = $pdo->prepare('SELECT id FROM levels WHERE is_active = 1 AND sort_order > (SELECT sort_order FROM levels WHERE id = ?) ORDER BY sort_order LIMIT 1');
            $stmt->execute([(int) $stored['level_id']]);
            $nextLevel = $stmt->fetchColumn();
            $stmt = $pdo->prepare('UPDATE users SET active_level_id = ? WHERE id = ?');
            $stmt->execute([$nextLevel ?: (int) $stored['level_id'], $userId]);
        }

        log_study($userId, $total, $correct, $total - $correct);
        unset($_SESSION['tests'][$token]);
        $result = [
            'correct' => $correct,
            'total' => $total,
            'percent' => $percent,
            'passed' => $passed,
            'details' => $details,
        ];
    }
}

// Test oturumu oluştur
$questions = [];
$token = '';
if (!$result && !is_post()) {
    if ($unit) {
        $words = question_pool((int) $unit['id'], $targetCode);
        $questions = build_questions($words, 10, ['de2tr', 'tr2de', 'spelling', 'article', 'listening']);
    } else {
        $stmt = $pdo->prepare('SELECT w.*, t.translation FROM words w
            JOIN units u ON u.id = w.unit_id AND u.level_id = ? AND u.is_active = 1
            JOIN languages l ON l.code = ?
            LEFT JOIN word_translations t ON t.word_id = w.id AND t.language_id = l.id
            WHERE w.is_active = 1 ORDER BY RAND() LIMIT 40');
        $stmt->execute([(int) $level['id'], $targetCode]);
        $questions = build_questions($stmt->fetchAll(), 12, ['de2tr', 'tr2de', 'spelling', 'article', 'listening']);
    }
    if (count($questions) < 2) {
        flash('error', 'Bu test için yeterli kelime bulunmuyor.');
        redirect('dashboard.php');
    }
    $token = bin2hex(random_bytes(16));
    $_SESSION['tests'][$token] = [
        'type' => $testType,
        'unit_id' => $unit ? (int) $unit['id'] : null,
        'level_id' => $level ? (int) $level['id'] : null,
        'pass_percent' => $passPercent,
        'questions' => $questions,
        'created_at' => time(),
    ];
    foreach ($_SESSION['tests'] as $key => $saved) {
        if (time() - (int) $saved['created_at'] > 7200) {
            unset($_SESSION['tests'][$key]);
        }
    }
}

$pageTitle = $testTitle;
$navActive = 'learn';
$assetBase = '';
$pageScripts = ['assets/js/test.js'];
require __DIR__ . '/includes/header.php';
?>
<div class="page">
    <div class="container-narrow">
        <div class="flex-between wrap-gap mb-2">
            <div>
                <a class="small" href="dashboard.php<?= $level ? '?level=' . (int) $level['id'] : '' ?>">← Panele dön</a>
                <h1 style="margin:6px 0 2px"><?= e($testTitle) ?></h1>
                <p class="small muted mb-0"><?= count($questions ?: ($result['details'] ?? [])) ?> soru · Başarı barajı %<?= $passPercent ?></p>
            </div>
            <?php if ($unit): ?>
                <a class="btn btn-outline btn-sm" href="practice.php?unit=<?= (int) $unit['id'] ?>">Antrenmana dön</a>
            <?php endif; ?>
        </div>

        <?php foreach ($errors as $error): ?>
            <div class="alert alert-error"><?= e($error) ?></div>
        <?php endforeach; ?>

        <?php if ($result): ?>
            <div class="card result-hero">
                <div style="font-size:44px"><?= $result['passed'] ? '🏆' : '📘' ?></div>
                <h2><?= $result['passed'] ? 'Tebrikler, testi geçtiniz.' : 'Testi henüz geçemediniz.' ?></h2>
                <div class="result-score"><?= (int) $result['correct'] ?><span> / <?= (int) $result['total'] ?></span></div>
                <p class="result-status">
                    Başarı oranınız <strong>%<?= (int) $result['percent'] ?></strong>.
                    <?= $result['passed'] ? '<span class="badge badge-teal">Başarılı</span>' : '<span class="badge badge-red">Başarı barajı %' . $passPercent . '</span>' ?>
                </p>
                <?php if ($testType === 'level' && $result['passed']): ?>
                    <p class="muted">Bir sonraki seviyenin kilidi açıldı. Panelden yeni seviyenize geçebilirsiniz.</p>
                <?php endif; ?>
                <div class="flex" style="justify-content:center;flex-wrap:wrap">
                    <?php if ($testType === 'level' && $result['passed']): ?>
                        <a class="btn btn-primary" href="dashboard.php">Yeni seviyeye git</a>
                    <?php else: ?>
                        <a class="btn btn-primary" href="test.php?<?= $unit ? 'unit=' . (int) $unit['id'] : 'level=' . (int) $level['id'] ?>">Testi yeniden çöz</a>
                        <a class="btn btn-outline" href="<?= $unit ? 'practice.php?unit=' . (int) $unit['id'] : 'dashboard.php?level=' . (int) $level['id'] ?>">Konuları tekrar et</a>
                    <?php endif; ?>
                    <a class="btn btn-ghost" href="dashboard.php">Panele dön</a>
                </div>
            </div>

            <div class="card mt-3">
                <h3>Cevapların özeti</h3>
                <div class="table-wrap">
                    <table class="table">
                        <thead><tr><th>Soru</th><th>Verdiğiniz cevap</th><th>Doğru cevap</th><th>Durum</th></tr></thead>
                        <tbody>
                        <?php foreach ($result['details'] as $detail): ?>
                            <tr>
                                <td><?= e($detail['prompt']) ?></td>
                                <td><?= $detail['given'] !== '' ? e($detail['given']) : '<span class="muted">—</span>' ?></td>
                                <td><?= e($detail['answer']) ?></td>
                                <td><?= $detail['correct'] ? '<span class="badge badge-teal">Doğru</span>' : '<span class="badge badge-red">Yanlış</span>' ?></td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        <?php else: ?>
            <form method="post" id="testForm" autocomplete="off">
                <?= csrf_field() ?>
                <input type="hidden" name="test_token" value="<?= e($token) ?>">
                <div class="quiz-top">
                    <div class="progress"><span id="testProgress" style="width:0%"></span></div>
                    <span class="quiz-counter" id="testCounter">1 / <?= count($questions) ?></span>
                </div>

                <?php foreach ($questions as $index => $question): ?>
                    <div class="card question-card test-question <?= $index === 0 ? '' : 'hidden' ?>" data-index="<?= $index ?>">
                        <div class="question-kicker">Soru <?= $index + 1 ?> · <?= e(['image' => 'Görsel', 'de2tr' => 'Almanca → Türkçe', 'tr2de' => 'Türkçe → Almanca', 'spelling' => 'Yazma', 'article' => 'Artikel', 'listening' => 'Dinleme'][$question['type']] ?? 'Kelime') ?></div>
                        <div class="question-text"><?= e($question['prompt']) ?></div>
                        <div class="question-sub"><?= e($question['sub']) ?></div>
                        <?php if ($question['type'] === 'listening' || !empty($question['audio'])): ?>
                            <button class="btn btn-outline btn-sm" type="button" data-speak="<?= e($question['word']) ?>">🔊 Telaffuzu dinle</button>
                        <?php endif; ?>
                        <?php if ($question['input']): ?>
                            <div class="quiz-input-row">
                                <input type="text" name="q<?= $index ?>" placeholder="Almanca karşılığını yazın" autocapitalize="off" spellcheck="false">
                            </div>
                        <?php else: ?>
                            <div class="options">
                                <?php foreach ($question['options'] as $optionIndex => $option): ?>
                                    <label class="option option-label">
                                        <input type="radio" name="q<?= $index ?>" value="<?= e($option) ?>">
                                        <span class="key"><?= chr(65 + $optionIndex) ?></span>
                                        <span><?= e($option) ?></span>
                                    </label>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                <?php endforeach; ?>

                <div class="quiz-footer">
                    <button class="btn btn-outline" type="button" id="testPrev" disabled>← Önceki</button>
                    <div class="flex">
                        <span class="small muted" id="testHint">Her soru için bir cevap seçin.</span>
                        <button class="btn btn-primary" type="button" id="testNext">Sonraki →</button>
                        <button class="btn btn-teal hidden" type="submit" id="testSubmit">Testi bitir</button>
                    </div>
                </div>
            </form>
        <?php endif; ?>
    </div>
</div>
<?php require __DIR__ . '/includes/footer.php'; ?>
