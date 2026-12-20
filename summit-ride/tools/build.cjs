// Summit Ride artwork. Run from the project folder with Sharp installed.
const fs = require('node:fs');
const sharp = require('sharp');
const out = 'resources/drawables/';
const png = name => out + name + '.png';
const sceneNames=['Dawn','Day','Dusk','Night'];
const entries=[];
const svg = (w,h,body,scale=3) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w*scale}" height="${h*scale}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`)).resize(w,h);
const path=(d,stroke,width,fill='none')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`;
const fill=(d,color)=>path(d,'none',0,color);
const circle=(x,y,r,c,s='none',w=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
async function save(name,img){
  const packing = /^(Time|Dim|Lamp|Bike)/.test(name) ? ' packingFormat="png"' : '';
  entries.push(`    <bitmap id="${name}" filename="${name}.png" dithering="none"${packing}/>`);
  await img.png().toFile(png(name));
}
// Trail surface in display pixels, sampled along the rocky ridge.
const ridge=[[34,330],[76,313],[124,290],[148,277],[172,260],[196,246],
  [203,245],[272,245],[280,250],[310,276],[342,290],[386,310],[424,332]];
function height(x){
  const i=ridge.findIndex(p=>p[0]>=x);
  const [x0,y0]=ridge[i-1], [x1,y1]=ridge[i];
  return y0+(y1-y0)*(x-x0)/(x1-x0);
}
// Fit two wheel contact points to the trail. Precompute the nearest 3° sprite.
function pose(x){
  let a=0,y=0;
  for(let j=0;j<5;j++) {
    const dx=23*Math.cos(a);
    const back=height(x-dx),front=height(x+dx);
    a=Math.atan2(front-back,2*dx);
    y=(front+back)/2+6-14.5/Math.cos(a);
  }
  return {y:Math.round(y),angle:Math.round(a*60/Math.PI)*3};
}
const positions=Array.from({length:327},(_,i)=>pose(i+64));
const angles=[...new Set(positions.map(p=>p.angle))].sort((a,b)=>a-b);
const dark='#0b121d',rim='#131721',metal='#697887';
function wheel(x){
  const spokes=Array.from({length:8},(_,i)=>`<path transform="rotate(${i*22.5})" d="M0 -12V12" stroke="#161d27" stroke-width=".54"/>`).join('');
  return `<g transform="translate(${x},0)">${spokes}
    ${circle(0,0,13,'none','#070e17',3.2)}
    <circle r="14.6" stroke="#040811" fill="none" stroke-dasharray="1.2 2.2" stroke-width="1"/>
    ${circle(0,0,11,'none',metal,.65)}${circle(0,0,3.1,metal,dark,1.3)}${circle(0,0,1,dark)}</g>`;
}
function rider(angle,night) {
  // Wheel hubs are at +/-23 from the sprite's (45,75) pivot. The torso
  // leans forward uphill and shifts back on a descent.
  const tilt=angle*Math.PI/180;
  const move=(x,y)=>[45+x*Math.cos(tilt)-y*Math.sin(tilt),75+x*Math.sin(tilt)+y*Math.cos(tilt)];
  const [hx,hy]=move(13,-28), [rx,ry]=move(-10,-24);
  const orange='#ff6811', shade='#bb3106', skin='#df8a51';
  const line=(d,w,color)=>path(d,dark,w+2)+path(d,color,w);
  const frame=wheel(-23)+wheel(23)+
    path('M-23 0L-8 -18L13 -19L-2 1Z M-2 1L-11 -25M23 0L11 -24L14 -29H9',dark,3)+
    path('M-23 0L-6 -17L12 -18M-3 2L13 -18M19 -9L23 0','#3d5f72',1)+
    path('M-15 -25H-5M17 -16L20 -8M8 -29H15',dark,3.7)+
    circle(-2,1,4,dark,'#424c51',1)+path('M-6 6L2 -4',metal,1.6);
  const hip=angle>8?-17:-10, lift=angle>8?-31:-26;
  const head=angle>8?3:(angle< -8?24:10);
  const top=angle>8?-48:(angle< -8?-46:-54);
  const sx=head-7,sy=top+6;
  const pants=`M${hip} ${lift}L3 -16`;
  const jacket=`M${hip} ${lift-1}Q${hip-5} ${lift-6} ${sx-6} ${sy-5}L${sx+3} ${sy-4}L${sx+5} ${sy+3}L${hip+5} ${lift+2}Z`;
  const body=line(`M${hip} ${lift}L-1 -14L-7 4`,4,'#263b50')+
    path('M-10 5L-4 6',dark,4)+frame+
    path(jacket,dark,2,orange)+
    fill(`M${hip} ${lift-1}L${sx+4} ${sy+1}L${hip+5} ${lift+2}Z`,shade)+
    path(`M${hip-2} ${lift-7}L${sx-6} ${sy-2}`,dark,10)+
    path(`M${hip-3} ${lift-8}L${sx-7} ${sy-4}`,'#24445a',4)+
    line('M3 -16L1 -4',4,skin)+line(pants,8,'#11293d')+
    path('M0 -4L6 -3',dark,4)+path('M1 -5L4 -5','#718699',1)+
    line(`M${sx} ${sy}L${(sx+10)/2} ${sy+11}L12 -28`,5,orange)+
    path(`M${sx-1} ${sy-2}L${(sx+10)/2} ${sy+9}`,'#ffb536',1.4)+
    circle(12,-28,3,dark)+
    `<g transform="translate(${head} ${top}) rotate(${-angle*.68+14})">
      ${path('M-5 -2L6 -2L6 1L8 3L5 4L4 7L0 7L-4 3Z',dark,1.6,skin)}
      ${path('M-5 0L-5 4L0 7M1 0L6 1',dark,2.5)}
      ${path('M-8 0Q-7 -9 0 -8Q7 -8 8 -2L11 -1L9 0H0L-3 2Z',dark,1.2,'#fff2c5')}
      ${path('M-4 -4L-2 -3M1 -5L4 -4',dark,1.8)}</g>`;
  // Fade the beam across the terrain without covering the trail.
  const beam=night?`<defs><linearGradient id="beam">
    <stop stop-color="#fffbd9"/><stop offset=".45" stop-color="#ffe18b" stop-opacity=".66"/>
    <stop offset="1" stop-color="#ffda75" stop-opacity="0"/>
    </linearGradient></defs><g transform="translate(${hx} ${hy}) rotate(${angle*.65+21})">
      ${fill('M0 -1L64 -15V16L0 2Z','url(#beam)')}
      ${fill('M0 -1L46 -6V7L0 1Z','url(#beam)')}</g>`:'';
  const lights=night?circle(rx-4,ry,4,'#a0142c')+circle(rx-4,ry,2.8,'#ff2525')+
    circle(rx-4,ry,1.3,'#ffe7ba')+circle(hx+2,hy,2.3,'#fff6ba'):'';
  return svg(136,108,beam+`<g transform="translate(45 75) rotate(${angle})">${body}</g>`+lights);
}
// Rounded monoline clock. All digits share a centered 44 x 66 design grid.
const strokes=[
  'M22 5C0 5 0 61 22 61S44 5 22 5Z',
  'M11 16L24 5V61',
  'M7 17C10 1 37 0 37 18Q37 25 26 37L6 60H38',
  'M8 13C16 0 36 4 36 18Q36 29 21 32C43 32 43 60 23 61Q11 61 6 53',
  'M30 61V5L4 45H39',
  'M36 6H12L8 30C25 21 38 30 38 44C38 62 16 67 6 53',
  'M31 5Q6 25 6 44C6 66 38 67 38 44C38 22 6 23 6 44',
  'M5 6H39L14 61',
  'M22 32C2 32 2 5 22 5S42 32 22 32C0 32 0 61 22 61S44 32 22 32Z',
  'M13 61Q38 41 38 22C38 0 6 -1 6 22C6 44 38 43 38 22',
];
function digit(i,dim){
  const color=dim?'#8995b4':'#ffffff';
  const w=i===10?19:44;
  const shade = dim ? '' : '<g opacity="0.46">' + (i===10 ?
    circle(9.5,23,5.8,dark)+circle(9.5,47,5.8,dark) :
    path(strokes[i],dark,8.1)) + '</g>';
  const body=i===10?circle(9.5,23,4.4,color)+circle(9.5,47,4.4,color):
    path(strokes[i],color,dim?3:6.1);
  // Rasterize the paths at 8x, filter directly into final native pixel cells.
  return svg(w,66,shade+body,8).resize(Math.round(w*(dim ? .75 : 1.28)),dim?50:90,{fit:'fill'});
}
const cream='#fff3d5';
const symbols='0123456789-°%K';
const shapes=[
  '6999996','2622227','691248f','e16119e','1359f11','f8e1196','688e996','f112444','6996996','6997116',
  '000f000','6960000','9912489','99aca99'
];
function small(i) {
  let data='';
  [...shapes[i]].forEach((line,y)=>{
    for(let x=0;x<4;x++)if(parseInt(line,16)&(8>>x)){
      data+=`<rect x="${x*2.55}" y="${y*2.55}" width="2.8" height="2.8" fill="${cream}"/>`;
    }
  });
  return svg(12,18,data,4);
}
async function build(){
  for(const [i,name] of sceneNames.entries()) {
    await save(name,sharp('tools/scenes.png').extract({
      left:11+i%2*627,top:9+Math.floor(i/2)*627,width:604,height:604
    }).resize(454,454));
  }
  for(const [i,angle] of angles.entries()) {
    await save('Bike'+i,rider(angle,false));
    await save('Lamp'+i,rider(angle,true));
  }
  for(const dim of [false,true]){
    const prefix=dim?'Dim':'Time';
    for(let i=0;i<=10;i++) await save(prefix+i,digit(i,dim));
  }
  for(let i=0;i<symbols.length;i++)await save('Text'+i,small(i));
  await save('Temp',svg(14,26,path('M4 15V5A3 3 0 1 1 10 5V15A5 5 0 1 1 4 15Z M7 11V19',cream,2)+circle(7,19,2.5,cream)));
  await save('Cal',svg(21,24,fill('M8 23Q-3 20 3 8L6 13Q11 7 10 0Q17 5 16 11L19 8Q25 20 13 23Q17 18 10 13Q10 17 8 18Q6 20 8 23Z',cream)));
  await save('Battery',svg(29,17,path('M2 2H25V15H2Z M27 6V11',cream,2.3)));
  const launcher=await sharp(png('Day')).composite([{input:png('Bike'+angles.indexOf(0)),left:182,top:positions[163].y-75}]).png().toBuffer();
  await save('LauncherIcon',sharp(launcher).extract({left:154,top:134,width:146,height:146}).resize(65));
  fs.writeFileSync(out+'drawables.xml','<drawables>\n'+entries.join('\n')+'\n</drawables>\n');
  const table=positions.map(p=>p.y*100+angles.indexOf(p.angle));
  const group=prefix=>angles.map((_,i)=>'Rez.Drawables.'+prefix+i).join(',\n        ');
  fs.writeFileSync('source/Trail.mc',`// Generated by tools/build.cjs. Each entry packs hub height * 100 + slope index.
import Toybox.Lang;

const TRAIL = [
    ${table.map((n,i)=>n+(i%12===11&&i<table.length-1?',\n    ':i<table.length-1?', ':'')).join('')}
];

function bikeResource(index as Number, night as Boolean) as ResourceId {
    if (night) {
        var lit = [${group('Lamp')}];
        return lit[index];
    }
    var day = [${group('Bike')}];
    return day[index];
}
`);
}
if(require.main===module)build().catch(err=>{console.error(err.message);process.exitCode=1});
module.exports={png,sceneNames,angles,positions,symbols,svg,cream};
