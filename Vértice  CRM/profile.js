(function(){
 const KEY='vertice_profile_v1';
 const userId=()=>window.VerticeCurrentUser?.id||'admin-001';
 const storageKey=()=>KEY+'_'+userId();
 const account=()=>window.VerticeCurrentUser||{id:'admin-001',name:'Usuário',role:'Usuário',department:'',email:''};
 const defaults=()=>{const u=account();return {name:u.name||'Usuário',role:u.role||'Usuário',department:u.department||'',email:u.email||'',phone:'',photo:''}};
 const get=()=>{try{return {...defaults(),...(JSON.parse(localStorage.getItem(storageKey())||'{}'))}}catch(e){return defaults()}};
 function save(profile){
  const clean={name:String(profile.name||'').trim(),role:String(profile.role||'').trim(),department:String(profile.department||'').trim(),email:String(profile.email||'').trim(),phone:String(profile.phone||'').trim(),photo:profile.photo||''};
  localStorage.setItem(storageKey(),JSON.stringify(clean));
  if(window.VerticeSupabase)window.VerticeSupabase.syncProfile(userId(),clean);
  // Keep the profile and the authenticated account in sync across the whole interface.
  if(window.VerticeAuth?.saveUser){const current=account();const updated={...current,name:clean.name,role:clean.role,department:clean.department,email:clean.email};VerticeAuth.saveUser(updated);window.VerticeCurrentUser=updated;}
  sync();return clean;
 }
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const initials=name=>(name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'V';
 function avatarMarkup(p,cls=''){return p.photo?`<span class="avatar-photo ${cls}"><img src="${p.photo}" alt="Foto de ${esc(p.name)}"></span>`:`<span class="avatar ${cls}">${esc(initials(p.name))}</span>`}
 function sync(){const p=get();document.querySelectorAll('[data-user-avatar]').forEach(el=>{el.innerHTML=avatarMarkup(p,'');el.classList.toggle('has-photo',!!p.photo)});document.querySelectorAll('[data-user-name]').forEach(el=>el.textContent=p.name);document.querySelectorAll('[data-user-role]').forEach(el=>el.textContent=[p.role,p.department].filter(Boolean).join(' · '));}
 function render(){const p=get();return `<div class="page-heading"><div><div class="eyebrow">CONTA / IDENTIFICAÇÃO</div><h1>Meu perfil</h1><p>Gerencie suas informações pessoais e como sua identificação aparece no Vértice.</p></div><span class="version-badge">Perfil do usuário</span></div><div class="profile-page-grid"><section class="panel profile-main-panel"><div class="profile-hero"><div class="profile-photo-wrap" id="profilePhotoPreview">${avatarMarkup(p,'profile-avatar')}</div><div class="profile-hero-copy"><h2>${esc(p.name)}</h2><p>${esc(p.role)}${p.department?' · '+esc(p.department):''}</p><div class="photo-actions"><label class="secondary-button photo-upload-button">↑ Alterar foto<input type="file" id="profilePhotoInput" accept="image/png,image/jpeg,image/webp" hidden></label><button class="text-button" type="button" id="removeProfilePhoto" ${p.photo?'':'disabled'}>Remover foto</button></div><small class="field-hint">JPG, PNG ou WEBP · até 2 MB. A imagem fica salva neste navegador.</small></div></div><div class="profile-section-title"><div><h2>Informações pessoais</h2><p>Esses dados identificam você dentro do ambiente de trabalho.</p></div><span class="profile-private-tag">◉ Visível no workspace</span></div><form id="fullProfileForm" class="profile-edit-form"><div class="profile-field-grid"><label>Nome completo<input name="name" required maxlength="90" value="${esc(p.name)}" placeholder="Seu nome"></label><label>Cargo / função<input name="role" maxlength="70" value="${esc(p.role)}" placeholder="Ex.: Consultor comercial"></label><label>Setor / departamento<input name="department" maxlength="70" value="${esc(p.department)}" placeholder="Ex.: Comercial"></label><label>E-mail<input name="email" type="email" maxlength="120" value="${esc(p.email)}" placeholder="nome@empresa.com"></label><label>Telefone<input name="phone" type="tel" maxlength="25" value="${esc(p.phone)}" placeholder="(00) 00000-0000"></label></div><div class="profile-form-footer"><span class="field-hint">As alterações serão aplicadas ao cabeçalho e ao menu lateral.</span><button class="primary-button" type="submit">Salvar alterações</button></div></form></section><aside class="profile-side-column"><section class="panel profile-info-card"><div class="profile-info-icon">✓</div><h3>Seu perfil no Vértice</h3><p>As informações do perfil identificam você no ambiente de trabalho e acompanham suas atividades e negociações.</p></section><section class="panel profile-info-card"><h3>Conta e segurança</h3><div class="profile-info-row"><span>Status da conta</span><b class="profile-local-status">● Ambiente local</b></div><div class="profile-info-row"><span>Autenticação</span><b>Demonstrativa</b></div><div class="profile-info-row"><span>Armazenamento</span><b>Neste navegador</b></div><p class="field-hint">A edição do perfil atualiza os dados de identificação da conta neste navegador.</p></section></aside></div>`}
 function bind(){const form=document.getElementById('fullProfileForm');if(!form)return;form.addEventListener('submit',e=>{e.preventDefault();const p=get();new FormData(form).forEach((v,k)=>p[k]=String(v).trim());try{save(p);VerticeRouter.render();VerticeUtils.toast('Perfil atualizado com sucesso.');}catch(err){console.error(err);VerticeUtils.toast('Não foi possível salvar o perfil neste navegador.');}});
  const input=document.getElementById('profilePhotoInput');input?.addEventListener('change',()=>{const file=input.files?.[0];if(!file)return;if(file.size>2*1024*1024){VerticeUtils.toast('A foto deve ter no máximo 2 MB.');input.value='';return;}if(!/^image\/(png|jpeg|webp)$/.test(file.type)){VerticeUtils.toast('Escolha uma imagem JPG, PNG ou WEBP.');input.value='';return;}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const max=512,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));const ctx=canvas.getContext('2d');if(!ctx){VerticeUtils.toast('Não foi possível processar a imagem.');return;}ctx.drawImage(img,0,0,canvas.width,canvas.height);const p=get();p.photo=canvas.toDataURL('image/jpeg',.82);try{save(p);VerticeRouter.render();VerticeUtils.toast('Foto atualizada.');}catch(err){console.error(err);VerticeUtils.toast('Não foi possível salvar a foto. Tente uma imagem menor.');}};img.onerror=()=>VerticeUtils.toast('Não foi possível abrir esta imagem.');img.src=reader.result;};reader.onerror=()=>VerticeUtils.toast('Não foi possível ler o arquivo de imagem.');reader.readAsDataURL(file);});
  document.getElementById('removeProfilePhoto')?.addEventListener('click',()=>{const p=get();p.photo='';save(p);VerticeRouter.render();VerticeUtils.toast('Foto removida.');});}
 function closeMenu(){
  const pop=document.getElementById('userMenuPopover');
  if(pop)pop.hidden=true;
  document.querySelectorAll('[data-profile-menu]').forEach(b=>b.setAttribute('aria-expanded','false'));
 }
 function positionMenu(btn,pop){
  const r=btn.getBoundingClientRect();
  // Make the popover measurable before calculating its fixed position.
  pop.hidden=false;
  const box=pop.getBoundingClientRect();
  const h=box.height||190,w=box.width||245,gap=10;
  let top=r.bottom+gap;
  if(top+h>window.innerHeight-12)top=Math.max(12,r.top-h-gap);
  let left=r.right-w;
  left=Math.max(12,Math.min(left,window.innerWidth-w-12));
  pop.style.top=Math.round(top)+'px';
  pop.style.left=Math.round(left)+'px';
 }
 function init(){
  sync();
  const pop=document.getElementById('userMenuPopover');
  if(!pop||pop.dataset.bound==='1')return;
  pop.dataset.bound='1';
  document.querySelectorAll('[data-profile-menu]').forEach(trigger=>{
   trigger.setAttribute('aria-haspopup','menu');
   trigger.setAttribute('aria-expanded','false');
   trigger.setAttribute('aria-controls','userMenuPopover');
  });
  // One delegated handler keeps both avatar entry points synchronized.
  document.addEventListener('click',e=>{
   const trigger=e.target.closest('[data-profile-menu]');
   if(trigger){
    e.preventDefault();
    const shouldOpen=pop.hidden;
    closeMenu();
    if(shouldOpen){
     pop.hidden=false;
     trigger.setAttribute('aria-expanded','true');
     positionMenu(trigger,pop);
    }
    return;
   }
   const action=e.target.closest('#userMenuPopover [data-user-action]');
   if(action){
    const choice=action.dataset.userAction;
    closeMenu();
    if(choice==='profile'){location.hash='#perfil';return;}
    if(choice==='settings'){location.hash='#configuracoes';return;}
    if(choice==='logout'||choice==='switch'){
     const modal=document.getElementById('logoutModal');
     if(!modal)return;
     const switching=choice==='switch';
     modal.querySelector('#logoutTitle').textContent=switching?'Deseja trocar de usuário?':'Deseja sair do Vértice?';
     modal.querySelector('.logout-modal>p').textContent=switching?'Você retornará à tela de acesso para entrar com outra conta. Seus dados locais serão preservados neste navegador.':'Você retornará à tela de acesso. Seus dados locais serão preservados neste navegador.';
     modal.querySelector('#confirmLogout').textContent=switching?'Trocar usuário':'Sair do sistema';
     modal.hidden=false;
    }
    return;
   }
   if(!e.target.closest('#userMenuPopover'))closeMenu();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  document.querySelectorAll('[data-close-logout]').forEach(b=>b.addEventListener('click',()=>{document.getElementById('logoutModal').hidden=true;}));
  document.getElementById('logoutModal')?.addEventListener('click',e=>{if(e.target.id==='logoutModal')e.currentTarget.hidden=true;});
  document.getElementById('confirmLogout')?.addEventListener('click',()=>{
   document.getElementById('logoutModal').hidden=true;
   // Both actions intentionally end the current session; the login screen lets the user choose another account.
   VerticeAuth.logout();
  });
  window.addEventListener('resize',closeMenu);
  window.addEventListener('scroll',closeMenu,true);
 }
 window.Profile={render,bind,init,sync,get,save};
})();
