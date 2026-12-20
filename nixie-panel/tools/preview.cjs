const sharp=require('sharp');
const {X,Y,png,svg,chars,days,path,seq}=require('./build.cjs');
const assert=require('node:assert/strict');
const layer=(name,left,top)=>({input:png(name),left,top});
function reading(str,cx,top,kind='White'){
  if(top===60 && str.length>=5) kind='Slim';
  const step=kind==='Slim'?12:14;
  let x=cx-Math.floor((step*str.length-(str.includes('°')?5:0))/2);
  return [...str].map(c=>{
    const l=layer(kind+chars.indexOf(c),x,top);
    x+=c==='°'?9:step;
    return l;
  });
}
function segment(x,y,r1,r2,angle,color,width){
  const a=angle*Math.PI/180;
  const p=r=>[x+r*Math.sin(a),y-r*Math.cos(a)].join(' ');
  return path(`M${p(r1)}L${p(r2)}`,color,width);
}
function meter(x,n){return seq(Math.round(n*45/100),i=>segment(x,350,33,40,i*6-132,'#a46526',2.7));}
async function face(time,sec,night=false) {
  const layers=[...[...time].map((n,i)=>layer('Tube'+n,X[i]-46,Y)),
    layer('Sky'+(night?8:2),205,3),layer(night?'FT':'M',335,39),
    ...reading(night?'61°F':'7°C',227,58),
    ...reading(night?'2458':'1102',112,60),...reading(night?'15403':'347',342,60),
    ...reading('75',88,108),...reading(night?'14':'8',366,108),
    layer('Day4',181,98),...reading('19',257,100,'Gold'),
    ...reading(night?'12406':'3177',227,320),
    ...reading(night?'102':'57',114,340),...reading('71',340,340),
    ...reading(('0'+sec).slice(-2),227,388,'Gold')];
  const lines=meter(114,night?51:28.5)+meter(340,71)+seq(3,k=>seq(9,j=>segment(227,398,26,42,sec*6+k*120+j*4-16,['#49250f','#653211','#914a18','#ad6822','#be843b','#ad6822','#914a18','#653211','#49250f'][j],2.65)));
  const mask=await svg(454,454,'<circle cx="227" cy="227" r="227" fill="white"/>',2).resize(454,454).png().toBuffer();
  layers.push({input:await svg(454,454,lines,3).resize(454,454).png().toBuffer()},{input:mask,blend:'dest-in'});
  return sharp(png('Panel')).composite(layers).png().toBuffer();
}
async function main(){
  const first=await face('1105',0);
  await sharp(first).toFile('preview.png');
  const other=await face('2038',13,true);
  await sharp({create:{width:960,height:490,channels:3,background:'#040507'}})
    .composite([{input:first,left:17,top:18},{input:other,left:489,top:18}]).png().toFile('pair.png');
}
Promise.all([checkAltitude(),main(),animation()]).catch(e=>{console.error(e.message);process.exitCode=1});
// Check the actual nontransparent pixels against both edges of the altitude panel.
async function checkAltitude(){
  for(const l of [layer('FT',335,39),layer('M',335,39),...['15403','88888','-1280','9999','--'].flatMap(s=>reading(s,342,60))]){
    const {data,info}=await sharp(l.input).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    for(let i=3;i<data.length;i+=4) if(data[i]>64){
      const x=l.left+(i>>2)%info.width, y=l.top+Math.floor((i>>2)/info.width);
      assert(Math.hypot(x-227,y-227)<224 && x>312-14*y/102+5, 'Altitude clearance '+x+' '+y);
    }
  }
  console.log('Altitude clearance passed');
}
async function animation(){
  const frames=[];
  for(let i=0;i<12;i++){
    const img=await face(i<6?'1105':'1106',(54+i)%60);
    frames.push(await sharp(img).flatten({background:'#040507'}).raw().toBuffer());
  }
  await sharp(Buffer.concat(frames),{raw:{width:454,height:12*454,pageHeight:454,channels:3}})
    .gif({delay:Array(12).fill(1000),loop:0,dither:.25}).toFile('motion.gif');
  assert.equal((await sharp('motion.gif').metadata()).pages,12);
}
