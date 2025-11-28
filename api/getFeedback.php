<?php
require __DIR__ . '/db.php';
$rows = [];
$stmt = $pdo->query('SELECT id, name, department, message, rating, date FROM feedback ORDER BY date DESC');
while ($r = $stmt->fetch(PDO::FETCH_ASSOC)) { $rows[] = $r; }
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
echo json_encode($rows);
?>
