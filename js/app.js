// app.js
import {
  addLocalTask,
  getPendingTasks,
  markTaskSynced,
  addUserOffline,
  loginUserOffline,
} from "./indexeddb.js";

const taskList = document.getElementById("taskList");

// UI Helper
function agregarTareaUI(task) {
  const li = document.createElement("li");
  li.textContent = task.description + " ";

  const editBtn = document.createElement("button");
  editBtn.textContent = "✏️";
  editBtn.addEventListener("click", () => editTask(task.id, task.description));
  li.appendChild(editBtn);

  const doneBtn = document.createElement("button");
  doneBtn.textContent = task.is_done == 0 ? "✔" : "✖";
  doneBtn.addEventListener("click", () =>
    updateTask(task.id, task.is_done || 0)
  );
  li.appendChild(doneBtn);

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "🗑";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));
  li.appendChild(deleteBtn);

  taskList.appendChild(li);
}

// Login / Register Offline
async function registerOffline(username, password) {
  try {
    const ok = await addUserOffline({ username, password });
    if (ok) alert("Registrado offline. Se sincronizará luego.");
    else alert("Usuario ya existe offline");
    return ok;
  } catch (err) {
    console.error("Error registrando offline:", err);
    alert("Error al registrar offline");
    return false;
  }
}

async function loginOffline(username, password) {
  if (!username || !password) return false;
  try {
    const success = await loginUserOffline(username, password);
    return success === true;
  } catch (err) {
    console.error("Error login offline:", err);
    return false;
  }
}

// CRUD Functions

async function updateTask(id, is_done) {
  try {
    await fetch("backend/update.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, is_done: is_done == 0 ? 1 : 0 }),
    });
    if (window.loadTasks) window.loadTasks();
  } catch (err) {
    console.error("Error actualizar tarea:", err);
  }
}

async function editTask(id, currentDescription) {
  const newDesc = prompt("Editar tarea:", currentDescription);
  if (!newDesc || !newDesc.trim()) return;
  try {
    await fetch("backend/update.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, description: newDesc.trim() }),
    });
    if (window.loadTasks) window.loadTasks();
  } catch (err) {
    console.error("Error editar tarea:", err);
  }
}

async function deleteTask(id) {
  try {
    await fetch("backend/delete.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (window.loadTasks) window.loadTasks();
  } catch (err) {
    console.error("Error eliminar tarea:", err);
  }
}

// Document Ready
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const taskForm = document.getElementById("taskForm");
  const logoutBtn = document.getElementById("logoutBtn");

  // LOGIN
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = loginForm.username.value.trim();
      const password = loginForm.password.value.trim();
      if (!username || !password) return alert("Rellena todos los campos");

      try {
        const res = await fetch("backend/login.php", {
          method: "POST",
          body: new FormData(loginForm),
        });
        const data = await res.json();
        if (data.success) window.location = "dashboard.php";
        else alert(data.message || "Usuario o contraseña incorrecta");
      } catch {
        const success = await loginOffline(username, password);
        if (success) window.location = "dashboard.php";
        else alert("Offline: Usuario o contraseña incorrecta");
      }
    });
  }

  // REGISTER
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = registerForm.username.value.trim();
      const password = registerForm.password.value.trim();
      if (!username || !password) return alert("Rellena todos los campos");

      try {
        const res = await fetch("backend/register.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });
        const data = await res.json();
        if (data.success) window.location = "index.php";
        else alert(data.message || "Error al registrar");
      } catch {
        const ok = await registerOffline(username, password);
        if (ok) window.location = "index.php"; // redirige al login
      }
    });
  }

  // LOAD TASKS
  const loadTasks = async () => {
    try {
      const res = await fetch("backend/read.php");
      let data = await res.json();
      if (!Array.isArray(data)) data = [];
      taskList.innerHTML = "";
      data.forEach((task) => agregarTareaUI(task));
    } catch {
      const offlineTasks = await getPendingTasks();
      taskList.innerHTML = "";
      offlineTasks.forEach((task) => agregarTareaUI(task));
    }
  };
  window.loadTasks = loadTasks;

  // CREATE TASK
  if (taskForm) {
    taskForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const description = document.getElementById("description").value.trim();
      if (!description) return alert("Debes escribir algo para crear la tarea");

      try {
        const res = await fetch("backend/create.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description }),
        });
        const data = await res.json();
        if (data.success) agregarTareaUI(data.task);
        else alert(data.message || "Error al crear tarea");
      } catch {
        await addLocalTask({ description, is_done: 0, synced: 0 });
        alert("Guardado offline. Se sincronizará cuando haya Internet.");
        agregarTareaUI({ description, id: Date.now(), is_done: 0 });
      } finally {
        taskForm.reset();
      }
    });
  }

  // LOGOUT
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
      try {
        await fetch("backend/logout.php");
      } finally {
        window.location = "index.php";
      }
    });
  }

  if (taskList) loadTasks();

  // SERVICE WORKER SYNC
  if ("serviceWorker" in navigator && "SyncManager" in window) {
    navigator.serviceWorker.ready.then((reg) =>
      reg.sync.register("sync-tasks")
    );
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data.action === "sync-tasks") loadTasks();
    });
  }
});

// Exponer funciones globales
window.editTask = editTask;
window.updateTask = updateTask;
window.deleteTask = deleteTask;

// Install Prompt
let deferredPrompt;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const installBtn = document.getElementById("installBtn");
  if (!installBtn) return;
  installBtn.style.display = "block";

  installBtn.addEventListener("click", async () => {
    installBtn.style.display = "none";
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response: ${outcome}`);
    deferredPrompt = null;
  });
});
