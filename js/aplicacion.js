let contactos = JSON.parse(localStorage.getItem("contactos")) || [];
let sugerencias = JSON.parse(localStorage.getItem("sugerencias")) || [];
let newsletter = JSON.parse(localStorage.getItem("newsletter")) || [];
let reclamos = JSON.parse(localStorage.getItem("reclamos")) || [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

let productos = [
    {
        id: 1,
        nombre: "Arduino UNO R3",
        precio: 50.00,
        descripcion: "Microcontrolador ideal para iniciar en robótica.",
        imagen: "imagenes/Arduino.jpg"
    },
    {
        id: 2,
        nombre: "ESP32 WiFi/Bluetooth",
        precio: 40.00,
        descripcion: "Módulo con conectividad inalámbrica para IoT.",
        imagen: "imagenes/ESP32.jpg"
    },
    {
        id: 3,
        nombre: "Protoboard 830 Puntos",
        precio: 8.00,
        descripcion: "Placa de pruebas para prototipos electrónicos.",
        imagen: "imagenes/Protoboard.jpg"
    },
    {
        id: 4,
        nombre: "Sensor Ultrasónico HC-SR04",
        precio: 10.00,
        descripcion: "Sensor de distancia para detectar obstáculos.",
        imagen: "imagenes/Sensor Ultrasónico HC-SR04.jpg"
    },
    {
        id: 5,
        nombre: "Servomotor SG90",
        precio: 12.00,
        descripcion: "Micro servomotor de alta precisión de 9g.",
        imagen: "imagenes/Servomotor SG90.jpg"
    },
    {
        id: 6,
        nombre: "Módulo Relé",
        precio: 15.00,
        descripcion: "Módulo relé para control de cargas de potencia.",
        imagen: "imagenes/Módulos de Relé.jpg"
    },
    {
        id: 7,
        nombre: "Sensor de Temperatura",
        precio: 9.00,
        descripcion: "Sensor analógico de temperatura ambiente.",
        imagen: "imagenes/Sensor de Temperatura.jpg"
    },
    {
        id: 8,
        nombre: "Cables Jumpers (Pack)",
        precio: 7.00,
        descripcion: "Set de cables macho-macho para conexiones.",
        imagen: "imagenes/Cables Jumpers.jpg"
    }
];

function cargarArchivo(tagCSS, archivo) {
    const elemento = document.querySelector(tagCSS);
    if (!elemento) return Promise.reject("Elemento no encontrado");

    return fetch(archivo)
        .then(rpta => rpta.text())
        .then(html => {
            elemento.innerHTML = html;
        });
}

window.addEventListener("load", iniciar);

function iniciar() {
    fetch("header.html")
        .then(rpta => rpta.text())
        .then(html => {
            document.querySelector("#header").innerHTML = html;

            cargarArchivo("#main", "inicio.html").then(() => registrarEventos());
            cargarArchivo("#footer", "footer.html");

            document.addEventListener("click", (e) => {
                const link = e.target.closest("a[data-page]");
                if (link) {
                    e.preventDefault();
                    const pagina = link.dataset.page;
                    const seccionScroll = link.dataset.scroll;

                    cargarArchivo("#main", pagina).then(() => {
                        registrarEventos();

                        if (seccionScroll) {
                            setTimeout(() => {
                                const elemento = document.querySelector(seccionScroll);
                                if (elemento) {
                                    elemento.scrollIntoView({ behavior: "smooth" });
                                }
                            }, 100);
                        } else {
                            window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                    });

                    const mnuToggle = document.getElementById("menu-toggle");
                    if (mnuToggle) mnuToggle.checked = false;
                }
            });

            actualizarContadorCarrito();
        });

    configurarControlesGlobales();
}

function registrarEventos() {
    cargarProductos();
    registrarEventosCarrito();
    mostrarCarrito();

    const frmContacto = document.getElementById("frmContacto");
    if (frmContacto) frmContacto.addEventListener("submit", guardarContacto);

    const frmSugerencias = document.getElementById("frmSugerencias");
    if (frmSugerencias) frmSugerencias.addEventListener("submit", guardarSugerencia);

    const frmNewsletter = document.getElementById("frmNewsletter");
    if (frmNewsletter) frmNewsletter.addEventListener("submit", guardarNewsletter);

    const frmReclamos = document.getElementById("frmReclamos");
    if (frmReclamos) frmReclamos.addEventListener("submit", guardarReclamo);

    const frmLogin = document.getElementById("frmLogin");
    if (frmLogin) frmLogin.addEventListener("submit", iniciarSesion);

    const buscador = document.getElementById("buscar");
    if (buscador) {
        const filas = document.querySelectorAll("tbody tr");
        buscador.addEventListener("keyup", function () {
            const texto = buscador.value.toLowerCase();
            filas.forEach(function (fila) {
                fila.style.display = fila.textContent.toLowerCase().includes(texto) ? "" : "none";
            });
        });
    }
}

function configurarControlesGlobales() {
    const btnArriba = document.getElementById("btnArriba");
    window.addEventListener("scroll", function(){
        if (btnArriba) {
            btnArriba.style.display = (window.scrollY > 300) ? "block" : "none";
        }
    });

    if (btnArriba) {
        btnArriba.addEventListener("click", function(){
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    const botonModo = document.getElementById("modoOscuro");
    if (botonModo) {
        botonModo.addEventListener("click", function () {
            document.body.classList.toggle("dark-mode");
        });
    }
}

function cargarProductos() {
    const cajaProductos = document.querySelector(".products-grid");
    if (cajaProductos === null) return;
    
    cajaProductos.innerHTML = "";
    
    const productosDestacados = productos.slice(0, 4);
    
    productosDestacados.forEach((producto) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "product-card";
        tarjeta.innerHTML = `
            <img src="${producto.imagen}" alt="${producto.nombre}">
            <h3>${producto.nombre}</h3>
            <p>${producto.descripcion}</p>
            <span class="precio">S/ ${producto.precio.toFixed(2)}</span>
            <button class="btn-add-cart-dinamico" 
                    data-id="${producto.id}" 
                    data-name="${producto.nombre}" 
                    data-price="${producto.precio}">
                🛒 Agregar al Carrito
            </button>
        `;
        cajaProductos.appendChild(tarjeta);
    });

    document.querySelectorAll('.btn-add-cart-dinamico').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            const nombre = this.dataset.name;
            const precio = parseFloat(this.dataset.price);
            agregarAlCarrito(id, nombre, precio);
        });
    });
}

function agregarAlCarrito(id, nombre, precio) {
    const prodOriginal = productos.find(p => Number(p.id) === Number(id));
    
    const prodNombre = prodOriginal ? prodOriginal.nombre : (nombre || "Producto");
    const prodPrecio = prodOriginal ? prodOriginal.precio : (precio || 0);
    const prodImagen = prodOriginal ? prodOriginal.imagen : "imagenes/logo.png";

    const existe = carrito.find(item => Number(item.id) === Number(id));
    
    if (existe) {
        existe.cantidad += 1;
    } else {
        carrito.push({ 
            id: Number(id), 
            nombre: prodNombre, 
            precio: prodPrecio, 
            imagen: prodImagen,
            cantidad: 1 
        });
    }
    
    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarContadorCarrito();
    mostrarCarrito();
    
    if (typeof Swal !== 'undefined') {
        Swal.fire({
            icon: "success",
            title: "¡Agregado!",
            text: `${prodNombre} agregado al carrito`,
            timer: 1500,
            showConfirmButton: false
        });
    }
}

function actualizarContadorCarrito() {
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    
    document.querySelectorAll(".cart-count").forEach(el => {
        el.textContent = totalItems;
    });

    const cartCount = document.getElementById("cartCount");
    if (cartCount) cartCount.textContent = totalItems;
    
    const cartCountNav = document.getElementById("cartCountNav");
    if (cartCountNav) cartCountNav.textContent = totalItems;
}

function mostrarCarrito() {
    const cartItems = document.getElementById("cartItems");
    const cartEmpty = document.getElementById("cartEmpty");
    const cartContent = document.getElementById("cartContent");
    const cartTotal = document.getElementById("cartTotal");
    
    if (!cartItems || !cartEmpty || !cartContent || !cartTotal) return;
    
    if (carrito.length === 0) {
        cartEmpty.style.display = "flex";
        cartContent.style.display = "none";
        return;
    }
    
    cartEmpty.style.display = "none";
    cartContent.style.display = "block";
    
    let html = "";
    let total = 0;
    
    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        
        const prodOriginal = productos.find(p => Number(p.id) === Number(item.id));
        const imagenUrl = item.imagen || (prodOriginal ? prodOriginal.imagen : 'imagenes/logo.png');
        
        html += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <img src="${imagenUrl}" alt="${item.nombre}" class="cart-item-img">
                    <span class="cart-item-name">${item.nombre}</span>
                </div>
                <span class="cart-item-price">S/ ${Number(item.precio).toFixed(2)}</span>
                <div class="cart-item-qty">
                    <button class="qty-btn" onclick="cambiarCantidad(${index}, -1)">-</button>
                    <span>${item.cantidad}</span>
                    <button class="qty-btn" onclick="cambiarCantidad(${index}, 1)">+</button>
                </div>
                <span class="cart-item-subtotal">S/ ${subtotal.toFixed(2)}</span>
                <div>
                    <button class="btn-remove" onclick="eliminarDelCarrito(${index})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    cartItems.innerHTML = html;
    cartTotal.textContent = `S/ ${total.toFixed(2)}`;
}

function cambiarCantidad(index, cambio) {
    carrito[index].cantidad += cambio;
    if (carrito[index].cantidad <= 0) {
        carrito.splice(index, 1);
    }
    localStorage.setItem("carrito", JSON.stringify(carrito));
    actualizarContadorCarrito();
    mostrarCarrito();
}

function eliminarDelCarrito(index) {
    const nombre = carrito[index].nombre;
    
    Swal.fire({
        title: '¿Eliminar producto?',
        text: `¿Seguro que quieres eliminar "${nombre}" del carrito?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            carrito.splice(index, 1);
            localStorage.setItem("carrito", JSON.stringify(carrito));
            actualizarContadorCarrito();
            mostrarCarrito();
            
            Swal.fire({
                icon: 'success',
                title: 'Eliminado',
                text: 'Producto eliminado del carrito',
                timer: 1000,
                showConfirmButton: false
            });
        }
    });
}

function vaciarCarrito() {
    if (carrito.length === 0) {
        Swal.fire({ icon: 'info', title: 'Carrito vacío', text: 'No hay productos en el carrito' });
        return;
    }
    
    Swal.fire({
        title: '¿Vaciar carrito?',
        text: 'Se eliminarán todos los productos del carrito',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, vaciar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            carrito = [];
            localStorage.setItem("carrito", JSON.stringify(carrito));
            actualizarContadorCarrito();
            mostrarCarrito();
            
            Swal.fire({
                icon: 'success',
                title: 'Carrito vacío',
                timer: 1000,
                showConfirmButton: false
            });
        }
    });
}

function finalizarCompra() {
    if (carrito.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Carrito vacío', text: 'Agrega productos antes de finalizar.' });
        return;
    }
    
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    
    Swal.fire({
        title: '¡Confirmar Compra!',
        html: `<p>Total a pagar: <strong>S/ ${total.toFixed(2)}</strong></p>`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Confirmar Compra',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            const compras = JSON.parse(localStorage.getItem("compras")) || [];
            compras.push({ fecha: new Date().toLocaleString(), productos: [...carrito], total });
            localStorage.setItem("compras", JSON.stringify(compras));
            
            carrito = [];
            localStorage.setItem("carrito", JSON.stringify(carrito));
            actualizarContadorCarrito();
            mostrarCarrito();
            
            Swal.fire({ icon: 'success', title: '¡Compra realizada!', text: `Gracias por tu compra.` });
        }
    });
}

function registrarEventosCarrito() {
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            const nombre = this.dataset.name;
            const precio = parseFloat(this.dataset.price);
            agregarAlCarrito(id, nombre, precio);
        });
    });
    
    const clearCart = document.getElementById('clearCart');
    if (clearCart) clearCart.addEventListener('click', vaciarCarrito);
    
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) checkoutBtn.addEventListener('click', finalizarCompra);
}

function guardarContacto(event) {
    event.preventDefault();
    contactos.push({
        nombre: document.getElementById("txtNombreContacto").value,
        correo: document.getElementById("txtCorreoContacto").value,
        telefono: document.getElementById("txtTelefonoContacto").value,
        mensaje: document.getElementById("txtMensajeContacto").value
    });
    localStorage.setItem("contactos", JSON.stringify(contactos));
    Swal.fire({ icon: "success", title: "Mensaje enviado", text: "Gracias por contactarnos." });
    event.target.reset();
}

function guardarSugerencia(event) {
    event.preventDefault();
    sugerencias.push({
        nombre: document.getElementById("txtNombreSugerencia").value,
        correo: document.getElementById("txtCorreoSugerencia").value,
        tipo: document.getElementById("txtTipoSugerencia").value,
        sugerencia: document.getElementById("txtSugerencia").value
    });
    localStorage.setItem("sugerencias", JSON.stringify(sugerencias));
    Swal.fire({ icon: "success", title: "Muchas gracias", text: "Su sugerencia fue registrada." });
    event.target.reset();
}

function guardarNewsletter(event) {
    event.preventDefault();
    const correo = document.getElementById("txtNewsletter").value;
    if (newsletter.some(dato => dato.correo === correo)) {
        Swal.fire({ icon: "info", title: "Registrado", text: "Ese correo ya está registrado." });
        return;
    }
    newsletter.push({ correo });
    localStorage.setItem("newsletter", JSON.stringify(newsletter));
    Swal.fire({ icon: "success", title: "¡Gracias!", text: "Ahora formas parte del Newsletter." });
    event.target.reset();
}

function guardarReclamo(event) {
    event.preventDefault();
    reclamos.push({
        nombre: document.getElementById("txtNombreReclamo").value,
        dni: document.getElementById("txtDni").value,
        domicilio: document.getElementById("txtDomicilio").value,
        telefono: document.getElementById("txtTelefonoReclamo").value,
        correo: document.getElementById("txtCorreoReclamo").value,
        tipoBien: document.getElementById("txtTipoBien").value,
        monto: document.getElementById("txtMonto").value,
        tipoReclamo: document.getElementById("txtTipoReclamo").value,
        detalle: document.getElementById("txtDetalle").value,
        solicitud: document.getElementById("txtSolicitud").value
    });
    localStorage.setItem("reclamos", JSON.stringify(reclamos));
    Swal.fire({ icon: "success", title: "Reclamo registrado", text: "Su reclamo fue enviado correctamente." });
    event.target.reset();
}

function iniciarSesion(event) {
    event.preventDefault();
    const usuario = document.getElementById("txtUsuario").value;
    const password = document.getElementById("txtPassword").value;

    const usuarios = [
        { usuario: "admin", password: "1234", nombre: "Administrador" },
        { usuario: "ventas", password: "ventas123", nombre: "Área de Ventas" }
    ];

    const encontrado = usuarios.find(u => u.usuario === usuario && u.password === password);

    if (encontrado) {
        Swal.fire({ icon: "success", title: "Bienvenido", text: encontrado.nombre });
        event.target.reset();
    } else {
        Swal.fire({ icon: "error", title: "Acceso denegado", text: "Usuario o contraseña incorrectos." });
    }
}