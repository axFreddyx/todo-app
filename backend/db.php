<?php
// db.php
// Conexión PDO a la base de datos
error_reporting(E_ALL & ~E_NOTICE & ~E_WARNING); // Ignora notices y warnings

$host = "localhost";
$db = "todo_app";   // Cambia al nombre de tu base
$user = "root";     // Cambia si es diferente
$pass = "root";    // Cambia si tienes otra contraseña

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$db;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Error de conexión a la base de datos']);
    exit;
}
