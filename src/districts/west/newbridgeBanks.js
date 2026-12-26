import {Color} from 'three'
import {run,face,sides,pi,groundLevel} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {sweep} from '../../architecture/geometry/surfaces.js'
import {path,parcel,gravel,oval} from '../../landscape/cover.js'
import {current} from '../../landscape/v2/season.js'
import {approaches,lanes} from '../../survey/newbridge.js'
import {mitres} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'
import {heightAt} from '../../landscape/terrain.js'

// 1900. OS SP4001, pecked towpath, double boundaries of the western
// ditches, the broad wedge at the mill, embankment hachures south of
// the flood arches. POX0071342: low trimmed hedges on the Northmoor lane.
// Verge condition, bank section and wear between the pecks are inferred.
const earth={colour:'#988261',height:0,priority:23}
const metal={colour:'#b7a583',height:0,priority:16}
const edge={colour:'#aa9873',height:.019,priority:11}
const turf={colour:'#89904d',height:.13*current.growth,priority:2}
const cut={colour:'#676b3e',height:.061*current.growth,priority:4}
const dry={colour:'#a29858',height:.18*current.growth,priority:2}
const silt={colour:'#706844',height:.02,priority:5}
const bank=new Color('#777c46'),ditch=new Color('#67663b')
const stone=material('rubble','#b7a685'),post=material('ashlar','#c4b493')
const oak='#645039',wood='#89704b',iron='#403c31'
const line=approaches[0].concat(approaches[1].slice(1)),normal=mitres(line)
function offset(i,k,p=0,margin=false){
  const [a,b,w,l,r]=line[i],u=k*(w/2+p+(margin?k<0?l:r:0))
  return [a+normal[i][0]*u,b+normal[i][1]*u]
}
function edges(){
  for(let i=1;i<line.length;i++){
    const b=line[i][1]
    if(b>4704&&b<=4728.38||b>5080&&b<=5122||b>5145&&b<=5182)continue
    const strip=(k,p,q,r,s)=>[offset(i-1,k,p,r),offset(i,k,p,r),offset(i,k,q,s),offset(i-1,k,q,s)]
    for(const k of sides){
      if(line[i][k<0?3:4])parcel(strip(k,.17,0,false,true),b>5730?dry:turf)
      parcel(strip(k,-.23,.38),edge)
    }
    parcel([offset(i-1,-1),offset(i,-1),offset(i,1),offset(i-1,1)],metal)
  }
  for(const [j,rows] of lanes.entries()){
    const m=mitres(rows)
    const wheel=(side,u)=>rows.map(([a,b,w],i)=>{
      const t=side*(u??w/2)
      return [a+t*m[i][0],b+t*m[i][1]]
    })
    parcel([...wheel(-1),...wheel(1).reverse()],j===2?metal:edge)
    for(const k of sides)path(wheel(k,.812),j===2?.49:.56,earth)
    if(j===0||j===3)path(wheel(1,0),.74,{colour:'#918b57',height:.057,priority:22})
  }
  for(const plan of [
    [[-10879,4676],[-10887,4684],[-10904,4685],[-10890,4692],[-10865,4704],[-10865,4697]],
    [[-10778,4730],[-10770,4726],[-10764,4727],[-10762,4738],[-10754,4752]],
    [[-10674,5020],[-10670,5021],[-10656,5013],[-10662,5029],[-10663,5038]],
    [[-10712,5294],[-10722,5298],[-10732,5297],[-10720,5307],[-10721,5314]],
    [[-10723,4883],[-10726,4887],[-10724,4899],[-10719,4909],[-10718,4897]],
    [[-10754,5438],[-10767,5450],[-10759,5460],[-10755,5462]],
    [[-10431,6607],[-10418,6606],[-10411,6608],[-10418,6617]],
    [[-10364,7211],[-10372,7221],[-10361,7225],[-10355,7220]]
  ])parcel(plan,gravel)
}

// Shallow silt line with a broken lip of turf gathered on the field
// side. Leave the undisturbed crest at gates and at the towpath.
function drain(points){
  path(points,2.08,cut)
  path(points,.87,silt)
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2)
    const rows=Array.from({length:n+1},(_,j)=>{
      const x=f.w*(j/n-.5)
      return [x,groundLevel(f,x,.643),.643]
    })
    sweep(f,bank,rows,[[-.391,-.114],[-.243,.092],[.068,.218],[.288,.137],[.669,-.17]],{range:380})
    sweep(f,ditch,rows,[[-1.64,-.11],[-1.37,.115],[-1.19,.081],[-.98,-.042]],{range:185})
  }
}
function drains(){
  // Break the lip on both sides of the metalled tongue opposite 134,
  // between the two groups of marsh strokes.
  for(const [from,to] of [[4400,4475],[4528,4675],[4769,4872],[4923,5019],[5203,5293],[5319,5434]]){
    const row=[]
    line.forEach(([,b],i)=>{if(b>=from&&b<=to)row.push(offset(i,1,.72,true))})
    if(to===4872)row.push([-10725.68,4888.1])
    if(from===4923)row.unshift([-10724.23,4899.42])
    drain(row)
  }
  drain([[-11100,4651],[-11033,4659],[-10983,4666],[-10889,4676]])
  drain([[-10887,4707],[-10881,4778],[-10871,4877],[-10863,4920],[-10850,4934]])
  drain([[-10819,5458],[-10812,5420],[-10793,5360],[-10777,5298]])
  path([[-10669,5025],[-10642,4986],[-10613,4932],[-10578,4864]],1.19,edge)
  path([[-10755.5,5452],[-10762.4,5470],[-10769.67,5492.2],
    [-10772.9,5501.4],[-10782.6,5556],[-10795,5598]],1.14,earth)
  path([[-10644,5146],[-10654,5139],[-10670,5132],[-10692,5130],[-10696,5129]],1.28,earth)
  path([[-10627,5079],[-10607,5090],[-10582,5093],[-10554,5095],[-10524,5099]],1.26,edge)
}

// Rake the coping over each change of level. The upper and lower
// courses of the field wall follow the ground separately at the bend.
export function wall(points,h=.971){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.7),d=f.w/n
    for(let j=0;j<n;j++){
      const x=(j+.5)*d-f.w/2,a=groundLevel(f,x-d/2,0),b=groundLevel(f,x+d/2,0)
      const y=(a+b)/2,t=Math.atan2(b-a,d),length=Math.hypot(d,b-a)
      f.box(x,y+(h-.64)/2,0,length+.044,h+.64,.411,stone,0,t)
      f.box(x,y+h-.149,0,length+.018,.112,.435,stone,0,t)
      const count=Math.ceil(d/.786)
      for(let m=0;m<count;m++){
        const u=(m+.5)/count-.5
        f.box(x+d*u,y+h+.056+u*(b-a),0,length/count-.008,.124,.492,
          (j+m)%4?post:'#b7aa93',0,t)
      }
    }
    f.obstacle(0,0,f.w,.425)
  }
}

export function gate(a,b,stoneEnds=false){
  const f=run(...a,...b),r=f.w/2,d=stoneEnds?.408:.195
  for(const k of sides){
    const x=k*r,y=groundLevel(f,x,0)
    f.box(x,y+.51,0,d,1.864,d,stoneEnds?stone:oak)
    f.box(x,y+1.449,0,d+.049,.094,d+.049,stoneEnds?post:wood)
    if(stoneEnds)f.box(x,y+1.528,0,d-.021,.076,d-.021,post)
    f.obstacle(x,0,d,d)
  }
  const leaf=face(f,-r+d/2+.059,-.094,pi/2+.127),width=f.w-d-.13
  const y=Math.max(groundLevel(leaf,0,0),groundLevel(leaf,width,0))
  for(const x of [0,width])leaf.box(x,y+.708,0,.119,1.285,.11,oak)
  for(const v of [.185,.414,.651,.936,1.227])leaf.box(width/2,y+v,0,width,.087,.072,wood)
  leaf.beam(0,y+.191,.068,width,y+1.23,.068,.093,oak)
  for(const v of [.185,1.227]){
    leaf.box(.31,y+v,-.055,.768,.062,.042,iron)
    leaf.cyl(-.067,y+v,-.061,.037,.037,.228,iron,8)
  }
  leaf.obstacle(width/2,0,width,.137)
  path([f.survey(0,2.74),f.survey(0,-3.5)],f.w-.137,earth)
  oval(...f.survey(.04,.21),2.01,1.67,-f.yaw,earth)
}

function rail(points,field){
  for(let i=1;i<points.length;i++){
    const f=run(...points[i-1],...points[i]),n=Math.ceil(f.w/2.388)
    let x=-f.w/2,y=groundLevel(f,x,0)
    for(let j=0;j<=n;j++){
      const u=f.w*(j/n-.5),v=groundLevel(f,u,0)
      if(j||i===1)f.box(u,v+.385,0,.143,1.57,.15,oak)
      if(j)for(const h of [.46,1.03])f.beam(x,y+h,.044,u,v+h,.044,.093,wood)
      x=u;y=v
    }
    if(field)field.obstacle(...f.survey(0,0),f.w,.133,f.yaw)
    else f.obstacle(0,0,f.w,.133)
  }
}
function stile(a,b){
  const f=run(...a,...b)
  for(const k of sides){
    const x=k*f.w/2
    f.box(x,.47,0,.161,1.74,.156,wood)
    f.obstacle(x,0,.166,.154)
    f.box(k*.249,.054,k*.31,.21,.224,.093,oak)
    f.box(k*.249,.17,0,.269,.078,.955,wood)
  }
  f.box(0,.109,0,f.w,.098,.086,oak)
  path([f.survey(0,-1.74),f.survey(0,1.84)],1.34,earth)
}

function entrances(scene){
  // Seat the hung leaves in the actual Vale hedge lines. Register
  // the returning rails in the yard survey so that neither automatic
  // crown runs through the middle of a farm entrance.
  gate([-10968.62,4502.89],[-10971.16,4498.83])
  rail([[-10968.62,4502.89],[-10966.33,4506.54]],scene)
  rail([[-10971.16,4498.83],[-10973.27,4495.51]],scene)
  path([[-10957.3,4494],[-10969.89,4500.86],[-10976,4504]],3.22,earth)
  gate([-10891,4691.61],[-10890.62,4686.63])
  gate([-10779,5293.13],[-10778.8,5288.84])
  gate([-10728.15,4895.61],[-10729.8,4891.9])
  rail([[-10728.15,4895.61],[-10726.02,4900.71]],scene)
  rail([[-10729.8,4891.9],[-10732.19,4886.72]],scene)
  path([[-10717,4892],[-10728.97,4893.75],[-10736,4896]],3.42,earth)
  // The parallel pecks cross the fence at its elbow, below the pond.
  // A low step-over and returning rails are a choice at this crossing.
  stile([-10770.46,5491.93],[-10768.88,5492.47])
  rail([[-10784.6,5458.1],[-10778.8,5471.2],[-10770.46,5491.93]])
  rail([[-10768.88,5492.47],[-10768.51,5504],[-10770.53,5569]])
  // The upstream footway leaves the road beyond the wing wall.
  gate([-10836.22,4709.49],[-10832.1,4711.04])
  path([[-10835,4713],[-10834.16,4710.27],[-10834.22,4704.33],[-10841,4703]],1.48,earth)
  wall([[-10832.1,4711.04],[-10826.57,4712.94],[-10818.56,4715.88]],.706)
  wall([[-10838.5,4714.8],[-10820.29,4721.74]],.633)
  // Rail running back to Rose forecourt, visible at right of POX0071339.
  rail([[-10632,5074.27],[-10632.76,5071.24],[-10636.97,5065.32],[-10638.17,5064.23]])
  wall([[-10634.67,5009.21],[-10626.58,5057.07],[-10624.79,5059.97]],.779)
  wall([[-10613.87,5060.52],[-10610.37,5044.69],[-10582.94,5057.68]],1.15)
  wall([[-10582.94,5057.68],[-10588.5,5091.47]],.751)
  rail([[-10621.35,5079.59],[-10619.72,5080.03],[-10614.44,5081.02]])
  wall([[-10657,5145],[-10651,5147],[-10644,5147],[-10643.52,5143.74]],.77)
  wall([[-10636.45,5146.12],[-10617.24,5136.11],[-10613.73,5125.46]],.695)
  rail([[-10636.53,5145],[-10636.32,5137],[-10636.07,5134.24]])
}

// POX0063971, August 1898. A narrow flight between the hedge and
// the pollard comes down almost end-on to the viewer. Position by
// the projected front wall. Lower treads and summer waterline inferred.
const stairA=-10622.58,stairB=5081.34,tread=.344
const landingLevel=i=>-.245-i*.159
const bankB=5076.4
const bankLevel=()=>heightAt(...world(-10624.64,bankB))+.046
export function landingDeck(a,b){
  if(b>=bankB&&b<stairB&&a>=-10625.77&&a<=-10621.29){
    const u=(b-bankB)/(stairB-bankB)
    return Math.max(heightAt(...world(a,b)),bankLevel()*(1-u)+landingLevel(0)*u)
  }
  if(Math.abs(a-stairA)>.668||b<stairB||b>=stairB+10*tread)return null
  return landingLevel(Math.floor((b-stairB)/tread))
}
function landing(){
  const f=run(stairA-.668,stairB,stairA+.668,stairB)
  // A short tongue of retained bank. The shared water mesh cuts back
  // under this corner of the inn yard before the first visible step.
  const depth=stairB-bankB,shore=bankLevel()-f.datum,head=landingLevel(0)-f.datum
  const pitch=Math.atan2(shore-head,depth),l=Math.hypot(depth,head-shore)
  f.box(-.95,(shore+head)/2-.083,-depth/2,4.48,.166,l,post,0,0,pitch)
  for(let i=0;i<6;i++){
    const top=shore+(head-shore)*(i+.5)/6-.116,bed=-2.76-f.datum
    f.box(-.95,(top+bed)/2,-depth*(5.5-i)/6,4.439,top-bed,depth/6+.003,stone)
  }
  path([[-10629,5072],[-10624.64,5075.9],[stairA,5080.21],[stairA,stairB]],1.47,earth)
  for(let i=0;i<10;i++){
    const h=landingLevel(i),z=(i+.5)*tread
    const bed=h-.116
    f.box(0,(bed-2.58)/2-f.datum,z,1.247,bed+2.58,tread+.004,stone)
    f.box(0,h-.058-f.datum,z+.015,1.336,.116,tread+.026,i===9?'#928565':post)
  }
  for(const k of sides){
    f.box(k*.767,-.073-f.datum,.167,.154,1.845,.176,oak)
    f.box(k*.809,-1.866-f.datum,3.252,.19,1.882,.205,oak)
    f.obstacle(k*.767,.167,.154,.176)
    f.obstacle(k*.809,3.252,.19,.205)
  }
}

function controls(){
  // OS sluices at the heads of the three cuts. Construction of the
  // lifting boards and the width of the low working stages inferred.
  for(const [a,b,A,B,y,n] of [[-10803,4519,-10794,4524,-.45,3],
    [-10802.9,4519.1,-10806.17,4525,-.45,2],[-10823.87,4561,-10818.89,4563,-.66,2]]){
    const f=run(a,b,A,B),h=y-f.datum,w=f.w/n
    for(let i=0;i<=n;i++){
      const x=i*w-f.w/2
      f.box(x,h+.18,0,.292,3.28,.348,oak)
      if(i===0||i===n)f.box(x,h-.36,0,.748,2.68,2.031,stone)
      if(i===n)continue
      const u=x+w/2
      for(let j=0;j<5;j++)f.box(u,h+.212-.207*j,0,w-.241,.202,.172,wood)
      for(const k of sides)f.box(u+.29*k*w,h-.166,.118,.104,1.132,.088,iron)
      f.box(u,h+.78,.081,.107,1.688,.11,iron)
      f.cyl(u,h+1.757,0,.176,.176,.324,iron,10,0,pi/2)
      f.beam(u,h+1.74,.239,u+.237,h+1.988,.239,.054,iron)
      f.cyl(u+.237,h+1.988,.332,.036,.036,.223,wood,8,0,pi/2)
    }
    f.box(0,h+1.623,0,f.w+.57,.216,.261,oak)
    for(let j=0;j<4;j++)f.box(0,h+.487,.31+.174*j,f.w+.82,.118,.168,wood)
    f.obstacle(0,.241,f.w,.831)
  }
}

export function banks(scene){
  edges()
  drains()
  entrances(scene)
  landing()
  controls()
}
