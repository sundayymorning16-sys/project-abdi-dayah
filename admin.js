const SUPABASE_URL="https://dfvkdqnrcowglxzchkku.supabase.co",SUPABASE_ANON_KEY="sb_publishable_mP73PAddDuuTLMaMMdU4Qg_eMmpoEe_";
const configured=!SUPABASE_URL.includes("PASTE_")&&!SUPABASE_ANON_KEY.includes("PASTE_");const db=configured?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
const $=s=>document.querySelector(s);let albums=[];
function status(id,msg,err=false){$(id).textContent=msg;$(id).classList.toggle("danger",err)}
function slug(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function upload(file,folder){const path=`${folder}/${Date.now()}-${slug(file.name)}`;const {data,error}=await db.storage.from("memories").upload(path,file,{upsert:false});if(error)throw error;const {data:u}=db.storage.from("memories").getPublicUrl(data.path);return u.publicUrl}
async function refresh(){
 const [st,tl,al,le,bu]=await Promise.all([db.from("stories").select("*").eq("slug","beginning").maybeSingle(),db.from("timeline").select("*").order("event_date"),db.from("albums").select("*").order("sort_order"),db.from("letters").select("*").order("created_at",{ascending:false}).limit(1),db.from("bucket_items").select("*").order("sort_order")]);
 if(st.data)$("#storyInput").value=st.data.content;
 $("#timelineAdmin").innerHTML=(tl.data||[]).map(x=>`<p>${esc(x.event_date)} — <b>${esc(x.title)}</b> <button class="btn light" data-del-tl="${x.id}">Delete</button></p>`).join("");
 albums=al.data||[];$("#albumSelect").innerHTML=albums.map(a=>`<option value="${a.id}">${esc(a.title)}</option>`).join("");$("#albumAdmin").innerHTML=albums.map(a=>`<p><b>${esc(a.title)}</b> <button class="btn light" data-del-al="${a.id}">Delete album</button></p>`).join("");
 if(le.data?.[0]){$("#letterInput").value=le.data[0].content;$("#letterSignature").value=le.data[0].signature||"Abdi"}
 $("#bucketAdmin").innerHTML=(bu.data||[]).map(x=>`<p>${x.completed?"♥":"♡"} ${esc(x.item)} <button class="btn light" data-del-bu="${x.id}">Delete</button></p>`).join("");
 document.querySelectorAll("[data-del-tl]").forEach(b=>b.onclick=async()=>{await db.from("timeline").delete().eq("id",b.dataset.delTl);refresh()});
 document.querySelectorAll("[data-del-al]").forEach(b=>b.onclick=async()=>{if(confirm("Hapus album ini? Media di dalamnya juga perlu dihapus dari Storage secara terpisah.")){await db.from("albums").delete().eq("id",b.dataset.delAl);refresh()}});
 document.querySelectorAll("[data-del-bu]").forEach(b=>b.onclick=async()=>{await db.from("bucket_items").delete().eq("id",b.dataset.delBu);refresh()});
}
async function init(){if(!configured){status("#loginStatus","Isi URL dan anon key Supabase di admin.js dan app.js terlebih dahulu.",true);return}
 const {data:{session}}=await db.auth.getSession();if(session)showStudio();db.auth.onAuthStateChange((_e,s)=>s?showStudio():hideStudio())}
function showStudio(){$("#loginPanel").classList.add("hidden");$("#studio").classList.remove("hidden");refresh()}
function hideStudio(){$("#loginPanel").classList.remove("hidden");$("#studio").classList.add("hidden")}
$("#loginBtn").onclick=async()=>{const {error}=await db.auth.signInWithPassword({email:$("#email").value,password:$("#password").value});status("#loginStatus",error?error.message:"Signed in.")};
$("#logoutBtn").onclick=()=>db.auth.signOut();
$("#saveStory").onclick=async()=>{const {error}=await db.from("stories").upsert({slug:"beginning",content:$("#storyInput").value},{onConflict:"slug"});status("#storyStatus",error?error.message:"Cerita berhasil disimpan.",!!error)};
$("#addTimeline").onclick=async()=>{const {error}=await db.from("timeline").insert({event_date:$("#tlDate").value,title:$("#tlTitle").value,description:$("#tlDesc").value});status("#tlStatus",error?error.message:"Momen berhasil ditambahkan.",!!error);if(!error)refresh()};
$("#createAlbum").onclick=async()=>{try{let cover=null;const f=$("#albumCover").files[0];if(f)cover=await upload(f,"covers");const {error}=await db.from("albums").insert({title:$("#albumTitle").value,album_date:$("#albumDate").value,description:$("#albumDesc").value,cover_url:cover});if(error)throw error;status("#albumStatus","Album berhasil dibuat.");refresh()}catch(e){status("#albumStatus",e.message,true)}};
$("#uploadMedia").onclick=async()=>{try{const id=$("#albumSelect").value,files=[...$("#mediaFiles").files];if(!id||!files.length)throw Error("Pilih album dan file terlebih dahulu.");for(let i=0;i<files.length;i++){const f=files[i],url=await upload(f,"albums");const {error}=await db.from("album_media").insert({album_id:id,file_url:url,media_type:f.type.startsWith("video/")?"video":"image",caption:f.name,sort_order:i});if(error)throw error}status("#mediaStatus",`${files.length} file berhasil diunggah.`)}catch(e){status("#mediaStatus",e.message,true)}};
$("#saveLetter").onclick=async()=>{const {error}=await db.from("letters").insert({content:$("#letterInput").value,signature:$("#letterSignature").value});status("#letterStatus",error?error.message:"Surat berhasil disimpan.",!!error)};
$("#addBucket").onclick=async()=>{const {error}=await db.from("bucket_items").insert({item:$("#bucketInput").value});status("#bucketStatus",error?error.message:"Bucket list ditambahkan.",!!error);if(!error)refresh()};
$("#saveMusic").onclick=async()=>{try{const f=$("#musicFile").files[0];if(!f)throw Error("Pilih file audio terlebih dahulu.");const url=await upload(f,"soundtrack");const {data}=await db.from("site_settings").select("id").limit(1).maybeSingle();const payload={music_url:url};const result=data?.id?await db.from("site_settings").update(payload).eq("id",data.id):await db.from("site_settings").insert(payload);if(result.error)throw result.error;status("#musicStatus","Soundtrack berhasil diperbarui.")}catch(e){status("#musicStatus",e.message,true)}};
init();
