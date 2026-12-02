/* ===== 🎁 PÁGINA DEL SORTEO (apamuy.app/sorteo) =====
   Sorteo de la ciudad del cliente: premio mayor, más premios, cuenta regresiva, mis boletos, en vivo, ganadores y bases.
   Participar es gratis: cada pedido, taxi, envío o mudanza ENTREGADO da 1 boleto (lo da el servidor). */
let SO_T = null, SO_TAB = null;
async function paginaSorteo() {
  const box = $("#sorteoBox"); if (!box) return;
  const c = CIUDAD.get(), k = provKey(c.dep, c.prov);
  const pintar = async l => {
    const pedido = params.get("s"), s = (pedido && l.find(x => x.id === pedido && x.estado !== "borrador")) || sorteoVigente(l), ult = sorteoUltimo(l), ver = s || ult;
    if (!ver) {
      box.innerHTML = `<div class="vacio">🎁<h2>Pronto habrá sorteos en ${esc(c.prov)}</h2><p class="muted">Cuando empiece uno, cada pedido entregado te dará un boleto. ¡Participar es gratis!</p><a class="btn btn-red" href="./">Pedir ahora</a></div>`; return;
    }
    const activo = ver.estado === "activo", PZ = (ver.premios || []).slice(), may = PZ.find(p => p.mayor) || PZ[0] || {}, otros = PZ.filter(p => p !== may);
    if (!SO_TAB) SO_TAB = activo ? "mis" : "gan";
    const nOtros = otros.reduce((t, p) => t + (+p.cant || 0), 0), ev = ver.envivo || {};
    const img = (p, cls) => p.img ? `<img class="${cls}" src="${esc(p.img)}" alt="${esc(p.nombre)}" loading="lazy" onerror="this.outerHTML='<span class=&quot;${cls} em&quot;>🎁</span>'">` : `<span class="${cls} em">🎁</span>`;
    const fechaTit = String(ver.titulo || "").toUpperCase();
    box.innerHTML = `
      <div class="so-top"><a class="so-pill dk" href="#soTabs" data-tab="gan">🏆 Ganadores</a><a class="so-pill gr js-ayuda" href="#" target="_blank" rel="noopener">💬 Ayuda</a></div>
      <p class="so-kick">${activo ? "SORTEO VIGENTE" : "SORTEO REALIZADO"}</p>
      <h1 class="so-h1">Pide y <span>gana</span></h1>
      <section class="so-card">
        <h2 class="so-ttl">SORTEO<br>${esc(fechaTit)}</h2>
        <div class="so-tk"><span class="so-badge">PARTICIPAR ES GRATIS</span><div class="so-big"><small>×</small>1</div><p class="so-por">BOLETO POR PEDIDO</p><p class="so-bar">COMIDA · TAXI · ENVÍOS · MUDANZAS</p></div>
        <div class="so-stage"><i class="ray r1"></i><i class="ray r2"></i><i class="ray r3"></i><span class="so-tag">🏆 PREMIO MAYOR${+may.cant > 1 ? ` ×${+may.cant}` : ""}</span>
          <i class="sd d1"></i><i class="sd d2"></i><i class="sd d3"></i>${img(may, "so-prize")}<span class="so-pod"></span><p class="so-nm">${esc(may.nombre || "")}</p></div>
      </section>
      ${otros.length ? `<section class="so-more"><h3><b>+${nOtros}</b> premios más</h3><p>también se sortean${otros.length > 1 ? " · desliza ↔" : ""}</p>
        <div class="so-car">${otros.map(p => `<div class="so-pz"><span class="so-x">×${+p.cant || 1}</span>${img(p, "so-pi")}<b>${esc(p.nombre)}</b></div>`).join("")}</div></section>` : ""}
      ${activo ? `<p class="so-cnt">⏳ EL SORTEO ES EN</p><div class="so-cd" id="soCd"></div><p class="so-fecha">${esc(fechaSorteo(ver.fecha))}</p>
        <p class="so-bonus">🎁 Taxi, envíos y mudanzas también suman boletos</p>` : `<p class="so-cnt">🏆 SORTEO REALIZADO</p><p class="so-fecha">${esc(fechaSorteo(ver.fecha))}</p>`}
      <div class="so-mis" id="soMis"><span class="n">–</span><div><b>Tus boletos</b><small>Cargando…</small></div></div>
      ${activo ? `<a class="so-go" href="./">Pedir ahora y sumar boletos <i>→</i></a>` : ""}
      ${ev.fb || ev.tiktok || ev.wa ? `<h3 class="so-live"><i></i> Sorteo EN VIVO</h3><p class="so-lsub">${esc(fechaSorteo(ver.fecha))}</p>
        ${ev.fb ? `<a class="so-sn fb" href="${esc(ev.fb)}" target="_blank" rel="noopener"><span class="so-stop">🏆 AQUÍ SE REALIZA EL SORTEO</span><span class="ic">📺</span><span class="tx"><small>TRANSMISIÓN OFICIAL</small><b>Facebook</b><span>${esc(ev.fbN || "")}</span></span><span class="ar">→</span></a>` : ""}
        ${ev.tiktok ? `<a class="so-sn tt" href="${esc(ev.tiktok)}" target="_blank" rel="noopener"><span class="ic">🎵</span><span class="tx"><small>TAMBIÉN EN VIVO POR</small><b>TikTok</b></span><span class="ar">→</span></a>` : ""}
        ${ev.wa ? `<a class="so-sn wa" href="${esc(ev.wa)}" target="_blank" rel="noopener"><span class="ic">💬</span><span class="tx"><small>CANAL DE DIFUSIÓN</small><b>Únete al canal de WhatsApp</b><span>Avisos de sorteos y resultados</span></span><span class="ar">→</span></a>` : ""}` : ""}
      <h3 class="so-sec"><small>CÓMO PARTICIPAR</small>Es gratis y automático</h3>
      <div class="so-step"><span>1</span><div><b>Pide en Apamuy</b><small>Comida, tiendas, taxi, envíos o mudanzas en ${esc(c.prov)}.</small></div></div>
      <div class="so-step"><span>2</span><div><b>Cuando te lo entregan, sumas 1 boleto</b><small>Te llega un aviso con tu número. Más pedidos = más chances.</small></div></div>
      <div class="so-step"><span>3</span><div><b>Mira el sorteo en vivo</b><small>Si ganas, te escribimos por WhatsApp para entregarte tu premio.</small></div></div>
      <div class="so-tabs" id="soTabs"><button type="button" data-tab="mis" class="${SO_TAB === "mis" ? "on" : ""}">🎟️ Mis boletos</button><button type="button" data-tab="gan" class="${SO_TAB === "gan" ? "on" : ""}">🏆 Ganadores</button></div>
      <div id="soTabB"></div>
      <details class="so-bases"><summary>📄 Bases del sorteo</summary><pre>${esc(ver.bases || "")}</pre></details>`;
    const ay = (CONF.web && CONF.web.whatsapp) || ""; const aE = $(".js-ayuda", box); if (ay) aE.href = wa(ay, "Hola, tengo una consulta sobre el sorteo de Apamuy"); else aE.remove();
    // ⏳ Cuenta regresiva
    clearInterval(SO_T);
    if (activo) { const cd = $("#soCd"), tick = () => { const f = Math.max(0, new Date(ver.fecha) - Date.now()), d = Math.floor(f / 864e5), h = Math.floor(f / 36e5) % 24, m = Math.floor(f / 6e4) % 60, sg = Math.floor(f / 1e3) % 60;
      cd.innerHTML = [[d, "D"], [h, "H"], [m, "M"], [sg, "S"]].map(([v, t]) => `<div>${String(v).padStart(2, "0")}<small>${t}</small></div>`).join(""); if (!f) clearInterval(SO_T); }; tick(); SO_T = setInterval(tick, 1000); }
    // 🎟️ Mis boletos + 🏆 ganadores
    const bs = activo ? await misBoletos(ver) : [], mis = $("#soMis");
    mis.innerHTML = !YO ? `<span class="n">🎟️</span><div><b>Tus boletos</b><small>Entra con tu cuenta para verlos</small></div><button type="button" class="btn btn-red btn-sm js-entrar2">Entrar</button>`
      : activo ? `<span class="n">${bs.length}</span><div><b>${bs.length === 1 ? "Tu boleto" : "Tus boletos"}</b><small>${bs.length ? "Pide más para tener más chances" : "Haz tu primer pedido y gana tu boleto"}</small></div><span class="tks">${"🎟️".repeat(Math.min(bs.length, 3))}</span>`
      : `<span class="n">🏆</span><div><b>El sorteo ya se realizó</b><small>Mira abajo a los ganadores</small></div>`;
    $(".js-entrar2", mis)?.addEventListener("click", () => asegurarCliente(() => location.reload()));
    const gan = (ver.estado === "sorteado" ? ver : ult)?.ganadores || [];
    const tab = () => { $$("#soTabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === SO_TAB)); const tb = $("#soTabB");
      if (SO_TAB === "mis") tb.innerHTML = !YO ? `<p class="muted so-vac">Entra con tu cuenta para ver tus boletos.</p>`
        : !activo ? `<p class="muted so-vac">No hay un sorteo activo ahora. Cuando empiece uno, tus boletos aparecerán aquí.</p>`
        : bs.length ? `<div class="so-sum"><span class="n">${bs.length}</span><div><b>${bs.length === 1 ? "boleto" : "boletos"} para el sorteo<br>${esc(ver.titulo || "")}</b><small>Cada pedido entregado te suma 1</small></div></div>`
          + bs.map(b => `<div class="so-tkt"><div class="l"><div><em>BOLETO</em>${esc(numBoleto(b.num))}</div></div><div class="r"><b>${esc(b.tipo === "taxi" ? "🏍️ " : b.tipo === "mudanza" ? "🚚 " : b.tipo === "envio" ? "📦 " : "")}${esc(b.detalle || "Pedido")}</b><small>${esc(b.ref)} · ${esc(fmtFecha ? fmtFecha(b.creado) : new Date(b.creado).toLocaleString("es-PE"))}</small></div></div>`).join("")
        : `<p class="muted so-vac">Aún no tienes boletos. Cuando te entreguen tu próximo pedido, aquí verás tu número. 🎟️</p>`;
      else tb.innerHTML = gan.length ? `<h3 class="so-gh">🏆 Ganadores${ver.estado === "sorteado" ? "" : " del último sorteo"}</h3>` + gan.map((g, i) => `<div class="so-win"><span class="av" style="background:${["#E63946", "#FF8A1F", "#22A85A", "#3B4CB8", "#B4329A"][i % 5]}">${esc((g.nombre || "?")[0])}</span><div><b>${esc(g.nombre)}</b><small>Boleto ${esc(numBoleto(g.num))}${g.lugar ? " · " + esc(g.lugar) : ""}</small><small class="pz">${esc(g.premio)}</small></div>${g.img ? `<img src="${esc(g.img)}" alt="">` : `<span class="p">🎁</span>`}</div>`).join("")
        : `<p class="muted so-vac">Aún no hay ganadores. El sorteo es el ${esc(fechaSorteo(ver.fecha))}</p>`; };
    tab();
    box.onclick = e => { const t = e.target.closest("[data-tab]"); if (t) { e.preventDefault(); SO_TAB = t.dataset.tab; tab(); $("#soTabs").scrollIntoView({ behavior: "smooth", block: "start" }); } };
  };
  await pintar(await sorteosCiudad(k, pintar));
}
const fmtFecha = iso => new Date(iso).toLocaleString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
