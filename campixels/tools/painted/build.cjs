// From the project root, run node tools/painted/build.cjs with sharp installed.
const sharp = require('sharp');
const path = require('node:path');
const out = 'painted/resources/';
const master = name => sharp(path.join(__dirname, name+'.png'));
const svg = (width,height,body) => sharp(Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${body}</svg>`));

async function clock() {
  // Bounds of the opaque cloud clusters, excluding stray haze in the atlas.
  const bounds = [[66,75,351,411],[446,79,676,411],[756,75,1019,410],
    [1096,75,1363,414],[1424,78,1715,410],[69,496,335,823],[410,486,682,826],
    [753,494,1028,815],[1085,481,1367,822],[1436,484,1704,819]];
  for (const [i,[x,y,r,b]] of bounds.entries()) {
    const pad = i === 1 ? 5 : 0;
    const {data,info} = await master('numbers')
      .extract({left:x-3,top:y-3,width:r-x+7,height:b-y+7})
      .resize(66-2*pad,88,{fit:'fill'}).extend({top:0,bottom:0,left:pad,right:pad,
        background:'#00000000'}).raw().toBuffer({resolveWithObject:true});
    for(let k=3;k<data.length;k+=4) if (data[k]<180) data[k]=0;
    await sharp(data,{raw:info}).png().toFile(out+'Digit'+i+'.png');
  }
  const puff = y => `<g transform="translate(0 ${y})">
    <path fill="url(#light)" d="M4 16Q-3 11 3 6Q4 2 8 3Q12 -2 16 3Q21 4 20 9Q24 15 16 17Q12 23 7 17Z"/>
    <path fill="#fff4e4" d="M3 9Q4 3 8 4Q11 0 15 3L14 6Q9 4 8 9Q6 7 3 9"/>
    <path fill="#afc8ee" d="M5 15Q8 10 12 14Q14 10 18 12L16 15L11 17Z"/></g>`;
  await svg(22,88,`<linearGradient id="light" x2="0" y2="1"><stop stop-color="#fff4de"/>
    <stop offset=".45" stop-color="#ece5e0"/><stop offset="1" stop-color="#6995cf"/></linearGradient>
    ${puff(18)}${puff(49)}`).png().toFile(out+'Digit10.png');
}

function fire(i) {
  const [tip,h,l,r,k] = [[28,25,42,38,0],[21,21,38,44,2],[24,28,45,35,-1],[30,22,39,41,1]][i];
  let sparks='';
  for(let j=0;j<7;j++) {
    let y=44-(j*7+i*11)%43;
    let x=25+Math.round(Math.sin(j*4+i)*((50-y)*0.31));
    sparks+=`<path d="M${x} ${y}l1 -2 1 3 -2 1Z" fill="${j%2?'#ffb33e':'#ff7524'}"/>`;
  }
  return svg(50,76,`
    <radialGradient id="g"><stop stop-color="#ff9d16" stop-opacity=".96"/>
      <stop offset="1" stop-color="#ff6600" stop-opacity="0"/></radialGradient>
    <ellipse fill="url(#g)" cx="25" cy="56" rx="25" ry="22"/>
    <path fill="#f45515" d="M14 74 Q5 69 9 59 Q10 54 8 ${l} Q11 54 16 54
      C13 44 28 42 ${tip} ${h} Q${tip+10} 37 30 49 Q34 47 38 ${r}
      C43 48 33 52 40 61 L43 55 Q46 73 32 74Z"/>
    <path fill="#ff9621" d="M21 75 Q8 71 12 53 L18 60 Q17 48 ${tip} ${h+9}
      Q32 45 26 56 Q35 52 36 46 Q35 55 39 63 Q41 72 30 74Z"/>
    <path fill="#ffe34a" d="M18 74 Q14 70 15 63 L21 66 Q19 56 ${25+k} ${46+k}
      Q24 58 29 60 L34 54 Q33 60 36 65 Q36 73 29 74Z"/>
    <path fill="#fffad9" d="M19 74 Q24 69 ${24+k} 58 Q28 65 28 69 L32 64 Q33 72 28 74Z"/>${sparks}`);
}

async function build() {
  for(const [name,left] of [['Day',31],['Night',919]]) {
    await master('scenes').extract({left,top:15,width:824,height:837})
      .resize(454,454,{fit:'fill'}).png().toFile(out+name+'.png');
  }
  await clock();
  for(let i=0;i<4;i++) await fire(i).png().toFile(out+'Fire'+i+'.png');
}
build().then(icons).catch(error=>{console.error(error.message);process.exitCode=1});

async function icons() {
  const ink = '#acf791';
  await svg(24,26,`<path fill="${ink}" d="M9 25C2 23 0 16 4 9L6 14C10 10 12 6 11 0Q19 5 17 13Q20 11 20 8C26 17 21 24 15 25Q20 19 12 12C13 17 6 18 9 25Z"/>`).png().toFile(out+'Calories.png');
  await svg(17,24,`<path stroke="${ink}" stroke-width="2.2" fill="none"
    d="M5 13V5a3.5 3.5 0 0 1 7 0V13a6 6 0 1 1 -7 0Z"/>
    <path stroke="${ink}" stroke-width="2" d="M8.5 8V17"/><circle cx="8.5" cy="17.5" r="3" fill="${ink}"/>`).png().toFile(out+'Thermometer.png');
  await svg(31,17,`<rect x="1.3" y="1.3" width="25.5" height="14.4" rx="3" stroke="${ink}" stroke-width="2.6" fill="none"/>
    <path fill="${ink}" d="M27 5H31V12H27Z M5 5H18V12H5Z"/>`).png().toFile(out+'Battery.png');
  const crop = await sharp(out+'Night.png').composite([{input:out+'Fire0.png',left:269,top:262}]).png().toBuffer();
  const mask = await svg(65,65,'<circle cx="32.5" cy="32.5" r="32" fill="white"/>').png().toBuffer();
  await sharp(crop).extract({left:64,top:135,width:280,height:280}).resize(65)
    .composite([{input:mask,blend:'dest-in'}]).png().toFile(out+'LauncherIcon.png');
}
