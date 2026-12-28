// Notificaciones Web Push: permiso, suscripción de este dispositivo y presencia.
window.Push=({db,user})=>{
const URL_="https://tycdxxznjoweukbnseip.supabase.co/functions/v1/push";
const supported="serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const reg=()=>navigator.serviceWorker.ready,current=async()=>supported?(await reg()).pushManager.getSubscription():null;
const wanted=()=>localStorage.getItem("push")==="1";
const bytes=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));
let timer=null,reminders=true;
async function save(sub){const j=sub.toJSON(),r=await db.rpc("save_push",{e:j.endpoint,k:j.keys.p256dh,a:j.keys.auth,z:Intl.DateTimeFormat().resolvedOptions().timeZone,r:reminders});if(r.error)throw r.error;window.pushOn=true}
const ping=active=>{if(user()&&window.pushOn)db.rpc("ping_presence",{active}).then(()=>{},()=>{})};
async function subscribe(){
  let sub=await current();
  if(!sub){const {key}=await (await fetch(URL_)).json();sub=await (await reg()).pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes(key)})}
  return sub;
}
async function sync(){
  try{
    if(!supported||!wanted()||Notification.permission!=="granted"){window.pushOn=false;return}
    const sub=await subscribe(),old=await db.from("push_subscriptions").select("reminders").eq("endpoint",sub.endpoint).maybeSingle();
    if(old.data)reminders=old.data.reminders;
    await save(sub);ping(!document.hidden);
    if(!timer){timer=setInterval(()=>{if(!document.hidden)ping(true)},30000);document.addEventListener("visibilitychange",()=>ping(!document.hidden))}
  }catch(e){window.pushOn=false}
}
async function off(){
  localStorage.removeItem("push");window.pushOn=false;
  try{const sub=await current();if(sub){await db.from("push_subscriptions").delete().eq("endpoint",sub.endpoint);await sub.unsubscribe()}}catch(e){}
}
function settings(box){
  const zone=el("div",null,null,box);
  const draw=()=>{
    zone.textContent="";
    if(!supported){el("p","mut","Para recibir notificaciones en iPhone, agregá Jan Sona a la pantalla de inicio y abrila desde ese ícono.",zone);return}
    if(Notification.permission==="denied"){el("p","mut","Las notificaciones están bloqueadas. Activalas para Jan Sona en los ajustes del celular.",zone);return}
    const on=wanted()&&Notification.permission==="granted";
    const b=btn("Notificaciones: "+(on?"sí":"no"),zone,async()=>{
      b.disabled=true;
      try{
        if(on)await off();
        // El permiso se pide directamente al tocar, como exige el teléfono.
        else if(await Notification.requestPermission()==="granted"){localStorage.setItem("push","1");await sync();if(!window.pushOn){localStorage.removeItem("push");toast("No pude activarlas. Probá otra vez.")}}
      }catch(e){toast("No pude cambiarlo. Probá otra vez.")}
      draw();
    },"wide");
    if(on){const r=btn("Recordatorio de racha: "+(reminders?"sí":"no"),zone,async()=>{reminders=!reminders;try{await save(await subscribe())}catch(e){reminders=!reminders;toast("No pude guardarlo.")}draw()},"wide")}
  };
  draw();if(wanted())sync().then(draw);
}
return{sync,off,settings};
};
