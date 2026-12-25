// Run in trisolaris/ with Node and sharp. The radar uses a 640-unit grid mapped to 454 native pixels.
const sharp = require('sharp');
const fs = require('node:fs');
const dir = 'resources/drawables/';
const file = id => dir+id+'.png';
const entries = [];
const white='#fafbff', gold='#ffc35e', blue='#89a2b1', grey='#c4cbd0';
const rad = Math.PI/180;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const group=(tr,s)=>`<g transform="${tr}">${s}</g>`;
const move=(x,y,s)=>group(`translate(${x} ${y})`,s);
const turn=(a,s)=>group(`rotate(${a})`,s);
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c,w,fill='none')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const text=(x,y,label,size,color=white,space=0,font='DIN Alternate')=>
  `<text x="${x}" y="${y}" font-family="${font}" font-weight="bold" text-anchor="middle" letter-spacing="${space}" font-size="${size}" fill="${color}">${label}</text>`;
function arcText(label,angle,r,size,step,c,reverse=false){
  const widths=[...label].map(ch=>' .I:•/'.includes(ch)?.58:'MW'.includes(ch)?1.34:1);
  const total=widths.reduce((a,b)=>a+b);
  let pos=-total/2;
  return widths.map((width,i)=>{
    const a=angle+(pos+width/2)*step*label.length/total*(reverse?-1:1);
    pos+=width;
    return turn(a,move(0,-r,turn(reverse?180:0,text(0,size*.35,label[i],size,c))));
  }).join('');
}
const arc=(start,end,r,c,w)=>path(`M${r*Math.sin(start*rad)} ${-r*Math.cos(start*rad)} A${r} ${r} 0 0 1 ${r*Math.sin(end*rad)} ${-r*Math.cos(end*rad)}`,c,w);
const svg=(w,h,s,z=3)=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${z*w}" height="${z*h}" viewBox="0 0 ${w} ${h}">${s}</svg>`)).resize(w,h);
async function save(id,im){
  entries.push(`    <bitmap id="${id}" filename="${id}.png" packingFormat="png" dithering="none"/>`);
  await im.png().toFile(file(id));
}
let seed=307;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
const scale=454/640;
const dial=s=>svg(454,454,move(227,227,group(`scale(${scale})`,s)),4);
const fixed=(x,y,s,width,height,c=white,font='DIN Alternate')=>
  move(x,y,group(`scale(${width/(s.length*height*.55)} 1)`,text(0,height*.35,s,height,c,.16,font)));
const circle=(r,col,w)=>`<circle r="${r}" stroke="${col}" stroke-width="${w}" fill="none"/>`;
const ramp=(id,colors,attrs='')=>`<linearGradient id="${id}" ${attrs}>${colors.map(([p,c,a=1])=>
  `<stop offset="${p}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const defs=`<defs>
  <radialGradient id="space"><stop stop-color="#101e2b"/><stop offset=".78" stop-color="#07121b"/><stop offset="1" stop-color="#050c13"/></radialGradient>
  <radialGradient id="amber"><stop stop-color="#ff9219" stop-opacity=".19"/><stop offset="1" stop-color="#ff9219" stop-opacity="0"/></radialGradient>
  <radialGradient id="spark"><stop stop-color="white"/><stop offset=".17" stop-color="#b6dbff" stop-opacity=".55"/><stop offset="1" stop-color="#85b8ff" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow"><stop stop-color="#324a61" stop-opacity=".34"/><stop offset="1" stop-color="#172d44" stop-opacity="0"/></radialGradient>
  ${ramp('top',[[0,'#14222d'],[.5,'#0b121c'],[1,'#101e29']])}
  ${ramp('gold',[[0,'#ffbc55'],[.3,'#f9aa42'],[.68,'#97612c',.48],[1,'#ff9a46',.92]])}
  ${ramp('loop',[[0,'#f0a34c',.16],[.18,'#ffbc5a'],[.62,'#f59e42',.7],[1,'#ffbd62']])}
  ${ramp('rust',[[0,'#c47e52',.3],[.55,'#b06c4b',.78],[1,'#ff8952']])}
  ${ramp('plume',[[0,'#fbfcff'],[.14,'#a8bdcd'],[.39,'#436986',.77],[1,'#37759b',0]])}
  ${ramp('tail',[[0,'#3c4c58'],[.24,'#f6fbff'],[.44,'#ffffff'],[.68,'#879298'],[1,'#202830']],'x2="0" y2="1"')}
  ${ramp('gauge',[[0,'#ffc64e'],[.5,'#eb8047'],[1,'#d73d2e']])}
  <linearGradient id="shade" x2="0" y2="1">
    <stop stop-color="#07131d" stop-opacity="0"/><stop offset="1" stop-color="#030a10" stop-opacity=".95"/>
  </linearGradient>
</defs>`;
function sky(){
  let s=dot(0,0,320,'url(#space)');
  for(let i=0;i<49;i++){
    const x=random()*510-255, y=-.38*x+(random()-.5)*114-25;
    s+=dot(x,y,12+random()*45,'url(#glow)');
  }
  s+=seq(2450,()=>{
    const x=random()*630-315,y=random()*612-306;
    if(Math.hypot(x,y)>311)return '';
    const f=random();
    return `<g opacity="${.18+random()*.63}">${dot(x,y,.27+f**5*.97,random()<.1?'#ffb892':'#afcbe6')}</g>`;
  });
  for(const [x,y,r] of [[-189,-139,10],[210,-135,8],[258,106,8],[-277,119,6],[-163,-64,5],[27,-103,4]]){
    s+=dot(x,y,r,'url(#spark)')+dot(x,y,1.35,white);
  }
  const grid=seq(5,i=>circle([51,103,161,213,265][i],'#364e5c',1.4))+
    seq(24,i=>turn(i*15,`<path d="M0 -52V-308" stroke="#455c69" stroke-width="1.28" ${i%2?'stroke-dasharray="6 4"':''}/>`));
  return s+`<g opacity=".88">${grid}</g>`+circle(297,'#060f17',38)+
    path('M-209 50H209L185 132L184 223H-184L-192 140Z','none',0,'url(#shade)');
}
function rim(){
  let s='';
  for(const side of [-1,1]){
    s+=arc(90*side-27,90*side+27,281,'#324550',9.5);
    for(const sign of [-1,1]){
      const a=side*90+sign*30;
      s+=turn(a,path('M0 -317V-301','#77909e',5));
    }
  }
  const arrow=(start,r)=>arc(start,55.5,r,'#6b8797',2)+
    turn(55.5,move(0,-r,path('M6 0L-7 -6L-5 0L-7 6Z','none',0,'#7793a3')));
  const right=arrow(42.5,300)+group('scale(1 -1)',arrow(39,284));
  return s+right+group('scale(-1 1)',right);
}
function tracks(){
  const lines=[
    ['M-120 66 L-122 30 Q-139 -53 -32 -96 L22 -113 Q100 -144 138 -75 C189 -10 80 47 42 35','loop',2.8],
    ['M-122 -8 C-188 -43 -194 -115 -105 -114 C-14 -113 12 -51 93 -50 C163 -48 167 41 118 66 C65 93 19 24 -3 4','gold',2.9],
    ['M-122 -8 Q-60 36 40 5 Q75 -4 117 -2','loop',2.3],
    ['M-32 -27 C-20 -123 54 -198 112 -145 Q158 -102 118 -29 Q92 33 42 35 C-22 37 -44 17 -32 -27','rust',2.3],
  ];
  return lines.map(([d,id,w])=>`<g opacity=".07">${path(d,'url(#'+id+')',w*4)}</g>`+path(d,'url(#'+id+')',w)).join('');
}
function probe(x,y,k,a){
  return move(x,y,turn(a,group(`scale(${k})`,
    path('M0 -1Q50 -2 210 -6L215 -2Q114 -2 0 3Z','none',0,'url(#plume)')+
    path('M-2 -9C8 -9 26 -1 42 0C23 1 10 9 -2 9Q-17 0 -2 -9Z','#1a2530',1.2,'url(#tail)')+
    path('M-4 -4Q6 -9 23 0Q4 -4 -4 3Z','none',0,'#ffffff'))));
}
function antenna(){
  const pen='#88a2b0';
  let a=path('M2 63H57M10 62V57H33V62M15 57L19 42H24L29 57M14 55L26 44M28 54L18 46M9 41L15 34L28 39L25 44H15L9 41M14 40L16 35M19 36L18 43M24 39L21 43',pen,1.15);
  a+=path('M6 5Q-2 41 49 42M6 5Q14 37 49 42M6 5Q20 33 49 42M14 16L29 32M8 23L30 36M7 11L41 5L46 36M19 26L42 4M26 32L41 5',pen,1);
  return a+move(28,23,turn(42,`<ellipse rx="29" ry="9.5" stroke="${pen}" fill="none" stroke-width="1.5"/>`))+dot(41,5,1.8,pen);
}
function footer(){
  return path('M-180 222H180M-180 222Q-155 248 -106 265Q-97 267 -97 277V298Q-97 303 -91 305A318 318 0 0 0 91 305Q97 303 97 298V277Q97 267 106 265Q155 248 180 222','#637f8e',1.6,'#06121b')+
    move(-88,235,antenna())+path('M30 298H87M66 297V290M77 297V282M49 298V294','#688697',1)+
    fixed(31,238,'RED COAST BASE //',140,14.1,'#dde4e8','Arial Narrow')+
    fixed(33,255,'41°56′N, 115°08′E //',154,14.1,'#dde4e8','Arial Narrow')+
    fixed(13,272,'DIST: 4.22 LY',106,14.1,'#dde4e8','Arial Narrow')+
    text(0,307,'三体',21,'#87a4b5',1,'Hiragino Sans GB')+
    text(0,209,'SOPHON PROJECTION // DO NOT ANSWER',14.5,'#a4afb6',.7,'Arial Narrow');
}
function chart(){
  return dial(defs+sky()+rim()+tracks()+probe(-216,101,1,-25)+probe(-182,65,.69,-23)+
    probe(-151,74,.34,-27)+probe(-147,42,.31,-22)+footer()+
    '<ellipse cy="182" rx="203" ry="32" fill="url(#amber)"/>'+
    text(-71,191,'COUNTDOWN:',27.1,gold,.22,'Arial Narrow'));
}
function header(chaos){
  const status=chaos?'CHAOTIC ERA // TRAJECTORY: NON-PERIODIC':'STABLE ERA // TRAJECTORY: PERIODIC';
  const ink=chaos?'#ff583b':'#8addce';
  const shell=path('M-209 -230A311 311 0 0 1 209 -230L184 -203H-184Z','#6b899a',1.7,'url(#top)')+
    path('M-190 -205A279 279 0 0 1 190 -205','#657f8b',1.45);
  const title=arcText(status,0,293,20.7,2.02,white);
  const gauge=arc(-17,17,264,ink,1.4)+
    path('M-77 -253Q-42 -265 0 -266L0 -256Q-38 -255 -72 -243Z','none',0,'url(#gauge)')+
    turn(8,path('M-35 -264H34V-256H-35Z','none',0,'#11191e'))+
    arc(0,7.5,260,ink,8)+arc(8,16.7,260,'#1b242b',7)+
    arc(7,17,255,ink,1.25)+turn(17,path('M0 -264V-255',ink,1.3))+
    seq(10,i=>turn(-16+i*1.72,path('M-2 -254L4 -267','#14202b',3.2)))+
    turn(chaos?7.6:-9,path('M0 -265L-8 -249H8Z','#06111b',2.2,ink));
  const detail=text(-39,-229,'ORBITAL DIVERGENCE:',16.4,white,.45,'Arial Narrow')+
    text(84,-229,chaos?'CRITICAL':'NOMINAL',16.4,ink,.45,'Arial Narrow')+
    text(0,-210,chaos?'LYAPUNOV: +0.84 // UNPREDICTABLE':'LYAPUNOV: -0.12 // PREDICTABLE',16.2,white,.63,'Arial Narrow')+
    text(0,-181,chaos?'3-BODY SYSTEM // NON-LINEAR CHAOS // NO CLOSED ORBITS':'3-BODY SYSTEM // STABLE MOTION // BOUNDED ORBITS',14.6,grey,.6,'Arial Narrow');
  return svg(314,102,defs+move(157,227,group(`scale(${scale})`,shell+title+gauge+detail)),4);
}
const radii=[19,19,15,7];
const epoch=10*3600+38*60+42;
const periods=[21600,43200,14400,60];
// Follow successive sections of the plotted splines. The illustrated alignment
// occurs at 10:38:42. The central planet moves in a small epicycle.
function position(i,t){
  const angle=(t-epoch)*2*Math.PI/periods[i];
  const p=Math.sin(angle);
  let x,y;
  if(i===0){
    x=-108+45*p+31*p*p;
    y=-43-63*p+10*p*p;
  }else if(i===1){
    x=86+38*p-6*p*p;
    y=18-32*p-15*p*p;
  }else if(i===2){
    x=90+58*p-10*p*p;
    y=-119+19*p+25*p*p;
  }else{
    x=6*Math.sin(angle);
    y=-2*Math.cos(angle);
  }
  return [227+Math.round(scale*x),227+Math.round(scale*y)];
}
function field(x,y){
  const hash=(u,v)=>{const f=Math.sin(u*127.1+v*311.7)*43755.5453;return f-Math.floor(f);};
  const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;
}
function star(index){
  const r=radii[index], z=3, size=(r*2+6)*2*z, buffer=Buffer.alloc(size*size*4);
  const tint=[[255,170,50],[255,60,4],[255,115,10],[75,124,148]][index];
  const palette=[
    [[193,69,0],[244,134,22],[255,181,45],[255,216,78],[255,245,147]],
    [[103,8,1],[165,22,4],[237,65,6],[255,108,14],[255,179,46]],
    [[126,28,0],[194,48,0],[250,91,6],[255,157,20],[255,219,92]],
    [[3,9,14],[24,40,52],[43,76,100],[105,142,153],[239,254,248]]
  ][index];
  const clamp=n=>Math.max(0,Math.min(1,n));
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(i+.5-size/2)/z,y=(j+.5-size/2)/z,d=Math.hypot(x,y)/r,t=Math.atan2(y,x);
    const u=x+index*57+2*field(x/3,y/3),v=y+2*field(y/3,x/4);
    const m=.44*field(u/5,v/5)+.27*field(u/2,v/2)+.17*field(u,v)+.12*random();
    let alpha=1, color;
    if(d<=1){
      const bright=index===3?.44-.32*x/r-.32*y/r+.16*(m-.5)+.36*d**10:(m-.5)*(index===0?.98:1.36)+.55+.44*Math.exp(23*(d-1));
      const k=clamp(bright)*3.999,a=Math.floor(k);
      color=palette[a].map((n,q)=>n+(k-a)*(palette[a+1][q]-n));
    }else{
      const g=d-1;
      const ray=Math.pow(field(16*Math.sin(t),16*Math.cos(t)),4);
      const flare=Math.exp(-g*7)*(ray*2.8+field(u,v)*.36);
      alpha=clamp((.59*Math.exp(-g*4)+.39*Math.exp(-g*1.4)+flare*.26)*clamp((1.25-g)*3))*(index===3?.18:1);
      color=tint.map((c,k)=>c+(255-c)*clamp(.45*Math.exp(-g*22)+.27*flare));
    }
    const off=(j*size+i)*4;
    for(let k=0;k<3;k++)buffer[off+k]=Math.round(color[k]);
    buffer[off+3]=Math.round(255*alpha);
  }
  return sharp(buffer,{raw:{width:size,height:size,channels:4}}).resize(size/z);
}
const sets={Time:[29,43],Timer:[11,19],Dim:[27,45]};
const shapes=[
  'M0 -16H2Q8 -16 8 -10V10Q8 16 2 16H-2Q-8 16 -8 10V-10Q-8 -16 -2 -16Z',
  'M-8 -10L0 -16H2V18',
  'M-8 -9V-11Q-8 -16 -2 -16H2Q8 -16 8 -11V-9Q8 -6 3 -2L-8 9V16H10',
  'M-8 -10Q-8 -16 -2 -16H2Q8 -16 8 -10V-7Q8 -1 2 -1H-3M2 -1Q8 -1 8 5V10Q8 16 2 16H-2Q-8 16 -8 10',
  'M5 18V-16H3L-9 6V8H10',
  'M9 -16H-7V-1Q-3 -3 2 -3Q8 -3 8 4V10Q8 16 2 16H-2Q-8 16 -8 10',
  'M8 -10Q8 -16 2 -16H-2Q-8 -16 -8 -9V10Q-8 16 -2 16H2Q8 16 8 10V5Q8 -1 2 -1H-2Q-8 -1 -8 5',
  'M-9 -10V-16H8V-12L-4 17',
  'M2 -1H-2Q-8 -1 -8 -7V-10Q-8 -16 -2 -16H2Q8 -16 8 -10V-7Q8 -1 2 -1Q8 -1 8 5V10Q8 16 2 16H-2Q-8 16 -8 10V5Q-8 -1 -2 -1',
  'M-8 10Q-8 16 -2 16H2Q8 16 8 9V-10Q8 -16 2 -16H-2Q-8 -16 -8 -10V-5Q-8 1 -2 1H2Q8 1 8 -5'
];
function glyph(kind,n){
  const c=kind==='Time'?white:kind==='Timer'?gold:'#8298aa';
  const ratio=kind==='Time'?1:kind==='Timer'?.376:.91;
  const body=n===10?`<path d="M-2.9 -11H2.9V-3H-2.9Z M-2.9 3H2.9V11H-2.9Z" fill="${c}"/>`:
    path(shapes[n],c,kind==='Time'?5.4:kind==='Timer'?6.3:3.3);
  return group(`scale(${ratio})`,`<g stroke-linejoin="round">${body}</g>`);
}
function strip(kind){
  const [w,h]=sets[kind];
  return svg(11*w,h,seq(11,i=>move((i+.5)*w,h/2,glyph(kind,i))),5);
}
function numbers(kind,value,x,y){
  const w=sets[kind][0],cols=value.length>5?2:1;
  const colon=Math.floor(w*.48);
  let pos=x-Math.floor(((value.length-cols)*w+cols*colon)/2);
  return [...value].map(ch=>{
    const a=ch===':'?colon:w;
    const result=move(pos+a/2,y,glyph(kind,ch===':'?10:Number(ch)));
    pos+=a;
    return result;
  }).join('');
}
function phase(t){
  const p=(t+4500)%21600;
  return [p>=10800,10800-p%10800];
}
const pad=n=>String(n).padStart(2,'0');
function timer(n){return String(Math.floor(n/3600)).padStart(4,'0')+':'+pad(Math.floor(n/60)%60)+':'+pad(n%60);}
const previewReadings=['STEPS • 12,482','HR • 72 BPM','BARO 1014 hPa','ALT 284m'];
function readings(){
  return arcText(previewReadings[0],-90,302,23,2.3,white)+
    arcText(previewReadings[1],90,302,23,2.38,white)+
    arcText(previewReadings[2],-144,302,23,2.11,white,true)+
    arcText(previewReadings[3],144,302,23,2.55,white,true)+
    `<g stroke-linecap="round">${arc(-109,-63,281,blue,9)}${arc(95,117,281,blue,9)}</g>`;
}
const starNames=['Alpha','Beta','Gamma','Planet'];
async function preview(t){
  const [chaotic,left]=phase(t);
  const time=(Math.floor(t/3600)%12||12)+':'+pad(Math.floor(t/60)%60)+':'+pad(t%60);
  const layers=[{input:file(chaotic?'Chaotic':'Stable'),left:70,top:0}];
  for(const [i,name] of starNames.entries()){
    const [x,y]=position(i,t),r=2*radii[i]+6;
    layers.push({input:file(name),left:x-r,top:y-r});
  }
  const fg=move(227,227,group(`scale(${scale})`,readings()))+
    text(227,292.5,'FRI DEC 24',18,white,.3)+numbers('Time',time,227,320.5)+
    numbers('Timer',timer(left),284,355.5);
  layers.push({input:await svg(454,454,fg).png().toBuffer()});
  return sharp(file('Chart')).composite(layers).png().toBuffer();
}
async function build(){
  await save('Chart',chart());
  for(const [i,name] of starNames.entries())await save(name,star(i));
  for(const name of Object.keys(sets))await save(name,strip(name));
  await save('Stable',header(false));
  await save('Chaotic',header(true));
  const first=await preview(epoch);
  await sharp(first).toFile('preview.png');
  await save('LauncherIcon',sharp(first).extract({left:93,top:61,width:268,height:268}).resize(65));
  fs.writeFileSync(dir+'drawables.xml','<drawables>\n'+entries.join('\n')+'\n</drawables>\n');
}
module.exports={preview,phase,position,radii,sets,timer,epoch};
if(require.main===module)build().catch(e=>{console.error(e.message);process.exitCode=1;});
