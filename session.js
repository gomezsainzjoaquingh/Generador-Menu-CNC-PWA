export const ALLERGENS = [
  ["GL","Cereales con gluten","Gluten"], ["CR","Crustáceos","Crustáceos"],
  ["HU","Huevos","Huevos"], ["PE","Pescado","Pescado"],
  ["CA","Cacahuetes","Cacahuetes"], ["SO","Soja","Soja"],
  ["LE","Leche","Leche"], ["FC","Frutos de cáscara","Frutos secos"],
  ["AP","Apio","Apio"], ["MO","Mostaza","Mostaza"],
  ["SE","Sésamo","Sésamo"], ["SU","Dióxido de azufre y sulfitos","Sulfitos"],
  ["AL","Altramuces","Altramuces"], ["ML","Moluscos","Moluscos"]
];
export function newMenu(date="") {
  return { id: crypto.randomUUID(), date, firsts:["","",""], seconds:["","",""],
    firstAllergens:[[],[],[]], secondAllergens:[[],[],[]],
    memberPrice:14, nonMemberPrice:17, phone:"" };
}
export function normalizeMenu(value) {
  const clean = newMenu(value.date);
  clean.id = value.id || clean.id;
  for(const field of ["firsts","seconds"]){
    clean[field] = Array.from({length:3},(_,i)=>String(value[field]?.[i]??"").trim());
  }
  for(const field of ["firstAllergens","secondAllergens"]){
    clean[field] = Array.from({length:3},(_,i)=>
      [...new Set((value[field]?.[i]??[]).map(Number).filter(n=>Number.isInteger(n)&&n>=0&&n<14))].sort((a,b)=>a-b));
  }
  clean.memberPrice = Math.max(0,Number(value.memberPrice)||0);
  clean.nonMemberPrice = Math.max(0,Number(value.nonMemberPrice)||0);
  clean.phone = String(value.phone??"").trim();
  return clean;
}
// Aumenta la fecha civil sin depender de la zona horaria o de cambios de horario.
export function followingDate(isoDate, occupiedDates = []) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) throw Error("Fecha no válida.");
  const [year,month,day]=isoDate.split("-").map(Number);
  const input=new Date(Date.UTC(year,month-1,day));
  if(input.toISOString().slice(0,10)!==isoDate)throw Error("Fecha no válida.");
  const occupied=new Set(occupiedDates);
  let next=new Date(input.getTime());
  do {
    next.setUTCDate(next.getUTCDate()+1);
  } while (occupied.has(next.toISOString().slice(0,10)));
  return next.toISOString().slice(0,10);
}

export function hasDishes(menu){
  return [...menu.firsts,...menu.seconds].some(s=>s.trim().length>0);
}
// Deliberately only a JS variable: no localStorage, IndexedDB or server storage.
export class MenuSession {
  #items=[];
  get items(){ return this.#items.map(m=>structuredClone(m)); }
  conflict(menu){ return this.#items.find(m=>m.date===menu.date && m.id!==menu.id)??null; }
  save(raw,{replace=false,clearOthers=false}={}){
    const menu=normalizeMenu(raw);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(menu.date)||!hasDishes(menu))throw Error("Indica fecha y al menos un plato.");
    const conflict=clearOthers?null:this.conflict(menu);
    if(conflict&&!replace)return {saved:false,conflict:structuredClone(conflict)};
    if(clearOthers)this.#items=[];
    else if(conflict)this.#items=this.#items.filter(m=>m.id!==conflict.id);
    const index=this.#items.findIndex(m=>m.id===menu.id);
    if(index>=0)this.#items[index]=menu; else this.#items.push(menu);
    this.#items.sort((a,b)=>a.date.localeCompare(b.date));
    return {saved:true};
  }
  remove(id){this.#items=this.#items.filter(m=>m.id!==id);}
  clear(){this.#items=[];}
}
