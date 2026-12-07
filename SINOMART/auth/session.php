<?php
declare(strict_types=1);
require __DIR__ . '/config.php';
authHeaders();
secureSession();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

$auth = !empty($_SESSION['user_id']);
echo json_encode([
    'authenticated' => $auth,
    'name' => $auth ? ($_SESSION['user_name'] ?? '') : '',
]);
