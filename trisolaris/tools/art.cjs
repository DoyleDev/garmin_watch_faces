// Run in trisolaris/ with Node and sharp. Distances are in display pixels.
const sharp = require('sharp');
const fs = require('node:fs');
const dir = 'resources/drawables/';
const file = id => dir+id+'.png';
const entries = [];
const white='#f5f6fe', gold='#ffb552', blue='#89dcff', grey='#a4b2c2';
const rad = Math.PI/180;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const group=(tr,s)=>`<g transform="${tr}">${s}</g>`;
const move=(x,y,s)=>group(`translate(${x} ${y})`,s);
const turn=(a,s)=>group(`rotate(${a})`,s);
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c,w,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const text=(x,y,label,size,color=white,space=0,font='Arial Narrow')=>
  `<text x="${x}" y="${y}" font-family="${font}" font-weight="bold" text-anchor="middle" letter-spacing="${space}" font-size="${size}" fill="${color}">${label}</text>`;
const arcText=(label,angle,r,size,step,c,reverse=false)=>[...label].map((ch,i)=>
  turn(angle+(i-(label.length-1)/2)*step*(reverse?-1:1),move(0,-r,turn(reverse?180:0,text(0,size*.35,ch,size,c))))).join('');
const arc=(start,end,r,c,w)=>path(`M${r*Math.sin(start*rad)} ${-r*Math.cos(start*rad)} A${r} ${r} 0 0 1 ${r*Math.sin(end*rad)} ${-r*Math.cos(end*rad)}`,c,w);
const svg=(w,h,s,z=3)=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${z*w}" height="${z*h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)).resize(w,h);
async function save(id,im){
  entries.push(`    <bitmap id="${id}" filename="${id}.png" packingFormat="png" dithering="none"/>`);
  await im.png().toFile(file(id));
}
// Semi-axes, inclination, revolutions in 12 hours and phase at midnight.
const paths=[[27,13,-14,2,85],[107,44,-21,1,230],[154,65,-5,3,215],[127,33,13,720,-90]];
const radii=[24,19,14,3];
function position(i,t){
  const [a,b,tilt,rate,start]=paths[i],q=(t*rate%43200/120+start)*rad,u=a*Math.cos(q),v=b*Math.sin(q);
  return [227+Math.round(u*Math.cos(tilt*rad)-v*Math.sin(tilt*rad)),
          230+Math.round(u*Math.sin(tilt*rad)+v*Math.cos(tilt*rad))];
}
let seed=307;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
function orbit(a,b,angle,c,opacity=1){
  const ring=(width,alpha)=>`<ellipse cx="0" cy="0" rx="${a}" ry="${b}" fill="none" stroke="${c}" stroke-width="${width}" opacity="${alpha*opacity}"/>`;
  return turn(angle,ring(9,.024)+ring(5,.06)+ring(2.6,.14)+ring(1.05,.92));
}
const heart=path('M0 6C-14 -2 -5 -10 0 -5C5 -10 14 -2 0 6Z','none',0,gold);
const peak=path('M-10 5L-4 -3L-1 0L4 -7L11 5Z','none',0,gold);
const shoe=path('M-9 0L-5 -6L0 -2L8 1L9 4H-8Z M-8 6H9',gold,1.1,gold);
const sun=dot(0,0,4.5,gold)+seq(8,i=>turn(45*i,path('M0 -6V-9',gold,1.5)));
function chart(){
  const defs=`<defs>
    <radialGradient id="space"><stop stop-color="#142035"/><stop offset=".7" stop-color="#060b14"/><stop offset="1" stop-color="#030509"/></radialGradient>
    <linearGradient id="warning"><stop stop-color="#100b08"/><stop offset=".5" stop-color="#5b3015"/><stop offset="1" stop-color="#100b08"/></linearGradient>
  </defs>`;
  const stars=seq(550,()=>{const x=random()*360-180,y=random()*176-88;
    if(Math.hypot(x/177,y/89)>1)return '';
    return dot(x,y,.15+.86*Math.pow(random(),5),[grey,'#3f5771','#c49c77','#678aa3'][Math.floor(random()*4)]);
  });
  const grid=`<g opacity=".28">`+seq(12,i=>turn(15*i,path('M0 -195V195','#57728a',.56)))+
    seq(6,i=>`<circle r="${30*(i+1)}" fill="none" stroke="#59748b" stroke-width=".55"/>`)+'</g>';
  const system=move(0,3,stars+orbit(165,75,-8,'#698eb4',.23)+orbit(97,28,9,'#f5bd85',.52)+
    orbit(141,48,-25,'#ffc17d',.54)+orbit(67,39,-7,'#c7dce9',.63)+
    paths.map(([a,b,tilt],i)=>orbit(a,b,tilt,[gold,'#ff9b4c',blue,'#afd5ed'][i],i===3?.54:1)).join('')+
    seq(3,i=>{const [a,b,tilt]=paths[i];return turn(tilt,move(a,0,dot(0,0,2.3,[gold,gold,blue][i])+dot(0,0,1,white)));}));
  let rim=seq(120,i=>turn(i*3,path(`M0 -225V-${i%5?222:218}`,'#384654',i%5?.7:1.2)));
  rim+=[-136,-90,-55,55,90,136,180].map(a=>turn(a,path('M0 -220V-184',gold,1.4))).join('');
  for(const [a,b] of [[-86,-60],[60,86],[94,130],[-130,-94]]){
    rim+=arc(a,b,188,'#333844',7);
  }
  rim+=arcText('SOPHON ONLINE',-41,208,12,2.05,grey)+arcText('SIGNAL',38,209,12,2.25,grey)+
    turn(49,move(0,-208,seq(3,i=>path(`M${i*4-4} -6v12`,'#ed6543',2.4))))+
    arcText('RED COAST BASE',-154,210,12,2.12,grey,true)+arcText('TRISOLARIS SYSTEM',154,210,12,2.03,grey,true);
  const footer=path('M-111 100H-68M68 100H111','#92643a',1.25)+text(0,106,'COUNTDOWN',17,gold,1.1)+
    path('M-111 159H111L97 181H-97Z','none',0,'url(#warning)')+text(-30,175,'DO NOT ANSWER',15,gold,.4)+
    path('M30 164V176',gold,.9)+text(66,175,'不要回答',14,gold,.6,'Hiragino Sans GB');
  return svg(454,454,defs+move(227,227,dot(0,0,227,'url(#space)')+grid+system+rim+footer));
}
// Procedural stellar granulation. The disk, prominences and transparent
// corona move together as a single small bitmap on the watch.
function field(x,y){
  const hash=(u,v)=>{const f=Math.sin(u*127.1+v*311.7)*43758.5453;return f-Math.floor(f);};
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
}
function star(index){
  const r=radii[index], z=3, size=(r*2+6)*2*z, buffer=Buffer.alloc(size*size*4);
  const tint=[[255,148,24],[255,66,8],[98,201,255],[247,217,158]][index];
  const palette=[
    [[159,47,0],[248,120,0],[255,191,38],[255,247,153],[255,255,251]],
    [[97,5,1],[191,27,3],[254,83,4],[255,181,41],[255,247,205]],
    [[23,98,189],[61,164,227],[139,213,255],[211,250,255],[255,255,255]],
    [[28,16,15],[73,36,18],[169,97,42],[255,197,115],[255,255,234]]
  ][index];
  const clamp=n=>Math.max(0,Math.min(1,n));
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5-size/2)/z,y=(j+.5-size/2)/z,d=Math.hypot(x,y)/r,t=Math.atan2(y,x);
    const u=x+index*57+2*field(x/3,y/3),v=y+2*field(y/3,x/4);
    const m=.44*field(u/5,v/5)+.27*field(u/2,v/2)+.17*field(u,v)+.12*random();
    let alpha=1, color;
    if(d<=1){
      const bright=index===3?.5+.45*x/r:(m-.5)*1.78+.53+.16*(1-d)+.44*Math.exp(23*(d-1))+(index===2?.1:0);
      const k=clamp(bright)*3.999,a=Math.floor(k);
      color=palette[a].map((n,q)=>n+(k-a)*(palette[a+1][q]-n));
    }else{
      const g=d-1;
      const ray=Math.pow(field(16*Math.sin(t),16*Math.cos(t)),4);
      const flare=Math.exp(-g*7)*(ray*2.8+field(u,v)*.36);
      alpha=clamp((.79*Math.exp(-g*4)+.37*Math.exp(-g*1.4)+flare)*clamp((1.25-g)*3));
      color=tint.map((c,k)=>c+(255-c)*clamp(.87*Math.exp(-g*22)+.51*flare));
    }
    const off=(j*size+i)*4;
    for(let k=0;k<3;k++)buffer[off+k]=Math.round(color[k]);
    buffer[off+3]=Math.round(255*alpha);
  }
  return sharp(buffer,{raw:{width:size,height:size,channels:4}}).resize(size/z);
}
const font='DIN Alternate';

const sets={
  Time:[38,65,72,white],Timer:[23,39,42,gold],Small:[18,30,31,white],Dim:[27,45,48,'#9d7147']
};
function colon(x,h,s,c){return dot(x,h*.35,s*.057,c)+dot(x,h*.69,s*.057,c);}
function strip([w,h,s,c]){
  return svg(11*w,h,seq(11,i=>i===10?colon(w*10.5,h,s,c):text(w*(i+.5),h*.5+s*.355,i,s,c,0,font)));
}
function state(chaotic){
  return svg(170,26,text(85,21,chaotic?'CHAOTIC ERA':'STABLE ERA',20,chaotic?gold:blue,.9));
}
function phase(t){
  // Beta and Gamma reach quadrature at 01:45 and every three hours thereafter.
  const p=(t+4500)%21600;
  return [p>=10800,10800-p%10800];
}
function pad(n){return ('0'+n).slice(-2);}
function timer(n){return pad(Math.floor(n/3600))+':'+pad(Math.floor(n/60)%60)+':'+pad(n%60);}
function bar(time){
  const [chaotic,remaining]=phase(time);
  return seq(18,i=>turn((i-8.5)*2.85,path('M-3.5 -205L-1 -216H6L3.5 -205Z','none',0,
    i<Math.ceil(remaining/600)?(chaotic?gold:blue):'#473529')));
}
const sideValues=['HR 74','STEPS 10342','TEMP 72°F','ALT 318M'];
function side(){
  return [-73,-112,73,112].map((angle,i)=>{
    const end=[-60,-94,86,130][i],start=[-86,-130,60,94][i];
    return arcText(sideValues[i],angle,208,19,2.68,white,i===1||i===3)+
      arc(start,start+(end-start)*[.37,1,.70,.08][i],188,gold,7)+
      turn(angle,move(0,-188,dot(0,0,11,'#060a10')+turn(i===1||i===3?180:0,[heart,shoe,sun,peak][i])));
  }).join('');
}
function numbers(kind,value,x,y){
  const [w,h,s,c]=sets[kind],advance=ch=>ch===':'?Math.floor(w*.48):w;
  let pos=x-[...value].reduce((n,ch)=>n+advance(ch),0)/2;
  return [...value].map(ch=>{
    const glyph=ch===':'?move(0,y,colon(pos+advance(ch)/2,h,s,c)):text(pos+advance(ch)/2,y+h/2+s*.355,ch,s,c,0,font);
    pos+=advance(ch);
    return glyph;
  }).join('');
}
const base=file('Chart');
const stars=['Alpha','Beta','Gamma','Planet'].map(file);
async function preview(t){
  const [chaotic,left]=phase(t),h=Math.floor(t/3600)%12||12;
  const sideX=h<10?300:319;
  const top=move(227,227,bar(t)+side())+text(227,51,chaotic?'CHAOTIC ERA':'STABLE ERA',20,chaotic?gold:blue,.9)+
    numbers('Time',h+':'+pad(Math.floor(t/60)%60),190,52)+numbers('Small',pad(t%60),sideX,54)+
    text(sideX,105,'TUE 22',18,white,.3)+text(227,140,'BATT 84%   •   12d',19,'#c6cdd7',.4)+
    numbers('Timer',timer(left),227,338);
  const layers=[{input:await svg(454,454,top,2).png().toBuffer()}];
  for(const i of [3,2,1,0]){
    const [x,y]=position(i,t),r=2*radii[i]+6;
    layers.push({input:stars[i],left:x-r,top:y-r});
  }
  return sharp(base).composite(layers).png().toBuffer();
}
async function build(){
  await save('Chart',chart());
  for(const [i,name] of ['Alpha','Beta','Gamma','Planet'].entries())await save(name,star(i));
  for(const [name,style] of Object.entries(sets))await save(name,strip(style));
  for(const [i,icon] of [heart,shoe,sun,peak].entries()){
    const a=[-73,68,73,-68][i];
    await save('Marker'+i,svg(24,24,move(12,12,dot(0,0,11,'#060a10')+turn(a,icon))));
  }
  await save('Stable',state(false));
  await save('Chaotic',state(true));
  const first=await preview(10*3600+12*60+38);
  await sharp(first).toFile('preview.png');
  await save('LauncherIcon',sharp(first).extract({left:117,top:124,width:220,height:220}).resize(65));
  fs.writeFileSync(dir+'drawables.xml','<drawables>\n'+entries.join('\n')+'\n</drawables>\n');
}
module.exports={preview,phase,position,radii,sets,timer};
if(require.main===module)build().catch(e=>{console.error(e.message);process.exitCode=1;});
