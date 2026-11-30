(function(){
  var topo=document.getElementById('topo'), ultimo=-1;
  function barra(){var d=window.scrollY>8;if(d!==ultimo){topo.classList.toggle('desceu',d);ultimo=d;}}
  barra(); window.addEventListener('scroll',barra,{passive:true});

  var b=document.getElementById('burger'), m=document.getElementById('movel');
  if(b&&m){
    b.addEventListener('click',function(){
      var ab=m.hasAttribute('hidden');
      if(ab){m.removeAttribute('hidden');}else{m.setAttribute('hidden','');}
      b.setAttribute('aria-expanded',ab?'true':'false');
    });
    m.addEventListener('click',function(e){
      if(e.target.closest('a')){m.setAttribute('hidden','');b.setAttribute('aria-expanded','false');}
    });
  }

  // revelar: baseado na posicao real, nunca deixa conteudo invisivel
  var falta=[].slice.call(document.querySelectorAll('.rev'));
  falta.forEach(function(el){
    var pai=el.parentElement;
    if(!pai) return;
    var irmaos=[].slice.call(pai.children).filter(function(n){return n.classList.contains('rev');});
    if(irmaos.length>1) el.__d=Math.min(irmaos.indexOf(el)*70,350);
  });
  var agendado=false;
  function checar(){
    agendado=false;
    var lim=window.innerHeight*0.92;
    for(var i=falta.length-1;i>=0;i--){
      var el=falta[i];
      if(el.getBoundingClientRect().top<lim){
        (function(e,d){setTimeout(function(){e.classList.add('on');},d||0);})(el,el.__d);
        falta.splice(i,1);
      }
    }
    if(!falta.length){
      window.removeEventListener('scroll',pedir);
      window.removeEventListener('resize',pedir);
    }
  }
  function pedir(){if(!agendado){agendado=true;requestAnimationFrame(checar);}}
  window.addEventListener('scroll',pedir,{passive:true});
  window.addEventListener('resize',pedir);
  checar();

  // barra de whatsapp no celular: aparece depois da capa, some no rodape
  var bz=document.getElementById('barraZap'), capa=document.querySelector('.capa'), rod=document.querySelector('.rodape');
  if(bz&&capa){
    var ped=false;
    function bar(){
      ped=false;
      var passouCapa=capa.getBoundingClientRect().bottom<60;
      var noRodape=rod?rod.getBoundingClientRect().top<window.innerHeight-40:false;
      bz.classList.toggle('on',passouCapa&&!noRodape);
    }
    function pedeBar(){if(!ped){ped=true;requestAnimationFrame(bar);}}
    window.addEventListener('scroll',pedeBar,{passive:true});
    window.addEventListener('resize',pedeBar);
    bar();
  }

  // link ativo na barra do topo
  var secs=['tratamentos','como','equipe','duvidas'].map(function(id){return document.getElementById(id);}).filter(Boolean);
  var navLinks={};
  document.querySelectorAll('.links a').forEach(function(a){
    var h=a.getAttribute('href')||''; if(h.charAt(0)==='#') navLinks[h.slice(1)]=a;
  });
  var pedN=false;
  function ativo(){
    pedN=false; var atual=null;
    secs.forEach(function(s){ if(s.getBoundingClientRect().top<window.innerHeight*0.42) atual=s.id; });
    for(var k in navLinks) navLinks[k].classList.toggle('aqui',k===atual);
  }
  function pedeN(){if(!pedN){pedN=true;requestAnimationFrame(ativo);}}
  window.addEventListener('scroll',pedeN,{passive:true});
  ativo();


  // paralaxe: a imagem anda mais devagar que a rolagem
  var camadas = [];
  document.querySelectorAll('.painel .foto,.retrato .foto').forEach(function(el){
    camadas.push({el:el, caixa:el.parentElement, forca:0.14});
  });
  var tira = document.querySelector('.tira');
  var trilho = document.querySelector('.trilho');

  var pedeP=false;
  function paralaxe(){
    pedeP=false;
    var h = window.innerHeight;
    for(var i=0;i<camadas.length;i++){
      var c = camadas[i], r = c.caixa.getBoundingClientRect();
      if(r.bottom < -200 || r.top > h + 200) continue;
      // -1 quando a caixa esta entrando, +1 quando esta saindo
      var p = ((r.top + r.height/2) - h/2) / (h/2 + r.height/2);
      if(p < -1) p = -1; if(p > 1) p = 1;
      c.el.style.transform = 'translate3d(0,' + (p * c.forca * r.height).toFixed(1) + 'px,0)';
    }
    if(tira && trilho){
      var rt = trilho.getBoundingClientRect();
      if(rt.bottom > -200 && rt.top < h + 200){
        var q = ((rt.top + rt.height/2) - h/2) / (h/2 + rt.height/2);
        if(q < -1) q = -1; if(q > 1) q = 1;
        var meio = tira.scrollWidth / 2;
        var desloc = -meio/2 - q * (meio/2);
        tira.style.transform = 'translate3d(' + desloc.toFixed(1) + 'px,0,0)';
      }
    }
  }
  function pedeParalaxe(){ if(!pedeP){ pedeP=true; requestAnimationFrame(paralaxe); } }

  if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    window.addEventListener('scroll', pedeParalaxe, {passive:true});
    window.addEventListener('resize', pedeParalaxe);
    window.addEventListener('load', pedeParalaxe);
    paralaxe();
  }

  // rede de seguranca: se algo der errado, nada fica escondido
  setTimeout(function(){falta.forEach(function(e){e.classList.add('on');});falta.length=0;},4000);
})();
