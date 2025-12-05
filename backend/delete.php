<?php
error_reporting(0);
session_start();
header('Content-Type: application/json');

require 'db.php';

if (!isset($_SESSION['user_id']))
    die("No autorizado");

$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;

if ($id !== null) {
    $stmt = $pdo->prepare("DELETE FROM tasks WHERE id=? AND user_id=?");
    $stmt->execute([$id, $_SESSION['user_id']]);
    echo json_encode(["status" => "ok"]);
} else {
    echo json_encode(["status" => "error"]);
}