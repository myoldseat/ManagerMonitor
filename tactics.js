/* Step-by-step tactics board. Usage:
   <section class="panel tac" data-tactics="SLUG"></section>
   <script src="/tactics.js"></script><script src="/matches/tactics-SLUG.js"></script>
   The data file calls Tactics.register('SLUG', {...}). Positions are % of the pitch (x left→right, y top→bottom, Chelsea attack up). */
(function(){
  if (window.Tactics) return;
  var W=600,H=800,css=`
.tac{margin-top:20px;background:#0a1a6b;color:#f5f7ff;border:1px solid rgba(169,189,255,.22);border-radius:18px;padding:22px 20px;font-family:Archivo,system-ui,sans-serif}
@media(min-width:760px){.tac{padding:28px 30px}}
.tac .tk{font-size:13px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#ffc23d}
.tac h2.tt{font-family:'Big Shoulders Display',Impact,sans-serif;font-weight:900;font-size:clamp(34px,6vw,56px);line-height:.95;text-transform:uppercase;margin:6px 0 4px;color:#f5f7ff}
.tac h2.tt span{color:#ff4b3e}
.tac .lead{font-size:15px;color:rgba(235,241,255,.85);margin:0 0 14px}
.tac .btns{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.tac button{font:700 14px/1 Archivo,system-ui,sans-serif;color:#f5f7ff;background:#06144d;border:2px solid rgba(169,189,255,.35);border-radius:999px;padding:10px 16px;cursor:pointer}
.tac button:disabled{opacity:.4;cursor:default}
.tac button b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:rgba(169,189,255,.2);margin-right:8px;font-size:12px}
.tac button[aria-pressed="true"]{background:#ffc23d;color:#06144d;border-color:#ffc23d}
.tac button[aria-pressed="true"] b{background:#06144d;color:#ffc23d}
.tac .body{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;align-items:start}
@media(min-width:820px){.tac .body{grid-template-columns:minmax(0,520px) 1fr}}
.tac svg{width:100%;height:auto;display:block}
.tac svg text{font-family:Archivo,system-ui,sans-serif;text-anchor:middle}
.tac .pl,.tac .op{transition:transform .8s cubic-bezier(.65,0,.35,1)}
.tac .pl circle{fill:#f5f7ff;transition:fill .4s}
.tac .pl.on circle{fill:#ffc23d}
.tac .num{font-family:'Big Shoulders Display',Impact,sans-serif;font-weight:900;font-size:26px;fill:#06144d}
.tac .nm{font-weight:700;font-size:19px;fill:#fff;paint-order:stroke;stroke:#0b3b8f;stroke-width:5px}
.tac .op circle{fill:none;stroke:#ff4b3e;stroke-width:5;transition:fill .4s}
.tac .op.on circle{fill:rgba(255,75,62,.3)}
.tac .on-t{font-weight:700;font-size:17px;fill:#ffb3ad;paint-order:stroke;stroke:#0b3b8f;stroke-width:5px}
.tac .tr{opacity:0;transition:opacity .4s}
.tac .tr.show{opacity:1;transition:opacity .5s .55s}
.tac .spt{font:800 16px Archivo,system-ui,sans-serif;letter-spacing:.2em;fill:#ffc23d}
.tac .cap .n{font-family:'Big Shoulders Display',Impact,sans-serif;font-weight:900;font-size:22px;color:#ffc23d}
.tac .cap h3{font-family:'Big Shoulders Display',Impact,sans-serif;font-weight:900;font-size:clamp(36px,5vw,54px);line-height:.95;text-transform:uppercase;margin:4px 0 10px;color:#f5f7ff}
.tac .cap p{font-size:18px;line-height:1.5;color:rgba(245,247,255,.92);margin:0}
.tac .nav{display:flex;gap:10px;margin-top:18px}
.tac .note{font-size:12.5px;color:#a9bdff;margin:16px 0 0;line-height:1.5}
.tac .more{margin:10px 0 0;font-size:14px}.tac .more a{color:#ffc23d;font-weight:700}
@media(max-width:819px){.tac .btns{display:grid;grid-template-columns:1fr 1fr}.tac .btns button{padding:9px 8px;font-size:12.5px;text-align:left;white-space:nowrap}.tac .cap{order:-1}.tac .cap h3{font-size:36px;margin-bottom:6px}.tac .cap p{font-size:16px}.tac .nav{margin-top:12px}}`;
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var COL={g:'#ffc23d',r:'#ff4b3e'},uid=0;
  function P(p){return [p[0]*W/100,p[1]*H/100];}
  function at(a,s){return P(a.pos[Math.min(s,a.pos.length-1)]);}
  function pitch(){return '<rect x="0" y="0" width="600" height="800" rx="10" fill="#0b3b8f"/><g stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"><rect x="8" y="8" width="584" height="784" rx="4"/><line x1="8" y1="400" x2="592" y2="400"/><circle cx="300" cy="400" r="70"/><rect x="150" y="8" width="300" height="120"/><rect x="234" y="8" width="132" height="44"/><rect x="150" y="672" width="300" height="120"/><rect x="234" y="748" width="132" height="44"/></g>';}
  function build(root,d){
    var k=++uid,n=d.steps.length-1,svg='<defs><marker id="tg'+k+'" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ffc23d"/></marker><marker id="tr'+k+'" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ff4b3e"/></marker></defs>'+pitch();
    (d.spaces||[]).forEach(function(s){var c=P([s.x,s.y]);svg+='<g class="tr sp" data-s="'+s.s+'" data-only="1"><ellipse cx="'+c[0]+'" cy="'+c[1]+'" rx="'+s.rx+'" ry="'+s.ry+'" fill="rgba(255,194,61,.14)" stroke="#ffc23d" stroke-width="2" stroke-dasharray="4 6"/><text x="'+c[0]+'" y="'+(c[1]+6)+'" class="spt">'+(s.label||'SPACE')+'</text></g>';});
    (d.trails||[]).forEach(function(t){var a=d.actors.filter(function(x){return x.id===t.id;})[0],p0=at(a,t.s-1),p1=at(a,t.s),c=P(t.c),dx=p1[0]-c[0],dy=p1[1]-c[1],L=Math.hypot(dx,dy)||1,e=[p1[0]-dx/L*32,p1[1]-dy/L*32],col=COL[t.col||'g'];
      svg+='<g class="tr" data-s="'+t.s+'"><circle cx="'+p0[0]+'" cy="'+p0[1]+'" r="22" fill="none" stroke="'+col+'" stroke-width="3" stroke-dasharray="6 6"/><path d="M'+p0[0]+','+p0[1]+' Q'+c[0]+','+c[1]+' '+e[0].toFixed(1)+','+e[1].toFixed(1)+'" fill="none" stroke="'+col+'" stroke-width="6" stroke-dasharray="14 9" marker-end="url(#'+(t.col==='r'?'tr':'tg')+k+')"/></g>';});
    d.actors.forEach(function(a){var p=at(a,0),lab;
      if(a.team==='c'){lab=a.lab==='l'?'<text x="-32" y="7" class="nm" style="text-anchor:end">'+a.name+'</text>':'<text y="46" class="nm">'+a.name+'</text>';
        svg+='<g class="pl" data-id="'+a.id+'" style="transform:translate('+p[0]+'px,'+p[1]+'px)"><circle r="24"/><text y="9" class="num">'+a.num+'</text>'+lab+'</g>';}
      else{lab=a.lab==='l'?'<text x="-28" y="6" class="on-t" style="text-anchor:end">'+a.name+'</text>':a.lab==='r'?'<text x="28" y="6" class="on-t" style="text-anchor:start">'+a.name+'</text>':'<text y="-30" class="on-t">'+a.name+'</text>';
        svg+='<g class="op" data-id="'+a.id+'" style="transform:translate('+p[0]+'px,'+p[1]+'px)"><circle r="19"/>'+lab+'</g>';}});
    root.innerHTML=(d.kick?'<div class="tk">'+d.kick+'</div>':'')+'<h2 class="tt">'+d.title+'</h2>'+(d.lead?'<p class="lead">'+d.lead+'</p>':'')+
      '<div class="btns" role="group" aria-label="Steps">'+d.steps.map(function(s,i){return '<button data-s="'+i+'"><b>'+i+'</b>'+s.b+'</button>';}).join('')+'</div>'+
      '<div class="body"><svg viewBox="-20 -10 640 820" role="img" aria-label="'+(d.aria||'Tactics, step by step')+'">'+svg+'</svg>'+
      '<div class="cap" aria-live="polite"><div class="n"></div><h3></h3><p></p><div class="nav"><button class="prev">← Back</button><button class="next">Next →</button></div></div></div>'+
      (d.note?'<p class="note">'+d.note+'</p>':'')+(d.more?'<p class="more"><a href="'+d.more.href+'">'+d.more.text+'</a></p>':'');
    var cur=0,q=function(s){return root.querySelector(s);};
    function go(s){cur=Math.max(0,Math.min(n,s));
      d.actors.forEach(function(a){var p=at(a,cur),g=root.querySelector('[data-id="'+a.id+'"]');g.style.transform='translate('+p[0]+'px,'+p[1]+'px)';g.classList.toggle('on',a.hl!=null&&cur>=a.hl);});
      root.querySelectorAll('.tr').forEach(function(t){var s=+t.dataset.s;t.classList.toggle('show',t.dataset.only?cur===s:cur>=s);});
      root.querySelectorAll('.btns button').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.s===cur);});
      q('.cap .n').textContent=cur===0?'Start':'Step '+cur+' of '+n;q('.cap h3').textContent=d.steps[cur].h;q('.cap p').textContent=d.steps[cur].p;
      q('.prev').disabled=cur===0;q('.next').textContent=cur===n?'Start again ↺':'Next →';}
    root.querySelectorAll('.btns button').forEach(function(b){b.onclick=function(){go(+b.dataset.s);};});
    q('.prev').onclick=function(){go(cur-1);};q('.next').onclick=function(){go(cur===n?0:cur+1);};
    go(0);
  }
  var DATA={};
  window.Tactics={register:function(slug,d){DATA[slug]=d;document.querySelectorAll('[data-tactics="'+slug+'"]').forEach(function(el){if(!el.dataset.built){el.dataset.built=1;build(el,d);}});}};
})();
