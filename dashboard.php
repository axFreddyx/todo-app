<?php
error_reporting(0);
session_start();

if (!isset($_SESSION['user_id']))
    header("Location: index.php");
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - ToDo PWA</title>
    <link rel="stylesheet" href="css/styles.css">
</head>

<body>
    <div class="container">
        <h1>Mis Tareas</h1>
        <form id="taskForm">
            <input type="text" id="description" placeholder="Nueva tarea">
            <button type="submit">Agregar</button>
        </form>
        <ul id="taskList"></ul>
        <button id="logoutBtn">Cerrar sesión</button>
    </div>

    <script type="module" src="js/app.js"></script>
    <script>
        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('sw.js')
                .then(reg => console.log("Service Worker registrado", reg))
                .catch(err => console.log("Error SW", err));
        }
    </script>
</body>

</html>