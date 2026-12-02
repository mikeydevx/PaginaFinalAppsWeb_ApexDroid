const clienteConfiguracion = verificarAcceso();
if (clienteConfiguracion) {
    document.getElementById("metodo-preferido").value = clienteConfiguracion.metodoPago || "transferencia";
    document.getElementById("form-preferencia").addEventListener("submit", function (evento) {
        evento.preventDefault();
        const actual = verificarAcceso();
        if (!actual) return;
        const cuentas = cuentasGuardadas();
        cuentas.find(c => c.email === actual.email).metodoPago = document.getElementById("metodo-preferido").value;
        if (guardarDatos("cuentas", cuentas)) alert("Preferencia guardada.");
    });
    document.getElementById("form-contrasena").addEventListener("submit", function (evento) {
        evento.preventDefault();
        const actual = verificarAcceso();
        if (!actual) return;
        const anterior = document.getElementById("clave-actual").value;
        const nueva = document.getElementById("clave-nueva").value;
        const repetir = document.getElementById("clave-repetir").value;
        if (actual.contrasena !== anterior) return alert("La contraseña actual no coincide.");
        if (nueva.length < 6 || nueva !== repetir) return alert("La nueva contraseña debe tener al menos 6 caracteres y coincidir.");
        const cuentas = cuentasGuardadas();
        cuentas.find(c => c.email === actual.email).contrasena = nueva;
        if (guardarDatos("cuentas", cuentas)) {
            document.getElementById("form-contrasena").reset();
            alert("Contraseña actualizada.");
        }
    });
}
