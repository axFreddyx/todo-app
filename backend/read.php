<?php
session_start();
header('Content-Type: application/json');
error_reporting(0);

require 'db.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode([]);  // Devuelve un array vacío
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT * FROM tasks WHERE user_id=? ORDER BY created_at DESC");
    $stmt->execute([$_SESSION['user_id']]);
    $tasks = $stmt->fetchAll();
    echo json_encode($tasks);
} catch (PDOException $e) {
    echo json_encode([]); // Nunca HTML
}