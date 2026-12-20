// Flylike Experiences · lógica compartida.
// Todo el contenido sale de data/experiencias.json: para cambiar un viaje, una foto o un precio, se edita ese archivo.
const FL = {
  datos: null,
  async cargar() {
    if (this.datos) return this.datos;
    const r = await fetch('data/experiencias.json', { cache: 'no-store' });
    this.todo = await r.json(); this.datos = this.todo.experiencias;
    return this.datos;
  },
  param(k) { return new URLSearchParams(location.search).get(k); },
  async una() { const d = await this.cargar(); return d.find(e => e.slug === this.param('v')) || d[0]; },
  e(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  foto(x, clase = '', alt = '') {
    const u = x.portada || (x.fotos || [])[0];
    if (u) return `<img class="${clase}" src="${this.e(u)}" alt="${this.e(alt || x.titulo)}" loading="lazy">`;
    return `<div class="${clase} ph ph-${x.color || 'coral'}">${this.e(x.foto_pendiente || 'Foto por poner')}</div>`;
  },
  agotado(x) { return x.estado === 'sold_out'; },
  etiqueta(x) {
    if (this.agotado(x)) return 'Agotado';
    if (x.estado === 'nuevo') return 'Nuevo';
    if (x.estado === 'proximamente') return 'Próximamente';
    if (x.cupo && x.ocupados != null && x.cupo - x.ocupados <= 6) return `Quedan ${x.cupo - x.ocupados} lugares`;
    return '';
  },
  esViaje(x) { return x.tipo === 'viaje'; },
  // Viajes de varios días: por recomendación. Talleres y day trips: reserva directa.
  siguiente(x) { return x.acceso === 'recomendacion' ? `acceso.html?v=${x.slug}` : `pago.html?v=${x.slug}`; },
  sena(x) {
    const m = String(x.precio || '').match(/([^\d]*)([\d.,]+)/);
    if (!m) return null;
    const n = parseFloat(m[2].replace(/\./g, '').replace(',', '.'));
    const pref = m[1].trim() || '$';
    const f = v => pref + ' ' + v.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return this.esViaje(x) ? { total: f(n), hoy: f(n / 2), saldo: f(n / 2), pct: '50%' } : { total: f(n), hoy: f(n), saldo: null, pct: '100%' };
  },
  cabecera(activo = 'viajes', volver = '') {
    const izq = volver
      ? `<a class="volver" href="${volver}" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4A423A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></a>`
      : '';
    return `<div class="banda"></div><header class="top"><div class="barra">${izq}<a class="marca" href="index.html"><img src="img/logo.png" alt=""><span>Flylike Experiences</span></a><span style="width:44px"></span></div>
      ${volver ? '' : `<nav aria-label="Secciones"><a class="${activo === 'viajes' ? 'on' : ''}" href="index.html#viajes">Viajes</a><a class="${activo === 'exp' ? 'on' : ''}" href="index.html#experiencias">Experiencias</a><a href="index.html#como">Cómo viajamos</a><a href="index.html#viajeras">Viajeras</a><a href="https://flylikestore.com">Tienda</a></nav>`}</header>`;
  }
};

// Lista de espera: escribe en Supabase (proyecto Flylike) con la clave pública. El visitante puede anotarse pero no leer.
FL.SB = { url: 'https://lxmovwgtfdrtkdfoknhu.supabase.co', key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4bW92d2d0ZmRydGtkZm9rbmh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0ODUyMDQsImV4cCI6MjA5NzA2MTIwNH0.1Xx9Ye8Ki4Ylq9bL2XuSvj3lP6FlmF8s45DJKVH9sks' };
FL.anotar = async (datos) => {
  const r = await fetch(FL.SB.url + '/rest/v1/viaje_solicitudes', {
    method: 'POST',
    headers: { apikey: FL.SB.key, Authorization: 'Bearer ' + FL.SB.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(Object.assign({ slug: 'guatemala', tipo: 'lista_espera', origen: 'web' }, datos))
  });
  if (!r.ok) throw new Error(await r.text());
};
