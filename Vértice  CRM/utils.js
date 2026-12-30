window.VerticeUtils={
  toast(message){const region=document.getElementById("toastRegion");const el=document.createElement("div");el.className="toast";el.textContent=message;region.appendChild(el);setTimeout(()=>el.remove(),2800)},
  formatDate(date){return new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"short"}).format(date)}
};