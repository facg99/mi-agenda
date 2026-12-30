/* Versión instalable: inicio de sesión, nube (Firebase), descarga y restauración de copias */
(()=>{const cfg=typeof firebaseConfig!=='undefined'?firebaseConfig:null;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js');
const downloads={save:async({filename,data})=>{const file=new File([data],filename,{type:'application/json'});
if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file]});
const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}};
const overlay=html=>{const d=document.createElement('div');d.id='login';d.style.cssText='position:fixed;inset:0;z-index:100;background:var(--bg);display:grid;place-content:center;padding:24px';d.innerHTML=`<div class="c" style="width:min(340px,86vw)">${html}</div>`;document.body.append(d);return d};
let auth,store,user;
const signIn=()=>new Promise(done=>{let box;auth.onAuthStateChanged(u=>{if(u){user=u;box?.remove();done()}else if(!box){
box=overlay('<h2>Mi agenda</h2><form style="flex-direction:column"><input type="email" name="e" placeholder="Correo" autocomplete="username" required><input type="password" name="p" placeholder="Contraseña" autocomplete="current-password" required><button>Entrar</button></form><div class="m" role="status"></div>');
box.querySelector('form').addEventListener('submit',async ev=>{ev.preventDefault();ev.stopPropagation();const f=ev.target,msg=box.querySelector('[role=status]');msg.textContent='Entrando…';try{await auth.signInWithEmailAndPassword(f.e.value.trim(),f.p.value)}catch(x){msg.textContent=x.code==='auth/network-request-failed'?'Sin internet. Revisa tu conexión.':'No pude entrar. Revisa correo y contraseña.'}})}})});
const db={collection:path=>{const col=store.collection(path);return{
onSnapshot:(ok,fail)=>col.onSnapshot({includeMetadataChanges:true},s=>ok({docs:s.docs.map(d=>({id:d.id,data:()=>JSON.parse(d.data().j)})),metadata:s.metadata}),fail),
doc:id=>({set:v=>col.doc(id).set({j:JSON.stringify(v)})})}}};
let started=null;const start=()=>started=started||(async()=>{if(!window.firebase)throw new Error('sin SDK');firebase.initializeApp(cfg);auth=firebase.auth();store=firebase.firestore();await signIn()})();
window.claude={use:async n=>{if(n==='downloads')return downloads;if(!cfg)return null;
try{await start()}catch(e){overlay('<h2>Sin conexión</h2><p>No pude conectar con tu nube. Revisa tu internet y vuelve a abrir la agenda.</p>');return new Promise(()=>{})}
return n==='user'?{id:async()=>user.uid}:n==='db'?db:null}};
addEventListener('DOMContentLoaded',()=>{const base=draw;draw=function(){base();const copy=document.querySelector('[data-x=copy]');if(!copy)return;const card=copy.closest('.c');
card.insertAdjacentHTML('beforeend','<label class="m">Restaurar una copia<input type="file" id="restore" accept=".json,application/json"></label>'+(cfg&&auth?.currentUser?'<button class="sec" id="logout">Cerrar sesión</button>':''))};draw()});
document.addEventListener('change',async e=>{if(e.target.id!=='restore'||!e.target.files[0])return;const msg=()=>document.getElementById('bk');
try{const data=JSON.parse(await e.target.files[0].text());if(!data||!Array.isArray(data.tasks)||!Array.isArray(data.diary))throw 0;
if(cfg&&!ready){msg().textContent='Espera a que cargue la nube y prueba otra vez.';return}
if(!confirm('Se reemplazará lo que hay ahora por la copia. ¿Continuar?'))return;
S=data;norm();save();draw();msg().textContent='Copia restaurada.'}catch(x){msg().textContent='Ese archivo no es una copia de tu agenda.'}});
document.addEventListener('click',async e=>{if(e.target.id!=='logout')return;if(!confirm('¿Cerrar sesión en este teléfono?'))return;await auth.signOut();localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-antes');location.reload()});
})();
