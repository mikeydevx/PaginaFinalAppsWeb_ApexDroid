document.getElementById("formulario-inicio-sesion").addEventListener("submit", function (evento) {
    evento.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const contrasena = document.getElementById("password").value;
    const cuenta = cuentasGuardadas().find(c => c.email.toLowerCase() === email && c.contrasena === contrasena);
    if (!cuenta) return alert("El correo o la contraseña son incorrectos.");
    // En la sesion solo necesitamos los datos basicos.
    sessionStorage.setItem("sesionActiva", JSON.stringify({usuario: cuenta.usuario, email: cuenta.email, rol: cuenta.rol}));
    window.location.href = cuenta.rol === "administrador" ? "ventanas/admin.html" : "index.html";
});
