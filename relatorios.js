/* BoraDiploma Escola — Relatórios da escola (usado pelo app, em 🏫 Minha escola, e pelo Painel da escola)
   Recebe os dados de escola_relatorio (SQL em _montagem/relatorios-escola.sql) e agrupa por colégio, curso, turma,
   disciplina, idade, notas, engajamento, famílias e aniversariantes. Cada tabela baixa em planilha (CSV para o Excel). */
(function(){
  var ABAS=[['geral','📋 Visão geral'],['medias','🧮 Média de notas'],
    ['freq','✅ Frequência'],['atencao','⚠️ Alunos em atenção'],['evasao','🚸 Possível evasão'],['engaj','📱 Uso do app'],['familia','👨‍👩‍👧 Famílias'],['aniv','🎉 Aniversariantes']];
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
    // 07/12/2026: painel com menu na lateral, cartões, roscas e barras
    st.textContent+='.rl-lay{container-type:inline-size}.rl-col{min-width:0}'
      +'@container (min-width:640px){.rl-cols{display:grid;grid-template-columns:185px minmax(0,1fr);gap:14px;align-items:start}.rl-cols>.rl-abas{flex-direction:column;flex-wrap:nowrap;gap:2px;border:1px solid var(--line,#ddd);border-radius:14px;padding:8px;margin:0}.rl-cols>.rl-abas button{text-align:left;border-color:transparent;border-radius:9px;padding:8px 10px}}'
      +'.rl-ord{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 12px;font-size:.84rem}.rl-ord button{border:1px solid var(--line,#ddd);background:none;color:inherit;border-radius:999px;padding:5px 11px;font:inherit;cursor:pointer}.rl-ord button.on{background:var(--accent,#1f4e8c);border-color:var(--accent,#1f4e8c);color:#fff}'
      +'.rl-k div{border-top:4px solid var(--accent,#1f4e8c);box-shadow:0 2px 8px rgba(20,33,58,.07);background:var(--bg,#fff)}.rl-k b{font-size:1.75rem}.rl-k div.vm{border-top-color:#dc3c3d}.rl-k div.vm b{color:#dc3c3d}.rl-k div.vd{border-top-color:#0a8f1f}.rl-k div.am{border-top-color:#e39b00}'
      +'.rl-grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:0 0 12px}.rl-gc{box-shadow:0 2px 10px rgba(20,33,58,.08);background:var(--bg,#fff);border-radius:14px;padding:10px 14px 12px}.rl-grade .rl-gc{margin:0}.rl-gc .rl-h{margin:2px 0 10px}'
      +'.rl-rosca{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.rl-rosca svg{width:128px;height:128px;flex:0 0 auto}.rl-rl{flex:1 1 120px;font-size:.82rem}.rl-rl div{display:flex;align-items:center;gap:6px;padding:3px 0}.rl-rl i{width:11px;height:11px;border-radius:3px;flex:0 0 auto}.rl-rl b{margin-left:auto;white-space:nowrap}'
      +'.rl-bl{display:grid;grid-template-columns:minmax(80px,34%) minmax(0,1fr) 52px;gap:8px;align-items:center;padding:4px 0;font-size:.84rem}.rl-bl span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:right}.rl-tr{height:16px;border-radius:8px;background:rgba(127,127,127,.13);overflow:hidden}.rl-tr i{display:block;height:100%;border-radius:8px}.rl-bl b{white-space:nowrap}'
      +'.rl-mini{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:0 0 12px}.rl-mini .rl-gc{margin:0;padding:8px 10px}.rl-mini b{font-size:1.35rem}.rl-mini svg{width:100%;height:44px;display:block}.rl-sobe{color:#0a7a1a;font-weight:700;font-size:.8rem}.rl-desce{color:#c02a2b;font-weight:700;font-size:.8rem}.rl-san>summary{cursor:pointer;font-weight:700;padding:7px 2px}.rl-gc.rl-san{padding:6px 14px}.rl-gc.rl-san[open]{padding-bottom:12px}.rl-k{grid-template-columns:repeat(auto-fit,minmax(118px,1fr))}.rl-bl{grid-template-columns:minmax(80px,30%) minmax(0,1fr) 92px}.rl-cab{font-weight:700;font-size:.76rem;opacity:.75;border-bottom:1px solid var(--line,#ddd);margin-bottom:3px}.rl-cab b{white-space:normal;line-height:1.15}.rl-sub{font-size:.76rem;opacity:.75;margin:-2px 0 5px;padding-left:calc(30% + 8px)}.rl-med{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-size:.84rem}.rl-med select{padding:6px 9px;border:1px solid var(--line,#ddd);border-radius:10px;background:var(--bg,#fff);color:inherit;font:inherit}';
    st.textContent+='.rl-lin>summary{list-style:none;cursor:pointer}.rl-lin>summary::-webkit-details-marker{display:none}.rl-lin>summary>span:first-child::before{content:"▸ ";opacity:.6}.rl-lin[open]>summary>span:first-child::before{content:"▾ "}.rl-nomes{columns:200px;column-gap:18px;font-size:.82rem;padding:2px 6px 10px}.rl-nomes div{break-inside:avoid;padding:2px 0}.rl-nm{cursor:help;border-bottom:1px dotted currentColor}.rl-md{border:1px solid var(--line,#ddd);border-radius:12px;padding:2px 12px;margin:0 0 8px}.rl-md .rl-md{margin:6px 0}.rl-md[open]{padding-bottom:8px}.rl-md>summary{cursor:pointer;font-weight:700;padding:7px 0}';
    st.textContent+='.rl-q{display:grid;grid-template-columns:minmax(72px,26%) repeat(5,minmax(0,1fr));gap:3px;align-items:stretch;padding:2px 0;font-size:.82rem}.rl-q>span:first-child{align-self:center;text-align:right;padding-right:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rl-q>b,.rl-q>i{display:flex;align-items:center;justify-content:center;min-height:26px;border-radius:6px;font-style:normal}.rl-q>b{color:#fff;cursor:help}.rl-q>i{background:rgba(127,127,127,.12);opacity:.55}.rl-qc{font-weight:700;font-size:.74rem;text-align:center;line-height:1.2;margin-bottom:2px}.rl-qc span{display:block}.rl-qc small{display:block;font-weight:400;opacity:.7}';
    st.textContent+='.rl-ajuda{cursor:help}.rl-ajuda::after{content:" ⓘ";font-weight:400;opacity:.55}';
    document.head.appendChild(st);
  }
  function idade(n){ if(!n) return null; var p=String(n).split('-'), h=new Date(), i=h.getFullYear()-(+p[0]); if(h.getMonth()+1<+p[1]||(h.getMonth()+1===+p[1]&&h.getDate()<+p[2])) i--; return i; }
  function media(l){ l=l.filter(function(v){ return v!=null&&!isNaN(v); }); return l.length?l.reduce(function(a,b){ return a+b; },0)/l.length:null; }
  function f1(v){ return v==null?'–':(+v).toFixed(2).replace('.',','); }
  function pc(a,b){ return b?Math.round(100*a/b):null; }
  function cor(v10){ return v10==null?'#999':(v10>=7?'#2e8b57':(v10>=6?'#d39b22':'#c0392b')); }
  function barra10(v){ return v==null?'–':'<span class="rl-b"><i style="width:'+Math.max(0,Math.min(100,v*10))+'%;background:'+cor(v)+'"></i></span>'+f1(v); }
  function barraP(p){ return p==null?'–':'<span class="rl-b"><i style="width:'+p+'%;background:'+cor(p/10)+'"></i></span>'+p+'%'; }
  function dias(iso){ return iso?Math.floor((Date.now()-new Date(iso).getTime())/86400000):null; }
  function dm(n){ var p=String(n||'').split('-'); return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:''; }

  // prepara: liga alunos a turmas, notas (0 a 10) e simulados
  // 07/12/2026: o uso do app é contado por bimestre (1º fev–abr, 2º mai–jul, 3º ago–set, 4º out–dez)
  var USO=false, PER='';
  // a escola pode dividir o ano em bimestre, trimestre ou semestre (D.per = {tipo, datas})
  var PD={tipo:'bimestre',datas:[['02-01','04-30'],['05-01','07-31'],['08-01','09-30'],['10-01','12-31']]};
  var PADRAO=PD;
  function seq(){ return PD.datas.map(function(x,i){ return i+1; }); }
  function bimSel(){ var m=/^\s*([1-4])º/.exec(PER||''); if(m&&+m[1]<=PD.datas.length) return +m[1];
    var h=new Date(), md=('0'+(h.getMonth()+1)).slice(-2)+'-'+('0'+h.getDate()).slice(-2), b=1; PD.datas.forEach(function(d,i){ if(md>=d[0]) b=i+1; }); return b; }
  function trad(t){ if(PD.tipo==='bimestre') return t; var P=PD.tipo.charAt(0).toUpperCase()+PD.tipo.slice(1), ab=PD.tipo==='trimestre'?'trim.':'sem.';
    return String(t).replace(/([Bb])imestre/g,function(m,b){ return b==='B'?P:PD.tipo; }).replace(/\bbim\./g,ab).replace(/\bBim\./g,ab.charAt(0).toUpperCase()+ab.slice(1)); }
  function traduz(el){ if(PD.tipo==='bimestre') return; var w=document.createTreeWalker(el,5), n;
    while((n=w.nextNode())){ if(n.nodeType===3){ var v=trad(n.nodeValue); if(v!==n.nodeValue) n.nodeValue=v; } else ['title','data-bal'].forEach(function(a){ var o=n.getAttribute(a); if(o){ var v2=trad(o); if(v2!==o) n.setAttribute(a,v2); } }); } }
  var UF=[['20 dias ou mais',20,1e9,'#0a8f1f'],['10 a 19 dias',10,20,'#257de0'],['1 a 9 dias',1,10,'#e39b00'],['Não usou',0,1,'#9aa3b2']];
  function usoGrupos(A){ var b=bimSel(); return UF.map(function(f){ var l=A.filter(function(a){ var d=a.uso[b]; return d>=f[1]&&d<f[2]; }); return {n:f[0],c:f[3],A:l,
        bal:l.length?f[0]+' ('+l.length+'):\n'+l.map(function(a){ return a.nome+': '+a.uso[b]; }).sort(az).join('\n'):''}; }); }
  function prepara(D){
    PD=D.per&&D.per.datas&&D.per.datas.length?D.per:PADRAO;
    var T={}; (D.turmas||[]).forEach(function(t){ T[t.id]=t; });
    var A=(D.alunos||[]).filter(function(a){ return !a.bloqueado; });
    var porA={}; A.forEach(function(a){ var t=T[a.turma_id]||{}; a.turma=t.nome||'Sem turma'; a.curso=t.curso||'Sem curso'; a.turno=t.turno||''; a.idade=idade(a.nascimento); a.notas=[]; porA[a.id]=a; });
    var N=[]; (D.notas||[]).forEach(function(n){ var a=porA[n.aluno_id]; if(!a) return; var v=+n.nota/(+n.nota_max||10)*10; var x={aluno:a,materia:n.materia,avaliacao:n.avaliacao,v:v}; a.notas.push(x); N.push(x); });
    var S=[]; (D.sim_materias||[]).forEach(function(s){ var a=porA[s.aluno_id]; if(a&&s.total) S.push({aluno:a,materia:s.materia,p:100*s.acertos/s.total}); });
    var F=[]; (D.presencas||[]).forEach(function(p){ var a=porA[p.aluno_id]; if(a&&+p.aulas) F.push({aluno:a,materia:p.materia,aulas:+p.aulas,faltas:+p.faltas||0,atrasos:+p.atrasos||0}); });
    // dias de uso do app em cada bimestre (null = servidor ainda sem essa contagem)
    USO=Array.isArray(D.uso); if(USO){ A.forEach(function(a){ a.uso=[0].concat(seq().map(function(){ return 0; })); }); D.uso.forEach(function(u){ var a=porA[u.aluno_id]; if(a&&u.bim>=1&&u.bim<=PD.datas.length) a.uso[u.bim]=+u.dias||0; }); }
    return {T:T,A:A,N:N,S:S,F:F,pend:+D.chamadas_pendentes||0};
  }
  function filtra(P,esc,disc,per){
    function ok(a){ if(!esc||esc==='*') return true; var k=esc.split(':'); return k[0]==='c'?a.curso===k[1]:a.turma_id===k[1]; }
    var A=P.A.filter(ok);
    var N=P.N.filter(function(n){ return ok(n.aluno)&&(!disc||n.materia.toLowerCase()===disc.toLowerCase())&&(!per||n.avaliacao===per); });
    var S=P.S.filter(function(s){ return ok(s.aluno)&&(!disc||s.materia.toLowerCase()===disc.toLowerCase()); });
    A.forEach(function(a){ a.med=media(N.filter(function(n){ return n.aluno===a; }).map(function(n){ return n.v; })); });
    var Fq=(P.F||[]).filter(function(f){ return ok(f.aluno)&&(!disc||f.materia.toLowerCase()===disc.toLowerCase()); });
    A.forEach(function(a){ var l=Fq.filter(function(f){ return f.aluno===a; }), au=l.reduce(function(s,f){ return s+f.aulas; },0), fa=l.reduce(function(s,f){ return s+f.faltas; },0);
      a.aulas=au; a.faltas=fa; a.atrasos=l.reduce(function(s,f){ return s+f.atrasos; },0); a.freq=au?Math.round(100*(au-fa)/au):null; });
    return {A:A,N:N,S:S,Fq:Fq};
  }
  // tabela + CSV
  var ORD='';   // '' = padrão de cada tabela; az, za, maior, menor
  var MED='';   // o que está sendo analisado (título da coluna); '' = o principal de cada relação
  var DEF={atencao:'Alertas'};
  function colDe(id,cab,rows){ var i=MED?cab.indexOf(MED):-1; if(i<0&&DEF[id]) i=cab.indexOf(DEF[id]); if(i<0) i=colNota(cab,rows); if(i<0){ var cn=colNome(cab,rows); for(var j=0;j<cab.length;j++){ if(j!==cn&&cab[j]!=='#'&&cab[j]!=='Dia'&&rows.filter(function(r){ return num(r[j])!=null; }).length>=Math.max(1,rows.length/2)){ i=j; break; } } } return i; }
  var ABERTO={};   // sanfonas abertas (relações com mais de 10 linhas)
  function sanfona(k,classe,titulo,corpo){ return '<details class="rl-san'+(classe?' '+classe:'')+'" data-rlsan="'+k+'"'+(ABERTO[k]?' open':'')+'><summary>'+titulo+'</summary>'+corpo+'</details>'; }
  function colNota(cab,rows){ var vi=-1, vs=-1; function sc(t){ return /média/i.test(t)?4:/frequ|presen|acerto/i.test(t)?3:/%/.test(t)?2:/nota/i.test(t)?1:0; }
    for(var j=0;j<cab.length;j++){ if(cab[j]==='#') continue; var ok=rows.filter(function(r){ return num(r[j])!=null; }).length; if(ok>=Math.max(1,rows.length/2)&&sc(cab[j])>vs){ vi=j; vs=sc(cab[j]); } } return vs>0?vi:-1; }
  function colNome(cab,rows){ for(var i=0;i<cab.length;i++){ if(cab[i]!=='#'&&rows.some(function(r){ return num(r[i])==null&&String(r[i]||'').trim()!==''; })) return i; } return 0; }
  function ordenar(id,cab,lin,csv){ if(!ORD||lin.length<2) return [lin,csv]; var t=cab.map(function(c){ return String(c[0]).replace(/<[^>]+>/g,''); }), cn=id==='aniv'?t.indexOf('Aluno'):colNome(t,csv), cv=colDe(id,t,csv);
    var porValor=ORD==='maior'||ORD==='menor'; if(porValor&&(cv<0||id==='aniv')) return [lin,csv];
    var ix=lin.map(function(_,i){ return i; }), nome=function(i,j){ return String(csv[i][cn]).localeCompare(String(csv[j][cn]),'pt',{numeric:true,sensitivity:'base'}); };
    ix.sort(function(i,j){ if(ORD==='az') return nome(i,j); if(ORD==='za') return nome(j,i); var a=num(csv[i][cv]), b=num(csv[j][cv]); if(a==null||b==null) return (a==null?1:0)-(b==null?1:0)||nome(i,j); return (ORD==='maior'?b-a:a-b)||nome(i,j); });
    return [ix.map(function(i){ return lin[i]; }),ix.map(function(i){ return csv[i]; })]; }
  function tabela(id,cab,linhas,csv,solta){ // cab: [[título,'n'?]], linhas: [[html...]], csv: [[texto...]]
    var o=ordenar(id,cab,linhas,csv); linhas=o[0]; csv=o[1];
    if(!linhas.length) return '<div class="rl-dim" style="padding:6px 2px">Nada para mostrar com estes filtros.</div>';
    var tb='<div class="rl-tw"><table class="rl-t"><thead><tr>'+cab.map(function(c){ return '<th'+(c[1]?' class="n"':'')+'>'+c[0]+'</th>'; }).join('')+'</tr></thead><tbody>'
      +linhas.map(function(l){ return '<tr>'+l.map(function(v,i){ return '<td class="'+(cab[i][1]||'')+'">'+v+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>'
      +'<div class="rl-x"><button type="button" data-rlcsv="'+id+'">'+(window.bdTabelaPdf?'📄 Ver em PDF':'⬇ Baixar planilha')+'</button></div>';
    CSV[id]=[cab.map(function(c){ return c[0].replace(/<[^>]+>/g,''); })].concat(csv);
    return linhas.length>10&&id!=='rank'&&!solta?sanfona('t-'+id,'','📋 Ver a lista ('+linhas.length+' linhas)',tb):tb;
  }
  var CSV={};
  var TIT={geral:'Resumo por turma',turma:'Resultados por turma',curso:'Média por curso',disc:'Média por disciplina',medias:'Médias por curso, turma e matéria',idade:'Resultados por idade',dist:'Alunos acima da idade da série',notas:'Alunos por faixa de média',top:'Maiores médias',bot:'Menores médias',rank:'Classificação completa',bol:'Boletim (média por disciplina)',freq:'Frequência por turma',freqd:'Frequência por disciplina',freqa:'Frequência por aluno',atencao:'Alunos em atenção',engaj:'Uso do app',engaj2:'Uso do app por aluno',familia:'Famílias no app por turma',familia2:'Alunos sem família no app',aniv:'Aniversariantes',evasao:'Possível evasão: resumo',evasao2:'Possível evasão por turma',evasao3:'Possível evasão por aluno'};
  function baixa(id,nome,sub){
    var L=CSV[id]; if(!L) return;
    if(window.bdTabelaPdf){ window.bdTabelaPdf(TIT[id]||'Relatório',L,sub); return; }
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
    var au=A.reduce(function(s,a){ return s+(a.aulas||0); },0), fa=A.reduce(function(s,a){ return s+(a.faltas||0); },0), pr=au?Math.round(100*(au-fa)/au):null;
    return {h:[E(o.k),A.length,ent+' ('+(pc(ent,A.length)||0)+'%)',at7,barra10(mn),abaixo?'<span class="rl-red">'+abaixo+'</span>':'0',barraP(ms2),(pc(sem,A.length)||0)+'%',av?pc(al,av)+'%':'–',fa,barraP(pr)],
      c:[o.k,A.length,ent,at7,mn==null?'':f1(mn),abaixo,ms2==null?'':ms2,pc(sem,A.length)||0,av?pc(al,av):'',fa,pr==null?'':pr]};
  }
  var CABG=[['Grupo'],['Alunos','n'],['Já entraram','n'],['Usaram em 7 dias','n'],['Média das notas'],['Abaixo de 6','n'],['Simulados (acertos)'],['Fizeram o da semana','n'],['Leram os avisos','n'],['Faltas','n'],['Presença']];

  var BALG={};   // balões com nomes, por relação e por linha
  function az(a,b){ return String(a).localeCompare(String(b),'pt',{numeric:true,sensitivity:'base'}); }
  function listaQ(titulo,obj,suf){ var l=Object.keys(obj).map(function(k){ return {n:k,v:obj[k]}; }).filter(function(x){ return x.v; }).sort(function(a,b){ return b.v-a.v||az(a.n,b.n); });
    if(!l.length) return titulo+': ninguém'; return titulo+' ('+l.length+'):\n'+l.map(function(x){ return x.n+': '+x.v+(suf||''); }).join('\n'); }
  function marca(txt,bal){ return '<span class="rl-nm" data-bal="'+E(bal)+'">'+txt+'</span>'; }
  function nomesDiv(l){ return '<div class="rl-nomes">'+l.map(function(t){ return '<div>'+E(t)+'</div>'; }).join('')+'</div>'; }
  // linha com barra que abre a lista de nomes
  function linhaNomes(chave,rotulo,v,max,cor,nomes,texto){ var d='<span>'+E(rotulo)+'</span><span class="rl-tr"><i style="width:'+(v?Math.max(2,100*v/(max||1)):0)+'%;background:'+cor+'"></i></span><b>'+E(texto==null?v:texto)+'</b>';
    return v?'<details class="rl-lin" data-rlsan="'+chave+'"'+(ABERTO[chave]?' open':'')+'><summary class="rl-bl">'+d+'</summary>'+nomesDiv(nomes)+'</details>':'<div class="rl-bl">'+d+'</div>'; }
  function famGrupos(A){ var n=function(l){ return l.map(function(a){ return a.nome+' ('+a.turma+')'; }).sort(az); };
    return [['Responsável usa o app','#0a8f1f',n(A.filter(function(a){ return +a.resp_entraram>0; }))],
      ['Responsável nunca entrou','#e39b00',n(A.filter(function(a){ return !(+a.resp_entraram>0)&&+a.resp>0; }))],
      ['Sem responsável cadastrado','#dc3c3d',n(A.filter(function(a){ return !(+a.resp_entraram>0)&&!(+a.resp>0); }))]]; }
  var FAM_EXPL='<p class="rl-dim" style="margin:0 0 8px"><b>Responsável</b> é o pai, a mãe ou quem cuida do aluno. <b>Sem responsável cadastrado</b>: a escola ainda não registrou ninguém para o aluno, então nenhum adulto recebe notas, faltas e avisos. <b>Nunca entrou</b>: está cadastrado, mas ainda não abriu o app.</p>';
  function famCartao(A){ var g=famGrupos(A);
    return cartao('👥 Quem está em cada situação (toque para ver os nomes)',FAM_EXPL+g.map(function(x,i){ return linhaNomes('fam-'+i,x[0],x[2].length,A.length,x[1],x[2],x[2].length+(x[2].length===1?' aluno':' alunos')); }).join('')); }
  // 07/12/2026: a nota (de 0 a 100) dividida em cinco partes de 20
  var QF=[['0 a 20','nota 0 a 2','#dc3c3d'],['21 a 40','2,1 a 4','#e8702a'],['41 a 60','4,1 a 6','#e39b00'],['61 a 80','6,1 a 8','#257de0'],['81 a 100','8,1 a 10','#0a8f1f']];
  function quarto(v){ v=Math.round(v*10)/10; return v<=2?0:(v<=4?1:(v<=6?2:(v<=8?3:4))); }
  function quadros(cabNome,linhas,um,varios){ // linhas: [{n:rótulo,itens:[{t:nome,v:nota 0-10}]}]
    if(!linhas.length) return '<div class="rl-dim" style="padding:4px 0">Sem notas neste filtro.</div>';
    var h='<div class="rl-q rl-qc"><span>'+E(cabNome)+'</span>'+QF.map(function(f){ return '<div style="border-bottom:3px solid '+f[2]+'">'+f[0]+'<small>'+f[1]+'</small></div>'; }).join('')+'</div>';
    return h+linhas.map(function(l){ var q=[[],[],[],[],[]]; l.itens.forEach(function(x){ if(x.v!=null) q[quarto(x.v)].push(x); });
      return '<div class="rl-q"><span>'+E(l.n)+'</span>'+q.map(function(g,i){ if(!g.length) return '<i>0</i>';
        g.sort(function(a,b){ return az(a.t,b.t); });
        return '<b class="rl-nm" style="background:'+QF[i][2]+'" data-bal="'+E(l.n+' · '+QF[i][0]+' ('+g.length+' '+(g.length===1?um:varios)+'):\n'+g.map(function(x){ return x.t+': '+f1(x.v); }).join('\n'))+'">'+g.length+'</b>'; }).join('')+'</div>'; }).join('');
  }
  // 🧮 Média de notas: curso › por bimestre, disciplina, idade, notas e turma
  function medias(F,modo){ var A=F.A, N=F.N, n_=0, graf=modo==='graf';
    function notasDe(als){ var set=new Set(als); return N.filter(function(n){ return set.has(n.aluno); }); }
    function med(als){ return media(notasDe(als).map(function(n){ return n.v; })); }
    function ab6(als){ return als.filter(function(a){ return a.med!=null&&a.med<6; }).length; }
    function ordena(l,padrao){ return l.sort(function(a,b){ if(ORD==='az') return az(a.n,b.n); if(ORD==='za') return az(b.n,a.n);
        var o=ORD||padrao; if(o==='maior'||o==='menor'){ var x=a.m==null?-1:a.m, y=b.m==null?-1:b.m; return (o==='maior'?y-x:x-y)||az(a.n,b.n); } return az(a.k||a.n,b.k||b.n); }); }
    function junta(als,ch){ var g={}; als.forEach(function(a){ var k=ch(a); (g[k]=g[k]||[]).push(a); }); return Object.keys(g).map(function(k){ return {n:k,A:g[k],m:med(g[k])}; }); }
    function bloco(chave,titulo,corpo){ return '<details class="rl-md" data-rlsan="'+chave+'"'+(ABERTO[chave]?' open':'')+'><summary>'+titulo+'</summary>'+corpo+'</details>'; }
    function tit(ic,n,m,q){ return ic+' '+E(n)+' · média '+(m==null?'–':'<span style="color:'+cor(m)+'">'+f1(m)+'</span>')+' <span class="rl-dim">('+q+(q===1?' aluno':' alunos')+')</span>'; }
    // tabela com botão de PDF; cols: títulos; linhas: [{h:[html],c:[texto]}]
    function tab(titulo,cols,linhas,desenho){ if(!linhas.length) return '<div class="rl-dim" style="padding:4px 0">Sem notas neste filtro.</div>';
      var id='md'+(n_++); CSV[id]=[cols].concat(linhas.map(function(l){ return l.c; })); TIT[id]=titulo;
      return (graf&&desenho?desenho:'<div class="rl-tw"><table class="rl-t"><thead><tr>'+cols.map(function(c){ return '<th>'+E(c)+'</th>'; }).join('')+'</tr></thead><tbody>'+linhas.map(function(l){ return '<tr>'+l.h.map(function(v){ return '<td>'+v+'</td>'; }).join('')+'</tr>'; }).join('')+'</tbody></table></div>')
        +'<div class="rl-x"><button type="button" data-rlcsv="'+id+'">'+(window.bdTabelaPdf?'📄 Ver em PDF':'⬇ Baixar planilha')+'</button></div>'; }
    var alunosDe=function(als){ return als.map(function(a){ return {t:a.nome,v:a.med}; }); };
    var porAlunoDe=function(ns){ var o={}; ns.forEach(function(n){ var k=n.aluno.id; (o[k]=o[k]||{t:n.aluno.nome,l:[]}).l.push(n.v); }); return Object.keys(o).map(function(k){ return {t:o[k].t,v:media(o[k].l)}; }); };
    function porGrupo(titulo,cab,l){ return tab(titulo,[cab,'Alunos','Média','Abaixo de 6'],l.map(function(g){ var b=ab6(g.A), nm=g.A.filter(function(a){ return a.med!=null&&a.med<6; }).map(function(a){ return a.nome+': '+f1(a.med); }).sort(az);
        return {h:[E(g.n),g.A.length,barra10(g.m),b?marca('<span class="rl-red">'+b+'</span>','Abaixo de 6:\n'+nm.join('\n')):'0'],c:[g.n,g.A.length,g.m==null?'':f1(g.m),b]}; }),quadros(cab,l.map(function(g){ return {n:g.n,itens:alunosDe(g.A)}; }),'aluno','alunos')); }
    function secoes(chave,nome,als){
      var ns=notasDe(als), sub=' · '+nome;
      // por bimestre
      var pb={}; ns.forEach(function(n){ (pb[n.avaliacao]=pb[n.avaliacao]||[]).push(n.v); });
      var bim=Object.keys(pb).sort(az).map(function(k){ return {n:k,m:media(pb[k])}; });
      if(ORD) ordena(bim);
      var sBim=tab('Média por bimestre'+sub,['Bimestre','Média'],bim.map(function(x){ return {h:[E(x.n),barra10(x.m)],c:[x.n,f1(x.m)]}; }),quadros('Bimestre',bim.map(function(x){ return {n:x.n,itens:porAlunoDe(ns.filter(function(n){ return n.avaliacao===x.n; }))}; }),'aluno','alunos'));
      // por disciplina
      var pm={}; ns.forEach(function(n){ (pm[n.materia]=pm[n.materia]||[]).push(n); });
      var mats=ordena(Object.keys(pm).map(function(k){ var al={}; pm[k].forEach(function(n){ (al[n.aluno.nome]=al[n.aluno.nome]||[]).push(n.v); });
        var baixo=Object.keys(al).filter(function(x){ return media(al[x])<6; }).sort(az).map(function(x){ return x+': '+f1(media(al[x])); });
        return {n:k,m:media(pm[k].map(function(n){ return n.v; })),b:baixo}; }));
      var sDis=tab('Média por disciplina'+sub,['Disciplina','Média','Abaixo de 6'],mats.map(function(x){ return {h:[E(x.n),barra10(x.m),x.b.length?marca('<span class="rl-red">'+x.b.length+'</span>','Abaixo de 6:\n'+x.b.join('\n')):'0'],c:[x.n,f1(x.m),x.b.length]}; }),quadros('Disciplina',mats.map(function(x){ return {n:x.n,itens:porAlunoDe(pm[x.n])}; }),'aluno','alunos'));
      // por idade
      var nomeI=function(a){ return a.idade==null?'Sem data de nascimento':(a.idade<=14?'Até 14 anos':(a.idade>=19?'19 anos ou mais':a.idade+' anos')); };
      var ida=junta(als,nomeI); ida.forEach(function(g){ g.k=/^Sem/.test(g.n)?'z':(/^Até/.test(g.n)?'0':g.n); });
      var sIda=porGrupo('Média por idade'+sub,'Idade',ordena(ida));
      var dist=als.filter(function(a){ var m=/(\d)\s*º?\s*(ano|s[ée]rie)/i.exec(a.curso||''); if(!m||a.idade==null) return false; var s=+m[1], ef=/fundamental|ef\b/i.test(a.curso); return a.idade>=(ef?s+5:s+14)+2; });
      if(dist.length) sIda+='<div class="rl-h">⚠️ 2 anos ou mais acima da idade da série</div>'+nomesDiv(dist.map(function(a){ return a.nome+' ('+a.turma+'): '+a.idade+' anos'; }).sort(az));
      // classificação (linha própria) e, em por notas, faixas e boletim
      var com=als.filter(function(a){ return a.med!=null; });
      var sNot=quadros('Alunos',[{n:'Média geral',itens:alunosDe(com)}],'aluno','alunos');
      var rk=com.slice().sort(function(x,y){ return y.med-x.med||az(x.nome,y.nome); }).map(function(a,i){ return {n:a.nome,m:a.med,a:a,p:i+1}; });
      if(ORD) ordena(rk);
      var sCla=tab('Média por aluno'+sub,['Posição','Aluno','Turma','Média'],rk.map(function(x){ return {h:[x.p+'º',E(x.n),E(x.a.turma),barra10(x.m)],c:[x.p+'º',x.n,x.a.turma,f1(x.m)]}; }),quadros('Aluno',rk.map(function(x){ var o={}; ns.forEach(function(n){ if(n.aluno===x.a) (o[n.materia]=o[n.materia]||[]).push(n.v); });
        return {n:x.p+'º '+x.n,itens:Object.keys(o).map(function(m){ return {t:m,v:media(o[m])}; })}; }),'matéria','matérias'));
      if(graf) sCla='<p class="rl-dim" style="margin:0 0 6px">Em cada aluno, os números são as matérias dele em cada parte.</p>'+sCla;
      var cols=Object.keys(pm).sort(az), todos=ordena(als.map(function(a){ return {n:a.nome,m:a.med,a:a}; }));
      var mm=function(a,m){ return media(ns.filter(function(n){ return n.aluno===a&&n.materia===m; }).map(function(n){ return n.v; })); };
      sNot+=bloco(chave+'bo','📒 Boletim (média por disciplina)',tab('Boletim'+sub,['Aluno','Turma'].concat(cols).concat(['Média']),todos.map(function(x){ var vs=cols.map(function(m){ return mm(x.a,m); });
        return {h:[E(x.n),E(x.a.turma)].concat(vs.map(function(v){ return v==null?'–':(v<6?'<span class="rl-red">'+f1(v)+'</span>':f1(v)); })).concat([f1(x.m)]),c:[x.n,x.a.turma].concat(vs.map(function(v){ return v==null?'':f1(v); })).concat([x.m==null?'':f1(x.m)])}; })));
      // por turma
      var tur=ordena(junta(als,function(a){ return a.turma; }));
      var sTur=porGrupo('Média por turma'+sub,'Turma',tur);
      return bloco(chave+'rk','👤 Por aluno',sCla)+bloco(chave+'b','🗓️ Por bimestre',sBim)+bloco(chave+'d','📚 Por disciplina',sDis)+bloco(chave+'i','🎂 Por idade',sIda)+bloco(chave+'n','📊 Por notas',sNot)+bloco(chave+'t','🏷️ Por turma',sTur);
    }
    var h='<p class="rl-dim">Toque no curso e depois no que quer ver.</p>';
    if(!A.length) return h;
    var cursos=junta(A,function(a){ return a.curso; });
    if(cursos.length>1) h+=bloco('mdc-*',tit('🏫','Todos os cursos',med(A),A.length),secoes('md*','Todos os cursos',A));
    ordena(cursos).forEach(function(c,i){ h+=bloco('mdc-'+c.n,tit('🎓',c.n,c.m,c.A.length),secoes('md'+c.n,c.n,c.A)); });
    if(A.every(function(a){ return a.curso==='Sem curso'; })) h+='<p class="rl-dim">Dica: informe o <b>curso</b> (série) de cada turma em ✏️ Editar turma.</p>';
    return h;
  }
  // 07/12/2026: possível evasão. Os pontos vêm do servidor (evasao_risco), o mesmo cálculo do "Risco de evasão"
  var NIV=[['alto','Risco alto','#dc3c3d'],['medio','Risco médio','#e8702a'],['baixo','Risco baixo','#e39b00']];
  var SINAIS=['Faltas','Média baixa ou caindo','Nenhum estudo no app','Sem entrar no app','Tarefas atrasadas'];
  function sinais(x){ var r=[], d=x.ultimo_acesso?dias(x.ultimo_acesso):null;
    if(x.pct_faltas>=10) r.push(['Faltas','faltou '+x.pct_faltas+'% ('+x.faltas+' de '+x.aulas+' aulas)']);
    if(x.seguidas>=3) r.push(['Faltas',x.seguidas+' dias seguidos só com faltas']);
    if(x.nunca_entrou) r.push(['Sem entrar no app','nunca entrou no app']);
    else if(d==null) r.push(['Sem entrar no app','sem registro de acesso ao app']);
    else if(d>=10) r.push(['Sem entrar no app','sem entrar no app há '+d+' dias']);
    if(x.media!=null&&+x.media<6) r.push(['Média baixa ou caindo','média '+f1(+x.media)]);
    if(x.caiu!=null&&+x.caiu>=1) r.push(['Média baixa ou caindo','média caiu '+f1(+x.caiu)]);
    if(+x.atrasadas>0) r.push(['Tarefas atrasadas',x.atrasadas+' tarefa'+(+x.atrasadas===1?' atrasada':'s atrasadas')]);
    if(!x.nunca_entrou&&!+x.estudo_min) r.push(['Nenhum estudo no app','nenhum estudo no app no período']);
    return r; }
  function evasaoDe(F,ctx){ var d=ctx.ev&&ctx.ev[ctx.evd||30]; if(!d) return null;
    var al={}, base=F.A.filter(function(a){ return a.turma_id; }); base.forEach(function(a){ al[a.id]=a; });
    var L=(d.lista||[]).filter(function(x){ return al[x.id]; }).map(function(x){ var n=NIV.filter(function(v){ return v[0]===x.nivel; })[0]||NIV[2], s=sinais(x);
      return {a:al[x.id],nivel:n[0],nome:n[1],cor:n[2],pontos:+x.pontos||0,sinais:s,txt:s.map(function(v){ return v[1]; })}; });
    L.sort(function(x,y){ return y.pontos-x.pontos||az(x.a.nome,y.a.nome); });
    var com={}; L.forEach(function(x){ com[x.a.id]=1; });
    return {L:L,base:base,sem:base.filter(function(a){ return !com[a.id]; })}; }
  function evasaoTurmas(E_){ var g={}; E_.base.forEach(function(a){ (g[a.turma]=g[a.turma]||{n:a.turma,total:0,alto:[],medio:[],baixo:[]}).total++; });
    E_.L.forEach(function(x){ g[x.a.turma][x.nivel].push(x); });
    return Object.keys(g).sort(az).map(function(k){ return g[k]; }); }
  function evasaoNivel(E_){ return NIV.map(function(v){ return {n:v[1],c:v[2],l:E_.L.filter(function(x){ return x.nivel===v[0]; }).map(function(x){ return x.a.nome+' ('+x.a.turma+')'; }).sort(az)}; })
    .concat([{n:'Sem sinal',c:'#0a8f1f',l:E_.sem.map(function(a){ return a.nome+' ('+a.turma+')'; }).sort(az)}]); }
  function evasaoTabelas(F,ctx){ var V=evasaoDe(F,ctx); if(!V) return '';
    DEF.evasao='Alunos'; DEF.evasao2='Risco alto'; DEF.evasao3='Pontos';
    var N_=evasaoNivel(V), T=evasaoTurmas(V), tot=V.base.length;
    var h='<div class="rl-h">Resumo</div>'+tabela('evasao',[['Situação'],['Alunos','n'],['%']],N_.map(function(g){ return [E(g.n),g.l.length?marca(g.l.length,g.n+' ('+g.l.length+'):\n'+g.l.join('\n')):0,(pc(g.l.length,tot)||0)+'%']; }),N_.map(function(g){ return [g.n,g.l.length,(pc(g.l.length,tot)||0)+'%']; }));
    var nm=function(l,c){ return l.length?marca(c?'<span class="rl-red">'+l.length+'</span>':l.length,l.map(function(x){ return x.a.nome+': '+x.txt.join(', '); }).sort(az).join('\n')):'0'; };
    h+='<div class="rl-h">Por turma</div>'+tabela('evasao2',[['Turma'],['Alunos','n'],['Risco alto','n'],['Risco médio','n'],['Risco baixo','n']],T.map(function(t){ return [E(t.n),t.total,nm(t.alto,true),nm(t.medio),nm(t.baixo)]; }),T.map(function(t){ return [t.n,t.total,t.alto.length,t.medio.length,t.baixo.length]; }));
    h+='<div class="rl-h">Por aluno (maior risco primeiro)</div>'+tabela('evasao3',[['Aluno'],['Turma'],['Risco'],['Pontos','n'],['Sinais']],
      V.L.map(function(x){ return [E(x.a.nome),E(x.a.turma),'<b style="color:'+x.cor+'">'+x.nome.replace('Risco ','')+'</b>',x.pontos,'<span style="display:inline-block;white-space:normal;min-width:180px">'+E(x.txt.join(' · '))+'</span>']; }),
      V.L.map(function(x){ return [x.a.nome,x.a.turma,x.nome.replace('Risco ',''),x.pontos,x.txt.join(' · ')]; }));
    return h; }
  function evasaoGraficos(F,ctx){ var V=evasaoDe(F,ctx); if(!V||!V.base.length) return '<div class="rl-dim" style="padding:6px 2px">Sem alunos neste filtro.</div>';
    var N_=evasaoNivel(V), tot=V.base.length, am=N_[0].l.length+N_[1].l.length;
    var h='<div class="rl-k"><div class="vm"><b>'+N_[0].l.length+'</b>com risco alto</div><div class="am"><b>'+N_[1].l.length+'</b>com risco médio</div><div><b>'+N_[2].l.length+'</b>com risco baixo</div><div class="vd"><b>'+N_[3].l.length+'</b>sem nenhum sinal</div></div>';
    h+='<div class="rl-grade">'+rosca('🚸 Possível evasão',N_.map(function(g){ return {n:g.n,v:g.l.length,c:g.c,bal:g.l.length?g.n+' ('+g.l.length+'):\n'+g.l.join('\n'):''}; }),(pc(am,tot)||0)+'%','alto ou médio')+'</div>';
    var T=evasaoTurmas(V).map(function(t){ var l=t.alto.concat(t.medio); return {n:t.n,v:l.length,nomes:l.map(function(x){ return x.a.nome+': '+x.nome.toLowerCase(); }).sort(az),total:t.total}; });
    if(ORD) T.sort(function(a,b){ return ORD==='az'?az(a.n,b.n):ORD==='za'?az(b.n,a.n):(ORD==='maior'?b.v-a.v:a.v-b.v)||az(a.n,b.n); });
    var mt=Math.max.apply(null,T.map(function(t){ return t.v; }).concat([1]));
    h+=cartao('🏷️ Risco alto ou médio por turma',T.map(function(t){ return linhaNomes('ev-t-'+t.n,t.n,t.v,mt,'#e8702a',t.nomes,t.v+' de '+t.total); }).join(''));
    var S=SINAIS.map(function(s){ var l=V.L.filter(function(x){ return x.sinais.some(function(v){ return v[0]===s; }); }); return {n:s,v:l.length,nomes:l.map(function(x){ return x.a.nome+' ('+x.a.turma+')'; }).sort(az)}; });
    S.sort(function(a,b){ return ORD==='az'?az(a.n,b.n):ORD==='za'?az(b.n,a.n):(ORD==='menor'?a.v-b.v:b.v-a.v)||az(a.n,b.n); });
    var ms=Math.max.apply(null,S.map(function(s){ return s.v; }).concat([1]));
    h+=cartao('🔎 Sinais mais comuns',S.map(function(s){ return linhaNomes('ev-s-'+s.n,s.n,s.v,ms,'#257de0',s.nomes,s.v+(s.v===1?' aluno':' alunos')); }).join(''));
    var A=V.L.filter(function(x){ return x.nivel!=='baixo'; });
    if(ORD) A.sort(function(a,b){ return ORD==='az'?az(a.a.nome,b.a.nome):ORD==='za'?az(b.a.nome,a.a.nome):(ORD==='maior'?b.pontos-a.pontos:a.pontos-b.pontos)||az(a.a.nome,b.a.nome); });
    var mp=Math.max.apply(null,A.map(function(x){ return x.pontos; }).concat([1]));
    var corpo=A.map(function(x){ return linhaNomes('ev-a-'+x.a.id,x.a.nome,x.pontos,mp,x.cor,x.txt,x.nome.replace('Risco ','')); }).join('')||'<div class="rl-dim">Nenhum aluno com risco alto ou médio. 🎉</div>';
    h+=A.length>10?sanfona('ev-alunos','rl-gc','👤 Alunos com risco alto ou médio <span class="rl-dim">('+A.length+')</span>',corpo):cartao('👤 Alunos com risco alto ou médio',corpo);
    return h; }
  function abas(id,P,F,ctx){
    var A=F.A, N=F.N, S=F.S, h='';
    if(id==='geral'){
      var ent=A.filter(function(a){ return a.entrou; }).length, at7=A.filter(function(a){ var d=dias(a.ultimo_acesso); return d!=null&&d<=7; }).length;
      var mn=media(N.map(function(n){ return n.v; })), ms=media(S.map(function(s){ return s.p; })), sem=A.filter(function(a){ return a.sim_semana; }).length;
      var av=A.reduce(function(s,a){ return s+(+a.avisos||0); },0), al=A.reduce(function(s,a){ return s+(+a.avisos_lidos||0); },0);
      var fam=A.filter(function(a){ return +a.resp_entraram>0; }).length, abaixo=A.filter(function(a){ return a.med!=null&&a.med<6; }).length;
      h='<div class="rl-k"><div><b>'+A.length+'</b>alunos</div><div><b>'+(pc(ent,A.length)||0)+'%</b>já entraram no app</div><div><b>'+at7+'</b>usaram nos últimos 7 dias</div>'
        +'<div><b>'+f1(mn)+'</b>média das notas (0 a 10)</div><div class="vm"><b>'+abaixo+'</b>com média abaixo de 6</div><div><b>'+(ms==null?'–':Math.round(ms)+'%')+'</b>acertos nos simulados</div>'
        +'<div><b>'+(pc(sem,A.length)||0)+'%</b>fizeram o simulado da semana</div><div><b>'+(av?pc(al,av)+'%':'–')+'</b>dos avisos foram lidos</div><div><b>'+(pc(fam,A.length)||0)+'%</b>com família no app</div></div>';
      var g=grupo(A,N,S,function(a){ return a.turma; }).map(linhaGrupo);
      h+='<div class="rl-h">Resumo por turma</div>'+tabela('geral',[['Turma']].concat(CABG.slice(1)),g.map(function(x){ return x.h; }),g.map(function(x){ return x.c; }));
    }
    else if(id==='medias'){ h=medias(F,ctx.modo); }
    else if(id==='freq'){
      var com=A.filter(function(a){ return a.freq!=null; }), tau=com.reduce(function(s,a){ return s+a.aulas; },0), tfa=com.reduce(function(s,a){ return s+a.faltas; },0), baixa=com.filter(function(a){ return a.freq<75; });
      h=(P.pend?'<p class="rl-dim">⏳ '+P.pend+' chamada'+(P.pend===1?'':'s')+' ainda sem liberar pelos professores (não entram nestes números).</p>':'')
        +'<div class="rl-k"><div><b>'+(tau?Math.round(100*(tau-tfa)/tau)+'%':'–')+'</b>presença média</div><div><b>'+tfa+'</b>faltas registradas</div><div class="vm"><b>'+baixa.length+'</b>alunos abaixo de 75%</div><div><b>'+(A.length-com.length)+'</b>alunos sem chamada liberada</div></div>';
      if(!com.length){ h+='<p class="rl-dim">Quando os professores fizerem e liberarem as chamadas, a frequência aparece aqui.</p>'; }
      else {
        var soma=function(l,k){ var o={}; l.forEach(function(f){ o[f.aluno.nome]=(o[f.aluno.nome]||0)+f[k]; }); return o; };
        var abaixo=function(als){ var o={}; als.forEach(function(a){ if(a.freq<75) o[a.nome]=a.freq; }); return listaQ('Abaixo de 75%',o,'%'); };
        BALG={freq:{},freqd:{},freqa:{}};
        var g9=grupo(com,N,S,function(a){ return a.turma; }).map(function(o){ var au=o.A.reduce(function(s,a){ return s+a.aulas; },0), fa=o.A.reduce(function(s,a){ return s+a.faltas; },0), at=o.A.reduce(function(s,a){ return s+a.atrasos; },0), bx=o.A.filter(function(a){ return a.freq<75; }).length, p=au?Math.round(100*(au-fa)/au):null;
          var set=new Set(o.A), l=F.Fq.filter(function(f){ return set.has(f.aluno); }), bF=listaQ('Faltas',soma(l,'faltas')), bA=listaQ('Atrasos',soma(l,'atrasos')), bX=abaixo(o.A);
          BALG.freq[o.k]=bF+'\n\n'+bA;
          return {h:[E(o.k),o.A.length,marca(fa,bF),marca(at,bA),marca(barraP(p),bX),marca(bx?'<span class="rl-red">'+bx+'</span>':'0',bX)],c:[o.k,o.A.length,fa,at,p,bx]}; });
        var sec=function(k,tit,corpo){ return sanfona('f-'+k,'rl-gc',tit,corpo); };
        h+=sec('t','🏷️ Por turma',tabela('freq',[['Turma'],['Alunos','n'],['Faltas','n'],['Atrasos','n'],['Presença'],['Abaixo de 75%','n']],g9.map(function(x){ return x.h; }),g9.map(function(x){ return x.c; }),true));
        var md={}; F.Fq.forEach(function(f){ var o=md[f.materia]=md[f.materia]||{au:0,fa:0,at:0,l:[]}; o.au+=f.aulas; o.fa+=f.faltas; o.at+=f.atrasos; o.l.push(f); });
        var L9=Object.keys(md).sort(az).map(function(k){ var o=md[k], p=Math.round(100*(o.au-o.fa)/o.au), bF=listaQ('Faltas',soma(o.l,'faltas')), bA=listaQ('Atrasos',soma(o.l,'atrasos'));
          BALG.freqd[k]=bF+'\n\n'+bA;
          return {h:[E(k),marca(o.fa,bF),marca(o.at,bA),barraP(p)],c:[k,o.fa,o.at,p]}; });
        h+=sec('d','📚 Por disciplina',tabela('freqd',[['Disciplina'],['Faltas','n'],['Atrasos','n'],['Presença']],L9.map(function(x){ return x.h; }),L9.map(function(x){ return x.c; }),true));
        var L10=com.slice().sort(function(x,y){ return x.freq-y.freq||y.faltas-x.faltas; });
        var doAluno=function(a,k,tit){ var o={}; F.Fq.forEach(function(f){ if(f.aluno===a) o[f.materia]=(o[f.materia]||0)+f[k]; }); return a.nome+'\n'+listaQ(tit+' por matéria',o); };
        h+=sec('a','👤 Por aluno (menor presença primeiro)',tabela('freqa',[['Aluno'],['Turma'],['Aulas','n'],['Faltas','n'],['Atrasos','n'],['Presença']],
          L10.map(function(a){ var bF=doAluno(a,'faltas','Faltas'), bA=doAluno(a,'atrasos','Atrasos'); BALG.freqa[a.nome]=bF+'\n\n'+bA;
            return [E(a.nome),E(a.turma),a.aulas,marca(a.faltas,bF),marca(a.atrasos,bA),a.freq<75?'<span class="rl-red">'+a.freq+'%</span>':barraP(a.freq)]; }),L10.map(function(a){ return [a.nome,a.turma,a.aulas,a.faltas,a.atrasos,a.freq]; }),true));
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
        +tabela('atencao',[['Aluno'],['Turma'],['Motivos'],['Alertas','n'],['Média','n'],['Faltas','n']],L5.map(function(x){ return [E(x.a.nome),E(x.a.turma),'<span style="white-space:normal">'+E(x.m.join(' · '))+'</span>',x.m.length,f1(x.a.med),x.a.faltas||0]; }),L5.map(function(x){ return [x.a.nome,x.a.turma,x.m.join(' · '),x.m.length,x.a.med==null?'':f1(x.a.med),x.a.faltas||0]; }));
    }
    else if(id==='evasao'){ h=evasaoTabelas(F,ctx); }
    else if(id==='engaj'&&USO){
      var b=bimSel(), g0=usoGrupos(A);
      h='<p class="rl-dim">Dias em que o aluno abriu o app no <b>'+b+'º bimestre</b>'+(PER?'':' (o atual). Para ver outro, escolha o período lá em cima')+'.</p>'
        +tabela('engaj',[['Situação'],['Alunos','n'],['%']],g0.map(function(g){ return [E(g.n),g.bal?marca(g.A.length,g.bal):0,barraP(pc(g.A.length,A.length)||0)]; }),g0.map(function(g){ return [g.n,g.A.length,pc(g.A.length,A.length)||0]; }));
      var bims=PER?[b]:seq(), tot=function(a){ return seq().reduce(function(t,i){ return t+a.uso[i]; },0); }, vale=function(a){ return PER?a.uso[b]:tot(a); };
      DEF.engaj2=PER?'Dias no '+b+'º bim.':'Dias no ano';
      var L7=A.slice().sort(function(x,y){ return vale(x)-vale(y)||az(x.nome,y.nome); });
      var cab=[['Aluno'],['Turma'],['Último acesso']].concat(bims.map(function(i){ return [PER?'Dias no '+i+'º bim.':i+'º bim.','n']; })).concat(PER?[]:[['Dias no ano','n']]).concat([['Simulados feitos','n'],['Avisos lidos','n']]);
      var linha=function(a,html){ var d=dias(a.ultimo_acesso); return [html?E(a.nome):a.nome,html?E(a.turma):a.turma,!a.entrou?(html?'<span class="rl-red">nunca entrou</span>':'nunca entrou'):(d==null?(html?'–':''):(html?(d===0?'hoje':'há '+d+' dia'+(d===1?'':'s')):d+' dias'))]
        .concat(bims.map(function(i){ return a.uso[i]; })).concat(PER?[]:[tot(a)]).concat([+a.sim_feitos||0,(+a.avisos_lidos||0)+' de '+(+a.avisos||0)]); };
      h+='<div class="rl-h">Por aluno</div>'+tabela('engaj2',cab,L7.map(function(a){ return linha(a,true); }),L7.map(function(a){ return linha(a,false); }));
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
      h=FAM_EXPL+tabela('familia',[['Turma'],['Alunos','n'],['Com família no app','n'],['Responsável cadastrado, mas não entrou','n'],['Sem responsável cadastrado','n']],g7.map(function(x){ return x.h; }),g7.map(function(x){ return x.c; }));
      var pend=A.filter(function(a){ return +a.resp_entraram===0; });
      h+='<div class="rl-h">Alunos sem família no app</div>'+tabela('familia2',[['Aluno'],['Turma'],['Situação']],pend.map(function(a){ return [E(a.nome),E(a.turma),+a.resp===0?'sem responsável cadastrado':'convite do responsável não usado']; }),pend.map(function(a){ return [a.nome,a.turma,+a.resp===0?'sem responsável cadastrado':'convite do responsável não usado']; }));
    }
    else if(id==='aniv'){
      var todos=ctx.mes==='todos', mes=todos?0:+(ctx.mes||new Date().getMonth()+1), hoje=new Date();
      var MM=function(a){ return +String(a.nascimento).split('-')[1]; }, DD=function(a){ return +String(a.nascimento).split('-')[2]; }, Mn=function(m){ return MESES[m-1][0].toUpperCase()+MESES[m-1].slice(1); };
      var faz=function(a){ return (a.idade+(hoje.getMonth()+1<MM(a)||(hoje.getMonth()+1===MM(a)&&hoje.getDate()<DD(a))?1:0))+' anos'; };
      var L8=A.filter(function(a){ return a.nascimento&&(todos||MM(a)===mes); }).sort(function(x,y){ return MM(x)-MM(y)||DD(x)-DD(y)||x.nome.localeCompare(y.nome,'pt'); });
      h='<div class="rl-f"><select data-rlmes><option value="todos"'+(todos?' selected':'')+'>Todos os meses</option>'+MESES.map(function(m,i){ return '<option value="'+(i+1)+'"'+(i+1===mes?' selected':'')+'>'+Mn(i+1)+'</option>'; }).join('')+'</select></div>'
        +tabela('aniv',(todos?[['Mês']]:[]).concat([['Dia','n'],['Aluno'],['Turma'],['Faz','n']]),L8.map(function(a){ return (todos?[Mn(MM(a))]:[]).concat([DD(a),E(a.nome),E(a.turma),faz(a)]); }),
          L8.map(function(a){ return (todos?[Mn(MM(a))]:[]).concat([DD(a),a.nome,a.turma,dm(a.nascimento)]); }));
      if(ctx.modo==='graf'){ var porMes=MESES.map(function(m,i){ return A.filter(function(a){ return a.nascimento&&MM(a)===i+1; }).sort(function(x,y){ return DD(x)-DD(y)||az(x.nome,y.nome); }); });
        var max=Math.max.apply(null,porMes.map(function(l){ return l.length; }).concat([1]));
        var g=cartao('🎂 Aniversariantes por mês (toque no mês para ver os nomes)','<div class="rl-bl rl-cab"><span>Mês</span><span></span><b>Alunos</b></div>'+porMes.map(function(l,i){ if(!todos&&i+1!==mes) return '';
          return linhaNomes('mes-'+(i+1),Mn(i+1),l.length,max,'#257de0',l.map(function(a){ return 'Dia '+DD(a)+' · '+a.nome+' ('+a.turma+')'; })); }).join(''));
        h=h.slice(0,h.indexOf('</div>')+6)+g+h.slice(h.indexOf('</div>')+6); }
    }
    return h;
  }

  // ---------------- 📈 GRÁFICOS (um para cada tabela do relatório) ----------------
  function num(v){ if(v==null) return null; var s=String(v).replace(/<[^>]+>/g,'').replace('%','').replace(/\./g,'').replace(',','.').trim(); if(s===''||s==='–') return null; var n=+s; return isNaN(n)?null:n; }
  function corG(v,pct){ var v10=pct?v/10:v; return v10>=7?'#0a8f1f':(v10>=6?'#e39b00':'#dc3c3d'); }
  function virg(v){ return String(Math.round(v*10)/10).replace('.',','); }
  function cartao(tit,corpo){ return '<div class="rl-gc"><div class="rl-h">'+tit+'</div>'+corpo+'</div>'; }
  function barras(tit,linhas,chave,cabNome,cabValor){ // linhas: [{r:rótulo,v:valor,s:detalhe}]
    if(!linhas.length) return '';
    var max=Math.max.apply(null,linhas.map(function(x){ return x.v; }).concat([1])), pct=linhas.pct, escala10=!pct&&max<=10&&linhas.nota;
    var lim=escala10?10:(pct?100:max);
    var corpo='<div class="rl-bl rl-cab"><span>'+E(cabNome||'')+'</span><span></span><b>'+E(cabValor||'')+'</b></div>'
      +linhas.map(function(x){ return '<div class="rl-bl'+(x.bal?' rl-nm':'')+'" data-bal="'+E(x.bal||x.r+' · '+(cabValor||'valor')+': '+(linhas.nota?f1:virg)(x.v)+(pct?'%':''))+'"><span>'+E(x.r)+'</span><span class="rl-tr"><i style="width:'+(x.v?Math.max(2,Math.min(100,100*x.v/lim)):0)+'%;background:'+(escala10||pct?corG(x.v,pct):'#257de0')+'"></i></span><b>'+(linhas.nota?f1:virg)(x.v)+(pct?'%':'')+'</b></div>'+(x.s?'<div class="rl-sub">'+E(x.s)+'</div>':''); }).join('');
    return linhas.length>10||/^freq/.test(chave)?sanfona('g-'+chave,'rl-gc',tit+' <span class="rl-dim">('+linhas.length+')</span>',corpo):cartao(tit,corpo);
  }
  function rosca(tit,partes,centro,sub,um1,varios){ // partes: [{n:nome,v:quantidade,c:cor}]
    var tot=partes.reduce(function(a,x){ return a+x.v; },0); if(!tot) return '';
    var R=48, C=2*Math.PI*R, ini=0, um=partes.filter(function(x){ return x.v>0; }).length===1;
    var arcos=partes.map(function(x){ if(!x.v) return ''; var len=C*x.v/tot, a='<circle cx="64" cy="64" r="'+R+'" fill="none" stroke="'+x.c+'" stroke-width="22" stroke-dasharray="'+Math.max(1,len-(um?0:2)).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-ini).toFixed(2)+'" transform="rotate(-90 64 64)"><title>'+E(x.n)+': '+x.v+' ('+Math.round(100*x.v/tot)+'%)</title></circle>'; ini+=len; return a; }).join('');
    return cartao(tit,'<div class="rl-rosca"><svg viewBox="0 0 128 128" role="img" aria-label="'+E(tit)+'">'+arcos+'<text x="64" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="currentColor">'+centro+'</text><text x="64" y="81" text-anchor="middle" font-size="10" fill="currentColor" opacity=".7">'+E(sub)+'</text></svg>'
      +'<div class="rl-rl">'+partes.map(function(x){ return '<div'+(x.bal?' class="rl-nm" data-bal="'+E(x.bal)+'"':'')+'><i style="background:'+x.c+'"></i><span>'+E(x.n)+'</span><b>'+x.v+' '+(x.v===1?(um1||'aluno'):(varios||'alunos'))+' <span class="rl-dim">('+Math.round(100*x.v/tot)+'%)</span></b></div>'; }).join('')+'</div></div>');
  }
  function roscaMedias(A){ var com=A.filter(function(a){ return a.med!=null; }), g=[[],[],[],[],[]];
    com.forEach(function(a){ g[quarto(a.med)].push(a); });
    var bal=g.map(function(l,i){ return l.length?QF[i][0]+' ('+l.length+'):\n'+l.map(function(a){ return a.nome+': '+f1(a.med); }).sort(az).join('\n'):''; });
    return rosca('📊 Por notas (0 a 100, em cinco partes)',QF.map(function(f,i){ return {n:f[0],v:g[i].length,c:f[2],bal:bal[i]}; }).reverse(),f1(media(com.map(function(a){ return a.med; }))),'média'); }
  function roscaPresenca(A){ var au=A.reduce(function(s,a){ return s+(a.aulas||0); },0), fa=A.reduce(function(s,a){ return s+(a.faltas||0); },0);
    return au?rosca('✅ Frequência',[{n:'Presenças',v:au-fa,c:'#0a8f1f'},{n:'Faltas',v:fa,c:'#dc3c3d'}],Math.round(100*(au-fa)/au)+'%','frequência','aula','aulas'):''; }
  function roscaUso(A){
    if(USO){ var g=usoGrupos(A), usaram=A.length-g[3].A.length;
      return rosca('📱 Uso do app no '+bimSel()+'º bimestre',g.map(function(x){ return {n:x.n,v:x.A.length,c:x.c,bal:x.bal}; }),Math.round(100*usaram/(A.length||1))+'%','usaram'); }
    var c=[0,0,0,0]; A.forEach(function(a){ var d=dias(a.ultimo_acesso); c[!a.entrou?3:(d==null||d>30?2:(d>7?1:0))]++; });
    return rosca('📱 Uso do app',[{n:'Até 7 dias',v:c[0],c:'#0a8f1f'},{n:'8 a 30 dias',v:c[1],c:'#257de0'},{n:'Mais de 30 dias',v:c[2],c:'#e39b00'},{n:'Nunca entrou',v:c[3],c:'#9aa3b2'}],Math.round(100*(A.length-c[3])/(A.length||1))+'%','já entraram'); }
  function roscaFamilia(A){ var ok=A.filter(function(a){ return +a.resp_entraram>0; }).length, sem=A.filter(function(a){ return +a.resp===0&&!(+a.resp_entraram>0); }).length;
    return rosca('👨‍👩‍👧 Famílias no app',[{n:'Responsável usa o app',v:ok,c:'#0a8f1f'},{n:'Responsável nunca entrou',v:A.length-ok-sem,c:'#e39b00'},{n:'Sem responsável cadastrado',v:sem,c:'#dc3c3d'}],Math.round(100*ok/(A.length||1))+'%','no app'); }
  function curva(p){ // linha suave que passa pelos pontos
    var d='M'+p[0][0].toFixed(1)+','+p[0][1].toFixed(1);
    for(var i=0;i<p.length-1;i++){ var a=p[i], b=p[i+1], m=(a[0]+b[0])/2; d+=' C'+m.toFixed(1)+','+a[1].toFixed(1)+' '+m.toFixed(1)+','+b[1].toFixed(1)+' '+b[0].toFixed(1)+','+b[1].toFixed(1); }
    return d;
  }
  function linhaG(tit,xs,vals){ // linha grande da média, escala 0–10
    var W=640,H=190,L=34,B=30,T=22,R=24, dx=xs.length>1?(W-L-R)/(xs.length-1):0, pts=[];
    function px(i){ return L+i*dx; } function py(v){ return T+(H-T-B)*(1-v/10); }
    var s='<svg viewBox="0 0 '+W+' '+H+'" class="rl-g" role="img" aria-label="'+E(tit)+'">';
    [0,2,4,6,8,10].forEach(function(g){ s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+py(g)+'" y2="'+py(g)+'" stroke="currentColor" stroke-opacity="'+(g===6?.35:.1)+'"'+(g===6?' stroke-dasharray="4 3"':'')+'/><text x="'+(L-6)+'" y="'+(py(g)+4)+'" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">'+g+'</text>'; });
    vals.forEach(function(v,i){ s+='<text x="'+px(i)+'" y="'+(H-B+18)+'" text-anchor="'+(i===0?'start':(i===xs.length-1?'end':'middle'))+'" font-size="11" fill="currentColor" opacity=".8">'+E(String(xs[i]).slice(0,14))+'</text>'; if(v!=null) pts.push([px(i),py(v),v]); });
    if(pts.length>1) s+='<path d="'+curva(pts)+' L'+pts[pts.length-1][0].toFixed(1)+','+py(0)+' L'+pts[0][0].toFixed(1)+','+py(0)+' Z" fill="#257de0" fill-opacity=".12"/><path d="'+curva(pts)+'" fill="none" stroke="#257de0" stroke-width="3"/>';
    pts.forEach(function(p){ s+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="5" fill="#257de0" stroke="#fff" stroke-width="2"/><text x="'+p[0].toFixed(1)+'" y="'+(p[1]-10).toFixed(1)+'" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">'+f1(p[2])+'</text>'; });
    return cartao(tit,s+'</svg>');
  }
  function mini(nome,v){ var tem=v.filter(function(x){ return x!=null; }); if(!tem.length) return '';
    var ult=tem[tem.length-1], d=tem.length>1?Math.round((ult-tem[tem.length-2])*10)/10:null, min=Math.max(0,Math.min.apply(null,tem)-1), max=Math.min(10,Math.max.apply(null,tem)+1);
    var pts=[]; v.forEach(function(x,i){ if(x!=null) pts.push([6+(v.length>1?i*(188/(v.length-1)):94),40-36*(x-min)/((max-min)||1)]); });
    return '<div class="rl-gc"><div class="rl-dim"><b style="font-size:.86rem">'+E(nome)+'</b></div><div><b>'+f1(ult)+'</b> '+(d==null?'':(d>0?'<span class="rl-sobe">▲ +'+f1(d)+'</span>':(d<0?'<span class="rl-desce">▼ −'+f1(-d)+'</span>':'<span class="rl-dim">● igual</span>')))+'</div>'
      +'<svg viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true">'+(pts.length>1?'<path d="'+curva(pts)+'" fill="none" stroke="'+corG(ult)+'" stroke-width="2.5" vector-effect="non-scaling-stroke"/>':'')+'</svg></div>';
  }
  function evolucao(N,tit,porMat){ // N: [{materia,avaliacao,v}]
    var xs=[]; N.forEach(function(n){ if(xs.indexOf(n.avaliacao)<0) xs.push(n.avaliacao); });
    xs.sort(function(a,b){ return a.localeCompare(b,'pt',{numeric:true}); });
    if(xs.length<2) return '';
    function serie(lista){ return xs.map(function(x){ return media(lista.filter(function(n){ return n.avaliacao===x; }).map(function(n){ return n.v; })); }); }
    var h=linhaG(tit,xs,serie(N));
    if(porMat){ var mats=[]; N.forEach(function(n){ if(mats.indexOf(n.materia)<0) mats.push(n.materia); });
      var l=mats.map(function(m){ var v=serie(N.filter(function(n){ return n.materia===m; })), t=v.filter(function(x){ return x!=null; }); return {n:m,v:v,u:t.length?t[t.length-1]:-1}; });
      l.sort(function(a,b){ var n=a.n.localeCompare(b.n,'pt',{sensitivity:'base'}); return ORD==='za'?-n:(ORD==='maior'?b.u-a.u||n:(ORD==='menor'?a.u-b.u||n:n)); });
      h+='<div class="rl-h">Por matéria (a última nota e quanto mudou)</div><div class="rl-mini">'+l.map(function(x){ return mini(x.n,x.v); }).join('')+'</div>'; }
    return h;
  }
  // 07/12/2026: na Visão geral, um gráfico para cada item: aluno, bimestre, disciplina, idade, notas e turma
  function porItem(F){ var A=F.A, N=F.N, com=A.filter(function(a){ return a.med!=null; });
    if(!com.length) return '';
    function ordena(l,padrao){ var o=ORD||padrao; return l.sort(function(a,b){ if(o==='az') return az(a.n,b.n); if(o==='za') return az(b.n,a.n); if(o==='maior'||o==='menor') return (o==='maior'?b.m-a.m:a.m-b.m)||az(a.n,b.n); return az(a.k||a.n,b.k||b.n); }); }
    function medDe(l){ return media(l.map(function(x){ return x.v; }))||0; }
    function porAluno(ns){ var o={}; ns.forEach(function(n){ var k=n.aluno.id; (o[k]=o[k]||{t:n.aluno.nome,l:[]}).l.push(n.v); }); return Object.keys(o).map(function(k){ return {t:o[k].t,v:media(o[k].l)}; }); }
    function porNota(ch){ var o={}; N.forEach(function(n){ var k=ch(n); (o[k]=o[k]||[]).push(n); }); return Object.keys(o).map(function(k){ var it=porAluno(o[k]); return {n:k,m:medDe(it),itens:it}; }); }
    function porGrupo(ch){ var o={}; com.forEach(function(a){ var k=ch(a); (o[k]=o[k]||[]).push({t:a.nome,v:a.med}); }); return Object.keys(o).map(function(k){ return {n:k,m:medDe(o[k]),itens:o[k]}; }); }
    // aluno: em cada quadro, as matérias dele
    var als=ordena(com.map(function(a){ var o={}; N.forEach(function(n){ if(n.aluno===a) (o[n.materia]=o[n.materia]||[]).push(n.v); });
      return {n:a.nome,m:a.med,itens:Object.keys(o).map(function(m){ return {t:m,v:media(o[m])}; })}; }),'maior');
    var corpoA='<p class="rl-dim" style="margin:0 0 6px">Em cada aluno, os números são as matérias dele em cada parte.</p>'+quadros('Aluno',als,'matéria','matérias');
    var hA=als.length>10?sanfona('g-vg-aluno','rl-gc','👤 Por aluno <span class="rl-dim">('+als.length+')</span>',corpoA):cartao('👤 Por aluno',corpoA);
    var hB=evolucao(N,'🗓️ Por bimestre (evolução da média)',false)||cartao('🗓️ Por bimestre',quadros('Bimestre',ordena(porNota(function(n){ return n.avaliacao; })),'aluno','alunos'));
    var hD=cartao('📚 Por disciplina',quadros('Disciplina',ordena(porNota(function(n){ return n.materia; })),'aluno','alunos'));
    var ida=porGrupo(function(a){ return a.idade==null?'Sem data':(a.idade<=14?'Até 14 anos':(a.idade>=19?'19 ou mais':a.idade+' anos')); });
    ida.forEach(function(g){ g.k=/^Sem/.test(g.n)?'z':(/^Até/.test(g.n)?'0':g.n); });
    var hI=cartao('🎂 Por idade',quadros('Idade',ordena(ida),'aluno','alunos'));
    var hT=cartao('🏷️ Por turma',quadros('Turma',ordena(porGrupo(function(a){ return a.turma; })),'aluno','alunos'));
    return hA+hB+hD+hI+'<div class="rl-grade">'+roscaMedias(A)+'</div>'+hT;
  }
  function graficos(aba,F,ctx){
    var h='', A=F.A, roscas='';
    if(aba==='evasao') return evasaoGraficos(F,ctx);
    if(aba==='geral'){ var com=A.filter(function(a){ return a.med!=null; }), au=A.reduce(function(s,a){ return s+(a.aulas||0); },0), fa=A.reduce(function(s,a){ return s+(a.faltas||0); },0);
      h+='<div class="rl-k"><div><b>'+A.length+'</b>alunos</div><div class="vd"><b>'+f1(media(com.map(function(a){ return a.med; })))+'</b>média das notas</div><div class="vm"><b>'+com.filter(function(a){ return a.med<6; }).length+'</b>com média abaixo de 6</div><div class="am"><b>'+(au?Math.round(100*(au-fa)/au)+'%':'–')+'</b>frequência</div></div>';
      roscas=roscaPresenca(A)+roscaUso(A); }
    else if(aba==='medias') roscas=roscaMedias(A);
    else if(aba==='freq') roscas=roscaPresenca(A);
    else if(aba==='engaj') roscas=roscaUso(A);
    else if(aba==='familia') roscas=roscaFamilia(A);
    if(roscas) h+='<div class="rl-grade">'+roscas+'</div>';
    if(aba==='familia') h+=famCartao(A);
    if(aba==='engaj'&&USO&&A.length){ var m4=seq().map(function(i){ return {r:i+'º bimestre',v:Math.round(media(A.map(function(a){ return a.uso[i]; }))*10)/10}; }).filter(function(x){ return x.v>0; });
      h+=barras('🗓️ Dias de uso por bimestre (média por aluno)',m4,'usobim','Bimestre','Dias'); }
    if(aba==='geral') h+=porItem(F);
    Object.keys(CSV).forEach(function(id){ var L=CSV[id]; if(!L||L.length<2) return; var cab=L[0], rows=L.slice(1);
      if(id==='notas'||id==='engaj') return;   // já estão nas roscas
      if(id==='aniv'||(id==='geral'&&!MED)) return;
      var ci=colNome(cab,rows), vi=colDe(id,cab,rows);
      if(vi<0){ for(var j=0;j<cab.length;j++){ if(j!==ci&&cab[j]!=='#'&&rows.filter(function(r){ return num(r[j])!=null; }).length>=Math.max(1,rows.length/2)){ vi=j; break; } } }
      if(vi<0||vi===ci) return;
      var cm=id==='atencao'?cab.indexOf('Motivos'):-1, lin=rows.map(function(r){ return {r:r[ci],v:num(r[vi]),s:cm>=0?r[cm]:'',bal:BALG[id]&&BALG[id][r[ci]]}; }).filter(function(x){ return x.v!=null; });
      lin.pct=/%|frequ|presen|acerto|leram|fizeram/i.test(cab[vi])&&!/^(Já|Usaram)/.test(cab[vi])||rows.some(function(r){ return /%/.test(String(r[vi])); });
      var tv=cab[vi]==='Alertas'?'Nº de alertas':cab[vi];
      lin.nota=/média/i.test(cab[vi]);
      var NM={freq:'🏷️ Por turma',freqd:'📚 Por disciplina',freqa:'👤 Por aluno',top:'🏆 Maiores médias',bot:'🆘 Menores médias',rank:'📋 Classificação completa'};
      h+=barras((NM[id]?NM[id]+(cab[vi]==='Média'?'':' · '+tv):tv+' por '+String(cab[ci]).toLowerCase()),lin,id,cab[ci],tv);
    });
    return h||'<div class="rl-dim" style="padding:6px 2px">Sem dados para gráfico com estes filtros.</div>';
  }
  // 07/12/2026: balão explicando cada botão, filtro, cartão e sanfona
  var BAL_ABA={geral:'Os principais números da escola ou das suas turmas.',turma:'Compara as turmas: média, faltas, presença e uso do app.',curso:'Junta as turmas do mesmo curso para comparar.',disc:'Compara as matérias: média, alunos abaixo de 6 e faltas.',idade:'Resultados separados pela idade dos alunos.',notas:'Faixas de média, maiores e menores médias e a classificação.',freq:'Presença, faltas e atrasos por turma, matéria e aluno.',atencao:'Alunos com algum sinal de alerta e quais são os motivos.',engaj:'Quem está usando o app e há quanto tempo não entra.',familia:'Quantos alunos têm um responsável usando o app.',medias:'As médias de cada curso: por aluno, bimestre, disciplina, idade, notas e turma.',aniv:'Aniversariantes de um mês ou do ano todo.',evasao:'Alunos que podem estar se afastando da escola, em tabela e em gráfico.'};
  var BAL_ORD={'':'A ordem normal de cada relação.',az:'Ordem alfabética, de A a Z.',za:'Ordem alfabética invertida, de Z a A.',maior:'Do maior número para o menor, no que está escolhido em Analisar.',menor:'Do menor número para o maior, no que está escolhido em Analisar.'};
  // 07/12/2026: o que cada gráfico mostra (aparece no balão do título)
  function explicaMedia(t){   // as linhas de Média de notas
    if(/Todos os cursos/.test(t)) return 'A média de todos os cursos juntos. Toque para abrir.';
    if(/· média/.test(t)) return 'A média deste curso. Toque para abrir os detalhes.';
    if(/Por aluno/.test(t)) return 'Os alunos do curso, da maior para a menor média, com a posição de cada um.';
    if(/(bi|tri|se)mestre/i.test(t)) return 'A média do curso em cada bimestre.';
    if(/disciplina/i.test(t) && !/Boletim/.test(t)) return 'A média em cada matéria e quantos alunos estão abaixo de 6.';
    if(/idade/i.test(t)) return 'A média por idade dos alunos e quem está acima da idade da série.';
    if(/Por notas/.test(t)) return 'Os alunos separados em cinco partes da nota, e o boletim.';
    if(/Boletim/.test(t)) return 'A média de cada aluno em cada matéria; em vermelho, abaixo de 6.';
    if(/Por turma/.test(t)) return 'A média de cada turma do curso e quantos estão abaixo de 6.';
    return 'Toque para abrir ou fechar.';
  }
  function explica(t,aba,modo){
    if(aba==='evasao'){
      if(/Resumo/.test(t)) return 'Quantos alunos estão em cada nível de risco. Pare no número para ver os nomes.';
      if(/Ver a lista/.test(t)) return 'A relação completa, em tabela, com o botão do PDF. Toque para abrir.';
      if(/turma/i.test(t)) return 'Quantos alunos de cada turma têm sinais de afastamento.';
      if(/Sinais/.test(t)) return 'O que mais aparece entre os alunos com risco. Toque numa linha para ver os nomes.';
      if(/alto ou médio/.test(t)) return 'Quem precisa de atenção primeiro. A barra maior tem mais sinais. Toque no nome para ver os motivos.';
      if(/aluno/i.test(t)) return 'Cada aluno com sinais, do maior para o menor risco, com os motivos.';
      return 'De cada 100 alunos, quantos têm risco alto ou médio. Pare numa linha da legenda para ver os nomes.';
    }
    var nomes=' Pare o mouse num número para ver os nomes e as notas.';
    if(/Ver a lista/.test(t)) return 'A relação completa, em tabela, com o botão do PDF. Toque para abrir.';
    if(/Resumo por turma/.test(t)) return 'Uma linha por turma: alunos, uso do app, média, simulados, avisos, faltas e presença.';
    if(/sem família no app/i.test(t)) return 'Os alunos cujo responsável ainda não usa o app, e o motivo.';
    if(/idade esperada|acima da idade/.test(t)) return 'Alunos 2 anos ou mais acima da idade normal para a série.';
    if(aba==='engaj'&&/Por aluno/.test(t)) return 'O último acesso de cada aluno, os dias de uso em cada bimestre, simulados feitos e avisos lidos.';
    if(/Quem está em cada situação/.test(t)) return 'Os alunos separados pela situação do responsável no app. Toque numa linha para ver os nomes.';
    if(/Famílias/.test(t)) return 'De cada 100 alunos, quantos têm pai, mãe ou responsável usando o app. Pare numa linha da legenda para ver a quantidade.';
    if(/Aniversariantes/.test(t)) return 'Quantos alunos fazem aniversário em cada mês. Toque no mês para ver o dia e o nome.';
    if(/alertas/i.test(t)) return 'Quantos sinais de alerta cada aluno tem (nota, falta, uso do app, avisos). Os motivos aparecem embaixo da barra.';
    if(/Maiores médias/.test(t)) return 'Os 10 alunos com as maiores médias, de 0 a 10.';
    if(/Menores médias/.test(t)) return 'Os 10 alunos com as menores médias: quem mais precisa de ajuda.';
    if(aba==='freq'){
      if(/Por turma/.test(t)) return 'A frequência de cada turma. Pare numa linha para ver quem faltou ou se atrasou.';
      if(/Por disciplina/.test(t)) return 'A frequência em cada matéria. Pare numa linha para ver quem faltou ou se atrasou.';
      if(/Por aluno/.test(t)) return 'A frequência de cada aluno, da menor para a maior. Pare numa linha para ver as faltas por matéria.';
    }
    if(modo!=='graf'&&aba!=='freq'&&/^\W*Por /.test(t)) return t.replace(/^[^0-9A-Za-zÀ-ÿ]+/,'')+': os números em tabela, com o botão do PDF.';
    if(/Frequência/.test(t)) return 'De todas as aulas dadas, a parte verde é presença e a vermelha é falta. O número do meio é a frequência.';
    if(/Dias de uso por bimestre/.test(t)) return 'Em média, em quantos dias cada aluno abriu o app em cada bimestre.';
    if(/Uso do app no/.test(t)) return 'Quantos dias cada aluno abriu o app no bimestre. Pare numa linha da legenda para ver os nomes.';
    if(/Uso do app/.test(t)) return 'Quando cada aluno entrou no app pela última vez: até 7 dias, de 8 a 30, mais de 30 ou nunca.';
    if(/Por aluno/.test(t)) return 'Cada linha é um aluno. Os números mostram quantas matérias dele estão em cada parte da nota. Pare no número para ver quais.';
    if(/(bi|tri|se)mestre|Evolução/i.test(t)) return 'A média em cada bimestre, de 0 a 10. Linha subindo: as notas melhoraram. A linha tracejada marca o 6.';
    if(/Por disciplina/.test(t)) return 'Em cada matéria, quantos alunos estão em cada parte da nota (de 0 a 100).'+nomes;
    if(/Por idade/.test(t)) return 'Em cada idade, quantos alunos estão em cada parte da nota (de 0 a 100).'+nomes;
    if(/Por notas|por média/i.test(t)) return 'Quantos alunos estão em cada parte da nota (média geral, de 0 a 100). Pare numa linha da legenda para ver os nomes.';
    if(/Por turma/.test(t)) return 'Em cada turma, quantos alunos estão em cada parte da nota (de 0 a 100).'+nomes;
    var m=/^(.*?) por (.*?)(\s*\(\d+\))?$/.exec(t.replace(/^[^0-9A-Za-zÀ-ÿ]+/,''));
    if(m) return 'Compara "'+m[1]+'" de cada '+m[2]+'. A barra maior é o maior número.';
    return 'Gráfico: '+t.replace(/\s*\(\d+\)$/,'')+'.';
  }
  function baloes(el){
    el.classList.add('rl-raiz');
    var poe=function(sel,f){ [].forEach.call(el.querySelectorAll(sel),function(x){ var t=typeof f==='function'?f(x):f; if(t){ x.setAttribute('data-bal',t); if(/painel/.test(location.pathname)) x.title=t; else x.removeAttribute('title'); } }); };
    poe('[data-rlaba]',function(x){ return BAL_ABA[x.getAttribute('data-rlaba')]; });
    poe('[data-rlord]',function(x){ return BAL_ORD[x.getAttribute('data-rlord')]; });
    poe('[data-rlmodo="tab"]','Mostra em tabelas, que podem virar PDF.'); poe('[data-rlmodo="graf"]','Mostra em cartões e gráficos.');
    poe('[data-rlesc]','Escolha o colégio inteiro, um curso ou uma turma.'); poe('[data-rldisc]','Escolha uma matéria ou todas.');
    poe('[data-rlper]','Escolha o bimestre: vale para as notas e para o uso do app. Faltas contam o ano todo.');
    poe('[data-rlmed]','Escolha o que quer analisar: média, faltas, presença, alunos abaixo de 6…');
    poe('[data-rlmes]','Escolha um mês ou todos os meses.'); poe('[data-rlevd]','Escolha quantos dias para trás olhar os sinais.'); poe('[data-rlcsv]','Abre esta relação em PDF para ver, imprimir ou enviar.');
    poe('summary:not(.rl-bl)','Toque para abrir ou recolher.'); poe('.rl-md>summary','Toque para abrir ou fechar.'); poe('summary.rl-bl','Toque para ver os nomes.');
    poe('.rl-k>div',function(x){ var t=x.textContent; return /com risco alto/.test(t)?'Muitos sinais juntos: conversar logo com o aluno e a família.':/com risco/.test(t)?'Alguns sinais de afastamento.':/sem nenhum sinal/.test(t)?'Alunos sem sinais de afastamento no período.':/abaixo de 6/.test(t)?'Alunos cuja média está abaixo de 6.':/média das notas/.test(t)?'Média de todas as notas, de 0 a 10.':/abaixo de 75/.test(t)?'Alunos com presença menor que 75%.':/presença|frequência/.test(t)?'De cada 100 aulas, em quantas o aluno esteve.':/faltas/.test(t)?'Total de faltas registradas na chamada.':/sem chamada/.test(t)?'Alunos que ainda não têm chamada liberada.':/alunos/.test(t)?'Quantidade de alunos neste filtro.':'Número resumido deste filtro.'; });
    // todo título (tabela ou gráfico, aberto ou em sanfona) ganha o balão
    poe('.rl-h,details>summary:not(.rl-bl)',function(x){ x.classList.add('rl-ajuda'); var st=el._rl||{}; return x.matches('.rl-md>summary')?explicaMedia(x.textContent):explica(x.textContent,st.aba,st.modo); });
    poe('.rl-mini>.rl-gc','Última nota da matéria e quanto mudou em relação ao período anterior.');
    poe('th',function(x){ var t=x.textContent; return {'Média':'Média das notas, de 0 a 10.','Média das notas':'Média das notas, de 0 a 10.','Alertas':'Quantos sinais de alerta o aluno tem.','Abaixo de 6':'Alunos com média abaixo de 6.','Presença':'Percentual de aulas em que esteve.','Faltas':'Faltas registradas na chamada.','Já entraram':'Alunos que já entraram no app.','Leram os avisos':'Percentual de avisos lidos.','#':'Posição na classificação.','Pontos':'Soma dos sinais: 6 ou mais é risco alto, de 3 a 5 é médio.'}[t]||'Coluna: '+t; });
  }
  window.BDGraficos={ evolucaoAluno:function(lista){ // lista de notas oficiais do aluno: {materia,avaliacao,nota,nota_max}
    return evolucao((lista||[]).map(function(n){ return {materia:n.materia,avaliacao:n.avaliacao,v:+n.nota/(+n.nota_max||10)*10}; }),'📈 Evolução das notas',true).replace('<div class="rl-h">📈','<div class="rl-h" data-bal="A média do aluno em cada bimestre, de 0 a 10. Linha subindo: melhorou. A linha tracejada marca o 6.">📈'); } };

  // desenha tudo dentro de el; o estado (aba, filtros) fica guardado no próprio elemento
  window.BDRelatorios={ desenhar:function(el,D,nomeEscola){
    css();
    var P=prepara(D), st=el._rl||(el._rl={aba:'geral',esc:'*',disc:'',mes:0,modo:'graf',ord:'',per:'',med:'',evd:30});
    st.ev=D.evasao||null; if(!st.evd) st.evd=30;
    var cursos=[]; P.A.forEach(function(a){ if(a.curso!=='Sem curso'&&cursos.indexOf(a.curso)<0) cursos.push(a.curso); }); cursos.sort(function(x,y){ return x.localeCompare(y,'pt',{numeric:true}); });
    var mats=[]; P.N.concat(P.S).forEach(function(n){ if(mats.indexOf(n.materia)<0) mats.push(n.materia); }); mats.sort();
    var pers=[]; P.N.forEach(function(n){ if(pers.indexOf(n.avaliacao)<0) pers.push(n.avaliacao); }); pers.sort(function(x,y){ return x.localeCompare(y,'pt',{numeric:true}); });
    var F=filtra(P,st.esc,st.disc,st.per);
    var h='<div class="rl-modo"><button type="button" data-rlmodo="tab"'+(st.modo!=='graf'?' class="on"':'')+'>📋 Tabelas</button><button type="button" data-rlmodo="graf"'+(st.modo==='graf'?' class="on"':'')+'>📈 Gráficos</button></div>'
      +'<div class="rl-f"><select data-rlesc><option value="*">🏫 Colégio inteiro</option>'
      +(cursos.length?'<optgroup label="Curso">'+cursos.map(function(c){ return '<option value="c:'+E(c)+'"'+(st.esc==='c:'+c?' selected':'')+'>🎓 '+E(c)+'</option>'; }).join('')+'</optgroup>':'')
      +'<optgroup label="Turma">'+(D.turmas||[]).map(function(t){ return '<option value="t:'+t.id+'"'+(st.esc==='t:'+t.id?' selected':'')+'>🏷️ '+E(t.nome)+'</option>'; }).join('')+'</optgroup></select>'
      +'<select data-rldisc><option value="">📚 Todas as disciplinas</option>'+mats.map(function(m){ return '<option'+(st.disc===m?' selected':'')+'>'+E(m)+'</option>'; }).join('')+'</select><select data-rlper><option value="">🗓️ Todos os períodos</option>'+pers.map(function(m){ return '<option'+(st.per===m?' selected':'')+'>'+E(m)+'</option>'; }).join('')+'</select></div>'
      +'<div class="rl-lay"><div class="rl-cols"><div class="rl-abas">'+ABAS.map(function(a){ return '<button type="button" data-rlaba="'+a[0]+'"'+(st.aba===a[0]?' class="on"':'')+'>'+a[1]+'</button>'; }).join('')+'</div><div class="rl-col">'
    CSV={}; BALG={}; PER=st.per||''; ORD=st.ord||''; MED=st.med||''; ABERTO=st.ab||(st.ab={});
    var corpo=abas(st.aba,P,F,st);
    // o que dá para analisar nesta tela: as colunas com números
    var meds=[]; Object.keys(CSV).forEach(function(id){ var L=CSV[id]; if(id==='aniv'||/^md/.test(id)||!L||L.length<2||(st.modo==='graf'&&(id==='notas'||id==='engaj'))) return; var cab=L[0], rows=L.slice(1), cn=colNome(cab,rows);
      cab.forEach(function(t,j){ if(j===cn||t==='#'||t==='Dia'||t==='%'||meds.indexOf(t)>=0) return; if(rows.filter(function(r){ return num(r[j])!=null; }).length>=Math.max(1,rows.length/2)) meds.push(t); }); });
    meds.sort(function(x,y){ return x.localeCompare(y,'pt',{sensitivity:'base'}); });
    if(st.aba==='evasao') meds=[];
    if(meds.length) h+='<label class="rl-med"><span class="rl-dim">Analisar:</span><select data-rlmed><option value="">O principal de cada relação</option>'+meds.map(function(m){ return '<option'+(st.med===m?' selected':'')+'>'+E(m)+'</option>'; }).join('')+'</select></label>';
    h+='<div class="rl-ord"><span class="rl-dim">Ordem:</span>'+[['','Padrão'],['az','A → Z'],['za','Z → A'],['maior','Maior primeiro'],['menor','Menor primeiro']].filter(function(o){ return st.aba!=='aniv'||o[0]==='az'||o[0]==='za'||!o[0]; }).map(function(o){ return '<button type="button" data-rlord="'+o[0]+'"'+((st.ord||'')===o[0]?' class="on"':'')+'>'+o[1]+'</button>'; }).join('')+'</div>';
    if(st.aba==='evasao') h+=st.ev?'<label class="rl-med"><span class="rl-dim">Sinais dos:</span><select data-rlevd>'+[30,60,90].map(function(n){ return '<option value="'+n+'"'+(st.evd===n?' selected':'')+'>Últimos '+n+' dias</option>'; }).join('')+'</select></label>'
      +'<p class="rl-dim" style="margin:0 0 8px">Alunos que podem estar se afastando da escola: faltas, sem entrar no app, média baixa ou caindo, tarefas atrasadas e nenhum estudo no app. Quanto mais sinais, mais pontos e maior o risco. É um aviso para a escola conversar, não uma certeza. Pais e alunos não veem. Disciplina e período não mudam estes números.</p>'
      :'<p class="rl-dim">⚠️ Não consegui buscar os sinais de evasão agora. Toque em Atualizar os números.</p>';
    if(st.per&&st.aba!=='evasao') h+='<p class="rl-dim" style="margin:0 0 8px">🗓️ '+E(st.per)+(USO?': o período vale para as notas e para o uso do app. Faltas e presença contam o ano todo.</p>':': o período vale para as notas. Faltas, presença e uso do app contam o ano todo.</p>');
    if(st.aba==='medias') h+=(st.modo==='graf'?'<div class="rl-grade">'+roscaMedias(F.A)+'</div>'+evolucao(F.N,'📈 Evolução da média',false):'')+corpo;
    else h+=st.modo==='graf'&&st.aba!=='aniv'?(st.aba==='evasao'&&!st.ev?'':graficos(st.aba,F,st)):corpo;
    h+='</div></div></div>';
    h+='<p class="rl-dim" style="margin-top:8px">Notas convertidas para a escala de 0 a 10. Dados de '+new Date(D.gerado_em||Date.now()).toLocaleString('pt-BR')+'.</p>';
    el.innerHTML=h; baloes(el); traduz(el);
    if(!el._rlOk){ el._rlOk=true;
      el.addEventListener('click',function(e){ var md=e.target.closest('[data-rlmodo]'); if(md){ el._rl.modo=md.getAttribute('data-rlmodo'); window.BDRelatorios.desenhar(el,el._rlD,el._rlN); return; }
        var or=e.target.closest('[data-rlord]'); if(or){ el._rl.ord=or.getAttribute('data-rlord'); window.BDRelatorios.desenhar(el,el._rlD,el._rlN); return; }
        var b=e.target.closest('[data-rlaba]'); if(b){ el._rl.aba=b.getAttribute('data-rlaba'); el._rl.med=''; window.BDRelatorios.desenhar(el,el._rlD,el._rlN); return; }
        var c=e.target.closest('[data-rlcsv]'); if(c){ var ab=ABAS.filter(function(a){ return a[0]===el._rl.aba; })[0]; var q=[].map.call(el.querySelectorAll('select[data-rlesc],select[data-rldisc],select[data-rlper],select[data-rlmes],select[data-rlevd]'),function(x){ return x.options[x.selectedIndex].text.replace(/^[^0-9A-Za-zÀ-ÿ]+/,''); }); baixa(c.getAttribute('data-rlcsv'),'relatorio-'+String(el._rlN||'escola').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w]+/g,'-').toLowerCase()+'-'+c.getAttribute('data-rlcsv'),q.join(' · ')); } });
      el.addEventListener('toggle',function(e){ var k=e.target&&e.target.getAttribute&&e.target.getAttribute('data-rlsan'); if(k) el._rl.ab[k]=e.target.open; },true);
      el.addEventListener('change',function(e){ var t=e.target;
        if(t.hasAttribute('data-rlesc')) el._rl.esc=t.value; else if(t.hasAttribute('data-rldisc')) el._rl.disc=t.value; else if(t.hasAttribute('data-rlmes')) el._rl.mes=t.value==='todos'?'todos':+t.value; else if(t.hasAttribute('data-rlper')) el._rl.per=t.value; else if(t.hasAttribute('data-rlevd')) el._rl.evd=+t.value; else if(t.hasAttribute('data-rlmed')){ el._rl.med=t.value; if(t.value&&(!el._rl.ord||el._rl.ord==='az'||el._rl.ord==='za')) el._rl.ord='maior'; } else return;
        window.BDRelatorios.desenhar(el,el._rlD,el._rlN); });
    }
    el._rlD=D; el._rlN=nomeEscola;
  }};
})();
