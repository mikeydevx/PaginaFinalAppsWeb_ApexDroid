const idProducto = sessionStorage.getItem("productoSeleccionado") || "P001";
const productoActual = productoPorId(idProducto);
function agregarAlCarrito() {
    if (agregarProducto(idProducto)) window.location.href = "carrito.html";
}
function marcarFavorito() {
    if (!verificarAcceso("cliente") || !productoPorId(idProducto)) return;
    const favoritos = favoritosGuardados();
    const indice = favoritos.indexOf(idProducto);
    if (indice === -1) favoritos.push(idProducto);
    else favoritos.splice(indice, 1);
    if (guardarDatos(claveUsuario("favoritos"), favoritos)) mostrarCorazon();
}
function mostrarCorazon() {
    const activo = favoritosGuardados().includes(idProducto);
    document.getElementById("corazon-producto").className = activo ? "bi bi-heart-fill" : "bi bi-heart";
    document.getElementById("btn-favorito-producto").setAttribute("aria-pressed", activo);
}

// Consultamos la categoria publica; esta peticion no necesita una clave.
async function consultarCategoria(producto, renglon) {
    const categorias = {computadoras: "MLM1648", celulares: "MLM1055"};
    const id = categorias[producto.categoria];
    if (!id) return;
    try {
        const respuesta = await fetch("https://api.mercadolibre.com/categories/" + id);
        if (!respuesta.ok) return;
        const categoria = await respuesta.json();
        if (typeof categoria.name === "string") {
            renglon.textContent = "Categoría: " + categoria.name;
        }
    } catch (error) {
        // Si no hay conexion, conservamos el nombre que ya teniamos.
    }
}
if (!productoActual) {
    document.querySelector(".container-fluid").innerHTML = '<p role="status">Este producto ya no está disponible.</p><a href="../index.html" target="_top">Volver a la tienda</a>';
} else {
    document.querySelector("h5").textContent = productoActual.nombre;
    document.querySelector(".etiqueta-marca").textContent = productoActual.marca;
    ponerImagen(document.querySelector(".img-principal"), productoActual.imagen, productoActual.nombre);
    document.querySelector(".precio-anterior").textContent = productoActual.descuento > 0 ? dinero(productoActual.precio) : "";
    document.querySelector(".precio-oferta").textContent = dinero(precioFinal(productoActual));
    document.querySelector(".pagos-mes").textContent = productoActual.descripcion;
    const lista = document.querySelector(".lista-especificaciones");
    lista.innerHTML = "";
    productoActual.especificaciones.split("\n").forEach(texto => {
        const renglon = document.createElement("p");
        renglon.textContent = texto;
        lista.appendChild(renglon);
    });
    const categoriaProducto = document.createElement("p");
    categoriaProducto.textContent = "Categoría: " + productoActual.categoria;
    lista.appendChild(categoriaProducto);
    consultarCategoria(productoActual, categoriaProducto);
    document.querySelector(".texto-entrega").textContent = "Consulta tu dirección antes de confirmar el pedido.";
    document.getElementById("existencias-producto").textContent = productoActual.stock;
    document.querySelector(".btn-agregar").disabled = productoActual.stock < 1;
    const miniaturas = document.getElementById("miniaturas-producto");
    miniaturas.innerHTML = "";
    [productoActual.imagen].concat(productoActual.imagenes || []).forEach((ruta, indice) => {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn p-0";
        boton.setAttribute("aria-label", "Ver imagen " + (indice + 1));
        const foto = document.createElement("img");
        foto.className = "miniatura";
        ponerImagen(foto, ruta, productoActual.nombre);
        boton.appendChild(foto);
        boton.addEventListener("click", function () { ponerImagen(document.querySelector(".img-principal"), ruta, productoActual.nombre); });
        miniaturas.appendChild(boton);
    });
    mostrarCorazon();
    document.getElementById("compartir-producto").addEventListener("click", async function () {
        const enlace = new URL("../index.html", window.location.href);
        enlace.searchParams.set("producto", idProducto);
        try {
            await navigator.clipboard.writeText(enlace.href);
            alert("Enlace copiado.");
        } catch (error) {
            prompt("Copia el enlace del producto:", enlace.href);
        }
    });
}
