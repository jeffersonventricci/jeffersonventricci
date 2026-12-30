// Análise por regras: run() devolve alertas; show() desenha na tela de Relatórios.
(function(){
  const money = n => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}).format(n||0);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm = s => String(s || '').trim().toLocaleLowerCase('pt-BR');
  const stageNames = {novo:'Novas',qualificacao:'Qualificação',proposta:'Proposta',negociacao:'Negociação'};

  function run(){
    const leads = Leads.getAll(), ops = Opportunities.getAll(), acts = Activities.getAll();
    const open = ops.filter(o => o.stage !== 'ganho');
    const sum = list => list.reduce((s,o) => s + Number(o.value || 0), 0);
    const now = new Date();
    const today = new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    const pending = acts.filter(a => !['Concluída','Cancelada'].includes(a.status));
    const out = [];
    const add = (priority, seen, action) => out.push({priority, seen, action});

    const late = pending.filter(a => a.date && a.date < today);
    if (late.length) add('Alta', `${late.length} atividade(s) atrasada(s): ${late.map(a => a.title).join(', ')}.`, 'Executar ou reagendar e alinhar os prazos com o responsável.');

    const idle = open.filter(o => o.company && !pending.some(a => norm(a.related).includes(norm(o.company))));
    if (idle.length) add('Alta', `${idle.length} oportunidade(s) sem próxima atividade (${money(sum(idle))}): ${idle.map(o => o.company).join(', ')}.`, 'Agendar um próximo passo para cada negociação.');

    Object.entries(stageNames).forEach(([id,name]) => {
      const n = open.filter(o => o.stage === id).length;
      if (open.length >= 4 && n / open.length >= 0.4) add('Média', `${n} de ${open.length} oportunidades abertas estão em ${name}.`, 'Revisar o que impede o avanço dessa etapa (roteiro, objeções, proposta).');
    });

    const fresh = leads.filter(l => l.status === 'novo').length;
    if (leads.length && fresh / leads.length >= 0.3) add('Média', `${fresh} de ${leads.length} leads ainda estão como "Novo".`, 'Definir um prazo para o primeiro contato.');

    if (leads.length >= 5) {
      const bySource = {};
      leads.forEach(l => { const k = l.source || 'Não informado'; bySource[k] = (bySource[k] || 0) + 1; });
      const sorted = Object.entries(bySource).sort((a,b) => b[1] - a[1]);
      add('Baixa', `Origens dos leads: ${sorted.map(([k,n]) => `${k} (${n})`).join(', ')}.`, `Manter o investimento em ${sorted[0][0]} e avaliar os canais com menor volume.`);
    }

    const goal = Number(VerticeDB.get('revenueGoal', 100000));
    const gap = goal - sum(ops.filter(o => o.stage === 'ganho'));
    if (goal > 0 && gap > 0) add(sum(open) < gap ? 'Alta' : 'Média', `Faltam ${money(gap)} para a meta; há ${money(sum(open))} em aberto.`, sum(open) < gap ? 'Reforçar a prospecção: o funil não cobre a meta.' : 'Priorizar as negociações mais avançadas.');

    const byOwner = {};
    open.forEach(o => { const k = o.ownerName || o.owner || 'Sem responsável'; byOwner[k] = (byOwner[k] || 0) + Number(o.value || 0); });
    const top = Object.entries(byOwner).sort((a,b) => b[1] - a[1])[0];
    if (top && Object.keys(byOwner).length > 1 && top[1] / sum(open) >= 0.5) add('Média', `${top[0]} concentra ${Math.round(top[1] / sum(open) * 100)}% do valor em aberto.`, 'Acompanhar essa carteira e avaliar a distribuição.');

    const order = {Alta:0, Média:1, Baixa:2};
    return out.sort((a,b) => order[a.priority] - order[b.priority]);
  }

  function show(){
    const box = document.getElementById('analysisResult');
    if (!box) return;
    const items = run();
    box.innerHTML = `<section class="panel report-panel analysis-panel"><h2>Análise comercial</h2><p>Situação atual de todo o histórico, gerada em ${new Date().toLocaleString('pt-BR')}.</p>${items.length ? items.map(i => `<article class="analysis-item analysis-${i.priority === 'Média' ? 'media' : i.priority.toLowerCase()}"><b>Prioridade ${i.priority}</b><p>${esc(i.seen)}</p><small>Ação sugerida: ${esc(i.action)}</small></article>`).join('') : '<div class="empty-note">Nenhum ponto de atenção com os dados atuais.</div>'}</section>`;
    box.scrollIntoView({behavior:'smooth', block:'nearest'});
  }
  window.Analysis = {run, show};
})();
