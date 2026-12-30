// Lógica de la app.
const $=i=>document.getElementById(i),S=$("app");
function el(t,c,x,p){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;if(p)p.append(e);return e}
function btn(x,p,f,c){const b=el("button",c,x,p);b.type="button";b.onclick=f;return b}
function load(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
const obj=v=>v&&typeof v=="object"&&!Array.isArray(v)?v:{},num=v=>Number.isFinite(v)&&v>0?v:0;
const DEF=()=>({streak:0,day:"",pts:0,les:0,auto:true,lvl:"",exams:[],goal:5,theme:"",games:0,ok:0,bad:0,chats:0,best:0,top:{},allw:false});
function cleanSt(o){const d=DEF(),r=Object.assign({},d,obj(o));for(const k in d)if(typeof r[k]!=typeof d[k])r[k]=d[k];for(const k of ["streak","pts","les","games","ok","bad","chats","best"])r[k]=num(r[k]);if(![5,10,15,20].includes(r.goal))r.goal=5;r.top=obj(r.top);if(!Array.isArray(r.exams))r.exams=[];if(!Array.isArray(r.seen))delete r.seen;if(!Array.isArray(obj(r.today).ids))r.today=null;if(r.av&&!(["e","g","p"].includes(r.av.t)))delete r.av;return r}
const cleanH=h=>(Array.isArray(h)?h:[]).filter(m=>m&&(m.role=="user"||m.role=="assistant")&&typeof m.content=="string").slice(-60);
function cleanP(o,old){const r={v:2,w:{},fav:[]},q=obj(o);for(let i=0;i<W.length;i++){const a=obj(q.w)[i];if(Array.isArray(a))r.w[i]=[0,1,2,3,4,5].map(n=>num(a[n]));else if(Array.isArray(old)&&old.includes(i))r.w[i]=[1,1,0,0,2,0]}if(Array.isArray(q.fav))r.fav=q.fav.filter(i=>Number.isInteger(i)&&W[i]);return r}
let P=cleanP(load("p",null),load("p",null)?[]:load("k",[])),st=cleanSt(load("st",{})),hist=cleanH(load("h",[]));
const known=new Set(),sync=()=>{known.clear();for(const i in P.w)if(P.w[i][4]>=2)known.add(+i)};sync();
const rw=i=>P.w[i]||[0,0,0,0,0,0],STATE=["nueva","en repaso","aprendida","aprendida","dominada","dominada"];
const state=i=>rw(i)[0]?STATE[Math.min(5,rw(i)[4])]||"en repaso":"nueva";
const WAIT=[0,.007,1,3,7,14];let recent=[];
function rec(i,ok){const a=rw(i).slice(),now=Date.now();a[0]++;a[3]=now;
if(ok){a[1]++;if(now>=a[5]){a[4]=Math.min(5,a[4]+1);a[5]=now+WAIT[a[4]]*864e5}const t=td();if(!t.ids.includes(i))t.ids.push(i)}else{a[2]++;a[4]=Math.max(0,a[4]-2);a[5]=now}
P.w[i]=a;put("p",P);sync();recent=[...recent,ok?1:0].slice(-10)}
const errors=()=>Object.keys(P.w).map(Number).filter(i=>rw(i)[2]&&rw(i)[4]<4).sort((a,b)=>rw(b)[2]-rw(a)[2]||rw(b)[3]-rw(a)[3]);
const due=()=>Object.keys(P.w).map(Number).filter(i=>rw(i)[0]&&rw(i)[5]<=Date.now());
const pri=i=>!rw(i)[0]?2:rw(i)[5]<=Date.now()?(rw(i)[2]?0:1):3+rw(i)[4];
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),ALL=W.map((w,i)=>i);
const dayOf=o=>new Date(Date.now()-o*864e5).toDateString();
const gap=()=>st.day?Math.round((Date.parse(dayOf(0))-Date.parse(st.day))/864e5):99;
const streak=()=>gap()<=1?st.streak:0;
function act(p){if(p&&gap()>0){st.streak=streak()+1;st.day=dayOf(0)}st.pts+=p;st.best=Math.max(st.best||0,st.streak);put("st",st);check()}
const td=()=>st.today&&st.today.d==dayOf(0)?st.today:(st.today={d:dayOf(0),ids:[]});
const ACH=[["🌸","Primera palabra",()=>known.size>0],["💗","10 palabras",()=>known.size>=10],["🎀","Primera lección",()=>st.les>0],["⭐","7 días de racha",()=>(st.best||st.streak)>=7],["🍓","Primer juego",()=>st.games>0],["💌","Primera charla",()=>st.chats>0||hist.length>0],["🌷","100 palabras",()=>known.size>=100]];
function toast(t){const d=el("div","toast",t,document.body);d.setAttribute("role","status");party();setTimeout(()=>d.remove(),2600)}
function check(){theme();st.seen=st.seen||[];ACH.forEach(([i,t,f])=>{if(f()&&!st.seen.includes(t)){st.seen.push(t);toast(i+" Logro: "+t)}});put("st",st)}
const ids=k=>DECKS[k].split(" ").map(w=>W.indexOf(w));
const LV=Object.keys(DECKS),DESC=["Arman la oración","Quién y qué","Dónde, hacia, por qué, con qué","Van antes de otro verbo","Seres vivos (nombres)","Elementos y alimentos","Partes y formas del cuerpo","Objetos y conceptos","Verbos","Cómo es (adjetivos)","Cuánto y dónde"],EXP=["No son cosas: ordenan la frase. li va antes de la acción (jan li moku), e marca lo que recibe la acción (mi moku e kili), la pone un contexto antes, pi agrupa palabras y o sirve para pedir o llamar.","Reemplazan nombres. Con mi y sina solos no se usa li: mi moku. seme va en el lugar de lo que querés preguntar: sina moku e seme?","Van antes de un nombre para sumar información: mi lon tomo (estoy en casa), mi toki tawa sina (te hablo a vos). También pueden funcionar como verbo.","Cambian el sentido de la acción: mi wile moku (quiero comer), mi ken toki (puedo hablar), mi kama sona (estoy aprendiendo).","Nombran seres. Se describen poniendo palabras después: jan pona (amigo), soweli lili (animalito).","Suelen ser nombres, pero cambian según el lugar: telo es agua y también lavar. moku es comida y también comer.","Nombran partes del cuerpo o formas. Algunas sirven de verbo: lawa es cabeza y también dirigir.","Nombran objetos e ideas. Combinadas crean palabras nuevas: tomo tawa (vehículo), lipu sona (libro de estudio).","Van después de li (o directo tras mi y sina). Si la acción recae en algo, se usa e: mi jo e lipu.","Van DESPUÉS de lo que describen: kili loje (fruta roja). También pueden ser el estado: mi pona (estoy bien).","Los números van después del nombre: jan tu (dos personas). Las posiciones suelen usarse con lon: lon sewi (arriba)."];
const got=k=>ids(k).filter(i=>known.has(i)).length,passed=n=>{if(st.exams.includes(LV[n]))return true;const a=ids(LV[n]),ok=a.reduce((t,i)=>t+rw(i)[1],0),bad=a.reduce((t,i)=>t+rw(i)[2],0);return got(LV[n])>=Math.ceil(a.length*.7)&&ok>=(ok+bad)*.6};
const current=()=>{let n=0;while(n<LV.length-1&&passed(n))n++;return n};
function glyph(i,p,c){const e=el("span","sg "+(c||""),null,p),v=(i%12)/11*100+"% "+Math.floor(i/12)/9*100+"%";e.style.webkitMaskPosition=v;e.style.maskPosition=v;e.setAttribute("role","img");e.setAttribute("aria-label",W[i]);return e}
let turn=0;const voices=()=>window.speechSynthesis?speechSynthesis.getVoices().filter(x=>x.lang.startsWith("es")):[];voices();
function say(t,v){if(!window.speechSynthesis)return;speechSynthesis.cancel();const id=++turn,q=t.replace(/j/g,"i").trim(),a=v?q.split(/\s+/):[q];let n=0;const go=()=>{if(id!=turn||n>=a.length)return;const u=new SpeechSynthesisUtterance(a[n++]);u.lang="es-ES";u.rate=v||.9;u.pitch=1.15;const vs=voices(),best=vs.find(x=>x.name==st.voice)||vs.find(x=>/paulina|m[oó]nica|marisol|helena|elvira|dalia|elena|google espa/i.test(x.name))||vs[0];if(best){u.voice=best;u.lang=best.lang}u.onend=()=>setTimeout(go,300);speechSynthesis.speak(u)};go()}
const audio=(t,p)=>{const r=el("div","row",null,p);btn("🔊 Escuchar",r,()=>say(t),"soft");btn("🐢 Lento",r,()=>say(t,.55),"soft");btn("⏹",r,()=>{turn++;window.speechSynthesis?.cancel()},"soft").setAttribute("aria-label","Detener audio")};
const pron=w=>(w.match(/[^aeiou]?[aeiou](n(?![aeiou]))?/g)||[]).join("")!=w?w:(w.match(/[^aeiou]?[aeiou](n(?![aeiou]))?/g)||[w]).map((s,n)=>(n?s:s.toUpperCase()).replace(/j/i,m=>m=="J"?"Y":"y")).join("-");
const PH=[["mi moku e kili","Yo como fruta"],["sina pona","Sos bueno"],["mi wile e telo","Quiero agua"],["jan li lape","La persona duerme"],["soweli li suli","El animal es grande"],["mi tawa tomo","Voy a casa"],["ona li toki","Él o ella habla"],["suno li jelo","El sol es amarillo"],["mi olin e sina","Te amo"],["kala li lon telo","El pez está en el agua"],["sina pilin seme","¿Cómo te sentís?"],["mi sona e toki pona","Sé toki pona"],["meli li lukin e mun","La mujer mira la luna"],["waso li lili","El pájaro es chico"],["mi jo e lipu","Tengo un libro"],["kasi li laso","La planta es verde"]];
function party(){for(let n=0;n<7;n++){const c=ico(el("span","conf",null,document.body),[emo("party"),"🎀","⭐",emo("face")][n%4]);c.style.left=Math.random()*95+"%";c.style.animationDelay=Math.random()*.3+"s";setTimeout(()=>c.remove(),1800)}}
const bar=(v,p)=>{const b=el("div","bar",null,p);el("i",null,null,b).style.width=v+"%"};
function page(title,sub){S.textContent="";const p=el("section","pg",null,S);el("h1",null,title,p);if(sub)el("p","mut",sub,p);S.scrollTop=0;return p}
const ICON=["🧩","🙋","🧭","🔑","🧑","🌿","🖐️","🏠","🏃","🎨","🔢"],short=k=>k.slice(k.indexOf(" ")+1);
function advice(){const e=errors().length,d=due(),n=current(),a=ids(LV[n]),need=Math.ceil(a.length*.7)-got(LV[n]);
if(e)return["Te conviene repasar "+e+" palabra(s) que te cuestan.",()=>cards(errors())];
if(d.length){const days=Math.floor((Date.now()-Math.min(...d.map(i=>rw(i)[3])))/864e5);return[days>1?"Hace "+days+" días que no repasás algunas palabras.":"Tenés "+d.length+" palabra(s) para repasar.",()=>cards(d)]}
if(need>0)return["Te faltan "+need+" palabra(s) aprendidas para completar esta etapa.",()=>cards(LV[n])];
return passed(n)?["Ya completaste esta etapa. Podés avanzar.",()=>go("learn")]:["Practicá un juego para mejorar tus aciertos.",()=>go("games")]}
// Nombres propios: en sitelen pona van en un cartucho; cada símbolo aporta su primera letra.
const LETRA={a:"ala",e:"e",i:"ijo",o:"ona",u:"uta",j:"jan",k:"kala",l:"lipu",m:"ma",n:"nena",p:"pona",s:"suno",t:"toki",w:"waso"};
const esNombre=n=>/^([jklmnpstw]?[aeiou]n?)([jklmnpstw][aeiou]n?)*$/i.test(n)&&!/ji|ti|wo|wu|nn|nm/i.test(n);
function cartouche(name,p){const c=el("span","cart",null,p);c.title=name;c.setAttribute("aria-label",name);[...name.toLowerCase()].forEach(l=>{if(LETRA[l])glyph(W.indexOf(LETRA[l]),c);else el("span",null,l,c)});return c}
function sitelenLine(text,p){(text.match(/[A-Za-zÁÉÍÓÚÑáéíóúñ]+/g)||[]).forEach(w=>{const i=W.indexOf(w.toLowerCase());if(i>=0)glyph(i,p);else if(w[0]!==w[0].toLowerCase())cartouche(w,p)})}
function nameTool(p,label,onAdd){
  const box=el("div","nametool",null,p),input=el("input",null,null,box),view=el("div","center",null,box),msg=el("small","mut",null,box);
  input.placeholder="Nombre propio (ej: Malija)";input.maxLength=20;input.setAttribute("aria-label","Nombre propio");
  const value=()=>{const v=input.value.trim().toLowerCase().replace(/[^a-z]/g,"");return v?v[0].toUpperCase()+v.slice(1):""};
  input.oninput=()=>{view.textContent="";const v=value();msg.textContent="";if(!v)return;cartouche(v,view);msg.textContent=esNombre(v)?v+" ♡ suena a toki pona":"Ojo: "+v+" no respeta los sonidos de toki pona (mirá la guía)."};
  input.onkeydown=e=>{if(e.key==="Enter")e.preventDefault()};
  if(onAdd)btn(label,box,()=>{const v=value();if(v){onAdd(v);input.value="";view.textContent="";msg.textContent=""}},"soft wide");
}
function guide(){
  mark("home");const p=page("Abecedario y frases");
  const card=(t,lines)=>{const c=el("div","card",null,p);el("h2",null,t,c);lines.forEach(x=>el("p",null,x,c));return c};
  const a=card("Las 14 letras",["Vocales: a e i o u (suenan como en español).","Consonantes: j k l m n p s t w. La j suena como la “y” suave (i) y la w como “u” (waso = uáso)."]),g=el("div","letters",null,a);
  Object.keys(LETRA).forEach(l=>{const c=el("div",null,null,g);el("b",null,l,c);glyph(W.indexOf(LETRA[l]),c);el("small","mut",LETRA[l],c)});
  card("✓ Permitido",["Sílabas: (consonante) + vocal + (n). Ej: a, mi, pan, lon.","Empezar con vocal solo la primera sílaba: ale, insa.","Terminar en vocal o en n. El acento va en la primera sílaba."]);
  card("✗ Prohibido",["Las sílabas ji, ti, wo y wu.","Las letras b c d f g h ñ q r v x y z.","Dos vocales juntas, dos consonantes juntas (salvo n + consonante) y las combinaciones nn o nm."]);
  const n=card("Nombres propios",["Van con mayúscula después de una palabra: jan Malija (María), ma Alensina (Argentina).","En sitelen pona van dentro de un cartucho. Probá el tuyo:"]);nameTool(n);
  const f=card("Cómo armar frases",[]);
  [["1. Quién + li + qué hace","soweli li moku","El animal come"],["2. Con mi o sina solos no va li","mi lape","Yo duermo"],["3. e marca lo que recibe la acción","jan li moku e kili","La persona come fruta"],["4. La descripción va después","tomo lili","Casa chica"],["5. pi agrupa dos o más descripciones","tomo pi jan pona","La casa del amigo"],["6. la pone el contexto primero","tenpo ni la mi pali","Ahora trabajo"],["7. Preguntas: seme o repetir con ala","sina pona ala pona?","¿Estás bien?"],["8. o para pedir o llamar","o kama","¡Vení!"],["9. nimi para decir tu nombre","nimi mi li Ana","Me llamo Ana"]].forEach(([t,tp,es])=>{el("b",null,t,f);const s=el("div","sline",null,f);sitelenLine(tp,s);el("p",null,tp+" — "+es,f)});
  btn("Volver al inicio",p,()=>go("home"),"wide");
}
function home(){const p=page("jan sona ♡"),n=current(),pc=Math.round(known.size/W.length*100),hero=el("div","hero",null,p);p.textContent="";p.append(hero);ico(el("div","face",null,hero),emo("face"));const t=el("div",null,null,hero);el("h1",null,"jan sona ♡",t);el("p","mut","toki! Qué lindo verte por acá",t);
const h=el("div","card",null,p);el("small","mut","Nivel "+(n+1)+" de "+LV.length,h);el("h2",null,ICON[n]+" "+short(LV[n]),h);bar(pc,h);el("p",null,pc+"% ♡ "+known.size+" palabras · racha: "+streak()+" días",h);btn("Continuar aprendiendo",h,()=>cards(LV[n]),"main");
const [tip,doit]=advice();btn("✨ "+tip,p,doit,"soft wide");const rr=el("div","row",null,p);btn("📕 Diccionario",rr,()=>dict());btn("🔤 Abecedario y frases",rr,guide);btn("♡ Mis palabras",rr,()=>dict("fav"));btn("🩹 Mis errores",rr,()=>dict("err"));const w=td().ids.length,GOAL=st.goal;el("h2",null,"Hoy",p);const d=el("div","card",null,p);el("b",null,w+" de "+GOAL+" palabras practicadas",d);bar(Math.min(100,w/GOAL*100),d);el("small","mut",w>=GOAL?"¡Objetivo cumplido! 🎀":"Objetivo diario: "+GOAL+" · faltan "+(GOAL-w),d);
const g=el("div","grid three",null,p);[[emo("cards"),"Tarjetas",()=>cards(LV[n]),""],[emo("games"),"Juegos",()=>go("games"),"t1"],[emo("talk"),"Charlar",()=>go("chat"),"t2"]].forEach(([i,t,f,c])=>{const b=btn("",g,f,"tile "+c);ico(el("span","ico",null,b),i);el("span",null,t,b)})}
function learn(){const p=page("Tu recorrido","Aprobá el examen de una etapa (7 de cada 10) para abrir la siguiente."),n=current();
LV.forEach((k,i)=>{const done=passed(i),open=i<=n||done,row=el("div","path"+(done?" done":i==n?" now":""),null,p);el("span","dot",done?"✓":open?ICON[i]:"🔒",row);const b=btn("",row,()=>cards(k),"stage");b.disabled=!open;el("b",null,short(k),b);el("small","mut",DESC[i],b);if(i==n)el("small",null,EXP[i],b);bar(got(k)/ids(k).length*100,b);if(open)btn(st.exams.includes(k)?"✓ Examen aprobado · repetir":"📝 Rendir examen",p,()=>exam(k),"soft wide");el("small",null,got(k)+" de "+ids(k).length+" · "+(done?"completada ♡":i==n?"estás acá 🎀":open?"abierta":"bloqueada"),b)});
btn("Repaso libre: las 120 palabras",p,()=>cards("all"),"soft wide")}
function cards(k){mark("learn");const list=Array.isArray(k),all=list?k:k=="all"?ALL:ids(k);let q=mix(all).sort((a,b)=>pri(a)-pri(b)).slice(0,20);const total=q.length;let done=0;
const next=()=>{const p=page(list?"Mi repaso":k=="all"?"Repaso libre":short(k));if(!q.length){st.les++;act(10);party();el("div","big","🎀",p);el("h2","center","¡pona! Lección completa",p);if(LV.includes(k))btn("📝 Hacer el examen",p,()=>exam(k),"main");btn("Seguir",p,()=>go("learn"),"soft wide");return}
const n=LV.indexOf(k);if(n>=0)el("p","mut",EXP[n],p);el("small","mut",done+1+" / "+total+" ♡",p);bar(done/total*100,p);const i=q[0],c=el("button","flash in",null,p);c.type="button";let back=false,lock=false;
const face=()=>{c.textContent="";c.className="flash "+(back?"back":"in");glyph(i,c,back?"big":"huge");el("span","word",W[i],c);if(!back){el("small","mut","↻ Tocá para girar",c);return}
el("span",null,"Se dice "+pron(W[i]),c);el("b",null,G[i],c);el("small",null,LV[func(i)]+": "+DESC[func(i)].toLowerCase(),c);const ex=PH.find(x=>x[0].split(" ").includes(W[i]));if(ex){el("span",null,"“"+ex[0]+"”",c);el("small","mut",ex[1],c)}};
c.onclick=()=>{back=!back;face();if(back&&st.auto)say(W[i])};face();audio(W[i],p);const help=el("div","card",null,p);help.hidden=true;el("b",null,W[i]+" = "+G[i],help);el("p",null,NOTE[i],help);el("small","mut",LV[func(i)]+": "+EXP[func(i)],help);btn("🤔 Tengo dudas",p,()=>{help.hidden=!help.hidden},"soft wide");
const r=el("div","row",null,p),answer=yes=>{if(lock)return;lock=true;const before=current();rec(i,yes);if(yes){q.shift();done++}else q.push(q.shift());act(yes?2:0);if(current()>before)toast("🌷 ¡Desbloqueaste una etapa!");c.className+=" out";setTimeout(()=>{if(p.isConnected!==false)next()},220)};
btn("↻ Necesito practicar",r,()=>answer(false),"warm");btn("♡ La sé",r,()=>answer(true),"main")};next()}
function exam(k){mark("learn");const qs=mix(ids(k)).slice(0,10),wrong=[];let n=0;
const next=()=>{const p=page("Examen: "+short(k));if(n==qs.length){const okN=n-wrong.length,pass=okN>=Math.ceil(n*.7),at=LV.indexOf(k);if(pass){if(!st.exams.includes(k))st.exams.push(k);party()}st.les++;act(okN*2);
el("div","big",pass?"🎀":"🌱",p);el("h2","center",okN+" de "+n+(pass?" · ¡Aprobado!":" · Todavía no"),p);el("p","center",pass?(at<LV.length-1?"Se abrió la etapa siguiente.":"Completaste la última etapa."):"Necesitás "+Math.ceil(n*.7)+". Repasá estas y probá de nuevo.",p);
wrong.forEach(i=>{const c=el("div","card",null,p);el("b",null,W[i]+" = "+G[i],c);el("p","mut",NOTE[i],c)});
if(pass&&at<LV.length-1)btn("Ir a la etapa siguiente",p,()=>cards(LV[at+1]),"main");else if(!pass)btn("Repasar la lección",p,()=>cards(k),"main");btn("Intentar el examen otra vez",p,()=>exam(k),"wide");btn("Volver al recorrido",p,()=>go("learn"),"soft wide");return}
el("small","mut","Pregunta "+(n+1)+" de "+qs.length,p);bar(n/qs.length*100,p);const i=qs[n],box=el("div","card center",null,p);glyph(i,box,"huge");el("div","word",W[i],box);const o=el("div","grid",null,p);let done=false;
mix([i,...mix(ALL.filter(x=>x!=i&&G[x]!=G[i])).slice(0,3)]).forEach(x=>btn(G[x],o,()=>{if(done)return;done=true;rec(i,x==i);if(x!=i)wrong.push(i);n++;next()},"opt"))};next()}
const GAMES=[["sym","💗","Elegí la traducción","Del símbolo al español"],["rev","🔮","Reconocé palabras","De la palabra al sitelen"],["pairs","🎀","Uní parejas","Símbolo y significado"],["fill","🧁","Completá la frase","Falta una palabra"],["order","⭐","Ordená la oración","Armala en toki pona"],["ear","🎧","Escuchá y elegí","Entrená el oído"]];
function games(){mark("games");const p=page("Juegos","Elegí cómo querés practicar hoy."),g=el("div","grid",null,p);GAMES.forEach(([k,i,t,d],n)=>{const b=btn("",g,()=>play(k),"tile t"+n%3);el("span","ico",i,b);el("b",null,t,b);el("small",null,d,b)})}
let bag=[];
const pool=()=>st.allw?ALL:LV.slice(0,current()+1).flatMap(ids);
function draw(n){const out=[],rate=recent.length<5?.7:recent.reduce((a,b)=>a+b,0)/recent.length;
while(out.length<n){if(!bag.length){bag=mix(pool());if(rate>.8)bag.sort((a,b)=>rw(a)[4]-rw(b)[4]);if(rate<.5)bag.sort((a,b)=>rw(b)[4]-rw(a)[4])}const e=errors().find(i=>rw(i)[5]<=Date.now()&&!out.includes(i));const i=e!=null&&Math.random()<.3?e:bag.shift();if(!out.includes(i))out.push(i)}return out}
function play(k){const total=k=="pairs"?3:10,title=GAMES.find(g=>g[0]==k)[2];let round=0,score=0,ph=mix(PH);
const next=()=>{const p=page(title);if(round==total){st.les++;st.games++;st.top[k]=Math.max(st.top[k]||0,Math.round(score/total*100));act(score*5);party();el("div","big","🏆",p);const c=el("div","card center",null,p);el("div","word",Math.round(score/total*100)+"%",c);el("b",null,score+" de "+total+" correctas",c);el("p","mut","+"+score*5+" puntos",c);btn("Jugar otra vez",p,()=>play(k),"main");btn("Volver a juegos",p,games,"soft wide");return}
el("small","mut","Ronda "+(round+1)+"/"+total+" · ⭐ "+score,p);bar(round/total*100,p);
const box=el("div","card center g-"+k,null,p),opts=el("div","grid",null,p),msg=el("p","msg",null,p);msg.setAttribute("aria-live","polite");let miss=false,over=false;
const win=t=>{over=true;if(!miss){score++;st.ok=(st.ok||0)+1}round++;msg.textContent="¡pona! "+t+(W.includes(t.split(" ")[0])&&t.includes(" = ")?" ("+LV[func(W.indexOf(t.split(" ")[0]))]+")":"");act(1);btn("Siguiente",p,next,"main")};
const oops=t=>{miss=true;st.bad=(st.bad||0)+1;put("st",st);msg.textContent="Casi. "+t};
if(k=="pairs"){const set=draw(4),A=el("div","col",null,opts),B=el("div","col",null,opts);let sel=null,left=4;el("b",null,"Tocá un símbolo y su significado",box);
set.forEach(i=>{const b=btn("",A,()=>{if(sel)sel.b.className="opt";sel={i,b};b.className="opt sel"},"opt");glyph(i,b)});
mix(set).forEach(i=>{const b=btn(G[i],B,()=>{if(!sel)return;if(G[sel.i]!=G[i]){rec(sel.i,false);return oops("Ese es "+W[sel.i]+": "+G[sel.i])}rec(i,true);b.disabled=sel.b.disabled=true;say(W[sel.i]);sel=null;if(!--left)win("Todas unidas")},"opt")})}
else if(k=="order"){const [tp,es]=ph[round],words=tp.split(" "),made=[],bs=[];el("b",null,es,box);const line=el("div","slot",null,box);
mix(words).forEach(w=>{const b=btn(w,opts,()=>{if(over)return;made.push(w);b.disabled=true;line.textContent=made.join(" ");if(made.length<words.length)return;if(made.join(" ")==tp){say(tp);win(tp)}else{oops("Casi. Tocá “Volver a intentar”.");const again=btn("↺ Volver a intentar",p,()=>{made.length=0;line.textContent="";msg.textContent="";bs.forEach(x=>x.disabled=false);again.remove()},"soft wide")}},"opt");bs.push(b)})}
else{let i,ch;if(k=="fill"){const [tp,es]=ph[round],ws=tp.split(" "),x=ws[ws.length-1];i=W.indexOf(x);el("b",null,es,box);el("div","word",ws.slice(0,-1).join(" ")+" ___",box)}
else{i=draw(1)[0];if(k=="sym")glyph(i,box,"huge");if(k=="rev")el("div","word",W[i],box);if(k=="ear"){btn("🔊",box,()=>say(W[i]),"play");btn("🐢 Lento",box,()=>say(W[i],.55),"soft");say(W[i])}}
mix([i,...mix(ALL.filter(x=>x!=i&&G[x]!=G[i]&&pool().includes(x))).slice(0,3)]).forEach(x=>{const b=btn(k=="sym"?G[x]:k=="rev"?"":W[x],opts,()=>{if(over)return;if(x==i){if(!miss)rec(i,true);b.className="opt ok";say(W[i]);win(W[i]+" = "+G[i])}else{if(!miss)rec(i,false);b.className="opt no";b.disabled=true;oops(W[x]+" es "+G[x]+".")}},"opt");if(k=="rev")glyph(x,b)})}};next()}
let sample=null,busy=false,scene="";
const SCENES=[["🍓","♡ En el mercado"],["💐","♡ Conociendo a alguien"],["🍰","♡ En una cafetería"],["🗺️","♡ Preguntando direcciones"]];
const lv=()=>st.lvl||(known.size<30?"principiante absoluto":known.size<80?"intermedio":"avanzado, hablá casi solo en toki pona");
const rules=()=>`Sos jan sona, un profe argentino cálido y paciente de toki pona (voseo). Nivel: ${lv()}. ${scene?"Juego de rol, situación: "+scene+". Mantené tu personaje.":"Charla libre, sin dar lecciones salvo que las pida."} Formato: 1 o 2 frases muy cortas SOLO en toki pona correcto (nimi pu); línea con ---; en español y texto plano solo la traducción natural y, si hubo un error, la forma correcta. Explicaciones: máximo 2 líneas simples. Palabras toki pona dentro del español van entre *asteriscos*. Última línea: OPCIONES: a | b | c (respuestas cortas en toki pona).`;
function rich(t,p){t.split(/\*+([^*\n]+)\*+/).forEach((s,n)=>{if(n%2==0)return p.append(s);s.split(" ").forEach(w=>{const m=el("mark",null,w+" ",p),i=W.indexOf(w.toLowerCase());if(i>=0)glyph(i,m);m.onclick=()=>say(w)})})}
function fill(d,m){d.textContent="";if(m.role=="user"){d.textContent=m.content;return}
const [tp,...rest]=m.content.split("---"),[es,op]=rest.join("---").split("OPCIONES:");
const sl=el("div","sline",null,d);tp.split(/[^A-Za-z]+/).forEach(w=>{const i=W.indexOf(w);if(i>=0)glyph(i,sl)});el("div","tp",tp.trim(),d);
const gl=el("div","gloss",null,d);(tp.match(/[A-Za-z]+/g)||[]).forEach(w=>{const i=W.indexOf(w),c=btn("",gl,()=>say(w),"wd");el("b",null,w,c);el("small",null,i<0?"nombre":G[i],c)});
audio(tp,d);btn("¿Por qué?",d,()=>send("¿Por qué? Explicame simple tu último mensaje y mi error, si hubo."),"chip");if(es&&es.trim())rich(es.trim(),el("div","es",null,d));if(op){const r=el("div","row",null,d);op.split("|").forEach(o=>o.trim()&&btn(o.trim(),r,()=>send(o),"chip"))}}
let log,input;
function bubble(m){const near=S.scrollHeight-S.scrollTop-S.clientHeight<120;const r=el("div",m.role=="user"?"msgrow mine":"msgrow",null,log);if(m.role!="user")ico(el("div","face",null,r),emo("face")).setAttribute("aria-label","jan sona");const d=el("div","msgb",null,r);fill(d,m);if(near||m.role=="user")S.scrollTop=1e9;return d}
function chat(){const p=page("Charlar"),r=el("div","row",null,p);btn("Libre",r,()=>{scene="";chat()},scene?"chip":"chip on");btn("Situaciones: juguemos un rol",r,roles,scene?"chip on":"chip");if(scene)el("p","mut","Situación: "+scene,p);
log=el("div",null,null,p);bubble({role:"assistant",content:"toki! sina pilin seme?\n---\n¡Hola! ¿Cómo te sentís?\nOPCIONES: mi pona | mi pilin ike | mi wile lape"});hist.forEach(bubble);
const s=el("div","row",null,p);[["Ayudame a responder"],["Más simple, por favor"],["Enseñame una palabra"]].forEach(([t])=>btn(t,s,()=>send(t),"chip"));btn("📝 Ver errores y palabras nuevas",s,review,"chip");btn("Borrar chat",s,()=>{if(busy)return;hist=[];put("h",hist);chat()},"chip");
log.setAttribute("role","log");log.setAttribute("aria-live","polite");const f=el("form",null,null,p);input=el("input",null,null,f);input.placeholder="o toki… (o en español)";input.setAttribute("aria-label","Tu mensaje");el("button","main","Enviar",f);f.onsubmit=e=>{e.preventDefault();send(input.value)}}
function roles(){const p=page("Elegí una situación"),g=el("div","grid",null,p);SCENES.forEach(([i,t],n)=>{const b=btn("",g,()=>{if(busy)return;scene=t;hist=[];chat();send("Empecemos la situación: "+t)},"tile t"+n%3);el("span","ico",i,b);el("b",null,t,b)});btn("Volver al chat",p,chat,"soft wide")}
const offline="El profe solo responde si abrís la app dentro de Claude y aceptás el permiso.";
async function send(t){t=t.trim();if(!t||busy)return;const u={role:"user",content:t};bubble(u);const d=bubble({role:"assistant",content:"…"});d.className="msgb typing";d.textContent="jan sona está escribiendo ♡";if(!sample){d.textContent=offline;return}busy=true;input.value="";
try{const r=await sample([{role:"user",content:rules()},{role:"assistant",content:"pona!"},...hist.slice(-16),u],{cache:false,onText:({text})=>(d.className="msgb",fill)(d,{role:"assistant",content:text})});const a={role:"assistant",content:r.text};hist=cleanH([...hist,u,a]);put("h",hist);d.className="msgb";fill(d,a);st.chats=(st.chats||0)+1;act(2)}
catch(e){d.className="msgb";d.textContent="No pude responder. Probá de nuevo en un rato.";input.value=t}busy=false}
async function review(){if(busy)return;const d=el("div","card",null,log);if(!sample){d.textContent=offline;return}if(!hist.length){d.textContent="Primero charlemos un poquito.";return}busy=true;d.textContent="Revisando…";
try{const r=await sample("Resumí en español, texto plano, muy breve: 'Errores:' (con la corrección; solo del alumno) y 'Palabras nuevas:' (palabra = significado).\n"+hist.slice(-16).map(m=>(m.role=="user"?"Alumno: ":"Profe: ")+m.content).join("\n"),{cache:false});d.textContent=r.text;party()}catch(e){d.textContent="No pude armar el resumen."}busy=false;S.scrollTop=1e9}
function avatar(card){const a=st.av||{t:"e",v:"🐰"},face=btn("",card,()=>{box.hidden=!box.hidden},"avatar");face.setAttribute("aria-label","Cambiar icono");
if(a.t=="p"){const im=el("img",null,null,face);im.src=a.v;im.alt="Tu foto"}else if(a.t=="g")glyph(a.v,face);else face.textContent=a.v;
el("small","mut","Tocalo para cambiarlo",el("div",null,null,card));const box=el("div",null,null,card);box.hidden=true;
const set=(t,v)=>{st.av={t,v};put("st",st);profile()};
const fl=el("label","filebtn","📷 Elegir una foto",box),inp=el("input",null,null,fl);inp.type="file";inp.accept="image/*";inp.hidden=true;
inp.onchange=()=>{const f=inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement("canvas");c.width=c.height=200;const m=Math.min(im.width,im.height);c.getContext("2d").drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,200,200);set("p",c.toDataURL("image/jpeg",.85))};im.onerror=()=>{fl.firstChild.textContent="No pude abrir esa foto, probá otra "};im.src=rd.result};rd.readAsDataURL(f)};
const r=el("div","row picks",null,box);"🐰 🐱 🐻 🦊 🐸 🌸 🎀 🍓 🌙 ⭐ ♡ ✧ ☾ ✿ ♫".split(" ").forEach(x=>btn(x,r,()=>set("e",x)));
["jan","soweli","waso","suno","mun","pilin","kasi","toki"].forEach(w=>{const i=W.indexOf(w),b=btn("",r,()=>set("g",i));glyph(i,b)});
const own=el("input",null,null,box);own.placeholder="O escribí tu emoji o símbolo";own.maxLength=8;own.setAttribute("aria-label","Tu emoji");btn("Usar",box,()=>{const v=own.value.trim();if(v)set("e",v)},"soft wide")}
function profile(){mark("profile");const p=page("Tu perfil"),me=el("div","card center",null,p);avatar(me);el("h2",null,"jan pi kama sona",me);el("small","mut","Nivel "+(current()+1)+" · "+short(LV[current()]),me);
el("h2",null,"Estadísticas",p);const g=el("div","grid",null,p);[["Palabras",known.size+"/120"],["Del total",Math.round(known.size/1.2)+"%"],["Racha","🔥 "+streak()],["Puntos",st.pts],["Lecciones",st.les],["Juegos",st.games||0],["Respuestas bien (juegos)",st.ok||0],["Respuestas mal (juegos)",st.bad||0],["Precisión",st.ok+st.bad?Math.round(st.ok/(st.ok+st.bad)*100)+"%":"—"],["Vistas",Object.keys(P.w).length],["Dominadas",Object.keys(P.w).filter(i=>rw(i)[4]>=4).length],["En repaso",Object.keys(P.w).filter(i=>rw(i)[4]<2).length],["Pendientes",120-known.size],["Mejor juego",Math.max(0,...Object.values(st.top))+"%"]].forEach(([t,v])=>{const c=el("div","card center",null,g);c.style.margin=0;el("b",null,v,c);el("div","mut",t,c)});
el("h2",null,"Logros",p);const a=el("div","grid three",null,p);ACH.forEach(([i,t,f])=>{const ok=f()||(st.seen||[]).includes(t),d=el("div","ach"+(ok?"":" off"),null,a);el("span",null,i,d);el("b",null,t,d);el("div",null,ok?"Conseguido":"Bloqueado",d)});
estilo(p);el("h2",null,"Configuración",p);const c=el("div","card",null,p),sel=(label,opts,val,f)=>{const x=el("select","wide",null,c);x.setAttribute("aria-label",label);opts.forEach(([v,t])=>{el("option",null,t,x).value=v});x.value=val;x.onchange=()=>f(x.value)};
sel("Tema",[["","Tema: igual que el celular"],["light","Tema claro"],["dark","Tema oscuro"]],st.theme,v=>{st.theme=v;put("st",st);theme()});
sel("Objetivo diario",[5,10,15,20].map(n=>[n,"Objetivo: "+n+" palabras por día"]),st.goal,v=>{st.goal=+v;put("st",st)});
sel("Vocabulario de juegos",[["","Juegos: solo mis etapas abiertas"],["1","Juegos: las 120 palabras"]],st.allw?"1":"",v=>{st.allw=!!v;bag=[];put("st",st)});
btn("Exportar o importar progreso",c,backup,"wide");
sel("Nivel de charla",[["","Charla: nivel automático"],["principiante absoluto","Empiezo de cero"],["intermedio","Sé algo"],["avanzado, hablá casi solo en toki pona","Avanzado"]],st.lvl,v=>{st.lvl=v;put("st",st)});
sel("Voz",[["","Voz: automática"],...voices().map(v=>[v.name,v.name])],st.voice||"",v=>{st.voice=v;put("st",st);say("toki! mi jan sona")});
btn("Audio al girar tarjetas: "+(st.auto?"sí":"no"),c,()=>{st.auto=!st.auto;put("st",st);profile()},"soft wide");let sure=false;const z=btn("Reiniciar progreso",c,()=>{if(!sure){sure=true;z.textContent="Tocá otra vez para borrar todo";return}P={v:2,w:{},fav:[]};put("p",P);sync();Object.assign(st,{streak:0,pts:0,les:0,day:"",games:0,ok:0,bad:0,chats:0,best:0,seen:[],today:null,top:{}});put("k",[]);put("st",st);profile()},"warm wide")}
const func=i=>LV.findIndex(k=>ids(k).includes(i));
function dict(mode){mark("learn");const p=page(mode=="fav"?"♡ Mis palabras":mode=="err"?"Mis errores":"Diccionario");
const q=el("input",null,null,p);q.placeholder="Buscar en toki pona o español";q.setAttribute("aria-label","Buscar");
const sel=el("select","wide",null,p);sel.setAttribute("aria-label","Orden");[["lv","Por función"],["az","Orden alfabético"],["dom","Por dominio"],["fav","Favoritas primero"]].forEach(([v,t])=>{el("option",null,t,sel).value=v});sel.value="lv";sel.hidden=mode=="err";
const base=()=>mode=="fav"?P.fav:mode=="err"?errors():ALL,box=el("div",null,null,p);
const grid=a=>{const g=el("div","abc",null,box);a.forEach(i=>{const b=btn("",g,()=>word(i,mode),"cell");glyph(i,b);el("b",null,W[i],b);el("small","mut",G[i]+(P.fav.includes(i)?" ♡":""),b)})};
const list=()=>{box.textContent="";const t=(q.value||"").trim().toLowerCase();let a=base().filter(i=>W[i].includes(t)||G[i].toLowerCase().includes(t));const v=mode=="err"?"err":sel.value||"lv";
if(!a.length){el("p","mut",mode=="fav"?"Marcá palabras con ♡ desde el diccionario.":"No hay palabras para mostrar.",box);return}if(mode)btn("Practicar estas",box,()=>cards(a),"main");
if(v=="lv")LV.forEach((k,n)=>{const part=ids(k).filter(i=>a.includes(i));if(!part.length)return;el("h2",null,k,box);el("p","mut",EXP[n],box);grid(part)});
else grid(v=="err"?a:a.slice().sort((x,y)=>v=="dom"?rw(y)[4]-rw(x)[4]:v=="fav"?P.fav.includes(y)-P.fav.includes(x):W[x].localeCompare(W[y])))};q.oninput=list;sel.onchange=list;list()}
function word(i,mode){const p=page(W[i]),c=el("div","card center",null,p);glyph(i,c,"huge");el("div","word",G[i],c);el("b",null,LV[func(i)],c);el("p","mut",EXP[func(i)],c);el("p",null,NOTE[i],c);el("p",null,"Se dice "+pron(W[i]),c);const a=rw(i);el("p","mut",state(i)+" · vista "+a[0]+" · aciertos "+a[1]+" · errores "+a[2],c);
PH.filter(x=>x[0].split(" ").includes(W[i])).slice(0,3).forEach(x=>{el("b",null,x[0],c);el("p","mut",x[1],c)});audio(W[i],p);if(W[i]==="nimi"){const c=el("div","card",null,p);el("b",null,"Escribí un nombre propio",c);nameTool(c)}
btn(P.fav.includes(i)?"♥ Quitar de mis palabras":"♡ Guardar en mis palabras",p,()=>{P.fav=P.fav.includes(i)?P.fav.filter(x=>x!=i):[...P.fav,i];put("p",P);word(i,mode)},"soft wide");btn("Practicar",p,()=>cards([i]),"main");btn("Volver",p,()=>dict(mode),"wide")}
function backup(){const p=page("Respaldo","Copiá el texto y guardalo. Para recuperar, pegalo en el otro dispositivo y tocá Importar."),t=el("textarea",null,null,p);t.rows=8;t.style.width="100%";t.setAttribute("aria-label","Datos de progreso");const msg=el("p","msg",null,p);let sure=false;
btn("Exportar y copiar",p,async()=>{t.value=JSON.stringify({app:"jan-sona",v:2,p:P,st,hist});try{await navigator.clipboard.writeText(t.value);msg.textContent="Copiado ♡"}catch(e){t.select?.();msg.textContent="Seleccioná el texto y copialo."}},"main");
btn("Importar",p,()=>{let d;try{d=JSON.parse(t.value)}catch(e){}if(d?.app!="jan-sona"||d.v!=2||!d.p?.w){msg.textContent="Ese texto no es un respaldo válido. No cambié nada.";return}if(!sure){sure=true;msg.textContent="Esto reemplaza tu progreso actual. Tocá Importar otra vez.";return}P=cleanP(d.p);st=cleanSt(d.st);theme();hist=cleanH(d.hist);put("p",P);put("st",st);put("h",hist);sync();go("profile")},"warm wide");btn("Volver",p,()=>go("profile"),"wide")}
const TABS=[["home","🏡","Inicio",home],["learn","📖","Aprender",learn],["games","🍓","Juegos",games],["chat","💌","Chat",chat],["profile","🌷","Perfil",profile]],tabs={};
function mark(k){for(const t in tabs){tabs[t].className=t==k?"on":"";t==k?tabs[t].setAttribute("aria-current","page"):tabs[t].removeAttribute("aria-current")}}
// Estilo personal: colores (tono + gama) e íconos (emojis, símbolos o sitelen).
const EMO={face:"🌸",cards:"🃏",games:"🍓",talk:"💌",friends:"👯",party:"💗"},emo=k=>st.emo?.[k]||EMO[k];
function ico(n,v){n.textContent="";const i=v.startsWith("sp:")?W.indexOf(v.slice(3)):-1;if(i>=0)glyph(i,n);else n.textContent=v;return n}
const HUES=[["Rosa",340],["Cereza",354],["Coral",10],["Durazno",22],["Miel",36],["Manteca",48],["Menta",155],["Turquesa",182],["Celeste",203],["Azul",222],["Índigo",245],["Lavanda",265],["Uva",282],["Orquídea",302],["Chicle",322],["Gris",null]];
const GAMAS={pastel:["Pastel",55],vivo:["Vivo",85],suave:["Empolvado",28]};
const OLD={lavanda:"265|pastel",celeste:"203|pastel",durazno:"22|pastel",manteca:"48|pastel"};
const skin=()=>{const [h,g]=(OLD[st.skin]||st.skin||"").split("|");return{h:h===undefined||h===""?"":h,g:GAMAS[g]?g:"pastel"}};
function skinCss(){const{h,g}=skin();let t=document.getElementById("skin");if(!t){t=el("style",null,null,document.head);t.id="skin"}
  if(h===""){t.textContent="";return}
  const s=h==="x"?0:GAMAS[g][1],H=h==="x"?0:+h,c=(sat,l)=>`hsl(${H} ${s?sat:0}% ${l}%)`,warm=H>30&&H<200;
  const light=`--bg:${c(s,97)};--card:#fffdfc;--pri:${c(Math.min(s,70),warm?29:40)};--on:#fff;--soft:${c(s,92)};--line:${c(s,85)};--ink:${c(18,26)};--mut:${c(12,40)}`;
  const dark=`--bg:${c(14,13)};--card:${c(14,19)};--pri:${c(s,80)};--on:#1d1a20;--soft:${c(Math.min(s,35),27)};--line:${c(22,36)};--ink:${c(20,95)};--mut:${c(14,79)}`;
  t.textContent=`:root:root{${light}}@media(prefers-color-scheme:dark){:root:root:not([data-theme=light]){${dark}}}:root:root[data-theme=dark]{${dark}}`}
const pk=a=>Object.fromEntries(Object.keys(EMO).map((k,n)=>[k,a[n]]));
const PACKS={Emojis:[["Flores","🌸 🃏 🍓 💌 👯 💗"],["Gatitos","🐱 🐾 🧶 😽 🐈 🐟"],["Cielo","🌙 ⭐ 🪐 ☁️ 🌈 ✨"],["Frutas","🍑 🍒 🍉 🍋 🍇 🍓"],["Mar","🐚 🐠 🐙 🐳 🐬 🫧"],["Dulces","🧁 🍪 🍭 🍩 🍰 🍬"]],
"Símbolos":[["Corazones","♡ ❥ ❣ ღ ❦ ♥"],["Estrellas","✦ ✧ ★ ✶ ✩ ✷"],["Florcitas","✿ ❀ ❁ ✾ ❃ ✽"],["Música","♪ ♫ ♬ ♩ ♭ ♮"],["Figuritas","◕ ▤ ◆ ✎ ∞ ✺"]],
Sitelen:[["Aprender","jan lipu musi toki kulupu pona"],["Naturaleza","soweli kasi mun waso ma suno"],["Cariño","olin sona suwi uta mama pilin"]].map(([n,w])=>[n,w.split(" ").map(x=>"sp:"+x).join(" ")])};
let openPanel="",kind="Emojis";
function estilo(p){
  const save=()=>{put("st",st);theme();const f=$("emo-friends");if(f)ico(f,emo("friends"));const y=S.scrollTop;profile();S.scrollTop=y};
  const redraw=()=>{const y=S.scrollTop;profile();S.scrollTop=y};
  el("h2",null,"Estilo",p);const c=el("div","card",null,p),now=skin();
  const bar=(id,text)=>{btn(text+(openPanel===id?" ▴":" ▾"),c,()=>{openPanel=openPanel===id?"":id;redraw()},"drop").setAttribute("aria-expanded",openPanel===id);return openPanel===id};
  const name=now.h===""?"Rosa original":(HUES.find(x=>String(x[1]??"x")===now.h)?.[0]||"Personal")+" · "+GAMAS[now.g][0];
  if(bar("color","🎨 Colores: "+name)){
    const r=el("div","row",null,c);for(const g in GAMAS)btn(GAMAS[g][0],r,()=>{st.skin=(now.h===""?"340":now.h)+"|"+g;save()},now.g===g?"chip on":"chip");
    const sw=el("div","swatches",null,c);
    [["Original",""],...HUES].forEach(([n,h])=>{const v=h===null?"x":String(h),b=btn("",sw,()=>{st.skin=v===""?"":v+"|"+now.g;save()},now.h===v?"sel":""),d=el("i",null,null,b);
      d.style.background=v===""?"#a34e6f":v==="x"?"#8a8590":`hsl(${v} ${GAMAS[now.g][1]}% 68%)`;el("span",null,n,b)});
  }
  if(bar("icons","✨ Íconos")){
    const r=el("div","row",null,c);for(const k in PACKS)btn(k,r,()=>{kind=k;redraw()},kind===k?"chip on":"chip");
    const list=el("div","packs",null,c);
    PACKS[kind].forEach(([n,v])=>{const a=v.split(" "),b=btn("",list,()=>{st.emo=pk(a);save()},"");el("span",null,n,b);const s=el("span","face-row",null,b);a.slice(0,5).forEach(x=>ico(el("span","ico",null,s),x))});
  }
  if(bar("each","✏️ Elegí uno por uno")){
    el("p","mut","Escribí un emoji, un símbolo o una palabra de toki pona (sale en sitelen).",c);
    [["face","jan sona"],["cards","Tarjetas"],["games","Juegos"],["talk","Charlar"],["friends","Amigos"],["party","Festejos"]].forEach(([k,t])=>{const r=el("label","emoedit",null,c);el("span",null,t,r);ico(el("span","ico",null,r),emo(k));const i=el("input",null,null,r);i.value=emo(k).replace("sp:","");i.maxLength=10;i.setAttribute("aria-label","Ícono de "+t);i.onchange=()=>{const v=i.value.trim();st.emo={...st.emo,[k]:W.includes(v.toLowerCase())?"sp:"+v.toLowerCase():v};save()}});
  }
}
function theme(){const d=document.documentElement;skinCss();if(st.theme)d.setAttribute("data-theme",st.theme);else d.removeAttribute("data-theme")}
function go(k){mark(k);TABS.find(t=>t[0]==k)[3]()}
const PATHS=["M3 11l9-8 9 8M5 10v10h14V10","M4 5q5-2 8 1 3-3 8-1v14q-5-2-8 1-3-3-8-1zM12 6v14","M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2-5.6 3.2 1.3-6.2L3 9.500l6.3-.7z","M4 5h16v11H10l-5 4v-4H4z","M12 12a4 4 0 100-8 4 4 0 000 8zM4 21q1-7 8-7t8 7"];
TABS.forEach(([k,i,t],n)=>{const b=btn("",$("nav"),()=>go(k));b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+PATHS[n]+'"/></svg><small>'+t+'</small>';tabs[k]=b});
st.seen=st.seen||ACH.filter(a=>a[2]()).map(a=>a[1]);go("home");
(async()=>{try{sample=await window.claude?.use("sample")}catch(e){}})();
