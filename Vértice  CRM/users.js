(function(){
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const departments=['Comercial','Administração','RH','Logística','Produção','Qualidade'];
 const permissionSets={
  operation:['leads.view','leads.edit','opportunities.view','opportunities.edit','clients.view','clients.edit','activities.view','activities.edit'],
  management:['leads.view','leads.edit','opportunities.view','opportunities.edit','clients.view','clients.edit','activities.view','activities.edit','reports.view','users.manage'],
  teamReports:['reports.view'],
  admin:['*'],
  readonly:['leads.view','opportunities.view','clients.view','activities.view','reports.view']
 };
 function accessFor(u){
  const p=u.permissions||[];
  if(p.includes('*'))return 'admin';
  if(p.includes('users.manage'))return 'management';
  if(p.includes('reports.view')&& !p.includes('leads.edit'))return 'teamReports';
  if(p.includes('leads.edit'))return 'operation';
  return 'readonly';
 }
 function render(){
  if(!VerticeAuth.can('users.manage'))return '<section class="panel"><h2>Acesso restrito</h2><p>Você não possui permissão para gerenciar usuários.</p></section>';
  const list=VerticeAuth.users();
  return `<section class="panel users-panel"><div class="panel-heading"><div><h2>Usuários e permissões</h2><p>Cadastre a equipe, defina o cargo, o setor e o nível de acesso de cada pessoa.</p></div><button class="primary-button" id="addUser">＋ Novo usuário</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Usuário</th><th>Cargo</th><th>Setor</th><th>Permissão</th><th>Status</th><th>Ações</th></tr></thead><tbody>${list.map(u=>`<tr><td><b>${esc(u.name)}</b><small class="table-subtext">${esc(u.email)}</small></td><td>${esc(u.role)}</td><td>${esc(u.department)}</td><td>${esc(({operation:'Operação',management:'Gestão',teamReports:'Relatórios de equipe',admin:'Administrador — acesso total',readonly:'Somente consulta'})[accessFor(u)])}</td><td><span class="status-pill ${u.status==='active'?'status-won':'status-lost'}">${u.status==='active'?'Ativo':'Desativado'}</span></td><td><button class="text-button" data-edit-user="${esc(u.id)}">Editar</button> <button class="text-button" data-toggle-user="${esc(u.id)}" ${u.id===VerticeAuth.getSession()?.userId?'disabled':''}>${u.status==='active'?'Desativar':'Ativar'}</button></td></tr>`).join('')}</tbody></table></div><div class="settings-note">As contas e permissões desta versão são locais e demonstrativas. Sem backend de autenticação, o controle pode ser contornado por quem tiver acesso técnico ao navegador.</div><div id="userEditor"></div></section>`;
 }
 function bind(){
  document.getElementById('addUser')?.addEventListener('click',()=>editor());
  document.querySelectorAll('[data-edit-user]').forEach(b=>b.onclick=()=>editor(VerticeAuth.users().find(u=>u.id===b.dataset.editUser)));
  document.querySelectorAll('[data-toggle-user]').forEach(b=>b.onclick=()=>{
   const u=VerticeAuth.users().find(x=>x.id===b.dataset.toggleUser);if(!u)return;
   u.status=u.status==='active'?'inactive':'active';VerticeAuth.saveUser(u);VerticeRouter.render();VerticeUtils.toast('Status do usuário atualizado.');
  });
 }
 function editor(u={}){
  const box=document.getElementById('userEditor');if(!box)return;
  const currentDept=departments.includes(u.department)?u.department:(u.department?'Outro':'Comercial');
  const otherDept=currentDept==='Outro'?(u.department||''):'';
  box.innerHTML=`<div class="user-editor-backdrop"><form class="user-editor-card" id="userForm"><h3>${u.id?'Editar usuário':'Cadastrar usuário'}</h3><div class="profile-field-grid">
   <label>Nome completo<input name="name" required value="${esc(u.name||'')}" autocomplete="name"></label>
   <label>E-mail<input name="email" type="email" required value="${esc(u.email||'')}" autocomplete="email"></label>
   <label>Cargo<input name="role" type="text" required maxlength="80" value="${esc(u.role||'')}" placeholder="Ex.: Supervisor de Logística"></label>
   <label>Setor<select name="department" id="userDepartment" required>${departments.map(d=>`<option value="${d}">${d}</option>`).join('')}<option value="Outro">Outro (digitar)</option></select></label>
   <label id="otherDepartmentField" hidden>Informe o setor<input name="otherDepartment" id="otherDepartment" maxlength="80" value="${esc(otherDept)}" placeholder="Digite o nome do setor"></label>
   <label>Permissões<select name="access"><option value="operation">Operação — módulos operacionais</option><option value="management">Gestão — operação, equipe e relatórios</option><option value="teamReports">Relatórios de equipe — consulta de indicadores</option><option value="admin">Administrador — acesso total</option><option value="readonly">Somente consulta</option></select></label>
   <label>${u.id?'Nova senha (opcional)':'Senha inicial'}<input name="password" type="password" ${u.id?'':'required'} minlength="6" autocomplete="new-password"></label>
  </div><div class="modal-actions"><button type="button" class="secondary-button" id="cancelUser">Cancelar</button><button class="primary-button">Salvar usuário</button></div></form></div>`;
  const f=box.querySelector('form');f.role.value=u.role||'';
  f.department.value=currentDept;
  f.access.value=u.id?accessFor(u):'operation';
  const deptSelect=f.querySelector('#userDepartment'),otherWrap=f.querySelector('#otherDepartmentField'),otherInput=f.querySelector('#otherDepartment');
  const syncOther=()=>{const show=deptSelect.value==='Outro';otherWrap.hidden=!show;otherInput.required=show;};
  deptSelect.addEventListener('change',syncOther);syncOther();
  box.querySelector('#cancelUser').onclick=()=>box.innerHTML='';
  f.onsubmit=e=>{
   e.preventDefault();const d=Object.fromEntries(new FormData(f));
   const department=d.department==='Outro'?d.otherDepartment.trim():d.department;
   if(!department){otherInput.focus();return;}
   const user={id:u.id||'usr-'+Date.now(),name:d.name.trim(),email:d.email.trim(),role:d.role.trim(),department,status:u.status||'active',permissions:permissionSets[d.access],password:d.password||u.password||'ChangeMe123',createdAt:u.createdAt||new Date().toISOString()};
   if(!u.id&&VerticeAuth.users().some(x=>x.email.toLowerCase()===user.email.toLowerCase())){alert('Já existe um usuário com este e-mail.');return;}
   VerticeAuth.saveUser(user);VerticeRouter.render();VerticeUtils.toast('Usuário salvo.');
  };
 }
 window.Users={render,bind};
})();