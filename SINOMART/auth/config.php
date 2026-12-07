<?php
declare(strict_types=1);

$localConfig = __DIR__ . '/config.local.php';
$config = file_exists($localConfig) ? (require $localConfig) : [];

$dbHost = getenv('SINOMART_DB_HOST') ?: ($config['db']['host'] ?? '127.0.0.1');
$dbName = getenv('SINOMART_DB_NAME') ?: ($config['db']['name'] ?? 'sinomart');
$dbUser = getenv('SINOMART_DB_USER') ?: ($config['db']['user'] ?? 'root');
$dbPass = getenv('SINOMART_DB_PASS') ?: ($config['db']['pass'] ?? '');
$dbPort = getenv('SINOMART_DB_PORT') ?: ($config['db']['port'] ?? '3306');
$appUrl = rtrim(getenv('SINOMART_APP_URL') ?: ($config['app_url'] ?? 'http://localhost/SINOMART'), '/');
$resetEmailEnabled = filter_var(getenv('SINOMART_RESET_EMAIL') ?: ($config['reset_email_enabled'] ?? false), FILTER_VALIDATE_BOOLEAN);
$mailFrom = getenv('SINOMART_MAIL_FROM') ?: ($config['mail_from'] ?? 'no-reply@localhost');
$mailFromName = getenv('SINOMART_MAIL_FROM_NAME') ?: ($config['mail_from_name'] ?? 'SinoMart');
$googleConfigured = (bool)(getenv('GOOGLE_CLIENT_ID') && getenv('GOOGLE_CLIENT_SECRET'));
$facebookConfigured = (bool)(getenv('FACEBOOK_APP_ID') && getenv('FACEBOOK_APP_SECRET'));

function authDsn(string $host, string $port, string $name): string {
    return "mysql:host={$host};port={$port};dbname={$name};charset=utf8mb4";
}

function authHeaders(): void {
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
}

function secureSession(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function csrfToken(): string {
    secureSession();
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function verifyCsrf(?string $token): bool {
    secureSession();
    return is_string($token) && isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

function e(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}
