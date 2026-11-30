/* ===== 🏍️ TAXI EN MOTO LINEAL: el cliente pone su precio y elige al mototaxista (estilo inDrive) =====
   Solo en las provincias que activa el admin (Panel → Taxi en moto). Solo «Ahora» y 1 pasajero.
   Usa la colección «envios» con tipo: "taxi" (ofertas, mapa, seguimiento y rastreo son los mismos). */
async function paginaTaxi() {
  const box = $("#taxiBox"); if (!box) return;
  const ds = (PERFIL && PERFIL.direcciones) || [], bor = store.get("am_taxi", null) || {}, T = TAXI_CONF(), c0 = CIUDAD.get();
  if (!taxiEn(provKey(c0.dep, c0.prov))) {
    box.innerHTML = `<div class="vacio">${icoW("pin", "xl")}<h2>El taxi en moto aún no está disponible en ${esc(c0.prov)}</h2><p class="muted">Lo activamos ciudad por ciudad, donde está permitido. Mientras tanto puedes pedir delivery o enviar un paquete.</p><a class="btn btn-red" href="./">Volver al inicio</a></div>`;
    return;
  }
  const E = { origen: bor.origen || null, destino: bor.destino || null, precio: bor.precio || null, tocado: !!bor.tocado };
  box.innerHTML = `<form id="tF" novalidate>
    <section class="env-c"><div class="env-h"><span class="env-n">A</span><div><b>¿Dónde te recogemos?</b><small>Mueve el pin hasta donde estás</small></div></div>
      <div class="mapa env-m" id="tO"></div><button type="button" class="btn btn-light btn-sm" id="gpsT">${icoW("pin")} Usar mi ubicación</button>
      ${ds.length ? `<div class="mini-chips">${ds.map((d, i) => `<button type="button" class="chip" data-od="${i}">${icoW("pin")} ${esc(d.etiqueta || "Dirección")}</button>`).join("")}</div>` : ""}
      <div class="g2"><label>Dirección o lugar *<input id="tOTx" maxlength="120" value="${esc(E.origen?.texto || "")}" placeholder="Ej. Jr. Lima 320 o Plaza de Armas"></label><label>Referencia<input id="tORf" maxlength="120" value="${esc(E.origen?.referencia || "")}" placeholder="Ej. frente a la farmacia"></label></div></section>
    <section class="env-c"><div class="env-h"><span class="env-n b">B</span><div><b>¿A dónde vas?</b><small>Toca el mapa o mueve el pin</small></div></div>
      ${ds.length ? `<div class="mini-chips">${ds.map((d, i) => `<button type="button" class="chip" data-dd="${i}">${icoW("pin")} ${esc(d.etiqueta || "Dirección")}</button>`).join("")}</div>` : ""}
      <div class="mapa env-m" id="tD"></div>
      <div class="g2"><label>Dirección o lugar *<input id="tDTx" maxlength="120" value="${esc(E.destino?.texto || "")}" placeholder="Ej. Hospital regional"></label><label>Referencia<input id="tDRf" maxlength="120" value="${esc(E.destino?.referencia || "")}"></label></div></section>
    <section class="env-c"><div class="env-h"><span class="env-n c">${icoW("user")}</span><div><b>Para el conductor</b><small>Opcional</small></div></div>
      <label>Nota<input id="tNota" maxlength="80" value="${esc(bor.nota || "")}" placeholder="Ej. llevo una mochila · estoy con polo rojo"></label></section>
    <section class="env-c env-p"><div class="env-dist" id="tDist">Marca los dos puntos para calcular la distancia.</div>
      <div class="precio"><span>Tu oferta</span><div class="stp"><button type="button" data-st="-1" aria-label="Bajar S/ 1">−</button><label class="stp-v">S/<input id="tPr" type="number" inputmode="decimal" min="${T.minimo}" step="0.5"></label><button type="button" data-st="1" aria-label="Subir S/ 1">+</button></div>
        <small id="tSug"></small></div>
      <p class="muted sm">Tú pones el precio. Los mototaxistas cercanos aceptan o te mandan otra oferta, y tú eliges al que quieras. Pagas al llegar (efectivo o Yape).</p></section>
    <div class="tx-seg">${icoW("check")}<div><b>Viaja seguro</b><small>Todos los conductores tienen sus documentos revisados por Apamuy. Antes de subir, <b>confirma la placa</b> y usa el <b>casco</b> que te da el conductor. Puedes compartir tu viaje en vivo con tu familia.</small></div></div>
    <label class="chk-l"><input type="checkbox" id="tDecl" ${bor.decl ? "checked" : ""}><span>Viajo solo (1 pasajero) y usaré el casco que me dé el conductor.</span></label>
    <p class="err" id="tErr" role="alert"></p><button class="btn btn-red btn-lg" id="tBtn">Buscar mototaxi</button></form>`;
  const F = $("#tF"), err = $("#tErr");
  const guardarBor = () => store.set("am_taxi", { origen: E.origen, destino: E.destino, precio: E.precio, tocado: E.tocado, nota: $("#tNota").value, decl: $("#tDecl").checked });
  const calc = () => {
    const km = E.origen && E.destino ? distanciaKm(E.origen, E.destino) : null, sug = sugerirTaxi(km);
    const co = E.origen ? ciudadCercana(E.origen) : null, cd = E.destino ? ciudadCercana(E.destino) : null, inter = co && cd && (co.prov !== cd.prov || co.dep !== cd.dep);
    $("#tDist").innerHTML = km == null ? "Marca los dos puntos para calcular la distancia." : `${icoW("flag")} <b>${km.toFixed(1)} km</b> aprox. · ~${minDe(km)} min${inter ? ` · <span class="inter">Fuera de tu provincia</span>` : cd ? ` · ${esc(co?.dis || "")} → ${esc(cd.dis)}` : ""}`;
    if (!E.tocado || !E.precio) E.precio = sug; $("#tPr").value = E.precio; $("#tSug").textContent = km == null ? `Mínimo ${S(T.minimo)}` : `Sugerido ${S(sug)} · ${km.toFixed(1)} km`;
    E.km = km; E.inter = !!inter; E.co = co; E.cd = cd; guardarBor();
  };
  let MO = null, MD = null, GPS0 = null;
  // B empieza donde está A (o en el centro de la ciudad elegida), no siempre en Cusco; y sigue a A hasta que marquen su destino
  const cB = CIUDAD.get(), iniB = E.origen && E.origen.lat != null ? E.origen : centroDe(cB.dep, cB.prov);
  mapaPin($("#tO"), E.origen, q => { E.origen = { ...(E.origen || {}), ...q }; MD?.sugerir(q); calc(); }, { txt: "A", color: "#E63946", inicio: centroDe(cB.dep, cB.prov) }).then(m => { MO = m; if (GPS0) m.mover(GPS0); });
  mapaPin($("#tD"), E.destino, q => { E.destino = { ...(E.destino || {}), ...q }; calc(); }, { txt: "B", color: "#1A1430", inicio: iniB }).then(m => { MD = m; if (E.origen && E.origen.lat != null) m.sugerir(E.origen); });
  // Por defecto lo recogemos donde está (GPS)
  if (!E.origen) ubicar(q => { if (MO) MO.mover(q); else GPS0 = q; }, true);   // si el GPS llega antes que el mapa, se aplica al cargar
  $("#gpsT").onclick = () => { toast("Buscando tu ubicación…"); ubicar(q => { MO?.mover(q); toast("Ubicación encontrada"); }); };
  box.addEventListener("click", e => { const o = e.target.closest("[data-od]"), d0 = e.target.closest("[data-dd]");
    if (o) { const d = ds[+o.dataset.od]; E.origen = { ...d }; $("#tOTx").value = d.texto; $("#tORf").value = d.referencia || ""; MO?.mover(d); }
    if (d0) { const d = ds[+d0.dataset.dd]; E.destino = { ...d }; $("#tDTx").value = d.texto; $("#tDRf").value = d.referencia || ""; MD?.mover(d); } });
  F.addEventListener("click", e => { const b = e.target.closest("[data-st]"); if (!b) return; E.tocado = true; E.precio = Math.max(T.minimo, r2((+$("#tPr").value || 0) + +b.dataset.st)); $("#tPr").value = E.precio; guardarBor(); });
  $("#tPr").oninput = e => { E.tocado = true; E.precio = +e.target.value || 0; guardarBor(); };
  F.oninput = guardarBor; calc();
  F.onsubmit = e => { e.preventDefault(); err.textContent = "";
    E.origen && (E.origen = { ...E.origen, texto: $("#tOTx").value.trim(), referencia: $("#tORf").value.trim() }); E.destino && (E.destino = { ...E.destino, texto: $("#tDTx").value.trim(), referencia: $("#tDRf").value.trim() });
    const pr = r2(+$("#tPr").value), co = E.co || (E.origen && ciudadCercana(E.origen));
    if (!E.origen || E.origen.lat == null) return err.textContent = "Marca en el mapa dónde te recogemos.";
    if (!E.origen.texto) return err.textContent = "Escribe dónde te recogemos.";
    if (!E.destino || E.destino.lat == null) return err.textContent = "Marca en el mapa a dónde vas.";
    if (!E.destino.texto) return err.textContent = "Escribe a dónde vas.";
    if (!co || !taxiEn(provKey(co.dep, co.prov))) return err.textContent = `El taxi en moto no está disponible en ${co ? co.prov : "esa zona"}.`;
    if (E.inter) return err.textContent = "El taxi en moto es solo dentro de tu provincia.";
    if (E.km > T.maxKm) return err.textContent = `Por ahora el viaje puede ser de hasta ${T.maxKm} km.`;
    if (E.km != null && E.km < 0.2) return err.textContent = "El destino está muy cerca del punto de recojo.";
    if (!(pr >= T.minimo)) return err.textContent = `La oferta mínima es ${S(T.minimo)}.`;
    if (pr > 500) return err.textContent = "Revisa tu oferta: es muy alta.";
    if (!$("#tDecl").checked) return err.textContent = "Confirma que viajas solo y usarás el casco.";
    guardarBor(); asegurarCliente(() => crearViaje(pr));
  };
  async function crearViaje(pr) {
    const b = $("#tBtn"); b.disabled = true; b.textContent = "Buscando…";
    try {
      const cod = codigo("TX"), tk = tokenRastreo(), ah = new Date().toISOString(), co = E.co || ciudadCercana(E.origen) || CIUDAD.get(), cd = E.cd || ciudadCercana(E.destino) || {};
      const pt = (x, c) => ({ texto: x.texto, referencia: x.referencia || "", lat: x.lat, lng: x.lng, dis: c.dis || "", provincia: c.prov || "", departamento: c.dep || "" });
      const nota = $("#tNota").value.trim().slice(0, 80);
      const env = { codigo: cod, clienteUid: YO.uid, tipo: "taxi", origen: pt(E.origen, co), destino: pt(E.destino, cd), prov: provKey(co.dep, co.prov), interprov: false, km: r2(E.km || 0), tamano: "taxi",
        contenido: nota ? "Nota: " + nota : "1 pasajero", paga: "recibe", pasajeros: 1, anillos: [2, 5], oferta: pr, sugerido: sugerirTaxi(E.km), estado: "buscando", buscadoEn: ah, rastreo: tk, creado: ah, dia: HOY(), mes: HOY().slice(0, 7) };
      await DB.batch([{ op: "set", col: "envios", id: cod, merge: false, data: env },
        { op: "set", col: `envios/${cod}/priv`, id: "datos", merge: false, data: { clienteUid: YO.uid, cliente: { nombre: PERFIL.nombre, celular: PERFIL.celular }, receptor: { nombre: PERFIL.nombre, celular: PERFIL.celular } } },
        { op: "set", col: "rastreo", id: tk, merge: false, data: { uid: YO.uid, col: "envios", ref: cod, tipo: "envio", titulo: "Viaje en moto", estado: "buscando", origen: { lat: env.origen.lat, lng: env.origen.lng, texto: env.origen.dis }, destino: { lat: env.destino.lat, lng: env.destino.lng, texto: env.destino.texto }, repartidor: null, ubic: null, creado: ah } }]);
      store.del("am_taxi"); location.href = "envio?c=" + encodeURIComponent(cod);
    } catch (x) { console.error(x); b.disabled = false; b.textContent = "Buscar mototaxi"; err.textContent = "No se pudo pedir el taxi: " + (x.code || x.message); }
  }
}
