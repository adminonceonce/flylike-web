// Flylike Experiences · lógica compartida.
// Todo el contenido sale de data/experiencias.json: para cambiar un viaje, una foto o un precio, se edita ese archivo.
const FL = {
  // Banderita del país (imagen, para que se vea igual en Mac, Windows y celular)
  bandera(pais) {
    const c = { 'argentina': 'ar', 'uruguay': 'uy', 'estados unidos': 'us', 'guatemala': 'gt', 'españa': 'es', 'colombia': 'co', 'república dominicana': 'do', 'méxico': 'mx', 'mexico': 'mx', 'perú': 'pe', 'peru': 'pe', 'chile': 'cl' }[String(pais || '').trim().toLowerCase()];
    return c ? ` <img class="bandera" src="https://flagcdn.com/${c}.svg" alt="" width="18" height="13">` : '';
  },
  // Menú "Viajes grupales": los viajes agrupados por región y país
  pais(x) { return /m[eé]xico|puebla|cdmx|charro/i.test([x.lugar, x.anfitrion, x.titulo].join(' ')) ? 'México' : 'Guatemala'; },
  async menuViajes() {
    const btn = document.querySelector('.nav-viajes'), panel = document.getElementById('menuViajes');
    if (!btn || !panel) return;
    const d = await this.cargar();
    const viajes = d.filter(x => this.esViaje(x) || x.en_viajes);
    const regiones = [['Norteamérica', ['México']], ['Centroamérica', ['Guatemala']]];
    panel.innerHTML = '<div class="mv-cols">' + regiones.map(([r, paises]) => `<div><div class="eyebrow">${r}</div>` + paises.map(p => {
      const vs = viajes.filter(v => this.pais(v) === p);
      return `<b class="mv-pais">${p}</b>` + (vs.length ? vs.map(v => `<a href="viaje.html?v=${v.slug}"${this.pasado(v) ? ' class="mv-vivida"' : ''}>${this.e(v.titulo)}${this.pasado(v) ? ' <em class="mv-ya">Sold out</em>' : /^Quedan/.test(this.etiqueta(v)) ? ` <em class="mv-quedan">${this.e(this.etiqueta(v))}</em>` : this.agotado(v) ? ' <em>agotado</em>' : v.estado === 'proximamente' ? ' <em>lista de espera</em>' : ''}</a>`).join('') : '<span class="mv-pronto">Próximamente</span>');
    }).join('') + '</div>').join('') + '</div>';
    const abre = on => { panel.hidden = !on; btn.setAttribute('aria-expanded', on); };
    btn.onclick = e => { e.stopPropagation(); abre(panel.hidden); };
    document.addEventListener('click', e => { if (!panel.contains(e.target)) abre(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') abre(false); });
  },
  datos: null,
  async cargar() {
    if (this.datos) return this.datos;
    const r = await fetch('data/experiencias.json', { cache: 'no-store' });
    this.todo = await r.json(); this.datos = this.todo.experiencias;
    try { await this.envivo(this.datos); } catch (e) { console.warn('Panel no disponible, uso data/experiencias.json', e); }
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
  agotado(x) { return x.estado === 'sold_out' || x.estado === 'pasado'; },
  pasado(x) { return x.estado === 'pasado'; },
  etiqueta(x) {
    if (x.estado === 'pasado') return 'Experiencia ya vivida';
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
  bloqueMarianela(titulo, M, bio) {
    const O = this.todo.ohlala || {}, notas = (O.notas || []).filter(n => n.destacada);
    const b = (bio || M.bio || '').split('\n\n').map(p => `<p>${this.e(p).replace('revista Ohlalá!', `<a class="v-ig" href="${this.e(O.autora || '#')}" target="_blank" rel="noopener">revista Ohlalá!</a>`)}</p>`).join('');
    return `<h2 class="v-h2">${this.e(titulo)}</h2><div class="anf">${M.foto ? `<img src="${this.e(M.foto)}" alt="${this.e(M.nombre || '')}">` : ''}<div><b class="anf-nombre">${this.e(M.nombre || '')}</b>${M.ig ? `<a class="anf-ig" href="${this.e(M.ig_url || 'https://www.instagram.com/' + String(M.ig).replace(/^@/, '') + '/')}" target="_blank" rel="noopener">${this.e(M.ig.startsWith('@') ? M.ig : '@' + M.ig)} ↗</a>` : ''}<div class="bio">${b}</div>${notas.length ? `<div class="ohlala"><b>Algunas de sus notas en Ohlalá!</b><ul>${notas.map(n => `<li><a href="${this.e(n.u)}" target="_blank" rel="noopener">${this.e(n.t)} ↗</a></li>`).join('')}</ul><a class="ohlala-todas" href="${this.e(O.autora)}" target="_blank" rel="noopener">Ver todas sus notas ↗</a></div>` : ''}</div></div>`;
  },
  cabecera(activo = 'viajes', volver = '') {
    const izq = volver
      ? `<a class="volver" href="${volver}" aria-label="Volver"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4A423A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></a>`
      : '';
    return `<header class="top"><div class="barra">${izq}<a class="marca" href="index.html"><img src="img/logo.png" alt=""><span>Flylike Experiences</span></a><span style="width:44px"></span></div>
      ${volver ? '' : `<nav aria-label="Secciones"><button type="button" class="nav-viajes ${activo === 'viajes' ? 'on' : ''}" aria-expanded="false" aria-controls="menuViajes">Viajes grupales <span aria-hidden="true">▾</span></button><a class="${activo === 'exp' ? 'on' : ''}" href="talleres.html">Talleres</a><a class="${activo === 'nos' ? 'on' : ''}" href="nosotros.html">Nosotros</a><a class="${activo === 'imp' ? 'on' : ''}" href="impacto.html">Impacto</a><a class="${activo === 'faq' ? 'on' : ''}" href="preguntas.html">Preguntas</a><a href="https://flylikestore.com" target="_blank" rel="noopener">Tienda ↗</a></nav>
      <div class="menu-viajes" id="menuViajes" hidden></div>`}</header>`;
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

// Lo que Marianela edita en su panel (editor de viajes y experiencias, tabla viaje_landing) se ve aquí al momento.
// Los viajes que no están en el panel (los del Charro) salen de data/experiencias.json.
FL.envivo = async (lista) => {
  const r = await fetch(FL.SB.url + '/rest/v1/viaje_landing?select=slug,tipo,titulo_hub,resumen,portada,publicado,data', {
    headers: { apikey: FL.SB.key, Authorization: 'Bearer ' + FL.SB.key }, cache: 'no-store' });
  if (!r.ok) throw new Error('viaje_landing ' + r.status);
  const filas = await r.json();
  const txt = h => { const d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<\/(p|li|div)>|<br\s*\/?>/gi, '\n'); return d.textContent.replace(/\n{3,}/g, '\n\n').trim(); };
  const arr = a => Array.isArray(a) ? a.map(txt).filter(Boolean) : null;
  const ocultos = new Set();
  for (const f of filas) {
    const x = lista.find(e => e.slug === f.slug); if (!x) continue;
    if (f.publicado === false) { ocultos.add(f.slug); continue; }
    const d = f.data || {};
    if (f.titulo_hub || d.titulo) x.titulo = (f.titulo_hub || d.titulo).trim();
    if (d.subtitulo || f.resumen) x.subtitulo = (d.subtitulo || f.resumen).trim();
    if (d.fechas) x.fechas = d.fechas;
    if (f.portada || d.hero_foto) x.portada = f.portada || d.hero_foto;
    if (Array.isArray(d.galeria) && d.galeria.length) x.fotos = d.galeria;
    if (arr(d.incluye)) x.incluye = arr(d.incluye);
    if (arr(d.no_incluye)) x.no_incluye = arr(d.no_incluye);
    if (d.descripcion) x.descripcion = txt(d.descripcion);
    if (d.duracion || d.card_dias) x.duracion = d.duracion || d.card_dias;
    if (d.card_estado && x.estado !== 'pasado') x.estado = d.card_estado;
    let P = d.precio; if (typeof P === 'string' && P.trim().startsWith('{')) { try { P = JSON.parse(P); } catch (e) { P = null; } }
    if (P && typeof P === 'object') {
      if (P.total) x.cupo = P.total; if (P.ocupados != null) x.ocupados = P.ocupados;
      const oferta = P.enable_promo !== false && P.promo;
      if (oferta) { x.precio = P.promo; x.precio_regular = P.enable_regular !== false ? (P.regular || '') : ''; }
      else if (P.regular) { x.precio = P.regular; x.precio_regular = ''; }
      if (P.enable_habitaciones !== false && Array.isArray(P.habitaciones) && P.habitaciones.length) x.habitaciones = P.habitaciones.map(h => ({ tipo: h.tipo, sub: h.sub, precio: h.precio, precio_reg: oferta ? h.precio_reg : '' }));
    }
    if (x.tipo !== 'viaje' && typeof d.precio === 'number') x.precio = 'Q ' + d.precio.toLocaleString('es-GT');
    if (Array.isArray(d.dias) && d.dias.length) x.dias = d.dias.map((y, i) => ({
      fecha: y.fecha || '', lugar: y.lugar || '', titulo: y.titulo || y.lugar || '', foto: y.foto || (x.dias && x.dias[i] && x.dias[i].foto) || '',
      momentos: (y.momentos || []).map(m => ({ franja: m.franja || '', texto: txt(m.texto) })).filter(m => m.texto) }));
  }
  const vistos = new Set(filas.map(f => f.slug));
  // lo que en el panel está despublicado o ya no existe, no se muestra
  for (let i = lista.length - 1; i >= 0; i--) if (ocultos.has(lista[i].slug) || (lista[i].panel && !vistos.has(lista[i].slug))) lista.splice(i, 1);
};
