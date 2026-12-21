/* ===== 🔥 SOLO EN APAMUY · ⚡ OFERTAS DE HOY · 🎁 SORTEO DE LA SEMANA (Inicio) =====
   Los negocios marcan sus combos exclusivos y ofertas del día en su panel; aquí se muestran los de la ciudad del cliente.
   El sorteo lo crea el admin (Panel → Sorteos): uno por ciudad. */

// Promos (combos y ofertas) de la ciudad: una sola consulta, guardada en el celular y renovada por detrás
function promosCiudad(k, alCambiar) { return rapido("promos_" + k, () => DB.list("promos", ["prov", "==", k]), alCambiar).catch(() => []); }
// Sorteos de la ciudad (el vigente y el último sorteado)
function sorteosCiudad(k, alCambiar) { return rapido("sorteos_" + k, () => DB.list("sorteos", ["prov", "==", k]), alCambiar).catch(() => []); }
const sorteoVigente = l => l.filter(s => s.estado === "activo").sort((a, b) => String(a.fecha).localeCompare(b.fecha))[0] || null;
const sorteoUltimo = l => l.filter(s => s.estado === "sorteado").sort((a, b) => String(b.fecha).localeCompare(a.fecha))[0] || null;
async function misBoletos(s) {
  if (!s || !YO) return [];
  try { return (await DB.list(`sorteos/${s.id}/boletos`, ["uid", "==", YO.uid])).sort((a, b) => (b.num || 0) - (a.num || 0)); } catch (e) { return []; }
}

async function pintarPromosInicio(ns, rid) {
  const c = CIUDAD.get(), k = provKey(c.dep, c.prov), ids = new Set(ns.filter(n => !rid || (n.rubro || "comida") === rid).map(n => n.id));
  const exB = $("#exBox"), ofB = $("#ofBox"); if (!exB) return;
  const pintar = l => {
    const vis = l.filter(p => ids.has(p.negocioId) && p.activo !== false && !p.agotado && !p.oculto);
    const ex = vis.filter(p => p.exclusivo), of = vis.filter(ofertaHoy).map(conOferta).sort((a, b) => dtoDe(b) - dtoDe(a));
    const tarjeta = (p, tag) => `<a class="dp pm" href="negocio?n=${encodeURIComponent(p.negocioId)}&p=${encodeURIComponent(p.productoId)}"><div class="dp-f">${fotoP(p)}${tag}<span class="dp-add" aria-hidden="true">+</span></div>
      ${precioHTML(p)}<b>${esc(p.nombre)}</b><small>${esc(p.negocio || "")}</small></a>`;
    exB.hidden = !ex.length; ofB.hidden = !of.length;
    $("#exL").innerHTML = ex.map(p => tarjeta(conOferta(p), `<span class="tag-ex">🔥 Solo en Apamuy</span>`)).join("");
    $("#ofT").textContent = `⚡ Ofertas de hoy · ${DIAS_S[diaSemanaLima()]}`;
    $("#ofL").innerHTML = of.map(p => tarjeta(p, `<span class="tag-of">-${dtoDe(p)}% hoy</span>`)).join("");
  };
  pintar(await promosCiudad(k, pintar));
  heroSorteo(k, rid);
}

// Tarjeta del sorteo de la semana en el Inicio
async function heroSorteo(k, rid) {
  const box = $("#sorteoHome"); if (!box) return; const serv = document.documentElement.classList.contains("modo-serv");
  const pintar = async l => {
    const s = sorteoVigente(l), u = !s && sorteoUltimo(l);
    if (rid || CONF.web.btnSorteo === false || (!s && !(u && Date.now() - new Date(u.sorteadoEn || u.fecha).getTime() < 4 * 864e5))) { box.hidden = true; return; }
    const mayor = (s || u).premios?.find(p => p.mayor) || (s || u).premios?.[0] || {};
    if (s) {
      box.innerHTML = `<div class="sh-t"><small>🎁 SORTEO ${esc(String(s.titulo || "de la semana").toUpperCase())}</small><b>Gana ${esc(mayor.nombre || "premios")}<br>${serv ? "con tus viajes y envíos" : "con tus pedidos"}</b><span>${serv ? "Cada servicio entregado" : "Cada pedido entregado"} = 1 boleto · ${esc(fechaSorteo(s.fecha))}</span>
        <span class="sh-c" id="shC">🎟️ Ver el sorteo</span></div>${mayor.img ? `<img class="sh-i" src="${esc(mayor.img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="sh-e">🎁</span>`}`;
      box.hidden = false;
      if (YO) { const b = await misBoletos(s); $("#shC", box).textContent = b.length ? `🎟️ Tienes ${b.length} boleto${b.length > 1 ? "s" : ""} · Ver` : serv ? "🎟️ Viaja o envía y gana tu boleto" : "🎟️ Pide y gana tu primer boleto"; }
    } else {
      box.innerHTML = `<div class="sh-t"><small>🏆 YA TENEMOS GANADORES</small><b>Mira quién ganó<br>${esc(mayor.nombre || "el sorteo")}</b><span>${esc(u.titulo || "")} · ${esc(c0prov())}</span><span class="sh-c">🏆 Ver ganadores</span></div>${mayor.img ? `<img class="sh-i" src="${esc(mayor.img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="sh-e">🏆</span>`}`;
      box.hidden = false;
    }
  };
  pintar(await sorteosCiudad(k, pintar));
}
const c0prov = () => CIUDAD.get().prov;
