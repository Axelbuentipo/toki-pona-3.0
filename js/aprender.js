// Fichas, buscador, guía, cartucho y tokiponización. Reemplaza funciones de app.js sin tocar tu progreso.
const EXTRA_WORDS=["kin","oko"];
const EXTRA_SVG={kin:'<path d="M12 3v11M12 18v4M10 19l4 2M14 19l-4 2"/>',oko:'<path d="M3 12l9-7q6 2 8 7-2 5-8 7z"/><circle cx="13" cy="12" r="3"/>'};
function anyGlyph(w,p,c){const i=W.indexOf(w);if(i>=0)return glyph(i,p,c);const s=el("span","xg "+(c||""),null,p);s.innerHTML='<svg viewBox="0 0 24 24" role="img" aria-label="'+w+'">'+EXTRA_SVG[w]+'</svg>';return s}
const plain=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const ALLW=()=>[...W,...EXTRA_WORDS];
// En los mensajes: [] = cartucho vacío, [Ana] = nombre escrito, Ana = en símbolos.
function written(name,p){const c=el("span","cart written"+(name?"":" blank"),name||null,p);c.setAttribute("aria-label",name||"cartucho vacío");return c}
sitelenLine=(text,p)=>{(text.match(/\[[^\]]{0,30}\]|[A-Za-zÁÉÍÓÚÑáéíóúñ]+/g)||[]).forEach(w=>{if(w[0]==="[")return written(w.slice(1,-1),p);const k=w.toLowerCase();if(W.includes(k)||EXTRA_SVG[k])anyGlyph(k,p);else if(w[0]!==k[0])cartouche(w,p)})};
let cartMode="name";
nameTool=(p,label,onAdd,init)=>{
  const box=el("div","nametool",null,p),modes=el("div","row",null,box),input=el("input",null,null,box),view=el("div","center cartview",null,box),msg=el("small","mut",null,box);
  input.placeholder="Nombre propio (ej: Malija)";input.maxLength=24;input.setAttribute("aria-label","Nombre propio");input.onkeydown=e=>{if(e.key==="Enter")e.preventDefault()};
  const value=()=>{const v=input.value.replace(/[\[\]|]/g,"").trim();return v?v[0].toUpperCase()+v.slice(1):""};
  const draw=()=>{view.textContent="";msg.textContent="";const v=value();input.hidden=cartMode==="empty";
    if(cartMode==="empty")written("",view);else if(cartMode==="name")written(v||"…",view);else if(v){cartouche(v,view);if(!esNombre(v)){msg.textContent="Ojo: no respeta los sonidos de toki pona.";const s=tokiponize(v)?.name.split(" o ")[0];if(s&&esNombre(s)){const u=btn(" Usar "+s,msg,()=>{input.value=s;draw()},"chip");u.type="button"}}}
    [...modes.children].forEach(b=>{b.className="chip"+(b.dataset.m===cartMode?" on":"");b.setAttribute("aria-pressed",b.dataset.m===cartMode)})};
  [["empty","Cartucho vacío"],["name","Con nombre"],["glyphs","En símbolos"]].forEach(([m,t])=>{btn(t,modes,()=>{cartMode=m;draw()},"chip").dataset.m=m});
  input.value=init||"";input.oninput=draw;draw();
  if(onAdd)btn(label,box,()=>{const v=value();if(cartMode!=="empty"&&!v)return;if(v&&cartMode!=="empty"){st.nimi=v;put("st",st)}onAdd(cartMode==="empty"?"[]":cartMode==="name"?"["+v+"]":v.replace(/\s/g,""));input.value="";draw()},"soft wide");
};
// Botón visible para poner tu nombre en cualquier chat.
function namePanel(parent,input,after){
  const b=btn("📛 Poner mi nombre en sitelen",parent,()=>{box.hidden=!box.hidden;if(box.hidden)return;box.textContent="";cartMode="glyphs";
    nameTool(box,"Agregar al mensaje",w=>{const t=input.value.trim(),noun=/(^|\s)(jan|ma|toki|soweli|kala|waso)$/.test(t);input.value=(t+" "+(noun?"":"jan ")+w).trim().slice(0,500);box.hidden=true;after?.();input.focus()},st.nimi)},"chip namebtn");
  const box=el("div","card namebox",null,parent);box.hidden=true;return b;
}
const oldFill=fill;
fill=(d,m)=>{oldFill(d,m);if(m.role==="user"&&/\[|(^|\s)(jan|ma|toki|mi|sina)(\s|$)/.test(m.content)){d.textContent=m.content.replace(/\[\]/g,"▭").replace(/\[([^\]]*)\]/g,"$1");sitelenLine(m.content,el("div","sline",null,d))}};
const oldChat=chat;
chat=()=>{oldChat();const p=S.children[0],w=el("div",null,null,p);namePanel(w,input);p.insertBefore(w,input.parentNode)};
TABS.find(t=>t[0]==="chat")[3]=chat;
// Tokiponización según las reglas del PDF.
const PDFN={martin:["Masin","Se quita la r; ti pasa a si."],sofia:["Sopija","f → p; se agrega j entre i-a."],mateo:["Matejo","Se agrega j para separar e-o."],valeria:["Walelija","v → w; r → l; j entre i-a."],diego:["Sijeko o Tijeko","d → s o t; g → k; j entre i-e."],argentina:["Alensina","r → l; g suave → s; ti → si."],"españa":["Epajola","sp → p; ñ → j."],ingles:["Inli","La g no suena, para evitar el grupo ngl."]};
function tokiponize(name){
  const raw=name.trim().toLowerCase().replace(/[áàä]/g,"a").replace(/[éèë]/g,"e").replace(/[íìï]/g,"i").replace(/[óòö]/g,"o").replace(/[úùü]/g,"u").replace(/[^a-zñ]/g,"");
  if(!raw)return null;if(PDFN[raw])return{name:PDFN[raw][0],steps:[PDFN[raw][1],"Ejemplo tomado del PDF."],alts:[]};
  let s=raw;const steps=[],alts=[];
  const rule=(re,to,text)=>{const n=s.replace(re,to);if(n!==s){steps.push(text);s=n}};
  if(/[bv]/.test(raw))alts.push("b y v pueden sonar p o w.");if(/r/.test(raw))alts.push("la r puede ser l o w.");if(/j|g[ei]/.test(raw))alts.push("el sonido j/h puede quitarse o pasar a k o s.");
  rule(/ju(?=[aei])/g,"w","ju + vocal suena w");rule(/j/g,"k","j española → k (también puede quitarse)");rule(/ch|sh/g,"s","ch / sh → s");rule(/ll|y(?=[aeiou])/g,"j","ll / y → j");rule(/y/g,"i","y → i");rule(/qu(?=[ei])|gu(?=[ei])|q/g,"k","qu / gu → k");
  rule(/ñ/g,"j","ñ → j");rule(/h/g,"","la h no suena");
  rule(/[cg](?=[ei])/g,"s","c / g suaves → s");rule(/c/g,"k","c → k");rule(/g/g,"k","g → k");rule(/[zx]/g,"s","z / x → s");rule(/d/g,"t","d → t");rule(/f/g,"p","f → p");rule(/b/g,"p","b → p");rule(/v/g,"w","v → w");rule(/r+/g,(m,o)=>{const n=s[o+m.length];return n&&"aeiou".includes(n)?"l":""},"r → l (al final de sílaba se quita)");
  rule(/(.)\1/g,"$1","se simplifican letras dobles");rule(/u(?=[aeio])/g,"w","u + vocal → w");
  const V="aeiou",out=[];let i=0;
  while(i<s.length){let c=[];while(i<s.length&&!V.includes(s[i]))c.push(s[i++]);
    if(i>=s.length){if(c.length&&/[nm]/.test(c[0])&&out.length){out[out.length-1]+="n";}else if(c.length)steps.push("se quita la consonante final");break}
    if(c.length>1){if(/[nm]/.test(c[0])&&out.length){out[out.length-1]+="n";c.shift();if(c[0]==="n"||c[0]==="m")c.shift()}if(c.length>1){c=[/[lw]/.test(c[c.length-1])?c[0]:c[c.length-1]];steps.push("se simplifican consonantes juntas")}}
    let on=c[0]||"";const v=s[i++];
    if(!on&&out.length){on=/[ou]$/.test(out[out.length-1])?"w":"j";steps.push("se agrega "+on+" entre vocales")}
    let sy=on+v;if(sy==="ti"){sy="si";steps.push("ti → si")}if(sy==="ji"){sy="si";steps.push("ji → si")}if(sy==="wo"||sy==="wu"){sy=v;steps.push(on+v+" → "+v);if(out.length)sy="j"+v==="ju"?"ju":"j"+v}
    out.push(sy)}
  const r=out.join("");return r?{name:r[0].toUpperCase()+r.slice(1),steps:steps.length?steps:["Ya respeta los sonidos de toki pona."],alts}:null;
}
function tokiTool(p){
  const c=el("div","card deco",null,p);el("h2",null,"Tokiponizá un nombre",c);
  const sel=el("select","wide",null,c);sel.setAttribute("aria-label","Qué es");[["jan","Persona"],["ma","Lugar"],["toki","Idioma"],["soweli","Mascota de tierra"],["kala","Mascota de agua"],["waso","Ave"]].forEach(([v,t])=>{el("option",null,t+" ("+v+")",sel).value=v});
  const input=el("input",null,null,c);input.placeholder="Ej: Martín";input.maxLength=24;input.setAttribute("aria-label","Nombre a adaptar");const out=el("div","center",null,c);
  const draw=()=>{out.textContent="";const r=tokiponize(input.value);if(!r)return;el("div","word",sel.value+" "+r.name,out);const sl=el("div","sline",null,out);r.name.split(" o ").forEach(n=>sitelenLine(sel.value+" "+n,sl));r.steps.forEach(x=>el("p",null,"♡ "+x,out));r.alts.forEach(x=>el("p","mut","Otra opción: "+x,out));el("small","mut","Es una adaptación aproximada: guiate por cómo suena.",out)};
  input.oninput=draw;sel.onchange=draw;
}
// Fichas y buscador.
const PAIRS="pona ike,suli lili,open pini,seli lete,pimeja walo,sewi anpa,monsi sinpin,wan tu,lukin oko,kute kalama,moku pan,telo lete,toki nimi,sona lipu,mije meli,lape pali,ala ale".split(",").map(x=>x.split(" "));
const related=w=>{const a=PAIRS.filter(x=>x.includes(w)).flat(),i=W.indexOf(w);if(i>=0)a.push(...ids(LV[func(i)]).map(n=>W[n]));return[...new Set(a)].filter(x=>x!==w).slice(0,6)};
function score(w,q){const x=INFO[w],i=W.indexOf(w);if(!q)return 1;if(i>=0&&q===String.fromCodePoint(0xF1900+i))return 9;if(plain(w)===q)return 8;
  const hit=t=>(" "+plain(t).replace(/[^a-z0-9]+/g," ")).includes(" "+q);
  return w.startsWith(q)?7:hit(x.main)?6:hit(x.groups.flat(2).join(" "))?5:hit(x.type+" "+(i>=0?LV[func(i)]:""))?3:hit((x.es||"")+" "+x.note+" "+(x.tp||""))?2:0}
function openWord(w,mode){const i=W.indexOf(w);word(i>=0?i:120+EXTRA_WORDS.indexOf(w),mode)}
dict=mode=>{mark("learn");const p=page(mode==="fav"?"♡ Mis palabras":mode==="err"?"Mis errores":"Diccionario ✿");
  const q=el("input",null,null,p);q.placeholder="Buscá: aire, mirar, kon…";q.setAttribute("aria-label","Buscar");
  const sel=el("select","wide",null,p);sel.setAttribute("aria-label","Orden");[["lv","Por función"],["az","Orden alfabético"],["dom","Por dominio"],["fav","Favoritas primero"]].forEach(([v,t])=>{el("option",null,t,sel).value=v});sel.value="lv";sel.hidden=mode==="err";
  const box=el("div",null,null,p),base=()=>mode==="fav"?P.fav.map(i=>W[i]):mode==="err"?errors().map(i=>W[i]):ALLW(),ix=w=>W.indexOf(w);
  const grid=a=>{const g=el("div","abc",null,box);a.forEach(w=>{const b=btn("",g,()=>openWord(w,mode),"cell");anyGlyph(w,b);el("b",null,w,b);el("small","mut",INFO[w].main+(P.fav.includes(ix(w))?" ♡":""),b)})};
  const list=()=>{box.textContent="";const t=plain(q.value.trim());let a=base().filter(w=>score(w,t));
    if(!a.length){el("p","mut",mode==="fav"?"Marcá palabras con ♡ desde el diccionario.":"No encontré palabras con eso.",box);return}
    if(mode&&a.some(w=>ix(w)>=0))btn("Practicar estas",box,()=>cards(a.map(ix).filter(i=>i>=0)),"main");
    if(t)return grid(a.sort((x,y)=>score(y,t)-score(x,t)));
    const v=mode==="err"?"err":sel.value;
    if(v==="lv"){LV.forEach((k,n)=>{const part=ids(k).map(i=>W[i]).filter(w=>a.includes(w));if(!part.length)return;el("h2",null,k,box);el("p","mut",EXP[n],box);grid(part)});const ex=EXTRA_WORDS.filter(w=>a.includes(w));if(ex.length){el("h2",null,"✨ Extras del PDF",box);grid(ex)}}
    else grid(v==="err"?a:a.slice().sort((x,y)=>v==="dom"?rw(ix(y))[4]-rw(ix(x))[4]:v==="fav"?P.fav.includes(ix(y))-P.fav.includes(ix(x)):x.localeCompare(y)))};
  q.oninput=list;sel.onchange=list;list()};
word=(n,mode)=>{const w=ALLW()[n],i=n<120?n:-1,x=INFO[w],p=page("");p.textContent="";
  const head=el("div","card deco center",null,p);anyGlyph(w,head,"huge");el("h1",null,w,head);el("div","word",x.main,head);const tags=el("div","row tags",null,head);x.type.split(", ").forEach(t=>el("span","tag",t,tags));if(i>=0)el("span","tag",LV[func(i)],tags);else el("span","tag","extra del PDF",tags);
  if(i>=0)el("p",null,"Se dice "+pron(w),head);audio(w,head);
  const m=el("div","card",null,p);el("h2",null,"🌸 Sus sentidos",m);x.groups.forEach(([name,list],k)=>{el("b",null,(k?"":"Principal · ")+name,m);const r=el("div","row tags",null,m);list.forEach(s=>el("span","tag soft",s,r))});
  if(x.tp){const e=el("div","card",null,p);el("h2",null,"💬 En contexto",e);const add=(tp,es)=>{const s=el("div","sline",null,e);sitelenLine(tp,s);el("b",null,tp,e);el("p","mut",es,e)};add(x.tp,x.es);if(i>=0)PH.filter(a=>a[0].split(" ").includes(w)&&a[0]!==x.tp).slice(0,2).forEach(a=>add(a[0],a[1]))}
  const note=x.note||(x.type.includes(",")?"Según su lugar en la frase puede ser "+x.type+".":"");if(note){const c=el("div","card note",null,p);el("b",null,"✎ Nota",c);el("p",null,note,c)}
  const rel=related(w);if(rel.length){const c=el("div","card",null,p);el("h2",null,"✨ Relacionadas",c);const r=el("div","row",null,c);rel.forEach(v=>{const b=btn("",r,()=>openWord(v,mode),"chip");anyGlyph(v,b);el("span",null," "+v,b)})}
  if(w==="nimi"){const c=el("div","card",null,p);el("h2",null,"Tu cartucho",c);nameTool(c);tokiTool(p)}
  if(i>=0){const a=rw(i);el("p","mut center",state(i)+" · vista "+a[0]+" · aciertos "+a[1]+" · errores "+a[2],p);
    btn(P.fav.includes(i)?"♥ Quitar de mis palabras":"♡ Guardar en mis palabras",p,()=>{P.fav=P.fav.includes(i)?P.fav.filter(z=>z!==i):[...P.fav,i];put("p",P);word(i,mode)},"soft wide");btn("Practicar",p,()=>cards([i]),"main")}
  btn("Volver",p,()=>dict(mode),"wide")};
// Guía por secciones.
let tab="Vocabulario";
const GUIDE={"Pronunciación":[["Las 14 letras","Vocales a e i o u, como en español.","Consonantes j k l m n p s t w."],["Sonidos especiales","j suena como la y de “yo”: jan = “yan”.","w suena como la u de “huevo”: walo = “ualo”."],["Sílabas","(consonante) + vocal + (n). El acento va en la primera.","Solo la primera sílaba puede empezar con vocal."],["✗ Prohibido","ji, ti, wo, wu; nn o nm; dos vocales juntas.","Letras b c d f g h q r v x z, y grupos como pl o tr."]],
"Gramática":[["li","Separa sujeto y predicado: soweli li moku.","Con mi o sina solos no va: mi lape."],["e","Marca el objeto: mi lukin e mun."],["pi","tomo telo nasa = baño loco.","tomo pi telo nasa = bar."],["la","Contexto primero: tenpo ni la mi moku."],["o","Orden o llamado: o kama! / jan Ana o!"],["Preposiciones","Van directo, sin e: mi tawa tomo. mi lon ma ni."]],
"Oraciones":[["Orden básico","Sujeto + li + verbo + e + objeto","jan li moku e kili."],["Describir","El adjetivo va después: tomo suli, jan pona."],["Sí o no","sina wile ala wile? Se responde wile o ala."],["Con seme","ni li seme? / nimi sina li seme?"]],
"Números":[["Los números","wan 1 · tu 2 · luka 5 · mute 20 · ale 100"],["Se suman","De mayor a menor: luka tu wan = 8."],["Orden","nanpa wan = primero."]]};
guide=()=>{mark("learn");const p=page("Aprender ✿"),r=el("div","row guidetabs",null,p),redraw=t=>{tab=t;guide()};
  ["Vocabulario","Pronunciación","Gramática","Oraciones","Tokiponización","Sitelen pona","Números"].forEach(t=>btn(t,r,()=>redraw(t),"chip"+(t===tab?" on":"")));
  const card=(t,lines)=>{const c=el("div","card deco",null,p);el("h2",null,t,c);lines.forEach(x=>el("p",null,x,c));return c};
  if(GUIDE[tab])GUIDE[tab].forEach(([t,...l])=>{const c=card(t,l);if(tab==="Oraciones"){const s=el("div","sline",null,c);sitelenLine(l[l.length-1].split("?")[0].split(":").pop(),s)}});
  if(tab==="Vocabulario"){btn("📕 Abrir el diccionario",p,()=>dict(),"main");LV.forEach((k,n)=>card(k,[EXP[n]]));card("Colores combinados",["jelo loje = naranja · laso loje = violeta","jelo loje pimeja = marrón · walo aclara, pimeja oscurece."])}
  if(tab==="Tokiponización"){card("Siempre con un nombre común antes",["jan (persona), ma (lugar), toki (idioma), soweli / kala / waso (mascota).","Los nombres propios llevan mayúscula."]);tokiTool(p);card("Cambios",["r → l / w · b, v → p / w · d → t · g → k · f → p","c, z, ch, sh → s · ti, ji → si · wo → o · wu → u","Se evitan consonantes juntas y se separan vocales con j o w."])}
  if(tab==="Sitelen pona"){const c=card("Cada palabra, un símbolo",["Los nombres propios van dentro de un cartucho. Probá las tres formas:"]);nameTool(c);const a=card("Símbolos iniciales",[]),g=el("div","letters",null,a);Object.keys(LETRA).forEach(l=>{const d=el("div",null,null,g);el("b",null,l,d);glyph(W.indexOf(LETRA[l]),d);el("small","mut",LETRA[l],d)})}
  btn("Volver al inicio",p,()=>go("home"),"wide")};
const oldLearn=learn;learn=()=>{oldLearn();const p=S.children[0];const b=btn("🌸 Guía: vocabulario, gramática y nombres",p,guide,"soft wide");p.insertBefore?.(b,p.children[2])};TABS.find(t=>t[0]==="learn")[3]=learn;
go("home");
