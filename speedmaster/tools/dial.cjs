// Standalone vector dial, dimensions in native display pixels. Run from speedmaster/.
const sharp = require('sharp');
const fs = require('node:fs');
const white='#fcfcf9', ivory='#eaedd1', steel='#c4c6cb';
const circle=(r,c,x=0,y=0,stroke='none',w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const group=(tr,s)=>`<g transform="${tr}">${s}</g>`;
const at=(x,y,s)=>group(`translate(${x} ${y})`,s);
const rot=(a,s)=>group(`rotate(${a})`,s);
const line=(r1,r2,w,c=white)=>`<path d="M0 -${r1}V-${r2}" stroke="${c}" stroke-width="${w}"/>`;
const pen=(d,w,c=white)=>`<path fill="none" d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const grad=(id,stops,radial=false)=>`<${radial?'radialGradient':'linearGradient'} id="${id}" ${radial?'':'x1="0" x2="0" y1="0" y2="1"'}>${stops.map(([p,c])=>`<stop offset="${p}" stop-color="${c}"/>`).join('')}</${radial?'radialGradient':'linearGradient'}>`;
const defs='<defs>'+
  grad('rehaut',[[0,'#d1d1d2'],[.17,'#38393b'],[.29,'#747478'],[.50,'#18191d'],[.78,'#6d6e72'],[1,'#cdcdce']])+
  grad('inner',[[0,'#121214'],[.32,'#58585c'],[.75,'#97999d'],[1,'#48494e']])+
  grad('track',[[0,'#373739'],[.45,'#242426'],[.75,'#171719'],[1,'#19191b']])+
  grad('matte',[[0,'#333335'],[.46,'#242426'],[1,'#19191c']])+
  grad('register',[[0,'#0d0d10'],[.12,'#28282b'],[.62,'#1b1b1e'],[.83,'#2f2f32'],[1,'#434347']])+
  grad('recess',[[0,'#2c2c2e'],[.86,'#242426'],[1,'#1d1d1f']],true)+
  grad('lume',[[0,'#e4e6c9'],[.5,'#f2f4dc'],[1,'#e2e6c9']])+
  '</defs>';
// Centerlines for the three registers and the small capitals.
const chars={
  0:'M3 0Q0 0 0 3V7Q0 10 3 10Q6 10 6 7V3Q6 0 3 0Z',
  1:'M1 2L3.5 0V10',
  2:'M0 2Q0 0 3 0Q6 0 6 2.3V3Q6 4.4 4.4 5.2L1 7Q0 7.5 0 9V10H6',
  3:'M0 1.7Q0 0 3 0Q6 0 6 2.4Q6 4.8 3.1 4.8H2Q6 4.6 6 7.4Q6 10 3 10Q0 10 0 8.1',
  4:'M5 10V0L0 7H6.3',
  6:'M5.8 1.7Q5.6 0 3 0Q0 0 0 3V7Q0 10 3 10Q6 10 6 7Q6 4 3 4Q0 4 0 6.5',
  9:'M.3 8Q.4 10 3 10Q6 10 6 7V3Q6 0 3 0Q0 0 0 3Q0 6 3 6Q6 6 6 3.4',
  A:'M0 10L3 0L6 10M1.2 6H4.8', C:'M6 2Q5.5 0 3 0Q0 0 0 5T3 10Q5.5 10 6 8',
  E:'M6 0H0V10H6M0 5H5', F:'M6 0H0V10M0 5H5', H:'M0 0V10M6 0V10M0 5H6',
  I:'M3 0V10', L:'M0 0V10H6', M:'M0 10V0L3 8L6 0V10', N:'M0 10V0L6 10V0',
  O:'M3 0C-1.2 0 -1.2 10 3 10S7.2 0 3 0Z', P:'M0 10V0H3.5C7 0 7 5 3.5 5H0',
  R:'M0 10V0H3.5C7 0 7 5 3.5 5H0M3 5L6 10', S:'M6 1.8C6 -.8 0 -.8 0 2Q0 4 3 5T6 8C6 10.8 0 10.8 0 8.2',
  T:'M0 0H6M3 0V10', Y:'M0 0L3 5L6 0M3 5V10',
};
function letters(text,w,h,weight=1.2,spacing=8.5,color=white){
  const a=String(text).split('');
  return group(`scale(${w/((a.length-1)*spacing+6)} ${h/10}) translate(${-((a.length-1)*spacing+6)/2} -5)`,
    a.map((s,i)=>at(i*spacing,0,pen(chars[s],weight,color))).join(''));
}
const scale = 96 / 78;
const expand = data => group(`scale(${scale})`,data);
function rim(){
  return circle(227,'#101012')+circle(225.8,'url(#rehaut)')+
    circle(224.2,'url(#inner)')+circle(222.5,'#101012')+circle(221.4,'url(#track)');
}
function register(x,y,max){
  const n=max===30?30:12, labels=max===12?4:3;
  let s=circle(52.8,'url(#register)',0,0,'#0f0f11',.9)+circle(40.2,'url(#recess)');
  s+=repeat(32,i=>circle(13+i*1.22,'none',0,0,'#ffffff0b',.34));
  s+=repeat(n,i=>rot(360*i/n,line(i%(n/labels)===0?(max===12?46:44):42.2,50,i%(n/labels)===0?1.28:.88)));
  for(let i=0;i<labels;i++){
    const a=i*360/labels, v=i===0?max:i*max/labels;
    s+=rot(a,at(0,max===12?-32:-30,rot(-a,letters(v,v>=10?19:9.5,9,1.65,9))));
  }
  return at(x,y,s);
}
function signature(){
  // Coordinates relative to the dial pivot. Keep all lettering above the registers.
  const omega=`<path fill="${white}" d="M-4.3 7C-14 -1 -8 -10 0 -10S14 -1 4.3 7L8 6L10 4L9 8H2V6C8 1 6 -8 0 -8S-8 1 -2 6V8H-9L-10 4L-8 6Z"/>`;
  const capitals=circle(6,'none',-27,0,white,1.9)+
    pen('M-18 6L-16 -6L-11.5 4L-7 -6L-5 6M6 -6H-1V6H6M-1 0H5M20 -3C17 -9 9 -6 9 0S19 9 21 0H16M23 6L28 -6L33 6M24.6 2H31.4',1.85);
  const script=[
    'M14 3C17 -1 4 -1 3 3S15 7 11 10C7 14 -4 12 1 8',
    'M11 11L17 5L11 15L15 9Q24 1 21 8Q19 12 15 11L23 8',
    'M22 9C31 7 29 3 25 6Q19 14 30 9C38 6 35 3 31 6Q24 14 37 8',
    'M42 6Q39 4 36 8Q32 14 40 9L47 0L39 11L47 5L44 11Q54 0 49 9L48 11Q59 0 53 9Q51 13 57 9',
    'M63 6Q60 4 57 8Q52 14 62 8L64 5Q58 16 70 5Q73 2 70 7Q72 13 65 11L75 7',
    'M81 0Q67 17 79 9C89 5 84 3 81 7Q74 16 90 5M88 4Q88 6 92 6Q84 15 96 8M74 4L83 3'
  ].join('');
  return at(0,-108,omega)+at(0,-88.6,capitals)+at(-47,-77,pen(script,1.1))+
    at(0,-56.5,letters('PROFESSIONAL',93,5.4,1.36,9.4));
}
function indices(){
  let s='';
  for(let i=0;i<180;i++){
    const long=i%3===0;
    s+=rot(i*2,line(long?146:166.7,172.5,long?1.22:1.03));
  }
  s+=circle(141.8,'url(#matte)',0,0,'#151519',.75);
  const marker='<rect x="-3.7" y="-164.5" width="7.4" height="30" fill="url(#lume)" stroke="#f9fae9" stroke-width=".65" rx="1.1"/>';
  s+=repeat(12,i=>rot(30*i,marker));
  return s+circle(3.65,ivory,-9.2,-137.8)+circle(3.65,ivory,9.2,-137.8);
}
function dial(){
  return rim()+expand(indices()+signature()+register(-78,0,60)+register(78,0,30)+register(0,78,12));
}
const shapes={
  Hour:[[-5,2],[-6,-98],[0,-110],[6,-98],[5,2]],
  HourLume:[[-2,-16],[-2,-98],[2,-98],[2,-16]],
  Minute:[[-4,4],[-4.5,-153],[0,-170],[4.5,-153],[4,4]],
  MinuteLume:[[-1.65,-18],[-1.65,-154],[1.65,-154],[1.65,-18]],
  Chrono:[[0,-171],[-1.7,-150],[-7.2,-127],[-1.5,-120],[-1.45,20],[-4.6,39],[0,48],[4.6,39],[1.45,20],[1.5,-120],[7.2,-127],[1.7,-150]],
  Arrow:[[-4.8,-128],[0,-143],[4.8,-128],[0,-123]],
  Counter:[[-2,0],[-1.5,-42],[0,-50],[1.5,-42],[2,0]]
};
const colors={light:'#fafafa',inlay:'#d5e0c0',shadow:'#101013',hub:'#c3c3c5',screw:'#55555a'};
function hand(name,angle,inlay=null){
  const poly=(n,c)=>`<polygon points="${shapes[n].join(' ')}" fill="${colors[c]}"/>`;
  return at(1,2,rot(angle,poly(name,'shadow')))+rot(angle,poly(name,'light')+(inlay?poly(inlay,'inlay'):''));
}
function pivot(r){
  return circle(r+1,colors.shadow,1,2)+circle(r,colors.hub)+circle(r-1,white,0,-.5)+
      circle(2.9,colors.hub)+circle(1.65,colors.screw)+circle(.7,white,-.5,-.6);
}
function sample(h,m,s,elapsed){
  return at(-78,0,hand('Counter',s*6)+pivot(7.5))+
    at(78,0,hand('Counter',Math.floor(elapsed/60)%30*12)+pivot(7.5))+
    at(0,78,hand('Counter',elapsed/120)+pivot(7.5))+
    hand('Hour',h*30+m/2,'HourLume')+circle(16,colors.hub)+circle(14.5,white)+
    hand('Minute',m*6+s/10,'MinuteLume')+hand('Chrono',elapsed%60*6,'Arrow')+pivot(8.5);
}
const render=(data,size)=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-227 -227 454 454" width="2724" height="2724">${defs}${data}</svg>`)).resize(size).flatten({background:'#000'});
// Repeatable microtexture on the painted areas of the dial.
async function surface(data){
  const pixels=await render(data,454).removeAlpha().raw().toBuffer();
  let seed=105012;
  for(let y=0;y<454;y++)for(let x=0;x<454;x++){
    const r=Math.hypot(x-226.5,y-226.5);
    if(r>221)continue;
    const n=(y*454+x)*3;
    if(pixels[n]>75)continue;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const grain=Math.round((seed/4294967296-.5)*8);
    for(let j=n;j<n+3;j++)pixels[j]=Math.max(0,pixels[j]+grain);
  }
  return sharp(pixels,{raw:{width:454,height:454,channels:3}});
}
async function build(){
  const base=dial();
  const example=base+expand(sample(10,8,0,37));
  await (await surface(base)).png().toFile('resources/drawables/Dial.png');
  await render(example,65).png().toFile('resources/drawables/LauncherIcon.png');
  await (await surface(example)).png().toFile('preview.png');

  const declarations=Object.entries(shapes).map(([k,points])=>
    `const ${k.toUpperCase()} = [${points.flat().map(x=>(x*scale).toFixed(3)+'f').join(', ')}];`);
  fs.writeFileSync('source/Hands.mc','// Generated by tools/dial.cjs. Clockwise polygons relative to the arbor.\n'+declarations.join('\n')+'\n');
}
build().catch(e=>{console.error(e.message);process.exitCode=1;});
