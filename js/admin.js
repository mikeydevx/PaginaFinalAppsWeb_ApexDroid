const administrador = verificarAcceso("administrador");
let productoEditado = null;
const camposProducto = ["nombre", "marca", "categoria", "descripcion", "precio", "descuento", "stock", "imagen", "especificaciones"];
function mostrarProductosAdmin() {
    if (!administrador) return;
    const lista = document.getElementById("productos-admin");
    lista.innerHTML = "";
    productosGuardados().forEach(producto => {
        const fila = document.createElement("tr");
        fila.innerHTML = '<td></td><td></td><td></td><td><button class="btn btn-sm btn-outline-primary editar" type="button">Editar</button> <button class="btn btn-sm btn-outline-danger eliminar" type="button">Eliminar</button></td>';
        fila.children[0].textContent = producto.nombre;
        fila.children[1].textContent = dinero(precioFinal(producto));
        fila.children[2].textContent = producto.stock;
        fila.querySelector(".editar").addEventListener("click", function () { editarProducto(producto.id); });
        fila.querySelector(".eliminar").addEventListener("click", function () { eliminarProducto(producto.id); });
        lista.appendChild(fila);
    });
    document.getElementById("sin-productos-admin").hidden = lista.children.length > 0;
}
function editarProducto(id) {
    if (!verificarAcceso("administrador")) return;
    const producto = productoPorId(id);
    if (!producto) return;
    productoEditado = id;
    camposProducto.forEach(campo => { document.getElementById("producto-" + campo).value = producto[campo]; });
    document.getElementById("titulo-form-producto").textContent = "Editar producto";
    document.getElementById("form-producto").scrollIntoView();
}
function limpiarProducto() {
    productoEditado = null;
    document.getElementById("form-producto").reset();
    document.getElementById("titulo-form-producto").textContent = "Nuevo producto";
}
function eliminarProducto(id) {
    if (!verificarAcceso("administrador") || !confirm("¿Eliminar este producto del catálogo? Los pedidos anteriores se conservarán.")) return;
    const productos = productosGuardados().filter(p => p.id !== id);
    if (guardarDatos("productos", productos)) {
        if (productoEditado === id) limpiarProducto();
        mostrarProductosAdmin();
    }
}
document.getElementById("form-producto").addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (!verificarAcceso("administrador")) return;
    const producto = {};
    camposProducto.forEach(campo => { producto[campo] = document.getElementById("producto-" + campo).value.trim(); });
    producto.precio = Number(producto.precio);
    producto.descuento = Number(producto.descuento);
    producto.stock = Number(producto.stock);
    if (!producto.nombre || !producto.marca || !producto.descripcion || !producto.especificaciones || !["computadoras", "celulares", "audifonos", "otros"].includes(producto.categoria)) return alert("Completa los datos del producto.");
    if (!Number.isFinite(producto.precio) || producto.precio <= 0 || !Number.isFinite(producto.descuento) || producto.descuento < 0 || producto.descuento >= 100 || !Number.isInteger(producto.stock) || producto.stock < 0) return alert("Revisa precio, descuento y existencias.");
    if (precioFinal(producto) <= 0) return alert("El precio con descuento debe ser de al menos $0.01.");
    if (producto.imagen && !producto.imagen.startsWith("https://") && !producto.imagen.startsWith("assets/")) return alert("Usa una imagen HTTPS o una ruta que comience con assets/.");
    const productos = productosGuardados();
    if (productoEditado) {
        const indice = productos.findIndex(p => p.id === productoEditado);
        if (indice === -1) return alert("El producto ya no existe. Cancela la edición.");
        producto.id = productoEditado;
        producto.imagenes = productos[indice].imagenes || [];
        productos[indice] = producto;
    } else {
        producto.id = "P-" + Date.now();
        producto.imagenes = [];
        productos.push(producto);
    }
    if (guardarDatos("productos", productos)) {
        limpiarProducto();
        mostrarProductosAdmin();
        document.getElementById("mensaje-admin").textContent = "Producto guardado.";
    }
});
document.getElementById("cancelar-producto").addEventListener("click", limpiarProducto);
function mostrarPedidosAdmin() {
    if (!administrador) return;
    const lista = document.getElementById("pedidos-admin");
    lista.innerHTML = "";
    const pedidos = leerDatos("pedidos", []).reverse();
    if (!pedidos.length) lista.textContent = "Todavía no hay pedidos.";
    pedidos.forEach(pedido => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "card mb-3";
        tarjeta.innerHTML = '<div class="card-body"><h3 class="h6"></h3><p class="cliente"></p><p class="fecha"></p><ul></ul><p class="entrega"></p><p class="total fw-bold"></p><label class="form-label">Estado del pedido <select class="form-select"><option>Pendiente</option><option>En preparación</option><option>Enviado</option><option>Entregado</option></select></label></div>';
        tarjeta.querySelector("h3").textContent = pedido.id;
        tarjeta.querySelector(".cliente").textContent = pedido.cliente + " · " + pedido.email;
        tarjeta.querySelector(".fecha").textContent = new Date(pedido.fecha).toLocaleString("es-MX");
        const d = pedido.direccion;
        tarjeta.querySelector(".entrega").textContent = "Entrega: " + d.nombre + ", " + d.calle + " " + d.numero + ", " + d.colonia + ", " + d.ciudad + ", " + d.estado + ", " + d.codigoPostal + ". Tel. " + d.telefono;
        tarjeta.querySelector(".total").textContent = "Total: " + dinero(pedido.total) + " · " + pedido.metodoPago;
        pedido.productos.forEach(item => {
            const li = document.createElement("li");
            li.textContent = item.cantidad + " × " + item.nombre + " · " + dinero(item.precio * item.cantidad);
            tarjeta.querySelector("ul").appendChild(li);
        });
        const estado = tarjeta.querySelector("select");
        estado.setAttribute("aria-label", "Estado del pedido " + pedido.id);
        estado.value = pedido.estado;
        estado.addEventListener("change", function () {
            if (!verificarAcceso("administrador")) return;
            if (!["Pendiente", "En preparación", "Enviado", "Entregado"].includes(estado.value)) return;
            const actualizados = leerDatos("pedidos", []);
            const actual = actualizados.find(p => p.id === pedido.id);
            if (!actual) return;
            actual.estado = estado.value;
            if (!guardarDatos("pedidos", actualizados)) estado.value = pedido.estado;
            else {
                pedido.estado = estado.value;
                document.getElementById("mensaje-admin").textContent = "Estado del pedido actualizado.";
            }
        });
        lista.appendChild(tarjeta);
    });
}
if (administrador) { mostrarProductosAdmin(); mostrarPedidosAdmin(); }
window.addEventListener("storage", function () { mostrarProductosAdmin(); mostrarPedidosAdmin(); });
