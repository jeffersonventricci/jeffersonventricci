(function(){
 const norm=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
 const text=(...values)=>values.filter(v=>v!==undefined&&v!==null&&v!=='').join(' ');
 const source=(module,key)=>module?.getAll?module.getAll():VerticeDB.get(key,[]);
 function collect(){const out=[];
  source(window.Leads,'leads').forEach(x=>out.push({type:'Lead',route:'leads',id:x.id,title:x.name||'Lead sem nome',detail:text(x.company,x.email,x.phone),query:text(x.name,x.company,x.email,x.phone,x.id)}));
  source(window.Opportunities,'opportunities').forEach(x=>out.push({type:'Oportunidade',route:'oportunidades',id:x.id,title:x.title||'Oportunidade sem título',detail:text(x.company,x.contact,x.stage),query:text(x.title,x.company,x.contact,x.email,x.phone,x.id)}));
  source(window.Clients,'clients').forEach(x=>out.push({type:'Cliente',route:'clientes',id:x.id,title:x.name||'Cliente sem nome',detail:text(x.segment,x.email,x.phone),query:text(x.name,x.segment,x.email,x.phone,x.document,x.id)}));
  source(window.Activities,'activities').forEach(x=>out.push({type:'Atividade',route:'atividades',id:x.id,title:x.title||'Atividade sem título',detail:text(x.related,x.date,x.status),query:text(x.title,x.related,x.notes,x.owner,x.type,x.id)}));
  return out;
 }
 function results(query){const q=norm(query);if(!q)return[];return collect().filter(x=>norm(x.query).includes(q)).slice(0,12)}
 function hide(){const box=document.getElementById('globalSearchResults'),input=document.getElementById('globalSearch');if(box)box.hidden=true;if(input)input.setAttribute('aria-expanded','false');}
 function show(items,query){const box=document.getElementById('globalSearchResults'),input=document.getElementById('globalSearch');if(!box||!input)return;box.replaceChildren();box.hidden=false;input.setAttribute('aria-expanded','true');
  if(!items.length){const empty=document.createElement('div');empty.className='global-search-empty';empty.textContent='Nenhum registro encontrado para “'+query+'”.';box.appendChild(empty);return;}
  const heading=document.createElement('div');heading.className='global-search-heading';heading.textContent=items.length+' resultado(s)';box.appendChild(heading);
  items.forEach((item,index)=>{const button=document.createElement('button');button.type='button';button.className='global-search-result';button.setAttribute('role','option');button.dataset.index=String(index);const main=document.createElement('span');main.className='global-search-result-main';const title=document.createElement('b');title.textContent=item.title;const detail=document.createElement('small');detail.textContent=item.detail||item.id;main.append(title,detail);const tag=document.createElement('span');tag.className='global-search-tag';tag.textContent=item.type;button.append(main,tag);button.addEventListener('click',()=>openResult(item));box.appendChild(button);});
 }
 function openResult(item){hide();const input=document.getElementById('globalSearch');if(input)input.value='';location.hash='#'+item.route;const localId={leads:'leadSearch',oportunidades:'oppSearch',clientes:'clientSearch',atividades:'activitySearch'}[item.route];const q=item.title;let tries=0;const apply=()=>{const field=document.getElementById(localId);if(field){field.value=q;field.dispatchEvent(new Event('input',{bubbles:true}));field.focus();}else if(tries++<12)setTimeout(apply,50);};setTimeout(apply,60);}
 function init(){const input=document.getElementById('globalSearch'),box=document.getElementById('globalSearchResults');if(!input||!box||input.dataset.searchBound==='1')return;input.dataset.searchBound='1';let active=-1,current=[];
  input.addEventListener('input',()=>{const q=input.value.trim();if(!q){hide();return;}current=results(q);active=0;show(current,q);});
  input.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();input.blur();return;}if(e.key==='ArrowDown'&&current.length){e.preventDefault();active=Math.min(active+1,current.length-1);box.querySelectorAll('.global-search-result').forEach((b,i)=>b.classList.toggle('active',i===active));return;}if(e.key==='ArrowUp'&&current.length){e.preventDefault();active=active<0?current.length-1:Math.max(active-1,0);box.querySelectorAll('.global-search-result').forEach((b,i)=>b.classList.toggle('active',i===active));return;}if(e.key==='Enter'){e.preventDefault();if(current.length)openResult(current[active]||current[0]);else show([],input.value.trim());}});
  document.addEventListener('click',e=>{if(!e.target.closest('.global-search-wrap'))hide();});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();input.focus();input.select();}});
 }
 window.VerticeSearch={init,results,openResult};
})();
