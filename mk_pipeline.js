/* ══════════════════════════════════════════════════════════════════════
   🧭 PIPELINE CREATIVO · v2 (5-dic-2026, Pablo) — reemplaza la vista de 📋 Plan. Datos: public.mk_piezas (1 fila = 1 concepto con variantes).
   4 etapas (referentes: Por hacer → Revisión → Cambios → Aprobado):
     💡 Concepto (Borrador / Aprobado) → 🎨 En producción (En proceso / Completado) → 🔁 Cambios → ✅ Aprobado (🚀 al aire · ⏸ en pausa).
   Paola (estratega) aprueba concepto y creativo; Heily (diseño) produce. Un concepto que crea Paola nace aprobado.
   El nombre se arma solo con la nomenclatura: código / producto / hook / ángulo / concepto creativo / tráfico / CTA / modelo.
   Código: 198-1205 si hay una sola variante; 198-1205-V1, -V2… si hay varias. Estático lleva hook NA.
   Los valores de la base no cambian (guion, aprobado, produccion, revision, cambios, biblioteca, pausa): solo cómo se agrupan.
   ══════════════════════════════════════════════════════════════════════ */
const PIP_COLS = [['concepto', '💡', 'Concepto', '#8C7AE6'], ['produccion', '🎨', 'En producción', '#3BA7B5'], ['cambios', '🔁', 'Cambios', 'var(--bad)'], ['aprobado', '✅', 'Aprobado', 'var(--ok)']];
const PIP_ETAPA = { guion: 'concepto', aprobado: 'concepto', produccion: 'produccion', grabado: 'produccion', revision: 'produccion', editado: 'produccion', cambios: 'cambios', biblioteca: 'aprobado' };
const PIP_SUB = { guion: 'Borrador', aprobado: 'Aprobado', produccion: 'En proceso', grabado: 'En proceso', revision: 'Completado', editado: 'Completado', cambios: 'Por corregir' };
const PIP_FORMATOS = ['Estático', 'Carrusel', 'Video', 'UGC'];
const PIP_MIX = [['nuevo', 'Concepto nuevo'], ['variante', 'Variante de un ganador'], ['ganador', 'Ganador probado']];
const PIP_META = { semMin: 6, semIdeal: 10, nuevo: 50, variante: 30, ganador: 20 };   /* 6-10 por semana = Pablo · 50/30/20 = referentes (Meta Andromeda 2026) */
const PIP_NOM = [['prod', 'Producto'], ['hook', 'Hook'], ['ang', 'Ángulo'], ['form', 'Concepto creativo'], ['tc', 'Tráfico'], ['cta', 'CTA'], ['tal', 'Modelo']];
const PIP_CHK = {
  d: ['¿El creativo respeta las ‘safe zones’?', '¿Hay algún error de edición o gramatical?', '¿Los textos tienen una jerarquización y espaciado adecuados?',
      '¿Los textos son fáciles de leer en dispositivos móviles?', '¿Consideras que el creativo es bueno (honestamente)? ¿Crees que el cliente estará feliz con este creativo?',
      '(Video) ¿Los subtítulos son fáciles de leer y mantienen la atención efectivamente?', '(Video) ¿Es el ritmo del video adecuado? ¿Debería ser más lento o rápido?'],
  e: ['¿Hay algún error de edición o gramatical?', '¿Si fueras el cliente ideal, este creativo llamaría tu atención?',
      '¿Estás usando un lenguaje que tu público objetivo entiende y empatiza? ¿O es muy técnico?',
      '(Video) ¿El hook y el ritmo del video son atractivos para tu audiencia objetivo?', '(Video) ¿La música está libre de derechos de autor?'] };
const PL_APRUEBAN = ['pabloparedes2902', 'catalinnapaola'];   /* 4-dic (Pablo): aprueba Paola (Pablo también) */
let PIP = { vista: 'tarjetas', q: '', form: '', ed: null, edHuella: '', vi: 0, msg: '', arr: null, cerrar: false, ord: 'ent', asc: true, mov: null };
try { const v = localStorage.getItem('pip_vista'); if (v === 'tarjetas' || v === 'filas') PIP.vista = v; } catch (_) {}

/* ── ayudas ── */
const _pipNorm = s => (typeof _mkNorm === 'function' ? _mkNorm(s || '') : String(s || '').toLowerCase());
const _pipNom = em => { const k = String(em || '').split('@')[0].toLowerCase(); return (typeof MKL_NOMBRES !== 'undefined' && MKL_NOMBRES[k]) || k || '—'; };
function _plYoAprueba(){ const k = String(typeof _mkYo === 'function' ? _mkYo() : '').toLowerCase().split('@')[0]; return PL_APRUEBAN.indexOf(k) >= 0; }
function _pipPasoReal(z){   /* en pausa: el paso que tenía antes de pausarse */
  if (z.paso !== 'pausa') return z.paso;
  const H = ((z.fechas || {}).hist || []).filter(x => x.p && x.p !== 'pausa'); return H.length ? H[H.length - 1].p : 'aprobado';
}
function _pipCol(z){ return PIP_ETAPA[_pipPasoReal(z)] || 'concepto'; }
const _pipPausa = z => z.paso === 'pausa';
function _pipAire(z){ if (_pipCol(z) !== 'aprobado') return false; const r = _pipResultado(z), c = typeof _plCreativo === 'function' ? _plCreativo(z) : null; return !!((r && r.n) || (c && (c.estado === 'usado' || +c.usos > 0))); }
function _pipSubTxt(z){ const p = _pipPasoReal(z); if (_pipCol(z) === 'aprobado') return _pipAire(z) ? 'Al aire' : 'Por usar'; return PIP_SUB[p] || ''; }
function _pipVars(z){
  const g = (z && z.guion) || {};
  if (Array.isArray(g.var) && g.var.length) return g.var.map(v => Object.assign({}, v, { esc: (v.esc || []).map(e => Object.assign({}, e)) }));
  if (z && z.tipo === 'estatico') return [{ t: g.t || '', txt: [g.x, g.c].filter(Boolean).join('\n'), vis: '', ref: (z && z.foto) || '', esc: [], creativo_id: (z && z.creativo_id) || null }];
  const e = []; if (g.a) e.push({ s: '0–3 s', toma: '', txt: '', voz: g.a }); if (g.m) e.push({ s: '', toma: g.m, txt: '', voz: '' }); if (g.c) e.push({ s: 'Cierre', toma: '', txt: '', voz: g.c });
  return [{ t: '', txt: '', vis: '', ref: '', esc: e.length ? e : [{ s: '0–3 s', toma: '', txt: '', voz: '' }], creativo_id: (z && z.creativo_id) || null }];
}
const _pipFormato = z => (z.campos || {}).formato || (z.tipo === 'estatico' ? 'Estático' : 'Video');
const _pipEsVid = f => ['Video', 'UGC'].indexOf(f) >= 0;
/* nombre del anuncio (nomenclatura), se arma mientras se llenan los campos */
function _pipPartes(c, cod){ const vid = _pipEsVid(c.formato); return [cod || '', c.prod, vid ? c.hook : 'NA', c.ang, c.form, c.tc, c.cta, c.tal].map(x => String(x || '').replace(/\//g, '-').trim()); }
function _pipCorto(z){ const c = z.campos || {}, p = [c.prod, _pipEsVid(_pipFormato(z)) ? c.hook : '', c.ang, c.form].filter(Boolean); return p.length ? p.join(' / ') : (c.titulo || 'Sin nombre'); }
function _pipResp(z){ const col = _pipCol(z); return col === 'produccion' || col === 'cambios' ? 'Heily' : 'Paola'; }
function _pipEntrega(z){ const c = z.campos || {}; if (c.entrega) return { d: _plFecha(c.entrega) }; return null; }
function _pipSem(d){ if (!d) return null; const n = Math.round((d - _plHoy()) / 864e5); return n < 0 ? { c: 'rojo', t: 'atrasado ' + (-n) + ' d' } : n <= 1 ? { c: 'ama', t: n === 0 ? 'hoy' : 'mañana' } : { c: 'ok', t: 'en ' + n + ' d' }; }
function _pipChkN(z){ const k = z.chk || {}, d = (k.d || []).filter(Boolean).length, e = (k.e || []).filter(Boolean).length; return { n: d + e, de: PIP_CHK.d.length + PIP_CHK.e.length }; }
function _pipHist(z){
  const f = z.fechas || {}; let H = Array.isArray(f.hist) ? f.hist.slice() : [];
  if (!H.length) H = ['guion', 'aprobado', 'grabado', 'editado', 'biblioteca'].filter(k => f[k]).map(k => ({ p: k, at: f[k], por: f[k + '_por'] }));
  if (!H.some(x => x.p === 'guion') && z.creado && !(H[0] && Date.parse(H[0].at) <= Date.parse(z.creado))) H.unshift({ p: 'guion', at: z.creado });
  H = H.map(x => Object.assign({}, x, { e: x.p === 'pausa' ? 'pausa' : PIP_ETAPA[x.p] || x.p, t: new Date(x.at).getTime() })).filter(x => !isNaN(x.t)).sort((a, b) => a.t - b.t);
  const T = {}; H.forEach((x, i) => { const fin = i + 1 < H.length ? H[i + 1].t : Date.now(); T[x.e] = (T[x.e] || 0) + Math.max(0, fin - x.t); });
  return { T, H };
}
const _pipDias = ms => { const h = ms / 36e5; return h < 24 ? Math.round(h) + ' h' : (Math.round(h / 24 * 10) / 10) + ' d'; };

/* ── barra de variedad ── */
function _pipVariedad(Z){
  const hoy = _plHoy(), lun = new Date(hoy); lun.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  const salio = Z.filter(z => { const b = (z.fechas || {}).biblioteca; return b && new Date(b) >= lun; });
  const nSalio = salio.reduce((s, z) => s + Math.max(1, _pipVars(z).length), 0);
  const curso = Z.filter(z => !_pipPausa(z) && ['concepto', 'produccion', 'cambios'].indexOf(_pipCol(z)) >= 0);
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
    + k('Nuevo / variante / ganador', v.pN + ' / ' + v.pV + ' / ' + v.pG, 'meta ' + PIP_META.nuevo + ' / ' + PIP_META.variante + ' / ' + PIP_META.ganador, v.alertas.length ? 'ama' : '')
    + (v.alertas.length ? '<div class="pip-varav">⚠️ ' + v.alertas.join(' · ') + '. Meta premia ideas distintas.</div>' : '') + '</div>';
}

/* ── pantalla ── */
function _pipFiltrar(Z){
  const q = _pipNorm(PIP.q).trim();
  return Z.filter(z => { const c = z.campos || {};
    if (PIP.form && _pipFormato(z) !== PIP.form) return false;
    if (q && _pipNorm(['#' + z.id, c.titulo, c.prod, c.ang, c.hook, c.form, c.tal, _pipVars(z).map(v => v.cod).join(' ')].join(' ')).indexOf(q) < 0) return false;
    return true; });
}
function pipPintar(){
  const el = document.getElementById('mkPlan'); if (!el) return;
  if (MKPL.ses === null || MKPL.pz === null){ el.innerHTML = '<div class="mkl-vacio" style="padding:30px">Cargando el pipeline…</div>'; if (!MKPL.cargando) plCargar().then(() => pipPintar()); return; }
  const Z = MKPL.pz || [], V = _pipFiltrar(Z), B = (k, t) => '<button class="pip-b' + (PIP.vista === k ? ' on' : '') + '" onclick="pipVista(\'' + k + '\')">' + t + '</button>';
  let h = '<div class="pip"><div class="pip-h"><b class="pip-tit">Pipeline creativo</b><div class="pip-vistas">' + B('tarjetas', 'Tarjetas') + B('filas', 'Filas') + '</div><span class="pip-sp"></span>'
    + '<input class="pip-in" placeholder="Buscar código, prenda, ángulo…" value="' + _plA(PIP.q) + '" oninput="PIP.q=this.value;clearTimeout(PIP._t);PIP._t=setTimeout(pipPintar,300)">'
    + '<select class="pip-in" onchange="PIP.form=this.value;pipPintar()"><option value="">Todo formato</option>' + PIP_FORMATOS.map(n => '<option' + (PIP.form === n ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>'
    + '<button class="pip-b ok" onclick="pipFicha(null)">➕ Concepto</button></div>';
  if (PIP.msg || MKPL.msg) h += '<div class="pip-msg">' + (PIP.msg || MKPL.msg) + ' <button class="pip-x" onclick="PIP.msg=\'\';MKPL.msg=\'\';pipPintar()" title="Cerrar">✕</button></div>';
  if (MKPL.err) h += '<div class="pip-msg"><span class="mal">⚠️ ' + esc(MKPL.err) + '</span></div>';
  h += _pipVariedadHtml(Z); try { h += _pipSugHtml(Z); } catch (_) {}
  h += '<div id="pipCuerpo">' + (PIP.vista === 'filas' ? _pipFilas(V) : _pipTablero(V)) + '</div></div>';
  el.innerHTML = h;
}
function pipVista(v){ PIP.vista = v; try { localStorage.setItem('pip_vista', v); } catch (_) {} pipPintar(); }
function _pipTarjeta(z){
  const c = z.campos || {}, col = _pipCol(z), en = _pipEntrega(z), sm = en && col !== 'aprobado' && !_pipPausa(z) ? _pipSem(en.d) : null, ck = _pipChkN(z), V = _pipVars(z), nv = V.length;
  const cod = V.map(v => v.cod).filter(Boolean)[0], ia = ((z.chk || {}).ia || {}).v0;
  let res = ''; if (col === 'aprobado'){ const r = _pipResultado(z) || {}; if (r.n) res = '<div class="pip-res">' + (r.ganador ? '🏆 ' : '') + '<b class="' + (r.ven > 0 ? 'ok' : '') + '">' + (r.ven || 0) + ' venta' + (r.ven === 1 ? '' : 's') + '</b>' + (r.roas != null ? ' · ROAS ' + r.roas.toFixed(1) : '') + ' · S/ ' + Math.round(r.gasto || 0) + (r.acc ? ' · ' + esc(r.acc) : '') + '</div>'; }
  return '<div class="pip-card' + (sm ? ' s-' + sm.c : '') + (_pipPausa(z) ? ' pausa' : '') + '" draggable="true" ondragstart="pipDrag(event,' + z.id + ')" onclick="pipFicha(' + z.id + ')">'
    + '<div class="pip-ct">' + (_pipPausa(z) ? '⏸ ' : col === 'aprobado' && _pipAire(z) ? '🚀 ' : '') + esc(_pipCorto(z)) + '</div>'
    + '<div class="pip-chips"><span class="pip-chip">' + (cod ? esc(cod.replace(/-V\d+$/i, '')) : '#' + z.id) + '</span><span class="pip-chip">' + esc(_pipFormato(z)) + (nv > 1 ? ' ×' + nv : '') + '</span>'
    + (sm ? '<span class="pip-chip s-' + sm.c + '">📅 ' + esc(sm.t) + '</span>' : '') + ((z.coms || []).length ? '<span class="pip-chip">💬 ' + z.coms.length + '</span>' : '')
    + (ia ? '<span class="pip-chip' + (ia.total < 7 ? ' s-ama' : ' s-ok') + '">🤖 ' + ia.total + '</span>' : ck.n ? '<span class="pip-chip">☑ ' + ck.n + '/' + ck.de + '</span>' : '') + '</div>'
    + (col === 'cambios' && z.coment ? '<div class="pip-dev">↩️ ' + esc(z.coment) + '</div>' : '') + res + '</div>';
}
function _pipTablero(V){
  const grupos = { concepto: ['Borrador', 'Aprobado'], produccion: ['Completado', 'En proceso'], cambios: ['Por corregir'], aprobado: ['Por usar', 'Al aire'] };
  return '<div class="pip-tab">' + PIP_COLS.map(([k, ic, nom, color]) => { const L = V.filter(z => _pipCol(z) === k);
    const BB = k === 'aprobado' ? _pipBiblioteca(MKPL.pz || [], V) : [];
    const cuerpo = grupos[k].map(g => { const G = L.filter(z => _pipSubTxt(z) === g), GB = BB.filter(f => _pipBibSub(f) === g), n = G.length + GB.length;
      return n ? (grupos[k].length > 1 ? '<div class="pip-gr">' + g + ' · ' + n + '</div>' : '') + G.map(_pipTarjeta).join('') + GB.map(_pipBibTarjeta).join('') : ''; }).join('');
    return '<div class="pip-colu" ondragover="event.preventDefault();this.classList.add(\'sob\')" ondragleave="this.classList.remove(\'sob\')" ondrop="this.classList.remove(\'sob\');pipDrop(event,\'' + k + '\')">'
      + '<div class="pip-colh"><i style="background:' + color + '"></i>' + ic + ' ' + nom + ' <span>' + (L.length + BB.length) + '</span></div>' + cuerpo
      + (k === 'concepto' ? '<button class="pip-nuevo" onclick="pipFicha(null)">＋ Nuevo concepto</button>' : '') + '</div>'; }).join('') + '</div>';
}
function _pipFilas(V){
  const R = V.map(z => { const en = _pipEntrega(z), col = _pipCol(z), r = col === 'aprobado' ? _pipResultado(z) || {} : null, hs = _pipHist(z);
    const ult = hs.H.length ? hs.H[hs.H.length - 1].t : Date.parse(z.creado), cod = _pipVars(z).map(v => v.cod).filter(Boolean)[0] || '';
    return { z, id: z.id, cod: cod || '#' + z.id, nom: _pipCorto(z), est: PIP_COLS.findIndex(x => x[0] === col), col, sub: (_pipPausa(z) ? '⏸ ' : '') + _pipSubTxt(z), form: _pipFormato(z),
      ent: en && en.d ? en.d.getTime() : 9e15, nv: _pipVars(z).length, dias: ult ? Date.now() - ult : 0, ven: r && r.n ? r.ven : -1, roas: r && r.roas != null ? r.roas : -1, acc: (r && r.acc) || '' }; });
  const k = PIP.ord, s = PIP.asc ? 1 : -1; R.sort((a, b) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * s || a.id - b.id);
  const th = (key, t, cl) => '<th class="' + (cl || '') + '" onclick="PIP.asc=PIP.ord===\'' + key + '\'?!PIP.asc:true;PIP.ord=\'' + key + '\';pipPintar()">' + t + (PIP.ord === key ? (PIP.asc ? ' ▲' : ' ▼') : '') + '</th>';
  if (!R.length) return '<div class="pip-m" style="padding:14px">Sin conceptos con ese filtro.</div>';
  return '<div class="pip-tw"><table class="pip-t"><thead><tr>' + th('cod', 'Código') + th('nom', 'Nombre', 'iz') + th('est', 'Etapa') + th('sub', 'Estado') + th('form', 'Formato') + th('ent', 'Entrega')
    + th('nv', 'Variantes', 'de') + th('dias', 'En la etapa', 'de') + th('ven', 'Ventas', 'de') + th('roas', 'ROAS', 'de') + th('acc', 'Motor') + '</tr></thead><tbody>'
    + R.map(x => { const sm = x.ent < 9e15 && x.col !== 'aprobado' ? _pipSem(new Date(x.ent)) : null;
      return '<tr onclick="pipFicha(' + x.id + ')"><td>' + esc(x.cod) + '</td><td class="iz"><b>' + esc(x.nom) + '</b></td><td>' + (PIP_COLS[x.est] || ['', ''])[1] + ' ' + esc((PIP_COLS[x.est] || ['', '', ''])[2]) + '</td><td>' + esc(x.sub) + '</td><td>' + esc(x.form) + '</td>'
        + '<td>' + (x.ent < 9e15 ? '<span class="' + (sm ? 's-' + sm.c : '') + '">' + _plF(new Date(x.ent)) + '</span>' : '—') + '</td><td class="de">' + x.nv + '</td><td class="de">' + _pipDias(x.dias) + '</td>'
        + '<td class="de">' + (x.ven < 0 ? '—' : x.ven) + '</td><td class="de">' + (x.roas < 0 ? '—' : x.roas.toFixed(1)) + '</td><td>' + esc(x.acc || '—') + '</td></tr>'; }).join('') + '</tbody></table></div>';
}

/* ── mover entre etapas (arrastrar, o el flujo de la ficha) ── */
function pipDrag(ev, id){ PIP.arr = id; try { ev.dataTransfer.setData('text/plain', String(id)); ev.dataTransfer.effectAllowed = 'move'; } catch (_) {} }
async function pipDrop(ev, col){ ev.preventDefault(); const id = +(PIP.arr || (ev.dataTransfer && ev.dataTransfer.getData('text/plain'))); PIP.arr = null; if (id) await pipMover(id, col); }
const _pipAviso = t => { const r = PIP.ed && document.getElementById('pipFRes'); if (r) r.innerHTML = '<span class="mal">' + t + '</span>'; else { PIP.msg = '<span class="mal">' + t + '</span>'; pipPintar(); } };
async function pipMover(id, etapa){
  const z = (MKPL.pz || []).find(x => +x.id === +id); if (!z) return; const cur = _pipCol(z), yo = _plYoAprueba(), abierta = PIP.ed && +PIP.ed.id === +id;
  if (etapa === cur && !_pipPausa(z)) return;
  if (cur === 'aprobado') return _pipAviso('Ya está en Biblioteca. Para cambiarlo, usa «🔁 Hacer variante».');
  let paso;
  if (etapa === 'concepto') paso = yo || z.paso === 'aprobado' || PIP_ETAPA[_pipPasoReal(z)] !== 'concepto' ? 'aprobado' : 'guion';
  else if (etapa === 'produccion'){ if (_pipPasoReal(z) === 'guion' && !yo) return _pipAviso('Primero Paola aprueba el concepto.'); paso = 'produccion'; }
  else if (etapa === 'cambios'){ PIP.mov = { id, col: 'cambios' }; return pipComentPedir(); }
  else if (etapa === 'aprobado'){ if (!yo) return _pipAviso('Solo Paola o Pablo aprueban.'); if (!abierta) pipFicha(id); return pipAprobarFinal(); }
  await _pipPasoYa(id, paso, null, abierta);
}
/* movimiento instantáneo (5-dic): la tarjeta cambia en pantalla al toque y la base se actualiza por detrás; si la base dice que no, vuelve y avisa */
function _pipCambio(){ return !!(PIP.ed && JSON.stringify([PIP.ed.campos, PIP.ed.var]) !== PIP.edHuella); }
function _pipPoner(fila){ if (!fila || !fila.id) return; const L = MKPL.pz || [], i = L.findIndex(x => +x.id === +fila.id); if (i >= 0) L[i] = fila; else L.push(fila); }
async function _pipPasoYa(id, paso, coment, abierta){
  const z = (MKPL.pz || []).find(x => +x.id === +id); if (!z) return; const antes = JSON.parse(JSON.stringify(z)), vi = PIP.vi;
  try { if (abierta && _pipCambio()) await pipGuardar(true); } catch (e) { return; }
  const z2 = (MKPL.pz || []).find(x => +x.id === +id) || z; z2.paso = paso; if (coment) z2.coment = coment;
  pipPintar(); if (abierta){ pipFicha(id); PIP.vi = vi; _pipFichaPintar(); }
  try { const r = await _plRpc('mk_pieza_paso', { p_id: id, p_paso: paso, p_coment: coment || null }); _pipPoner(r.fila); pipPintar(); if (abierta && PIP.ed && +PIP.ed.id === +id){ PIP.ed.z = (MKPL.pz || []).find(x => +x.id === +id); _pipFichaPintar(); } }
  catch (e) { _pipPoner(antes); pipPintar(); if (abierta){ pipFicha(id); } _pipAviso('No se movió: ' + esc(e.message)); }
}
function pipComentPedir(){
  let b = document.getElementById('pipCm'); if (!b){ b = document.createElement('div'); b.id = 'pipCm'; b.className = 'mkmodal'; document.body.appendChild(b); }
  b.innerHTML = '<div class="mkmodal-in" style="max-width:460px;position:relative"><button type="button" class="mkx" onclick="document.getElementById(\'pipCm\').style.display=\'none\';PIP.mov=null" title="Cerrar">&#10005;</button>'
    + '<b style="font-size:14px">🔁 ¿Qué hay que cambiar?</b><textarea id="pipCmT" rows="4" class="pip-ta" placeholder="Ej.: el título se corta en celular; usar la foto en negro"></textarea>'
    + '<div style="text-align:right;margin-top:8px"><button class="pip-b ok" onclick="pipComentEnviar()">Pedir cambios</button></div></div>';
  b.style.display = 'flex'; setTimeout(() => { const t = document.getElementById('pipCmT'); if (t) t.focus(); }, 50);
}
async function pipComentEnviar(){
  const t = String((document.getElementById('pipCmT') || {}).value || '').trim(), m = PIP.mov; if (!t){ const x = document.getElementById('pipCmT'); if (x) x.focus(); return; }
  document.getElementById('pipCm').style.display = 'none'; PIP.mov = null; if (!m) return; const abierta = PIP.ed && +PIP.ed.id === +m.id;
  await _pipPasoYa(m.id, m.col, t, abierta);
}
async function pipPausa(){
  const E = PIP.ed; if (!E || !E.id) return; const z = E.z, ir = _pipPausa(z) ? _pipPasoReal(z) : 'pausa';
  await _pipPasoYa(E.id, ir, null, true);
}
async function pipCompletar(){   /* Heily: el archivo final está listo → Paola lo revisa (la IA revisa el checklist sola) */
  const E = PIP.ed; if (!E || !E.id) return; const falta = E.var.map((v, i) => !v.creativo_id && !(v.arch || []).length ? 'V' + (i + 1) : '').filter(Boolean);
  if (falta.length) return _pipAviso('Falta subir el archivo final de ' + falta.join(', ') + '.');
  await _pipPasoYa(E.id, 'revision', null, true); if (PIP.ed && PIP.ed.z && PIP.ed.z.paso === 'revision') pipCritico(true);
}

/* ── ficha del concepto (ancho completo; nombre, acción y flujo fijos arriba) ── */
function pipFicha(id){
  const z = id ? (MKPL.pz || []).find(x => +x.id === +id) : null; if (id && !z) return;
  PIP.ed = z ? { id: z.id, campos: Object.assign({}, z.campos || {}), var: _pipVars(z), z }
             : { id: null, campos: { formato: 'Estático', mix: 'nuevo', canal: 'wa' }, var: _pipVars({ tipo: 'estatico', guion: {} }), z: null };
  if (!PIP.ed.campos.formato) PIP.ed.campos.formato = _pipFormato(z || {});
  PIP.vi = 0; PIP.cerrar = false; PIP.edHuella = JSON.stringify([PIP.ed.campos, PIP.ed.var]);
  _pipFichaPintar();
}
const _pipEsVideo = () => _pipEsVid(PIP.ed.campos.formato);
function _pipCodPrevisto(i){
  const V = PIP.ed.var, hecho = V.find(v => v.cod), n = V.length;
  if (V[i] && V[i].cod) return { t: V[i].cod, real: true };
  const base = hecho ? String(hecho.cod).replace(/-V\d+$/i, '') : (typeof _mkcrSigCodigo === 'function' ? _mkcrSigCodigo() : '###');
  return { t: n > 1 ? base + '-V' + (i + 1) : base, real: false };
}
function _pipNombre(i){ const c = _pipCodPrevisto(i); return _pipPartes(PIP.ed.campos, c.t).join(' / '); }
function _pipNombreHtml(i){
  const c = _pipCodPrevisto(i), p = _pipPartes(PIP.ed.campos, c.t), lab = ['Código'].concat(PIP_NOM.map(x => x[1]));
  return p.map((x, k) => '<span class="' + (k === 0 && !c.real ? 'pip-nf' : x ? '' : 'pip-nf') + '" title="' + lab[k] + '">' + esc(x || lab[k]) + '</span>').join('<i> / </i>');
}
function _pipAccionHtml(){
  const E = PIP.ed, yo = _plYoAprueba(), B = (t, f, cl) => '<button class="pip-b ' + (cl || '') + '" onclick="' + f + '">' + t + '</button>';
  if (!E.id) return B('Guardar' + (yo ? ' y aprobar' : ' borrador'), 'pipGuardar()', 'ok');
  const z = E.z, col = _pipCol(z), p = _pipPasoReal(z); let h = '';
  if (_pipPausa(z)) return B('▶ Reanudar', 'pipPausa()', 'ok');
  if (col === 'concepto') h = p === 'guion' ? (yo ? B('✅ Aprobar concepto', "pipMover(" + E.id + ",'concepto')", 'ok') : '<span class="pip-m">⏳ Paola aprueba</span>') : B('🎨 Pasar a producción', "pipMover(" + E.id + ",'produccion')", 'ok');
  else if (col === 'produccion') h = p === 'revision' || p === 'editado' ? (yo ? B('✅ Aprobar → Biblioteca', 'pipAprobarFinal()', 'ok') + B('🔁 Pedir cambios', "pipMover(" + E.id + ",'cambios')") : '<span class="pip-m">⏳ Paola revisa</span>') : B('✔ Marcar completado', 'pipCompletar()', 'ok');
  else if (col === 'cambios') h = B('✔ Marcar completado', 'pipCompletar()', 'ok');
  else if (col === 'aprobado'){ const v = E.var.find(x => x.creativo_id); h = (v ? B('🚀 Crear anuncio', 'mkcrUsar(' + v.creativo_id + ')', 'ok') : '') + B('🔁 Hacer variante', 'pipVariantePedir()'); }
  return h;
}
function _pipFlujoHtml(){
  const E = PIP.ed; if (!E.id) return ''; const z = E.z, cur = _pipCol(z), i0 = PIP_COLS.findIndex(x => x[0] === cur);
  return '<div class="pip-flujo">' + PIP_COLS.map(([k, ic, nom], i) => '<button class="pip-paso' + (k === cur ? ' on' : i < i0 ? ' hecho' : '') + '" onclick="pipMover(' + E.id + ',\'' + k + '\')" title="' + (k === cur ? 'Etapa actual' : 'Mover a ' + nom) + '">' + ic + ' ' + nom + (k === cur ? ' · ' + esc((_pipPausa(z) ? '⏸ ' : '') + _pipSubTxt(z)) : '') + '</button>').join('<span class="pip-fl">›</span>')
    + '<span class="pip-m pip-flay">clic en una etapa para moverlo (también para volver atrás)</span></div>';
}
function _pipFichaPintar(){
  const E = PIP.ed, c = E.campos, z = E.z, vid = _pipEsVideo();
  let b = document.getElementById('pipFicha'); if (!b){ b = document.createElement('div'); b.id = 'pipFicha'; b.className = 'mkmodal'; b.onclick = e => { if (e.target === b) pipCerrar(); }; document.body.appendChild(b); }
  const lista = k => (typeof mkNomLista === 'function' ? mkNomLista(k) : []);
  const malo = (k, v) => { if (!v) return false; const L = lista(k); return L.length && !L.some(x => _pipNorm(x) === _pipNorm(v)); };
  const inp = (k, lab) => '<label class="pip-f1"><span>' + lab + '</span><input class="pip-pv' + (malo(k, c[k]) ? ' malo' : '') + '" value="' + _plA(c[k] || '') + '" list="pipDl_' + k + '" oninput="pipC(\'' + k + '\',this.value)" title="' + (malo(k, c[k]) ? 'No está en 🏷️ Listas' : '') + '"><datalist id="pipDl_' + k + '">' + lista(k).map(v => '<option value="' + _plA(v) + '">').join('') + '</datalist></label>';
  const sel = (k, lab, ops) => '<label class="pip-f1"><span>' + lab + '</span><select class="pip-pv" onchange="pipC(\'' + k + '\',this.value,1)">' + ops.map(o => { const v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + _plA(v) + '"' + (String(c[k] || '') === v ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select></label>';
  const ia = ((z && z.chk) || {}).ia ? (z.chk.ia['v' + PIP.vi] || null) : null;
  /* cabecera fija: nombre que se arma solo + acción a la derecha + flujo */
  let h = '<div class="mkmodal-in pip-f"><div class="pip-fh"><div class="pip-fhr"><div class="pip-fnom" title="Nombre del anuncio (nomenclatura)">' + _pipNombreHtml(PIP.vi) + '</div>'
    + '<div class="pip-facc">' + _pipAccionHtml() + (E.id ? '<button class="pip-b" onclick="pipCritico()" title="La IA revisa el checklist del archivo final">🤖 Crítico IA' + (ia ? ' · ' + ia.total : '') + '</button>' : '')
    + (E.id && _pipCol(z) !== 'aprobado' && !_pipPausa(z) ? '<button class="pip-b" onclick="pipPausa()" title="Pausar">⏸</button>' : '') + '<button class="pip-x pip-xx" onclick="pipCerrar()" title="Cerrar">✕</button></div></div>'
    + _pipFlujoHtml() + (z && z.coment && _pipCol(z) === 'cambios' ? '<div class="pip-dev">↩️ Cambios pedidos: ' + esc(z.coment) + '</div>' : '') + '<div id="pipFRes" class="pip-msg"></div></div>';
  /* cuerpo en dos columnas: datos + checklist | creativo + comentarios + resultados */
  h += '<div class="pip-fb"><div class="pip-fc">'
    + '<div class="pip-props">' + inp('prod', 'Producto') + (vid ? inp('hook', 'Hook') : '') + inp('ang', 'Ángulo') + inp('form', 'Concepto creativo') + inp('tc', 'Tráfico (F/T/C)') + inp('cta', 'CTA') + inp('tal', 'Modelo')
    + sel('formato', 'Formato', PIP_FORMATOS) + sel('canal', 'Canal', [['wa', 'WhatsApp'], ['web', 'Web']]) + sel('mix', 'Tipo', PIP_MIX)
    + '<label class="pip-f1"><span>Entrega</span><input type="date" class="pip-pv" value="' + _plA(c.entrega || '') + '" onchange="pipC(\'entrega\',this.value)"></label></div>';
  const K = (z && z.chk) || {}, chk = (k, tit) => '<div class="pip-chk"><b>' + tit + '</b>' + PIP_CHK[k].map((t, j) => '<label><input type="checkbox"' + ((K[k] || [])[j] ? ' checked' : '') + (E.id ? '' : ' disabled') + ' onchange="pipChk(\'' + k + '\',' + j + ',this.checked)"> <span>' + esc(t) + _pipIaItem(K, k, j) + '</span></label>').join('') + '</div>';
  h += '<div class="pip-sec">👀 Checklist</div>' + _pipIaResumen(K) + chk('d', 'Diseñador') + chk('e', 'Estratega');
  if (z){ const hs = _pipHist(z), t = ['concepto', 'produccion', 'cambios'].filter(k => hs.T[k]).map(k => (PIP_COLS.find(x => x[0] === k) || [])[2] + ' ' + _pipDias(hs.T[k])).join(' · ');
    const ult = ((z.fechas || {}).ed) || ((z.fechas || {}).hist || []).slice(-1).map(x => x.at)[0] || z.creado;
    h += '<div class="pip-m pip-pie">Creado ' + _plF(new Date(z.creado)) + ' · editado ' + _plF(new Date(ult)) + (t ? ' · tiempo: ' + esc(t) : '') + '</div>'; }
  h += '</div><div class="pip-fc">';
  h += '<div class="pip-vtabs">' + E.var.map((v, i) => '<button class="pip-b' + (PIP.vi === i ? ' on' : '') + '" onclick="PIP.vi=' + i + ';_pipFichaPintar()">V' + (i + 1) + (v.creativo_id ? ' ✓' : (v.arch || []).length ? ' 📎' : '') + '</button>').join('')
    + '<button class="pip-b" onclick="pipVarAgregar()">＋ Variante</button>' + (E.var.length > 1 && !(E.var[PIP.vi] || {}).creativo_id ? '<button class="pip-b" onclick="pipVarQuitar()">Quitar V' + (PIP.vi + 1) + '</button>' : '') + '</div>';
  const v = E.var[PIP.vi] || {}, i = PIP.vi;
  if (!vid){
    h += '<div class="pip-vg"><label>Título<input class="pip-pv" value="' + _plA(v.t || '') + '" oninput="pipV(\'t\',this.value)" placeholder="Ej.: El blazer que no se arruga"></label>'
      + '<div class="pip-g2"><label>Textos adicionales<textarea class="pip-ta" rows="3" oninput="pipV(\'txt\',this.value)" placeholder="Uno por línea">' + esc(v.txt || '') + '</textarea></label>'
      + '<label>Elementos visuales clave<textarea class="pip-ta" rows="3" oninput="pipV(\'vis\',this.value)" placeholder="Uno por línea">' + esc(v.vis || '') + '</textarea></label></div>'
      + '<label>Referencia o foto<input class="pip-pv" value="' + _plA(v.ref || '') + '" oninput="pipV(\'ref\',this.value)" placeholder="Enlace o nota"></label></div>';
  } else {
    h += '<table class="pip-esc"><thead><tr><th>Seg.</th><th>Toma</th><th>Texto en pantalla</th><th>Voz</th><th>Ref.</th><th></th></tr></thead><tbody>'
      + (v.esc || []).map((e, j) => '<tr>' + ['s', 'toma', 'txt', 'voz', 'ref'].map(k => '<td><textarea rows="2" oninput="pipE(' + j + ',\'' + k + '\',this.value)">' + esc(e[k] || '') + '</textarea></td>').join('')
        + '<td><button class="pip-x" title="Quitar escena" onclick="pipEscQuitar(' + j + ')">✕</button></td></tr>').join('') + '</tbody></table><button class="pip-b" onclick="pipEscAgregar()">＋ Escena</button>';
  }
  h += _pipArchivoHtml(v, i) + _pipResultadosHtml();
  const C = (z && z.coms) || [];
  h += '<div class="pip-sec">⏳ Comentarios</div>' + (C.length ? '<div class="pip-coms">' + C.map(x => '<div class="pip-com"><b>' + esc(_pipNom(x.por)) + '</b> <span class="pip-m">· ' + _plF(new Date(x.at)) + '</span> ' + esc(x.t) + '</div>').join('') + '</div>' : '')
    + (E.id ? '<div class="pip-cnew"><textarea id="pipComT" class="pip-ta" rows="1" placeholder="Comentario o pedido (@Paola, @Heily)"></textarea><button class="pip-b" onclick="pipComentar()">Enviar</button></div>' : '');
  h += '</div></div><div class="pip-fbot">' + (E.id ? '<button class="pip-b" onclick="pipArchivar()">🗑️ Archivar</button>' : '') + '<span class="pip-sp"></span>'
    + (PIP.cerrar ? '<span class="pip-m">Hay cambios sin guardar</span><button class="pip-b" onclick="PIP.cerrar=false;pipCerrar(1)">Cerrar sin guardar</button>' : '')
    + (E.id ? '<button class="pip-b ok" onclick="pipGuardar()">Guardar</button>' : '') + '</div></div>';
  b.innerHTML = h; b.style.display = 'flex';
}
function pipC(k, v, repinta){
  PIP.ed.campos[k] = v;
  if (k === 'formato' && _pipEsVid(v)) PIP.ed.var.forEach(x => { if (!x.esc || !x.esc.length) x.esc = [{ s: '0–3 s', toma: '', txt: '', voz: '' }]; });
  if (repinta) _pipFichaPintar(); else { const n = document.querySelector('#pipFicha .pip-fnom'); if (n) n.innerHTML = _pipNombreHtml(PIP.vi); }
}
function pipV(k, v){ PIP.ed.var[PIP.vi][k] = v; }
function pipE(j, k, v){ PIP.ed.var[PIP.vi].esc[j][k] = v; }
function pipEscAgregar(){ const v = PIP.ed.var[PIP.vi]; v.esc = (v.esc || []).concat([{ s: '', toma: '', txt: '', voz: '' }]); _pipFichaPintar(); }
function pipEscQuitar(j){ PIP.ed.var[PIP.vi].esc.splice(j, 1); _pipFichaPintar(); }
function pipVarAgregar(){ const a = PIP.ed.var[PIP.vi] || {}; PIP.ed.var.push({ t: a.t || '', txt: a.txt || '', vis: a.vis || '', ref: '', esc: (a.esc || []).map(e => Object.assign({}, e)) }); PIP.vi = PIP.ed.var.length - 1; _pipFichaPintar(); }
function pipVarQuitar(){ if (PIP.ed.var.length < 2) return; PIP.ed.var.splice(PIP.vi, 1); PIP.vi = Math.max(0, PIP.vi - 1); _pipFichaPintar(); }
function pipDisenar(){ pipCerrar(1); if (typeof mkIrSub === 'function') mkIrSub('disenos'); }
function pipCerrar(forzar){
  const cambio = PIP.ed && JSON.stringify([PIP.ed.campos, PIP.ed.var]) !== PIP.edHuella;
  if (cambio && !forzar){ PIP.cerrar = true; return _pipFichaPintar(); }
  const b = document.getElementById('pipFicha'); if (b) b.style.display = 'none'; PIP.ed = null;
}
function _pipGuion(){
  const V = PIP.ed.var.map(v => { const o = { t: v.t || '', txt: v.txt || '', vis: v.vis || '', ref: v.ref || '', esc: (v.esc || []).filter(e => Object.values(e).some(x => String(x || '').trim())) };
    ['creativo_id', 'cod', 'arch', 'mini', 'dur', 'tipo'].forEach(k => { if (v[k] != null) o[k] = v[k]; }); return o; });   /* el archivo final viaja con la variante */
  const a = V[0] || {}, E0 = a.esc || [];
  return { v: 2, var: V, t: a.t, x: a.txt, a: E0.length ? (E0[0].voz || E0[0].toma || E0[0].txt) : '', m: E0[1] ? (E0[1].toma || E0[1].voz) : '', c: E0.length > 1 ? (E0[E0.length - 1].voz || E0[E0.length - 1].toma) : '' };
}
async function pipGuardar(silencio){
  const E = PIP.ed, vi = PIP.vi; if (!E) return;
  if (!String(E.campos.prod || '').trim()){ _pipAviso('Falta el producto.'); if (silencio) throw new Error('Falta el producto.'); return; }
  const campos = Object.assign({}, E.campos); if (!_pipEsVideo()) campos.hook = 'NA';
  try { const nuevo = !E.id, r = await _plRpc('mk_pieza_guardar', { p_id: E.id || null, p_sesion: (E.z && E.z.sesion_id) || null, p_tipo: _pipEsVideo() ? 'video' : 'estatico', p_campos: campos, p_guion: _pipGuion(), p_foto: (E.var[0] || {}).ref || null, p_origen: (E.z && E.z.origen) || 'pipeline' });
    const id = (r.fila || {}).id || E.id;
    if (nuevo && _plYoAprueba()) await _plRpc('mk_pieza_paso', { p_id: id, p_paso: 'aprobado', p_coment: null });   /* lo crea Paola = nace aprobado */
    if (!silencio) PIP.msg = '<span class="bien">✓ Guardado.</span>'; await plCargar(); pipPintar(); pipFicha(id); PIP.vi = Math.min(vi, PIP.ed.var.length - 1); _pipFichaPintar(); return id;
  } catch (e) { _pipAviso(esc(e.message)); if (silencio) throw e; }
}
async function pipArchivar(){ const id = PIP.ed && PIP.ed.id; if (!id) return; pipCerrar(1); await plPaso(id, 'archivada'); }
async function pipComentar(){
  const t = String((document.getElementById('pipComT') || {}).value || '').trim(), id = PIP.ed && PIP.ed.id; if (!t || !id) return;
  const keep = { campos: PIP.ed.campos, var: PIP.ed.var, huella: PIP.edHuella, vi: PIP.vi };
  try { await _plRpc('mk_pieza_comentar', { p_id: id, p_texto: t }); await plCargar(); pipFicha(id); Object.assign(PIP.ed, { campos: keep.campos, var: keep.var }); PIP.edHuella = keep.huella; PIP.vi = keep.vi; _pipFichaPintar(); }
  catch (e) { _pipAviso(esc(e.message)); }
}
async function pipChk(k, j, val){
  const z = PIP.ed && PIP.ed.z; if (!z) return; const K = JSON.parse(JSON.stringify(z.chk || {}));
  K[k] = PIP_CHK[k].map((_, n) => n === j ? !!val : !!(K[k] || [])[n]);
  try { const r = await _plRpc('mk_pieza_chk', { p_id: z.id, p_chk: { d: K.d || [], e: K.e || [], ia: K.ia || {} } }); z.chk = (r.fila || {}).chk || K; } catch (e) { _pipAviso(esc(e.message)); }
}
async function pipDespuesDeSubir(fila){ MKPL.subVar = null; MKPL.subiendo = null; }   /* compatibilidad: ya no se sube desde «Subir creativo» */

/* ── archivo final y aprobación (Fase 3) ── */
function _pipArchivoHtml(v, i){
  const E = PIP.ed; if (!E.id) return '';
  if (v.creativo_id) return '<div class="pip-up"><span class="pip-ok">✓ En Biblioteca como <b>' + esc(v.cod || '') + '</b></span></div>';
  const A = v.arch || [];
  return (A.length ? '<div class="pip-arch">' + A.map(a => /^video/.test(a.mime) ? '<video src="' + _plA(a.url) + '" controls playsinline muted></video>' : '<img src="' + _plA(a.url) + '" alt="">').join('') + '</div>' : '')
    + '<div class="pip-up"><label class="pip-b ok pip-file">📎 ' + (A.length ? 'Cambiar archivo' : 'Subir archivo final') + ' V' + (i + 1)
    + '<input type="file" hidden accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"' + (E.campos.formato === 'Carrusel' ? ' multiple' : '') + ' onchange="pipArchivo(' + i + ',this.files)"></label>'
    + (!_pipEsVideo() ? '<button class="pip-b" onclick="pipDisenar()">🎨 Diseñar</button>' : '') + '<span id="pipUpRes" class="pip-m">' + (E.campos.formato === 'Carrusel' ? 'todas las imágenes, en orden' : '') + '</span></div>';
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
async function pipAprobarFinal(){
  const E = PIP.ed; if (!E) return; const c = E.campos, vid = _pipEsVideo();
  const req = { prod: 'producto', ang: 'ángulo', form: 'concepto creativo', tc: 'tráfico', cta: 'CTA', tal: 'modelo' }; if (vid) req.hook = 'hook';
  const falta = Object.keys(req).filter(k => !String(c[k] || '').trim()).map(k => req[k]);
  if (falta.length) return _pipAviso('Para armar el nombre del anuncio falta: ' + falta.join(', ') + '.');
  if (E.var.some(v => !v.creativo_id && !(v.arch || []).length)) return _pipAviso('Falta el archivo final de alguna variante.');
  try { const r0 = document.getElementById('pipFRes'); if (r0) r0.innerHTML = '<span class="esp">Mandando a Biblioteca…</span>';
    const id = await pipGuardar(true), z = (MKPL.pz || []).find(x => +x.id === +id), V = _pipVars(z), hecho = V.find(v => v.cod);
    const base = hecho ? String(hecho.cod).replace(/-V\d+$/i, '') : _mkcrSigCodigo(), varias = V.length > 1, codDe = i => varias ? base + '-V' + (i + 1) : base, v1 = (V[0] && V[0].cod) || codDe(0); let n = 0;
    for (let i = 0; i < V.length; i++){ const v = V[i]; if (v.creativo_id) continue;
      const cod = codDe(i), cc = { cod, prod: c.prod, hook: vid ? c.hook : 'NA', ang: c.ang, form: c.form, tc: c.tc, cta: c.cta, tal: c.tal, canal: c.canal || '', pieza: id, concepto: v1, version_de: i > 0 ? v1 : '' };
      const nombre = _pipPartes(cc, cod).join(' / '), A = v.arch, car = A.length > 1;
      const r = await _mklSb('/rest/v1/rpc/mk_creativo_guardar', { method: 'POST', body: JSON.stringify({ p_id: null, p_nombre: nombre, p_campos: cc, p_tipo: v.tipo || (car ? 'carrusel' : /^video/.test(A[0].mime) ? 'video' : 'estatico'),
        p_url: A[0].url, p_ruta: A[0].ruta, p_mime: car ? 'carrusel' : A[0].mime, p_bytes: A.reduce((s, x) => s + (+x.bytes || 0), 0), p_miniatura: v.mini || A[0].url, p_duracion: v.dur || null, p_archivos: car ? A : null }) });
      if (!r || !r.ok) throw new Error((r && r.error) || 'no se guardó V' + (i + 1));
      await _plRpc('mk_pieza_variante', { p_id: id, p_idx: i, p_creativo: r.fila.id, p_cod: cod }); n++; }
    PIP.msg = '<span class="bien">✓ ' + n + ' creativo' + (n === 1 ? '' : 's') + ' en Biblioteca › Por usar (' + codDe(0) + (varias ? ' a V' + V.length : '') + ').</span>';
    MKPL.pz = null; await plCargar(); try { if (typeof mkcrCargar === 'function') mkcrCargar(); } catch (_) {} pipPintar(); pipFicha(id);
  } catch (e) { _pipAviso(esc(e.message)); }
}
/* 🤖 crítico con IA: responde el checklist pregunta por pregunta (Edge Function disenos-ia, modo pipeline, ~US$0,01) */
function _pipImg64(url){
  return new Promise((ok, mal) => { const im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = () => { try { const k = Math.min(1, 1024 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL('image/jpeg', 0.82)); } catch (e) { mal(e); } };
    im.onerror = () => mal(new Error('no pude leer la imagen')); im.src = url; });
}
async function pipCritico(solo){
  const E = PIP.ed; if (!E || !E.id) return; const vi = PIP.vi, v = E.var[vi] || {}, c = E.campos;
  const urls = (v.arch || []).filter(a => !/^video/.test(a.mime)).map(a => a.url).slice(0, 3); if (!urls.length && v.mini) urls.push(v.mini);
  if (!urls.length){ if (!solo) _pipAviso('🤖 Sube el archivo final de V' + (vi + 1) + ' y la IA revisa el checklist (también lo hace sola al marcar «Completado»).'); return; }
  const res = document.getElementById('pipFRes');
  try { if (res) res.innerHTML = '<span class="esp">🤖 La IA está revisando el checklist…</span>';
    const imagenes = []; for (const u of urls){ try { imagenes.push(await _pipImg64(u)); } catch (_) {} }
    const datos = { formato: c.formato, variante: 'V' + (vi + 1), prenda: c.prod, angulo: c.ang, hook: c.hook, concepto_creativo: c.form, trafico: c.tc, cta: c.cta, canal: c.canal === 'web' ? 'Página web' : 'WhatsApp',
      titulo: v.t, textos_adicionales: v.txt, elementos_visuales: v.vis, guion: (v.esc || []).map(e => [e.s, e.toma, e.txt, e.voz].filter(Boolean).join(' · ')), es_video: _pipEsVideo() };
    const tok = _mkSbTok(); if (!tok) throw new Error('tu sesión del ERP venció: recarga la página');
    const r = await fetch(MK_SB_URL + '/functions/v1/disenos-ia', { method: 'POST', headers: { apikey: MK_SB_ANON, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ modo: 'pipeline', imagenes, datos, preguntas: PIP_CHK }, _pipAprendido())) });
    const j = await r.json().catch(() => ({})); if (!r.ok || !j.ok) throw new Error(j.error || ('la IA respondió ' + r.status));
    const z = (MKPL.pz || []).find(x => +x.id === +E.id) || {}, K = JSON.parse(JSON.stringify(z.chk || {})); K.ia = Object.assign({}, K.ia, { ['v' + vi]: Object.assign({}, j.critica, { at: new Date().toISOString(), usd: j.usd }) });
    const g = await _plRpc('mk_pieza_chk', { p_id: E.id, p_chk: { d: K.d || [], e: K.e || [], ia: K.ia } }); z.chk = (g.fila || {}).chk || K;
    if (PIP.ed && +PIP.ed.id === +E.id){ PIP.ed.z = z; _pipFichaPintar(); const r2 = document.getElementById('pipFRes'); if (r2) r2.innerHTML = '<span class="bien">🤖 Revisado · nota ' + j.critica.total + '/10 · US$' + (j.usd || 0) + '</span>'; }
  } catch (e) { _pipAviso('🤖 ' + esc(e.message)); }
}
const _pipIa = K => ((K || {}).ia || {})['v' + PIP.vi] || null;
function _pipIaItem(K, k, j){ const ia = _pipIa(K); if (!ia) return ''; const it = (ia.items || []).find(x => x.lista === k && +x.i === j); if (!it || it.r === 'na') return '';
  return ' <span class="pip-ia ' + (it.r === 'si' ? 'si' : 'no') + '">🤖 ' + (it.r === 'si' ? '✓' : '✗ ' + esc(it.nota || '')) + '</span>'; }
function _pipIaResumen(K){ const ia = _pipIa(K); if (!ia) return '';
  return '<div class="pip-iab">🤖 <b>V' + (PIP.vi + 1) + ' · ' + ia.total + '/10</b> · ' + esc(ia.veredicto || '') + (ia.mejoras && ia.mejoras.length ? '<ol>' + ia.mejoras.map(m => '<li>' + esc(m) + '</li>').join('') + '</ol>' : '') + '</div>'; }

/* ── resultados y «Hacer variante» (Fase 4). Ganador = el motor de Anuncios sugiere ESCALAR (una sola fuente). ── */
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
function _pipResultado(z){
  const R = _pipVars(z).map(v => v.cod ? _pipResVar(v.cod) : null).filter(Boolean);
  if (!R.length) return typeof _plResultado === 'function' ? _plResultado(z) : null;
  const t = { n: 0, ven: 0, gasto: 0, ing: 0, on: false, acc: '' };
  R.forEach(r => { t.n += r.n; t.ven += r.ven; t.gasto += r.gasto; t.ing += r.ing; t.on = t.on || r.on; if (_pipAccPeso(r.acc) < _pipAccPeso(t.acc)) t.acc = r.acc; });
  t.roas = t.gasto ? t.ing / t.gasto : null; t.ganador = R.some(r => r.acc === 'ESCALAR'); return t;
}
function _pipResultadosHtml(){
  const E = PIP.ed; if (!E || !E.id) return ''; const V = E.var.map((v, i) => ({ v, i })).filter(x => x.v.cod); if (!V.length) return '';
  const R = V.map(x => Object.assign(_pipResVar(x.v.cod), { i: x.i }));
  if (!R.some(r => r.n)) return '<div class="pip-sec">📈 Resultados</div><div class="pip-m">Todavía sin anuncio. Paola lo crea con «🚀 Crear anuncio».</div>';
  return '<div class="pip-sec">📈 Resultados</div><table class="pip-t pip-rt"><thead><tr><th class="iz">Variante</th><th class="de">Gasto</th><th class="de">Ventas</th><th class="de">ROAS</th><th class="de">C/venta</th><th>Motor</th></tr></thead><tbody>'
    + R.map(r => '<tr><td class="iz"><b>V' + (r.i + 1) + '</b>' + (r.acc === 'ESCALAR' ? ' 🏆' : '') + (r.on ? ' 🟢' : '') + '</td><td class="de">S/ ' + Math.round(r.gasto) + '</td><td class="de">' + r.ven + '</td><td class="de">' + (r.roas != null ? r.roas.toFixed(1) : '—') + '</td><td class="de">' + (r.ven ? 'S/ ' + Math.round(r.gasto / r.ven) : '—') + '</td><td>' + esc(r.acc || '—') + '</td></tr>').join('') + '</tbody></table>';
}
const PIP_CAMBIA = [['hook', 'El hook (los primeros 3 s o el titular)'], ['tal', 'La modelo'], ['form', 'El concepto creativo'], ['texto', 'El texto o el ángulo de la oferta'], ['formato', 'El formato (estático ↔ carrusel ↔ video)']];
function pipVariantePedir(){
  let b = document.getElementById('pipVa'); if (!b){ b = document.createElement('div'); b.id = 'pipVa'; b.className = 'mkmodal'; document.body.appendChild(b); }
  b.innerHTML = '<div class="mkmodal-in" style="max-width:460px;position:relative"><button type="button" class="mkx" onclick="document.getElementById(\'pipVa\').style.display=\'none\'" title="Cerrar">&#10005;</button>'
    + '<b style="font-size:14px">🔁 ¿Qué cambia en la variante?</b><div class="pip-m" style="margin:4px 0 8px">Una sola cosa, así se sabe qué hizo la diferencia.</div>'
    + PIP_CAMBIA.map((c, i) => '<label style="display:flex;gap:6px;margin:5px 0;font-size:13px;cursor:pointer"><input type="radio" name="pipVaR" value="' + c[0] + '"' + (i ? '' : ' checked') + '> ' + c[1] + '</label>').join('')
    + '<div style="text-align:right;margin-top:8px"><button class="pip-b ok" onclick="pipHacerVariante()">Crear variante</button></div></div>';
  b.style.display = 'flex';
}
function _pipVarianteDatos(E, cambia){
  const R = E.var.map(v => ({ v, r: v.cod ? _pipResVar(v.cod) : null }));
  const mejor = (R.filter(x => x.r).sort((a, b) => _pipAccPeso(a.r.acc) - _pipAccPeso(b.r.acc) || (b.r.roas || 0) - (a.r.roas || 0))[0] || R[0]).v;
  const nom = (PIP_CAMBIA.find(c => c[0] === cambia) || ['', cambia])[1].split(' (')[0].toLowerCase();
  const campos = Object.assign({}, E.campos, { mix: 'variante', base: E.id, base_cod: mejor.cod || '', cambia, titulo: (E.campos.titulo || E.campos.prod || 'Concepto') + ' · variante de ' + (E.id ? '#' + E.id : mejor.cod) + ' (' + nom + ')', entrega: '' });
  if (cambia === 'hook') campos.hook = ''; if (cambia === 'tal') campos.tal = ''; if (cambia === 'form') campos.form = '';
  const v = { t: mejor.t || '', txt: mejor.txt || '', vis: mejor.vis || '', ref: mejor.ref || '', esc: (mejor.esc || []).map(e => Object.assign({}, e)) };
  if (cambia === 'hook'){ v.t = ''; if (v.esc[0]) v.esc[0] = Object.assign({}, v.esc[0], { voz: '', txt: '' }); }
  return { campos, v, nom, mejor };
}
async function pipHacerVariante(){
  const E = PIP._bib ? _pipBibE(PIP._bib) : PIP.ed; PIP._bib = null; if (!E || !(E.id || E.var[0].cod)) return; const sel = document.querySelector('input[name="pipVaR"]:checked'), cambia = sel ? sel.value : 'hook';
  document.getElementById('pipVa').style.display = 'none'; const D = _pipVarianteDatos(E, cambia);
  try { const r = await _plRpc('mk_pieza_guardar', { p_id: null, p_sesion: null, p_tipo: E.z ? E.z.tipo : 'estatico', p_campos: D.campos, p_guion: { v: 2, var: [D.v], t: D.v.t }, p_foto: null, p_origen: 'variante:' + (E.id || D.mejor.cod) });
    const id = (r.fila || {}).id; if (_plYoAprueba()) await _plRpc('mk_pieza_paso', { p_id: id, p_paso: 'aprobado', p_coment: null });
    await _plRpc('mk_pieza_comentar', { p_id: id, p_texto: 'Variante de ' + (E.id ? '#' + E.id : 'Biblioteca') + (D.mejor.cod ? ' (' + D.mejor.cod + ')' : '') + ': cambia ' + D.nom + '. Lo demás se mantiene.' });
    PIP.msg = '<span class="bien">✓ Variante creada en 💡 Concepto (cambia ' + esc(D.nom) + ').</span>'; await plCargar(); pipPintar(); pipFicha(id);
  } catch (e) { _pipAviso(esc(e.message)); }
}

/* ── sugerencias automáticas (Fase 5): cansancio, fechas comerciales, prendas que venden sin anuncio ── */
function _pipDescartes(){ try { return JSON.parse(localStorage.getItem('pip_sug_no') || '[]'); } catch (_) { return []; } }
function _pipSugerencias(Z){
  const vivos = Z.filter(z => ['concepto', 'produccion', 'cambios'].indexOf(_pipCol(z)) >= 0), ya = new Set(vivos.map(z => (z.campos || {}).sug).filter(Boolean)), no = new Set(_pipDescartes());
  const hoy = _plHoy(), iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), L = [];
  try { const edic = typeof _plp === 'function' ? (_plp('cr_edic_despues') || 3) : 3;
    (typeof _plFatigaLista === 'function' ? _plFatigaLista() : []).forEach(g => L.push({ k: 'fatiga:' + g.prod, ic: '🔁', txt: 'Renovar <b>' + esc(g.prod) + '</b> · ' + g.ads.length + ' anuncio' + (g.ads.length > 1 ? 's' : '') + ' que venden se están cansando',
      c: { prod: g.prod, mix: 'variante', titulo: 'Renovar ' + g.prod, entrega: iso(new Date(hoy.getTime() + (edic + 2) * 864e5)) } })); } catch (_) {}
  try { const h = iso(hoy), lim = iso(new Date(hoy.getTime() + 21 * 864e5));
    (Array.isArray(typeof ESC_EV !== 'undefined' ? ESC_EV : null) ? ESC_EV : []).filter(e => e.desde >= h && e.desde <= lim).forEach(e => { const d = new Date(e.desde + 'T00:00:00'); d.setDate(d.getDate() - 3);
      L.push({ k: 'evento:' + e.nombre + ':' + e.desde, ic: '📅', txt: '<b>' + esc(e.nombre) + '</b> empieza el ' + _plF(new Date(e.desde + 'T00:00:00')) + ': prepara su creativo', c: { prod: '', mix: 'nuevo', titulo: e.nombre, evento: e.nombre, entrega: iso(d < hoy ? hoy : d) } }); }); } catch (_) {}
  try { (typeof _escSinPautaLista === 'function' ? _escSinPautaLista() : []).slice(0, 4).forEach(x => L.push({ k: 'sinpauta:' + x.k, ic: '🚀', txt: '<b>' + esc(x.nombre) + '</b> se vende sin anuncio: lánzalo en Meta',
      c: { prod: x.nombre, mix: 'nuevo', titulo: 'Lanzar ' + x.nombre } })); } catch (_) {}
  return L.filter(x => !ya.has(x.k) && !no.has(x.k));
}
function _pipSugHtml(Z){
  const L = _pipSugerencias(Z); PIP._sug = L; if (!L.length) return '';
  return '<details class="pip-sug"' + (PIP.sugAbierta === false ? '' : ' open') + ' ontoggle="PIP.sugAbierta=this.open"><summary>💡 Sugerencias · ' + L.length + '</summary>'
    + L.map((x, i) => '<div class="pip-sgl">' + x.ic + ' <span>' + x.txt + '</span><button class="pip-b ok" onclick="pipSugCrear(' + i + ')">➕ Concepto</button><button class="pip-b" onclick="pipSugNo(' + i + ')">Descartar</button></div>').join('') + '</details>';
}
async function pipSugCrear(i){
  const x = (PIP._sug || [])[i]; if (!x) return;
  if (!x.c.prod){ pipFicha(null); Object.assign(PIP.ed.campos, x.c, { sug: x.k }); PIP.edHuella = ''; _pipFichaPintar(); _pipAviso('Elige el producto y guarda.'); return; }
  try { const r = await _plRpc('mk_pieza_guardar', { p_id: null, p_sesion: null, p_tipo: 'estatico', p_campos: Object.assign({ formato: 'Estático', canal: 'wa' }, x.c, { sug: x.k }), p_guion: { v: 2, var: [{ t: '', txt: '', vis: '', ref: '', esc: [] }] }, p_foto: null, p_origen: 'sugerencia' });
    const id = (r.fila || {}).id; if (_plYoAprueba()) await _plRpc('mk_pieza_paso', { p_id: id, p_paso: 'aprobado', p_coment: null });
    PIP.msg = '<span class="bien">✓ Concepto creado: ' + esc(x.c.titulo) + '.</span>'; await plCargar(); pipPintar(); pipFicha(id);
  } catch (e) { PIP.msg = '<span class="mal">' + esc(e.message) + '</span>'; pipPintar(); }
}
function pipSugNo(i){ const x = (PIP._sug || [])[i]; if (!x) return; const L = _pipDescartes(); L.push(x.k); try { localStorage.setItem('pip_sug_no', JSON.stringify(L.slice(-200))); } catch (_) {} pipPintar(); }

const PIP_CSS = `
.pip{padding:10px 14px;display:flex;flex-direction:column;gap:12px;font-family:var(--ui-f,inherit)}
.pip-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.pip-tit{font-size:20px;font-weight:600}.pip-sp{flex:1}
.pip-vistas{display:flex;gap:4px}.pip-vistas .pip-b{width:92px}
.pip-b{background:var(--card);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:5px 10px;cursor:pointer;font-size:12px;font-weight:600;font-family:inherit;height:32px;white-space:nowrap}
.pip-b:hover{border-color:var(--hover)}.pip-b.on{border-color:var(--bot);background:var(--panel)}.pip-b.ok{background:var(--bot);border-color:var(--bot);color:#fff}
.pip-in{background:var(--card);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:5px 8px;font-size:12px;font-family:inherit;height:32px}input.pip-in{width:210px}
.pip-msg{font-size:13px}.pip-msg .bien,.pip-ok{color:var(--ok)}.pip-msg .mal{color:var(--bad)}.pip-x{background:none;border:none;color:var(--txt2);cursor:pointer;font-size:13px}
.pip-m{color:var(--txt2);font-size:12px}
.pip-var{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:12px 14px}
.pip-k{text-align:center}.pip-kl{font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;letter-spacing:.3px}.pip-kv{font-size:22px;font-weight:600;margin:2px 0}.pip-kn{font-size:12px;color:var(--txt2)}
.pip-kv.ok{color:var(--ok)}.pip-kv.ama{color:var(--warn)}.pip-kv.rojo{color:var(--bad)}.pip-varav{grid-column:1/-1;font-size:12px;color:var(--warn);text-align:center}
.pip-sug{background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:10px 14px;font-size:13px}.pip-sug summary{cursor:pointer;font-weight:600}.pip-sgl{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid var(--bd)}.pip-sgl span{flex:1}
.pip-tab{display:grid;grid-template-columns:repeat(4,minmax(240px,1fr));gap:12px;overflow-x:auto;padding-bottom:8px;align-items:start}
.pip-colu{background:var(--panel);border:1px solid var(--bd);border-radius:12px;padding:8px;min-height:120px;max-height:calc(100vh - 300px);overflow-y:auto}
.pip-colu.sob{border-color:var(--bot);box-shadow:0 0 0 2px var(--bot) inset}
.pip-colh{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;padding:2px 4px 8px;position:sticky;top:-8px;background:var(--panel);z-index:1}.pip-colh i{width:8px;height:8px;border-radius:50%;display:inline-block}.pip-colh span{color:var(--txt2);font-weight:500;margin-left:auto}
.pip-gr{font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;margin:6px 4px 4px}
.pip-card{background:var(--card);border:1px solid var(--bd);border-radius:10px;padding:8px 10px;margin-bottom:8px;cursor:pointer;font-size:13px}.pip-card:hover{border-color:var(--hover)}.pip-card.pausa{opacity:.6}
.pip-card.bib{border-style:dashed}.pip-mini{width:100%;max-height:120px;object-fit:cover;border-radius:6px;margin-bottom:6px;display:block}.pip-chb{cursor:pointer;background:none;font-family:inherit}
.pip-card.s-rojo{box-shadow:inset 3px 0 var(--bad)}.pip-card.s-ama{box-shadow:inset 3px 0 var(--warn)}
.pip-ct{font-weight:600;line-height:1.35}
.pip-chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.pip-chip{font-size:11px;font-weight:600;padding:1px 7px;border-radius:10px;border:1px solid var(--bd);color:var(--txt2)}
.pip-chip.s-rojo{color:var(--bad);border-color:var(--bad)}.pip-chip.s-ama{color:var(--warn);border-color:var(--warn)}.pip-chip.s-ok{color:var(--ok);border-color:var(--ok)}
.pip-dev{color:var(--warn);font-size:12px;margin-top:5px}.pip-res{font-size:12px;margin-top:5px;color:var(--txt2)}.pip-res .ok{color:var(--ok)}
.pip-nuevo{width:100%;background:none;border:1px dashed var(--bd);color:var(--txt2);border-radius:10px;padding:7px;cursor:pointer;font-family:inherit;font-size:12px}
.pip-tw{max-height:calc(100vh - 300px);overflow:auto;border:1px solid var(--bd);border-radius:12px}
.pip-t{border-collapse:collapse;width:100%;font-size:13px}.pip-t th{position:sticky;top:0;background:var(--panel);font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;cursor:pointer;white-space:nowrap}
.pip-t th,.pip-t td{padding:7px 10px;border-bottom:1px solid var(--bd);text-align:center;white-space:nowrap}.pip-t .iz{text-align:left}.pip-t .de{text-align:right}
.pip-t tbody tr{cursor:pointer}.pip-t tbody tr:hover td{background:var(--card)}.pip-t .s-rojo{color:var(--bad)}.pip-t .s-ama{color:var(--warn)}
.pip-f{width:97vw;max-width:none !important;height:94vh;max-height:94vh;display:flex;flex-direction:column;padding:0 !important;overflow:hidden;font-size:13px}
.pip-fh{padding:12px 16px 8px;border-bottom:1px solid var(--bd);background:var(--panel)}
.pip-fhr{display:flex;align-items:center;gap:12px}.pip-fnom{flex:1;font-size:16px;font-weight:600;line-height:1.4;word-break:break-word}.pip-fnom i{color:var(--txt2);font-style:normal;font-weight:400}.pip-nf{color:var(--txt2);font-weight:400;font-style:italic}
.pip-facc{display:flex;gap:6px;align-items:center;flex-shrink:0}.pip-xx{font-size:16px;padding:0 4px}
.pip-flujo{display:flex;align-items:center;gap:4px;margin-top:8px;flex-wrap:wrap}.pip-fl{color:var(--txt2)}.pip-flay{margin-left:8px}
.pip-paso{background:var(--card);border:1.5px solid var(--bd);color:var(--txt2);border-radius:16px;padding:3px 12px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit}
.pip-paso.hecho{color:var(--txt)}.pip-paso.on{background:var(--bot);border-color:var(--bot);color:#fff}
.pip-fb{flex:1;overflow:auto;display:grid;grid-template-columns:minmax(360px,1fr) minmax(420px,1.4fr);gap:20px;padding:12px 16px}
.pip-fc{min-width:0}
.pip-props{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}.pip-f1{display:flex;flex-direction:column;gap:3px}.pip-f1>span{font-size:11px;color:var(--txt2);font-weight:500;text-transform:uppercase}
.pip-pv{width:100%;background:var(--bg);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:5px 8px;font-size:13px;font-family:inherit;box-sizing:border-box}.pip-pv.malo{border-color:var(--warn)}
.pip-sec{font-size:14px;font-weight:600;margin:14px 0 6px;padding-top:10px;border-top:1px solid var(--bd)}
.pip-vtabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px}.pip-vtabs .pip-b{min-width:64px}
.pip-vg{display:flex;flex-direction:column;gap:8px}.pip-vg label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--txt2);font-weight:500;text-transform:uppercase}.pip-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pip-ta{width:100%;box-sizing:border-box;background:var(--bg);border:1.5px solid var(--bd);color:var(--txt);border-radius:8px;padding:6px 8px;font-size:13px;font-family:inherit;text-transform:none}
.pip-esc{width:100%;border-collapse:collapse;margin-bottom:6px}.pip-esc th{font-size:11px;font-weight:500;color:var(--txt2);text-transform:uppercase;text-align:left;padding:4px}
.pip-esc td{padding:3px;vertical-align:top}.pip-esc textarea{width:100%;box-sizing:border-box;background:var(--bg);border:1.5px solid var(--bd);color:var(--txt);border-radius:6px;padding:4px 6px;font-size:12px;font-family:inherit;resize:vertical}.pip-esc td:first-child{width:70px}
.pip-arch{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.pip-arch img,.pip-arch video{height:200px;max-width:100%;border-radius:8px;border:1px solid var(--bd);background:var(--bg)}
.pip-up{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:8px}.pip-file{display:inline-flex;align-items:center}
.pip-rt{border:1px solid var(--bd);border-radius:8px}
.pip-coms{display:flex;flex-direction:column;gap:4px;margin-bottom:6px}.pip-com{background:var(--card);border-radius:8px;padding:5px 9px}
.pip-cnew{display:flex;gap:6px;align-items:flex-end}
.pip-chk{display:flex;flex-direction:column;gap:4px;margin-bottom:8px}.pip-chk>b{font-size:12px}.pip-chk label{display:flex;gap:6px;align-items:flex-start;font-size:12px;line-height:1.4;cursor:pointer}
.pip-ia{font-size:12px;color:var(--txt2)}.pip-ia.no{color:var(--bad)}.pip-ia.si{color:var(--ok)}.pip-iab{background:var(--card);border-radius:8px;padding:8px 10px;margin-bottom:8px;font-size:12px}.pip-iab ol{margin:4px 0 0 18px;padding:0}
.pip-pie{margin-top:10px}
.pip-fbot{display:flex;gap:6px;align-items:center;padding:8px 16px;border-top:1px solid var(--bd);background:var(--panel)}
@media(max-width:900px){.pip-fb{grid-template-columns:1fr}.pip-tab{grid-template-columns:repeat(4,260px)}.pip-var{grid-template-columns:1fr 1fr}.pip-fhr{flex-wrap:wrap}input.pip-in{width:100%}}
`;
try { if (typeof document !== 'undefined' && document.head) document.head.insertAdjacentHTML('beforeend', '<style id="pipCss">' + PIP_CSS + '</style>'); } catch (_) {}

/* ══ Propuesta 2 (5-dic, Pablo): los creativos subidos directo a Biblioteca también se ven en ✅ Aprobado (una sola vista).
   Entran los «Por usar» y los usados de los últimos 30 días que no salieron del Pipeline. Clic = verlos; 🔁 = hacer variante. ══ */
function _pipBiblioteca(Z, V){
  const lig = new Set(); Z.forEach(z => { if (z.creativo_id) lig.add(+z.creativo_id); _pipVars(z).forEach(v => { if (v.creativo_id) lig.add(+v.creativo_id); }); });
  const lim = Date.now() - 30 * 864e5, q = _pipNorm(PIP.q).trim();
  return ((typeof MKCR !== 'undefined' && MKCR.filas) || []).filter(f => f.estado !== 'archivado' && !lig.has(+f.id) && !(f.campos || {}).pieza && (f.estado === 'nuevo' || Date.parse(f.creado) >= lim)
    && (!PIP.form || _pipBibFormato(f) === PIP.form) && (!q || _pipNorm(f.nombre).indexOf(q) >= 0)).sort((a, b) => Date.parse(b.creado) - Date.parse(a.creado));
}
const _pipBibFormato = f => ({ video: 'Video', animacion: 'Video', carrusel: 'Carrusel', estatico: 'Estático' })[f.tipo] || 'Estático';
function _pipBibSub(f){ const cod = (f.campos || {}).cod, r = cod ? _pipResVar(cod) : null; return f.estado === 'usado' || +f.usos > 0 || (r && r.n) ? 'Al aire' : 'Por usar'; }
function _pipBibTarjeta(f){
  const c = f.campos || {}, p = [c.prod, c.hook && c.hook !== 'NA' ? c.hook : '', c.ang, c.form].filter(Boolean).join(' / ') || f.nombre, r = c.cod ? _pipResVar(c.cod) : null, aire = _pipBibSub(f) === 'Al aire';
  return '<div class="pip-card bib" onclick="if(typeof mkcrVer===\'function\')mkcrVer(' + f.id + ')" title="' + _plA(f.nombre) + '">'
    + (f.miniatura ? '<img class="pip-mini" src="' + _plA(f.miniatura) + '" alt="" loading="lazy">' : '')
    + '<div class="pip-ct">' + (aire ? '🚀 ' : '') + esc(p) + '</div><div class="pip-chips"><span class="pip-chip">' + esc(c.cod || '—') + '</span><span class="pip-chip">' + esc(_pipBibFormato(f)) + '</span><span class="pip-chip">📚 Biblioteca</span>'
    + '<button class="pip-chip pip-chb" onclick="event.stopPropagation();pipBibVariante(' + f.id + ')" title="Hacer variante de este creativo">🔁 Variante</button></div>'
    + (r && r.n ? '<div class="pip-res">' + (r.acc === 'ESCALAR' ? '🏆 ' : '') + '<b class="' + (r.ven > 0 ? 'ok' : '') + '">' + r.ven + ' venta' + (r.ven === 1 ? '' : 's') + '</b>' + (r.roas != null ? ' · ROAS ' + r.roas.toFixed(1) : '') + ' · S/ ' + Math.round(r.gasto) + (r.acc ? ' · ' + esc(r.acc) : '') + '</div>' : '') + '</div>';
}
function _pipBibE(f){ const c = f.campos || {}, fmt = _pipBibFormato(f);
  return { id: null, z: { tipo: fmt === 'Video' ? 'video' : 'estatico' }, campos: { prod: c.prod || '', hook: c.hook || '', ang: c.ang || '', form: c.form || '', tc: c.tc || '', cta: c.cta || '', tal: c.tal || '', canal: c.canal || 'wa', formato: fmt }, var: [{ cod: c.cod || '', t: '', txt: '', vis: '', ref: f.url || '', esc: [] }] }; }
function pipBibVariante(id){ const f = ((typeof MKCR !== 'undefined' && MKCR.filas) || []).find(x => +x.id === +id); if (!f) return; PIP._bib = f; pipVariantePedir(); }

/* ══ Fila 7 (5-dic, Pablo): el crítico IA aprende de tus anuncios reales. Ganadores = el motor dice ESCALAR, o ROAS ≥ 3 con 5+ ventas
   (regla de ganadora de Pablo del 21-nov); no vendió = gastó S/ 60+ sin ventas (criterio propio). Hasta 8 y 4. ══ */
function _pipAprendido(){
  const F = ((typeof MK !== 'undefined' && MK && MK.filas) || []).filter(r => !r._grupo), H = typeof MKH !== 'undefined' && MKH ? MKH : {}, vistos = new Set();
  const L = F.map(r => { const h = H[String(r.ad_id)] || {}, g = +h.gasto_vida || 0, i = +h.ing_vida || 0, nom = String(r.anuncio || '').replace(/^[^|]*\|\s*/, '').trim();
    return { nombre: nom, roas: g ? Math.round(i / g * 10) / 10 : 0, ventas: +h.ventas_vida || 0, gasto: Math.round(g), acc: (r._au && r._au.a) || '' }; })
    .filter(x => x.nombre && !vistos.has(x.nombre) && vistos.add(x.nombre));
  const gan = L.filter(x => x.acc === 'ESCALAR' || (x.roas >= 3 && x.ventas >= 5)).sort((a, b) => (b.acc === 'ESCALAR') - (a.acc === 'ESCALAR') || b.roas - a.roas).slice(0, 8);
  const no = L.filter(x => x.gasto >= 60 && !x.ventas).sort((a, b) => b.gasto - a.gasto).slice(0, 4);
  return { aprendido: gan.map(x => ({ nombre: x.nombre, roas: x.roas, ventas: x.ventas })), no_vendio: no.map(x => ({ nombre: x.nombre, gasto: x.gasto })) };
}
