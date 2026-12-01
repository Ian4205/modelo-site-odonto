(function(){
  "use strict";
  var raiz = document.documentElement;
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- topo ---------- */
  var topo = document.querySelector(".topo");
  var movel = document.getElementById("movel");
  var burger = document.querySelector(".burger");

  if (burger && movel) {
    burger.addEventListener("click", function(){
      var aberto = !movel.hidden;
      movel.hidden = aberto;
      burger.setAttribute("aria-expanded", String(!aberto));
      document.body.style.overflow = aberto ? "" : "hidden";
    });
    movel.addEventListener("click", function(e){
      if (e.target.tagName === "A") {
        movel.hidden = true;
        burger.setAttribute("aria-expanded","false");
        document.body.style.overflow = "";
      }
    });
  }

  /* ---------- profundidade no mouse (capa) ---------- */
  var capa = document.querySelector(".capa");
  if (capa && !calmo && window.matchMedia("(pointer: fine)").matches) {
    capa.addEventListener("pointermove", function(e){
      if (e.pointerType !== "mouse") return;
      var r = capa.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 2 - 1;
      var y = ((e.clientY - r.top) / r.height) * 2 - 1;
      capa.style.setProperty("--mx", x.toFixed(3));
      capa.style.setProperty("--my", y.toFixed(3));
    });
  }

  /* ---------- brilho dos cartoes ---------- */
  if (!calmo) {
    document.querySelectorAll(".cart").forEach(function(c){
      var g = c.querySelector(".brilho");
      if (!g) return;
      c.addEventListener("pointermove", function(e){
        var r = c.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        g.style.setProperty("--gx", (px*100).toFixed(1) + "%");
        g.style.setProperty("--gy", (py*100).toFixed(1) + "%");
        if (e.pointerType === "mouse") {
          c.style.transform = "perspective(1100px) rotateY(" + ((px-.5)*6).toFixed(2) +
            "deg) rotateX(" + ((.5-py)*6).toFixed(2) + "deg) translateY(-3px)";
        }
      });
      c.addEventListener("pointerleave", function(){ c.style.transform = ""; });
    });
  }

  /* ---------- revelar por posicao ---------- */
  /* a capa inteira entra de uma vez, cada peca no seu atraso */
  document.querySelectorAll(".capa .ent,.capa .linha>span").forEach(function(el){ el.classList.add("vai"); });
  var alvos = [].slice.call(document.querySelectorAll(".ent:not(.vai),.rev,.rev-c,.linha>span:not(.vai)"));
  function revelar(){
    var h = window.innerHeight;
    for (var i = alvos.length - 1; i >= 0; i--) {
      var el = alvos[i];
      var t = el.getBoundingClientRect().top;
      if (t < h * 0.92) { el.classList.add("vai"); alvos.splice(i,1); }
    }
  }

  /* ---------- contadores ---------- */
  var conts = [].slice.call(document.querySelectorAll("[data-ate]"));
  function anima(el){
    var ate = parseInt(el.getAttribute("data-ate"), 10) || 0;
    if (calmo) { el.textContent = ate.toLocaleString("pt-BR"); return; }
    var dur = 1500, ini = null;
    function passo(t){
      if (ini === null) ini = t;
      var p = Math.min((t - ini) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(ate * e).toLocaleString("pt-BR");
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  function checaCont(){
    var h = window.innerHeight;
    for (var i = conts.length - 1; i >= 0; i--) {
      if (conts[i].getBoundingClientRect().top < h * 0.9) { anima(conts[i]); conts.splice(i,1); }
    }
  }

  /* ---------- paralaxe ---------- */
  var camadas = [];
  if (!calmo) {
    document.querySelectorAll("[data-vel]").forEach(function(el){
      camadas.push({ el: el, v: parseFloat(el.getAttribute("data-vel")) || 0,
                     max: parseFloat(el.getAttribute("data-max")) || 999 });
    });
  }
  function paralaxe(){
    var h = window.innerHeight;
    for (var i = 0; i < camadas.length; i++) {
      var c = camadas[i], r = c.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) continue;
      var p = ((r.top + r.height/2) - h/2) / (h/2 + r.height/2);
      if (p < -1) p = -1; if (p > 1) p = 1;
      var d = p * c.v * r.height;
      if (d > c.max) d = c.max; if (d < -c.max) d = -c.max;
      c.el.style.transform = "translate3d(0," + d.toFixed(1) + "px,0)";
    }
  }

  /* ---------- link ativo ---------- */
  var secs = [].slice.call(document.querySelectorAll("section[id]"));
  var links = [].slice.call(document.querySelectorAll(".links a[href^='#']"));
  function ativo(){
    var y = window.scrollY + 140, atual = "";
    for (var i = 0; i < secs.length; i++) {
      if (secs[i].offsetTop <= y) atual = secs[i].id;
    }
    links.forEach(function(a){
      a.classList.toggle("aqui", a.getAttribute("href") === "#" + atual);
    });
  }

  /* ---------- capitulos da clinica ---------- */
  var caps = [].slice.call(document.querySelectorAll(".cap"));
  var fotosH = [].slice.call(document.querySelectorAll(".hist-quadro img"));
  var listaH = document.querySelector(".hist-caps");
  var nH = document.getElementById("hist-n"), barraH = document.getElementById("hist-barra"),
      legH = document.getElementById("hist-leg"), atualH = 0;
  function historia(){
    if (!caps.length || !fotosH.length) return;
    var h = window.innerHeight, alvo = 0, menor = 1e9;
    caps.forEach(function(c, i){
      var r = c.getBoundingClientRect(), d = Math.abs((r.top + r.height/2) - h*0.5);
      if (d < menor) { menor = d; alvo = i; }
    });
    var r = listaH.getBoundingClientRect();
    var prog = (h*0.5 - r.top) / r.height;
    if (prog < 0) prog = 0; if (prog > 1) prog = 1;
    if (barraH) barraH.style.transform = "scaleX(" + Math.max(prog, (alvo+1)/caps.length*0.34).toFixed(3) + ")";
    if (alvo === atualH) return;
    atualH = alvo;
    caps.forEach(function(c, i){ c.classList.toggle("on", i === alvo); });
    fotosH.forEach(function(f, i){ f.classList.toggle("on", i === alvo); });
    if (nH) nH.textContent = "0" + (alvo + 1);
    if (legH) legH.textContent = fotosH[alvo].getAttribute("data-leg");
  }

  /* ---------- barra whatsapp ---------- */
  var barra = document.querySelector(".barra-zap");

  var pedindo = false;
  function quadro(){
    pedindo = false;
    if (topo) topo.classList.toggle("desceu", window.scrollY > 24);
    if (barra) barra.classList.toggle("vai", window.scrollY > 440);
    revelar(); checaCont(); paralaxe(); ativo(); historia();
  }
  function aoRolar(){
    if (!pedindo) { pedindo = true; requestAnimationFrame(quadro); }
  }
  window.addEventListener("scroll", aoRolar, { passive: true });
  window.addEventListener("resize", aoRolar, { passive: true });
  quadro();

  /* rede de seguranca: nada fica invisivel */
  setTimeout(function(){
    document.querySelectorAll(".ent,.rev,.rev-c,.linha>span").forEach(function(el){
      el.classList.add("vai");
    });
    conts.slice().forEach(anima);
  }, 4200);
})();
