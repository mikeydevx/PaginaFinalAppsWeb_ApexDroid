let compraConfirmada = false;
let totalMostrado = 0;
function revisarCompra() {
    const cuenta = verificarAcceso("cliente");
    if (!cuenta) return null;
    const carrito = carritoGuardado();
    if (!carrito.length) {
        window.location.replace("carrito.html");
        return null;
    }
    if (!direccionValida(cuenta.direccionEntrega)) {
        window.location.replace("direccion.html");
        return null;
    }
    const productos = productosGuardados();
    const renglones = [];
    let subtotal = 0;
    let valido = true;
    carrito.forEach(item => {
        const producto = productos.find(p => p.id === item.id);
        if (!producto || !Number.isInteger(item.cantidad) || item.cantidad < 1 || item.cantidad > producto.stock) {
            valido = false;
            return;
        }
        const precio = precioFinal(producto);
        if (!Number.isFinite(precio) || precio <= 0) {
            valido = false;
            return;
        }
        subtotal += precio * item.cantidad;
        renglones.push({id: producto.id, nombre: producto.nombre, imagen: producto.imagen, precio: precio, cantidad: item.cantidad});
    });
    if (!valido) {
        alert("Algunos productos cambiaron o no tienen suficientes existencias. Revisa tu carrito.");
        window.location.replace("carrito.html");
        return null;
    }
    subtotal = Math.round(subtotal * 100) / 100;
    return {cuenta: cuenta, productos: productos, renglones: renglones, subtotal: subtotal, total: Math.round((subtotal + 150) * 100) / 100};
}
const compraInicial = revisarCompra();
if (compraInicial) {
    totalMostrado = compraInicial.total;
    document.getElementById("subtotal-pago").textContent = dinero(compraInicial.subtotal);
    document.getElementById("total-pago").textContent = dinero(totalMostrado);
    const preferido = ["tarjeta", "transferencia"].includes(compraInicial.cuenta.metodoPago)
        ? compraInicial.cuenta.metodoPago : "transferencia";
    document.getElementById("pago-" + preferido).checked = true;
}
document.getElementById("form-metodo-pago").addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (compraConfirmada) return;
    const compra = revisarCompra();
    if (!compra) return;
    if (compra.total !== totalMostrado) {
        totalMostrado = compra.total;
        document.getElementById("subtotal-pago").textContent = dinero(compra.subtotal);
        document.getElementById("total-pago").textContent = dinero(compra.total);
        return alert("El precio cambió. Revisa el nuevo total y confirma de nuevo.");
    }
    const metodo = document.querySelector('input[name="metodo-pago"]:checked');
    if (!metodo || !["tarjeta", "transferencia"].includes(metodo.value)) return;
    compraConfirmada = true;
    document.getElementById("btn-confirmar-pago").disabled = true;
    const pedidos = leerDatos("pedidos", []);
    const pedido = {
        id: "APX-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
        fecha: new Date().toISOString(),
        email: compra.cuenta.email.toLowerCase(),
        cliente: compra.cuenta.usuario,
        direccion: compra.cuenta.direccionEntrega,
        productos: compra.renglones,
        metodoPago: metodo.value,
        subtotal: compra.subtotal, envio: 150, total: compra.total, estado: "Pendiente"
    };
    pedidos.push(pedido);
    compra.renglones.forEach(item => {
        compra.productos.find(p => p.id === item.id).stock -= item.cantidad;
    });
    const clave = claveUsuario("carrito");
    const anteriores = [localStorage.getItem("pedidos"), localStorage.getItem("productos"), localStorage.getItem(clave)];
    try {
        // Guardamos todo antes de mostrar la confirmacion.
        localStorage.setItem("pedidos", JSON.stringify(pedidos));
        localStorage.setItem("productos", JSON.stringify(compra.productos));
        localStorage.setItem(clave, "[]");
    } catch (error) {
        ["pedidos", "productos", clave].forEach((nombre, indice) => {
            try {
                if (anteriores[indice] === null) localStorage.removeItem(nombre);
                else localStorage.setItem(nombre, anteriores[indice]);
            } catch (errorRestaurar) { /* el navegador no permitio restaurar este dato */ }
        });
        compraConfirmada = false;
        document.getElementById("btn-confirmar-pago").disabled = false;
        alert("No pudimos guardar el pedido. Revisa tu carrito antes de volver a intentar.");
        return;
    }
    sessionStorage.setItem("ultimoPedido", pedido.id);
    window.location.replace("pedidos.html");
});
