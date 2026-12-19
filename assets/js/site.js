const API = window.PRADEX_CONFIG?.API_URL || "";
const apiReady = () => API.startsWith("https://script.google.com/");
async function getData(action, extra={}) {
  if (!apiReady()) return null;
  const u = new URL(API); u.searchParams.set("action", action);
  Object.entries(extra).forEach(([k,v])=>u.searchParams.set(k,v));
  const r = await fetch(u); return r.json();
}
const money = v => v === "" || v == null ? "Ask for price" : "₹" + Number(v).toLocaleString("en-IN");
function productCard(p) {
  const img = p.Image || p.image || "";
  const name = p.Name || p.name || "Solar product";
  const price = p.Discount || p.discount ? `<span class="old-price">${money(p.Price||p.price)}</span> ${money(p.Discount||p.discount)}` : money(p.Price||p.price);
  const body = p.Description || p.description || "Contact us for product specifications and availability.";
  const q = encodeURIComponent(`Hi PRADEX SOLAR, I am interested in ${name}. Please share details.`);
  return `<article class="product-card"><div class="product-photo">${img?`<img src="${escapeHtml(img)}" alt="${escapeHtml(name)}" loading="lazy">`:'<div class="product-placeholder">☼</div>'}<span class="product-tag">${escapeHtml(p.Category||p.category||"SOLAR")}</span></div><div class="product-info"><h3>${escapeHtml(name)}</h3><p>${escapeHtml(body)}</p><div class="product-bottom"><b>${price}</b><a href="https://wa.me/?text=${q}" target="_blank" rel="noopener">Enquire ↗</a></div></div></article>`;
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadProducts(){
 const data=await getData("products"); const products=Array.isArray(data?.products)?data.products:[];
 const home=document.querySelector("#featured-products"); if(home) home.innerHTML=products.filter(p=>String(p.Status||p.status||"Published").toLowerCase()==="published").slice(0,3).map(productCard).join("")||'<div class="empty-state">No featured products yet. Add products from the admin panel.</div>';
 const list=document.querySelector("#product-list"); if(!list)return;
 const published=products.filter(p=>String(p.Status||p.status||"Published").toLowerCase()==="published");
 const categories=[...new Set(published.map(p=>p.Category||p.category).filter(Boolean))];
 const filters=document.querySelector("#category-filters");
 filters.innerHTML='<button class="filter active" data-category="all">All products</button>'+categories.map(c=>`<button class="filter" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
 const search=document.querySelector("#product-search"); let selected="all";
 function render(){const term=(search.value||"").toLowerCase();const filtered=published.filter(p=>(selected==="all"||(p.Category||p.category)===selected)&&`${p.Name||p.name} ${p.Description||p.description}`.toLowerCase().includes(term));list.innerHTML=filtered.map(productCard).join("")||'<div class="empty-state">No matching products found.</div>';}
 filters.addEventListener("click",e=>{if(!e.target.matches("button"))return;selected=e.target.dataset.category;filters.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b===e.target));render();}); search.addEventListener("input",render);render();
}
async function loadSettings(){const data=await getData("settings");const s=data?.settings||{};for(const [id,key] of [["contact-email","EMAIL"],["contact-phone","PHONE"],["contact-address","ADDRESS"]]){const el=document.getElementById(id);if(el&&s[key])el.textContent=s[key];}}
document.addEventListener("DOMContentLoaded",()=>{
 document.querySelector("#year")?.replaceChildren(document.createTextNode(new Date().getFullYear()));
 document.querySelector(".menu-toggle")?.addEventListener("click",()=>document.querySelector(".nav")?.classList.toggle("open"));
 loadProducts();loadSettings();
 const form=document.querySelector("#enquiry-form");form?.addEventListener("submit",async e=>{e.preventDefault();const msg=document.querySelector("#form-message");const d=Object.fromEntries(new FormData(form));msg.textContent="Sending enquiry…";try{if(!apiReady())throw Error("The website database is not connected yet.");const r=await fetch(API,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"enquiry",data:d})});const out=await r.json();if(!out.ok)throw Error(out.error||"Unable to send.");msg.textContent="Thank you! Your enquiry has been submitted.";form.reset();}catch(err){msg.textContent=err.message;}});
});