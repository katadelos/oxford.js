import {Color} from 'three'
import {roundel} from '../architecture/gothic/tracery.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {diamondQuarries} from '../architecture/craft/leaded.js'
import {material} from '../architecture/materials.js'
import {retain} from '../core/placement.js'
import {sides} from '../architecture/range.js'

const iron=material('iron','#373737'),lead=material('lead','#4b4942')

// Commons Harris-47, transverse bars behind the outside arris with
// paired ties. Estimate the flat, the fold of the 4 mm tie and socket
// depth. The clear quarries stop behind each piece of painted glass.
function support(g,{x,r,spring}){
  const n=Math.round((spring-.16)/.465)
  for(let i=1;i<=n;i++){
    const y=.16+(spring-.16)*i/n
    g.box(x,y,-.106,2*r-.012,.021,.026,iron)
    for(const k of sides){
      const u=x+k*r*.418
      g.box(u,y,-.091,.008,.028,.004,lead)
      for(const s of sides)g.box(u,y+s*.013,-.113,.008,.004,.044,lead)
    }
  }
}

export function paintGlass(g,holes,subject){
  const bars=retain(g,'saddle-bars'),art=painter(g)
  let j=0
  for(const {mouth,maxBevel,light} of holes){
    const throat=insetContour(mouth,Math.min(.022,maxBevel))
    diamondQuarries(g,insetContour(throat,Math.min(.012,maxBevel*.62)),
      {z:-.148,pitch:light?.226:.164,gauge:.009,range:185})
    if(!light)continue
    support(bars,light)
    const {x,r}=light
    if(subject.east!==undefined)great(art,x,r-.042,j++,subject.east)
    else if(subject.id)musicians(art,x,r-.042,subject.id)
    else gardenOrCourt(art,x,r-.042,subject,Math.sign(x))
  }
  if(subject.east!==undefined)roseGlass(art,subject.east)
  else if(subject.id)art.disc(0,2.897,.066,gold,2)
  else{
    const split=subject.north?subject.i%2===0:subject.i%2===1
    art.disc(0,split?4.802:4.723,split?.047:.081,red,2)
    for(const k of sides){
      if(split)art.disc(k*.281,4.252,.061,blue,2)
      else{
        art.disc(k*.195,4.506,.038,red,2)
        art.disc(k*.358,4.082,.042,blue,2)
      }
    }
  }
}

function roseGlass({cell,disc,figure,head},east){
  // Court cherubs turn with their stones. The arms of the cross over
  // the entrance are paler foliage. Diliff 2 resolves the small red
  // angels either side and a figure standing on each fork below them.
  const n=east?4:6
  for(let i=0;i<n;i++){
    const a=i*2*Math.PI/n
    const ray=(u,v)=>[u*Math.cos(a)+v*Math.sin(a),6.94-u*Math.sin(a)+v*Math.cos(a)]
    if(east){
      for(const k of sides)cell(green,1,[ray(0,.45),ray(k*.205,.525),
        ray(k*.265,.618),ray(k*.15,.614),ray(0,.555)])
      disc(...ray(0,.807),.082,silver,1,4)
      disc(...ray(0,.6),.075,gold,2,5)
    }else{
      cell(red,1,[ray(-.12,.482),ray(-.175,.611),ray(-.107,.638),
        ray(0,.581),ray(.107,.638),ray(.175,.611),ray(.12,.482)])
      head(...ray(0,.657),.081,1,2)
      disc(...ray(0,.783),.045,blue,1)
    }
  }
  disc(0,6.94,.236,silver,1)
  for(const k of [-1,0,1])figure(k*.107,6.819,.114,.246,[red,blue,green][k+1],1)
  for(const k of sides){
    if(east){
      disc(k*1.49,6.33,.249,red,1,4)
      head(k*1.49,6.365,.083,k,2)
      for(const j of [1,2]){
        const x=j*k*.96
        figure(x,5.181,.271,.484,silver,k,red)
        disc(x,5.747,.046,red,1)
      }
    }else{
      const x=k*1.476
      for(const j of sides){
        disc(x+j*.234,5.364,.076,red,1)
        disc(x,5.364+j*.239,.078,blue,1)
        disc(x+j*.227,5.931,.045,red,1)
      }
      disc(k*.359,5.444,.06,blue,1)
    }
  }
}

// HMC Design & History, Creation (1896) and the two musicians (1900).
// Read register boundaries, ground, nimbus, mantle and gesture from
// Diliff Interiors 1 & 2 and April 2022 Stained Glass 1–6. These are
// simplified cuts for the unlit reverse. No conjectural lettering.
const silver='#acada1',blue='#314c73',red='#813745',green='#466451',gold='#b79b69'
const flesh='#b68d7e',shade='#493a3a',white='#d4cdb8',water='#527783'

function painter(g){
  // The clear quarry still reflects the sky beside each opaque stroke.
  const enamel=stoneTrace(mouldings(g,420)),came=mouldings(g,185)
  // The lead follows the individual pieces rather than a second
  // diamond net across the face and robes. A little of the darker
  // setting cement shows on each side of the flooded solder line.
  function cell(colour,layer,path,gauge=.009){
    const z=-.146+.002*layer
    enamel.plane(new Color(colour).multiplyScalar(.615),z,path)
    if(!gauge)return
    for(let j=0;j<path.length;j++){
      const [a,b]=path[j],[c,d]=path.at(j-1)
      const m=gauge*.5/Math.hypot(a-c,b-d),u=m*(b-d),v=m*(c-a)
      came(lead,[a+u,b+v,z+.001],[a-u,b-v,z+.001],[c-u,d-v,z+.001],[c+u,d+v,z+.001])
    }
  }
  const disc=(x,y,r,c,l,n=0)=>cell(c,l,roundel(x,y,r,n))
  const strip=(x,b,w,h,c,l)=>cell(c,l,[[x-w/2,b],[x+w/2,b],[x+w/2,b+h],[x-w/2,b+h]])
  function head(x,y,r,sign,l){
    disc(x,y,r,gold,l)
    disc(x,y,r*.803,shade,l+1)
    const p=([u,v])=>[x+u*r*sign,y+v*r]
    cell(flesh,l+2,[[-.57,.25],[-.295,.531],[.03,.31],[.28,.233],[.48,.18],
      [.37,-.32],[.16,-.73],[-.31,-.549],[-.44,-.3],[-.643,-.216]].map(p),.006)
    if(r>.058){
      cell(shade,l+3,[[-.486,.076],[-.334,.153],[-.103,.079],[-.32,.028]].map(p),0)
      cell(shade,l+3,[[-.403,-.372],[-.15,-.367],[-.33,-.436]].map(p),0)
      cell(gold,l+3,[[.103,.536],[.517,.471],[.69,.097],[.487,.305]].map(p),0)
    }
  }
  function figure(x,y,w,h,colour,hand,wing,day){
    const piece=(c,l,...path)=>cell(c,l,path.map(([u,v])=>[x+u*w*hand,y+v*h]))
    if(wing)for(const k of sides){
      piece(wing,1,[k*.11,.55],[k*.48,.797],[k*.477,.994],[k*.25,.924],[k*.07,.774])
      for(let j=0;j<3;j++){
        const v=.622+.079*j
        piece(day?red:water,2,[k*.18,v],[k*.46,v+.122],[k*.38,v],[k*.19,v-.054])
      }
    }
    if(day)for(let j=1;j<day;j++)
      head(x+(j%2?1:-1)*w*(.22+.083*Math.floor((j-1)/2)),y+h*(.908+.03*Math.floor((j-1)/2)),w*.102,hand,2)
    piece(colour,3,[-.38,.02],[-.274,.182],[-.282,.317],[-.22,.43],[-.286,.493],
      [-.399,.646],[-.318,.765],[-.251,.803],[-.066,.838],[.131,.829],[.227,.812],
      [.345,.76],[.391,.695],[.307,.487],[.336,.302],[.304,.206],[.363,.094],
      [.444,.025],[.233,.009],[.06,.051],[-.114,0])
    piece(white,4,[-.147,.536],[-.088,.355],[-.117,.151],[-.191,.022],[-.214,.133],[-.142,.291])
    piece(colour,5,[-.407,.651],[-.311,.767],[-.218,.703],[-.176,.636],[-.206,.611],
      [-.052,.564],[-.027,.518],[-.217,.543],[-.36,.578])
    piece(colour,4,[.055,.51],[.119,.23],[.291,.018],[.139,.028],[-.026,.255])
    piece(day?red:gold,5,[-.271,.785],[.222,.607],[.317,.701],[.221,.539],[-.141,.697])
    piece(wing?silver:colour,6,[.295,.758],[.374,.611],[.164,.51],[-.056,.597],[.176,.603])
    piece(flesh,7,[-.043,.604],[.092,.59],[.045,.54],[-.083,.56])
    head(x-.026*w*hand,y+h*.889,w*.166,hand,5)
  }
  function scroll(x,y,r){
    const p=(u,v)=>[x+u*r,y+v]
    for(const k of sides)cell(gold,1,[p(.82*k,.052),p(.951*k,.027),p(.951*k,-.123),
      p(.733*k,-.096),p(.705*k,-.043)])
    cell(white,2,[p(-.83,-.082),p(-.83,.082),p(0,.113),p(.83,.082),p(.83,-.082),p(0,-.049)])
  }
  function globe(x,y,r,day){
    disc(x,y,r,day<=2?blue:water,8)
    const p=(u,v)=>[x+u*r,y+v*r]
    cell(day===1?silver:green,9,[p(-.88,.14),p(-.427,.821),p(.185,.909),p(-.02,.241),
      p(.36,-.029),p(.146,-.594),p(-.199,-.845),p(-.28,-.17)])
    if(day>=4)disc(x+.49*r,y+.479*r,.23*r,gold,10)
    for(const k of sides)cell(flesh,10,[p(k*.71,-.159),p(k*1.01,-.072),p(k*.953,-.639),p(k*.557,-.497)])
  }
  return {cell,disc,strip,head,figure,scroll,globe}
}

function gardenOrCourt(art,x,r,{north,i},k){
  const {strip,disc,globe,figure,scroll}=art
  strip(x,.195,2*r,.108,north?green:red,0)
  for(let j=-2;j<=2;j++)disc(x+.113*j,.249,.041,j%2?gold:north?red:blue,1,4)
  for(const y of [.421,1.028,2.989])for(let i=-2;i<=2;i++){
    const u=x+i*r*.386,d=i%2?.051:-.051
    art.cell(green,1,[[u-.053,y],[u-.024,y+d],[u+.022,y+d*1.22],[u+.049,y+d*.19],[u+.043,y],[u,y-d*.12]])
  }
  scroll(x,.727,r)
  scroll(x,3.132,r)
  const day=north?(4-i)*2+(k>0?1:2):0
  // Read from left to right within the chapel. In the court the
  // gathering behind the foremost angel grows towards the stair.
  const colour=north?silver:[[green,red],[blue,green],[silver,red],[blue,gold],[green,red]][i][k>0?1:0]
  strip(x,1.115,2*r,.164,north?water:green,0)
  figure(x,1.17,r*1.918,1.688,colour,k,north?red:null,day)
  if(north)globe(x,2.229,r*.514,day)
}

function musicians(art,x,r,id){
  const {strip,disc,figure,cell}=art
  strip(x,.176,2*r,.111,green,0)
  figure(x,.366,r*1.89,1.81,id==='miriam'?silver:water,-1)
  if(id==='miriam'){
    for(const k of sides){
      disc(x+k*.095,1.638+k*.062,.091,gold,8)
      disc(x+k*.095,1.638+k*.062,.039,silver,9)
    }
  }else{
    cell(gold,8,[[x-.166,1.546],[x+.145,1.666],[x+.054,.909],[x-.126,1.374]])
    cell(shade,9,[[x-.111,1.522],[x+.096,1.584],[x+.034,1.063]])
    for(let j=0;j<4;j++)strip(x-.007*j,1.209+j*.023,.006,.327-j*.03,silver,10)
  }
}

function great(art,x,r,j,east){
  const {strip,disc,scroll,figure}=art
  const robes=east?[silver,green,silver,blue,silver]:[red,blue,red,blue,red]
  const hand=j<2?1:-1
  if(east){
    // The street lights have a separate roundel BELOW the small
    // narrative register. Only the outer two upper figures have wings.
    disc(x,.587,.213,green,1)
    disc(x,.587,.167,silver,2)
    disc(x,.587,.106,gold,3,6)
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4
      disc(x+.167*Math.cos(a),.587+.167*Math.sin(a),.024,n%2?red:blue,4)
    }
    for(const k of sides)figure(x+k*.161,.964,.343,.788,k>0?green:red,-k)
    strip(x,2.34,r*2,1.88,j%2?red:blue,0)
    figure(x,2.36,.721,1.839,robes[j],hand,j===0||j===4?blue:null)
  }else{
    strip(x,.271,r*2,.245,green,0)
    figure(x,.457,.713,1.553,[red,green,blue,green,red][j],hand,j===2?null:j%2?red:green)
    strip(x,2.491,r*2,.146,green,0)
    figure(x,2.576,.689,1.297,robes[j],-hand)
    scroll(x,4.046,r)
  }
  scroll(x,2.174,r)
}
