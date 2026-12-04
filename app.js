// =========================================================
// 1. CONFIGURACIÓN DEL NEGOCIO (Fácil de editar por cliente)
// =========================================================
const CONFIG_NEGOCIO = {
  nombre: "Grazza Panamá",
  whatsapp: "50767035076", // Pon tu número real con 507 delante (sin +)
  horario: "Todos los días: 11:30 AM – 10:30 PM",
  direccion: "Plaza Spot 74, San Francisco, Ciudad de Panamá",
  costoDelivery: 2.00,
  envioGratisDesde: 15.00
};

const PRODUCTOS = [
  {
    id: 1,
    nombre: "Clásica Doble Smash",
    descripcion: "Doble carne smash de res, doble queso cheddar, cebolla caramelizada y salsa secreta.",
    precio: 7.50,
    categoria: "hamburguesas",
    imagen: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    nombre: "BBQ Bacon Crispy",
    descripcion: "Carne 100% angus, tocino ahumado crocante, aros de cebolla y salsa BBQ artesanal.",
    precio: 8.75,
    categoria: "hamburguesas",
    imagen: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    nombre: "Combo Lab Pareja",
    descripcion: "2 Hamburguesas Clásicas + 2 Papas medianas + 2 Bebidas a elección.",
    precio: 16.50,
    categoria: "combos",
    imagen: "https://images.unsplash.com/photo-1610614819513-58e34989848b?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    nombre: "Combo Crispy Chicken",
    descripcion: "Hamburguesa de pollo crujiente con miel picante + papas fritas + soda.",
    precio: 8.95,
    categoria: "combos",
    imagen: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 5,
    nombre: "Limonada con Hierbabuena",
    descripcion: "Refrescante limonada natural frappé preparada al momento (16 oz).",
    precio: 2.75,
    categoria: "bebidas",
    imagen: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 6,
    nombre: "Malteada de Oreo & Vainilla",
    descripcion: "Helado cremoso de vainilla batido con galletas Oreo y crema chantilly.",
    precio: 4.50,
    categoria: "postres",
    imagen: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80"
  }
];

// =========================================================
// 2. LÓGICA DE LA APLICACIÓN
// =========================================================
let carrito = [];
let toastTimer;

const productsContainer = document.getElementById("products-container");
const filterBtns = document.querySelectorAll(".filter-btn");
const cartSidebar = document.getElementById("cart-sidebar");
const cartOverlay = document.getElementById("cart-overlay");
const cartItemsContainer = document.getElementById("cart-items-container");
const cartCount = document.getElementById("cart-count");
const cartSubtotalPrice = document.getElementById("cart-subtotal-price");
const cartDeliveryPrice = document.getElementById("cart-delivery-price");
const cartTotalPrice = document.getElementById("cart-total-price");
const deliverySelect = document.getElementById("delivery-type");
const addressInput = document.getElementById("customer-address");

// Cargar datos del negocio en la interfaz
document.getElementById("business-hours").textContent = CONFIG_NEGOCIO.horario;
document.getElementById("business-address").textContent = CONFIG_NEGOCIO.direccion;
document.getElementById("footer-brand").textContent = CONFIG_NEGOCIO.nombre;
document.getElementById("promo-banner").textContent = `🔥 Envío gratis en pedidos mayores a $${CONFIG_NEGOCIO.envioGratisDesde.toFixed(0)}`;

// Mostrar notificación Toast
function mostrarToast(nombreProducto) {
  const toast = document.getElementById("toast-notification");
  document.getElementById("toast-text").textContent = `Agregado: ${nombreProducto}`;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// Renderizar productos
function renderProductos(categoria = "todos") {
  productsContainer.innerHTML = "";
  const filtrados = categoria === "todos"
    ? PRODUCTOS
    : PRODUCTOS.filter(p => p.categoria === categoria);

  filtrados.forEach(producto => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${producto.imagen}" alt="${producto.nombre}" class="product-img">
      <div class="product-info">
        <h3 class="product-title">${producto.nombre}</h3>
        <p class="product-desc">${producto.descripcion}</p>
        <div class="product-bottom">
          <span class="product-price">$${producto.precio.toFixed(2)}</span>
          <button class="add-btn" onclick="agregarAlCarrito(${producto.id})">
            <i class='bx bx-plus'></i> Agregar
          </button>
        </div>
      </div>
    `;
    productsContainer.appendChild(card);
  });
}

// Filtros por categoría
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProductos(btn.dataset.category);
  });
});

// Funciones del Carrito
window.agregarAlCarrito = function(id) {
  const prod = PRODUCTOS.find(p => p.id === id);
  const itemExistente = carrito.find(item => item.id === id);
  if (itemExistente) {
    itemExistente.cantidad++;
  } else {
    carrito.push({ ...prod, cantidad: 1, nota: "" });
  }
  actualizarCarrito();
  mostrarToast(prod.nombre);
};

window.cambiarCantidad = function(id, delta) {
  const item = carrito.find(i => i.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(i => i.id !== id);
  }
  actualizarCarrito();
};

window.actualizarNota = function(id, texto) {
  const item = carrito.find(i => i.id === id);
  if (item) {
    item.nota = texto;
  }
};

function actualizarCarrito() {
  cartItemsContainer.innerHTML = "";
  let subtotal = 0;
  let totalItems = 0;

  if (carrito.length === 0) {
    cartItemsContainer.innerHTML = `<p class="empty-msg">Tu pedido está vacío.<br>¡Agrega algo delicioso del menú!</p>`;
  } else {
    carrito.forEach(item => {
      subtotal += item.precio * item.cantidad;
      totalItems += item.cantidad;
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <div class="cart-item-top">
          <div class="cart-item-info">
            <h4>${item.nombre}</h4>
            <span>$${(item.precio * item.cantidad).toFixed(2)}</span>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="cambiarCantidad(${item.id}, -1)">-</button>
            <span>${item.cantidad}</span>
            <button class="qty-btn" onclick="cambiarCantidad(${item.id}, 1)">+</button>
          </div>
        </div>
        <input
          type="text"
          class="item-note-input"
          placeholder="Nota opcional (ej. sin cebolla, salsa aparte...)"
          value="${item.nota}"
          oninput="actualizarNota(${item.id}, this.value)"
        >
      `;
      cartItemsContainer.appendChild(div);
    });
  }

  // Calcular envío según modalidad y monto
  let costoEnvio = 0;
  if (carrito.length > 0 && deliverySelect.value === "delivery") {
    costoEnvio = subtotal >= CONFIG_NEGOCIO.envioGratisDesde ? 0 : CONFIG_NEGOCIO.costoDelivery;
  }

  const total = subtotal + costoEnvio;

  cartCount.textContent = totalItems;
  cartSubtotalPrice.textContent = `$${subtotal.toFixed(2)}`;
  cartDeliveryPrice.textContent = deliverySelect.value === "pickup"
    ? "$0.00"
    : (costoEnvio === 0 && subtotal > 0 ? "¡Gratis!" : `$${costoEnvio.toFixed(2)}`);
  cartTotalPrice.textContent = `$${total.toFixed(2)}`;
}

// Actualizar cálculo y campo dirección al cambiar Delivery / Retiro
deliverySelect.addEventListener("change", () => {
  addressInput.style.display = deliverySelect.value === "delivery" ? "block" : "none";
  actualizarCarrito();
});

// Abrir y cerrar carrito
document.getElementById("open-cart-btn").addEventListener("click", () => {
  cartSidebar.classList.add("active");
  cartOverlay.classList.add("active");
});

function cerrarCarrito() {
  cartSidebar.classList.remove("active");
  cartOverlay.classList.remove("active");
}

document.getElementById("close-cart-btn").addEventListener("click", cerrarCarrito);
cartOverlay.addEventListener("click", cerrarCarrito);

// Enviar pedido formateado a WhatsApp
document.getElementById("send-whatsapp-btn").addEventListener("click", () => {
  if (carrito.length === 0) {
    alert("Agrega al menos un producto antes de enviar el pedido.");
    return;
  }

  const nombre = document.getElementById("customer-name").value.trim() || "Cliente";
  const esDelivery = deliverySelect.value === "delivery";
  const direccion = addressInput.value.trim();

  if (esDelivery && !direccion) {
    alert("Por favor escribe tu dirección o referencia para el delivery.");
    addressInput.focus();
    return;
  }

  let mensaje = `Hola *${CONFIG_NEGOCIO.nombre}*, me gustaría hacer el siguiente pedido:\n\n`;
  let subtotal = 0;

  carrito.forEach(item => {
    const subItem = item.precio * item.cantidad;
    subtotal += subItem;
    mensaje += `▪ ${item.cantidad}x ${item.nombre} ($${subItem.toFixed(2)})\n`;
    if (item.nota.trim()) {
      mensaje += `   _Nota: ${item.nota.trim()}_\n`;
    }
  });

  const costoEnvio = (esDelivery && subtotal < CONFIG_NEGOCIO.envioGratisDesde)
    ? CONFIG_NEGOCIO.costoDelivery
    : 0;
  const total = subtotal + costoEnvio;

  mensaje += `\n*Subtotal:* $${subtotal.toFixed(2)}`;
  mensaje += `\n*Envío:* ${esDelivery ? (costoEnvio === 0 ? "Gratis" : `$${costoEnvio.toFixed(2)}`) : "Retiro en local"}`;
  mensaje += `\n*Total a pagar:* $${total.toFixed(2)}`;
  mensaje += `\n\n*Cliente:* ${nombre}`;
  if (esDelivery && direccion) {
    mensaje += `\n*Dirección:* ${direccion}`;
  }

  const url = `https://wa.me/${CONFIG_NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, "_blank");
});

// Acceso rápido flotante a WhatsApp (Visible en ambas pestañas)
document.getElementById("float-whatsapp-btn").addEventListener("click", () => {
  const texto = `Hola *${CONFIG_NEGOCIO.nombre}*, me gustaría hacer una consulta.`;
  const url = `https://wa.me/${CONFIG_NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank");
});

// Cambio entre pestañas Menú y Ubicación
const switchBtns = document.querySelectorAll(".switch-btn");
const tabViews = document.querySelectorAll(".tab-view");

switchBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    switchBtns.forEach(b => b.classList.remove("active"));
    tabViews.forEach(view => view.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Inicializar
renderProductos();
actualizarCarrito();
