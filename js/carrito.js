const clienteCarrito = verificarAcceso("cliente");
function mostrarCarrito() {
    if (!clienteCarrito) return;
    const carrito = carritoGuardado();
    const lista = document.getElementById("lista-productos");
    lista.innerHTML = "";
    let subtotal = 0;
    let valido = carrito.length > 0;
    carrito.forEach((item, indice) => {
        const producto = productoPorId(item.id);
        const tarjeta = document.createElement("div");
        tarjeta.className = "producto-carrito d-flex flex-wrap align-items-center gap-2";
        tarjeta.innerHTML = '<img alt=""><span class="nombre-item"></span><strong></strong><label class="small">Cantidad <input type="number" class="form-control cantidad-item" min="1" aria-label="Cantidad"></label><span class="small estado-item"></span><button type="button" class="btn btn-outline-danger btn-sm">Eliminar</button>';
        tarjeta.querySelector(".nombre-item").textContent = producto ? producto.nombre : item.nombre;
        ponerImagen(tarjeta.querySelector("img"), producto ? producto.imagen : "assets/img/sin-imagen.svg", producto ? producto.nombre : item.nombre);
        const entrada = tarjeta.querySelector("input");
        entrada.value = item.cantidad;
        entrada.max = producto ? producto.stock : 0;
        entrada.disabled = !producto;
        entrada.addEventListener("change", function () { cambiarCantidad(indice, Number(entrada.value)); });
        tarjeta.querySelector("button").addEventListener("click", function () { borrarProducto(indice); });
        if (producto) {
            subtotal += precioFinal(producto) * item.cantidad;
            tarjeta.querySelector("strong").textContent = dinero(precioFinal(producto) * item.cantidad);
        }
        if (!producto || item.cantidad > producto.stock || precioFinal(producto) <= 0) {
            valido = false;
            tarjeta.querySelector(".estado-item").textContent = producto ? "Revisa el precio y las existencias o retira el producto para continuar." : "Producto no disponible. Retíralo para continuar.";
        }
        lista.appendChild(tarjeta);
    });
    if (!carrito.length) lista.textContent = "Tu carrito está vacío.";
    document.getElementById("subtotal-carrito").textContent = dinero(subtotal);
    document.getElementById("envio-carrito").textContent = dinero(carrito.length ? 150 : 0);
    document.getElementById("total-carrito").textContent = dinero(subtotal + (carrito.length ? 150 : 0));
    document.getElementById("btnContinuar").classList.toggle("d-none", !valido);
}
function cambiarCantidad(indice, cantidad) {
    if (!verificarAcceso("cliente")) return;
    const carrito = carritoGuardado();
    const producto = productoPorId(carrito[indice].id);
    if (!producto || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > producto.stock) {
        alert("Escribe una cantidad válida dentro de las existencias.");
    } else {
        carrito[indice].cantidad = cantidad;
        guardarDatos(claveUsuario("carrito"), carrito);
    }
    mostrarCarrito();
}
function borrarProducto(indice) {
    if (!verificarAcceso("cliente")) return;
    const carrito = carritoGuardado();
    carrito.splice(indice, 1);
    guardarDatos(claveUsuario("carrito"), carrito);
    mostrarCarrito();
}
window.addEventListener("storage", mostrarCarrito);
mostrarCarrito();
