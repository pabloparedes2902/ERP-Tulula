/* ══════════════════════════════════════════════════════════════════════
   🧭 PIPELINE CREATIVO (4-dic-2026, Pablo) — reemplaza la vista de 📋 Plan.
   Mismos datos que el Plan: public.mk_piezas (una fila = un CONCEPTO con sus variantes V1, V2…).
   Vistas: Tarjetas (columnas por estado, arrastrar) · Filas (tabla) · Sesiones (la vista vieja del Plan, con avisos).
   Ficha: resumen + creativo (estático: título/textos/elementos visuales · video: guion por escenas) + comentarios + checklist.
   Estratega y aprobación: Paola (y Pablo). Diseño: Heily. «Al aire» lo marca el sistema (la variante ya tiene anuncio).
   Cada variante sube a Biblioteca como su propio creativo: código base + V1, V2 (ej. 168-1204-V2).
   ══════════════════════════════════════════════════════════════════════ */
const PIP_COLS = [
  ['guion', '💡', 'Concepto', '#8C7AE6'], ['aprobado', '✅', 'Concepto aprobado', '#4C8DF6'], ['produccion', '🎨', 'En producción', '#3BA7B5'],
  ['revision', '👀', 'Revisión pendiente', 'var(--warn)'], ['cambios', '🔁', 'Cambios solicitados', 'var(--bad)'], ['biblioteca', '📚', 'Aprobado · Biblioteca', 'var(--ok)'],
  ['aire', '🚀', 'Al aire', 'var(--ok)'], ['pausa', '⏸️', 'En pausa', '#8A8F99']];
const PIP_FORMATOS = ['Estático', 'Carrusel', 'Video', 'UGC'];
const PIP_MIX = [['nuevo', 'Concepto nuevo'], ['variante', 'Variante de un ganador'], ['ganador', 'Ganador probado']];
const PIP_META = { semMin: 6, semIdeal: 10, nuevo: 50, variante: 30, ganador: 20 };   /* 6-10 por semana = Pablo · 50/30/20 = referentes (Meta Andromeda 2026) */
const PIP_CHK = {
  d: ['¿El creativo respeta las ‘safe zones’?', '¿Hay algún error de edición o gramatical?', '¿Los textos tienen una jerarquización y espaciado adecuados?',
      '¿Los textos son fáciles de leer en dispositivos móviles?', '¿Consideras que el creativo es bueno (honestamente)? ¿Crees que el cliente estará feliz con este creativo?',
      '(Video) ¿Los subtítulos son fáciles de leer y mantienen la atención efectivamente?', '(Video) ¿Es el ritmo del video adecuado? ¿Debería ser más lento o rápido?'],
  e: ['¿Hay algún error de edición o gramatical?', '¿Si fueras el cliente ideal, este creativo llamaría tu atención?',
      '¿Estás usando un lenguaje que tu público objetivo entiende y empatiza? ¿O es muy técnico?',
      '(Video) ¿El hook y el ritmo del video son atractivos para tu audiencia objetivo?', '(Video) ¿La música está libre de derechos de autor?'] };
const PL_APRUEBAN = ['pabloparedes2902', 'catalinnapaola'];   /* 4-dic (Pablo): aprueba Paola (Pablo también) */
let PIP = { vista: 'tarjetas', q: '', resp: '', form: '', ed: null, edHuella: '', vi: 0, msg: '', arr: null, cerrar: false, ord: 'ent', asc: true, mov: null };
try { const v = localStorage.getItem('pip_vista'); if (v) PIP.vista = v; } catch (_) {}

/* ── ayudas ── */
const _pipNorm = s => (typeof _mkNorm === 'function' ? _mkNorm(s || '') : String(s || '').toLowerCase());
const _pipNom = em => { const k = String(em || '').split('@')[0].toLowerCase(); return (typeof MKL_NOMBRES !== 'undefined' && MKL_NOMBRES[k]) || k || '—'; };
const _pipGente = () => Object.values(typeof MKL_NOMBRES !== 'undefined' ? MKL_NOMBRES : { a: 'Paola', b: 'Heily' });
function _pipCol(z){
  const p = z.paso === 'grabado' ? 'produccion' : z.paso === 'editado' ? 'revision' : z.paso;
  if (p === 'biblioteca'){ const r = _pipResultado(z), c = typeof _plCreativo === 'function' ? _plCreativo(z) : null; if ((r && r.n) || (c && (c.estado === 'usado' || +c.usos > 0))) return 'aire'; }
  return p;
}
function _pipVars(z){
  const g = (z && z.guion) || {};
  if (Array.isArray(g.var) && g.var.length) return g.var.map(v => Object.assign({}, v, { esc: (v.esc || []).map(e => Object.assign({}, e)) }));
  if (z && z.tipo === 'estatico') return [{ t: g.t || '', txt: [g.x, g.c].filter(Boolean).join('\n'), vis: '', ref: (z && z.foto) || '', esc: [], creativo_id: (z && z.creativo_id) || null }];
  const e = []; if (g.a) e.push({ s: '0–3 s', toma: '', txt: '', voz: g.a }); if (g.m) e.push({ s: '', toma: g.m, txt: '', voz: '' }); if (g.c) e.push({ s: 'Cierre', toma: '', txt: '', voz: g.c });
  return [{ t: '', txt: '', vis: '', ref: '', esc: e.length ? e : [{ s: '0–3 s', toma: '', txt: '', voz: '' }], creativo_id: (z && z.creativo_id) || null }];
}
function _pipResultado(z){
  const R = _pipVars(z).map(v => v.cod ? _pipResVar(v.cod) : null).filter(Boolean);
  if (!R.length) return typeof _plResultado === 'function' ? _plResultado(z) : null;
  const t = { n: 0, ven: 0, gasto: 0, ing: 0, on: false, acc: '' };
  R.forEach(r => { t.n += r.n; t.ven += r.ven; t.gasto += r.gasto; t.ing += r.ing; t.on = t.on || r.on; if (_pipAccPeso(r.acc) < _pipAccPeso(t.acc)) t.acc = r.acc; });
  t.roas = t.gasto ? t.ing / t.gasto : null; t.ganador = R.some(r => r.acc === 'ESCALAR'); return t;
}
const _pipFormato = z => (z.campos || {}).formato || (z.tipo === 'estatico' ? 'Estático' : 'Video');
const _pipTitulo = z => { const c = z.campos || {}; return c.titulo || [c.prod, c.ang].filter(Boolean).join(' · ') || 'Sin nombre'; };
function _pipResp(z){ const c = z.campos || {}, col = _pipCol(z);
  if (col === 'produccion' || col === 'cambios') return c.disenador || 'Heily';
  return c.estratega || 'Paola'; }
function _pipEntrega(z){ const c = z.campos || {}; if (c.entrega) return { d: _plFecha(c.entrega), que: 'entrega' };
  try { const v = _plVence(z); return v ? { d: v.d, que: v.que } : null; } catch (_) { return null; } }
function _pipSem(d){ if (!d) return null; const n = Math.round((d - _plHoy()) / 864e5); return n < 0 ? { c: 'rojo', t: 'atrasado ' + (-n) + ' d' } : n <= 1 ? { c: 'ama', t: n === 0 ? 'hoy' : 'mañana' } : { c: 'ok', t: 'en ' + n + ' d' }; }
function _pipChkN(z){ const k = z.chk || {}, d = (k.d || []).filter(Boolean).length, e = (k.e || []).filter(Boolean).length; return { n: d + e, de: PIP_CHK.d.length + PIP_CHK.e.length }; }
function _pipHist(z){   /* tiempo en cada estado, desde el historial (o las fechas viejas del Plan) */
  const f = z.fechas || {}; let H = Array.isArray(f.hist) ? f.hist.slice() : [];
  if (!H.length) H = ['guion', 'aprobado', 'grabado', 'editado', 'biblioteca'].filter(k => f[k]).map(k => ({ p: k, at: f[k], por: f[k + '_por'] }));
  if (!H.some(x => x.p === 'guion') && z.creado) H.unshift({ p: 'guion', at: z.creado });
  H = H.map(x => Object.assign({}, x, { p: x.p === 'grabado' ? 'produccion' : x.p === 'editado' ? 'revision' : x.p, t: new Date(x.at).getTime() })).filter(x => !isNaN(x.t)).sort((a, b) => a.t - b.t);
  const T = {}; H.forEach((x, i) => { const fin = i + 1 < H.length ? H[i + 1].t : Date.now(); T[x.p] = (T[x.p] || 0) + Math.max(0, fin - x.t); });
  return { T, H };
}
const _pipDias = ms => { const h = ms / 36e5; return h < 24 ? Math.round(h) + ' h' : (Math.round(h / 24 * 10) / 10) + ' d'; };
function _plYoAprueba(){ const k = String(typeof _mkYo === 'function' ? _mkYo() : '').toLowerCase().split('@')[0]; return PL_APRUEBAN.indexOf(k) >= 0; }

/* ── barra de variedad (Fase 1, pedida por Pablo el 4-dic) ── */
function _pipVariedad(Z){
  const hoy = _plHoy(), lun = new Date(hoy); lun.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  const salio = Z.filter(z => { const b = (z.fechas || {}).biblioteca; return b && new Date(b) >= lun; });
  const nSalio = salio.reduce((s, z) => s + Math.max(1, _pipVars(z).length), 0);
  const curso = Z.filter(z => ['guion', 'aprobado', 'produccion', 'revision', 'cambios'].indexOf(_pipCol(z)) >= 0);
  const B = curso.concat(salio), n = B.length || 1;
  const angs = {}; B.forEach(z => { const a = _pipNorm((z.campos || {}).ang).trim(); if (a) angs[a] = (angs[a] || 0) + 1; });
  const mix = { nuevo: 0, variante: 0, ganador: 0 }; B.forEach(z => { const m = (z.campos || {}).mix || 'nuevo'; mix[m] = (mix[m] || 0) + 1; });
  const pct = k => Math.round(mix[k] / n * 100), topAng = Math.max(0, ...Object.values(angs));
  const alertas = []; if (B.length >= 4 && pct('nuevo') < 30) alertas.push('pocos conceptos nuevos'); if (B.length >= 4 && topAng / n > 0.5) alertas.push('más de la mitad repite el mismo ángulo');
  return { nSalio, curso: curso.length, base: B.length, angs: Object.keys(angs).length, pN: pct('nuevo'), pV: pct('variante'), pG: pct('ganador'), alertas };
}
function _pipVariedadHtml(Z){
  const v = _pipVariedad(Z), pS = Math.round(v.nSalio / PIP_META.semMin * 100), pA = v.base ? Math.round(v.angs / v.base * 100) : 0;
  const k = (lab, val, nota, cl) => '<div class="pip-k"><div class="pip-kl">' + lab + '</div><div class="pip-kv' + (cl ? ' ' + cl : '') + '">' + val + '</div><div class="pip-kn">' + nota + '</div></div>';
  return '<div class="pip-var">'
    + k('Nuevos esta semana', v.nSalio + ' de ' + PIP_META.semMin, pS + '% de la meta (' + PIP_META.semMin + '–' + PIP_META.semIdeal + ')', pS >= 100 ? 'ok' : pS >= 50 ? 'ama' : 'rojo')
    + k('En curso', String(v.curso), 'conceptos en el flujo', '')
    + k('Ángulos distintos', v.angs + ' de ' + v.base, pA + '% · más variedad = más ROAS', v.base < 4 ? '' : pA >= 50 ? 'ok' : 'ama')
    + k('Nuevo / variante / ganador', v.pN + ' / ' + v.pV + ' / ' + v.pG, 'meta ' + PIP_META.nuevo + ' / ' + PIP_META.variante + ' / ' + PIP_META.ganador + ' (referentes)', v.alertas.length ? 'ama' : '')
    + (v.alertas.length ? '<div class="pip-varav">⚠️ ' + v.alertas.join(' · ') + '. Meta premia ideas distintas, no copias de la misma.</div>' : '') + '</div>';
}

/* ── pantalla ── */
function _pipFiltrar(Z){
  const q = _pipNorm(PIP.q).trim();
  return Z.filter(z => { const c = z.campos || {};
    if (PIP.resp && _pipResp(z) !== PIP.resp && c.estratega !== PIP.resp && c.disenador !== PIP.resp) return false;
    if (PIP.form && _pipFormato(z) !== PIP.form) return false;
    if (q && _pipNorm(['#' + z.id, c.titulo, c.prod, c.color, c.ang, c.hook, c.tal].join(' ')).indexOf(q) < 0) return false;
    return true; });
}
function pipPintar(){
  const el = document.getElementById('mkPlan'); if (!el) return;
  if (MKPL.ses === null || MKPL.pz === null){ el.innerHTML = '<div class="mkl-vacio" style="padding:30px">Cargando el pipeline…</div>'; if (!MKPL.cargando) plCargar().then(() => pipPintar()); return; }
  const Z = MKPL.pz || [], V = _pipFiltrar(Z), B = (k, t) => '<button class="pip-b' + (PIP.vista === k ? ' on' : '') + '" onclick="pipVista(\'' + k + '\')">' + t + '</button>';
  let h = '<div class="pip"><div class="pip-h"><b class="pip-tit">Pipeline creativo</b>'
    + '<div class="pip-vistas">' + B('tarjetas', 'Tarjetas') + B('filas', 'Filas') + B('sesiones', 'Sesiones') + '</div><span class="pip-sp"></span>'
    + '<input class="pip-in" placeholder="Buscar código, prenda, ángulo…" value="' + _plA(PIP.q) + '" oninput="PIP.q=this.value;clearTimeout(PIP._t);PIP._t=setTimeout(pipPintar,300)">'
    + '<select class="pip-in" onchange="PIP.resp=this.value;pipPintar()"><option value="">Todo el equipo</option>' + _pipGente().map(n => '<option' + (PIP.resp === n ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>'
    + '<select class="pip-in" onchange="PIP.form=this.value;pipPintar()"><option value="">Todo formato</option>' + PIP_FORMATOS.map(n => '<option' + (PIP.form === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>'
    + '<button class="pip-b ok" onclick="pipFicha(null)">➕ Concepto</button></div>';
  if (PIP.msg || MKPL.msg) h += '<div class="pip-msg">' + (PIP.msg || MKPL.msg) + ' <button class="pip-x" onclick="PIP.msg=\'\';MKPL.msg=\'\';pipPintar()" title="Cerrar">✕</button></div>';
  if (MKPL.err) h += '<div class="pip-msg"><span class="mal">⚠️ ' + esc(MKPL.err) + '</span></div>';
  if (PIP.vista !== 'sesiones') h += _pipVariedadHtml(Z);
  if (PIP.vista !== 'sesiones') { try { h += _pipSugHtml(Z); } catch (_) {} }   /* Fase 5: conceptos sugeridos solos */
  h += '<div id="pipCuerpo">' + (PIP.vista === 'filas' ? _pipFilas(V) : PIP.vista === 'tarjetas' ? _pipTablero(V) : '') + '</div></div>';
  el.innerHTML = h;
  if (PIP.vista === 'sesiones'){ MKPL._viejo = true; MKPL._dest = 'pipCuerpo'; try { plPintar(); } finally { MKPL._viejo = false; MKPL._dest = null; } }
}
function pipVista(v){ PIP.vista = v; try { localStorage.setItem('pip_vista', v); } catch (_) {} pipPintar(); }
function _pipTarjeta(z){
  const c = z.campos || {}, col = _pipCol(z), en = _pipEntrega(z), sm = en && ['aire', 'biblioteca', 'pausa'].indexOf(col) < 0 ? _pipSem(en.d) : null, ck = _pipChkN(z), nv = _pipVars(z).length;
  let res = ''; if (col === 'aire'){ const r = _pipResultado(z) || {}; res = '<div class="pip-res">' + (r.ganador ? '<span class="pip-chip s-ok">🏆 Ganador</span> ' : '') + '<b class="' + (r.ven > 0 ? 'ok' : '') + '">' + (r.ven || 0) + ' venta' + (r.ven === 1 ? '' : 's') + '</b>' + (r.roas != null ? ' · ROAS ' + r.roas.toFixed(1) : '') + ' · S/ ' + Math.round(r.gasto || 0) + (r.ven ? ' · S/ ' + Math.round(r.gasto / r.ven) + ' c/u' : '') + (r.acc ? '<div class="pip-m">Motor: ' + esc(r.acc) + '</div>' : '') + '</div>'; }
  return '<div class="pip-card' + (sm ? ' s-' + sm.c : '') + '" draggable="true" ondragstart="pipDrag(event,' + z.id + ')" onclick="pipFicha(' + z.id + ')">'
    + '<div class="pip-ct"><span class="pip-cod">#' + z.id + '</span> ' + esc(_pipTitulo(z)) + '</div>'
    + '<div class="pip-cl">👗 ' + esc([c.prod, c.color].filter(Boolean).join(' · ') || '—') + '</div>'
    + '<div class="pip-cl">👤 ' + esc(_pipResp(z)) + (en && en.d ? ' · 📅 ' + _plF(en.d) : '') + '</div>'
    + '<div class="pip-chips"><span class="pip-chip">' + esc(_pipFormato(z)) + (nv > 1 ? ' ×' + nv : '') + '</span>'
    + (c.prioridad ? '<span class="pip-chip p-' + esc(String(c.prioridad).toLowerCase()) + '">' + esc(c.prioridad) + '</span>' : '')
    + (sm ? '<span class="pip-chip s-' + sm.c + '">' + esc(sm.t) + '</span>' : '')
    + ((z.coms || []).length ? '<span class="pip-chip">💬 ' + z.coms.length + '</span>' : '') + (ck.n ? '<span class="pip-chip">☑ ' + ck.n + '/' + ck.de + '</span>' : '') + '</div>'
    + (col === 'cambios' && z.coment ? '<div class="pip-dev">↩️ ' + esc(z.coment) + '</div>' : '') + res + '</div>';
}
function _pipTablero(V){
  return '<div class="pip-tab">' + PIP_COLS.map(([k, ic, nom, color]) => { const L = V.filter(z => _pipCol(z) === k);
    return '<div class="pip-colu" ondragover="event.preventDefault();this.classList.add(\'sob\')" ondragleave="this.classList.remove(\'sob\')" ondrop="this.classList.remove(\'sob\');pipDrop(event,\'' + k + '\')">'
      + '<div class="pip-colh"><i style="background:' + color + '"></i>' + ic + ' ' + nom + ' <span>' + L.length + '</span></div>'
      + L.map(_pipTarjeta).join('') + (k === 'guion' ? '<button class="pip-nuevo" onclick="pipFicha(null)">＋ Nuevo concepto</button>' : '') + '</div>'; }).join('') + '</div>';
}
function _pipFilas(V){
  const nomCol = k => (PIP_COLS.find(x => x[0] === k) || ['', '', k])[2];
  const R = V.map(z => { const c = z.campos || {}, en = _pipEntrega(z), col = _pipCol(z), r = col === 'aire' ? _pipResultado(z) || {} : null, hs = _pipHist(z);
    const ult = hs.H.length ? hs.H[hs.H.length - 1].t : Date.parse(z.creado), pr = { Alta: 0, Media: 1, Baja: 2 }[c.prioridad];
    return { z, id: z.id, tit: _pipTitulo(z), prod: c.prod || '', color: c.color || '', form: _pipFormato(z), col, est: PIP_COLS.findIndex(x => x[0] === col), resp: _pipResp(z), ent: en && en.d ? en.d.getTime() : 9e15, pri: pr == null ? 3 : pr, nv: _pipVars(z).length, dias: ult ? Date.now() - ult : 0, ven: r ? r.ven || 0 : -1, roas: r && r.roas != null ? r.roas : -1, acc: (r && r.acc) || '' }; });
  const k = PIP.ord, s = PIP.asc ? 1 : -1; R.sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * s || a.id - b.id);
  const th = (key, t, cl) => '<th class="' + (cl || '') + '" onclick="PIP.asc=PIP.ord===\'' + key + '\'?!PIP.asc:true;PIP.ord=\'' + key + '\';pipPintar()">' + t + (PIP.ord === key ? (PIP.asc ? ' ▲' : ' ▼') : '') + '</th>';
  if (!R.length) return '<div class="pip-m" style="padding:14px">Sin conceptos con ese filtro.</div>';
  return '<div class="pip-tw"><table class="pip-t"><thead><tr>' + th('id', 'Código') + th('tit', 'Concepto', 'iz') + th('prod', 'Prenda', 'iz') + th('color', 'Color', 'iz') + th('form', 'Formato') + th('est', 'Estado') + th('resp', 'Responsable')
    + th('ent', 'Entrega') + th('pri', 'Prioridad') + th('nv', 'Variantes', 'de') + th('dias', 'En el estado', 'de') + th('ven', 'Ventas', 'de') + th('roas', 'ROAS', 'de') + th('acc', 'Motor') + '</tr></thead><tbody>'
    + R.map(x => { const sm = x.ent < 9e15 && ['aire', 'biblioteca', 'pausa'].indexOf(x.col) < 0 ? _pipSem(new Date(x.ent)) : null;
      return '<tr onclick="pipFicha(' + x.id + ')"><td>#' + x.id + '</td><td class="iz"><b>' + esc(x.tit) + '</b></td><td class="iz">' + esc(x.prod) + '</td><td class="iz">' + esc(x.color) + '</td><td>' + esc(x.form) + '</td>'
        + '<td>' + (PIP_COLS[x.est] || ['', ''])[1] + ' ' + esc(nomCol(x.col)) + '</td><td>' + esc(x.resp) + '</td><td>' + (x.ent < 9e15 ? '<span class="' + (sm ? 's-' + sm.c : '') + '">' + _plF(new Date(x.ent)) + '</span>' : '—') + '</td>'
        + '<td>' + esc((x.z.campos && x.z.campos.prioridad) || '—') + '</td><td class="de">' + x.nv + '</td><td class="de">' + _pipDias(x.dias) + '</td><td class="de">' + (x.ven < 0 ? '—' : x.ven) + '</td><td class="de">' + (x.roas < 0 ? '—' : x.roas.toFixed(1)) + '</td><td>' + esc(x.acc || '—') + '</td></tr>'; }).join('')
    + '</tbody></table></div>';
}

/* ── mover tarjetas ── */
function pipDrag(ev, id){ PIP.arr = id; try { ev.dataTransfer.setData('text/plain', String(id)); ev.dataTransfer.effectAllowed = 'move'; } catch (_) {} }
async function pipDrop(ev, col){
  ev.preventDefault(); const id = +(PIP.arr || (ev.dataTransfer && ev.dataTransfer.getData('text/plain'))); PIP.arr = null; if (!id) return;
  const z = (MKPL.pz || []).find(x => +x.id === id); if (!z || _pipCol(z) === col) return;
  if (col === 'aire'){ PIP.msg = '<span class="mal">«Al aire» lo marca el sistema cuando la variante ya tiene su anuncio.</span>'; return pipPintar(); }
  if (col === 'biblioteca' && !_pipVars(z).some(v => v.creativo_id)){ PIP.msg = '<span class="mal">Para pasar a Biblioteca sube el creativo de cada variante (⬆️ en la ficha).</span>'; pipPintar(); return pipFicha(id); }
  if (col === 'cambios'){ PIP.mov = { id, col }; return pipComentPedir(); }
  await plPaso(id, col);
}
function pipComentPedir(){
  let b = document.getElementById('pipCm'); if (!b){ b = document.createElement('div'); b.id = 'pipCm'; b.className = 'mkmodal'; document.body.appendChild(b); }
  b.innerHTML = '<div class="mkmodal-in" style="max-width:460px;position:relative"><button type="button" class="mkx" onclick="document.getElementById(\'pipCm\').style.display=\'none\';PIP.mov=null" title="Cerrar">&#10005;</button>'
    + '<b style="font-size:14px">🔁 ¿Qué hay que cambiar?</b><textarea id="pipCmT" rows="4" class="pip-ta" placeholder="Ej.: el título se corta en celular; usar la foto de la blusa en negro"></textarea>'
    + '<div style="text-align:right;margin-top:8px"><button class="pip-b ok" onclick="pipComentEnviar()">Pedir cambios</button></div></div>';
  b.style.display = 'flex'; setTimeout(() => { const t = document.getElementById('pipCmT'); if (t) t.focus(); }, 50);
}
async function pipComentEnviar(){
  const t = String((document.getElementById('pipCmT') || {}).value || '').trim(), m = PIP.mov; if (!t){ const x = document.getElementById('pipCmT'); if (x) x.focus(); return; }
  document.getElementById('pipCm').style.display = 'none'; PIP.mov = null; const abierta = PIP.ed && m && +PIP.ed.id === +m.id;
  if (m) await plPaso(m.id, m.col, t);
  if (abierta) pipFicha(m.id);
}

/* ── ficha del concepto ── */
function pipFicha(id){
  const z = id ? (MKPL.pz || []).find(x => +x.id === +id) : null; if (id && !z) return;
  PIP.ed = z ? { id: z.id, paso: _pipCol(z), sesion_id: z.sesion_id, campos: Object.assign({}, z.campos || {}), var: _pipVars(z), z }
             : { id: null, paso: 'guion', sesion_id: null, campos: { formato: 'Estático', mix: 'nuevo', canal: 'wa', estratega: 'Paola', disenador: 'Heily', prioridad: 'Media' }, var: _pipVars({ tipo: 'estatico', guion: {} }), z: null };
  if (!PIP.ed.campos.formato) PIP.ed.campos.formato = _pipFormato(z || {});
  PIP.ed.pasoIni = PIP.ed.paso; PIP.vi = 0; PIP.cerrar = false; PIP.edHuella = JSON.stringify([PIP.ed.campos, PIP.ed.var, PIP.ed.paso, PIP.ed.sesion_id]);
  _pipFichaPintar();
}
const _pipEsVideo = () => ['Video', 'UGC'].indexOf(PIP.ed.campos.formato) >= 0;
function _pipNombre(i){
  const c = PIP.ed.campos, v = PIP.ed.var[i] || {}, hook = _pipEsVideo() ? c.hook : 'NA';
  return [v.cod || '(código al subir)-V' + (i + 1), c.prod, hook, c.ang, c.form, c.tc, c.cta, c.tal].map(x => String(x || '—').replace(/\//g, '-')).join(' / ');
}
function _pipFichaPintar(){
  const E = PIP.ed, c = E.campos, z = E.z, vid = _pipEsVideo();
  let b = document.getElementById('pipFicha'); if (!b){ b = document.createElement('div'); b.id = 'pipFicha'; b.className = 'mkmodal'; b.onclick = e => { if (e.target === b) pipCerrar(); }; document.body.appendChild(b); }
  const dl = k => '<datalist id="pipDl_' + k + '">' + (typeof mkNomLista === 'function' ? mkNomLista(k) : []).map(v => '<option value="' + _plA(v) + '">').join('') + '</datalist>';
  const inp = (k, lab, lista) => '<div class="pip-pl">' + lab + '</div><div><input class="pip-pv" value="' + _plA(c[k] || '') + '"' + (lista ? ' list="pipDl_' + k + '"' : '') + ' oninput="pipC(\'' + k + '\',this.value)">' + (lista ? dl(k) : '') + '</div>';
  const sel = (k, lab, ops) => '<div class="pip-pl">' + lab + '</div><div><select class="pip-pv" onchange="pipC(\'' + k + '\',this.value' + (k === 'formato' ? ',1' : '') + ')">' + ops.map(o => { const v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + _plA(v) + '"' + (String(c[k] || '') === v ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></div>';
  const gente = [''].concat(_pipGente()), hs = z ? _pipHist(z) : { T: {} }, cols = PIP_COLS.filter(x => x[0] !== 'aire');
  const ses = (MKPL.ses || []).filter(s => !s.hecha || +s.id === +E.sesion_id).map(s => '<option value="' + s.id + '"' + (+s.id === +E.sesion_id ? ' selected' : '') + '>' + esc(_plF(_plFecha(s.fecha)) + (s.lugar ? ' · ' + s.lugar : '')) + '</option>').join('');
  const tiempos = ['guion', 'aprobado', 'produccion', 'revision', 'cambios'].filter(k => hs.T[k]).map(k => (PIP_COLS.find(x => x[0] === k) || [])[2] + ' ' + _pipDias(hs.T[k])).join(' · ') || '—';
  const ultEd = z ? (((z.fechas || {}).hist || []).slice(-1).map(x => x.at)[0] || z.creado) : null;
  let h = '<div class="mkmodal-in pip-f"><button type="button" class="mkx" onclick="pipCerrar()" title="Cerrar">&#10005;</button>'
    + '<div class="pip-fcod">' + (E.id ? 'Concepto #' + E.id : 'Nuevo concepto') + '</div>'
    + '<input class="pip-ftit" placeholder="[ Nombre del creativo ]" value="' + _plA(c.titulo || '') + '" oninput="pipC(\'titulo\',this.value)">'
    + (z && z.coment && E.paso === 'cambios' ? '<div class="pip-dev">↩️ Cambios pedidos: ' + esc(z.coment) + '</div>' : '') + _pipAccionesHtml()
    + '<div class="pip-props">'
    + '<div class="pip-pl">Concepto #</div><div class="pip-ro">' + (E.id ? '#' + E.id : 'se asigna al guardar') + '</div>'
    + '<div class="pip-pl">Estado</div><div>' + (E.paso === 'aire' ? '<span class="pip-ro">🚀 Al aire (lo marca el sistema)</span>' : '<select class="pip-pv" onchange="pipEstado(this)">' + cols.map(x => '<option value="' + x[0] + '"' + (E.paso === x[0] ? ' selected' : '') + '>' + x[1] + ' ' + x[2] + '</option>').join('') + '</select>') + '</div>'
    + sel('formato', 'Formato', PIP_FORMATOS) + sel('mix', 'Tipo de concepto', PIP_MIX)
    + inp('prod', 'Prenda', 1) + inp('color', 'Color') + inp('ang', 'Ángulo', 1) + (vid ? inp('hook', 'Hook', 1) : '') + inp('form', 'Contexto creativo', 1) + inp('tc', 'Público (F/T/C)', 1) + inp('cta', 'CTA', 1) + inp('tal', 'Modelo / talento', 1)
    + sel('canal', 'Canal', [['wa', 'WhatsApp'], ['web', 'Web']]) + sel('estratega', 'Estratega', gente) + sel('disenador', 'Diseñador', gente) + sel('prioridad', 'Prioridad', ['', 'Alta', 'Media', 'Baja'])
    + '<div class="pip-pl">Fecha de entrega</div><div><input type="date" class="pip-pv" value="' + _plA(c.entrega || '') + '" onchange="pipC(\'entrega\',this.value)"></div>'
    + '<div class="pip-pl">Sesión de fotos</div><div><select class="pip-pv" onchange="PIP.ed.sesion_id=this.value?+this.value:null"><option value="">Sin sesión (fotos que ya hay)</option>' + ses + '</select></div>'
    + '<div class="pip-pl">Variantes</div><div class="pip-ro">' + E.var.length + '</div>'
    + '<div class="pip-pl">Tiempo por estado</div><div class="pip-ro">' + esc(tiempos) + '</div>'
    + '<div class="pip-pl">Creación · última edición</div><div class="pip-ro">' + (z ? _plF(new Date(z.creado)) + ' · ' + _plF(new Date(ultEd)) : '—') + '</div>'
    + '</div>';
  /* el creativo: pestañas de variante */
  h += '<div class="pip-sec">🧠 ' + (vid ? 'Guion' : 'Concepto creativo') + '</div><div class="pip-vtabs">'
    + E.var.map((v, i) => '<button class="pip-b' + (PIP.vi === i ? ' on' : '') + '" onclick="PIP.vi=' + i + ';_pipFichaPintar()">V' + (i + 1) + (v.creativo_id ? ' ✓' : '') + '</button>').join('')
    + '<button class="pip-b" onclick="pipVarAgregar()">＋ Variante</button>' + (E.var.length > 1 && !(E.var[PIP.vi] || {}).creativo_id ? '<button class="pip-b" onclick="pipVarQuitar()">Quitar V' + (PIP.vi + 1) + '</button>' : '') + '</div>';
  const v = E.var[PIP.vi] || {}, i = PIP.vi;
  h += '<div class="pip-nom" title="Nombre con la nomenclatura de los anuncios">' + esc(_pipNombre(i)) + '</div>';
  if (!vid){
    h += '<div class="pip-vg"><label>Título<input class="pip-pv" value="' + _plA(v.t || '') + '" oninput="pipV(\'t\',this.value)" placeholder="Ej.: El blazer que no se arruga"></label>'
      + '<label>Textos adicionales <small>(uno por línea)</small><textarea class="pip-ta" rows="3" oninput="pipV(\'txt\',this.value)" placeholder="Últimas unidades&#10;Hasta 6 cuotas sin intereses">' + esc(v.txt || '') + '</textarea></label>'
      + '<label>Elementos visuales clave <small>(uno por línea)</small><textarea class="pip-ta" rows="3" oninput="pipV(\'vis\',this.value)" placeholder="Texto en un globo con flecha&#10;Logo pequeño abajo a la derecha">' + esc(v.vis || '') + '</textarea></label>'
      + '<label>Referencia o foto a usar <small>(enlace o nota)</small><input class="pip-pv" value="' + _plA(v.ref || '') + '" oninput="pipV(\'ref\',this.value)" placeholder="https://… o «foto 3 de la sesión de noviembre»"></label></div>';
  } else {
    h += '<table class="pip-esc"><thead><tr><th>Segundo</th><th>Toma (qué se ve)</th><th>Texto en pantalla</th><th>Voz / diálogo</th><th>Referencia</th><th></th></tr></thead><tbody>'
      + (v.esc || []).map((e, j) => '<tr>' + ['s', 'toma', 'txt', 'voz', 'ref'].map(k => '<td><textarea rows="2" oninput="pipE(' + j + ',\'' + k + '\',this.value)">' + esc(e[k] || '') + '</textarea></td>').join('')
        + '<td><button class="pip-x" title="Quitar escena" onclick="pipEscQuitar(' + j + ')">✕</button></td></tr>').join('')
      + '</tbody></table><button class="pip-b" onclick="pipEscAgregar()">＋ Escena</button>';
  }
  h += _pipArchivoHtml(v, i);   /* Fase 3: el archivo final vive en la ficha; al aprobar pasa solo a Biblioteca */
  h += _pipResultadosHtml();   /* Fase 4: resultados por variante + Hacer variante */
  /* comentarios */
  const C = (z && z.coms) || [];
  h += '<div class="pip-sec">⏳ Comentarios de edición</div>'
    + (C.length ? '<div class="pip-coms">' + C.map(x => '<div class="pip-com"><b>' + esc(_pipNom(x.por)) + '</b> <span class="pip-m">· ' + _plF(new Date(x.at)) + (x.paso ? ' · ' + esc((PIP_COLS.find(p => p[0] === x.paso) || [])[2] || x.paso) : '') + '</span><div>' + esc(x.t) + '</div></div>').join('') + '</div>' : '')
    + (E.id ? '<div class="pip-cnew"><textarea id="pipComT" class="pip-ta" rows="2" placeholder="Comentario, pedido o actualización. Menciona con @Paola o @Heily a quien debe revisarlo."></textarea><button class="pip-b" onclick="pipComentar()">Enviar</button></div>' : '<div class="pip-m">Guarda el concepto para comentar.</div>');
  /* checklist (copiado tal cual; por ahora no bloquea la aprobación) */
  const K = (z && z.chk) || {}, lista = (k, tit) => '<div class="pip-chk"><b>' + tit + '</b>' + PIP_CHK[k].map((t, j) => '<label><input type="checkbox"' + ((K[k] || [])[j] ? ' checked' : '') + (E.id ? '' : ' disabled') + ' onchange="pipChk(\'' + k + '\',' + j + ',this.checked)"> <span>' + esc(t) + _pipIaItem(K, k, j) + '</span></label>').join('') + '</div>';
  h += '<div class="pip-sec">👀 Checklist</div>' + _pipIaResumen(K) + '<div class="pip-chks">' + lista('d', 'Checklist Diseñador') + lista('e', 'Checklist Estratega') + '</div>';
  h += '<div id="pipFRes" class="pip-msg"></div><div class="pip-fbot">' + (E.id ? '<button class="pip-b" onclick="pipArchivar()">🗑️ Archivar</button>' : '') + '<span class="pip-sp"></span>'
    + (PIP.cerrar ? '<span class="pip-m">Hay cambios sin guardar</span><button class="pip-b" onclick="PIP.cerrar=false;pipCerrar(1)">Cerrar sin guardar</button>' : '<button class="pip-b" onclick="pipCerrar()">Cerrar</button>')
    + '<button class="pip-b ok" onclick="pipGuardar()">Guardar</button></div></div>';
  b.innerHTML = h; b.style.display = 'flex';
}
function pipC(k, v, repinta){
  PIP.ed.campos[k] = v;
  if (k === 'formato' && ['Video', 'UGC'].indexOf(v) >= 0) PIP.ed.var.forEach(x => { if (!x.esc || !x.esc.length) x.esc = [{ s: '0–3 s', toma: '', txt: '', voz: '' }]; });
  if (repinta) _pipFichaPintar(); else { const n = document.querySelector('#pipFicha .pip-nom'); if (n) n.textContent = _pipNombre(PIP.vi); }
}
function pipV(k, v){ PIP.ed.var[PIP.vi][k] = v; }
function pipE(j, k, v){ PIP.ed.var[PIP.vi].esc[j][k] = v; }
function pipEscAgregar(){ const v = PIP.ed.var[PIP.vi]; v.esc = (v.esc || []).concat([{ s: '', toma: '', txt: '', voz: '' }]); _pipFichaPintar(); }
function pipEscQuitar(j){ PIP.ed.var[PIP.vi].esc.splice(j, 1); _pipFichaPintar(); }
function pipVarAgregar(){ const a = PIP.ed.var[PIP.vi] || {}; PIP.ed.var.push({ t: a.t || '', txt: a.txt || '', vis: a.vis || '', ref: '', esc: (a.esc || []).map(e => Object.assign({}, e)) }); PIP.vi = PIP.ed.var.length - 1; _pipFichaPintar(); }
function pipVarQuitar(){ if (PIP.ed.var.length < 2) return; PIP.ed.var.splice(PIP.vi, 1); PIP.vi = Math.max(0, PIP.vi - 1); _pipFichaPintar(); }
function pipEstado(sel){
  const v = sel.value;
  if (v === 'cambios' && PIP.ed.id && PIP.ed.pasoIni !== 'cambios'){ sel.value = PIP.ed.paso; PIP.mov = { id: PIP.ed.id, col: 'cambios' }; return pipComentPedir(); }
  PIP.ed.paso = v;
}
function pipDisenar(){ pipCerrar(1); if (typeof mkIrSub === 'function') mkIrSub('disenos'); }
function pipCerrar(forzar){
  const cambio = PIP.ed && JSON.stringify([PIP.ed.campos, PIP.ed.var, PIP.ed.paso, PIP.ed.sesion_id]) !== PIP.edHuella;
  if (cambio && !forzar){ PIP.cerrar = true; return _pipFichaPintar(); }
  const b = document.getElementById('pipFicha'); if (b) b.style.display = 'none'; PIP.ed = null;
}
function _pipGuion(){
  const V = PIP.ed.var.map(v => { const o = { t: v.t || '', txt: v.txt || '', vis: v.vis || '', ref: v.ref || '', esc: (v.esc || []).filter(e => Object.values(e).some(x => String(x || '').trim())) };
    ['creativo_id', 'cod', 'arch', 'mini', 'dur', 'tipo'].forEach(k => { if (v[k] != null) o[k] = v[k]; }); return o; });   /* Fase 3: el archivo final viaja con la variante */
  const a = V[0] || {}, E0 = a.esc || [];
  return { v: 2, var: V, t: a.t, x: a.txt, a: E0.length ? (E0[0].voz || E0[0].toma || E0[0].txt) : '', m: E0[1] ? (E0[1].toma || E0[1].voz) : '', c: E0.length > 1 ? (E0[E0.length - 1].voz || E0[E0.length - 1].toma) : '' };
}
async function pipGuardar(silencio){
  const E = PIP.ed, res = document.getElementById('pipFRes'), vi = PIP.vi; if (!E) return;
  if (!String(E.campos.prod || '').trim()){ if (res) res.innerHTML = '<span class="mal">Falta la prenda.</span>'; return; }
  const campos = Object.assign({}, E.campos); if (!_pipEsVideo()) campos.hook = 'NA';
  try { if (res) res.innerHTML = '<span class="esp">Guardando…</span>';
    const r = await _plRpc('mk_pieza_guardar', { p_id: E.id || null, p_sesion: E.sesion_id || null, p_tipo: _pipEsVideo() ? 'video' : 'estatico', p_campos: campos, p_guion: _pipGuion(), p_foto: (E.var[0] || {}).ref || null, p_origen: (E.z && E.z.origen) || 'pipeline' });
    const id = (r.fila || {}).id || E.id;
    if (E.paso !== E.pasoIni && E.paso !== 'aire') await _plRpc('mk_pieza_paso', { p_id: id, p_paso: E.paso, p_coment: null });
    if (!silencio) PIP.msg = '<span class="bien">✓ Guardado #' + id + '.</span>'; await plCargar(); pipPintar(); pipFicha(id); PIP.vi = Math.min(vi, PIP.ed.var.length - 1); _pipFichaPintar(); return id;
  } catch (e) { if (res) res.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; if (silencio) throw e; }
}
async function pipArchivar(){ const id = PIP.ed && PIP.ed.id; if (!id) return; pipCerrar(1); await plPaso(id, 'archivada'); }
async function pipComentar(){
  const t = String((document.getElementById('pipComT') || {}).value || '').trim(), id = PIP.ed && PIP.ed.id; if (!t || !id) return;
  const keep = { campos: PIP.ed.campos, var: PIP.ed.var, paso: PIP.ed.paso, huella: PIP.edHuella };
  try { await _plRpc('mk_pieza_comentar', { p_id: id, p_texto: t }); await plCargar(); pipFicha(id); Object.assign(PIP.ed, { campos: keep.campos, var: keep.var, paso: keep.paso }); PIP.edHuella = keep.huella; _pipFichaPintar(); }
  catch (e) { const r = document.getElementById('pipFRes'); if (r) r.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; }
}
async function pipChk(k, j, val){
  const z = PIP.ed && PIP.ed.z; if (!z) return; const K = JSON.parse(JSON.stringify(z.chk || {}));
  K[k] = PIP_CHK[k].map((_, n) => n === j ? !!val : !!(K[k] || [])[n]);
  try { const r = await _plRpc('mk_pieza_chk', { p_id: z.id, p_chk: { d: K.d || [], e: K.e || [] } }); z.chk = (r.fila || {}).chk || K; }
  catch (e) { const r = document.getElementById('pipFRes'); if (r) r.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; }
}
/* ⬆️ subir una variante: abre «Subir creativo» con el nombre ya armado y el código base + V# */
function pipSubir(i){
  const E = PIP.ed; if (!E || !E.id) return;
  const hecho = E.var.find(v => v.cod), base = hecho ? String(hecho.cod).replace(/-V\d+$/i, '') : (typeof _mkcrSigCodigo === 'function' ? _mkcrSigCodigo() : String(E.id));
  const cod = base + '-V' + (i + 1), v1 = (E.var[0] || {}).cod, prod = E.campos.prod || '';
  pipCerrar(1); plSubir(E.id); MKPL.subVar = { id: E.id, idx: i, cod };   /* después de abrir: «Subir creativo» limpia subVar al abrirse */
  try { const ic = document.getElementById('mkcrCod'); if (ic) ic.value = cod; const vd = document.getElementById('mkcrVerDe'); if (vd && i > 0 && v1){ vd.value = v1; if (typeof _mkcrVerInfo === 'function') _mkcrVerInfo(); } if (typeof mkcrNombreArmar === 'function') mkcrNombreArmar(); } catch (_) {}
  const t = document.getElementById('mkcrTit'); if (t) t.textContent = '⬆️ Subir V' + (i + 1) + ' · #' + E.id + ' · ' + prod;
}
async function pipDespuesDeSubir(fila){
  const s = MKPL.subVar; MKPL.subVar = null; MKPL.subiendo = null; if (!s || !fila) return;
  try { const cod = (fila.campos && fila.campos.cod) || s.cod, r = await _plRpc('mk_pieza_variante', { p_id: s.id, p_idx: s.idx, p_creativo: fila.id, p_cod: cod });
    PIP.msg = '<span class="bien">✓ V' + (s.idx + 1) + ' subida a Biblioteca como ' + esc(cod) + (r.faltan ? ' · faltan ' + r.faltan + ' variante' + (r.faltan > 1 ? 's' : '') : ' · el concepto pasó a 📚 Biblioteca') + '.</span>';
    MKPL.pz = null; await plCargar(); if (typeof MKSUB !== 'undefined' && MKSUB === 'plan') pipPintar();
  } catch (e) { PIP.msg = '<span class="mal">Se subió el creativo pero no se enlazó a la variante: ' + esc(e.message) + '</span>'; }
}

const PIP_CSS = `
.pip{padding:10px 14px;display:flex;flex-direction:column;gap:12px;font-family:var(--ui-f,inherit)}
.pip-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.pip-tit{font-size:20px;font-weight:600}.pip-sp{flex:1}
.pip-vistas{display:flex;gap:4px}.pip-vistas .pip-b{width:92px}
.pip-b{background:var(--card);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:600;font-family:inherit;height:32px}
.pip-b:hover{border-color:var(--hover)}.pip-b.on{border-color:var(--bot);background:var(--panel)}.pip-b.ok{background:var(--bot);border-color:var(--bot);color:#fff}
.pip-in{background:var(--card);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:5px 8px;font-size:12px;font-family:inherit;height:32px}input.pip-in{width:210px}
.pip-msg{font-size:13px}.pip-msg .bien,.pip-ok{color:var(--ok)}.pip-msg .mal{color:var(--bad)}.pip-x{background:none;border:none;color:var(--txt2);cursor:pointer;font-size:13px}
.pip-m{color:var(--txt2);font-size:12px}
.pip-var{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:12px 14px}
.pip-k{text-align:center}.pip-kl{font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;letter-spacing:.3px}.pip-kv{font-size:22px;font-weight:600;margin:2px 0}.pip-kn{font-size:12px;color:var(--txt2)}
.pip-kv.ok{color:var(--ok)}.pip-kv.ama{color:var(--warn)}.pip-kv.rojo{color:var(--bad)}.pip-varav{grid-column:1/-1;font-size:12px;color:var(--warn);text-align:center}
.pip-tab{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px;align-items:flex-start}
.pip-colu{flex:0 0 250px;background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:8px;min-height:120px;max-height:calc(100vh - 290px);overflow-y:auto}
.pip-colu.sob{border-color:var(--bot);box-shadow:0 0 0 2px var(--bot) inset}
.pip-colh{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;padding:2px 4px 8px;position:sticky;top:-8px;background:var(--panel);z-index:1}.pip-colh i{width:8px;height:8px;border-radius:50%;display:inline-block}.pip-colh span{color:var(--txt2);font-weight:500;margin-left:auto}
.pip-card{background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:9px 10px;margin-bottom:8px;cursor:pointer;font-size:13px}.pip-card:hover{border-color:var(--hover)}
.pip-card.s-rojo{box-shadow:inset 3px 0 var(--bad)}.pip-card.s-ama{box-shadow:inset 3px 0 var(--warn)}
.pip-ct{font-weight:600;line-height:1.35;margin-bottom:5px}.pip-cod{color:var(--txt2);font-weight:500}.pip-cl{font-size:12px;color:var(--txt2);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pip-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.pip-chip{font-size:11px;font-weight:600;padding:1px 7px;border-radius:10px;border:1px solid var(--bd);color:var(--txt2)}
.pip-chip.p-alta,.pip-chip.s-rojo{color:var(--bad);border-color:var(--bad)}.pip-chip.p-media,.pip-chip.s-ama{color:var(--warn);border-color:var(--warn)}.pip-chip.s-ok{color:var(--ok);border-color:var(--ok)}
.pip-dev{color:var(--warn);font-size:12px;margin-top:5px}.pip-res{font-size:12px;margin-top:5px;color:var(--txt2)}.pip-res .ok{color:var(--ok)}
.pip-nuevo{width:100%;background:none;border:1px dashed var(--bd);color:var(--txt2);border-radius:10px;padding:7px;cursor:pointer;font-family:inherit;font-size:12px}
.pip-tw{max-height:calc(100vh - 290px);overflow:auto;border:1px solid var(--bd);border-radius:12px}
.pip-t{border-collapse:collapse;width:100%;font-size:13px}.pip-t th{position:sticky;top:0;background:var(--panel);font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;cursor:pointer;white-space:nowrap}
.pip-t th,.pip-t td{padding:7px 10px;border-bottom:1px solid var(--bd);text-align:center;white-space:nowrap}.pip-t .iz{text-align:left}.pip-t .de{text-align:right}
.pip-t tbody tr{cursor:pointer}.pip-t tbody tr:hover td{background:var(--card)}.pip-t .s-rojo{color:var(--bad)}.pip-t .s-ama{color:var(--warn)}
.pip-f{max-width:900px !important;width:94vw;max-height:92vh;overflow:auto;position:relative;font-size:13px}
.pip-fcod{font-size:12px;color:var(--txt2)}.pip-ftit{width:100%;background:none;border:none;color:var(--txt);font-size:20px;font-weight:600;font-family:inherit;padding:4px 0;margin-bottom:6px}
.pip-props{display:grid;grid-template-columns:150px 1fr 150px 1fr;gap:6px 12px;align-items:center}
.pip-pl{font-size:12px;color:var(--txt2)}.pip-ro{font-size:13px;color:var(--txt2)}
.pip-pv{width:100%;background:var(--bg);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:5px 8px;font-size:13px;font-family:inherit;box-sizing:border-box}
.pip-sec{font-size:14px;font-weight:600;margin:16px 0 8px;padding-top:12px;border-top:1px solid var(--bd)}
.pip-vtabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}.pip-vtabs .pip-b{min-width:64px}
.pip-nom{font-size:12px;color:var(--txt2);margin:4px 0 8px;word-break:break-word}
.pip-vg{display:flex;flex-direction:column;gap:8px}.pip-vg label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:var(--txt2)}.pip-vg small{font-size:11px}
.pip-ta{width:100%;box-sizing:border-box;background:var(--bg);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:6px 8px;font-size:13px;font-family:inherit;margin-top:6px}
.pip-esc{width:100%;border-collapse:collapse;margin-bottom:6px}.pip-esc th{font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;text-align:left;padding:4px}
.pip-esc td{padding:3px;vertical-align:top}.pip-esc textarea{width:100%;box-sizing:border-box;background:var(--bg);border:1.5px solid var(--bd);color:var(--txt);border-radius:6px;padding:4px 6px;font-size:12px;font-family:inherit;resize:vertical}
.pip-esc td:first-child{width:80px}
.pip-acc{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 12px}.pip-arch{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.pip-arch img,.pip-arch video{height:180px;max-width:100%;border-radius:8px;border:1px solid var(--bd);background:var(--bg)}
.pip-file{display:inline-flex;align-items:center}.pip-ia{font-size:12px;color:var(--txt2)}.pip-ia.no{color:var(--bad)}.pip-ia.si{color:var(--ok)}.pip-iab{background:var(--card);border-radius:8px;padding:8px 10px;margin-bottom:10px;font-size:13px}
.pip-rt{margin-bottom:8px;border:1px solid var(--bd);border-radius:8px}
.pip-sug{background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:10px 14px;font-size:13px}.pip-sug summary{cursor:pointer;font-weight:600}.pip-sgl{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid var(--bd)}.pip-sgl:first-of-type{border-top:none}.pip-sgl span{flex:1}
.pip-up{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}
.pip-coms{display:flex;flex-direction:column;gap:6px;margin-bottom:6px}.pip-com{background:var(--card);border-radius:8px;padding:6px 9px}
.pip-cnew{display:flex;gap:6px;align-items:flex-end}.pip-cnew .pip-ta{margin-top:0}
.pip-chks{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pip-chk{display:flex;flex-direction:column;gap:5px}.pip-chk label{display:flex;gap:6px;align-items:flex-start;font-size:13px;line-height:1.4;cursor:pointer}
.pip-fbot{display:flex;gap:6px;align-items:center;margin-top:14px;position:sticky;bottom:-16px;background:var(--panel);padding:8px 0}
@media(max-width:760px){.pip-var{grid-template-columns:1fr 1fr}.pip-props{grid-template-columns:110px 1fr}.pip-chks{grid-template-columns:1fr}input.pip-in{width:100%}}
`;
try { if (typeof document !== 'undefined' && document.head) document.head.insertAdjacentHTML('beforeend', '<style id="pipCss">' + PIP_CSS + '</style>'); } catch (_) {}

/* ══ FASE 3 (4-dic, Pablo): archivo final en la ficha → revisión → Paola aprueba → cada variante entra sola a Biblioteca (V1, V2…) ══ */
function _pipArchivoHtml(v, i){
  const E = PIP.ed; if (!E.id) return '<div class="pip-m" style="margin-top:8px">Guarda el concepto para subir el archivo final.</div>';
  if (v.creativo_id) return '<div class="pip-up"><span class="pip-ok">✓ En Biblioteca como <b>' + esc(v.cod || '') + '</b></span> <button class="pip-b" onclick="mkcrUsar(' + v.creativo_id + ')">🚀 Anuncio</button></div>';
  const A = v.arch || [];
  return (A.length ? '<div class="pip-arch">' + A.map(a => /^video/.test(a.mime) ? '<video src="' + _plA(a.url) + '" controls playsinline muted></video>' : '<img src="' + _plA(a.url) + '" alt="">').join('') + '</div>' : '')
    + '<div class="pip-up"><label class="pip-b ok pip-file">📎 ' + (A.length ? 'Cambiar archivo' : 'Subir archivo final') + ' V' + (i + 1)
    + '<input type="file" hidden accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"' + (E.campos.formato === 'Carrusel' ? ' multiple' : '') + ' onchange="pipArchivo(' + i + ',this.files)"></label>'
    + (!_pipEsVideo() ? '<button class="pip-b" onclick="pipDisenar()">🎨 Diseñar</button>' : '') + '<span id="pipUpRes" class="pip-m">' + (E.campos.formato === 'Carrusel' ? 'elige todas las imágenes en orden' : '') + '</span></div>';
}
async function pipArchivo(i, files){
  const E = PIP.ed, res = document.getElementById('pipUpRes'), L = [...(files || [])], T = typeof MKCR_TIPOS !== 'undefined' ? MKCR_TIPOS : {}; if (!L.length || !E || !E.id) return;
  if (L.some(f => !T[f.type])){ res.innerHTML = '<span class="mal">Formato no admitido (JPG, PNG, WEBP, MP4 o MOV).</span>'; return; }
  try { const arch = []; let mini = null, dur = null;
    for (let k = 0; k < L.length; k++){ const f = L[k], ruta = 'creativos/pip-' + E.id + '-v' + (i + 1) + '-' + Date.now().toString(36) + '-' + (k + 1) + '.' + T[f.type][0];
      const url = await _mkcrSubirDirecto(ruta, f, f.type, p => { res.textContent = 'Subiendo ' + (k + 1) + ' de ' + L.length + '… ' + p + '%'; });
      arch.push({ url, ruta, mime: f.type, bytes: f.size });
      if (/^video/.test(f.type)){ res.textContent = 'Armando la miniatura…'; const m = await _mkcrMiniatura(f); if (m){ dur = m.dur; try { mini = await _mkcrSubirDirecto(ruta + '.jpg', m.blob, 'image/jpeg'); } catch (_) {} } } }
    const v = E.var[i]; v.arch = arch; v.mini = mini || arch[0].url; v.dur = dur; v.tipo = /^video/.test(arch[0].mime) ? 'video' : arch.length > 1 ? 'carrusel' : 'estatico';
    res.textContent = 'Guardando…'; await pipGuardar(true);
  } catch (e) { const r = document.getElementById('pipUpRes'); if (r) r.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; }
}
function _pipAccionesHtml(){
  const E = PIP.ed; if (!E.id) return ''; const p = E.pasoIni, yo = _plYoAprueba(), listo = E.var.every(v => v.creativo_id || (v.arch || []).length), B = [];
  if (p === 'guion') B.push(yo ? ['✅ Aprobar concepto', "pipPasar('aprobado')", 'ok'] : ['⏳ Esperando que Paola apruebe', '', '']);
  if (p === 'aprobado') B.push(['🎨 Empezar producción', "pipPasar('produccion')", 'ok']);
  if (p === 'produccion' || p === 'cambios') B.push(listo ? ['👀 Enviar a revisión', "pipPasar('revision')", 'ok'] : ['👀 Falta subir el archivo de ' + E.var.filter(v => !v.creativo_id && !(v.arch || []).length).map((v, k) => 'V' + (E.var.indexOf(v) + 1)).join(', '), '', '']);
  if (p === 'revision'){ if (yo){ B.push(['✅ Aprobar y mandar a Biblioteca', 'pipAprobarFinal()', 'ok']); B.push(['🔁 Pedir cambios', "PIP.mov={id:" + E.id + ",col:'cambios'};pipComentPedir()", '']); } else B.push(['⏳ Esperando la revisión de Paola', '', '']); }
  if (['produccion', 'revision', 'cambios'].indexOf(p) >= 0 && (E.var[PIP.vi] || {}).arch) B.push(['🤖 Crítico IA', 'pipCritico()', '']);
  return B.length ? '<div class="pip-acc">' + B.map(b => b[1] ? '<button class="pip-b ' + b[2] + '" onclick="' + b[1] + '">' + b[0] + '</button>' : '<span class="pip-m">' + b[0] + '</span>').join('') + '</div>' : '';
}
async function pipPasar(paso){
  const res = document.getElementById('pipFRes');
  try { const id = await pipGuardar(true); await _plRpc('mk_pieza_paso', { p_id: id, p_paso: paso, p_coment: null }); await plCargar(); pipPintar(); pipFicha(id);
    if (paso === 'revision') pipCritico(true);   /* al pasar a revisión la IA revisa sola el checklist (~US$0,01) */
  } catch (e) { const r = document.getElementById('pipFRes') || res; if (r) r.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; }
}
async function pipAprobarFinal(){
  const E = PIP.ed, c = E.campos, vid = _pipEsVideo(), res = document.getElementById('pipFRes');
  const req = { prod: 'prenda', ang: 'ángulo', form: 'contexto creativo', tc: 'público', cta: 'CTA', tal: 'modelo' }; if (vid) req.hook = 'hook';
  const falta = Object.keys(req).filter(k => !String(c[k] || '').trim()).map(k => req[k]);
  if (falta.length){ res.innerHTML = '<span class="mal">Para armar el nombre del anuncio falta: ' + falta.join(', ') + '.</span>'; return; }
  if (E.var.some(v => !v.creativo_id && !(v.arch || []).length)){ res.innerHTML = '<span class="mal">Falta el archivo final de alguna variante.</span>'; return; }
  try { res.innerHTML = '<span class="esp">Mandando a Biblioteca…</span>';
    const id = await pipGuardar(true), z = (MKPL.pz || []).find(x => +x.id === +id), V = _pipVars(z), hecho = V.find(v => v.cod);
    const base = hecho ? String(hecho.cod).replace(/-V\d+$/i, '') : _mkcrSigCodigo(), v1 = (V[0] && V[0].cod) || base + '-V1'; let n = 0;
    for (let i = 0; i < V.length; i++){ const v = V[i]; if (v.creativo_id) continue;
      const cod = base + '-V' + (i + 1), cc = { cod, prod: c.prod, hook: vid ? c.hook : 'NA', ang: c.ang, form: c.form, tc: c.tc, cta: c.cta, tal: c.tal, canal: c.canal || '', pieza: id, concepto: v1, version_de: i > 0 ? v1 : '' };
      const nombre = [cod, cc.prod, cc.hook, cc.ang, cc.form, cc.tc, cc.cta, cc.tal].map(x => String(x || '').replace(/\//g, '-')).join(' / '), A = v.arch, car = A.length > 1;
      const r = await _mklSb('/rest/v1/rpc/mk_creativo_guardar', { method: 'POST', body: JSON.stringify({ p_id: null, p_nombre: nombre, p_campos: cc, p_tipo: v.tipo || (car ? 'carrusel' : /^video/.test(A[0].mime) ? 'video' : 'estatico'),
        p_url: A[0].url, p_ruta: A[0].ruta, p_mime: car ? 'carrusel' : A[0].mime, p_bytes: A.reduce((s, x) => s + (+x.bytes || 0), 0), p_miniatura: v.mini || A[0].url, p_duracion: v.dur || null, p_archivos: car ? A : null }) });
      if (!r || !r.ok) throw new Error((r && r.error) || 'no se guardó V' + (i + 1));
      await _plRpc('mk_pieza_variante', { p_id: id, p_idx: i, p_creativo: r.fila.id, p_cod: cod }); n++; }
    PIP.msg = '<span class="bien">✓ ' + n + ' creativo' + (n === 1 ? '' : 's') + ' en Biblioteca › Por usar (' + base + '-V1' + (V.length > 1 ? ' a V' + V.length : '') + '). Paola ya puede crear el anuncio.</span>';
    MKPL.pz = null; await plCargar(); try { if (typeof mkcrCargar === 'function') mkcrCargar(); } catch (_) {} pipPintar(); pipFicha(id);
  } catch (e) { const r = document.getElementById('pipFRes'); if (r) r.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; }
}
/* 🤖 crítico con IA: responde el checklist pregunta por pregunta (Edge Function disenos-ia, modo pipeline, ~US$0,01) */
function _pipImg64(url){
  return new Promise((ok, mal) => { const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { try { const k = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', 0.82)); } catch (e) { mal(e); } };
    im.onerror = () => mal(new Error('no pude leer la imagen')); im.src = url; });
}
async function pipCritico(solo){
  const E = PIP.ed; if (!E || !E.id) return; const vi = PIP.vi, v = E.var[vi] || {}, c = E.campos, res = document.getElementById('pipFRes');
  const urls = (v.arch || []).filter(a => !/^video/.test(a.mime)).map(a => a.url).slice(0, 3); if (!urls.length && v.mini) urls.push(v.mini);
  if (!urls.length && !solo){ if (res) res.innerHTML = '<span class="mal">Sube el archivo final para que la IA lo revise.</span>'; return; }
  try { if (res) res.innerHTML = '<span class="esp">🤖 La IA está revisando el checklist…</span>';
    const imagenes = []; for (const u of urls){ try { imagenes.push(await _pipImg64(u)); } catch (_) {} }
    const datos = { formato: c.formato, variante: 'V' + (vi + 1), prenda: c.prod, color: c.color, angulo: c.ang, hook: c.hook, contexto: c.form, publico: c.tc, cta: c.cta, canal: c.canal === 'web' ? 'Página web' : 'WhatsApp',
      titulo: v.t, textos_adicionales: v.txt, elementos_visuales: v.vis, guion: (v.esc || []).map(e => [e.s, e.toma, e.txt, e.voz].filter(Boolean).join(' · ')), es_video: _pipEsVideo() };
    const tok = _mkSbTok(); if (!tok) throw new Error('tu sesión del ERP venció: recarga la página');
    const r = await fetch(MK_SB_URL + '/functions/v1/disenos-ia', { method: 'POST', headers: { apikey: MK_SB_ANON, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ modo: 'pipeline', imagenes, datos, preguntas: PIP_CHK }) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || ('la IA respondió ' + r.status));
    const z = (MKPL.pz || []).find(x => +x.id === +E.id) || {}, K = JSON.parse(JSON.stringify(z.chk || {})); K.ia = Object.assign({}, K.ia, { ['v' + vi]: Object.assign({}, j.critica, { at: new Date().toISOString(), usd: j.usd }) });
    const g = await _plRpc('mk_pieza_chk', { p_id: E.id, p_chk: { d: K.d || [], e: K.e || [], ia: K.ia } }); z.chk = (g.fila || {}).chk || K;
    if (PIP.ed && +PIP.ed.id === +E.id){ PIP.ed.z = z; _pipFichaPintar(); const r2 = document.getElementById('pipFRes'); if (r2) r2.innerHTML = '<span class="bien">🤖 Revisado · nota ' + j.critica.total + '/10 · costo US$' + (j.usd || 0) + '</span>'; }
  } catch (e) { const r2 = document.getElementById('pipFRes'); if (r2) r2.innerHTML = '<span class="mal">🤖 ' + esc(e.message) + '</span>'; }
}
const _pipIa = K => ((K || {}).ia || {})['v' + PIP.vi] || null;
function _pipIaItem(K, k, j){ const ia = _pipIa(K); if (!ia) return ''; const it = (ia.items || []).find(x => x.lista === k && +x.i === j); if (!it || it.r === 'na') return '';
  return ' <span class="pip-ia ' + (it.r === 'si' ? 'si' : 'no') + '">🤖 ' + (it.r === 'si' ? '✓' : '✗ ' + esc(it.nota || '')) + '</span>'; }
function _pipIaResumen(K){ const ia = _pipIa(K); if (!ia) return '';
  return '<div class="pip-iab">🤖 <b>V' + (PIP.vi + 1) + ' · nota ' + ia.total + '/10</b> · ' + esc(ia.veredicto || '') + (ia.mejoras && ia.mejoras.length ? '<ol style="margin:4px 0 0 18px;padding:0">' + ia.mejoras.map(m => '<li>' + esc(m) + '</li>').join('') + '</ol>' : '') + '</div>'; }

/* ══ FASE 4 (5-dic, Pablo): resultados en la tarjeta y en la ficha + «Hacer variante» del ganador ══
   Ganador = el motor de Anuncios sugiere ESCALAR (regla de Pablo 21-nov: una sola fuente de información). */
const PIP_ACC_ORDEN = ['ESCALAR', 'NO TOCAR', 'MANTENER', 'EVALUAR', 'ENCENDER', 'NUEVO', 'APAGAR', 'APAGADO'];
const _pipAccPeso = a => { const i = PIP_ACC_ORDEN.indexOf(a); return i < 0 ? 99 : i; };
function _pipResVar(cod){
  const F = ((typeof MK !== 'undefined' && MK && MK.filas) || []).filter(r => !r._grupo && (' ' + String(r.anuncio || '') + ' ').includes(' ' + cod + ' '));
  const t = { cod, n: F.length, ven: 0, gasto: 0, ing: 0, on: false, acc: '' };
  F.forEach(r => { const h = typeof MKH !== 'undefined' && MKH && MKH[String(r.ad_id)], a = r.act || {};
    t.ven += h ? (+h.ventas_vida || 0) : (+a.pedidos || 0); t.gasto += h ? (+h.gasto_vida || 0) : (+a.gasto || 0); t.ing += h ? (+h.ing_vida || 0) : (+a.ingreso || +a.ing || 0);
    t.on = t.on || !!r._on; const ac = r._au && r._au.a; if (ac && _pipAccPeso(ac) < _pipAccPeso(t.acc)) t.acc = ac; });
  t.roas = t.gasto ? t.ing / t.gasto : null; return t;
}
function _pipResultadosHtml(){
  const E = PIP.ed; if (!E || !E.id) return ''; const V = E.var.map((v, i) => ({ v, i })).filter(x => x.v.cod); if (!V.length) return '';
  const R = V.map(x => Object.assign(_pipResVar(x.v.cod), { i: x.i })), algo = R.some(r => r.n);
  return '<div class="pip-sec">📈 Resultados</div>' + (!algo ? '<div class="pip-m">Todavía no hay anuncios con este código. Paola lo crea desde Biblioteca › Por usar con 🚀.</div>'
    : '<table class="pip-t pip-rt"><thead><tr><th class="iz">Variante</th><th class="de">Anuncios</th><th class="de">Gasto</th><th class="de">Ventas</th><th class="de">ROAS</th><th class="de">Costo por venta</th><th>Motor</th></tr></thead><tbody>'
      + R.map(r => '<tr><td class="iz"><b>V' + (r.i + 1) + '</b> <span class="pip-m">' + esc(r.cod) + '</span>' + (r.acc === 'ESCALAR' ? ' 🏆' : '') + '</td><td class="de">' + r.n + (r.on ? ' 🟢' : '') + '</td><td class="de">S/ ' + Math.round(r.gasto) + '</td><td class="de">' + r.ven + '</td><td class="de">' + (r.roas != null ? r.roas.toFixed(1) : '—') + '</td><td class="de">' + (r.ven ? 'S/ ' + Math.round(r.gasto / r.ven) : '—') + '</td><td>' + esc(r.acc || '—') + '</td></tr>').join('') + '</tbody></table>')
    + '<div class="pip-up"><button class="pip-b ok" onclick="pipVariantePedir()">🔁 Hacer variante</button><span class="pip-m">copia el concepto y cambia un solo elemento</span></div>';
}
/* referentes: la variante de un ganador cambia UNA cosa (hook, modelo, escena, texto o formato) y conserva la idea */
const PIP_CAMBIA = [['hook', 'El hook (los primeros 3 s o el titular)'], ['tal', 'La modelo'], ['form', 'La escena o contexto'], ['texto', 'El texto o el ángulo de la oferta'], ['formato', 'El formato (estático ↔ carrusel ↔ video)']];
function pipVariantePedir(){
  let b = document.getElementById('pipVa'); if (!b){ b = document.createElement('div'); b.id = 'pipVa'; b.className = 'mkmodal'; document.body.appendChild(b); }
  b.innerHTML = '<div class="mkmodal-in" style="max-width:460px;position:relative"><button type="button" class="mkx" onclick="document.getElementById(\'pipVa\').style.display=\'none\'" title="Cerrar">&#10005;</button>'
    + '<b style="font-size:14px">🔁 ¿Qué cambia en la variante?</b><div class="pip-m" style="margin:4px 0 8px">Recomendado: cambiar una sola cosa, así se sabe qué hizo la diferencia.</div>'
    + PIP_CAMBIA.map((c, i) => '<label style="display:flex;gap:6px;margin:5px 0;font-size:13px;cursor:pointer"><input type="radio" name="pipVaR" value="' + c[0] + '"' + (i ? '' : ' checked') + '> ' + c[1] + '</label>').join('')
    + '<div style="text-align:right;margin-top:8px"><button class="pip-b ok" onclick="pipHacerVariante()">Crear variante</button></div></div>';
  b.style.display = 'flex';
}
function _pipVarianteDatos(E, cambia){
  const R = E.var.map(v => ({ v, r: v.cod ? _pipResVar(v.cod) : null }));
  const mejor = (R.filter(x => x.r).sort((a, b) => _pipAccPeso(a.r.acc) - _pipAccPeso(b.r.acc) || (b.r.roas || 0) - (a.r.roas || 0))[0] || R[0]).v;
  const nom = (PIP_CAMBIA.find(c => c[0] === cambia) || ['', cambia])[1].split(' (')[0].toLowerCase();
  const campos = Object.assign({}, E.campos, { mix: 'variante', base: E.id, base_cod: mejor.cod || '', cambia, titulo: (E.campos.titulo || E.campos.prod || 'Concepto') + ' · variante de #' + E.id + ' (' + nom + ')', entrega: '' });
  if (cambia === 'hook') campos.hook = ''; if (cambia === 'tal') campos.tal = ''; if (cambia === 'form') campos.form = '';
  const v = { t: mejor.t || '', txt: mejor.txt || '', vis: mejor.vis || '', ref: mejor.ref || '', esc: (mejor.esc || []).map(e => Object.assign({}, e)) };
  if (cambia === 'hook'){ v.t = ''; if (v.esc[0]) v.esc[0] = Object.assign({}, v.esc[0], { voz: '', txt: '' }); }
  return { campos, v, nom, mejor };
}
async function pipHacerVariante(){
  const E = PIP.ed; if (!E || !E.id) return; const sel = document.querySelector('input[name="pipVaR"]:checked'), cambia = sel ? sel.value : 'hook';
  document.getElementById('pipVa').style.display = 'none'; const D = _pipVarianteDatos(E, cambia);
  try { const r = await _plRpc('mk_pieza_guardar', { p_id: null, p_sesion: null, p_tipo: E.z ? E.z.tipo : 'estatico', p_campos: D.campos, p_guion: { v: 2, var: [D.v], t: D.v.t }, p_foto: null, p_origen: 'variante:' + E.id });
    const id = (r.fila || {}).id; await _plRpc('mk_pieza_comentar', { p_id: id, p_texto: 'Variante de #' + E.id + (D.mejor.cod ? ' (' + D.mejor.cod + ')' : '') + ': cambia ' + D.nom + '. Lo demás se mantiene.' });
    PIP.msg = '<span class="bien">✓ Variante #' + id + ' creada en 💡 Concepto (cambia ' + esc(D.nom) + ').</span>'; await plCargar(); pipPintar(); pipFicha(id);
  } catch (e) { const r2 = document.getElementById('pipFRes'); if (r2) r2.innerHTML = '<span class="mal">' + esc(e.message) + '</span>'; }
}

/* ══ FASE 5 (5-dic, Pablo): conceptos sugeridos solos — creativos cansados, fechas comerciales y prendas que venden sin anuncio ══
   No se crean solos en el tablero (para no llenarlo): salen como sugerencia y se crean con un clic. Descartar = no vuelve a salir. */
function _pipDescartes(){ try { return JSON.parse(localStorage.getItem('pip_sug_no') || '[]'); } catch (_) { return []; } }
function _pipSugerencias(Z){
  const vivos = Z.filter(z => ['guion', 'aprobado', 'produccion', 'revision', 'cambios'].indexOf(_pipCol(z)) >= 0), ya = new Set(vivos.map(z => (z.campos || {}).sug).filter(Boolean)), no = new Set(_pipDescartes());
  const hoy = _plHoy(), iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), L = [];
  try { const edic = typeof _plp === 'function' ? (_plp('cr_edic_despues') || 3) : 3;
    (typeof _plFatigaLista === 'function' ? _plFatigaLista() : []).forEach(g => L.push({ k: 'fatiga:' + g.prod, ic: '🔁', txt: 'Renovar <b>' + esc(g.prod) + '</b> · ' + g.ads.length + ' anuncio' + (g.ads.length > 1 ? 's' : '') + ' que venden se están cansando',
      c: { prod: g.prod, mix: 'variante', prioridad: 'Alta', titulo: 'Renovar ' + g.prod, entrega: iso(new Date(hoy.getTime() + (edic + 2) * 864e5)) } })); } catch (_) {}
  try { const h = iso(hoy), lim = iso(new Date(hoy.getTime() + 21 * 864e5));
    (Array.isArray(typeof ESC_EV !== 'undefined' ? ESC_EV : null) ? ESC_EV : []).filter(e => e.desde >= h && e.desde <= lim).forEach(e => { const d = new Date(e.desde + 'T00:00:00'); d.setDate(d.getDate() - 3);
      L.push({ k: 'evento:' + e.nombre + ':' + e.desde, ic: '📅', txt: '<b>' + esc(e.nombre) + '</b> empieza el ' + _plF(new Date(e.desde + 'T00:00:00')) + ': prepara su creativo', c: { prod: '', mix: 'nuevo', prioridad: 'Alta', titulo: e.nombre, evento: e.nombre, entrega: iso(d < hoy ? hoy : d) } }); }); } catch (_) {}
  try { (typeof _escSinPautaLista === 'function' ? _escSinPautaLista() : []).slice(0, 4).forEach(x => L.push({ k: 'sinpauta:' + x.k, ic: '🚀', txt: '<b>' + esc(x.nombre) + '</b> se vende sin anuncio: lánzalo en Meta',
      c: { prod: x.nombre, mix: 'nuevo', prioridad: 'Media', titulo: 'Lanzar ' + x.nombre + ' en anuncios' } })); } catch (_) {}
  return L.filter(x => !ya.has(x.k) && !no.has(x.k));
}
function _pipSugHtml(Z){
  const L = _pipSugerencias(Z); PIP._sug = L; if (!L.length) return '';
  return '<details class="pip-sug"' + (PIP.sugAbierta === false ? '' : ' open') + ' ontoggle="PIP.sugAbierta=this.open"><summary>💡 Sugerencias · ' + L.length + '</summary>'
    + L.map((x, i) => '<div class="pip-sgl">' + x.ic + ' <span>' + x.txt + '</span><button class="pip-b ok" onclick="pipSugCrear(' + i + ')">➕ Concepto</button><button class="pip-b" onclick="pipSugNo(' + i + ')">Descartar</button></div>').join('') + '</details>';
}
async function pipSugCrear(i){
  const x = (PIP._sug || [])[i]; if (!x) return;
  if (!x.c.prod){ pipFicha(null); Object.assign(PIP.ed.campos, x.c, { sug: x.k }); PIP.edHuella = ''; _pipFichaPintar(); const r = document.getElementById('pipFRes'); if (r) r.innerHTML = '<span class="esp">Elige la prenda y guarda.</span>'; return; }
  try { const r = await _plRpc('mk_pieza_guardar', { p_id: null, p_sesion: null, p_tipo: 'estatico', p_campos: Object.assign({ formato: 'Estático', canal: 'wa', estratega: 'Paola', disenador: 'Heily' }, x.c, { sug: x.k }), p_guion: { v: 2, var: [{ t: '', txt: '', vis: '', ref: '', esc: [] }] }, p_foto: null, p_origen: 'sugerencia' });
    PIP.msg = '<span class="bien">✓ Concepto #' + ((r.fila || {}).id) + ' creado: ' + esc(x.c.titulo) + '.</span>'; await plCargar(); pipPintar(); pipFicha((r.fila || {}).id);
  } catch (e) { PIP.msg = '<span class="mal">' + esc(e.message) + '</span>'; pipPintar(); }
}
function pipSugNo(i){ const x = (PIP._sug || [])[i]; if (!x) return; const L = _pipDescartes(); L.push(x.k); try { localStorage.setItem('pip_sug_no', JSON.stringify(L.slice(-200))); } catch (_) {} pipPintar(); }
