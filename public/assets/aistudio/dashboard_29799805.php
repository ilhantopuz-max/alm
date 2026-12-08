<?php
require_once __DIR__ . '/includes/bootstrap.php';
$user = require_login();
$userId = (int) $user['id'];

$pair = selected_pair($userId);
$stats = user_stats($userId);
$levels = levels_with_access($userId);
$activeLevelId = active_level_id($userId);

$selectedLevelId = (int) ($_GET['level'] ?? $activeLevelId);
$selectedLevel = null;
foreach ($levels as $level) {
    if ((int) $level['id'] === $selectedLevelId) {
        $selectedLevel = $level;
        break;
    }
}
if (!$selectedLevel || !$selectedLevel['unlocked']) {
    $selectedLevelId = (int) $activeLevelId;
    foreach ($levels as $level) {
        if ((int) $level['id'] === $selectedLevelId) {
            $selectedLevel = $level;
        }
    }
}
$units = $selectedLevel ? units_for_level($userId, (int) $selectedLevel['id'], $pair ? (int) $pair['id'] : null) : [];
$levelTotalWords = (int) ($selectedLevel['stats']['words_total'] ?? 0);
$levelLearned = (int) ($selectedLevel['stats']['words_learned'] ?? 0);
$levelPercent = (int) ($selectedLevel['stats']['percent'] ?? 0);
$completedUnits = 0;
foreach ($units as $unit) {
    if (!empty($unit['completed_at'])) {
        $completedUnits++;
    }
}
$ringRadius = 70;
$ringCircumference = 2 * M_PI * $ringRadius;
$ringOffset = $ringCircumference * (1 - $levelPercent / 100);
$maxWeek = max(1, ...array_column($stats['week'], 'words'));
$examReady = $selectedLevel ? level_ready_for_exam($userId, (int) $selectedLevel['id']) : false;

$pageTitle = 'Öğrenme paneli';
$navActive = 'dashboard';
$assetBase = '';
require __DIR__ . '/includes/header.php';
?>
<div class="page">
    <div class="container">
        <div class="welcome">
            <div>
                <h1>Merhaba, <?= e(explode(' ', trim($user['name']))[0]) ?></h1>
                <p><?= $pair ? e($pair['source_name'] . ' – ' . $pair['target_name']) : 'Almanca – Türkçe' ?> · Bugün hedefiniz <?= e(setting('daily_goal', '20')) ?> kelime</p>
            </div>
            <div class="flex wrap-gap">
                <?php if ($stats['due'] > 0): ?>
                    <a class="btn btn-teal" href="learn.php?mode=review">Tekrarı başlat <span class="badge" style="background:rgba(255,255,255,.2);color:#fff"><?= (int) $stats['due'] ?></span></a>
                <?php endif; ?>
                <a class="btn btn-outline" href="learn.php">Kelimelere göz at</a>
            </div>
        </div>

        <div class="stat-grid">
            <div class="stat">
                <div class="stat-label">Öğrenilen kelime</div>
                <div class="stat-value"><?= (int) $stats['learned'] ?> <small>kelime</small></div>
            </div>
            <div class="stat">
                <div class="stat-label">Tekrar havuzu</div>
                <div class="stat-value"><?= (int) $stats['review'] ?> <small>kelime</small></div>
            </div>
            <div class="stat">
                <div class="stat-label">Bugünkü çalışma</div>
                <div class="stat-value"><?= (int) $stats['today_words'] ?> <small>kelime</small></div>
            </div>
            <div class="stat">
                <div class="stat-label">Tamamlanan test</div>
                <div class="stat-value"><?= (int) $stats['tests'] ?> <small>test</small></div>
            </div>
        </div>

        <div class="split">
            <div>
                <div class="card mb-3">
                    <div class="card-header">
                        <h2>Seviyeler</h2>
                        <span class="small muted">GER / CEFR</span>
                    </div>
                    <div class="level-list">
                        <?php foreach ($levels as $level): ?>
                            <?php $isSelected = (int) $level['id'] === $selectedLevelId; ?>
                            <div class="level-card <?= $isSelected ? 'current' : '' ?> <?= !$level['unlocked'] ? 'locked' : '' ?>">
                                <div class="level-code"><?= e($level['code']) ?></div>
                                <div class="level-info">
                                    <h3><?= e($level['name']) ?>
                                        <?php if ($level['passed']): ?><span class="badge badge-teal">Geçildi</span><?php endif; ?>
                                        <?php if (!$level['unlocked']): ?><span class="badge">Kilitli</span><?php endif; ?>
                                    </h3>
                                    <p><?= (int) $level['stats']['words_learned'] ?> / <?= (int) $level['stats']['words_total'] ?> kelime · <?= (int) $level['stats']['units_completed'] ?> / <?= (int) $level['stats']['units_total'] ?> ünite</p>
                                    <div class="level-progress">
                                        <div class="progress"><span style="width:<?= (int) $level['stats']['percent'] ?>%"></span></div>
                                    </div>
                                </div>
                                <div class="level-meta">
                                    <?php if ($level['unlocked']): ?>
                                        <a class="btn btn-sm <?= $isSelected ? 'btn-primary' : 'btn-outline' ?>" href="dashboard.php?level=<?= (int) $level['id'] ?>"><?= $isSelected ? 'Seçili' : 'Aç' ?></a>
                                    <?php else: ?>
                                        <span class="small muted">Önceki seviye testini geçin</span>
                                    <?php endif; ?>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </div>

                <?php if ($selectedLevel): ?>
                    <div class="card" id="unitler">
                        <div class="card-header">
                            <div>
                                <h2><?= e($selectedLevel['code']) ?> üniteleri</h2>
                                <p class="small muted mb-0"><?= $completedUnits ?> / <?= count($units) ?> ünite tamamlandı</p>
                            </div>
                            <?php if ($examReady): ?>
                                <a class="btn btn-primary" href="test.php?level=<?= (int) $selectedLevel['id'] ?>">Seviye bitirme testi</a>
                            <?php elseif ($selectedLevel['passed']): ?>
                                <span class="badge badge-teal">Seviye tamamlandı</span>
                            <?php else: ?>
                                <span class="small muted">Tüm üniteler tamamlanınca sınav açılır</span>
                            <?php endif; ?>
                        </div>
                        <?php if (!$units): ?>
                            <div class="empty"><div class="big">🗂️</div>Bu seviye için henüz ünite tanımlanmamış.<br><span class="small">Yönetim panelinden içerik ekleyebilirsiniz.</span></div>
                        <?php else: ?>
                            <div class="unit-grid">
                                <?php foreach ($units as $unit): ?>
                                    <?php
                                    $wordCount = (int) $unit['word_count'];
                                    $learned = (int) $unit['learned_count'];
                                    $percent = $wordCount > 0 ? (int) round($learned / $wordCount * 100) : 0;
                                    ?>
                                    <div class="unit-card <?= !empty($unit['completed_at']) ? 'completed' : '' ?>">
                                        <div class="unit-top">
                                            <div class="unit-icon"><?= e($unit['icon'] ?: '📘') ?></div>
                                            <?php if (!empty($unit['completed_at'])): ?>
                                                <span class="badge badge-teal">Tamamlandı</span>
                                            <?php elseif (!empty($unit['practice_done'])): ?>
                                                <span class="badge badge-gold">Antrenman yapıldı</span>
                                            <?php else: ?>
                                                <span class="badge"><?= $wordCount ?> kelime</span>
                                            <?php endif; ?>
                                        </div>
                                        <h3><?= e($unit['title']) ?></h3>
                                        <div class="meta"><?= $learned ?> / <?= $wordCount ?> kelime öğrenildi</div>
                                        <div class="progress slim"><span style="width:<?= $percent ?>%"></span></div>
                                        <div class="actions">
                                            <a class="btn btn-sm btn-primary" href="learn.php?unit=<?= (int) $unit['id'] ?>">Öğren</a>
                                            <a class="btn btn-sm btn-outline" href="practice.php?unit=<?= (int) $unit['id'] ?>">Antrenman</a>
                                            <a class="btn btn-sm btn-ghost" href="test.php?unit=<?= (int) $unit['id'] ?>">Test</a>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            </div>
                        <?php endif; ?>
                    </div>
                <?php endif; ?>
            </div>

            <aside>
                <div class="card text-center mb-2">
                    <h3 class="mb-2">Seviye ilerlemesi</h3>
                    <div class="progress-ring">
                        <svg width="168" height="168" viewBox="0 0 168 168">
                            <circle class="ring-bg" cx="84" cy="84" r="<?= $ringRadius ?>" fill="none" stroke-width="12"></circle>
                            <circle class="ring-fg" cx="84" cy="84" r="<?= $ringRadius ?>" fill="none" stroke-width="12"
                                    stroke-dasharray="<?= round($ringCircumference, 1) ?>"
                                    stroke-dashoffset="<?= round($ringOffset, 1) ?>"></circle>
                        </svg>
                        <div class="ring-label">
                            <strong><?= $levelPercent ?>%</strong>
                            <span><?= e($selectedLevel['code'] ?? '') ?> · <?= $levelLearned ?> / <?= $levelTotalWords ?></span>
                        </div>
                    </div>
                    <p class="small muted mt-2 mb-0">Kelime öğrenme oranınız; tekrar sisteminde “öğrenildi” durumuna geçen kelimelere göre hesaplanır.</p>
                </div>

                <div class="card mb-2">
                    <div class="flex-between">
                        <h3 class="mb-0">Bu hafta</h3>
                        <span class="small muted"><?= (int) $stats['today_words'] ?> bugün</span>
                    </div>
                    <div class="week-chart">
                        <?php foreach ($stats['week'] as $day): ?>
                            <div class="week-bar">
                                <div class="bar-track">
                                    <div class="wk-bar <?= $day['words'] === 0 ? 'is-empty' : '' ?>" style="height:<?= $day['words'] > 0 ? max(6, (int) round($day['words'] / $maxWeek * 78)) : 5 ?>px"></div>
                                </div>
                                <span><?= e($day['label']) ?></span>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </div>

                <div class="card">
                    <h3>Tekrar durumu</h3>
                    <?php
                    $statusRows = [
                        ['Öğrenildi', $stats['learned'], 'badge-teal'],
                        ['Öğreniliyor', $stats['learning'], 'badge-navy'],
                        ['Tekrar edilmeli', $stats['review'], 'badge-red'],
                    ];
                    ?>
                    <?php foreach ($statusRows as $row): ?>
                        <div class="flex-between" style="padding:7px 0;border-bottom:1px solid #eef2f7">
                            <span class="small"><?= e($row[0]) ?></span>
                            <span class="badge <?= e($row[2]) ?>"><?= (int) $row[1] ?></span>
                        </div>
                    <?php endforeach; ?>
                    <a class="btn btn-teal btn-block mt-2" href="learn.php?mode=review" <?= $stats['due'] === 0 ? 'disabled' : '' ?>>Tekrar oturumu (<?= (int) $stats['due'] ?>)</a>
                </div>
            </aside>
        </div>
    </div>
</div>
<?php require __DIR__ . '/includes/footer.php'; ?>
