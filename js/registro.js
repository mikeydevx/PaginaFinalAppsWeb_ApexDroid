document.getElementById("formulario-registro").addEventListener("submit", function (evento) {
    evento.preventDefault();
    const usuario = document.getElementById("usuario").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const contrasena = document.getElementById("contrasena").value;
    if (!usuario || contrasena.length < 6) return alert("Escribe tu nombre y una contraseña de al menos 6 caracteres.");
    const cuentas = cuentasGuardadas();
    if (cuentas.find(c => c.email.toLowerCase() === email)) return alert("El correo ya está registrado.");
    cuentas.push({usuario: usuario, email: email, contrasena: contrasena, rol: "cliente"});
    if (guardarDatos("cuentas", cuentas)) {
        alert("Cuenta creada. Ya puedes iniciar sesión.");
        window.location.href = "inicio-sesion.html";
    }
});
