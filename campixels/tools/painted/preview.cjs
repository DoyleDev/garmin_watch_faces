// Reproduce the watch's integer layout using the actual sprites and bitmap font.
const sharp = require('sharp');
const assert = require('node:assert/strict');
const art = 'painted/resources/';
const classic = 'resources-fenix847mm/';
const grid = n => Math.floor(n*454/130);
const row = [
  ['Thermometer',23,105,7,'72°F'], ['Battery',82,105,11,'83%'], ['Calories',null,114,9,'1846']
];
let clearance = 227;
function check(x,y,w,h) {
  const margin = 227 - Math.hypot(Math.max(227-x,x+w-227),Math.max(227-y,y+h-227));
  assert(margin>0,JSON.stringify({x,y,w,h,margin}));
  clearance = Math.min(margin,clearance);
}
async function metrics(values) {
  const layers=[];
  for(const [name,x,y,advance,value] of values) {
    const input = art+name+'.png';
    const {width,height}=await sharp(input).metadata();
    const left=x===null ? Math.floor((454-grid(advance)-15*value.length)/2) : grid(x);
    const top=grid(y)+9-Math.floor(height/2);
    check(left,top,width,height);
    check(left+grid(advance),grid(y),15*value.length,18);
    layers.push({input,left,top});
    for(const [i,ch] of [...value].entries()) {
      const glyph = await sharp(classic+'fonts/metrics.png')
        .extract({left:'0123456789-%°CFK'.indexOf(ch)*15,top:0,width:12,height:18})
        .linear([0,0,0,1],[172,247,145,0]).png().toBuffer();
      layers.push({input:glyph,left:left+grid(advance)+i*15,top:grid(y)});
    }
  }
  return layers;
}
async function face(day,i,labels) {
  const layers=[{input:art+'Fire'+i+'.png',left:day?268:269,top:262}];
  const time=day?'10:08':'21:45';
  let x=72;
  for (const c of time) {
    layers.push({input:art+'Digit'+(c===':'?10:c)+'.png',left:x,top:74});
    x+=(c===':'?22:66)+grid(2);
  }
  layers.push(...labels);
  layers.push({input:Buffer.from('<svg width="454" height="454"><circle cx="227" cy="227" r="227" fill="white"/></svg>'),blend:'dest-in'});
  return sharp(art+(day?'Day':'Night')+'.png').composite(layers).png().toBuffer();
}

async function main() {
  for(let n=0;n<=10;n++) {
    const {width,height}=await sharp(art+'Digit'+n+'.png').metadata();
    assert.equal(width,n===10?22:66);
    assert.equal(height,88);
  }
  // Four uniform digits plus the colon and four gaps bound every 12/24-hour time.
  check(72,74,4*66+22+4*grid(2),88);
  const labels=await metrics(row);
  await metrics([['Calories',null,114,9,'99999']]);
  await metrics([['Thermometer',23,105,7,'-40°F'],['Battery',82,105,11,'100%']]);
  console.log('Minimum clearance from bezel (px)',clearance.toFixed(1));
  const frames=[];
  for(let i=0;i<4;i++) {
    const frame=sharp({create:{width:974,height:500,channels:4,background:'#101c2a'}})
      .composite([{input:await face(true,i,labels),left:22,top:23},
                  {input:await face(false,i,labels),left:498,top:23}]);
    if(!i) await frame.clone().png().toFile('painted/preview.png');
    frames.push(await frame.raw().toBuffer());
  }
  assert.equal(new Set(frames.map(f=>f.toString('base64'))).size,4);
  await sharp(Buffer.concat(frames),{raw:{width:974,height:2000,pageHeight:500,channels:4}})
    .gif({delay:[1000,1000,1000,1000],loop:0,dither:0.4}).toFile('painted/preview.gif');
  const {pages}=await sharp('painted/preview.gif').metadata();
  assert.equal(pages,4);
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
