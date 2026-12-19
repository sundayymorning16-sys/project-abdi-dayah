const SUPABASE_URL = "https://dfvkdqnrcowglxzchkku.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_mP73PAddDuuTLMaMMdU4Qg_eMmpoEe_";
const configured = !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const db = configured ? window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY) : null;
const $ = s=>document.querySelector(s);
const audio=$("#bgMusic"), musicBtn=$("#musicToggle"), musicLabel=$("#musicLabel");
let musicUrl=null;
function revealSetup(){const els=document.querySelectorAll(".reveal");if(!("IntersectionObserver" in window)){els.forEach(e=>e.classList.add("visible"));return}const io=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting){x.target.classList.add("visible");io.unobserve(x.target)}}),{threshold:.12});els.forEach(e=>io.observe(e))}
revealSetup();
async function loadPublic(){
 if(!db)return;
 try{
  const [settings,story,timeline,albums,letters,bucket]=await Promise.all([
   db.from("site_settings").select("*").limit(1).maybeSingle(),
   db.from("stories").select("*").eq("slug","beginning").maybeSingle(),
   db.from("timeline").select("*").order("event_date",{ascending:true}),
   db.from("albums").select("*, album_media(*)").order("sort_order"),
   db.from("letters").select("*").order("created_at",{ascending:false}).limit(1),
   db.from("bucket_items").select("*").order("sort_order")
  ]);
  if(settings.data?.music_url){musicUrl=settings.data.music_url;audio.src=musicUrl}
  if(story.data?.content)$("#storyText").innerHTML=story.data.content;
  if(timeline.data?.length)$("#timelineList").innerHTML=timeline.data.map(t=>`<article class="timeline-item reveal visible"><div class="timeline-date">${esc((t.event_date||"").toUpperCase())}</div><div class="timeline-dot"></div><div><h3>${esc(t.title)}</h3><p>${esc(t.description||"")}</p></div></article>`).join("");
  if(albums.data?.length)$("#albumGrid").innerHTML=albums.data.map(a=>`<button class="album-card" data-album="${a.id}"><div class="album-cover" style="background-image:linear-gradient(#0001,#0002),url('${safeUrl(a.cover_url)}');background-size:cover;background-position:center"><span>✧</span></div><div class="album-meta"><h3>${esc(a.title)}</h3><p>${esc(a.album_date||"")} · ${esc(a.description||"")}</p></div></button>`).join("");
  if(letters.data?.length)$("#letterContent").innerHTML=`<div class="letter-mark">“</div>${letters.data[0].content}<div class="signature">With love, <span>${esc(letters.data[0].signature||"Abdi")}</span></div>`;
  if(bucket.data?.length)$("#bucketList").innerHTML=bucket.data.map(b=>`<li><span class="bucket-check">${b.completed?"♥":"♡"}</span>${esc(b.item)}</li>`).join("");
  document.querySelectorAll("[data-album]").forEach(b=>b.addEventListener("click",()=>openAlbum(albums.data.find(a=>a.id===b.dataset.album))));
 }catch(e){console.warn("Supabase belum siap atau tabel belum dibuat:",e)}
}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeUrl(s=""){return /^https?:\/\//i.test(s)?s:""}
function openAlbum(a){if(!a)return;$("#modalTitle").textContent=a.title;$("#modalDate").textContent=a.album_date||"OUR MEMORIES";$("#modalDescription").textContent=a.description||"";const media=(a.album_media||[]).sort((x,y)=>(x.sort_order||0)-(y.sort_order||0));$("#modalMedia").innerHTML=media.map(m=>m.media_type==="video"?`<video controls playsinline src="${safeUrl(m.file_url)}"></video>`:`<img loading="lazy" src="${safeUrl(m.file_url)}" alt="${esc(m.caption||a.title)}">`).join("")||"<p>Album ini belum memiliki foto atau video.</p>";$("#albumModal").classList.add("open")}
$("#closeModal").addEventListener("click",()=>$("#albumModal").classList.remove("open"));$("#albumModal").addEventListener("click",e=>{if(e.target.id==="albumModal")e.currentTarget.classList.remove("open")});
musicBtn.addEventListener("click",async()=>{if(!audio.src){alert("Musik belum ditambahkan. Atur file musik melalui dashboard admin.");return}if(audio.paused){try{await audio.play();musicLabel.textContent="Pause our song"}catch(e){musicLabel.textContent="Tap to play"}}else{audio.pause();musicLabel.textContent="Play our song"}});
loadPublic();
