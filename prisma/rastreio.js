/* Prisma Estúdio Visual — rastreio de cliques e visitas (todo o site)
   Registra: visita à página, clique em qualquer elemento [data-track],
   origem (UTM/referrer), aparelho e horário.
   Os dados ficam neste aparelho (localStorage) e o painel.html lê daqui.
   Para contar visitantes de verdade (todos os aparelhos), defina
   window.PRISMA_TRACK_ENDPOINT com a URL do coletor (ex.: GoatCounter)
   antes deste script — aí cada evento também é enviado pra lá. */
(function () {
  var KEY = "prisma_rastreio_v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(list) { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-2000))); } catch (e) {} }
  function params() {
    var q = new URLSearchParams(location.search), o = {};
    ["utm_source","utm_medium","utm_campaign","utm_content"].forEach(function(k){ if(q.get(k)) o[k]=q.get(k); });
    return o;
  }
  function registrar(tipo, nome) {
    var ev = {
      tipo: tipo, nome: nome || "",
      pagina: location.pathname.split("/").pop() || "index.html",
      titulo: document.title,
      quando: new Date().toISOString(),
      origem: document.referrer || "direto",
      utm: params(),
      aparelho: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? "celular" : "computador",
      largura: window.innerWidth
    };
    var list = load(); list.push(ev); save(list);
    if (window.PRISMA_TRACK_ENDPOINT) {
      try { navigator.sendBeacon(window.PRISMA_TRACK_ENDPOINT, JSON.stringify(ev)); } catch (e) {}
    }
    return ev;
  }
  window.PrismaRastreio = { registrar: registrar, eventos: load, chave: KEY };
  document.addEventListener("DOMContentLoaded", function () {
    registrar("visita", document.title);
    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-track], a, button");
      if (!el) return;
      var nome = el.getAttribute("data-track") ||
        (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60) ||
        el.getAttribute("aria-label") || "clique";
      registrar("clique", nome);
    }, true);
  });
})();
