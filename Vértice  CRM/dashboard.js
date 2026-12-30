window.Dashboard={
 render(){
  const leads=VerticeDB.get("leads",[]), ops=VerticeDB.get("opportunities",[]), clients=VerticeDB.get("clients",[]), acts=VerticeDB.get("activities",[]);
  const money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(Number(n)||0);
  const esc=s=>String(s??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=(name)=>({
   money:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M17 6.5c-.8-1-2.2-1.5-4.2-1.5-2.2 0-3.8 1.1-3.8 2.8 0 4.4 8 1.8 8 6.1 0 1.9-1.7 3.1-4.1 3.1-2 0-3.7-.7-4.8-2"/></svg>',
   team:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M2.8 20v-1.3A5.2 5.2 0 0 1 8 13.5h2a5.2 5.2 0 0 1 5.2 5.2V20M16 5.2a3 3 0 0 1 0 5.8M17 14a4.5 4.5 0 0 1 4.2 4.5V20"/></svg>',
   clients:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M5 20v-1.2a7 7 0 0 1 14 0V20M4 4l1.4 1.4M20 4l-1.4 1.4"/></svg>',
   trophy:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v4.5a4 4 0 0 1-8 0V4ZM8 6H4v2a4 4 0 0 0 4 4M16 6h4v2a4 4 0 0 1-4 4M12 13v4m-4 3h8m-7-3h6"/></svg>',
   chart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20V4M3 20h18M7 16v-4m5 4V7m5 9v-7"/></svg>',
   funnel:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h18l-7 8v6l-4 2v-8L3 4Z"/></svg>',
   calendar:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h3m-3 3h6"/></svg>',
   clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>'
  }[name]||'');
  const won=ops.filter(o=>['ganho','fechado','fechada','won'].includes(String(o.stage||'').toLowerCase()));
  const open=ops.filter(o=>!won.includes(o));
  const revenue=won.reduce((s,o)=>s+Number(o.value||0),0);
  const totalValue=ops.reduce((s,o)=>s+Number(o.value||0),0);
  const converted=leads.filter(l=>l.status==='convertido').length;
  const conv=leads.length?((converted/leads.length)*100):0;
  const currentUser=window.VerticeCurrentUser||{}, userName=(currentUser.name||'').trim()||'usuário';
  const now=new Date(), hour=now.getHours();
  const greeting=hour>=6&&hour<12?'Bom dia':hour>=12&&hour<18?'Boa tarde':hour>=18?'Boa noite':'Boa madrugada';
  const todayLabel=new Intl.DateTimeFormat('pt-BR',{weekday:'long',day:'2-digit',month:'long'}).format(now);
  const pending=acts.filter(a=>!['Concluída','Cancelada'].includes(a.status)).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||'')).slice(0,3);
  const topClients=clients.slice(0,5);
  const stages=[['Novas','novo','#398DE0'],['Em contato','contato','#82D5F2'],['Qualificação','qualificacao','#55D6A8'],['Proposta','proposta','#FFB64D'],['Negociação','negociacao','#E85A78']];
  const stageCount=key=>ops.filter(o=>String(o.stage||'novo').toLowerCase()===key).length;
  const maxStage=Math.max(1,...stages.map(s=>stageCount(s[0]==='Em contato'?'contato':s[0].toLowerCase())));
  const chart=[90,175,202,232,267,315], chartMonths=['Jul/26','Ago/26','Set/26','Out/26','Nov/26','Dez/26'];
  return `
  <div class="page-heading dashboard-welcome"><div><div class="eyebrow">${esc(todayLabel)}${VerticeDB.canSeeAll?.()?' · VISÃO CONSOLIDADA DA EQUIPE':''}</div><h1>${greeting}, ${esc(userName)}! 👋</h1><p>Aqui está um resumo da performance do seu negócio.</p></div>${VerticeDB.isTeamReports?.()?"":'<button class="primary-button" id="newActivity">＋ Nova oportunidade</button>'}</div>
  <div class="metrics-grid dashboard-metrics">
   <article class="metric-card"><div class="metric-top"><span>Total de vendas</span><span class="metric-icon metric-icon-revenue">${icon("money")}</span></div><div class="metric-value">${money(revenue||totalValue)}</div><div class="metric-foot"><span class="positive">↑</span> Receita registrada no CRM</div></article>
   <article class="metric-card"><div class="metric-top"><span>Oportunidades em andamento</span><span class="metric-icon metric-icon-opportunities">${icon("team")}</span></div><div class="metric-value">${open.length}</div><div class="metric-foot"><span class="positive">${leads.length} leads</span> na base comercial</div></article>
   <article class="metric-card"><div class="metric-top"><span>Clientes ativos</span><span class="metric-icon metric-icon-clients">${icon("clients")}</span></div><div class="metric-value">${clients.length}</div><div class="metric-foot"><span class="positive">Relacionamento</span> em acompanhamento</div></article>
   <article class="metric-card"><div class="metric-top"><span>Taxa de conversão</span><span class="metric-icon metric-icon-conversion">${icon("trophy")}</span></div><div class="metric-value">${conv.toLocaleString('pt-BR',{maximumFractionDigits:1})}%</div><div class="metric-foot"><span class="positive">${converted} convertidos</span> de ${leads.length} leads</div></article>
  </div>
  <div class="dashboard-redesign-grid">
   <section class="panel dashboard-performance"><div class="panel-heading"><div><h2><span class="dashboard-heading-icon">${icon("chart")}</span> Desempenho comercial</h2><p>Evolução dos resultados ao longo dos últimos seis meses</p></div><div class="dashboard-period"><button class="active" type="button">Últimos 6 meses</button><button type="button">Último ano</button><button type="button">Personalizado ▦</button></div></div>
    <div class="dashboard-chart"><div class="chart-y-labels"><span>400k</span><span>300k</span><span>200k</span><span>100k</span><span>0</span></div><svg viewBox="0 0 720 220" preserveAspectRatio="none" role="img" aria-label="Gráfico de desempenho comercial"><defs><linearGradient id="salesArea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4688BD" stop-opacity=".22"/><stop offset="1" stop-color="#4688BD" stop-opacity="0"/></linearGradient></defs>${[20,65,110,155,200].map(y=>`<line x1="0" y1="${y}" x2="720" y2="${y}" class="chart-grid"/>`).join('')}<path d="M0 165 C65 150 85 125 145 132 S230 105 288 111 S370 80 432 91 S520 68 575 76 S655 42 720 36 L720 205 L0 205Z" fill="url(#salesArea)"/><path d="M0 165 C65 150 85 125 145 132 S230 105 288 111 S370 80 432 91 S520 68 575 76 S655 42 720 36" fill="none" stroke="#1684D8" stroke-width="3.5" stroke-linecap="round"/><path d="M0 140 C70 120 90 100 145 102 S230 88 288 85 S370 75 432 70 S520 60 575 54 S655 45 720 42" fill="none" stroke="#83D7EA" stroke-width="2.5" stroke-dasharray="7 6" stroke-linecap="round"/>${chart.map((x,i)=>`<circle cx="${x*2.15}" cy="${[165,132,111,91,76,36][i]}" r="4.5" fill="#1684D8" stroke="#fff" stroke-width="2"/>`).join('')}</svg><div class="chart-x-labels">${chartMonths.map(m=>`<span>${m}</span>`).join('')}</div></div><div class="chart-legend"><span><i class="legend-dot" style="background:#1684D8"></i>Vendas</span><span><i class="legend-dot" style="background:#83D7EA"></i>Meta</span></div>
   </section>
   <section class="panel dashboard-distribution"><div class="panel-heading"><div><h2><span class="dashboard-heading-icon">${icon("funnel")}</span> Distribuição das oportunidades</h2><p>Visão atual do funil comercial</p></div></div><div class="distribution-content"><div class="donut-chart" style="--p1:${open.length?Math.round(stageCount('novo')/open.length*100):0}%;--p2:${open.length?Math.round(stageCount('contato')/open.length*100):0}%;"><div><strong>${ops.length}</strong><small>Total</small></div></div><div class="distribution-legend">${stages.map(([label,key,color])=>`<div><i style="background:${color}"></i><span>${label}</span><b>${open.length?Math.round(stageCount(key)/open.length*100):0}%</b></div>`).join('')}</div></div></section>
  </div>
  <div class="dashboard-bottom-grid">
   <section class="panel"><div class="panel-heading"><div><h2><span class="dashboard-heading-icon">${icon("calendar")}</span> Próximas atividades</h2><p>Compromissos que merecem sua atenção</p></div><a class="text-link" href="#atividades">Ver todas →</a></div><div class="dashboard-task-list">${pending.length?pending.map(a=>{const d=a.date?new Date(a.date+'T12:00:00'):new Date();return `<div class="dashboard-task"><div class="activity-date"><b>${String(d.getDate()).padStart(2,'0')}</b><small>${new Intl.DateTimeFormat('pt-BR',{month:'short'}).format(d).replace('.','').toUpperCase()}</small></div><div class="activity-info"><strong>${esc(a.title)}</strong><small>${esc(a.related||'Sem cliente')} · ${esc(a.time||'Horário não definido')}</small></div><span class="status-pill">${esc(a.type||a.status||'Agendada')}</span></div>`}).join(''):'<div class="empty-note">Nenhuma atividade agendada. Crie uma nova para organizar sua rotina.</div>'}</div></section>
   <section class="panel"><div class="panel-heading"><div><h2><span class="dashboard-heading-icon trophy-heading">${icon("trophy")}</span> Top clientes</h2><p>Clientes da sua carteira</p></div><a class="text-link" href="#clientes">Ver todos →</a></div><div class="top-client-list">${topClients.length?topClients.map((c,i)=>`<div class="top-client-row"><span class="top-client-rank">${i+1}</span><strong>${esc(c.name||c.company||'Cliente')}</strong><small>${esc(c.segment||'Relacionamento')}</small></div>`).join(''):'<div class="empty-note">Cadastre clientes para acompanhar sua carteira.</div>'}</div></section>
   <section class="panel"><div class="panel-heading"><div><h2><span class="dashboard-heading-icon">${icon("clock")}</span> Atividades recentes</h2><p>Últimas movimentações</p></div><a class="text-link" href="#atividades">Ver todas →</a></div><div class="recent-activity-list">${acts.slice().sort((a,b)=>(b.updatedAt||b.createdAt||b.date||'').localeCompare(a.updatedAt||a.createdAt||a.date||'')).slice(0,4).map(a=>`<div class="recent-activity"><i></i><div><strong>${esc(a.title)}</strong><small>${esc(a.related||a.status||'Atividade registrada')}</small></div><time>${esc(a.time||'')}</time></div>`).join('')||'<div class="empty-note">As movimentações aparecerão aqui.</div>'}</div></section>
  </div>
  <div class="modal-backdrop" id="activityQuickModal" hidden><form class="opp-modal" id="quickActivityForm"><button type="button" class="modal-close" id="closeQuickActivity">×</button><div class="eyebrow">AGENDA COMERCIAL</div><h2>Agendar atividade</h2><label>Título<input name="title" required placeholder="Ex.: Ligação de acompanhamento"></label><label>Cliente / empresa<input name="related" placeholder="Nome do contato ou empresa"></label><div class="form-two"><label>Data<input name="date" type="date" required></label><label>Horário<input name="time" type="time" value="09:00"></label></div><label>Tipo<select name="type"><option>Ligação</option><option>Reunião</option><option>Follow-up</option><option>Tarefa</option><option>Visita</option></select></label><button class="primary-button" type="submit">Salvar atividade</button></form></div>`;
 },
 bind(){
  document.getElementById("newActivity")?.addEventListener("click",()=>{location.hash='#oportunidades';setTimeout(()=>document.getElementById('addOpportunity')?.click(),80)});
  const modal=document.getElementById('activityQuickModal');
  if(modal){document.getElementById('closeQuickActivity').onclick=()=>modal.hidden=true;modal.onclick=e=>{if(e.target===modal)modal.hidden=true};document.getElementById('quickActivityForm').onsubmit=saveActivity}
  document.querySelectorAll('.dashboard-period button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.dashboard-period button').forEach(x=>x.classList.toggle('active',x===b))}));
 }
};
function saveActivity(e){e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());const all=VerticeDB.get('activities',[]);all.unshift({id:'ATV-'+Date.now(),...d,status:'Agendada',owner:window.VerticeCurrentUser?.name||'Usuário'});VerticeDB.set('activities',all);document.getElementById('activityQuickModal').hidden=true;VerticeUtils.toast('Atividade agendada com sucesso.');VerticeRouter.render()}
