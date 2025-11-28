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
// First, fetch user by username and userType
$stmt = $pdo->prepare('SELECT id, password FROM users WHERE username = ? AND userType = ? LIMIT 1');
$stmt->execute([$username, $userType]);
$user = $stmt->fetch();

// Verify password using bcrypt comparison
if (!$user || !password_verify($password, $user['password'])) {
    http_response_code(401);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['success' => false, 'error' => 'Invalid credentials']);
    exit;
}
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
echo json_encode(['username' => $username, 'userType' => $userType]);
?>
