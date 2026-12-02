const clienteDireccion = verificarAcceso("cliente");
const camposDireccion = ["nombre", "telefono", "calle", "numero", "interior", "colonia", "codigo-postal", "ciudad", "estado", "referencias"];
if (clienteDireccion) {
    const direccion = clienteDireccion.direccionEntrega || {};
    camposDireccion.forEach(id => {
        const campo = id === "codigo-postal" ? "codigoPostal" : id;
        document.getElementById(id).value = direccion[campo] || "";
    });
    document.getElementById("btnContinuarPago").classList.toggle("d-none", !direccionValida(direccion));
    // Si editamos la direccion, primero hay que volver a guardarla.
    document.getElementById("form-direccion").addEventListener("input", function () {
        document.getElementById("btnContinuarPago").classList.add("d-none");
    });
    document.getElementById("form-direccion").addEventListener("submit", function (evento) {
        evento.preventDefault();
        const actual = verificarAcceso("cliente");
        if (!actual) return;
        const nueva = {};
        camposDireccion.forEach(id => {
            nueva[id === "codigo-postal" ? "codigoPostal" : id] = document.getElementById(id).value.trim();
        });
        if (!direccionValida(nueva)) return alert("Completa los datos; el teléfono debe tener 10 dígitos y el código postal 5.");
        const cuentas = cuentasGuardadas();
        cuentas.find(c => c.email.toLowerCase() === actual.email.toLowerCase()).direccionEntrega = nueva;
        if (guardarDatos("cuentas", cuentas)) {
            document.getElementById("btnContinuarPago").classList.remove("d-none");
            alert("Dirección guardada.");
        }
    });
}
