document.addEventListener("DOMContentLoaded",async()=>{
 if(!location.hash)location.hash="#dashboard";
 if(window.VerticeSupabase){
  await VerticeSupabase.init();
  const footerStatus=document.getElementById("footerStorageStatus");
  const st=VerticeSupabase.getStatus();
  if(footerStatus){
   if(st.status==="connected")footerStatus.textContent="Conectado ao Supabase";
   else if(st.status==="error")footerStatus.textContent="Supabase offline (cache local)";
  }
 }
 VerticeAuth.init();
 const savedTheme=localStorage.getItem("vertice_theme")||"light";
 document.documentElement.dataset.theme=savedTheme;
 const themeBtn=document.getElementById("themeToggle");
 const syncThemeButton=()=>{const dark=document.documentElement.dataset.theme==="dark";themeBtn.textContent=dark?"☀":"☾";themeBtn.setAttribute("aria-label",dark?"Ativar tema claro":"Ativar tema escuro");themeBtn.title=dark?"Mudar para tema claro":"Mudar para tema escuro"};
 syncThemeButton();
 themeBtn.addEventListener("click",()=>{Settings.setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");syncThemeButton()});
 VerticeRouter.render();
 Profile.init();
 if(window.VerticeCurrentUser)VerticeAuth.apply(VerticeAuth.getSession());
 document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
 document.querySelectorAll(".nav-link[data-route]").forEach(link=>link.addEventListener("click",()=>document.getElementById("sidebar").classList.remove("open")));
 if(window.VerticeSearch)VerticeSearch.init();
});