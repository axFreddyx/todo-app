// Abrir IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("todo-db", 1);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("pending")) {
        db.createObjectStore("pending", { autoIncrement: true });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("Error abriendo IndexedDB");
  });
}

// Guardar tarea offline
async function savePending(task) {
  const db = await openDB();
  const tx = db.transaction("pending", "readwrite");
  tx.objectStore("pending").add(task);
}

// Obtener todas las tareas pendientes
async function getPending() {
  const db = await openDB();
  const tx = db.transaction("pending", "readonly");
  return tx.objectStore("pending").getAll();
}

// Borrar tareas pendientes cuando ya se sincronizaron
async function clearPending() {
  const db = await openDB();
  const tx = db.transaction("pending", "readwrite");
  tx.objectStore("pending").clear();
}
