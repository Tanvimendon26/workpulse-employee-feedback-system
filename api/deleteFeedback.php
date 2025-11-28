<?php
require __DIR__ . '/db.php';
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid id']);
    exit;
}
$stmt = $pdo->prepare('DELETE FROM feedback WHERE id = ?');
$stmt->execute([$id]);
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
echo json_encode(['success' => true]);
?>
