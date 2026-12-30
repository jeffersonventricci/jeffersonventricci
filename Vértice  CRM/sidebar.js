window.Sidebar={
  setActive(route){document.querySelectorAll(".nav-link[data-route]").forEach(link=>link.classList.toggle("active",link.dataset.route===route))}
};