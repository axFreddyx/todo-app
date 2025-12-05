<?php
session_start();
header('Content-Type: application/json');
require 'db.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "No autorizado"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
$id = $data['id'] ?? null;
$is_done = $data['is_done'] ?? null;
$description = trim($data['description'] ?? '');

try {
    if ($description) {
        $stmt = $pdo->prepare("UPDATE tasks SET description = ? WHERE id = ? AND user_id = ?");
        $stmt->execute([$description, $id, $_SESSION['user_id']]);
    } elseif ($is_done !== null) {
        $stmt = $pdo->prepare("UPDATE tasks SET is_done = ? WHERE id = ? AND user_id = ?");
        $stmt->execute([$is_done, $id, $_SESSION['user_id']]);
    }

    echo json_encode(["success" => true]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error al actualizar tarea"]);
}
