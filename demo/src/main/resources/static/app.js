// =======================
// LOGIN
// =======================
function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (!username || !password) {
        alert("Completa ambos campos");
        return;
    }

    const auth = "Basic " + btoa(username + ":" + password);

    fetch("/api/usuarios", {
        method: "GET",
        headers: { "Authorization": auth }
    })
        .then(async (res) => {
            if (!res.ok) {
                const body = await res.text().catch(() => "");
                throw new Error(`HTTP ${res.status} ${res.statusText} | ${body}`);
            }
            return res.json();
        })
    .then(data => {
        const usuarioActual = data.find(u => u.username === username);
        if (!usuarioActual) throw new Error("Usuario no encontrado en la respuesta");
        sessionStorage.setItem("auth", auth);
        sessionStorage.setItem("user", username);
        sessionStorage.setItem("rol", usuarioActual.rol);
        window.location.href = "dashboard.html";
    })
    .catch(err => {
        alert(err.message);
        console.error(err);
    });
}

// =======================
// LOGOUT
// =======================
function logout() {
    sessionStorage.clear();
    window.location.href = "login.html";
}

// =======================
// REGISTRO (ADMIN)
// =======================
document.getElementById("registroForm")?.addEventListener("submit", function(e) {
    e.preventDefault();

    const usuario = {
        username: document.getElementById("username").value,
        password: document.getElementById("password").value,
        rol: document.getElementById("rol").value
    };

    const auth = sessionStorage.getItem("auth");

    fetch("/api/usuarios", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": auth 
        },
        body: JSON.stringify(usuario)
    })
    .then(res => {
        if (!res.ok) return res.json().then(err => { throw new Error(err || "Error al registrar"); });
        return res.json();
    })
    .then(data => {
        document.getElementById("mensaje").innerText = "Usuario registrado correctamente";
        cargarUsuarios();
    })
    .catch(err => {
        document.getElementById("mensaje").innerText = err.message;
        console.error(err);
    });
});

// =======================
// CARGAR USUARIOS
// =======================
function cargarUsuarios() {
    const auth = sessionStorage.getItem("auth");
    fetch("/api/usuarios", {
        method: "GET",
        headers: { "Authorization": auth }
    })
        .then(async res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
    .then(data => {
        const tabla = document.getElementById("tablaUsuarios");
        tabla.innerHTML = "<tr><th>ID</th><th>Usuario</th><th>Rol</th></tr>";
        data.forEach(u => {
            tabla.innerHTML += `<tr>
                <td>${u.id}</td>
                <td>${u.username}</td>
                <td>${u.rol}</td>
            </tr>`;
        });
    })
    .catch(err => console.error(err));
}

// =======================
// SUBIR ARCHIVO (ADMIN)
// =======================
function subirArchivo() {
    const archivoInput = document.getElementById("archivo");
    const file = archivoInput.files[0];

    if (!file) {
        alert("Selecciona un archivo");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const auth = sessionStorage.getItem("auth");

    fetch("/api/files/upload", {
        method: "POST",
        headers: { "Authorization": auth },
        body: formData
    })
    .then(res => res.text())
    .then(msg => {
        alert(msg);
        archivoInput.value = "";
    })
    .catch(err => {
        console.error(err);
        alert("Error al subir archivo");
    });
}

// =======================
// DESCARGA DE ARCHIVOS
// =======================
function cargarArchivos() {
    const lista = document.getElementById("listaArchivos");
    lista.innerHTML = "";

    const auth = sessionStorage.getItem("auth");

    fetch("/api/files", { headers: { "Authorization": auth } })
        .then(res => res.json())
        .then(data => {
            data.forEach(f => {
                lista.innerHTML += `<li>${f} <button onclick="descargarArchivo('${f}')">Descargar</button></li>`;
            });
        })
        .catch(err => {
            console.error(err);
            lista.innerHTML = "<li>Error al cargar archivos</li>";
        });
}

function descargarArchivo(nombreArchivo) {
    const auth = sessionStorage.getItem("auth");
    window.open(`/api/files/download/${nombreArchivo}`, "_blank");
}
// =======================
// Mostrar/Ocultar secciones según el menú
// =======================
function mostrarSeccion(seccion) {
    const secciones = {
        'registro': 'registroSection',
        'upload': 'uploadSection',
        'descargas': 'descargaSection',
        'usuarios': 'usuariosSection'
    };

    Object.values(secciones).forEach(id => {
        const elem = document.getElementById(id);
        if (elem) elem.style.display = 'none';
    });

    const seccionMostrar = document.getElementById(secciones[seccion]);
    if (seccionMostrar) seccionMostrar.style.display = 'block';

    if (seccion === 'descargas') cargarArchivos();
}
