const clienteCuenta = verificarAcceso();
document.querySelectorAll(".card-opcion").forEach(opcion => {
    opcion.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            opcion.click();
        }
    });
});
if (clienteCuenta) {
    document.getElementById("nombre-usuario").textContent = clienteCuenta.usuario;
    document.getElementById("correo-usuario").textContent = clienteCuenta.email;
    document.getElementById("campo-nombre").value = clienteCuenta.usuario;
    document.getElementById("campo-correo").value = clienteCuenta.email;
    document.getElementById("campo-telefono").value = clienteCuenta.telefono || "";
    if (clienteCuenta.rol === "administrador") document.getElementById("opcion-administracion").hidden = false;
    document.getElementById("form-cuenta").addEventListener("submit", function (evento) {
        evento.preventDefault();
        const actual = verificarAcceso();
        if (!actual) return;
        const nombre = document.getElementById("campo-nombre").value.trim();
        const telefono = document.getElementById("campo-telefono").value.trim();
        if (!nombre || (telefono && !/^\d{10}$/.test(telefono))) return alert("Revisa el nombre y el teléfono de 10 dígitos.");
        const cuentas = cuentasGuardadas();
        const cuenta = cuentas.find(c => c.email.toLowerCase() === actual.email.toLowerCase());
        cuenta.usuario = nombre;
        cuenta.telefono = telefono;
        if (guardarDatos("cuentas", cuentas)) {
            sessionStorage.setItem("sesionActiva", JSON.stringify({usuario:nombre, email:cuenta.email, rol:cuenta.rol}));
            document.getElementById("nombre-usuario").textContent = nombre;
            alert("Cambios guardados.");
        }
    });
}
