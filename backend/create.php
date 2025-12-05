<?php
// create.php
ob_start(); // Evita salida accidental
header('Content-Type: application/json; charset=utf-8');

// Ignora notices y warnings
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING);

// Inicia sesión solo si no está iniciada
if (session_status() == PHP_SESSION_NONE)
    session_start();

require 'db.php'; // Conexión PDO

// Verificar sesión
if (!isset($_SESSION['user_id']) || empty($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "No autorizado"]);
    exit;
}

// Leer JSON del request
$input_raw = file_get_contents("php://input");
$input = json_decode($input_raw, true);

// Validar descripción
$description = trim($input['description'] ?? '');
if (!$description) {
    echo json_encode(["success" => false, "message" => "Debes escribir una descripción"]);
    exit;
}

// Insertar en DB
try {
    $stmt = $pdo->prepare("INSERT INTO tasks (user_id, description, is_done, created_at) VALUES (?, ?, 0, NOW())");
    $stmt->execute([$_SESSION['user_id'], $description]);
    $lastId = $pdo->lastInsertId();

    echo json_encode([
        "success" => true,
        "task" => [
            "id" => $lastId,
            "description" => $description,
            "is_done" => 0
        ]
    ]);
} catch (PDOException $e) {
    echo json_encode(["success" => false, "message" => "Error al crear tarea"]);
}

ob_end_flush();
