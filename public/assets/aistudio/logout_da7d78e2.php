<?php
require_once __DIR__ . '/includes/bootstrap.php';

$token = $_GET['token'] ?? '';
if (is_string($token) && hash_equals($_SESSION['csrf'] ?? '', $token)) {
    logout_user();
}
redirect('login.php');
