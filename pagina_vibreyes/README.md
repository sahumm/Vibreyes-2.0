# 👁️ Vibreyes — Sitio Web Oficial

> Tecnología para una movilidad más inteligente.

Sitio web oficial del proyecto **Vibreyes**, lentes inteligentes que ayudan a personas con discapacidad visual a detectar obstáculos mediante sensores ultrasónicos y vibración háptica.

🌐 **Sitio en vivo:** [vibreyes.netlify.app](https://vibreyes.netlify.app)

---

## 📁 Estructura de archivos

```
vibreyes/
│
├── index.html              → Página principal
├── actualizaciones.html    → Tablero de actualizaciones del proyecto
│
├── styles.css              → Estilos globales (ambas páginas)
├── actualizaciones.css     → Estilos específicos del tablero
│
├── script.js               → JavaScript global (partículas, navbar, formulario)
├── actualizaciones.js      → JavaScript del tablero (filtros, contador)
│
├── manual_vibreyes.pdf     → Manual de usuario descargable
│
└── img/                    → Carpeta de imágenes
    ├── competencia.jpeg
    ├── lentes3d.jpeg
    ├── logo.jpeg
    ├── pagina.png
    └── vibrador.jpeg
```

---

> ⚠️ El formulario de contacto requiere internet para funcionar (usa Formspree).

---

## ✉️ Formulario de contacto (Formspree)

El formulario de la sección **Preguntas** envía mensajes a `vibreyes348@gmail.com` usando [Formspree](https://formspree.io).

**¿Cómo funciona?**
1. El usuario llena el formulario y da clic en Enviar
2. JavaScript manda los datos a Formspree en segundo plano
3. Formspree reenvía el mensaje al correo configurado
4. El usuario ve el mensaje de confirmación sin salir de la página

**¿Cómo cambiar el correo destino?**
1. Entra a [formspree.io](https://formspree.io) con la cuenta de Vibreyes
2. Crea un nuevo form y copia el ID (ej. `xlgolqkp`)
3. En `script.js` busca la línea:
   ```js
   fetch('https://formspree.io/f/xlgolqkp', {
   ```
4. Reemplaza el ID por el nuevo
5. Guarda y vuelve a subir el archivo a Netlify

---

## 📋 Cómo agregar una actualización

Abre `actualizaciones.html` y busca el comentario:
```html
<!-- CÓMO AGREGAR UNA NUEVA ACTUALIZACIÓN -->
```

Copia cualquier bloque `<article>` completo y pégalo **antes del primero** para que aparezca arriba. Luego cambia estos valores:

| Campo | Descripción |
|---|---|
| `data-categoria` | `hardware` / `software` / `competencia` / `diseno` / `logro` |
| `upd-tag` y clase `tag-*` | Etiqueta de color de la categoría |
| `upd-date` | La fecha de la actualización |
| `upd-title-card` | Título de la tarjeta |
| `upd-text` | Descripción de la actualización |
| `img src` | Ruta de la imagen (ej. `img/mi-foto.jpg`) |

**Ejemplo de una tarjeta nueva:**
```html
<article class="upd-card reveal" data-categoria="hardware">
  <div class="upd-img">
    <img src="img/mi-nueva-foto.jpg" alt="Descripción de la imagen" />
    <div class="upd-img-overlay"></div>
  </div>
  <div class="upd-body">
    <div class="upd-meta">
      <span class="upd-tag tag-hardware">Hardware</span>
      <span class="upd-date">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        Enero 2026
      </span>
    </div>
    <h2 class="upd-title-card">Título de la actualización</h2>
    <p class="upd-text">Descripción de lo que pasó en esta actualización del proyecto.</p>
    <div class="upd-footer-card">
      <span class="upd-chip">Etiqueta 1</span>
      <span class="upd-chip">Etiqueta 2</span>
    </div>
  </div>
</article>
```

> Si no tienes imagen, elimina todo el bloque `<div class="upd-img">...</div>` y la tarjeta mostrará un placeholder automáticamente.

## 🎨 Colores y tipografías

| Elemento | Valor |
|---|---|
| Fondo principal | `#060A10` |
| Acento cian | `#00E5FF` |
| Acento violeta | `#7C3AED` |
| Texto principal | `#E2E8F0` |
| Fuente display | Orbitron |
| Fuente cuerpo | Rajdhani |
| Fuente mono | Share Tech Mono |

---

## 🛠️ Tecnologías utilizadas

- **HTML5 / CSS3 / JavaScript** — sin frameworks
- **Formspree** — envío de formulario sin backend
- **Netlify** — hosting gratuito con despliegue por drag & drop
- **Google Fonts** — Orbitron, Rajdhani, Share Tech Mono

---

## 👥 Equipo

Proyecto desarrollado por el equipo **Vibreyes**
📍 San Luis Potosí, México
📧 vibreyes348@gmail.com
📸 [@vibreyes](https://www.instagram.com/vibreyes/)

---

## 📄 Licencia

© 2025 Vibreyes. Todos los derechos reservados.
Proyecto de innovación estudiantil — Preparatoria Técnica, San Luis Potosí.
