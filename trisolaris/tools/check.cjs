const sharp = require('sharp');
const assert = require('node:assert/strict');
const {preview,phase,position,radii,sets} = require('./art.cjs');

async function check(){
  let closest=Infinity, switches=0;
  for(let t=0;t<86400;t++){
    const [chaos,remaining]=phase(t);
    assert(remaining>=1 && remaining<=10800);
    const [next,nextTime]=phase(t+1);
    assert.equal(next!==chaos,remaining===1);
    assert.equal(nextTime,remaining===1 ? 10800 : remaining-1);
    switches+=next!==chaos;
    const points=radii.map((r,i)=>position(i,t));
    for(const [i,[x,y]] of points.entries()){
      const r=radii[i];
      assert(y-r>145 && y+r<318 && Math.hypot(x-227,y-227)+r<181);
      if(i===3)continue; // The planet passes behind the suns.
      for(let j=0;j<i;j++){
        const [u,v]=points[j];
        const gap=Math.hypot(u-x,v-y)-r-radii[j];
        assert(gap>0);
        closest=Math.min(gap,closest);
      }
    }
  }
  assert.equal(switches,8);
  for(const [name,[w,h]] of Object.entries(sets)){
    const {data,info}=await sharp('resources/drawables/'+name+'.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,w*11);
    assert.equal(info.height,h);
    for(let y=0;y<h;y++)for(let x=0;x<info.width;x++){
      if(x%w===0||x%w===w-1||y===0||y===h-1){
        assert(data[(y*info.width+x)*4+3]<100,`${name} edges at ${x},${y}`);
      }
    }
  }
  console.log(`86,400 seconds checked, ${switches} era changes, ${closest.toFixed(1)} px minimum disk clearance`);
}

async function movie(){
  // One sample per five-minute interval. Advance the sample second to show
  // the planet, which would otherwise always appear at the same phase.
  const frames=[];
  for(let i=0;i<144;i++){
    const t=(10*3600+12*60+i*300+(38+5*i)%60)%43200;
    frames.push(await sharp(await preview(t)).flatten({background:'#000'}).raw().toBuffer());
  }
  await sharp(Buffer.concat(frames),{raw:{width:454,height:454*frames.length,pageHeight:454,channels:3}})
    .gif({delay:100,loop:0,effort:5,dither:.22}).toFile('orbit.gif');
  assert.equal((await sharp('orbit.gif').metadata()).pages,frames.length);
}

check().then(()=>process.argv.includes('--gif') && movie()).catch(e=>{console.error(e.message);process.exitCode=1;});
