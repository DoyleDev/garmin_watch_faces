// Run from the Nixie project root. All geometry is in 454px display coordinates.
const sharp = require('sharp');
const fs = require('node:fs');
const dir = 'resources/drawables/';
const entries = [];
const png = name => dir+name+'.png';
const svg = (w,h,body,scale=1) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w*scale}" height="${h*scale}">${body}</svg>`));
async function save(name, img) {
  entries.push(`    <bitmap id="${name}" filename="${name}.png" dithering="none"/>`);
  await img.png().toFile(png(name));
}
// Centerlines of ten bent-wire cathodes on a 44 x 82 unit grid.
const wires = [
  'M22 0C-7 0 -7 82 22 82S51 0 22 0Z',
  'M8 16L22 0V82',
  'M1 16C10 -10 44 -3 43 19C43 37 12 55 1 81H44',
  'M3 7C18 -6 42 -1 42 17Q42 34 19 38C52 37 53 82 22 82Q6 82 0 67',
  'M34 82V0L0 55H44',
  'M41 1H8L3 36C30 18 49 40 42 65C36 86 10 88 0 69',
  'M37 1C16 9 1 35 1 57C1 88 43 92 43 57C43 28 7 28 1 54',
  'M0 1H44C27 27 14 52 11 82',
  'M22 38C-6 37 -5 0 22 0S50 37 22 38C-8 39 -6 82 22 82S52 39 22 38Z',
  'M7 81C28 73 43 47 43 25C43 -6 1 -10 1 25C1 54 37 54 43 28'
];
const small = {
  '0':'M6 2Q2 2 2 6V12Q2 16 6 16T10 12V6Q10 2 6 2Z',
  '1':'M3 5L6 2V16M3 16H9','2':'M2 5C2 -1 14 1 9 8L2 16H10',
  '3':'M2 3Q10 0 10 5Q10 9 5 9Q10 9 10 13Q10 18 2 15',
  '4':'M8 16V2L1 12H11','5':'M10 2H3L2 9Q10 6 10 12Q10 18 2 15',
  '6':'M9 2Q2 3 2 12C2 18 10 18 10 12S2 7 2 12',
  '7':'M2 2H10L4 16','8':'M6 8.8C1 8.8 1 2 6 2S11 8.8 6 8.8C.5 8.8 .5 16 6 16S11.5 8.8 6 8.8',
  '9':'M3 16Q10 15 10 6C10 0 2 0 2 6S10 11 10 6',
  '-':'M3 9H9','°':'M4 2a2.4 2.4 0 1 0 .01 0','F':'M3 16V2H10M3 9H9',
  'C':'M10 4C7 0 2 2 2 6V12C2 16 7 18 10 14',
  '%':'M2 16L10 2M3 2a2 2 0 1 0 .01 0M9 12a2 2 0 1 0 .01 0'
};
const X=[67,164,290,387],Y=145;
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const circ=(x,y,r,fill,edge='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${sw}"/>`;
const path=(d,col,sw=1,fill='none')=>`<path d="${d}" stroke="${col}" stroke-width="${sw}" fill="${fill}"/>`;
const rect=(x,y,w,h,r,c,s='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${sw}"/>`;
const at=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
const gradient=(name,colors,x='0',y='1')=>`<linearGradient id="${name}" x2="${x}" y2="${y}">${seq(colors.length,i=>`<stop offset="${i/(colors.length-1)}" stop-color="${colors[i]}"/>`)}</linearGradient>`;
const defs=`<defs>
${gradient('metal',['#777a7e','#26272c','#16171a','#0b0b0d','#35363a'])}
${gradient('rim',['#0b0c0e','#525457','#24252a','#111215','#393839','#121314'],'1','.43')}
${gradient('facet',['#1b1c20','#101114','#08090a'],'0.3','1')}
${gradient('well',['#242528','#0a0b0c','#040506'])}
${gradient('steel',['#121316','#3f4145','#96969a','#242527','#09090c'],'1','1')}
${gradient('tube',['#030000','#311009','#100202','#210803','#130303','#310d06','#030000'],'1','0')}
<radialGradient id="pin" fx=".4" fy=".3"><stop stop-color="#fff09d"/><stop offset=".28" stop-color="#ff9a16"/><stop offset=".75" stop-color="#e53300"/><stop offset="1" stop-color="#561003"/></radialGradient>
<pattern id="mesh" width="10.4" height="6" patternUnits="userSpaceOnUse">${path('M0 3L1.73 0H5.2L6.93 3L5.2 6H1.73Z M6.93 3H10.4','#9b4f27',.38)}</pattern></defs>`;
const screw=(x,y)=>at(x,y,circ(0,0,4,'#030303','#2e3033')+circ(0,0,2.7,'url(#steel)')+path('M-1.6 1.6L1.6 -1.6','#090909',1.35));
const amber='#bb7b38',ink='#aaa9a5';
const text=(x,y,label,size,col=ink,space=1.55)=>`<text font-family="Arial, sans-serif" font-size="${size}" font-weight="bold" letter-spacing="${space}" text-anchor="middle" fill="${col}" x="${x}" y="${y}">${label}</text>`;
const recess=(x,y,w,h)=>rect(x,y,w,h,11,'#08090a','#07080a',5)+rect(x,y,w,h,11,'url(#well)','url(#metal)',2)+path(`M${x+11} ${y+3}h${w-22}`,'#393a3a',.7);
function gauge(x,y,icon) {
  return at(x,y,circ(0,0,49,'#030304','#09090a',3)+circ(0,0,47,'url(#rim)','#48494a',.7)+
    circ(0,0,43,'#08090a','#09090a',2)+circ(0,0,40,'#21180f','#382516',1)+
    seq(45,i=>`<g transform="rotate(${-132+i*6})">${rect(-1.35,-40,2.7,8,1,'#362311')}</g>`)+
    circ(0,0,31,'url(#metal)','#111',2)+circ(0,0,28.5,'url(#well)','#17181b')+
    path('M-24 31L-15 49H15L24 31L16 24H-16Z','#444348',1,'url(#facet)')+
    at(0,36,icon));
}
function panel() {
  const lines=seq(24,i=>path(`M${13+i*4} 0v116l28 29v143l-34 34v132M${161+i*5.8} 0v278l-15 15v69l14 14v79`,'#222429',1.1));
  const wing=path('M-10 0H142L156 102L122 140H-10Z','#060608',10,'url(#facet)')+
    path('M142 0L156 102L122 140H-10','#414248',4)+path('M139 0L153 101L121 137H-10','#101114',2);
  const flame=path('M0 -12Q10 -5 7 1L11 -3C14 7 7 11 2 11Q6 7 0 1Q1 6 -4 8L-2 11Q-14 9 -9 -4L-6 1Q-4 -1 0 -12Z','none',0,amber);
  const hill=path('M-10 7L-3 -7L1 0L4 -4L11 7ZM-6 -1L-3 1L-1 -1L1 1',amber,1.8);
  const heart=path('M0 8C-19 -4 -6 -13 0 -6C6 -13 19 -4 0 8Z','none',0,amber);
  const bolt=path('M1 -9H7L1 -1H6L-4 10L-1 2H-6Z','none',0,amber);
  const board=rect(0,0,454,454,0,'#101114')+lines+`<g transform="translate(454 0) scale(-1 1)">${lines+wing}</g>`+wing+
    at(119,44,flame)+at(324,45,hill)+
    text(88,101,'BODY B.',12)+text(366,101,'FLOORS',12)+
    circ(227,25,26,'#070708','#303237',2)+
    recess(175,52,104,32)+recess(166,92,122,37)+
    screw(158,45)+screw(296,45)+screw(160,77)+screw(294,77)+screw(144,130)+screw(310,130)+
    path('M83 290H153L177 314H277L301 290H370','#3a3b40',3)+
    gauge(114,350,heart)+gauge(340,350,bolt)+
    text(227,307,'STEPS',12,amber,2.7)+recess(164,314,126,32)+
    circ(227,398,46,'#070708','#313235',2)+
    seq(10,i=>circ(227,398,43-i*2.08,'none','#2e2d30',.85))+
    circ(227,398,24,'url(#rim)','#060606',2)+circ(227,398,21,'url(#well)','#4e433a')+
    screw(166,365)+screw(288,365)+
    [199,239].map(y=>circ(227,y,10,'#060605','#393231')+circ(227,y,7.2,'url(#pin)','#f98823',1.3)).join('')+
    seq(4,i=>at(X[i],Y,rect(-48,-3,96,154,34,'#030304','#292a2c',1.3)));
  return svg(454,454,defs+board,3).resize(454,454);
}
function unlit() {
  const stack=[0,4,2,7,5,8,1,3,6,9].map((n,i)=>{
    const s=1.25+i*.014;
    return `<g transform="translate(${46-22*s+(i%3-1)*2} ${74-s*41+(i%2?1:-1)}) scale(${s})">
      ${path(wires[n],'#130202',2.6)}${path(wires[n],['#78351f','#8d4024','#a74c25','#803820'][i%4],1.05)}</g>`;
  }).join('');
  return defs+rect(0,0,92,148,30,'#040305')+rect(1,1,90,146,29,'url(#tube)','#432018',1.4)+
    rect(5,4,82,140,27,'none','#842808',1)+rect(9,7,74,134,25,'#1a0402','#481b0c',2)+
    seq(2,i=>path(`M${12+i*68} 22V126`,'#a04421',1.4))+
    path('M27 12H65M23 135H69','#8b381b',1.3)+
    `<g opacity=".68" stroke-linecap="round" stroke-linejoin="round">${stack}</g>`+
    rect(8,7,76,133,28,'url(#mesh)')+
    path('M4 60V29Q7 7 31 4H49M88 99V119Q88 138 68 142','#944626',1.1)+
    path('M9 21Q14 9 29 8M83 20L85 28M7 35V63','#d88e64',1)+
    circ(46,146,15,'#100502','#42160c',2)+circ(46,146,11,'#341008','#9b3712',1)+circ(46,146,8,'#190907');
}
async function tube(n) {
  const d=wires[n];
  // Keep the cathode centered between the glass shoulders and the socket.
  const transform='translate(46 72.5) scale(1.41 1.39) translate(-22 -41)';
  const layer=async (c,w,a,b=0)=>{
    let s=svg(92,148,`<path d="${d}" transform="${transform}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="none" opacity="${a}"/>`,3);
    if(b) s=s.blur(b*3);
    return {input:await s.png().toBuffer(),blend:'screen'};
  };
  const layers=await Promise.all([layer('#f72902',14,.78,10),layer('#ff3300',8,.95,4),
    layer('#ff4e03',6.3,1,1.6),layer('#ff8a00',5.4,1),layer('#ffda50',2.95,1)]);
  const frame=await svg(92,148,unlit(),3).composite(layers).png().toBuffer();
  const screen=await svg(92,148,defs+('<g opacity=".38">'+rect(7,5,78,136,22,'url(#mesh)')+'</g>'),3).png().toBuffer();
  const masked=await sharp(frame).composite([{input:screen,blend:'multiply'}]).png().toBuffer();
  return sharp(masked).resize(92,148);
}
const days=['SUN','MON','TUE','WED','THU','FRI','SAT'];
const chars='0123456789-°FC%';
function weather(n) {
  const sun=seq(10,i=>`<g transform="rotate(${36*i})">${path('M0 -10V-14','#d49930',2.3)}</g>`)+circ(0,0,8,'#d29221');
  const cloud=path('M-13 8a6 6 0 0 1 -1 -12a10 10 0 0 1 19 -2a6 6 0 0 1 8 3a5.5 5.5 0 0 1 0 11Z','none',0,'#a7b7c4');
  const moon=path('M-3 -14A15 15 0 1 0 15 4A14 14 0 0 1 -3 -14','none',0,'#c3ac82');
  return svg(44,44,at(22,22,[
    text(0,6,'--',18),sun,at(5,-6,sun)+at(0,5,cloud),cloud,
    at(0,-4,cloud)+path('M-9 7l-4 8M1 7l-4 8M11 7l-4 8','#69bdff',3),
    at(0,-5,cloud)+seq(3,i=>at(i*11-11,11,path('M0 -4V4M-3 -2L3 2M-3 2L3 -2','#e6f6ff',1.7))),
    at(0,-5,cloud)+path('M-3 1H7L1 8H6L-7 20L-3 11H-8Z','none',0,amber),
    path('M-15 -7H5Q13 -7 10 -13M-17 0H14M-12 7H5Q12 7 8 13','#a7b7c4',2.7),
    moon,at(4,-5,moon)+at(0,6,cloud)
  ][n]),3).resize(44,44);
}
async function build(){
  await save('Panel',panel());
  for(const [i,d] of wires.entries()) {
    await save('Tube'+i,await tube(i));
    await save('Dim'+i,svg(32,54,`<path d="${d}" transform="translate(2.8 2.4) scale(.6)" stroke="#ae6130" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3"/>`,3).resize(32,54));
    await save('Sky'+i,weather(i));
  }
  for(const [i,c] of [...chars].entries()){
    const w=c==='°'?8:12;
    for(const kind of i<10?['White','Gold','Slim']:(i===10?['White','Slim']:['White'])){
      const color=kind!=='Gold'?'#bdbcb7':'#be803a';
      await save(kind+i,svg(w,18,`<path d="${small[c]}" stroke="${color}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${c==='%'?1.55:1.95}"/>`,5).resize(kind==='Slim'?12:(w===8?9:14),21,{fit:'fill'}));
    }
  }
  for(const [i,day] of days.entries()) {
    await save('Day'+i,svg(55,24,text(28,20,day,21,'#c4853f',1.15),3).resize(55,24));
  }
  for(const unit of ['M','FT']) await save(unit,svg(21,16,text(10.5,13,unit,11,amber,.3),3).resize(21,16));
  const icon=await sharp(png('Panel')).composite([1,1,0,5].map((n,i)=>({input:png('Tube'+n),left:X[i]-46,top:Y}))).png().toBuffer();
  await save('LauncherIcon',sharp(icon).extract({left:122,top:112,width:210,height:210}).resize(65));
  fs.writeFileSync(dir+'drawables.xml','<drawables>\n'+entries.join('\n')+'\n</drawables>\n');
}
if (require.main===module) build().catch(err=>{console.error(err.message);process.exitCode=1});
module.exports={X,Y,png,svg,chars,days,path,seq};
