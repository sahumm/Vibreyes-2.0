/* =========================================
   VIBREYES — ACTUALIZACIONES JS
   ========================================= */

'use strict';

// ---- CONTADOR DE ACTUALIZACIONES ----
const cards = document.querySelectorAll('.upd-card');
const totalEl = document.getElementById('totalUpdates');
if (totalEl) totalEl.textContent = `${cards.length} actualizaciones`;

// ---- FILTROS ----
const filterBtns = document.querySelectorAll('.filter-btn');
const grid       = document.getElementById('updGrid');
const emptyState = document.getElementById('updEmpty');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Activar botón
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    let visible = 0;

    cards.forEach(card => {
      const cat = card.dataset.categoria;
      const show = filter === 'all' || cat === filter;
      card.classList.toggle('hidden', !show);
      if (show) visible++;
    });

    // Mostrar empty state si no hay resultados
    emptyState.classList.toggle('show', visible === 0);
  });
});

// ---- IMÁGENES ROTAS — MOSTRAR PLACEHOLDER ----
document.querySelectorAll('.upd-img img').forEach(img => {
  img.addEventListener('error', () => {
    const container = img.parentElement;
    container.innerHTML = `
      <div style="
        width:100%; height:100%;
        display:flex; flex-direction:column;
        align-items:center; justify-content:center;
        gap:10px; color:var(--text-muted);
      ">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.3">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        <span style="font-family:var(--font-mono);font-size:.65rem;letter-spacing:.1em;opacity:.4">SIN IMAGEN</span>
      </div>
    `;
  });
});
