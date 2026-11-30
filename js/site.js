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

  // rede de seguranca: se algo der errado, nada fica escondido
  setTimeout(function(){falta.forEach(function(e){e.classList.add('on');});falta.length=0;},4000);
})();
