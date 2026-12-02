const clientePedidos = verificarAcceso("cliente");
if (clientePedidos) {
    const lista = document.getElementById("lista-pedidos");
    const pedidos = leerDatos("pedidos", []).filter(p => p.email === clientePedidos.email.toLowerCase()).reverse();
    if (!pedidos.length) lista.innerHTML = '<tr><td colspan="3">Aún no tienes pedidos.</td></tr>';
    pedidos.forEach(pedido => {
        // Mostramos cada producto con la imagen que guardamos al comprar.
        pedido.productos.forEach(item => {
            const fila = document.createElement("tr");
            fila.innerHTML = '<td><img alt=""></td><td class="nombre-producto"></td><td class="estado-pedido"></td>';
            ponerImagen(fila.querySelector("img"), item.imagen, item.nombre);
            fila.querySelector(".nombre-producto").textContent = item.nombre;
            fila.querySelector(".estado-pedido").textContent = pedido.estado;
            lista.appendChild(fila);
        });
    });
    const ultimo = sessionStorage.getItem("ultimoPedido");
    if (ultimo && pedidos.find(p => p.id === ultimo)) {
        document.getElementById("confirmacion-pedido").textContent = "Pedido confirmado.";
        sessionStorage.removeItem("ultimoPedido");
    }
}
