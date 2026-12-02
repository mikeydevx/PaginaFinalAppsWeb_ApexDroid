const clienteFavoritos = verificarAcceso("cliente");
function mostrarFavoritos() {
    if (!clienteFavoritos) return;
    const lista = document.getElementById("lista-favoritos");
    const favoritos = favoritosGuardados();
    lista.innerHTML = "";
    document.getElementById("mensaje-vacio").classList.toggle("d-none", favoritos.length > 0);
    favoritos.forEach((id, indice) => {
        const producto = productoPorId(id);
        const columna = document.createElement("div");
        columna.className = "col";
        columna.innerHTML = '<article class="card h-100 tarjeta-favorito"><div class="card-body"><button type="button" class="btn btn-outline-danger btn-sm quitar mb-2" title="Quitar de favoritos"><i class="bi bi-trash3 me-1" aria-hidden="true"></i> Quitar de favoritos</button><img class="card-img-top img-favorito" alt=""><h6></h6><p class="precio-favorito fw-bold"></p><button type="button" class="btn btn-ver w-100 mb-2 ver">Ver producto</button><button type="button" class="btn-carrito-fav w-100 agregar">Agregar al carrito</button></div></article>';
        columna.querySelector("h6").textContent = producto ? producto.nombre : "Producto no disponible";
        ponerImagen(columna.querySelector("img"), producto ? producto.imagen : "assets/img/sin-imagen.svg", producto ? producto.nombre : "Sin imagen");
        columna.querySelector("p").textContent = producto ? dinero(precioFinal(producto)) : "Retira este producto de tus favoritos.";
        columna.querySelector(".quitar").addEventListener("click", function () { quitarFavorito(indice); });
        columna.querySelector(".ver").disabled = !producto;
        columna.querySelector(".agregar").disabled = !producto || producto.stock < 1;
        columna.querySelector(".ver").addEventListener("click", function () {
            sessionStorage.setItem("productoSeleccionado", id);
            window.location.href = "producto.html";
        });
        columna.querySelector(".agregar").addEventListener("click", function () {
            if (agregarProducto(id)) window.location.href = "carrito.html";
        });
        lista.appendChild(columna);
    });
}
function quitarFavorito(indice) {
    if (!verificarAcceso("cliente")) return;
    const favoritos = favoritosGuardados();
    favoritos.splice(indice, 1);
    guardarDatos(claveUsuario("favoritos"), favoritos);
    mostrarFavoritos();
}
mostrarFavoritos();
