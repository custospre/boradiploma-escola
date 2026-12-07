/* BoraDiploma Escola — Relatórios da escola (usado pelo app, em 🏫 Minha escola, e pelo Painel da escola)
   Recebe os dados de escola_relatorio (SQL em _montagem/relatorios-escola.sql) e agrupa por colégio, curso, turma,
   disciplina, idade, notas, engajamento, famílias e aniversariantes. Cada tabela baixa em planilha (CSV para o Excel). */
(function(){
  var ABAS=[['geral','📋 Visão geral'],['turma','🏷️ Por turma'],['curso','🎓 Por curso'],['disc','📚 Por disciplina'],['idade','🎂 Por idade'],
    ['notas','📊 Por notas'],['freq','✅ Frequência'],['atencao','⚠️ Alunos em atenção'],['engaj','📱 Uso do app'],['familia','👨‍👩‍👧 Famílias'],['aniv','🎉 Aniversariantes']];
  // 05/12/2026: regra do dono: abas em ordem alfabética (ignora o emoji)
  ABAS.sort(function(a,b){ function k(x){ return x[1].replace(/[^0-9A-Za-zÀ-ÿ ]+/g,'').trim(); } return k(a).localeCompare(k(b),'pt',{sensitivity:'base'}); });
  var MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  function E(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function css(){
    if(document.getElementById('rl-css')) return;
    var st=document.createElement('style'); st.id='rl-css';
    st.textContent='.rl-f{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px}.rl-f select{flex:1 1 180px;min-width:0;padding:8px 10px;border:1px solid var(--line,#ddd);border-radius:10px;background:var(--bg,#fff);color:inherit;font:inherit;font-size:.92rem}'
      +'.rl-abas{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.rl-abas button{border:1px solid var(--line,#ddd);background:none;color:inherit;border-radius:999px;padding:6px 11px;font:inherit;font-size:.85rem;cursor:pointer}'
      +'.rl-abas button.on{background:var(--accent,#1f4e8c);border-color:var(--accent,#1f4e8c);color:#fff}'
      +'.rl-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin:0 0 12px}.rl-k div{border:1px solid var(--line,#ddd);border-radius:12px;padding:10px;text-align:center;font-size:.8rem;opacity:.95}'
      +'.rl-k b{display:block;font-size:1.45rem;color:var(--accent,#1f4e8c);line-height:1.2}'
      +'.rl-tw{overflow-x:auto;border:1px solid var(--line,#ddd);border-radius:12px;margin:0 0 8px}.rl-t{border-collapse:collapse;width:100%;font-size:.86rem}'
      +'.rl-t th,.rl-t td{padding:7px 9px;border-bottom:1px solid var(--line,#ddd);text-align:left;vertical-align:top;white-space:nowrap}.rl-t td.w{white-space:normal;min-width:160px}'
      +'.rl-t th{background:var(--accent-soft,var(--soft,#e3ebf6));font-weight:700;position:sticky;top:0}.rl-t td.n,.rl-t th.n{text-align:right}'
      +'.rl-b{display:inline-block;width:70px;height:8px;border-radius:5px;background:var(--line,#ddd);overflow:hidden;vertical-align:middle;margin-right:6px}.rl-b i{display:block;height:100%}'
      +'.rl-red{color:#c0392b;font-weight:700}.rl-dim{opacity:.7;font-size:.82rem}.rl-h{font-weight:700;margin:14px 0 6px}.rl-x{margin:6px 0 4px}'
      +'.rl-x button{border:1px solid var(--line,#ddd);background:none;color:inherit;border-radius:10px;padding:7px 11px;font:inherit;font-size:.85rem;cursor:pointer}'
      +'.rl-modo{display:inline-flex;border:1px solid var(--line,#ddd);border-radius:999px;overflow:hidden;margin:0 0 10px}.rl-modo button{border:0;background:none;color:inherit;padding:7px 14px;font:inherit;font-size:.88rem;cursor:pointer}.rl-modo button.on{background:var(--accent,#1f4e8c);color:#fff}'
      +'.rl-gc{border:1px solid var(--line,#ddd);border-radius:12px;padding:8px 10px;margin:0 0 12px}.rl-g{width:100%;height:auto;display:block}.rl-leg{display:flex;flex-wrap:wrap;gap:10px;font-size:.8rem;margin-top:4px}.rl-leg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:middle}';
    document.head.appendChild(st);
  }
  function idade(n){ if(!n) return null; var p=String(n).split('-'), h=new Date(), i=h.getFullYear()-(+p[0]); if(h.getMonth()+1<+p[1]||(h.getMonth()+1===+p[1]&&h.getDate()<+p[2])) i--; return i; }
  function media(l){ l=l.filter(function(v){ return v!=null&&!isNaN(v); }); return l.length?l.reduce(function(a,b){ return a+b; },0)/l.length:null; }
  function f1(v){ return v==null?'–':(Math.round(v*10)/10).toFixed(1).replace('.',','); }
  function pc(a,b){ return b?Math.round(100*a/b):null; }
  function cor(v10){ return v10==null?'#999':(v10>=7?'#2e8b57':(v10>=6?'#d39b22':'#c0392b')); }
  function barra10(v){ return v==null?'–':'<span class="rl-b"><i style="width:'+Math.max(0,Math.min(100,v*10))+'%;background:'+cor(v)+'"></i></span>'+f1(v); }
  function barraP(p){ return p==null?'–':'<span class="rl-b"><i style="width:'+p+'%;background:'+cor(p/10)+'"></i></span>'+p+'%'; }
  function dias(iso){ return iso?Math.floor((Date.now()-new Date(iso).getTime())/86400000):null; }
  function dm(n){ var p=String(n||'').split('-'); return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:''; }

  // prepara: liga alunos a turmas, notas (0 a 10) e simulados
  function prepara(D){
    var T={}; (D.turmas||[]).forEach(function(t){ T[t.id]=t; });
    var A=(D.alunos||[]).filter(function(a){ return !a.bloqueado; });
    var porA={}; A.forEach(function(a){ var t=T[a.turma_id]||{}; a.turma=t.nome||'Sem turma'; a.curso=t.curso||'Sem curso'; a.turno=t.turno||''; a.idade=idade(a.nascimento); a.notas=[]; porA[a.id]=a; });
    var N=[]; (D.notas||[]).forEach(function(n){ var a=porA[n.aluno_id]; if(!a) return; var v=+n.nota/(+n.nota_max||10)*10; var x={aluno:a,materia:n.materia,avaliacao:n.avaliacao,v:v}; a.notas.push(x); N.push(x); });
    var S=[]; (D.sim_materias||[]).forEach(function(s){ var a=porA[s.aluno_id]; if(a&&s.total) S.push({aluno:a,materia:s.materia,p:100*s.acertos/s.total}); });
    var F=[]; (D.presencas||[]).forEach(function(p){ var a=porA[p.aluno_id]; if(a&&+p.aulas) F.push({aluno:a,materia:p.materia,aulas:+p.aulas,faltas:+p.faltas||0,atrasos:+p.atrasos||0}); });
    return {T:T,A:A,N:N,S:S,F:F,pend:+D.chamadas_pendentes||0};
  }
  function filtra(P,esc,disc){
    function ok(a){ if(!esc||esc==='*') return true; var k=esc.split(':'); return k[0]==='c'?a.curso===k[1]:a.turma_id===k[1]; }
    var A=P.A.filter(ok);
    var N=P.N.filter(function(n){ return ok(n.aluno)&&(!disc||n.materia.toLowerCase()===disc.toLowerCase()); });
    var S=P.S.filter(function(s){ return ok(s.aluno)&&(!disc||s.materia.toLowerCase()===disc.toLowerCase()); });
    A.forEach(function(a){ a.med=media(N.filter(function(n){ return n.aluno===a; }).map(function(n){ return n.v; })); });
    var Fq=(P.F||[]).filter(function(f){ return ok(f.aluno)&&(!disc||f.materia.toLowerCase()===disc.toLowerCase()); });
    A.forEach(function(a){ var l=Fq.filter(function(f){ return f.aluno===a; }), au=l.reduce(function(s,f){ return s+f.aulas; },0), fa=l.reduce(function(s,f){ return s+f.faltas; },0);
      a.aulas=au; a.faltas=fa; a.atrasos=l.reduce(function(s,f){ return s+f.atrasos; },0); a.freq=au?Math.round(100*(au-fa)/au):null; });
    return {A:A,N:N,S:S,Fq:Fq};
  }
  // tabela + CSV
  function tabela(id,cab,linhas,csv){ // cab: [[título,'n'?]], linhas: [[html...]], csv: [[texto...]]
    if(!linhas.length) return '<div class="rl-dim" style="padding:6px 2px">Nada para mostrar com estes filtros.</div>';
    return '<div class="rl-tw"><table class="rl-t"><thead><tr>'+cab.map(function(c){ return '<th'+(c[1]?' class="n"':'')+'>'+c[0]+'</th>'; }).join('')+'</tr></thead><tbody>'
      +linhas.map(function(l){ return '<tr>'+l.map(function(v,i){ return '<td class="'+(cab[i][1]||'')+'">'+v+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>'
      +'<div class="rl-x"><button type="button" data-rlcsv="'+id+'">'+(window.bdTabelaPdf?'📄 Ver em PDF':'⬇ Baixar planilha')+'</button></div>'+(CSV[id]=[cab.map(function(c){ return c[0].replace(/<[^>]+>/g,''); })].concat(csv),'');
  }
  var CSV={};
  function baixa(id,nome){
    var L=CSV[id]; if(!L) return;
    if(window.bdTabelaPdf){ window.bdTabelaPdf(String(nome).replace(/[-_]+/g,' '),L); return; }
    function c(v){ v=String(v==null?'':v); return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; }
    var b=new Blob(['﻿'+L.map(function(l){ return l.map(c).join(';'); }).join('\r\n')],{type:'text/csv;charset=utf-8'});
    var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=nome+'.csv'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },1000);
  }
  function grupo(A,N,S,chave){ // agrupa alunos por chave(a)
    var g={}; A.forEach(function(a){ var k=chave(a); (g[k]=g[k]||{k:k,A:[]}).A.push(a); });
    return Object.keys(g).sort(function(x,y){ return x.localeCompare(y,'pt',{numeric:true}); }).map(function(k){ var o=g[k], set=new Set(o.A);
      o.N=N.filter(function(n){ return set.has(n.aluno); }); o.S=S.filter(function(s){ return set.has(s.aluno); }); return o; });
  }
  function linhaGrupo(o){
    var A=o.A, ent=A.filter(function(a){ return a.entrou; }).length, at7=A.filter(function(a){ var d=dias(a.ultimo_acesso); return d!=null&&d<=7; }).length;
    var mn=media(o.N.map(function(n){ return n.v; })), ms=media(o.S.map(function(s){ return s.p; })), ms2=ms==null?null:Math.round(ms);
    var abaixo=A.filter(function(a){ return a.med!=null&&a.med<6; }).length;
    var av=A.reduce(function(s,a){ return s+(+a.avisos||0); },0), al=A.reduce(function(s,a){ return s+(+a.avisos_lidos||0); },0), sem=A.filter(function(a){ return a.sim_semana; }).length;
    return {h:[E(o.k),A.length,ent+' ('+(pc(ent,A.length)||0)+'%)',at7,barra10(mn),abaixo?'<span class="rl-red">'+abaixo+'</span>':'0',barraP(ms2),(pc(sem,A.length)||0)+'%',av?pc(al,av)+'%':'–'],
      c:[o.k,A.length,ent,at7,mn==null?'':f1(mn),abaixo,ms2==null?'':ms2,pc(sem,A.length)||0,av?pc(al,av):'']};
  }
  var CABG=[['Grupo'],['Alunos','n'],['Já entraram','n'],['Usaram em 7 dias','n'],['Média das notas'],['Abaixo de 6','n'],['Simulados (acertos)'],['Fizeram o da semana','n'],['Leram os avisos','n']];

  function abas(id,P,F,ctx){
    var A=F.A, N=F.N, S=F.S, h='';
    if(id==='geral'){
      var ent=A.filter(function(a){ return a.entrou; }).length, at7=A.filter(function(a){ var d=dias(a.ultimo_acesso); return d!=null&&d<=7; }).length;
      var mn=media(N.map(function(n){ return n.v; })), ms=media(S.map(function(s){ return s.p; })), sem=A.filter(function(a){ return a.sim_semana; }).length;
      var av=A.reduce(function(s,a){ return s+(+a.avisos||0); },0), al=A.reduce(function(s,a){ return s+(+a.avisos_lidos||0); },0);
      var fam=A.filter(function(a){ return +a.resp_entraram>0; }).length, abaixo=A.filter(function(a){ return a.med!=null&&a.med<6; }).length;
      h='<div class="rl-k"><div><b>'+A.length+'</b>alunos</div><div><b>'+(pc(ent,A.length)||0)+'%</b>já entraram no app</div><div><b>'+at7+'</b>usaram nos últimos 7 dias</div>'
        +'<div><b>'+f1(mn)+'</b>média das notas (0 a 10)</div><div><b style="color:#c0392b">'+abaixo+'</b>com média abaixo de 6</div><div><b>'+(ms==null?'–':Math.round(ms)+'%')+'</b>acertos nos simulados</div>'
        +'<div><b>'+(pc(sem,A.length)||0)+'%</b>fizeram o simulado da semana</div><div><b>'+(av?pc(al,av)+'%':'–')+'</b>dos avisos foram lidos</div><div><b>'+(pc(fam,A.length)||0)+'%</b>com família no app</div></div>';
      var g=grupo(A,N,S,function(a){ return a.turma; }).map(linhaGrupo);
      h+='<div class="rl-h">Resumo por turma</div>'+tabela('geral',[['Turma']].concat(CABG.slice(1)),g.map(function(x){ return x.h; }),g.map(function(x){ return x.c; }));
    }
    else if(id==='turma'||id==='curso'){
      var g2=grupo(A,N,S,function(a){ return id==='turma'?a.turma:a.curso; }).map(linhaGrupo);
      h=tabela(id,[[id==='turma'?'Turma':'Curso']].concat(CABG.slice(1)),g2.map(function(x){ return x.h; }),g2.map(function(x){ return x.c; }));
      if(id==='curso'&&P.A.every(function(a){ return a.curso==='Sem curso'; })) h='<p class="rl-dim">Dica: informe o <b>curso</b> (série/etapa) de cada turma em ✏️ Editar turma para juntar as turmas do mesmo curso.</p>'+h;
    }
    else if(id==='disc'){
      var ms3={}; N.forEach(function(n){ (ms3[n.materia]=ms3[n.materia]||{n:[],s:[]}).n.push(n); }); S.forEach(function(s){ (ms3[s.materia]=ms3[s.materia]||{n:[],s:[]}).s.push(s); });
      var ks=Object.keys(ms3).sort(function(x,y){ return (media(ms3[x].n.map(function(n){ return n.v; }))||99)-(media(ms3[y].n.map(function(n){ return n.v; }))||99); });
      var L=ks.map(function(k){ var o=ms3[k], mn=media(o.n.map(function(n){ return n.v; })), ms=media(o.s.map(function(s){ return s.p; }));
        var al={}; o.n.forEach(function(n){ (al[n.aluno.id]=al[n.aluno.id]||[]).push(n.v); }); var ab=Object.keys(al).filter(function(i){ return media(al[i])<6; }).length;
        return {h:[E(k),o.n.length,barra10(mn),ab?'<span class="rl-red">'+ab+'</span>':'0',o.s.length,barraP(ms==null?null:Math.round(ms))],c:[k,o.n.length,mn==null?'':f1(mn),ab,o.s.length,ms==null?'':Math.round(ms)]}; });
      h='<p class="rl-dim">Das mais difíceis para as mais fáceis (pela média das notas oficiais).</p>'+tabela('disc',[['Disciplina'],['Notas lançadas','n'],['Média'],['Alunos abaixo de 6','n'],['Simulados','n'],['Acertos nos simulados']],L.map(function(x){ return x.h; }),L.map(function(x){ return x.c; }));
    }
    else if(id==='idade'){
      var g3=grupo(A,N,S,function(a){ return a.idade==null?'zz':(a.idade<=14?'00':(a.idade>=19?'19':String(a.idade))); });
      var nome=function(k){ return k==='zz'?'Sem data de nascimento':(k==='00'?'Até 14 anos':(k==='19'?'19 anos ou mais':k+' anos')); };
      var L3=g3.map(function(o){ var x=linhaGrupo(o); x.h[0]=nome(o.k); x.c[0]=nome(o.k); return x; });
      var sem=A.filter(function(a){ return a.idade==null; }).length;
      h=(sem?'<p class="rl-dim">'+sem+' aluno(s) sem data de nascimento. Dá para informar no cadastro do aluno ou na planilha de importação (coluna “Nascimento”).</p>':'')
        +tabela('idade',[['Idade']].concat(CABG.slice(1)),L3.map(function(x){ return x.h; }),L3.map(function(x){ return x.c; }));
      // fora da idade esperada para o curso (distorção idade-série): só quando o curso tem número de série
      var dist=A.filter(function(a){ var m=/(\d)\s*º?\s*(ano|s[ée]rie)/i.exec(a.curso||''); if(!m||a.idade==null) return false; var s=+m[1], ef=/fundamental|ef\b/i.test(a.curso); var esp=ef?s+5:s+14; return a.idade>=esp+2; });
      if(dist.length) h+='<div class="rl-h">⚠️ Alunos 2 anos ou mais acima da idade esperada para a série</div>'+tabela('dist',[['Aluno'],['Turma'],['Curso'],['Idade','n']],dist.map(function(a){ return [E(a.nome),E(a.turma),E(a.curso),a.idade]; }),dist.map(function(a){ return [a.nome,a.turma,a.curso,a.idade]; }));
    }
    else if(id==='notas'){
      var F2=[['Abaixo de 5 (crítico)',0,5],['De 5 a 5,9',5,6],['De 6 a 6,9',6,7],['De 7 a 8,4',7,8.5],['De 8,5 a 10',8.5,10.01]];
      var com=A.filter(function(a){ return a.med!=null; });
      var L4=F2.map(function(f){ var q=com.filter(function(a){ return a.med>=f[1]&&a.med<f[2]; }).length; return {h:[f[0],q,barraP(pc(q,com.length))],c:[f[0],q,pc(q,com.length)]}; });
      L4.push({h:['Sem nota lançada',A.length-com.length,''],c:['Sem nota lançada',A.length-com.length,'']});
      h=tabela('notas',[['Faixa da média'],['Alunos','n'],['% dos alunos com nota']],L4.map(function(x){ return x.h; }),L4.map(function(x){ return x.c; }));
      var rk=com.slice().sort(function(x,y){ return y.med-x.med; });
      var lin=function(a,i){ return [i+1,E(a.nome),E(a.turma),barra10(a.med)]; }, lc=function(a,i){ return [i+1,a.nome,a.turma,f1(a.med)]; };
      h+='<div class="rl-h">🏆 Maiores médias</div>'+tabela('top',[['#','n'],['Aluno'],['Turma'],['Média']],rk.slice(0,10).map(lin),rk.slice(0,10).map(lc));
      var bt=rk.slice().reverse().slice(0,10);
      h+='<div class="rl-h">🆘 Menores médias</div>'+tabela('bot',[['#','n'],['Aluno'],['Turma'],['Média']],bt.map(lin),bt.map(lc));
      h+='<details class="rl-det"><summary class="rl-h" style="cursor:pointer">📋 Classificação completa: do 1º ao '+rk.length+'º</summary>'+tabela('rank',[['#','n'],['Aluno'],['Turma'],['Média']],rk.map(lin),rk.map(lc))+'</details>';
      var todos=A.slice().sort(function(x,y){ return x.turma.localeCompare(y.turma,'pt',{numeric:true})||x.nome.localeCompare(y.nome); });
      var mats=[]; N.forEach(function(n){ if(mats.indexOf(n.materia)<0) mats.push(n.materia); }); mats.sort();
      if(mats.length){ var mm=function(a,m){ return media(N.filter(function(n){ return n.aluno===a&&n.materia===m; }).map(function(n){ return n.v; })); };
        h+='<div class="rl-h">📒 Boletim (média por disciplina)</div>'+tabela('bol',[['Aluno'],['Turma']].concat(mats.map(function(m){ return [E(m),'n']; })).concat([['Média','n']]),
          todos.map(function(a){ return [E(a.nome),E(a.turma)].concat(mats.map(function(m){ var v=mm(a,m); return v==null?'–':(v<6?'<span class="rl-red">'+f1(v)+'</span>':f1(v)); })).concat([f1(a.med)]); }),
          todos.map(function(a){ return [a.nome,a.turma].concat(mats.map(function(m){ var v=mm(a,m); return v==null?'':f1(v); })).concat([a.med==null?'':f1(a.med)]); })); }
    }
    else if(id==='freq'){
      var com=A.filter(function(a){ return a.freq!=null; }), tau=com.reduce(function(s,a){ return s+a.aulas; },0), tfa=com.reduce(function(s,a){ return s+a.faltas; },0), baixa=com.filter(function(a){ return a.freq<75; });
      h=(P.pend?'<p class="rl-dim">⏳ '+P.pend+' chamada'+(P.pend===1?'':'s')+' ainda sem liberar pelos professores (não entram nestes números).</p>':'')
        +'<div class="rl-k"><div><b>'+(tau?Math.round(100*(tau-tfa)/tau)+'%':'–')+'</b>presença média</div><div><b>'+tfa+'</b>faltas registradas</div><div><b style="color:#c0392b">'+baixa.length+'</b>alunos abaixo de 75%</div><div><b>'+(A.length-com.length)+'</b>alunos sem chamada liberada</div></div>';
      if(!com.length){ h+='<p class="rl-dim">Quando os professores fizerem e liberarem as chamadas, a frequência aparece aqui.</p>'; }
      else {
        var g9=grupo(com,N,S,function(a){ return a.turma; }).map(function(o){ var au=o.A.reduce(function(s,a){ return s+a.aulas; },0), fa=o.A.reduce(function(s,a){ return s+a.faltas; },0), at=o.A.reduce(function(s,a){ return s+a.atrasos; },0), bx=o.A.filter(function(a){ return a.freq<75; }).length, p=au?Math.round(100*(au-fa)/au):null;
          return {h:[E(o.k),o.A.length,fa,at,barraP(p),bx?'<span class="rl-red">'+bx+'</span>':'0'],c:[o.k,o.A.length,fa,at,p,bx]}; });
        h+='<div class="rl-h">Por turma</div>'+tabela('freq',[['Turma'],['Alunos','n'],['Faltas','n'],['Atrasos','n'],['Presença'],['Abaixo de 75%','n']],g9.map(function(x){ return x.h; }),g9.map(function(x){ return x.c; }));
        var md={}; F.Fq.forEach(function(f){ var o=md[f.materia]=md[f.materia]||{au:0,fa:0}; o.au+=f.aulas; o.fa+=f.faltas; });
        var L9=Object.keys(md).sort().map(function(k){ var o=md[k], p=Math.round(100*(o.au-o.fa)/o.au); return {h:[E(k),o.fa,barraP(p)],c:[k,o.fa,p]}; });
        h+='<div class="rl-h">Por disciplina</div>'+tabela('freqd',[['Disciplina'],['Faltas','n'],['Presença']],L9.map(function(x){ return x.h; }),L9.map(function(x){ return x.c; }));
        var L10=com.slice().sort(function(x,y){ return x.freq-y.freq||y.faltas-x.faltas; });
        h+='<div class="rl-h">Por aluno (menor presença primeiro)</div>'+tabela('freqa',[['Aluno'],['Turma'],['Aulas','n'],['Faltas','n'],['Atrasos','n'],['Presença']],
          L10.map(function(a){ return [E(a.nome),E(a.turma),a.aulas,a.faltas,a.atrasos,a.freq<75?'<span class="rl-red">'+a.freq+'%</span>':barraP(a.freq)]; }),L10.map(function(a){ return [a.nome,a.turma,a.aulas,a.faltas,a.atrasos,a.freq]; }));
      }
    }
    else if(id==='atencao'){
      var L5=[]; A.forEach(function(a){ var mot=[];
        if(a.freq!=null&&a.freq<75) mot.push('presença de '+a.freq+'% (abaixo de 75%)');
        var porM={}; N.filter(function(n){ return n.aluno===a; }).forEach(function(n){ (porM[n.materia]=porM[n.materia]||[]).push(n.v); });
        var baixas=Object.keys(porM).filter(function(m){ return media(porM[m])<6; }); if(baixas.length) mot.push('média abaixo de 6 em '+baixas.join(', '));
        var d=dias(a.ultimo_acesso); if(!a.entrou) mot.push('ainda não entrou no app'); else if(d==null||d>14) mot.push(d==null?'sem acesso registrado':'sem usar o app há '+d+' dias');
        if(a.entrou&&+a.sim_gerados===0) mot.push('nunca fez simulado'); else if(+a.sim_gerados>+a.sim_feitos) mot.push('gerou simulado e não respondeu');
        if(+a.avisos>=3&&pc(+a.avisos_lidos,+a.avisos)<50) mot.push('leu menos da metade dos avisos');
        if(+a.resp===0) mot.push('sem responsável cadastrado');
        if(mot.length) L5.push({a:a,m:mot}); });
      L5.sort(function(x,y){ return y.m.length-x.m.length||x.a.nome.localeCompare(y.a.nome); });
      h='<p class="rl-dim">Alunos com algum sinal de alerta, dos que têm mais motivos para os que têm menos.</p>'
        +tabela('atencao',[['Aluno'],['Turma'],['Motivos'],['Qtd.','n']],L5.map(function(x){ return [E(x.a.nome),E(x.a.turma),'<span style="white-space:normal">'+E(x.m.join(' · '))+'</span>',x.m.length]; }),L5.map(function(x){ return [x.a.nome,x.a.turma,x.m.join(' · '),x.m.length]; }));
    }
    else if(id==='engaj'){
      var cat=function(a){ var d=dias(a.ultimo_acesso); return !a.entrou?'4 Nunca entrou':(d==null||d>30?'3 Parado (mais de 30 dias)':(d>7?'2 Morno (8 a 30 dias)':'1 Ativo (até 7 dias)')); };
      var g6=grupo(A,N,S,cat).map(function(o){ return {h:[E(o.k.slice(2)),o.A.length,barraP(pc(o.A.length,A.length))],c:[o.k.slice(2),o.A.length,pc(o.A.length,A.length)]}; });
      h=tabela('engaj',[['Situação'],['Alunos','n'],['%']],g6.map(function(x){ return x.h; }),g6.map(function(x){ return x.c; }));
      var L6=A.slice().sort(function(x,y){ return (dias(y.ultimo_acesso)==null?1e9:dias(y.ultimo_acesso))-(dias(x.ultimo_acesso)==null?1e9:dias(x.ultimo_acesso)); });
      h+='<div class="rl-h">Por aluno</div>'+tabela('engaj2',[['Aluno'],['Turma'],['Último acesso'],['Dias de uso (30 dias)','n'],['Simulados feitos','n'],['Avisos lidos','n']],
        L6.map(function(a){ var d=dias(a.ultimo_acesso); return [E(a.nome),E(a.turma),!a.entrou?'<span class="rl-red">nunca entrou</span>':(d==null?'–':(d===0?'hoje':'há '+d+' dia'+(d===1?'':'s'))),+a.acessos_30d||0,+a.sim_feitos||0,(+a.avisos_lidos||0)+' de '+(+a.avisos||0)]; }),
        L6.map(function(a){ var d=dias(a.ultimo_acesso); return [a.nome,a.turma,!a.entrou?'nunca entrou':(d==null?'':d+' dias'),+a.acessos_30d||0,+a.sim_feitos||0,(+a.avisos_lidos||0)+' de '+(+a.avisos||0)]; }));
    }
    else if(id==='familia'){
      var g7=grupo(A,N,S,function(a){ return a.turma; }).map(function(o){ var sr=o.A.filter(function(a){ return +a.resp===0; }).length, ne=o.A.filter(function(a){ return +a.resp>0&&+a.resp_entraram===0; }).length, ok=o.A.filter(function(a){ return +a.resp_entraram>0; }).length;
        return {h:[E(o.k),o.A.length,ok+' ('+(pc(ok,o.A.length)||0)+'%)',ne,sr?'<span class="rl-red">'+sr+'</span>':'0'],c:[o.k,o.A.length,ok,ne,sr]}; });
      h=tabela('familia',[['Turma'],['Alunos','n'],['Com família no app','n'],['Responsável cadastrado, mas não entrou','n'],['Sem responsável cadastrado','n']],g7.map(function(x){ return x.h; }),g7.map(function(x){ return x.c; }));
      var pend=A.filter(function(a){ return +a.resp_entraram===0; });
      h+='<div class="rl-h">Alunos sem família no app</div>'+tabela('familia2',[['Aluno'],['Turma'],['Situação']],pend.map(function(a){ return [E(a.nome),E(a.turma),+a.resp===0?'sem responsável cadastrado':'convite do responsável não usado']; }),pend.map(function(a){ return [a.nome,a.turma,+a.resp===0?'sem responsável cadastrado':'convite do responsável não usado']; }));
    }
    else if(id==='aniv'){
      var mes=+(ctx.mes||new Date().getMonth()+1);
      var L8=A.filter(function(a){ return a.nascimento&&+String(a.nascimento).split('-')[1]===mes; }).sort(function(x,y){ return +x.nascimento.split('-')[2]-+y.nascimento.split('-')[2]; });
      h='<div class="rl-f"><select data-rlmes>'+MESES.map(function(m,i){ return '<option value="'+(i+1)+'"'+(i+1===mes?' selected':'')+'>'+m[0].toUpperCase()+m.slice(1)+'</option>'; }).join('')+'</select></div>'
        +tabela('aniv',[['Dia','n'],['Aluno'],['Turma'],['Faz','n']],L8.map(function(a){ return [a.nascimento.split('-')[2],E(a.nome),E(a.turma),(a.idade+(new Date().getMonth()+1<mes||(new Date().getMonth()+1===mes&&new Date().getDate()<+a.nascimento.split('-')[2])?1:0))+' anos']; }),
          L8.map(function(a){ return [a.nascimento.split('-')[2],a.nome,a.turma,dm(a.nascimento)]; }));
    }
    return h;
  }

  // ---------------- 📈 GRÁFICOS (um para cada tabela do relatório) ----------------
  function num(v){ if(v==null) return null; var s=String(v).replace(/<[^>]+>/g,'').replace('%','').replace(/\./g,'').replace(',','.').trim(); if(s===''||s==='–') return null; var n=+s; return isNaN(n)?null:n; }
  function corG(v,pct){ var v10=pct?v/10:v; return v10>=7?'#2e8b57':(v10>=6?'#d39b22':'#c0392b'); }
  function barras(tit,linhas){ // linhas: [{r:rótulo,v:valor}], escala automática
    if(!linhas.length) return '';
    var max=Math.max.apply(null,linhas.map(function(x){ return x.v; }).concat([1])), pct=linhas.pct, escala10=!pct&&max<=10;
    var lim=escala10?10:(pct?100:max), h=linhas.length*26+10, W=640, L=170;
    var s='<svg viewBox="0 0 '+W+' '+h+'" class="rl-g" role="img" aria-label="'+E(tit)+'">'+linhas.map(function(x,i){ var y=i*26+6, w=Math.max(2,(W-L-60)*x.v/lim);
      return '<text x="'+(L-8)+'" y="'+(y+14)+'" text-anchor="end" font-size="12" fill="currentColor">'+E(String(x.r).slice(0,26))+'</text>'
        +'<rect x="'+L+'" y="'+(y+2)+'" width="'+w+'" height="17" rx="4" fill="'+(escala10||pct?corG(x.v,pct):'#1f4e8c')+'"/>'
        +'<text x="'+(L+w+6)+'" y="'+(y+15)+'" font-size="12" fill="currentColor">'+String(Math.round(x.v*10)/10).replace('.',',')+(pct?'%':'')+'</text>'; }).join('')+'</svg>';
    return '<div class="rl-gc"><div class="rl-h">'+tit+'</div>'+s+'</div>';
  }
  function linhaG(tit,xs,series){ // xs: rótulos; series: [{n:nome,c:cor,v:[valores|null]}], escala 0–10
    if(!xs.length||!series.length) return '';
    var W=640,H=230,L=60,B=40,T=14,R=60, dx=xs.length>1?(W-L-R)/(xs.length-1):0;
    function px(i){ return L+(xs.length>1?i*dx:(W-L-R)/2); } function py(v){ return T+(H-T-B)*(1-v/10); }
    var s='<svg viewBox="0 0 '+W+' '+H+'" class="rl-g" role="img" aria-label="'+E(tit)+'">';
    [0,2,4,6,8,10].forEach(function(g){ s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+py(g)+'" y2="'+py(g)+'" stroke="currentColor" stroke-opacity="'+(g===6?.35:.12)+'"'+(g===6?' stroke-dasharray="4 3"':'')+'/><text x="'+(L-6)+'" y="'+(py(g)+4)+'" text-anchor="end" font-size="11" fill="currentColor" opacity=".7">'+g+'</text>'; });
    xs.forEach(function(x,i){ s+='<text x="'+px(i)+'" y="'+(H-B+16)+'" text-anchor="middle" font-size="11" fill="currentColor" opacity=".8">'+E(String(x).slice(0,14))+'</text>'; });
    series.forEach(function(se){ var pts=[]; se.v.forEach(function(v,i){ if(v!=null) pts.push([px(i),py(v)]); });
      if(pts.length>1) s+='<polyline fill="none" stroke="'+se.c+'" stroke-width="'+(se.forte?3.5:2)+'" points="'+pts.map(function(p){ return p[0].toFixed(1)+','+p[1].toFixed(1); }).join(' ')+'"/>';
      pts.forEach(function(p){ s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(se.forte?4.5:3.5)+'" fill="'+se.c+'"/>'; }); });
    s+='</svg><div class="rl-leg">'+series.map(function(se){ return '<span><i style="background:'+se.c+'"></i>'+E(se.n)+'</span>'; }).join('')+'</div>';
    return '<div class="rl-gc"><div class="rl-h">'+tit+'</div>'+s+'</div>';
  }
  var PAL=['#1f4e8c','#c9a24a','#2e8b57','#c0392b','#7b4ea3','#1d8fa5','#d1662b','#5d6673','#a8434f','#137a6b'];
  function evolucao(N,tit,porMat){ // N: [{materia,avaliacao,v}]
    var xs=[]; N.forEach(function(n){ if(xs.indexOf(n.avaliacao)<0) xs.push(n.avaliacao); });
    xs.sort(function(a,b){ return a.localeCompare(b,'pt',{numeric:true}); });
    if(xs.length<2) return '';
    function serie(lista){ return xs.map(function(x){ return media(lista.filter(function(n){ return n.avaliacao===x; }).map(function(n){ return n.v; })); }); }
    var se=[{n:'Média geral',c:'#14213a',forte:true,v:serie(N)}];
    if(porMat){ var mats=[]; N.forEach(function(n){ if(mats.indexOf(n.materia)<0) mats.push(n.materia); }); mats.sort();
      mats.slice(0,9).forEach(function(m,i){ se.push({n:m,c:PAL[i%PAL.length],v:serie(N.filter(function(n){ return n.materia===m; }))}); }); }
    return linhaG(tit,xs,se);
  }
  function graficos(aba,F){
    var h='';
    if(aba==='geral'||aba==='notas'||aba==='disc') h+=evolucao(F.N,'📈 Evolução das médias por avaliação (geral e por matéria)',true);
    Object.keys(CSV).forEach(function(id){ var L=CSV[id]; if(!L||L.length<2) return; var cab=L[0], rows=L.slice(1);
      var ci=-1; for(var i=0;i<cab.length;i++){ if(cab[i]!=='#'&&rows.some(function(r){ return num(r[i])==null&&String(r[i]||'').trim()!==''; })){ ci=i; break; } }
      if(ci<0) ci=0;
      var vi=-1, vs=-1; function sc(t){ return /média/i.test(t)?4:/frequ|acerto/i.test(t)?3:/%/.test(t)?2:/nota/i.test(t)?1:0; }
      for(var j=0;j<cab.length;j++){ if(j===ci||cab[j]==='#') continue; var ok=rows.filter(function(r){ return num(r[j])!=null; }).length; if(ok>=Math.max(1,rows.length/2)&&sc(cab[j])>vs){ vi=j; vs=sc(cab[j]); } }
      if(vi<0) return;
      var lin=rows.map(function(r){ return {r:r[ci],v:num(r[vi])}; }).filter(function(x){ return x.v!=null; }).slice(0,30);
      lin.pct=/%|frequ/i.test(cab[vi])||rows.some(function(r){ return /%/.test(String(r[vi])); });
      var NM={top:'🏆 Maiores médias: ',bot:'🆘 Menores médias: ',rank:'📋 Classificação completa: '};
      h+=barras((NM[id]||'')+(cab[ci]||'')+' × '+cab[vi],lin);
    });
    return h||'<div class="rl-dim" style="padding:6px 2px">Sem dados para gráfico com estes filtros.</div>';
  }
  window.BDGraficos={ evolucaoAluno:function(lista){ // lista de notas oficiais do aluno: {materia,avaliacao,nota,nota_max}
    return evolucao((lista||[]).map(function(n){ return {materia:n.materia,avaliacao:n.avaliacao,v:+n.nota/(+n.nota_max||10)*10}; }),'📈 Evolução das notas',true); } };

  // desenha tudo dentro de el; o estado (aba, filtros) fica guardado no próprio elemento
  window.BDRelatorios={ desenhar:function(el,D,nomeEscola){
    css();
    var P=prepara(D), st=el._rl||(el._rl={aba:'geral',esc:'*',disc:'',mes:0,modo:'tab'});
    var cursos=[]; P.A.forEach(function(a){ if(a.curso!=='Sem curso'&&cursos.indexOf(a.curso)<0) cursos.push(a.curso); }); cursos.sort(function(x,y){ return x.localeCompare(y,'pt',{numeric:true}); });
    var mats=[]; P.N.concat(P.S).forEach(function(n){ if(mats.indexOf(n.materia)<0) mats.push(n.materia); }); mats.sort();
    var F=filtra(P,st.esc,st.disc);
    var h='<div class="rl-modo"><button type="button" data-rlmodo="tab"'+(st.modo!=='graf'?' class="on"':'')+'>📋 Tabelas</button><button type="button" data-rlmodo="graf"'+(st.modo==='graf'?' class="on"':'')+'>📈 Gráficos</button></div>'
      +'<div class="rl-f"><select data-rlesc><option value="*">🏫 Colégio inteiro</option>'
      +(cursos.length?'<optgroup label="Curso">'+cursos.map(function(c){ return '<option value="c:'+E(c)+'"'+(st.esc==='c:'+c?' selected':'')+'>🎓 '+E(c)+'</option>'; }).join('')+'</optgroup>':'')
      +'<optgroup label="Turma">'+(D.turmas||[]).map(function(t){ return '<option value="t:'+t.id+'"'+(st.esc==='t:'+t.id?' selected':'')+'>🏷️ '+E(t.nome)+'</option>'; }).join('')+'</optgroup></select>'
      +'<select data-rldisc><option value="">📚 Todas as disciplinas</option>'+mats.map(function(m){ return '<option'+(st.disc===m?' selected':'')+'>'+E(m)+'</option>'; }).join('')+'</select></div>'
      +'<div class="rl-abas">'+ABAS.map(function(a){ return '<button type="button" data-rlaba="'+a[0]+'"'+(st.aba===a[0]?' class="on"':'')+'>'+a[1]+'</button>'; }).join('')+'</div>';
    CSV={};
    if(st.modo==='graf'){ abas(st.aba,P,F,st); h+=graficos(st.aba,F); } else h+=abas(st.aba,P,F,st);
    h+='<p class="rl-dim" style="margin-top:8px">Notas convertidas para a escala de 0 a 10. Dados de '+new Date(D.gerado_em||Date.now()).toLocaleString('pt-BR')+'.</p>';
    el.innerHTML=h;
    if(!el._rlOk){ el._rlOk=true;
      el.addEventListener('click',function(e){ var md=e.target.closest('[data-rlmodo]'); if(md){ el._rl.modo=md.getAttribute('data-rlmodo'); window.BDRelatorios.desenhar(el,el._rlD,el._rlN); return; }
        var b=e.target.closest('[data-rlaba]'); if(b){ el._rl.aba=b.getAttribute('data-rlaba'); window.BDRelatorios.desenhar(el,el._rlD,el._rlN); return; }
        var c=e.target.closest('[data-rlcsv]'); if(c){ var ab=ABAS.filter(function(a){ return a[0]===el._rl.aba; })[0]; baixa(c.getAttribute('data-rlcsv'),'relatorio-'+String(el._rlN||'escola').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w]+/g,'-').toLowerCase()+'-'+c.getAttribute('data-rlcsv')); } });
      el.addEventListener('change',function(e){ var t=e.target;
        if(t.hasAttribute('data-rlesc')) el._rl.esc=t.value; else if(t.hasAttribute('data-rldisc')) el._rl.disc=t.value; else if(t.hasAttribute('data-rlmes')) el._rl.mes=+t.value; else return;
        window.BDRelatorios.desenhar(el,el._rlD,el._rlN); });
    }
    el._rlD=D; el._rlN=nomeEscola;
  }};
})();
