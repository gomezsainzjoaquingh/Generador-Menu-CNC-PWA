import {ALLERGENS} from "./session.js";
export const PDF_WIDTH=941, PDF_HEIGHT=1672;
const BLUE="#184a8b";
const fallbackSymbols=["♮","~","●","◀","◒","◕","▣","◉","♧","▮","⋮","SO₂","●","◡"];
const fmtMoney=n=>Number(n).toLocaleString("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
function fitted(ctx,text,x,baseline,maxWidth,start=28,min=18,align="center",style="normal",family="Georgia"){
  let size=start;ctx.textAlign=align;ctx.textBaseline="alphabetic";ctx.fillStyle=BLUE;
  while(size>min){ctx.font=`${style} ${size}px ${family}`;if(ctx.measureText(text).width<=maxWidth)break;size--;}
  ctx.font=`${style} ${size}px ${family}`;ctx.fillText(text,x,baseline, maxWidth);
  return ctx.measureText(text).width;
}
function badge(ctx,id,x,y,width=30,initials=false){
  if(initials){
    const h=21;ctx.fillStyle=BLUE;roundedRect(ctx,x,y-h+5,width,h,5);ctx.fill();
    ctx.fillStyle="white";ctx.font="bold 11px Arial";ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(ALLERGENS[id][0],x+width/2,y-h/2+5);
  } else {
    ctx.fillStyle=BLUE;ctx.font="bold 22px Arial";ctx.textAlign="center";ctx.textBaseline="alphabetic";
    ctx.fillText(fallbackSymbols[id],x+width/2,y);
  }
}
function roundedRect(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
}
function dish(ctx,label,selected,y,mode){
  if(!label.trim())return;
  const ids=[...selected].sort((a,b)=>a-b);
  const markerWidth=mode==="initials"?30:24,gap=mode==="initials"?3:4;
  const markerTotal=ids.length?ids.length*markerWidth+(ids.length-1)*gap+10:0;
  let size=28;
  while(size>18){ctx.font=`${size}px Georgia`;if(ctx.measureText(label).width+markerTotal<=655)break;size--;}
  const measured=ctx.measureText(label).width;
  const available=655-measured- (ids.length?10:0);
  const scale=ids.length?Math.min(1,Math.max(.66,available/Math.max(1,markerTotal-10))):1;
  const w=markerWidth*scale,g=gap*scale;
  const total=measured+(ids.length?10+ids.length*w+(ids.length-1)*g:0);
  let start=165+(655-Math.min(655,total))/2;
  fitted(ctx,label,start,y,655, size,18,"left");
  start+=measured+10;
  ids.forEach((id,i)=>badge(ctx,id,start+i*(w+g),y,w,mode==="initials"));
}
function panel(ctx,menu,mode){
  ctx.fillStyle="white";ctx.fillRect(76,1377,792,191);
  ctx.strokeStyle=BLUE;ctx.lineWidth=2;
  roundedRect(ctx,84,1394,298,151,12);ctx.stroke();
  ctx.strokeStyle="#7da0cd";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(102,1469);ctx.lineTo(364,1469);ctx.stroke();
  fitted(ctx,"⚓ Precio socio",98,1444,205,18,16,"left","bold");
  fitted(ctx,fmtMoney(menu.memberPrice),365,1444,125,21,15,"right","bold");
  fitted(ctx,"⚓ Precio no socio",98,1511,210,18,16,"left","bold");
  fitted(ctx,fmtMoney(menu.nonMemberPrice),365,1511,125,21,15,"right","bold");
  const all=[...new Set([...menu.firstAllergens,...menu.secondAllergens].flat())].sort((a,b)=>a-b);
  if(!all.length)return;
  ctx.strokeStyle=BLUE;ctx.lineWidth=2;roundedRect(ctx,397,1394,461,151,12);ctx.stroke();
  fitted(ctx,"Alérgenos",627.5,1419,220,15,13,"center","bold","Arial");
  const columns=all.length<=8?2:3;
  const cellWidth=439/columns,rowHeight=Math.min(25,112/Math.ceil(all.length/columns));
  for(let i=0;i<all.length;i++){
    const id=all[i],x=409+(i%columns)*cellWidth,y=1445+Math.floor(i/columns)*rowHeight;
    badge(ctx,id,x,y,columns===2?31:28,mode==="initials");
    fitted(ctx,ALLERGENS[id][2],x+37,y,cellWidth-44,columns===2?11.5:10.2,8.3,"left","normal","Arial");
  }
}
let templatePromise;
function getTemplate(){
  if(!templatePromise){
    templatePromise=new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>resolve(img);
      img.onerror=()=>reject(Error("No se pudo cargar la plantilla del cartel."));
      img.src="./assets/menu_template_pdf.png";
    });
  }
  return templatePromise;
}
export async function renderMenus(menus,{mode="icons"}={}){
  if(!menus.length)throw Error("No hay menús para previsualizar.");
  const template=await getTemplate();
  const canvases=[];
  for(const menu of menus){
    const canvas=document.createElement("canvas");
    canvas.width=PDF_WIDTH;canvas.height=PDF_HEIGHT;
    const ctx=canvas.getContext("2d",{alpha:false});
    ctx.fillStyle="white";ctx.fillRect(0,0,PDF_WIDTH,PDF_HEIGHT);
    ctx.drawImage(template,0,0,PDF_WIDTH,PDF_HEIGHT);
    fitted(ctx,"Reservas:",710,175,250,25,18,"center","bold");
    if(menu.phone)fitted(ctx,"Tel. "+menu.phone,710,215,280,23,16);
    const date=new Date(menu.date+"T12:00:00");
    const formatted=new Intl.DateTimeFormat("es-ES",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(date);
    fitted(ctx,"Menú "+formatted,470.5,365,720,34,22,"center","bold italic");
    menu.firsts.forEach((s,i)=>dish(ctx,s,menu.firstAllergens[i],[600,697,794][i],mode));
    menu.seconds.forEach((s,i)=>dish(ctx,s,menu.secondAllergens[i],[998,1095,1192][i],mode));
    panel(ctx,menu,mode);
    canvases.push(canvas);
  }
  return canvases;
}
const encoder=new TextEncoder();
const ascii=s=>encoder.encode(s);
function combine(chunks){const length=chunks.reduce((n,x)=>n+x.length,0);const out=new Uint8Array(length);let off=0;for(const c of chunks){out.set(c,off);off+=c.length;}return out;}
function jpegBytes(canvas){
  const b64=canvas.toDataURL("image/jpeg",.94).split(",")[1];
  const binary=atob(b64),out=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)out[i]=binary.charCodeAt(i);
  return out;
}
export function canvasesToPDF(canvases){
  if(!canvases.length)throw Error("No hay páginas.");
  const parts=[ascii("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")],offsets=[0];let cursor=parts[0].length;
  function add(bytes){parts.push(bytes);cursor+=bytes.length;}
  function object(id,body){
    offsets[id]=cursor;
    add(ascii(`${id} 0 obj\n`));
    if(typeof body==="string")add(ascii(body));else add(body);
    add(ascii("\nendobj\n"));
  }
  const pageIds=canvases.map((_,i)=>3+3*i);
  object(1,"<< /Type /Catalog /Pages 2 0 R >>");
  object(2,`<< /Type /Pages /Kids [${pageIds.map(id=>id+" 0 R").join(" ")}] /Count ${pageIds.length} >>`);
  canvases.forEach((canvas,i)=>{
    const page=3+i*3,content=page+1,image=page+2,jpeg=jpegBytes(canvas);
    object(page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PDF_WIDTH} ${PDF_HEIGHT}] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`);
    const commands=ascii(`q\n${PDF_WIDTH} 0 0 ${PDF_HEIGHT} 0 0 cm\n/Im0 Do\nQ\n`);
    object(content,combine([ascii(`<< /Length ${commands.length} >>\nstream\n`),commands,ascii("endstream")]));
    object(image,combine([ascii(`<< /Type /XObject /Subtype /Image /Width ${PDF_WIDTH} /Height ${PDF_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`),jpeg,ascii("\nendstream")]));
  });
  const startXref=cursor;
  add(ascii(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`));
  for(let id=1;id<offsets.length;id++)add(ascii(`${String(offsets[id]).padStart(10,"0")} 00000 n \n`));
  add(ascii(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`));
  return new Blob(parts,{type:"application/pdf"});
}
