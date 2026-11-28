<?php
require_once __DIR__ . '/config.php';
$pdo = get_pdo();
$stmt = $pdo->query('SELECT name FROM custom_domains');
while($row = $stmt->fetch()) {
    echo $row['name'] . "\n";
}
