let categoriaActual = "todos";
const listaCatalogo = document.getElementById("lista-catalogo");
function abrir(ruta) {
    if (!cuentaSesion() && ruta !== "ventanas/producto.html") {
        window.location.href = "inicio-sesion.html";
        return;
    }
    document.getElementById("marco").src = ruta;
}
function verProducto(id) {
    sessionStorage.setItem("productoSeleccionado", id);
    abrir("ventanas/producto.html");
}
function cambiarCategoria(categoria) {
    categoriaActual = categoria;
    document.getElementById("buscar-producto").value = "";
    document.getElementById("filtro-marca").value = "todos";
    document.getElementById("filtro-precio").value = "todos";
    document.getElementById("filtro-oferta").value = "todos";
    mostrarCatalogo();
}
function mostrarCatalogo() {
    const busqueda = document.getElementById("buscar-producto").value.trim().toLowerCase();
    const marca = document.getElementById("filtro-marca").value;
    const rango = document.getElementById("filtro-precio").value;
    const oferta = document.getElementById("filtro-oferta").value;
    listaCatalogo.innerHTML = "";
    let cantidad = 0;
    productosGuardados().forEach(producto => {
        const precio = precioFinal(producto);
        if (categoriaActual !== "todos" && producto.categoria !== categoriaActual) return;
        if (!(producto.nombre + " " + producto.descripcion + " " + producto.marca).toLowerCase().includes(busqueda)) return;
        if (marca !== "todos" && producto.marca !== marca) return;
        if (rango === "bajo" && precio >= 5000) return;
        if (rango === "medio" && (precio < 5000 || precio > 15000)) return;
        if (rango === "alto" && precio <= 15000) return;
        if (oferta === "descuento" && producto.descuento <= 0) return;
        const columna = document.createElement("div");
        columna.className = "col";
        columna.innerHTML = '<article class="card h-100"><img class="card-img-top" alt=""><div class="card-body d-flex flex-column"><h5 class="card-title"></h5><p class="card-text"></p><p class="fs-4 fw-bold precio-tarjeta"></p><p class="small disponibilidad"></p><button type="button" class="btn btn-danger mt-auto" data-bs-toggle="modal" data-bs-target="#miVentana">Ver producto</button></div></article>';
        ponerImagen(columna.querySelector("img"), producto.imagen, producto.nombre);
        columna.querySelector("h5").textContent = producto.nombre;
        columna.querySelector(".card-text").textContent = producto.descripcion;
        columna.querySelector(".precio-tarjeta").textContent = dinero(precio) + " MXN";
        columna.querySelector(".disponibilidad").textContent = producto.stock > 0 ? "Disponible" : "Agotado";
        columna.querySelector("button").addEventListener("click", function () { verProducto(producto.id); });
        listaCatalogo.appendChild(columna);
        cantidad++;
    });
    document.getElementById("mensaje-catalogo").textContent = cantidad ? "" : "No encontramos productos con esos filtros.";
}
function cargarMarcas() {
    const filtro = document.getElementById("filtro-marca");
    const seleccion = filtro.value;
    filtro.innerHTML = '<option value="todos">Marca: todas</option>';
    const marcas = [];
    productosGuardados().forEach(p => { if (!marcas.includes(p.marca)) marcas.push(p.marca); });
    marcas.forEach(marca => {
        const opcion = document.createElement("option");
        opcion.value = marca;
        opcion.textContent = marca;
        filtro.appendChild(opcion);
    });
    if (marcas.includes(seleccion)) filtro.value = seleccion;
}
document.getElementById("formulario-busqueda").addEventListener("submit", function (evento) {
    evento.preventDefault();
    mostrarCatalogo();
    document.getElementById("productos").scrollIntoView();
});
["filtro-marca", "filtro-precio", "filtro-oferta"].forEach(id => document.getElementById(id).addEventListener("change", mostrarCatalogo));
document.getElementById("limpiar-filtros").addEventListener("click", function () {
    categoriaActual = "todos";
    document.getElementById("buscar-producto").value = "";
    document.getElementById("filtro-marca").value = "todos";
    document.getElementById("filtro-precio").value = "todos";
    document.getElementById("filtro-oferta").value = "todos";
    mostrarCatalogo();
});
document.getElementById("miVentana").addEventListener("hidden.bs.modal", function () {
    document.getElementById("marco").src = "about:blank";
    cargarMarcas();
    mostrarCatalogo();
});
const cuentaActual = cuentaSesion();
if (cuentaActual && cuentaActual.rol === "administrador") document.getElementById("enlace-admin").classList.remove("d-none");
window.addEventListener("storage", function () { cargarMarcas(); mostrarCatalogo(); });
cargarMarcas();
mostrarCatalogo();
const productoEnlace = new URLSearchParams(window.location.search).get("producto");
if (productoEnlace && productoPorId(productoEnlace)) {
    verProducto(productoEnlace);
    new bootstrap.Modal(document.getElementById("miVentana")).show();
}
