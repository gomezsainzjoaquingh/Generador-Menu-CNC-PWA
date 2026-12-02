// Pictogramas vectoriales CNC basados en la geometría del renderizador Android v1.15.3.
// index: GL CR HU PE CA SO LE FC AP MO SE SU AL ML.
export function drawAllergenSymbol(ctx,index,cx,cy,size,color="#184a8b"){
  const r=size*.48;
  ctx.save();ctx.translate(cx,cy);ctx.scale(r,r);
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=.28;ctx.lineCap="round";ctx.lineJoin="round";
  function ellipse(x,y,rx,ry,fill=color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.fillStyle=color;}
  function line(x1,y1,x2,y2,stroke=color,width=.28){ctx.beginPath();ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();ctx.strokeStyle=color;ctx.lineWidth=.28;}
  function shape(ops,fill=true){
    ctx.beginPath();for(const op of ops){if(op[0]==="M")ctx.moveTo(op[1],op[2]);if(op[0]==="L")ctx.lineTo(op[1],op[2]);if(op[0]==="C")ctx.bezierCurveTo(...op.slice(1));if(op[0]==="Z")ctx.closePath();}
    if(fill)ctx.fill();else ctx.stroke();
  }
  switch(index){
    case 0:
      line(0,-.82,0,.82);
      for(let k=-2;k<=2;k++){const y=k*.27;ellipse(-.385,y-.04,.285,.16);ellipse(.385,y+.04,.285,.16);}
      break;
    case 1:
      shape([["M",-.62,-.28],["C",-.1,-.72,.62,-.35,.42,.16],["C",.26,.55,-.2,.6,-.48,.3]],false);
      ellipse(.34,-.2,.10,.10);line(-.1,.28,-.34,.66);line(.1,.28,-.02,.70);break;
    case 2:ellipse(0,0,.48,.78);break;
    case 3:
      ellipse(-.19,0,.53,.38);
      shape([["M",.28,0],["L",.82,-.5],["L",.82,.5],["Z"]]);
      ellipse(-.46,-.08,.09,.09,"#fff");break;
    case 4:
      ctx.rotate(-28*Math.PI/180);ellipse(-.31,0,.41,.34);ellipse(.31,0,.41,.34);
      line(-.30,0,.30,0,"#fff",.13);break;
    case 5:
      shape([["M",-.76,.06],["C",-.42,-.56,.46,-.56,.76,-.02],["C",.38,.55,-.38,.55,-.76,.06],["Z"]]);
      for(const x of [-.36,0,.36])ellipse(x,0,.12,.12,"#fff");break;
    case 6:
      shape([["M",-.48,-.38],["L",-.22,-.76],["L",.32,-.76],["L",.50,-.38],["L",.50,.72],["L",-.48,.72],["Z"]]);
      line(-.42,-.30,.44,-.30,"#fff",.10);line(-.18,-.68,.24,-.68,"#fff",.10);break;
    case 7:
      shape([["M",0,-.82],["C",-.70,-.52,-.70,.54,0,.82],["C",.70,.54,.70,-.52,0,-.82],["Z"]]);
      line(0,-.62,0,.62,"#fff",.12);
      ctx.beginPath();ctx.ellipse(-.14,-.12,.25,.25,0,-Math.PI/2,Math.PI*.33);ctx.strokeStyle="#fff";ctx.lineWidth=.11;ctx.stroke();
      ctx.beginPath();ctx.ellipse(.14,.12,.25,.25,0,Math.PI/2,Math.PI*1.33);ctx.strokeStyle="#fff";ctx.stroke();break;
    case 8:
      for(let k=-1;k<=1;k++){const x=k*.24;line(x,.7,x-k*.05,-.28);ellipse(x-.125,-.51,.175,.25);}break;
    case 9:
      ctx.beginPath();ctx.roundRect(-.43,-.35,.86,1.05,.12);ctx.fill();
      ctx.fillRect(-.18,-.62,.36,.34);
      shape([["M",-.11,-.60],["L",0,-.86],["L",.11,-.60],["Z"]]);break;
    case 10:
      for(const [x,y] of [[-.36,-.35],[.24,-.36],[-.05,.04],[-.4,.35],[.3,.3]]){
        ctx.save();ctx.translate(x,y);ctx.rotate(-25*Math.PI/180);ellipse(0,0,.18,.30);ctx.restore();
      }break;
    case 11:
      ctx.font="bold 1.15px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("SO₂",0,0);break;
    case 12:
      for(const [x,y] of [[-.34,.18],[.34,.18],[0,-.34]]){ellipse(x,y,.30,.30);ellipse(x,y,.08,.08,"#fff");}break;
    case 13:
      ctx.beginPath();ctx.moveTo(-.78,0);ctx.ellipse(0,.04,.78,.68,0,Math.PI,0);ctx.lineTo(.78,.18);ctx.lineTo(-.78,.18);ctx.closePath();ctx.fill();
      for(let k=-2;k<=2;k++)line(0,.04,k*.30,-.52,"#fff",.10);break;
  }
  ctx.restore();
}
export function allergenSymbolSVG(index,size=24,color="#184a8b"){
  const canvas=document.createElement("canvas");canvas.width=size*2;canvas.height=size*2;
  const ctx=canvas.getContext("2d");drawAllergenSymbol(ctx,index,size,size,size*1.6,color);
  return canvas.toDataURL("image/png");
}
