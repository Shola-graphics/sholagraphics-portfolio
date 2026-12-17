// Sholagraphics public portfolio. Configure Supabase in config.js before publishing.
const CONFIG = window.SHOLA_CONFIG || {};
const SUPABASE_URL = CONFIG.supabaseUrl || "";
const SUPABASE_KEY = CONFIG.supabaseAnonKey || "";
const db = (SUPABASE_URL && SUPABASE_KEY && window.supabase) ? window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY) : null;
const grid=document.getElementById("project-grid"),filters=document.getElementById("filters"),empty=document.getElementById("empty-state"),modal=document.getElementById("project-modal");
let projects=[],activeCategory="All",currentProject=null;
const $=id=>document.getElementById(id);
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function liked(id){return localStorage.getItem("shola-liked-"+id)==="1"}
function viewed(id){return sessionStorage.getItem("shola-viewed-"+id)==="1"}
async function loadProjects(){
  if(!db){projects=[];render();return}
  const {data,error}=await db.from("projects").select("*").eq("published",true).order("created_at",{ascending:false});
  if(error){console.error(error);grid.innerHTML='<div class="empty-state">Could not load projects. Please check the Supabase setup.</div>';return}
  projects=data||[];render();
}
function render(){
  const categories=["All",...new Set(projects.map(p=>p.category).filter(Boolean))];
  filters.innerHTML=categories.map(c=>`<button class="filter ${activeCategory===c?"active":""}" data-category="${escapeHTML(c)}">${escapeHTML(c)} ${c==="All"?`<span>${String(projects.length).padStart(2,"0")}</span>`:""}</button>`).join("");
  const shown=activeCategory==="All"?projects:projects.filter(p=>p.category===activeCategory);
  grid.innerHTML=shown.map(p=>`<article class="project-card" data-id="${p.id}"><div class="project-image">${p.image_url?`<img src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.title)}" loading="lazy">`:`<div class="image-placeholder">SHOLAGRAPHICS · ${escapeHTML(p.category||"CREATIVE")}</div>`}</div><div class="project-meta"><div><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.category||"Creative work")}</p></div><div class="card-stats"><span>◉ ${Number(p.views||0).toLocaleString()}</span><button class="${liked(p.id)?"liked":""}" data-like="${p.id}" aria-label="Like ${escapeHTML(p.title)}">♡ ${Number(p.likes||0).toLocaleString()}</button></div></div></article>`).join("");
  $("all-count").textContent=String(projects.length).padStart(2,"0");empty.hidden=projects.length>0;grid.hidden=projects.length===0;
}
filters.addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(b){activeCategory=b.dataset.category;render()}});
grid.addEventListener("click",async e=>{const like=e.target.closest("[data-like]");if(like){e.stopPropagation();await likeProject(like.dataset.like);return}const card=e.target.closest("[data-id]");if(card)openProject(card.dataset.id)});
async function likeProject(id){
  if(liked(id)){toast("You’ve already liked this project on this device.");return}
  if(!db){toast("Likes will work once the database is connected.");return}
  const {data,error}=await db.rpc("like_project",{project_id:id});
  if(error){console.error(error);toast("Could not save your like. Try again.");return}
  localStorage.setItem("shola-liked-"+id,"1");
  const p=projects.find(x=>x.id===id);if(p)p.likes=Number(data);
  render();if(currentProject?.id===id){$("modal-like").classList.add("liked");$("modal-like").innerHTML="♥ <span>Liked</span>"}
  toast("Thanks for showing love!");
}
async function openProject(id){
  const p=projects.find(x=>x.id===id);if(!p)return;currentProject=p;
  $("modal-category").textContent=p.category||"CREATIVE WORK";$("modal-title").textContent=p.title;$("modal-description").textContent=p.description||"";
  $("modal-image").innerHTML=p.image_url?`<img src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.title)}">`:'<div class="image-placeholder" style="height:260px">SHOLAGRAPHICS</div>';
  $("modal-views").textContent=`${Number(p.views||0).toLocaleString()} views`;
  $("modal-like").classList.toggle("liked",liked(id));$("modal-like").innerHTML=liked(id)?"♥ <span>Liked</span>":"♡ <span>Like this project</span>";
  modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  if(db&&!viewed(id)){sessionStorage.setItem("shola-viewed-"+id,"1");const {data,error}=await db.rpc("view_project",{project_id:id});if(!error){p.views=Number(data);$("modal-views").textContent=`${p.views.toLocaleString()} views`;render()}}
}
$("modal-like").addEventListener("click",()=>currentProject&&likeProject(currentProject.id));
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow=""}
modal.addEventListener("click",e=>{if(e.target.hasAttribute("data-close"))closeModal()});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
document.querySelector(".menu-toggle").addEventListener("click",()=>document.querySelector(".site-header").classList.toggle("nav-open"));
document.querySelectorAll(".site-header nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector(".site-header").classList.remove("nav-open")));
$("year").textContent=new Date().getFullYear();
loadProjects();
