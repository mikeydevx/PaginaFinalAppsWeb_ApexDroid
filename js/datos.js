// Aqui compartimos los datos que usan las distintas ventanas.
function leerDatos(clave, valorInicial) {
    try {
        const texto = localStorage.getItem(clave);
        if (texto === null) return valorInicial;
        const datos = JSON.parse(texto);
        if (Array.isArray(valorInicial) && !Array.isArray(datos)) throw new Error();
        return datos;
    } catch (error) {
        try {
            localStorage.setItem("respaldo_" + clave, localStorage.getItem(clave));
        } catch (errorRespaldo) { /* conservamos el original si no hay espacio */ }
        mostrarAviso("No pudimos recuperar algunos datos guardados. Revisa tu información antes de continuar.");
        return valorInicial;
    }
}

function guardarDatos(clave, datos) {
    try {
        localStorage.setItem(clave, JSON.stringify(datos));
        return true;
    } catch (error) {
        alert("No se pudieron guardar los cambios. Revisa el espacio y los permisos del navegador.");
        return false;
    }
}

function mostrarAviso(texto) {
    let aviso = document.getElementById("aviso-general");
    if (!aviso) {
        aviso = document.createElement("p");
        aviso.id = "aviso-general";
        aviso.className = "alert alert-warning m-3";
        aviso.setAttribute("role", "status");
        document.body.prepend(aviso);
    }
    aviso.textContent = texto;
}

function rutaInicio() {
    return window.location.pathname.includes("/ventanas/") ? "../" : "";
}

function dinero(cantidad) {
    return "$" + Number(cantidad).toLocaleString("es-MX", {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

function cuentasGuardadas() {
    const guardadas = leerDatos("cuentas", []);
    const cuentas = guardadas.filter(c => c && typeof c.email === "string" && typeof c.usuario === "string" && typeof c.contrasena === "string");
    if (cuentas.length !== guardadas.length) {
        guardarDatos("respaldo_cuentas", guardadas);
        mostrarAviso("Hay cuentas incompletas guardadas. Se conservó una copia para revisarlas.");
    }
    cuentas.forEach(cuenta => {
        if (!cuenta.rol) cuenta.rol = "cliente";
    });
    return cuentas;
}

function cuentaSesion() {
    try {
        const sesion = JSON.parse(sessionStorage.getItem("sesionActiva"));
        if (!sesion || !sesion.email) return null;
        return cuentasGuardadas().find(c => c.email.toLowerCase() === sesion.email.toLowerCase()) || null;
    } catch (error) {
        sessionStorage.removeItem("sesionActiva");
        return null;
    }
}

function verificarAcceso(rol) {
    const cuenta = cuentaSesion();
    if (!cuenta) {
        window.top.location.href = rutaInicio() + "inicio-sesion.html";
        return null;
    }
    if (rol && cuenta.rol !== rol) {
        window.top.location.href = rutaInicio() + "index.html";
        return null;
    }
    return cuenta;
}

function cerrarSesion() {
    sessionStorage.removeItem("sesionActiva");
    sessionStorage.removeItem("tokenMercadoLibre");
    window.top.location.href = rutaInicio() + "index.html";
}

function productosGuardados() {
    return leerDatos("productos", []).filter(p => p && typeof p.id === "string" && typeof p.nombre === "string" && typeof p.marca === "string" && typeof p.descripcion === "string" && typeof p.especificaciones === "string" && Number.isFinite(p.precio) && p.precio > 0 && Number.isFinite(p.descuento) && p.descuento >= 0 && p.descuento < 100 && Number.isInteger(p.stock) && p.stock >= 0);
}

function productoPorId(id) {
    return productosGuardados().find(p => p.id === id);
}

function precioFinal(producto) {
    return Math.round(producto.precio * (1 - producto.descuento / 100) * 100) / 100;
}

function imagenProducto(ruta) {
    if (typeof ruta !== "string") return rutaInicio() + "assets/img/sin-imagen.svg";
    if (ruta.startsWith("https://")) return ruta;
    if (ruta.startsWith("assets/")) return rutaInicio() + ruta;
    return rutaInicio() + "assets/img/sin-imagen.svg";
}

function ponerImagen(foto, ruta, nombre) {
    foto.src = imagenProducto(ruta);
    foto.alt = nombre;
    foto.onerror = function () {
        foto.onerror = null;
        foto.src = rutaInicio() + "assets/img/sin-imagen.svg";
    };
}

function claveUsuario(tipo) {
    const cuenta = cuentaSesion();
    if (!cuenta) return "";
    // Recuperamos tambien las claves que antes tenian mayusculas en el correo.
    const clave = tipo + "_" + cuenta.email.toLowerCase();
    const anterior = tipo + "_" + cuenta.email;
    if (clave !== anterior && localStorage.getItem(clave) === null && localStorage.getItem(anterior) !== null) {
        guardarDatos(clave, leerDatos(anterior, []));
    }
    return clave;
}

function carritoGuardado() {
    const clave = claveUsuario("carrito");
    if (!clave) return [];
    const anterior = leerDatos(clave, []);
    const carrito = [];
    anterior.forEach(item => {
        if (!item || typeof item !== "object") return;
        const producto = item.id ? productoPorId(item.id) : productosGuardados().find(p => p.nombre === item.nombre || (p.id === "P001" && typeof item.nombre === "string" && item.nombre.startsWith("Laptop Lenovo ThinkPad T16 Gen 4")));
        const id = producto ? producto.id : item.id;
        const cantidad = Number.isInteger(item.cantidad) && item.cantidad > 0 ? item.cantidad : 1;
        const repetido = carrito.find(p => p.id === id && id);
        if (repetido) repetido.cantidad += cantidad;
        else carrito.push({id: id || "", nombre: item.nombre || "Producto no disponible", cantidad: cantidad});
    });
    return carrito;
}

function favoritosGuardados() {
    const clave = claveUsuario("favoritos");
    if (!clave) return [];
    const favoritos = [];
    leerDatos(clave, []).forEach(item => {
        if (item === null) return;
        const nombre = typeof item === "string" ? item : item.nombre;
        const idAnterior = typeof item === "object" && item ? item.id : item;
        const producto = productoPorId(idAnterior) || productosGuardados().find(p => p.nombre === nombre || (p.id === "P001" && typeof nombre === "string" && nombre.startsWith("Laptop Lenovo ThinkPad T16 Gen 4")));
        const id = producto ? producto.id : idAnterior;
        if (!favoritos.includes(id)) favoritos.push(id);
    });
    return favoritos;
}

function agregarProducto(id) {
    if (!verificarAcceso("cliente")) return false;
    const producto = productoPorId(id);
    if (!producto || producto.stock < 1 || precioFinal(producto) <= 0) {
        alert("Este producto no está disponible para comprar.");
        return false;
    }
    const carrito = carritoGuardado();
    const item = carrito.find(p => p.id === id);
    if (item && item.cantidad >= producto.stock) {
        alert("No hay más unidades disponibles.");
        return false;
    }
    if (item) item.cantidad++;
    else carrito.push({id: id, nombre: producto.nombre, cantidad: 1});
    return guardarDatos(claveUsuario("carrito"), carrito);
}

function direccionValida(d) {
    if (!d) return false;
    return ["nombre", "calle", "numero", "colonia", "ciudad", "estado"].every(campo => typeof d[campo] === "string" && d[campo].trim()) && /^\d{10}$/.test(d.telefono) && /^\d{5}$/.test(d.codigoPostal);
}

// Se crean una sola vez; despues respetamos lo que cambie el administrador.
function prepararDatos() {
    const cuentas = cuentasGuardadas();
    if (!cuentas.find(c => c.email.toLowerCase() === "administrador@apexdroid.test")) {
        cuentas.push({usuario: "Administrador", email: "administrador@apexdroid.test", contrasena: "Apex2026!", rol: "administrador"});
        guardarDatos("cuentas", cuentas);
    }
    // Estos son precios propios de nuestro catalogo, no precios de otras tiendas.
    const computadorasNuevas = [
        {
                "id": "MLM80266519",
                "nombre": "Rog Strix G16 G614ph-rv040w Laptop Ryzen 9 Laptop Gris",
                "marca": "Asus",
                "categoria": "computadoras",
                "descripcion": "Computadora portátil. Consulta sus características y elige la tuya.",
                "precio": 32999,
                "descuento": 0,
                "stock": 8,
                "imagen": "https://http2.mlstatic.com/D_NQ_NP_965962-MLA117250794798_102026-F.jpg",
                "imagenes": [
                        "https://http2.mlstatic.com/D_NQ_NP_873782-MLA118840235519_102026-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_607017-MLA117250327350_102026-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_928751-MLA118839943257_102026-F.jpg"
                ],
                "especificaciones": "Marca: Asus\nLínea: ROG Strix\nModelo: G16 G614PH-RV040W\nModelo alfanumérico: G614PH-RV040W\nMarca del procesador: AMD\nLínea del procesador: Ryzen 9\nCon pantalla táctil: No\nModelo del procesador: 8940HX\nColor: Gris\nCapacidad total del módulo de memoria RAM: 16 GB\nCapacidad de disco SSD: 512 GB\nFrecuencia de actualización de la pantalla: 165 Hz"
        },
        {
                "id": "MLM37159801",
                "nombre": "Laptop Lenovo",
                "marca": "Lenovo",
                "categoria": "computadoras",
                "descripcion": "Computadora portátil. Consulta sus características y elige la tuya.",
                "precio": 15999,
                "descuento": 0,
                "stock": 8,
                "imagen": "https://http2.mlstatic.com/D_NQ_NP_646062-MLU76633383045_052024-F.jpg",
                "imagenes": [
                        "https://http2.mlstatic.com/D_NQ_NP_778199-MLU76437654584_052024-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_821916-MLU76633393145_052024-F.jpg"
                ],
                "especificaciones": "Marca: Lenovo\nTipo de producto: Notebook"
        },
        {
                "id": "MLM37001132",
                "nombre": "Laptop Asus",
                "marca": "Asus",
                "categoria": "computadoras",
                "descripcion": "Computadora portátil. Consulta sus características y elige la tuya.",
                "precio": 18999,
                "descuento": 0,
                "stock": 8,
                "imagen": "https://http2.mlstatic.com/D_NQ_NP_806711-MLU76318651606_052024-F.jpg",
                "imagenes": [
                        "https://http2.mlstatic.com/D_NQ_NP_630840-MLU76318631392_052024-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_701064-MLU76319994734_052024-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_724536-MLU76509593793_052024-F.jpg"
                ],
                "especificaciones": "Marca: Asus\nTipo de producto: Notebook"
        },
        {
                "id": "MLM36999031",
                "nombre": "Laptop Microsoft",
                "marca": "Microsoft",
                "categoria": "computadoras",
                "descripcion": "Computadora portátil. Consulta sus características y elige la tuya.",
                "precio": 22999,
                "descuento": 0,
                "stock": 8,
                "imagen": "https://http2.mlstatic.com/D_NQ_NP_760383-MLU76508768853_052024-F.jpg",
                "imagenes": [
                        "https://http2.mlstatic.com/D_NQ_NP_896718-MLU76508768855_052024-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_774399-MLU76508768857_052024-F.jpg",
                        "https://http2.mlstatic.com/D_NQ_NP_833640-MLU76317192052_052024-F.jpg"
                ],
                "especificaciones": "Marca: Microsoft\nTipo de producto: Notebook"
        }
];
    const iniciales = [
            {id:"P001", nombre:'Laptop Lenovo ThinkPad T16 Gen 4', marca:"Lenovo", categoria:"computadoras", descripcion:"Intel Core Ultra 7, 32 GB de RAM y SSD de 1 TB.", precio:29199, descuento:0, stock:16, imagen:"assets/img/productos/producto1.png", imagenes:[], especificaciones:"Procesador: Intel Core Ultra 7 258V\nRAM: 32 GB\nSSD: 1 TB\nPantalla: 16 pulgadas WUXGA\nSistema operativo: Windows 11 Pro"},
            {id:"MLM69275831", nombre:"Base enfriadora Oxyglow para laptop", marca:"Oxyglow", categoria:"otros", descripcion:"Base con ventiladores para equipos de 13 a 17.3 pulgadas.", precio:799, descuento:0, stock:12, imagen:"https://http2.mlstatic.com/D_NQ_NP_898261-MLA111335691561_052026-F.jpg", imagenes:[], especificaciones:"Uso: laptops\nTamaño compatible: 13 a 17.3 pulgadas"},
            {id:"P003", nombre:"Laptop Gamer Intel Core i5", marca:"Genérica", categoria:"computadoras", descripcion:"Computadora portátil para trabajo y entretenimiento.", precio:14999, descuento:10, stock:8, imagen:"https://http2.mlstatic.com/D_NQ_NP_870659-MLA99586575006_122025-F.jpg", imagenes:[], especificaciones:"Procesador: Intel Core i5"},
            {id:"P004", nombre:"Laptop Lenovo", marca:"Lenovo", categoria:"computadoras", descripcion:"Equipo portátil para tus actividades diarias.", precio:11999, descuento:0, stock:10, imagen:"https://http2.mlstatic.com/D_NQ_NP_820155-MLA100041547777_122025-F.jpg", imagenes:[], especificaciones:"Formato: portátil\nMarca: Lenovo"},
            {id:"P005", nombre:"Laptop HP", marca:"HP", categoria:"computadoras", descripcion:"Laptop para estudio y oficina.", precio:13499, descuento:5, stock:6, imagen:"https://http2.mlstatic.com/D_NQ_NP_803703-MLU77905278165_072024-F.jpg", imagenes:[], especificaciones:"Formato: portátil\nMarca: HP"},
            {"id": "MLM6123817", "nombre": "Samsung Galaxy Spica", "marca": "Samsung", "categoria": "celulares", "descripcion": "Consulta sus características y elige el equipo para ti.", "precio": 1299, "descuento": 0, "stock": 10, "imagen": "https://http2.mlstatic.com/D_NQ_NP_733215-MLA25146816533_112016-F.jpg", "imagenes": ["https://http2.mlstatic.com/D_NQ_NP_303215-MLA25146809244_112016-F.jpg"], "especificaciones": "Marca: Samsung\nLínea: Galaxy\nModelo: Spica\nVersiones: GT-I5700"},
            {"id": "MLM6007066", "nombre": "Samsung Galaxy Chat", "marca": "Samsung", "categoria": "celulares", "descripcion": "Consulta sus características y elige el equipo para ti.", "precio": 1499, "descuento": 0, "stock": 10, "imagen": "https://http2.mlstatic.com/D_NQ_NP_520215-MLA25146360958_112016-F.jpg", "imagenes": ["https://http2.mlstatic.com/D_NQ_NP_747115-MLA25146363792_112016-F.jpg", "https://http2.mlstatic.com/D_NQ_NP_617115-MLA25146360962_112016-F.jpg"], "especificaciones": "Marca: Samsung\nLínea: Galaxy\nModelo: Chat\nEs celular de juego: No\nEs celular robusto: No\nNúmero de homologación de Anatel: 16541200953\nVersiones: GT-B5330L"},
            {"id": "MLM48308625", "nombre": "Sprint4deals Audífonos Con Cable, Audífonos Audífonos", "marca": "SPRINT4DEALS", "categoria": "audifonos", "descripcion": "Consulta sus características y elige el equipo para ti.", "precio": 349, "descuento": 0, "stock": 10, "imagen": "https://http2.mlstatic.com/D_NQ_NP_939064-MLA83457923230_042025-F.jpg", "imagenes": ["https://http2.mlstatic.com/D_NQ_NP_681196-MLA83458100626_042025-F.jpg", "https://http2.mlstatic.com/D_NQ_NP_828361-MLA83457834288_042025-F.jpg"], "especificaciones": "Marca: SPRINT4DEALS\nModelo: B07FLNWL3Y\nColor: Azul\nFormato del audífono: In-ear\nEs inalámbrico: No\nCon Bluetooth: No\nCon micrófono: Sí\nEs monoaural: No\nColor principal: Azul"},
            {"id": "MLM62751532", "nombre": "Audifonos Bluetooth, Audifonos Bluetoooth 5.0 Audifonos I", "marca": "Rademax", "categoria": "audifonos", "descripcion": "Consulta sus características y elige el equipo para ti.", "precio": 599, "descuento": 0, "stock": 10, "imagen": "https://http2.mlstatic.com/D_NQ_NP_956892-MLA100133150125_122025-F.jpg", "imagenes": ["https://http2.mlstatic.com/D_NQ_NP_765980-MLA99648328982_122025-F.jpg"], "especificaciones": "Marca: Rademax\nLínea: TWS\nModelo: Rademax\nColor: B\nFormato del audífono: In-ear\nEs inalámbrico: Sí\nCon Bluetooth: Sí\nCon micrófono: Sí\nEs monoaural: No\nEs gamer: No\nEs infantil: No\nCon luz LED: No"}
    ].concat(computadorasNuevas);
    if (localStorage.getItem("productos") === null) {
        if (guardarDatos("productos", iniciales)) guardarDatos("versionCatalogo", 3);
    } else if (localStorage.getItem("versionCatalogo") === null) {
        const productos = productosGuardados();
        const anteriores = ["P001", "MLM69275831", "P003", "P004", "P005"];
        // La primera version solo tenia estos cinco productos, sin celulares.
        const esPrimeraVersion = productos.length === 5 && anteriores.every(id => productos.find(p => p.id === id));
        if (esPrimeraVersion) {
            iniciales.forEach(producto => {
                if (!productos.find(p => p.id === producto.id)) productos.push(producto);
            });
            if (!guardarDatos("productos", productos)) return;
        }
        // No volvemos a agregar productos que despues elimine el administrador.
        guardarDatos("versionCatalogo", 2);
    }
    if (Number(localStorage.getItem("versionCatalogo")) < 3) {
        const productos = productosGuardados();
        // Agregamos las cuatro nuevas sin cambiar los productos que ya teniamos.
        computadorasNuevas.forEach(producto => {
            if (!productos.find(p => p.id === producto.id)) productos.push(producto);
        });
        if (guardarDatos("productos", productos)) guardarDatos("versionCatalogo", 3);
    }
}

prepararDatos();
