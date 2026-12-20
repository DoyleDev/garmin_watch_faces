const sharp=require('sharp');
const assert=require('node:assert/strict');
const {png,sceneNames,angles,positions,symbols,svg,cream}=require('./build.cjs');
const layer=(name,left,top)=>({input:png(name),left,top});
function indexAt(minute){
  const t=Math.abs(minute-720);
  const d=t<=360?t*104/360:104+(t-360)*59/360;
  return 163+Math.sign(minute-720)*Math.round(d);
}
function clock(h,m,dim=false){
  const hour=(h+11)%12+1, a=dim?33:56, c=dim?14:24;
  const y=dim?(m%2===0?169:235):40;
  let x=Math.floor((454-((hour<10?3:4)*a+c))/2);
  const prefix=dim?'Dim':'Time';
  const result=[];
  for(const ch of hour+':'+String(m).padStart(2,'0')){
    result.push(layer(prefix+(ch===':'?'10':ch),x,y));
    x+=ch===':'?c:a;
  }
  return result;
}
async function metrics(values) {
  const parts=[];
  let x=Math.floor((454-119-12*values.join('').length)/2);
  for(const [i,label] of values.entries()){
    parts.push(layer(['Temp','Cal','Battery'][i],x,[376,377,381][i]));
    if(i===2){
      for(let b=0;b<3;b++)if(parseInt(label)>33*b){
        parts.push({input:await svg(5,8,`<rect width="5" height="8" fill="${cream}"/>`).png().toBuffer(),left:x+5+b*6,top:385});
      }
    }
    x+=[14,21,29][i]+5;
    for(const ch of label){parts.push(layer('Text'+symbols.indexOf(ch),x,380));x+=12;}
    x+=20;
  }
  return parts;
}
async function face(h,m,phase,values) {
  const index=indexAt(h*60+m),p=positions[index];
  const sprite=layer((phase===3?'Lamp':'Bike')+angles.indexOf(p.angle),64+index-45,p.y-75);
  // Clip the headlamp where it travels beyond the screen.
  if(sprite.left+136>454) sprite.input=await sharp(sprite.input).extract({left:0,top:0,width:454-sprite.left,height:108}).png().toBuffer();
  const mask=await svg(454,454,'<circle cx="227" cy="227" r="227" fill="white"/>').png().toBuffer();
  const parts=[sprite,...clock(h,m),...await metrics(values),{input:mask,blend:'dest-in'}];
  return sharp(png(sceneNames[phase])).composite(parts).png().toBuffer();
}
async function check(){
  const counts={};
  for(const name of Array(11).keys()){
    const f=png('Dim'+name);
    const data=await sharp(f).ensureAlpha().raw().toBuffer();
    counts[f]=data.filter((v,i)=>i%4===3&&v>0).length;
  }
  const bounds={};
  for(const name of Array(11).keys()){
    const file=png('Time'+name);
    const {width,height}=await sharp(file).metadata();
    bounds[file]=[width,height];
  }
  let max=0,prev=-1;
  for(let minute=0;minute<1440;minute++){
    const index=indexAt(minute);
    assert(index>=prev&&index<positions.length);
    const p=positions[index];
    assert(angles.includes(p.angle));
    assert(Math.hypot(64+index-227,p.y-227)+38<227);
    prev=index;
    const active=clock(Math.floor(minute/60),minute%60);
    let x=active[0].left;
    for(const {input,left,top} of active){
      const [width,height]=bounds[input];
      assert.equal(left,x);
      x+=width;
      assert(Math.hypot(Math.max(227-left,x-227),227-top)<227);
      assert(top+height<150);
    }
    assert.equal(x+active[0].left,454);
    const layers=clock(Math.floor(minute/60),minute%60,true);
    max=Math.max(max,layers.reduce((s,l)=>s+counts[l.input],0));
  }
  assert.equal(indexAt(720),163);
  assert.equal(positions[163].angle,0);
  assert(max<.1*Math.PI*227**2);
  console.log('1440 times checked, max ambient coverage '+(100*max/(Math.PI*227**2)).toFixed(2)+'%');
}
async function main(){
  await check();
  const samples=[[6,15,0,['47°','421','96%']],[12,0,1,['72°','1186','88%']],
    [17,45,2,['65°','2014','79%']],[21,30,3,['54°','2458','73%']]];
  const panels=await Promise.all(samples.map(async(s,i)=>({input:await face(...s),left:10+i%2*466,top:10+Math.floor(i/2)*466})));
  await sharp({create:{width:940,height:940,channels:3,background:'#080e17'}}).composite(panels).png().toFile('preview.png');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={face};
