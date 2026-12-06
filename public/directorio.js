let todosLosProveedores = [];
let proveedoresFiltrados = [];
let categoriaActiva = 'todos';
let paginaActual = 1;
const limitePorPagina = 9;

let favoritosIDs = JSON.parse(localStorage.getItem('utmat_favoritos')) || [];

document.addEventListener('DOMContentLoaded', () => {
  cargarProveedores();
  actualizarContadorFavoritos();
});

async function cargarProveedores() {
  try {
    const respuesta = await fetch('/api/proveedores');
    if (!respuesta.ok) throw new Error('Error al cargar datos');
    
    todosLosProveedores = await respuesta.json();
    aplicarFiltros();
  } catch (error) {
    console.error('Error:', error);
    mostrarToast('❌ No se pudieron cargar los proveedores', 'error');
  }
}

function filtrarSubcategoria(valor, categoriaPadre) {
  if (!valor) return;

  const buscadorInput = document.getElementById('buscador');
  if (buscadorInput) {
    buscadorInput.value = valor;
  }

  categoriaActiva = categoriaPadre;

  const idsSelects = ['selectOficios', 'selectNegocios', 'selectProductos', 'selectProfesionales'];
  idsSelects.forEach(id => {
    const el = document.getElementById(id);
    if (el && el.value !== valor) {
      el.selectedIndex = 0;
    }
  });

  aplicarFiltros();
}

function limpiarFiltrosTotal(e) {
  if (e) e.preventDefault();
  const buscadorInput = document.getElementById('buscador');
  if (buscadorInput) buscadorInput.value = '';

  categoriaActiva = 'todos';

  const idsSelects = ['selectOficios', 'selectNegocios', 'selectProductos', 'selectProfesionales'];
  idsSelects.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.selectedIndex = 0;
  });

  aplicarFiltros();
}

function aplicarFiltros() {
  const textoBuscador = document.getElementById('buscador')?.value.toLowerCase().trim() || '';
  const orden = document.getElementById('selectOrdenFilter')?.value || 'recientes';

  proveedoresFiltrados = todosLosProveedores.filter(p => {
    const coincideTexto = !textoBuscador || 
      (p.oficio && p.oficio.toLowerCase().includes(textoBuscador)) ||
      (p.nombreProveedor && p.nombreProveedor.toLowerCase().includes(textoBuscador)) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(textoBuscador)) ||
      (p.categoria && p.categoria.toLowerCase().includes(textoBuscador)) ||
      (p.promocionUTMAT && p.promocionUTMAT.toLowerCase().includes(textoBuscador));

    const coincideCategoria = (categoriaActiva === 'todos') || 
      (p.categoria && p.categoria.toLowerCase() === categoriaActiva.toLowerCase());

    return coincideTexto && coincideCategoria;
  });

  if (orden === 'rating') {
    proveedoresFiltrados.sort((a, b) => calcularPromedioRating(b.calificaciones) - calcularPromedioRating(a.calificaciones));
  } else if (orden === 'az') {
    proveedoresFiltrados.sort((a, b) => (a.oficio || '').localeCompare(b.oficio || ''));
  } else {
    proveedoresFiltrados.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  paginaActual = 1;
  renderizarTarjetas();
}

function renderizarTarjetas() {
  const contenedor = document.getElementById('cuerpoTabla');
  const btnCargarMas = document.getElementById('btnCargarMas');
  if (!contenedor) return;

  const totalAMostrar = paginaActual * limitePorPagina;
  const listaVisibles = proveedoresFiltrados.slice(0, totalAMostrar);

  if (proveedoresFiltrados.length === 0) {
    contenedor.innerHTML = `
      <div class="sin-resultados" style="grid-column: 1/-1; text-align: center; padding: 40px; background: #fff; border-radius: 16px; border: 1px dashed #cbd5e1;">
        <span style="font-size: 36px; display: block; margin-bottom: 8px;">🔍</span>
        <h3>No se encontraron servicios</h3>
        <p style="color: #64748b; font-size: 14px;">Intenta con otra opción del menú o borra la búsqueda.</p>
        <button onclick="limpiarFiltrosTotal()" style="margin-top: 12px; padding: 8px 16px; background: #4f46e5; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-weight: 700;">Ver todos los servicios</button>
      </div>
    `;
    if (btnCargarMas) btnCargarMas.style.display = 'none';
    return;
  }

  contenedor.innerHTML = listaVisibles.map(p => {
    const promedio = calcularPromedioRating(p.calificaciones);
    const esFav = favoritosIDs.includes(p._id);
    const numReviews = p.calificaciones ? p.calificaciones.length : 0;
    const catClase = (p.categoria || 'Otra').toLowerCase().replace(/\s+/g, '');

    return `
      <div class="compact-card" id="card-${p._id}" onclick="seleccionarProveedor('${p._id}')">
        <div class="card-thumb-wrapper">
          <img src="${p.imagenPrincipal || 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=500&q=80'}" 
               alt="${p.oficio}" 
               class="card-thumb"
               onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=500&q=80';">
          
          ${p.verificado ? '<span class="verified-badge">✓ Verificado</span>' : ''}
          
          <button class="btn-fav ${esFav ? 'active' : ''}" onclick="toggleFavorito(event, '${p._id}')">
            ${esFav ? '❤️' : '🤍'}
          </button>
        </div>

        <div class="card-compact-body">
          <div class="card-head-info">
            <h3 class="card-title">${p.oficio || 'Servicio Sin Nombre'}</h3>
            <span class="badge badge-${catClase}">${p.categoria || 'General'}</span>
          </div>

          <p class="card-provider-name">👤 ${p.nombreProveedor || 'Comunidad UTMAT'}</p>

          <div class="stars-row">
            <span class="stars">${generarEstrellasHTML(promedio)}</span>
            <span class="rating-num">${promedio.toFixed(1)} (${numReviews})</span>
          </div>

          ${p.promocionUTMAT ? `<div class="card-promo-tag">🎁 ${p.promocionUTMAT}</div>` : ''}

          <p class="card-short-desc">${p.descripcion || 'Sin descripción disponible.'}</p>
          
          <p class="card-location-tag">📍 ${p.direccion || 'Aguascalientes'}</p>
        </div>
      </div>
    `;
  }).join('');

  if (btnCargarMas) {
    if (totalAMostrar < proveedoresFiltrados.length) {
      btnCargarMas.style.display = 'block';
    } else {
      btnCargarMas.style.display = 'none';
    }
  }
}

function seleccionarProveedor(id) {
  document.querySelectorAll('.compact-card').forEach(c => c.classList.remove('selected'));
  const tarjetaSelec = document.getElementById(`card-${id}`);
  if (tarjetaSelec) tarjetaSelec.classList.add('selected');

  const p = todosLosProveedores.find(item => item._id === id);
  if (!p) return;

  const panel = document.getElementById('panelDetalle');
  if (!panel) return;

  const promedio = calcularPromedioRating(p.calificaciones);
  const esFav = favoritosIDs.includes(p._id);
  const numReviews = p.calificaciones ? p.calificaciones.length : 0;

  const opinionesHTML = (p.calificaciones && p.calificaciones.length > 0)
    ? p.calificaciones.map(c => `
        <div class="opinion-card">
          <div class="opinion-head">
            <strong>${c.nombreUsuario || 'Usuario UTMAT'}</strong>
            <span class="stars-sm">${generarEstrellasHTML(c.puntuacion)}</span>
          </div>
          <p class="opinion-text">${c.comentario || 'Sin comentario.'}</p>
        </div>
      `).join('')
    : '<p class="desc-sub">Aún no hay calificaciones. ¡Sé el primero en opinar!</p>';

  panel.innerHTML = `
    <div class="detail-card-view">
      <div class="detail-hero-img">
        <img src="${p.imagenPrincipal || 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=800&q=80'}" alt="${p.oficio}">
        <button class="btn-fav-large" onclick="toggleFavorito(event, '${p._id}')">
          ${esFav ? '❤️ En Favoritos' : '🤍 Agregar a Favoritos'}
        </button>
      </div>

      <div class="detail-header">
        <h2>${p.oficio || 'Servicio'}</h2>
        <span class="badge badge-${(p.categoria || 'Otra').toLowerCase().replace(/\s+/g, '')}">${p.categoria || 'General'}</span>
      </div>

      <p class="card-provider-name" style="margin-bottom: 10px;">Por: <strong>${p.nombreProveedor || 'Comunidad UTMAT'}</strong></p>

      <div class="detail-rating-row">
        <span class="stars-gold">${generarEstrellasHTML(promedio)}</span>
        <span class="score">${promedio.toFixed(1)}</span>
        <span class="reviews-count">(${numReviews} opiniones)</span>
      </div>

      ${p.promocionUTMAT ? `
        <div class="promo-banner-detail">
          🎁 <strong>Descuento Especial UTMAT:</strong> ${p.promocionUTMAT}
        </div>
      ` : ''}

      <p class="detail-location">📍 <strong>Ubicación:</strong> ${p.direccion || 'Aguascalientes, Ags.'}</p>

      <div class="detail-section">
        <h4>DESCRIPCIÓN DEL SERVICIO</h4>
        <p class="desc-full">${p.descripcion || 'Sin descripción detallada.'}</p>
      </div>

      <div class="detail-section">
        <h4>CONTACTO Y COTIZACIÓN DIRECTA</h4>
        <div class="phone-number">
          📞 ${p.telefono || 'Sin teléfono disponible'}
        </div>
        <div class="contact-buttons-group">
          <a href="https://wa.me/52${p.telefono}" target="_blank" class="btn-action btn-whatsapp">
            💬 Enviar WhatsApp
          </a>
        </div>
        <div class="secondary-actions-group">
          <button class="btn-action btn-share" onclick="compartirProveedor('${p._id}')">
            🔗 Compartir Servicio
          </button>
          <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.direccion || 'Aguascalientes')}" target="_blank" class="btn-action btn-maps">
            📍 Ver en Google Maps
          </a>
        </div>
      </div>

      <div class="detail-section">
        <h4>OPINIONES DE LA COMUNIDAD (${numReviews})</h4>
        ${opinionesHTML}

        <div class="form-calificar-box">
          <h5>⭐ Deja tu calificación</h5>
          <form onsubmit="guardarCalificacion(event, '${p._id}')">
            <input type="text" id="inputNombreReview" class="input-light" placeholder="Tu Nombre o Apodo" required>
            
            <div class="stars-picker">
              <span>Puntuación:</span>
              <div class="estrellas-rating">
                <input type="radio" id="star5" name="puntuacion" value="5" required><label for="star5">★</label>
                <input type="radio" id="star4" name="puntuacion" value="4"><label for="star4">★</label>
                <input type="radio" id="star3" name="puntuacion" value="3"><label for="star3">★</label>
                <input type="radio" id="star2" name="puntuacion" value="2"><label for="star2">★</label>
                <input type="radio" id="star1" name="puntuacion" value="1"><label for="star1">★</label>
              </div>
            </div>

            <textarea id="inputComentarioReview" class="input-light" rows="2" placeholder="Escribe tu opinión sobre el servicio..."></textarea>
            
            <button type="submit" class="btn-submit-review">Publicar Opinión</button>
          </form>
        </div>
      </div>
    </div>
  `;
}

function cargarMasPagina() {
  paginaActual++;
  renderizarTarjetas();
}

function seleccionarProveedorPorOficio(nombreOficio) {
  const p = todosLosProveedores.find(item => item.oficio && item.oficio.toLowerCase().includes(nombreOficio.toLowerCase()));
  if (p) {
    seleccionarProveedor(p._id);
    const panel = document.getElementById('panelDetalle');
    if (panel) panel.scrollIntoView({ behavior: 'smooth' });
  } else {
    mostrarToast('🔍 Servicio no encontrado en la base de datos actual', 'advertencia');
  }
}

function toggleFavorito(event, id) {
  event.stopPropagation();
  const idx = favoritosIDs.indexOf(id);
  if (idx > -1) {
    favoritosIDs.splice(idx, 1);
    mostrarToast('🤍 Eliminado de Favoritos', 'advertencia');
  } else {
    favoritosIDs.push(id);
    mostrarToast('❤️ Guardado en Favoritos', 'exito');
  }

  localStorage.setItem('utmat_favoritos', JSON.stringify(favoritosIDs));
  actualizarContadorFavoritos();
  renderizarTarjetas();

  const panel = document.getElementById('panelDetalle');
  if (panel && panel.querySelector('.detail-card-view')) {
    const seleccionado = todosLosProveedores.find(p => p._id === id);
    if (seleccionado) seleccionarProveedor(id);
  }
}

function actualizarContadorFavoritos() {
  const countEl = document.getElementById('favCount');
  if (countEl) countEl.innerText = `(${favoritosIDs.length})`;
}

function mostrarFavoritos(e) {
  if (e) e.preventDefault();
  proveedoresFiltrados = todosLosProveedores.filter(p => favoritosIDs.includes(p._id));
  paginaActual = 1;
  renderizarTarjetas();
  if (favoritosIDs.length === 0) {
    mostrarToast('Aún no tienes favoritos guardados', 'advertencia');
  }
}

async function guardarCalificacion(event, id) {
  event.preventDefault();
  const nombre = document.getElementById('inputNombreReview')?.value;
  const comentario = document.getElementById('inputComentarioReview')?.value;
  const puntuacionEl = document.querySelector('input[name="puntuacion"]:checked');

  if (!puntuacionEl) {
    mostrarToast('Por favor selecciona una puntuación', 'advertencia');
    return;
  }

  try {
    const respuesta = await fetch(`/api/proveedores/${id}/calificar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nombreUsuario: nombre,
        puntuacion: parseInt(puntuacionEl.value),
        comentario: comentario
      })
    });

    if (respuesta.ok) {
      mostrarToast('⭐ ¡Gracias por tu calificación!', 'exito');
      await cargarProveedores();
      seleccionarProveedor(id);
    } else {
      mostrarToast('Error al enviar la calificación', 'error');
    }
  } catch (error) {
    console.error(error);
    mostrarToast('Error de conexión', 'error');
  }
}

function compartirProveedor(id) {
  const url = `${window.location.origin}/directorio#card-${id}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url);
    mostrarToast('🔗 ¡Enlace copiado al portapapeles!', 'exito');
  } else {
    mostrarToast('Copia la URL de tu navegador', 'advertencia');
  }
}

function calcularPromedioRating(calificaciones) {
  if (!calificaciones || calificaciones.length === 0) return 5.0;
  const suma = calificaciones.reduce((acc, curr) => acc + (curr.puntuacion || 5), 0);
  return suma / calificaciones.length;
}

function generarEstrellasHTML(rating) {
  const r = Math.round(rating);
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += i <= r ? '★' : '☆';
  }
  return html;
}

function mostrarToast(mensaje, tipo = 'exito') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast-notification toast-${tipo}`;

  let icono = '✨';
  if (tipo === 'exito') icono = '✅';
  if (tipo === 'advertencia') icono = '⚠️';
  if (tipo === 'error') icono = '❌';

  toast.innerHTML = `<span class="toast-icon">${icono}</span><span class="toast-text">${mensaje}</span>`;
  container.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 10);

  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}