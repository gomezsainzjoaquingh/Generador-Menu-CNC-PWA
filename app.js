import {ALLERGENS,MenuSession,newMenu,normalizeMenu,hasDishes,followingDate} from "./session.js";
import {renderMenus,canvasesToPDF,PDF_WIDTH} from "./pdf.js";
import {allergenSymbolSVG} from "./allergen-symbols.js";

const session=new MenuSession();
const $=id=>document.getElementById(id);
let draft=newMenu(new Date().toLocaleDateString("sv-SE"));
let editingId=null,selected=null,renderedCanvases=[],currentPDF=null,zoom=0.36;
const status=(message)=>{$("status").textContent=message};
const dishGroups=[["first","firsts","firstAllergens"],["second","seconds","secondAllergens"]];
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const allergenWarningIcon = '<svg aria-hidden="true" focusable="false" width="23" height="23" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.8 22 20.4H2L12 2.8Z" fill="#184a8b"/><path d="M12 8.2V14.6" stroke="white" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="17.4" r="1.2" fill="white"/></svg>';

// Misma agrupación que Android: 3-2-2-2, conservando el prefijo "+" cuando exista.
export function formatReservationPhone(value){
  const raw=String(value??"").trim();
  const digits=raw.replace(/\D/g,"");
  const groups=[3,2,2,2];let at=0;const parts=[];
  for(const length of groups){if(at>=digits.length)break;parts.push(digits.slice(at,at+length));at+=length;}
  if(at<digits.length)parts.push(digits.slice(at));
  return (raw.startsWith("+")?"+":"")+parts.join(" ");
}
function formatPhoneInput(input){
  const old=input.value,caret=input.selectionStart??old.length;
  const before=old.slice(0,caret).replace(/\D/g,"").length;
  const next=formatReservationPhone(old);
  if(next===old)return;
  input.value=next;
  let position=0,seen=0;
  if(before){for(let i=0;i<next.length;i++){if(/\d/.test(next[i]))seen++;if(seen===before){position=i+1;break;}}}
  else position=next.startsWith("+")?1:0;
  try{input.setSelectionRange(position,position)}catch{}
}

const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
let activeRecognition=null;
function startDictation(prefix,index){
  const target=$(prefix+"-"+index);
  if(!SpeechAPI){target.focus();status("El reconocimiento de voz web no está disponible en este navegador. Puedes utilizar el micrófono del teclado de iPhone para dictar el plato.");return;}
  if(activeRecognition){activeRecognition.stop();activeRecognition=null;}
  const recognition=new SpeechAPI();activeRecognition=recognition;
  recognition.lang="es-ES";recognition.interimResults=false;recognition.continuous=false;recognition.maxAlternatives=1;
  const button=document.querySelector('[data-mic="'+prefix+'-'+index+'"]');
  button.setAttribute("aria-pressed","true");button.textContent="●";
  recognition.onresult=event=>{
    const result=event.results?.[0]?.[0]?.transcript?.trim();
    if(result){target.value=(target.value.trim()?target.value.trim()+" ":"")+result;target.dispatchEvent(new Event("input",{bubbles:true}));status("Dictado incorporado al plato.");}
  };
  recognition.onerror=event=>{status(event.error==="not-allowed"?"Permiso de micrófono denegado. Revisa los permisos de Safari.":"No se pudo completar el dictado ("+event.error+"). Puedes utilizar el micrófono del teclado.");};
  recognition.onend=()=>{if(activeRecognition===recognition)activeRecognition=null;button.textContent="🎙";button.setAttribute("aria-pressed","false");};
  try{recognition.start();status("Escuchando. Dicta el plato en español…");}catch(e){button.textContent="🎙";status("No se pudo iniciar el dictado: "+e.message);}
}
function initializeRows(){
  for(const [prefix] of dishGroups){
    const container=$(prefix+"-dishes");
    for(let i=0;i<3;i++){
      const row=document.createElement("div");
      row.className="dish-row";
      row.innerHTML=`<input type="text" id="${prefix}-${i}" maxlength="160" placeholder="Plato ${i+1}" aria-label="Plato ${i+1}"><button type="button" class="mic-trigger" data-mic="${prefix}-${i}" aria-label="Dictar plato ${i+1}" title="Dictar plato en español">🎙</button><button type="button" class="allergen-trigger" data-group="${prefix}" data-index="${i}" aria-label="Alérgenos del plato ${i+1}">A 0</button>`;
      container.appendChild(row);
      const button=row.querySelector(".allergen-trigger");
      row.querySelector(".mic-trigger").addEventListener("click",()=>startDictation(prefix,i));
      button.addEventListener("click",()=>{
        if(suppressAllergenClick){suppressAllergenClick=false;return;}
        openAllergens(prefix,i);
      });
    }
  }
}

function updateTriggers(){
  for(const [prefix,,field] of dishGroups){
    for(let i=0;i<3;i++){
      const selected=draft[field][i]||[];
      const button=document.querySelector(`[data-group="${prefix}"][data-index="${i}"]`);
      button.innerHTML=`${allergenWarningIcon}<span class="allergen-count">${selected.length}</span>`;
      button.title=selected.map(n=>ALLERGENS[n][1]).join(", ")||"Seleccionar alérgenos";
      button.setAttribute("aria-label",`Alérgenos seleccionados: ${selected.length}. ${button.title}`);
    }
  }
}

function loadDraft(menu){
  draft=normalizeMenu(menu);
  $("date").value=draft.date;
  for(const [prefix,fields] of dishGroups){
    draft[fields].forEach((value,i)=>{$(`${prefix}-${i}`).value=value});
  }
  $("member-price").value=String(draft.memberPrice);
  $("nonmember-price").value=String(draft.nonMemberPrice);
  $("phone").value=formatReservationPhone(draft.phone);
  updateTriggers();
  $("save-menu").textContent=editingId?"Guardar modificaciones":"Añadir menú";
}
function collectDraft(){
  draft.date=$("date").value;
  draft.memberPrice=Number($("member-price").value);
  draft.nonMemberPrice=Number($("nonmember-price").value);
  draft.phone=formatReservationPhone($("phone").value);
  for(const [prefix,fields] of dishGroups){
    draft[fields]=[0,1,2].map(i=>$(`${prefix}-${i}`).value);
  }
  return normalizeMenu(draft);
}
function formatDate(str){const d=new Date(str+"T12:00:00");return new Intl.DateTimeFormat("es-ES",{weekday:"short",day:"numeric",month:"2-digit",year:"numeric"}).format(d);}
function renderList(){
  const target=$("prepared-list");
  const items=session.items;
  if(!items.length){target.innerHTML='<p class="muted">Todavía no hay menús preparados.</p>';return;}
  target.innerHTML="";
  for(const menu of items){
    const line=document.createElement("div");line.className="prepared-item";
    const caption=document.createElement("span");caption.textContent=formatDate(menu.date);
    const edit=document.createElement("button");edit.type="button";edit.textContent="Editar";
    edit.addEventListener("click",()=>{editingId=menu.id;loadDraft(menu);window.scrollTo({top:0,behavior:"smooth"});status("Editando menú del "+formatDate(menu.date))});
    const remove=document.createElement("button");remove.type="button";remove.textContent="Eliminar";
    remove.addEventListener("click",()=>{if(window.confirm("¿Eliminar el menú del "+formatDate(menu.date)+"?")){session.remove(menu.id);if(editingId===menu.id)resetDraft();renderList();}});
    line.append(caption,edit,remove);target.appendChild(line);
  }
}
function resetDraft(){
  editingId=null;
  loadDraft(newMenu($("date").value||new Date().toLocaleDateString("sv-SE")));
  status("");
}
function saveMenu(event){
  event.preventDefault();
  const menu=collectDraft();
  if(!hasDishes(menu)){status("Introduce al menos un plato.");return;}
  const clearOthers=!$("concatenate").checked;
  if(clearOthers&&session.items.length&&!window.confirm("Se eliminarán los demás menús de esta sesión. ¿Continuar?"))return;
  let outcome=session.save(menu,{clearOthers});
  if(!outcome.saved){
    if(!window.confirm("Ya existe un menú para "+formatDate(menu.date)+". ¿Quieres sustituirlo? Pulsa Cancelar para conservar ambos sin cambios.")) {
      status("El menú anterior se conserva. Puedes editarlo desde la lista.");return;
    }
    outcome=session.save(menu,{replace:true});
  }
  const wasEditing=Boolean(editingId);
  const nextDate=(!wasEditing && $("concatenate").checked)
    ? followingDate(menu.date,session.items.map(item=>item.date))
    : menu.date;
  editingId=null;
  loadDraft(newMenu(nextDate));
  renderList();
  status(!wasEditing && $("concatenate").checked
    ? "Menú guardado. Fecha avanzada automáticamente al "+formatDate(nextDate)+"."
    : "Menú guardado correctamente.");
}
function openAllergens(prefix,index){
  selected={prefix,index};
  const field=prefix==="first"?"firstAllergens":"secondAllergens";
  const values=new Set(draft[field][index]);
  $("allergen-options").innerHTML=ALLERGENS.map(([code,name],i)=>
    `<label class="allergen-choice"><input type="checkbox" value="${i}" ${values.has(i)?"checked":""}><img alt="" width="27" height="27" src="${allergenSymbolSVG(i,27)}"><span><strong>${code}</strong> — ${escapeHTML(name)}</span></label>`).join("");
  $("allergen-dialog").showModal();
}
$("allergen-dialog").addEventListener("close",()=>{
  if(!selected)return;
  const field=selected.prefix==="first"?"firstAllergens":"secondAllergens";
  draft[field][selected.index]=[...$("allergen-options").querySelectorAll('input:checked')].map(e=>Number(e.value));
  selected=null;updateTriggers();
});
// Copy allergens by dragging a badge to another badge (touch and mouse).
let dragStart=null,suppressAllergenClick=false;
document.addEventListener("pointerdown",event=>{
  const button=event.target.closest(".allergen-trigger");
  if(button)dragStart={button,time:Date.now(),x:event.clientX,y:event.clientY};
});
document.addEventListener("pointerup",event=>{
  if(!dragStart)return;
  const origin=dragStart;
  dragStart=null;
  const button=document.elementFromPoint(event.clientX,event.clientY)?.closest(".allergen-trigger");
  if(!button||button===origin.button||Date.now()-origin.time<250)return;
  const from=origin.button.dataset,to=button.dataset;
  const sourceField=from.group==="first"?"firstAllergens":"secondAllergens";
  const targetField=to.group==="first"?"firstAllergens":"secondAllergens";
  draft[targetField][Number(to.index)]=[...draft[sourceField][Number(from.index)]];
  suppressAllergenClick=true;
  updateTriggers();status("Alérgenos copiados al plato de destino.");
  setTimeout(()=>{suppressAllergenClick=false},100);
});
document.addEventListener("pointercancel",()=>{dragStart=null});
function previewItems(){
  const menu=collectDraft();
  let items=session.items;
  const index=items.findIndex(m=>m.id===menu.id);
  if(index>=0){
    if(items.some(m=>m.id!==menu.id&&m.date===menu.date))throw Error("La fecha ya está utilizada por otro menú. Guarda primero los cambios.");
    items[index]=menu;
  }else if(hasDishes(menu)){
    const conflict=items.find(m=>m.date===menu.date);
    if(conflict)throw Error("Ya existe un menú para esta fecha. Guárdalo y confirma si deseas sustituirlo.");
    items.push(menu);
  }
  items.sort((a,b)=>a.date.localeCompare(b.date));
  if(!items.length)throw Error("Introduce algún plato antes de previsualizar.");
  return items;
}
function applyZoom(){
  $("zoom-value").textContent=Math.round(zoom*100)+" %";
  renderedCanvases.forEach(canvas=>{canvas.style.width=Math.round(PDF_WIDTH*zoom)+"px";canvas.style.height="auto"});
}
async function preview(){
  $("preview").disabled=true;
  try{
    const menus=previewItems();
    const mode=$("allergen-mode").value;
    renderedCanvases=await renderMenus(menus,{mode});
    const host=$("preview-pages");host.replaceChildren();
    for(const canvas of renderedCanvases){canvas.className="preview-page";host.appendChild(canvas)}
    currentPDF=canvasesToPDF(renderedCanvases);
    zoom=Math.min(.85,Math.max(.32,(window.innerWidth-30)/PDF_WIDTH));
    applyZoom();
    $("preview-dialog").showModal();
    status("");
  }catch(e){status(e.message)}
  finally{$("preview").disabled=false}
}
async function share(){
  if(!currentPDF)return;
  const file=new File([currentPDF],"Menu_CNC_Piloto.pdf",{type:"application/pdf"});
  try{
    if(navigator.canShare?.({files:[file]})){
      await navigator.share({files:[file],title:"Menú CNC"});
    }else{
      status("Este navegador no admite compartir el PDF directamente.");
    }
  }catch(error){if(error.name!=="AbortError")status("No se pudo compartir: "+error.message)}
}
initializeRows();loadDraft(draft);renderList();
$("phone").addEventListener("input",event=>formatPhoneInput(event.currentTarget));
$("menu-form").addEventListener("submit",saveMenu);
$("reset-form").addEventListener("click",()=>{if(window.confirm("¿Vaciar el formulario? Los menús añadidos a la sesión se conservarán."))resetDraft()});
$("preview").addEventListener("click",preview);
$("close-preview").addEventListener("click",()=>$("preview-dialog").close());
$("zoom-out").addEventListener("click",()=>{zoom=Math.max(.25,zoom-.15);applyZoom()});
$("zoom-in").addEventListener("click",()=>{zoom=Math.min(2.5,zoom+.15);applyZoom()});
// Pinza táctil sobre el cartel, como la vista previa Android.
let initialPinchDistance=null,initialPinchZoom=null;
const previewArea=$("preview-pages");
const distance=touches=>Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);
previewArea.addEventListener("touchstart",event=>{
  if(event.touches.length===2){initialPinchDistance=distance(event.touches);initialPinchZoom=zoom;}
},{passive:true});
previewArea.addEventListener("touchmove",event=>{
  if(event.touches.length!==2||!initialPinchDistance||!initialPinchZoom)return;
  event.preventDefault();
  zoom=Math.max(.25,Math.min(2.5,initialPinchZoom*distance(event.touches)/initialPinchDistance));
  applyZoom();
},{passive:false});
previewArea.addEventListener("touchend",event=>{if(event.touches.length<2){initialPinchDistance=null;initialPinchZoom=null;}},{passive:true});
$("share-pdf").addEventListener("click",share);
if("serviceWorker"in navigator&&location.protocol==="https:"){
  navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
