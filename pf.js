// 포트폴리오 그림 렌더러 — 시스템맵 · ERD · 시퀀스 · 막대 차트 · 수치 · 흐름
(function(){
  const NS='http://www.w3.org/2000/svg';
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  const lines=s=>String(s).split('\n');

  function textBlock(x,y,s,cls,lh){
    const ls=lines(s); lh=lh||16; const y0=y-(ls.length-1)*lh/2;
    return ls.map((l,i)=>`<text x="${x}" y="${y0+i*lh}" class="${cls}" text-anchor="middle" dominant-baseline="central">${esc(l)}</text>`).join('');
  }
  // 사각형 경계와 중심선의 교점
  function clip(r,px,py){
    const cx=r.x+r.w/2, cy=r.y+r.h/2, dx=px-cx, dy=py-cy;
    if(!dx&&!dy) return [cx,cy];
    const sx=dx?(r.w/2)/Math.abs(dx):Infinity, sy=dy?(r.h/2)/Math.abs(dy):Infinity, s=Math.min(sx,sy);
    return [cx+dx*s, cy+dy*s];
  }
  const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah"/></marker></defs>`;

  function edgeSvg(A,B,label,style){
    const [x1,y1]=clip(A,B.x+B.w/2,B.y+B.h/2), [x2,y2]=clip(B,A.x+A.w/2,A.y+A.h/2);
    const dash=style&&style.includes('dash')?' dash':'';
    const both=style&&style.includes('bi')?' marker-start="url(#ah)"':'';
    const head=style&&style.includes('none')?'':' marker-end="url(#ah)"';
    let s=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="edge${dash}"${head}${both}/>`;
    if(label){ const mx=(x1+x2)/2, my=(y1+y2)/2; const w=label.length*7+12;
      s+=`<rect x="${mx-w/2}" y="${my-10}" width="${w}" height="20" rx="6" class="elbl-bg"/><text x="${mx}" y="${my}" class="elbl" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`; }
    return s;
  }

  function fit(boxes,body){
    const x0=Math.min(...boxes.map(b=>b.x))-8, y0=Math.min(...boxes.map(b=>b.y))-8;
    const x1=Math.max(...boxes.map(b=>b.x+b.w))+8, y1=Math.max(...boxes.map(b=>b.y+b.h))+8;
    return `<svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" class="fig-svg" role="img" style="max-width:${Math.round((x1-x0)*1.05)}px">${defs}${body}</svg>`;
  }
  // ---- 시스템맵 ----
  function sys(sp){
    const R={}; let body='';
    (sp.groups||[]).forEach(g=>{ body+=`<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="14" class="grp ${g.t||''}"/><text x="${g.x+12}" y="${g.y+18}" class="grpl">${esc(g.l)}</text>`; });
    sp.nodes.forEach(n=>{ const h0=n.h||52, h=Math.max(h0, lines(n.l).length>1?62:44); R[n.id]={x:n.x,y:n.y-(h-h0)/2,w:n.w||140,h}; });
    (sp.edges||[]).forEach(e=>{ body+=edgeSvg(R[e[0]],R[e[1]],e[2],e[3]); });
    sp.nodes.forEach(n=>{ const r=R[n.id]; const t=n.t||'core';
      body+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="${t==='db'?4:10}" class="nd ${t}"/>`;
      body+=`<text x="${r.x+r.w/2}" y="${r.y+13}" class="ndr" text-anchor="middle" dominant-baseline="central">${esc(n.r)}</text>`;
      body+=textBlock(r.x+r.w/2,r.y+r.h/2+7,n.l,'ndt'); });
    return fit([...Object.values(R),...(sp.groups||[])],body);
  }

  // ---- ERD (개념) ----
  function erd(sp){
    const R={}; let body='';
    sp.ents.forEach(e=>{ const h=30+e.f.length*20+8; R[e.id]={x:e.x,y:e.y,w:e.w||170,h}; });
    (sp.rels||[]).forEach(r=>{ body+=edgeSvg(R[r[0]],R[r[1]],r[2],'none'+(r[3]?' '+r[3]:'')); });
    sp.ents.forEach(e=>{ const r=R[e.id];
      body+=`<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="8" class="ent ${e.t||''}"/>`;
      body+=`<path d="M${r.x} ${r.y+30} H${r.x+r.w}" class="entsep"/>`;
      body+=`<text x="${r.x+12}" y="${r.y+19}" class="enth">${esc(e.n)}</text>`;
      e.f.forEach((f,i)=>{ const key=/^(PK|FK) /.exec(f); const nm=key?f.slice(3):f;
        body+=`<text x="${r.x+12}" y="${r.y+48+i*20}" class="entf">${key?`<tspan class="k">${key[1]}</tspan> `:''}${esc(nm)}</text>`; }); });
    return fit(Object.values(R),body);
  }

  // ---- 시퀀스 ----
  function seq(sp){
    const n=sp.actors.length, gap=sp.gap||170, x0=90, W=x0*2+gap*(n-1);
    const X=sp.actors.map((_,i)=>x0+i*gap); let y=70, body='';
    const rows=[];
    sp.msgs.forEach(m=>{
      if(m.alt){ rows.push(`<text x="14" y="${y+4}" class="altl">${esc(m.alt)}</text><line x1="10" y1="${y-10}" x2="${W-10}" y2="${y-10}" class="altline"/>`); y+=22; return; }
      const a=X[m.f], b=X[m.t];
      if(m.f===m.t){ const L=m.f===n-1, dx=L?-28:28;
        rows.push(`<path d="M${a} ${y-6} h${dx} v16 h${-dx}" class="edge" marker-end="url(#ah)"/><text x="${a+dx+(L?-6:6)}" y="${y+2}" class="mlbl" text-anchor="${L?'end':'start'}" dominant-baseline="central">${esc(m.l)}</text>`); y+=40; return; }
      const dash=m.d?' dash':'';
      rows.push(`<line x1="${a}" y1="${y}" x2="${b}" y2="${y}" class="edge${dash}" marker-end="url(#ah)"/><text x="${(a+b)/2}" y="${y-8}" class="mlbl" text-anchor="middle">${esc(m.l)}</text>`);
      y+=40;
    });
    const H=y+10;
    sp.actors.forEach((a,i)=>{ body+=`<line x1="${X[i]}" y1="44" x2="${X[i]}" y2="${H-6}" class="life"/><rect x="${X[i]-66}" y="8" width="132" height="36" rx="9" class="nd ${sp.types&&sp.types[i]||'core'}"/>`+textBlock(X[i],26,a,'ndt',14); });
    return `<svg viewBox="0 0 ${W} ${H}" class="fig-svg" role="img" style="max-width:${Math.round(W*1.05)}px">${defs}${body}${rows.join('')}</svg>`;
  }

  // ---- 막대 ----
  function bars(sp){
    const max=sp.max||Math.max(...sp.rows.map(r=>r.v)), unit=sp.unit||'';
    const rows=sp.rows.map(r=>{ const pct=Math.max(1.5,r.v/max*100);
      return `<div class="br"><div class="brl">${esc(r.l)}</div><div class="brt"><div class="brf ${r.c||''}" style="width:${pct}%"></div>${(sp.marks||[]).map(m=>`<div class="brm" style="left:${m.v/max*100}%"></div>`).join('')}</div><div class="brv">${esc(r.s||(r.v.toLocaleString()+unit))}</div></div>`; }).join('');
    const lg=sp.marks?`<div class="brlg">${sp.marks.map(m=>`<span><i></i>${esc(m.l)}</span>`).join('')}</div>`:'';
    return `<div class="bars">${rows}</div>${lg}`;
  }

  // ---- 전후 비교 ----
  function delta(sp){
    return `<div class="deltas">${sp.items.map(d=>`<div class="dl"><div class="dl-l">${esc(d.l)}</div><div class="dl-v"><span class="b4">${esc(d.a)}</span><span class="arr">→</span><span class="af">${esc(d.b)}</span></div>${d.n?`<div class="dl-n">${esc(d.n)}</div>`:''}</div>`).join('')}</div>`;
  }

  // ---- 수치 ----
  function kpi(sp){
    return `<div class="kpis">${sp.items.map(k=>`<div class="kp"><div class="kv">${esc(k.v)}</div><div class="kl">${esc(k.l)}</div></div>`).join('')}</div>`;
  }

  // ---- 흐름 ----
  function flow(sp){
    return `<ol class="flow">${sp.steps.map((s,i)=>`<li class="${s.t||''}"><span class="fn">${i+1}</span><span class="ft">${esc(s.l)}</span>${s.n?`<span class="fx">${esc(s.n)}</span>`:''}</li>`).join('')}</ol>`;
  }

  // ---- 누적 막대 ----
  function stack(sp){
    const tot=sp.parts.reduce((a,p)=>a+p.v,0);
    return `<div class="stk"><div class="stk-bar">${sp.parts.map(p=>`<div class="stk-p ${p.c||''}" style="flex:${p.v}"><b>${p.v}</b></div>`).join('')}</div><div class="stk-lg">${sp.parts.map(p=>`<span><i class="${p.c||''}"></i>${esc(p.l)}</span>`).join('')}<span class="tot">합계 ${tot}</span></div></div>`;
  }

  const dl=rows=>`<dl>${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${Array.isArray(r[1])?`<ul>${r[1].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:esc(r[1])}</dd>`).join('')}</dl>`;
  function table(sp){
    return `<table class="tb"><thead><tr>${sp.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sp.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function arch(sp){
    return `<div class="arch-w" tabindex="0">${window.PF_ARCH[sp.id]()}</div><div class="an">${sp.notes.map(n=>`<div><b class="${n.c}">${esc(n.n)}</b><p><strong>${esc(n.h)}</strong> ${esc(n.t)}</p></div>`).join('')}</div>`;
  }
  const R={sys,erd,seq,bars,delta,kpi,flow,stack,table,arch};
  const figs=list=>`<div class="figs">${list.map(f=>`
            <figure class="fig ${f.wide||['sys','erd','seq','arch'].includes(f.k)?'wide':''}">
              <figcaption>${esc(f.title)}</figcaption>
              <div class="fig-b">${R[f.k](f)}</div>
              ${f.cap?`<p class="fig-c">${esc(f.cap)}</p>`:''}
            </figure>`).join('')}</div>`;
  window.PF_RENDER=function(){
    const D=window.PF;
    // 목차
    document.getElementById('toc').innerHTML = D.sections.map(s=>`<div class="toc-co"><a href="#${s.id}">${esc(s.co)}</a><span>${esc(s.yr)}</span></div><ul>${s.items.map(it=>`<li><a href="#${it.id}"><b>${esc(it.no)}</b> ${esc(it.t)}</a></li>`).join('')}</ul>`).join('');
    // 본문
    document.getElementById('body').innerHTML = D.sections.map(s=>`
      <section class="co" id="${s.id}">
        <header class="co-h"><h2>${esc(s.co)}</h2><span class="yr">${esc(s.yr)}</span><span class="role">${esc(s.role)}</span></header>
        ${s.intro?`<div class="intro"><div class="ctx-t">일하는 방식</div>${dl(s.intro)}</div>`:''}
        ${s.items.map(it=>`
        <article class="pj" id="${it.id}">
          <div class="pj-h"><span class="no">${esc(it.no)}</span><h3>${esc(it.t)}</h3><span class="per">${esc(it.per||'')}</span></div>
          ${it.key?`<p class="pj-key">${esc(it.key)}</p>`:''}
          ${it.ctx?`<div class="ctx">${it.ctx[0][0]==='프로젝트 배경'?'':'<div class="ctx-t">프로젝트 배경</div>'}${dl(it.ctx)}</div>`:''}
          ${figs(it.figs)}
          ${it.story?`<div class="story">${it.story.map(c=>`<section class="ch${c.h?'':' cont'}">${c.h?`<h4>${esc(c.h)}</h4>`:''}<p>${esc(c.p)}</p>${c.figs.length?figs(c.figs):''}</section>`).join('')}</div>`:''}
        </article>`).join('')}
      </section>`).join('');
  };
})();
