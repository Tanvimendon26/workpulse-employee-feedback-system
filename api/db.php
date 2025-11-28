<?php
$DB_HOST = getenv('DB_HOST') ?: 'localhost';
$DB_NAME = getenv('DB_NAME') ?: 'workpulse';
$DB_USER = getenv('DB_USER') ?: 'root';
$DB_PASS = getenv('DB_PASS') ?: '';
$CHARSET = 'utf8mb4';

try {
    $pdo = new PDO("mysql:host={$DB_HOST};charset={$CHARSET}", $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$DB_NAME}` CHARACTER SET {$CHARSET} COLLATE {$CHARSET}_general_ci");
    $pdo->exec("USE `{$DB_NAME}`");

    $pdo->exec('CREATE TABLE IF NOT EXISTS feedback (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name TEXT,
        department TEXT,
        message TEXT,
        rating INT,
        date TEXT
    )');
    $pdo->exec('CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE,
        password VARCHAR(255),
        userType VARCHAR(50)
    )');
} catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['success' => false, 'error' => 'DB connection failed', 'details' => $e->getMessage()]);
    exit;
}
?>
