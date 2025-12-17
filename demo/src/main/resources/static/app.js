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
        headers: { "Authorization": auth }
    })
    .then(res => {
        if (!res.ok) throw new Error("Credenciales incorrectas");
        return res.json();
    })
    .then(data => {
        const usuario = data.find(u => u.username === username);
        if (!usuario) throw new Error("Usuario no encontrado");

        sessionStorage.setItem("auth", auth);
        sessionStorage.setItem("user", username);
        sessionStorage.setItem("rol", usuario.rol);

        window.location.href = "dashboard.html";
    })
    .catch(err => alert(err.message));
}

// =======================
// LOGOUT
// =======================
function logout() {
    sessionStorage.clear();
    window.location.href = "login.html";
}

// =======================
// INICIALIZAR DASHBOARD
// =======================
function inicializarDashboard() {
    const user = sessionStorage.getItem("user");
    const rol = sessionStorage.getItem("rol");

    if (!user || !rol) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("usuarioActual").innerText = user;

    if (rol !== "ROLE_ADMIN") {
        document.getElementById("menu-registro").style.display = "none";
        document.getElementById("menu-upload").style.display = "none";
        document.getElementById("accionesHeader").style.display = "none";
    }

    mostrarSeccion("usuarios");
    cargarUsuarios();
}

// =======================
// MOSTRAR SECCIONES
// =======================
function mostrarSeccion(seccion) {
    const secciones = {
        usuarios: "usuariosSection",
        registro: "registroSection",
        upload: "uploadSection",
        descargas: "descargaSection"
    };

    Object.values(secciones).forEach(id => {
        document.getElementById(id).style.display = "none";
    });

    document.getElementById(secciones[seccion]).style.display = "block";

    if (seccion === "usuarios") cargarUsuarios();
    if (seccion === "descargas") cargarArchivos();
}

// =======================
// REGISTRAR USUARIO (ADMIN)
// =======================
document.getElementById("registroForm")?.addEventListener("submit", e => {
    e.preventDefault();

    const usuario = {
        username: username.value,
        password: password.value,
        rol: rol.value
    };

    fetch("/api/usuarios", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": sessionStorage.getItem("auth")
        },
        body: JSON.stringify(usuario)
    })
    .then(res => res.json())
    .then(() => {
        mensaje.innerText = "Usuario registrado correctamente";
        cargarUsuarios();
    })
    .catch(() => mensaje.innerText = "Error al registrar");
});

// =======================
// CARGAR USUARIOS
// =======================
function cargarUsuarios() {
    fetch("/api/usuarios", {
        headers: { "Authorization": sessionStorage.getItem("auth") }
    })
    .then(res => res.json())
    .then(data => {
        const tbody = document.querySelector("#tablaUsuarios tbody");
        tbody.innerHTML = "";

        const rolActual = sessionStorage.getItem("rol");

        data.forEach(u => {
            let acciones = "";

            if (rolActual === "ROLE_ADMIN") {
                acciones = `
                    <button onclick="editarUsuario(${u.id}, '${u.username}', '${u.rol}')">Editar</button>
                    <button onclick="eliminarUsuario(${u.id})">Eliminar</button>
                `;
            }

            tbody.innerHTML += `
                <tr>
                    <td>${u.id}</td>
                    <td>${u.username}</td>
                    <td>${u.rol}</td>
                    <td>${acciones}</td>
                </tr>
            `;
        });
    });
}

// =======================
// EDITAR USUARIO
// =======================
function editarUsuario(id, username, rol) {
    const nuevoUsername = prompt("Nuevo username:", username);
    const nuevoRol = prompt("Nuevo rol:", rol);

    if (!nuevoUsername || !nuevoRol) return;

    fetch(`/api/usuarios/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": sessionStorage.getItem("auth")
        },
        body: JSON.stringify({ username: nuevoUsername, rol: nuevoRol })
    })
    .then(() => cargarUsuarios());
}

// =======================
// ELIMINAR USUARIO
// =======================
function eliminarUsuario(id) {
    if (!confirm("¿Eliminar usuario?")) return;

    fetch(`/api/usuarios/${id}`, {
        method: "DELETE",
        headers: { "Authorization": sessionStorage.getItem("auth") }
    })
    .then(() => cargarUsuarios());
}

// =======================
// SUBIR ARCHIVO
// =======================
function subirArchivo() {
    const file = archivo.files[0];
    if (!file) return alert("Selecciona un archivo");

    const formData = new FormData();
    formData.append("file", file);

    fetch("/api/files/upload", {
        method: "POST",
        headers: { "Authorization": sessionStorage.getItem("auth") },
        body: formData
    })
    .then(res => res.text())
    .then(alert);
}

// =======================
// ARCHIVOS
// =======================
function cargarArchivos() {
    fetch("/api/files", {
        headers: { "Authorization": sessionStorage.getItem("auth") }
    })
    .then(res => res.json())
    .then(data => {
        listaArchivos.innerHTML = "";
        data.forEach(f => {
            listaArchivos.innerHTML += `
                <li>${f}
                    <button onclick="descargarArchivo('${f}')">Descargar</button>
                </li>`;
        });
    });
}

function descargarArchivo(nombre) {
    window.open(`/api/files/download/${nombre}`, "_blank");
}
