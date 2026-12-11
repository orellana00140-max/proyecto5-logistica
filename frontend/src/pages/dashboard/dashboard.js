// Página: Dashboard — Responsable: Persona 6
import { Chart, registerables } from 'chart.js';
import * as servicio from '../../services/dashboard.service.js';
import { mensajeError } from '../../services/api.js';
import { escapeHTML } from '../../utils/escapeHTML.js';

Chart.register(...registerables);
let graficos = [];

const L = (n) => `L. ${Number(n).toFixed(2)}`;

const tarjeta = (titulo, valor, clase = 'text-dark') => `
  <div class="col-6 col-lg-3">
    <div class="card shadow-sm h-100"><div class="card-body">
      <div class="text-muted small">${escapeHTML(titulo)}</div>
      <div class="fs-3 fw-bold ${clase}">${escapeHTML(valor)}</div>
    </div></div>
  </div>`;

function grafico(canvas, tipo, etiquetas, datos, titulo) {
  graficos.push(new Chart(canvas, {
    type: tipo,
    data: {
      labels: etiquetas,
      datasets: [{
        label: titulo,
        data: datos,
        backgroundColor: ['#4a3222', '#c8921f', '#8a6a4a', '#2e7d32', '#1565c0', '#999'],
        borderColor: '#c8921f',
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: tipo === 'doughnut' } },
      scales: tipo === 'doughnut' ? {} : { y: { beginAtZero: true, ticks: { precision: 0 } } }
    }
  }));
}

export async function render(contenedor) {
  graficos.forEach((g) => g.destroy());
  graficos = [];
  contenedor.innerHTML = '<h3 class="mb-3">Dashboard</h3><p class="text-muted">Cargando…</p>';

  try {
    const d = await servicio.resumen();
    const k = d.kpis;

    contenedor.innerHTML = `
      <h3 class="mb-3">Dashboard</h3>
      <div class="row g-3 mb-4">
        ${tarjeta('Envíos totales', k.total_envios)}
        ${tarjeta('Envíos hoy', k.envios_hoy)}
        ${tarjeta('En proceso', k.en_proceso, 'text-warning')}
        ${tarjeta('Entregados', k.entregados, 'text-success')}
        ${tarjeta('Ingresos cobrados', L(k.ingresos), 'text-success')}
        ${tarjeta('Por cobrar', L(k.por_cobrar), 'text-danger')}
        ${tarjeta('Clientes activos', k.clientes_activos)}
        ${tarjeta('Sucursales activas', k.sucursales_activas)}
        ${tarjeta('Envíos sin facturar', k.sin_facturar)}
      </div>
      <div class="row g-3 mb-4">
        <div class="col-lg-4"><div class="card shadow-sm"><div class="card-body">
          <h6>Envíos por estado</h6><canvas id="gEstado"></canvas></div></div></div>
        <div class="col-lg-4"><div class="card shadow-sm"><div class="card-body">
          <h6>Envíos últimos 7 días</h6><canvas id="gDias"></canvas></div></div></div>
        <div class="col-lg-4"><div class="card shadow-sm"><div class="card-body">
          <h6>Ingresos por mes (L.)</h6><canvas id="gMeses"></canvas></div></div></div>
      </div>
      <h5>Últimos envíos</h5>
      <div class="table-responsive bg-white rounded shadow-sm">
        <table class="table table-striped mb-0">
          <thead><tr><th>Código</th><th>Remitente</th><th>Destinatario</th><th>Estado</th><th class="text-end">Costo</th></tr></thead>
          <tbody>${d.envios_recientes.map((e) => `
            <tr><td>${escapeHTML(e.codigo_tracking)}</td><td>${escapeHTML(e.remitente)}</td>
            <td>${escapeHTML(e.destinatario)}</td><td>${escapeHTML(e.estado)}</td>
            <td class="text-end">${L(e.costo_envio)}</td></tr>`).join('')
            || '<tr><td colspan="5" class="text-center text-muted">Sin envíos</td></tr>'}</tbody>
        </table>
      </div>`;

    grafico(contenedor.querySelector('#gEstado'), 'doughnut',
      d.envios_por_estado.map((x) => x.estado), d.envios_por_estado.map((x) => x.cantidad), 'Envíos');
    grafico(contenedor.querySelector('#gDias'), 'bar',
      d.envios_ultimos_dias.map((x) => x.dia), d.envios_ultimos_dias.map((x) => x.cantidad), 'Envíos');
    grafico(contenedor.querySelector('#gMeses'), 'line',
      d.ingresos_mensuales.map((x) => x.mes), d.ingresos_mensuales.map((x) => Number(x.total)), 'Ingresos');
  } catch (err) {
    contenedor.innerHTML = `<h3>Dashboard</h3><div class="alert alert-danger">${escapeHTML(mensajeError(err))}</div>`;
  }
}
