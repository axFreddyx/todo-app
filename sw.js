const CACHE_NAME = "todo-cache-v2";
const assets = [
  "/", // importante
  "css/styles.css",
  "js/app.js",
  "js/indexeddb.js",
  "sw.js",
  "manifest.json",
  "icons/icono1.png",
  "icons/icono2.png",
];

// INSTALAR SW Y CACHEAR ARCHIVOS
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(assets))
      .then(() => self.skipWaiting())
  );
});

// ACTIVAR SW Y BORRAR CACHES VIEJOS
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
  );
  self.clients.claim();
});

// INTERCEPTAR FETCH (offline first)
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/index.php"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// BACKGROUND SYNC
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-tasks") {
    event.waitUntil(sendPendingTasks());
  }
});

// FUNCIONES DE SINCRONIZACIÓN
async function sendPendingTasks() {
  const db = await openDB();

  // Obtener tareas pendientes
  const tasks = await new Promise((resolve, reject) => {
    const tx = db.transaction("tasks", "readonly");
    const store = tx.objectStore("tasks");
    const idx = store.index("synced");
    const req = idx.getAll(0); // obtener todas las tareas con synced = 0
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });

  // Si no hay tareas, salir
  if (!tasks || !tasks.length) return;

  // Enviar cada tarea al backend
  for (let t of tasks) {
    try {
      const res = await fetch("backend/create.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: t.description }),
      });
      const data = await res.json();
      if (data.success) {
        const tx2 = db.transaction("tasks", "readwrite");
        const store2 = tx2.objectStore("tasks");
        t.synced = 1;
        if (data.task?.id) t.remote_id = data.task.id;
        store2.put(t);
      }
    } catch {
      console.log("Aún sin Internet, pendiente...");
    }
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("todo_pwa_db", 2);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains("tasks")) {
        const store = db.createObjectStore("tasks", {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("synced", "synced", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("No se pudo abrir IndexedDB");
  });
}
