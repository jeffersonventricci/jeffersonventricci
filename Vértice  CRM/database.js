(function(){
  const LEGACY_KEY='vertice_demo_v1';
  const PREFIX='vertice_demo_v1_user_';
  function userId(){return window.VerticeCurrentUser?.id||'admin-001'}
  function key(){return PREFIX+userId()}
  const SHARED=['leads','opportunities','clients','activities'];
  const fallbacks={};
  const META=['_space','createdById','createdByName','createdAt','updatedByName','updatedAt','clientId'];
  const permissions=()=>window.VerticeCurrentUser?.permissions||[];
  const isAdmin=()=>permissions().includes('*')||window.VerticeCurrentUser?.role==='Administrador';
  const isManagement=()=>permissions().includes('users.manage')||/gest[aã]o/i.test(window.VerticeCurrentUser?.accessLevel||'');
  const isTeamReports=()=>permissions().length===1&&permissions().includes('reports.view')&&!isAdmin()&&!isManagement();
  const canSeeAll=()=>isAdmin()||isManagement()||isTeamReports();
  const canManageAll=()=>isAdmin()||isManagement();
  const userList=()=>window.VerticeAuth?.users?.()||[];
  const nameOf=id=>userList().find(u=>u.id===id)?.name||'Usuário';
  const content=item=>JSON.stringify(Object.keys(item).filter(k=>!META.includes(k)).sort().map(k=>[k,String(item[k]??'')]));
  // Registros de um usuário (o administrador original começa com os dados demonstrativos).
  function listOf(id,keyName){const data=load(id);if(data[keyName]!==undefined)return data[keyName];return id==='admin-001'?JSON.parse(JSON.stringify(fallbacks[keyName]||[])):[]}
  const spaces=()=>{
    const ids=new Set(['admin-001',userId(),...userList().map(u=>u.id)]);
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(PREFIX))ids.add(k.slice(PREFIX.length));}}catch(e){}
    return [...ids];
  };
  function setShared(keyName,value){
    const me=window.VerticeCurrentUser||{},manager=canManageAll(),now=new Date().toISOString();
    if(isTeamReports()||(!manager&&!permissions().includes(keyName==='leads'?'leads.edit':keyName==='opportunities'?'opportunities.edit':keyName==='clients'?'clients.edit':'activities.edit'))){
      console.warn('[VerticeDB] Gravação bloqueada para o perfil atual:',keyName);
      return value;
    }
    const ids=manager?spaces():[userId()];
    const previous={};ids.forEach(id=>listOf(id,keyName).forEach(x=>previous[x.id]={item:x,space:id}));
    // Um lead/oportunidade criado a partir de outro fica no espaço do registro de origem.
    const linked=item=>ids.find(id=>(item.leadId&&listOf(id,'leads').some(x=>String(x.id)===String(item.leadId)))||(item.opportunityId&&listOf(id,'opportunities').some(x=>String(x.id)===String(item.opportunityId))));
    const groups={};
    value.forEach(item=>{
      const old=previous[item.id];
      const space=manager?(old?.space||item._space||linked(item)||userId()):userId();
      const {_space,...record}=item;
      if(!old){record.createdById||=me.id;record.createdByName||=me.name;record.createdAt||=now}
      else if(content(old.item)!==content(record)){record.updatedByName=me.name;record.updatedAt=now}
      (groups[space]||=[]).push(record);
    });
    ids.forEach(id=>{const data=load(id);if(!groups[id]&&data[keyName]===undefined&&!(id==='admin-001'&&fallbacks[keyName]?.length))return;data[keyName]=groups[id]||[];save(data,id)});
    if(window.VerticeSupabase)window.VerticeSupabase.syncShared(keyName,groups,ids);
    return value;
  }
  function load(id=userId()){
    try{
      const current=localStorage.getItem(PREFIX+id);
      if(current)return JSON.parse(current)||{};
      // Preserve the existing 0.5.3 workspace by assigning its records to the original administrator.
      if(id==='admin-001'){
        const legacy=localStorage.getItem(LEGACY_KEY);
        if(legacy){localStorage.setItem(PREFIX+id,legacy);return JSON.parse(legacy)||{}}
      }
      return {};
    }catch(e){return {}}
  }
  function save(data,id=userId()){localStorage.setItem(PREFIX+id,JSON.stringify(data))}
  window.VerticeDB={
    get(keyName,fallback=[]){
      if(SHARED.includes(keyName)){
        if(Array.isArray(fallback)&&fallback.length)fallbacks[keyName]=JSON.parse(JSON.stringify(fallback));
        if(canSeeAll())return spaces().flatMap(id=>listOf(id,keyName).map(x=>({...x,_space:id})));
      }
      const data=load();if(data[keyName]!==undefined)return data[keyName];if(userId()!=='admin-001'&&Array.isArray(fallback))return [];return fallback},
    set(keyName,value){if(SHARED.includes(keyName))return setShared(keyName,value);const data=load();data[keyName]=value;save(data);if(window.VerticeSupabase)window.VerticeSupabase.syncSetting(userId(),keyName,value);return value},
    exportAll(){return load()},
    importAll(data){if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('Dados inválidos');const own={...data};SHARED.forEach(k=>delete own[k]);save({...load(),...own});Object.entries(own).forEach(([k,v])=>{if(window.VerticeSupabase)window.VerticeSupabase.syncSetting(userId(),k,v)});SHARED.forEach(k=>{if(Array.isArray(data[k]))setShared(k,data[k])});return true},
    // Autoria exibida somente para o administrador.
    canSeeAll,
    canManageAll,
    isTeamReports,
    trail(x){if(!canSeeAll())return '';const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const by=x.createdByName||nameOf(x.createdById||x._space||'admin-001');const changed=x.updatedByName?` · Alterado por ${x.updatedByName} em ${new Date(x.updatedAt).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}`:'';return `<small class="record-trail">${esc('Criado por '+by+changed)}</small>`},
    reset(){localStorage.removeItem(key());if(userId()==='admin-001')localStorage.removeItem(LEGACY_KEY);return true}
  };
})();
