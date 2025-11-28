<?php
require __DIR__ . '/db.php';

// Enable logging for debugging
$logFile = __DIR__ . '/debug.log';
function logMsg($msg) {
    global $logFile;
    file_put_contents($logFile, '[' . date('Y-m-d H:i:s') . '] ' . $msg . "\n", FILE_APPEND);
}

logMsg('=== addFeedback.php request received ===');

$input = file_get_contents('php://input');
logMsg('Raw input: ' . substr($input, 0, 500));

$data = json_decode($input, true) ?: [];
logMsg('Decoded data: ' . json_encode($data));

$name = isset($data['name']) ? $data['name'] : '';
$department = isset($data['department']) ? $data['department'] : '';
$message = isset($data['message']) ? $data['message'] : '';
$rating = isset($data['rating']) ? (int)$data['rating'] : 0;
$date = isset($data['date']) ? $data['date'] : date('c');

logMsg("Extracted: name=$name, dept=$department, msg=$message, rating=$rating, date=$date");

if (!$name || !$department || !$message || !$rating) {
    logMsg("ERROR: Missing required fields - name:$name, dept:$department, msg:$message, rating:$rating");
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid payload: all fields required']);
    exit;
}

try {
    logMsg('Attempting INSERT into feedback table');
    $stmt = $pdo->prepare('INSERT INTO feedback (name, department, message, rating, date) VALUES (?, ?, ?, ?, ?)');
    $result = $stmt->execute([$name, $department, $message, $rating, $date]);
    logMsg("INSERT result: " . ($result ? 'success' : 'failed'));
    
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['success' => true]);
    logMsg('Response sent: success=true');
} catch (PDOException $e) {
    logMsg('DATABASE ERROR: ' . $e->getMessage());
    http_response_code(500);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}
?>
