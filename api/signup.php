<?php
require __DIR__ . '/db.php';
$input = file_get_contents('php://input');
$data = json_decode($input, true) ?: [];
$username = isset($data['username']) ? trim($data['username']) : '';
$password = isset($data['password']) ? $data['password'] : '';
$userType = isset($data['userType']) ? trim($data['userType']) : '';
if ($username === '' || $password === '' || $userType === '') {
    http_response_code(400);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['success' => false, 'error' => 'Invalid payload']);
    exit;
}
$stmt = $pdo->prepare('SELECT id FROM users WHERE username = ? LIMIT 1');
$stmt->execute([$username]);
$exists = $stmt->fetch();
if ($exists) {
    http_response_code(409);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['success' => false, 'error' => 'Username exists']);
    exit;
}

// Hash password using bcrypt (PHP 5.5+)
$hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => 10]);

$stmt = $pdo->prepare('INSERT INTO users (username, password, userType) VALUES (?, ?, ?)');
$stmt->execute([$username, $hashedPassword, $userType]);
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
echo json_encode(['success' => true]);
?>
