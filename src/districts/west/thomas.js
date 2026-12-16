import {Group} from 'three'
import {workshop} from '../../core/scene.js'
import {world} from '../../survey/southRoads.js'
import {surveyPoint} from '../../landscape/terrain.js'
import {tree} from '../../landscape/trees.js'
import {site} from '../../core/site.js'
import {thomasTies,thomasRoads} from '../../survey/thomasSurvey.js'
export const thomasRoad=[[-500,81],[-535,87],[-566,90],[-575,89],[-608,77],[-620,74],[-649,74],[-695,77],[-730,78]]
// Oxford Heritage Walks IV, ch. 4, for the sequence of brewery buildings.
// Plot dimensions, courts and individual cottage elevations are interpretive.
export function thomas(){
  // Interpolate only the frontage anchor between street junctions. The
  // building behind each sill keeps its surveyed bearing and a level roof.
  const anchors=thomasTies.slice(0,9)
  const centre=[...thomasRoads[0][0].slice(0,-1),...thomasRoads[1][0]]
  function streetSite(x,z,offset){
    const i=anchors.findIndex(([u])=>u<x)
    const [u,,a]=anchors[i-1],[v,,b]=anchors[i]
    const e=a+(b-a)*(x-u)/(v-u)
    const j=centre.findIndex(([q])=>q<e)
    const [A,B]=centre[j-1],[C,D]=centre[j]
    const theta=Math.atan((D-B)/(C-A))
    return site(x,z,e-offset*Math.sin(theta),B+(e-A)*(D-B)/(C-A)+offset*Math.cos(theta),theta)
  }
  const brick='#98543c',stone='#bdac8f',chalk='#e4d6bc',iron='#302f2b',glass='#3c4849',slate='#56545a'
  function mass(s,x,z,w,d,h,c){
    s.box(x,h/2-.325,z,w,h+.65,d,c)
    s.block(x,z,w,d)
  }
  function roof(s,x,z,w,d,h,r,c=slate){
    const {box}=s
    for(const k of [-1,1]){
      box(x,h+r/2,z+k*d/4,w+.25,.19,Math.hypot(r,d/2)+.28,c,0,0,k*Math.atan2(r,d/2))
      s.gable(x+k*(w/2-.08),h,z,.16,r,d,stone)
    }
    box(x,h+r,z,w+.3,.2,.21,'#81736a')
  }
  function house(s,x,f,w,d,n,c,side,industrial=false){
    const {box,cyl}=s
    const h=n*3+.5,z=f-side*d/2,bays=Math.round(w/2.6)
    mass(s,x,z,w,d,h,c)
    roof(s,x,z,w,d,h,d*.26,c===stone?'#806157':slate)
    const trim=industrial?stone:chalk
    box(x,h-.18,f,w,.22,.35,trim)
    box(x,.28,f,w,.54,.18,'#715d50')
    for(let j=0;j<n;j++)for(let i=0;i<bays;i++){
      const u=x+w*((i+.5)/bays-.5),y=1.65+3*j,t=f+side*.1
      if(!j&&i===0){
        const a=industrial?2:1
        box(u,1.22,t,a+.25,2.44,.16,trim)
        box(u,1.16,t+side*.1,a,2.32,.09,industrial?'#56392d':'#2e443f')
        for(const v of [.35,1.94])box(u,v,t+side*.16,a,.08,.06,iron)
        box(u,.12,f+side*.34,a+.32,.24,.69,stone)
        continue
      }
      box(u,y,t,1.36,1.83,.14,trim)
      box(u,y,t+side*.09,1.16,1.6,.06,glass)
      box(u,y,t+side*.14,.055,1.61,.05,trim)
      box(u,y,t+side*.14,1.17,.065,.05,trim)
      box(u,y-.93,t,1.54,.13,.4,trim)
      if(industrial)for(let a=-3;a<=3;a++)
        box(u+a*.21,y+1.1-a*a*.022,t,.2,.25,.23,'#ba7953',0,-a*.18)
    }
    if(!industrial){
      const u=x+w/2-.48
      box(u,h+d*.26,z,.81,2.83,1.15,brick)
      for(const k of [-1,1])cyl(u,h+d*.26+1.72,z+.28*k,.155,.19,.69,'#af6042')
    }
  }
  // Survey bends and side passages. North and south fronts step back at the Hamel.
  const street=x=>{
    const i=thomasRoad.findIndex(([u])=>u<x)
    const [a,b]=thomasRoad[i-1],[c,d]=thomasRoad[i]
    return b+(x-a)*(d-b)/(c-a)
  }
  function frontage(x,w,d,n,c,k,deep=false,setback=4.85){
    const f=street(x)-k*setback
    const plot=streetSite(x,f,-k*setback),{box,cyl,ball}=plot
    house(plot,x,f,w,d,n,c,k,deep)
    const h=n*3+.5
    const rain=x+w/2-.22
    cyl(rain,h/2,f+k*.18,.065,.065,h,iron,7)
    for(const y of [.4,h/2,h-.36])cyl(rain,y,f+k*.18,.087,.087,.1,iron,7)
    box(x,h,f+k*.14,w,.13,.2,iron)
    for(let i=0;i<w/.42;i++)box(x-w/2+.13+i*.42,h-.36,f,.16,.2,.27,c)
    const bays=Math.round(w/2.6)
    for(let i=0;i<bays;i++){
      const u=x+w*((i+.5)/bays-.5)
      for(let j=0;j<n;j++){
        const y=1.65+3*j
        if(!i&&!j){
          for(const a of [-1,1])for(const v of [.7,1.48]){
            box(u+a*.21,v,f+k*.16,.37,.68,.08,iron)
            box(u+a*.21,v,f+k*.22,.28,.58,.06,'#364941')
          }
          ball(u+.38,1.08,f+k*.29,.065,.065,.07,'#ba9252')
          continue
        }
        for(const a of [-1,1]){
          box(u+.19*a,y,f+k*.27,.03,1.56,.04,chalk)
          box(u,y+.41*a,f+k*.27,1.14,.03,.04,chalk)
        }
        box(u,y+.99,f+k*.08,1.46,.17,.21,deep?brick:stone)
      }
    }
    return plot
  }
  // Fisher Row through Bookbinders' Bridge. Wareham is open north of the parapet.
  for(const k of [-1,1]){
    frontage(-507,7.9,10,3,'#9e5843',k,false,4)
    frontage(-518,7.4,9,k>0?2:1,'#a86647',k,k<0,4.24)
    const pub=frontage(-525,4.6,8,2,brick,k,false,4.42)
    if(k<0)pub.sign('MARLBOROUGH ARMS',-525,3.15,street(-525)+4.12,4.46,.71,'#45362c',chalk,Math.PI)
  }
  // Lion Brewery. Oxford History, streets/ghost_signs/morrells.html:
  // open iron towers, rolled arch, gold lettering, paired lions and folding leaves.
  const gate=-550,gz=street(gate)+4.36,gold='#d9a644'
  frontage(-541.3,6.6,18,3,brick,-1,true,4.75)
  const office=frontage(-559,11.7,11,3,'#a46548',-1,false,4.65)
  frontage(-571.3,12.8,14,3,'#9a5e47',-1,true,5.18)
  const s=site(gate,gz,...thomasTies[2].slice(2),-.134)
  const {box,block,cyl,ball,beam}=s
  for(const k of [-1,1]){
    const x=gate+k*3.14
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*.24,t=gz+b*.24
      box(u,1.99,t,.066,3.98,.066,iron)
      beam(u,3.98,t,x+.08*a,4.61,gz+.08*b,.074,iron)
    }
    for(const y of [.17,.66,1.64,2.81,3.96,4.63])box(x,y,gz,.61,.085,.61,iron)
    for(let j=0;j<7;j++){
      const v=.49+j*.47
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5,b=a+Math.PI/5
        beam(x+.15*Math.cos(a),v+.21*Math.sin(a),gz-.24,x+.15*Math.cos(b),v+.21*Math.sin(b),gz-.24,.026,iron)
      }
    }
    ball(x,4.96,gz,.124,.33,.16,gold)
    ball(x,5.29,gz,.18,.2,.18,gold)
    ball(x-k*.135,5.26,gz-.085,.14,.09,.105,gold)
    for(const b of [-1,1])beam(x,5.1,gz+b*.068,x-k*.36,4.97,gz+b*.1,.081,gold)
    for(let j=0;j<=17;j++){
      const z=gz+.15*j
      box(x,1.38,z,.04,2.7,.04,iron)
      cyl(x,2.8,z,.008,.059,.19,iron,5)
    }
    for(const y of [.19,1.13,2.52])box(x,y,gz+1.27,.066,.073,2.6,iron)
    block(x,gz+1.27,.5,3)
    const u=-559+k*2.93
    office.gable(u,9.42,street(-559)+4.6,.46,2.64,5.8,brick,Math.PI/2)
    for(const a of [-1,1])office.beam(u,12.06,street(-559)+4.31,u+3*a,9.42,street(-559)+4.31,.23,chalk)
    office.box(u,10.21,street(-559)+4.25,1.13,1.32,.16,glass)
    for(const j of [-1,0,1])office.box(u+.41*j,10.2,street(-559)+4.14,.066,1.34,.09,chalk)
  }
  const arch=u=>5.14-.152*u*u
  for(let i=-18;i<18;i++){
    const u=i*.16
    for(const y of [0,.32])beam(gate+u,arch(u)+y,gz,gate+u+.16,arch(u+.16)+y,gz,.054,iron)
    if(!(i%2))cyl(gate+u,arch(u)+.48,gz,.007,.064,.29,iron,5)
  }
  const title='THE LION BREWERY'
  for(let i=0;i<title.length;i++){
    const u=((title.length-1)/2-i)*.284
    s.sign(title[i],gate+u,arch(u)+.16,gz-.055,.283,.35,iron,gold,Math.PI)
  }
  // Maltings, tun yard, engine house, stack and cooperage
  cyl(-559,15,110,1.06,1.9,30,'#8c4d39',16)
  block(-559,110,4,4)
  for(const y of [27.8,28.5,29.7])cyl(-559,y,110,1.33,1.33,.34,'#644238',16)
  for(let i=0;i<15;i++){
    const x=-545+i%5,z=116+Math.floor(i/5)
    cyl(x,.32,z,.44,.38,.64,'#876042')
    cyl(x,.89,z,.38,.44,.51,'#a57b53')
    for(const y of [.15,.56,1.02])cyl(x,y,z,y===.56?.46:.423,y===.56?.46:.423,.062,iron)
  }
  block(-543,117,5,3)
  for(const [x,w,n] of [[-542,6,1],[-552,8,1],[-562,9,2],[-571,8,2]])
    frontage(x,w,10,n,stone,1,true)
  // Lanes to the Hamel, Woodbine Place and Hollybush Row
  const render=['#cbb793','#ac765b','#d3c4a9','#96533c','#ccab83']
  for(const [a,b,k,widths] of [
    [-578,0,1,[5.4,6.1,4.6,5.3,5.7,6.5,5.2,5.8]],
    [-581,1,-1,[4.6,3.5]],[-606,3,-1,[4.7,5.1,4.8,5.5,6.1,4.9,4.7,5.2]],
    [-627,2,1,[6.1,5.4,6.2,5.8,6.1,5.4,5.1,6.7,5,5.4,5.8]],
    [-664,2,-1,[4.3,5.2,5.4,4.7,5.2]],
    [-703,1,1,[6.8,4.9,6.4,6.2]]]){
    let end=a
    widths.forEach((w,i)=>{
      const x=end-w/2
      frontage(x,w-.035,8.6+(i%3)*1.28,(i+b)%4===1?3:2,render[(i+b)%5],k,false,5.15+(i%3)*.35)
      end-=w
    })
  }
  for(const [x,k] of [[-515,-1],[-546,1],[-580,-1],[-616,1],[-649,-1],[-689,1],[-719,-1]]){
    const offset=k*(x< -593?4.31:3.24),z=street(x)+offset
    const {block,cyl,beam,ball}=streetSite(x,z,offset)
    block(x,z,.25,.25)
    cyl(x,1.87,z,.065,.12,3.74,iron)
    cyl(x,.41,z,.15,.21,.82,iron)
    cyl(x,4.06,z,.34,.18,.65,{gas:'#ece1bf'},4)
    cyl(x,4.5,z,.06,.45,.28,iron,4)
    for(const a of [-1,1])for(const b of [-1,1])
      beam(x+a*.13,3.73,z+b*.13,x+a*.25,4.38,z+b*.25,.042,iron)
    ball(x,4.74,z,.077,.13,.077,iron)
  }
}

// St Thomas the Martyr: OS 25-inch sheet, 1 m EA DSM minus DTM and
// HE 1047122. The 1846 aisle precedes the 1898 vestry, omitted here.
function churchyard(s){
  const church=new Group()
  church.position.y=surveyPoint(...world(-400,349))[2]
  const fixed=workshop(church,true)
  const {box,beam}=fixed
  const rubble='#b3a284',stone='#bdac8f',chalk='#dfceb2',iron='#302f2b',glass='#384247',lead='#5a5d60'
  function mass(x,z,w,d,h,col=rubble){
    box(x,h/2-.42,z,w,h+.84,d,col)
    s.block(x,z,w,d)
  }
  function range(x,z,w,d,h,r,ns=false){
    mass(x,z,w,d,h)
    const span=ns?w:d,len=ns?d:w,a=ns?Math.PI/2:0
    fixed.gable(x,h,z,len,r,span,rubble,a)
    for(const k of [-1,1]){
      box(x+(ns?k*span/4:0),h+r/2,z+(ns?0:k*span/4),len+.24,.17,Math.hypot(r,span/2)+.29,lead,a,0,k*Math.atan2(r,span/2))
    }
    box(x,h+r,z,len+.32,.19,.23,stone,a)
    box(x,.38,z,w+.37,.84,d+.32,stone)
    box(x,h-.14,z,w+.29,.18,d+.24,chalk)
  }
  // Tower, nave, aisle, south porch and east wall share the same rigid datum.
  range(-401.75,349.35,24.5,8,6.96,3.74)
  range(-401.75,342.92,24.5,4.94,6.64,2.22)
  range(-384.75,349.79,9.5,7.12,5.68,2.82)
  range(-399.56,354.38,5.1,2.25,3.49,1.64,true)
  box(-399.56,1.35,355.55,2.02,2.71,.16,'#594230')
  for(let j=-4;j<=4;j++)box(-399.56+.21*j,1.34,355.65,.018,2.65,.046,iron)
  for(let k of [-1,1]){
    box(-399.56+k*1.08,1.42,355.62,.19,2.86,.27,chalk)
    box(-399.56,1.41+k*.85,355.69,1.94,.084,.06,iron)
  }
  box(-399.56,2.85,355.58,2.68,.27,.41,chalk)
  for(const [start,end,z,h,count] of [[-414,-389.5,340.45,6.64,5],[-414,-389.5,353.35,6.96,5],[-389.5,-380,353.35,5.68,2],[-389.5,-380,346.23,5.68,2]]){
    const k=z>349?1:-1
    for(let j=0;j<count;j++){
      const u=start+(j+.5)*(end-start)/count
      if(z>349&&Math.abs(u+399.56)<3.66)continue
      const pier=u-(end-start)/count/2+.21
      mass(pier,z,.59,1.25,h-.64,stone)
      box(pier,h-.61,z,.76,.18,1.43,chalk,0,0,k*.34)
      for(const a of [-1,0,1]){
        const v=u+a*.61,y=h-1.37-.41*Math.abs(a)
        box(v,y-1.28,z,.5,2.56,.15,glass)
        for(const e of [-1,1]){
          beam(v,y+.46,z+k*.1,v+.31*e,y,z+k*.1,.105,chalk)
          box(v+.29*e,y-1.28,z+k*.09,.083,2.58,.14,chalk)
        }
        box(v,y-1.56,z+k*.103,.54,.045,.05,iron)
      }
      box(u,h-4.46,z,2.07,.14,.43,stone)
    }
  }
  // Three lancets look directly down St Thomas's Street.
  for(const i of [-1,0,1]){
    const z=349.79+i*.98,h=5.67-Math.abs(i)*.57
    box(-379.94,(h+1.54)/2,z,.19,h-1.54,.81,glass)
    for(const k of [-1,1]){
      beam(-379.82,h+.62,z,-379.82,h,z+k*.45,.13,chalk)
      box(-379.82,(h+1.54)/2,z+k*.45,.21,h-1.54,.13,chalk)
      box(-379.8,3.1,z+.16*k,.05,3.11,.046,iron)
    }
    for(let j=0;j<5;j++)box(-379.8,1.88+j*.58,z,.06,.04,.82,iron)
  }
  box(-379.87,1.46,349.79,.61,.2,3.34,chalk)
  for(const k of [-1,1]){
    beam(-379.81,8.49,349.79,-379.81,5.66,349.79+k*3.59,.28,chalk)
    mass(-379.82,349.79+k*3.19,1.4,.69,5.13,stone)
  }
  mass(-417,348.53,6,6.4,14.82)
  for(const y of [1,5.69,10.12,14.52])box(-417,y,348.53,6.47,.22,6.87,chalk)
  for(const k of [-1,1]){
    for(let j=-2;j<=2;j++){
      box(-417+j*1.24,15.14,348.53+k*3,.68,.64,.44,stone)
      box(-417+k*2.8,15.14,348.53+j*1.34,.44,.64,.69,stone)
    }
    for(const a of [-1,1]){
      mass(-417+a*2.84,348.53+k*3.1,.85,.88,10,stone)
      box(-417+a*.53,12.27,348.53+k*3.2,.81,2.52,.14,iron)
      box(-417+k*3,12.27,348.53+a*.53,.14,2.52,.81,iron)
      for(let j=0;j<11;j++){
        box(-417+a*.53,11.08+j*.215,348.53+k*3.29,.84,.069,.12,lead)
        box(-417+k*3.09,11.08+j*.215,348.53+a*.53,.12,.069,.84,lead)
      }
    }
  }
  fixed.finish()
  church.traverse(o=>{o.userData.level=true;o.userData.surveyed=true})
  s.add(church)

  // Follow the boundary beside the vicarage, the convent and the malt
  // house. Two paths enter through the break at the head of the street.
  function wall(x,z,X,Z){
    const a=Math.atan2(X-x,Z-z),len=Math.hypot(X-x,Z-z),n=Math.ceil(len/2)
    s.box((x+X)/2,.49,(z+Z)/2,.42,1.17,len,stone,a)
    s.box((x+X)/2,1.11,(z+Z)/2,.54,.13,len+.06,chalk,a)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      s.block(x+(X-x)*t,z+(Z-z)*t,.42+Math.abs(X-x)/n,.42+Math.abs(Z-z)/n,false)
    }
  }
  const outline=[[-360.24,348.54],[-361.8,324.4],[-431.2,327.1],[-428.2,380.65],[-380.4,380.65],[-380.4,374.1],[-372.5,374.1],[-370.5,354.44],[-360.66,354.44]]
  for(let j=1;j<outline.length;j++)wall(...outline[j-1],...outline[j])
  for(const [x,z] of [outline[0],outline.at(-1)]){
    s.box(x,.88,z,.85,1.86,.86,stone)
    s.ball(x,1.99,z,.32,.32,.32,stone)
    s.block(x,z,.85,.86,false)
  }
  for(const [x,z,w,d] of [[-396.3,332.7,68,10.8],[-404.1,369.6,47.2,21.7],[-376.5,366.1,7.72,15.54],[-375.96,348,6.51,7.18]])
    s.box(x,.003,z,w,.055,d,'#7c8258')
  for(let i=0;i<35;i++){
    const x=-421+i%9*4.68,z=i<9?334.9:357.9+Math.floor(i/9)*5.36
    const h=1.1+i%3*.17
    s.box(x,h/2,z,.19,h,.83,stone)
    s.ball(x,h,z,.1,.29,.41,stone)
    s.box(x+.87,.13,z,1.8,.25,.84,rubble)
    s.block(x+.85,z,1.91,.84,false)
  }
  for(const [x,z,height] of [[-367,336,12],[-423,365,14],[-391,377,10],[-375,362,11],[-412,331,9]])tree(s,x,z,height,1897)
}

// Ranges traced on the OS grid, including the long returns into the courts.
// Each record gives the ridge ends and plan width at 3 px/m, in the western
// sheet crop beginning at E450575, N206361 2/3. Eaves and bay layouts inferred.
export function thomasYards(s){
  churchyard(s)
  for(const [a,b,h] of [[-219,316,13],[-205,298,10],[-185,284,9],[-197,330,12],[-262,380,8]])tree(s,a,b,h,1897)
  const {box,block}=s
  const pt=(u,v)=>[u/3-425,(v+415)/3]
  const iron='#3d3b36',brick='#96543d',stone='#bcab8d',slate='#57575c'
  function line(u,v,U,V,width,building=false){
    const [x,z]=pt(u,v),angle=Math.atan2(V-v,U-u)
    const c=Math.cos(angle),t=Math.sin(angle),w=Math.hypot(U-u,V-v)/3,d=width/3
    const plot=building?s.level(x+c*w/2,z+t*w/2):s
    function part(i,y,j,W,H,D,col,pitch=0){
      plot.box(x+c*i-t*j,y,z+t*i+c*j,W,H,D,col,-angle,0,pitch)
    }
    s.footprint(x+c*w/2,z+t*w/2,w,d,-angle)
    // Short collision slices follow the diagonal walls without closing lanes.
    const n=Math.ceil(w/3)
    for(let i=0;i<n;i++){
      const a=(i+.5)*w/n
      block(x+c*a,z+t*a,Math.abs(c)*w/n+Math.abs(t)*d,Math.abs(t)*w/n+Math.abs(c)*d,false)
    }
    function roof(h,rise,col){
      for(const i of [.11,w-.11])plot.gable(x+c*i,h,z+t*i,.22,rise,d,col,-angle)
    }
    return {w,d,part,roof}
  }
  const ranges=[
    // Park End south frontage, estate yards and vicarage west of Hollybush.
    [12,395,184,386,24,7.3],[22,408,22,466,16,5.4],[79,405,78,447,14,5.2],
    [116,405,116,458,11,4.8],[163,401,163,446,23,6.1],[191,395,244,393,33,7.6],
    [151,448,248,452,24,5],[223,463,224,506,11,4.6],[80,511,151,511,19,6.2],
    [134,469,134,502,26,7],[254,490,255,536,19,6.5],
    // Eagle Brewery, its brewhouse, stores, sheds and passage to the rear.
    [288,368,383,361,37,8.1],[395,360,468,357,35,7.2],[501,336,504,463,37,11],
    [308,483,408,474,30,8.2],[422,399,423,485,30,10],[439,432,483,430,61,9.4],
    [313,511,341,509,13,5.7],[389,493,389,552,33,6.5],[483,491,530,489,22,6.8],
    [551,349,665,344,30,7.1],[628,365,635,436,19,6.2],[585,379,585,418,17,6],
    [541,391,562,462,14,5.7],[754,326,759,401,24,7.2],[791,319,798,372,13,5.2],
    // Western convent ranges, chapel, service yards and Osney Lane.
    [205,670,300,675,33,8],[270,695,269,756,19,7.3],[215,686,214,748,16,6.9],
    [202,769,263,769,20,7.1],[239,820,303,822,23,7.2],[245,881,304,880,19,5.8],
    [179,794,180,846,21,6.3],
    [99,851,108,928,26,6.4],[144,912,189,903,15,5.5],
    // Cottages backing onto Woodbine Place and the two faces of the Hamel.
    [352,712,356,811,25,6.25],[412,714,436,793,25,6],[348,863,460,836,27,6.3],
    [500,830,589,812,20,6.5],[586,743,583,814,17,6],[637,742,633,828,21,6.3],
    [697,735,697,814,13,5.5],[382,934,468,914,25,5.7],[532,894,535,976,26,6.6],
    // Lion Brewery south range, engine house, east wall and outbuildings.
    [623,850,688,850,33,9],[691,843,853,843,46,11.4],[859,742,881,867,30,9.8],
    [624,904,716,905,38,7.4],[753,967,902,940,39,9.1],[915,833,954,896,22,6.4]
  ]
  for(const [u,v,U,V,width,h] of ranges){
    const {w,d,part,roof}=line(u,v,U,V,width,true)
    const col=[brick,'#ae6a4b',stone,'#b48261'][(u+v)%4]
    const r=d*.248
    part(w/2,h/2-.325,0,w,h+.65,d,col)
    roof(h,r,col)
    part(w/2,h+r,0,w+.25,.19,.24,'#867265')
    for(const k of [-1,1]){
      part(w/2,h+r/2,k*d/4,w+.27,.2,Math.hypot(r,d/2)+.28,slate,k*Math.atan2(r,d/2))
      part(w/2,h-.21,k*d/2,w,.2,.33,stone)
      const count=Math.max(1,Math.floor(w/3))
      for(let i=0;i<count;i++){
        const x=w*(i+.5)/count
        for(let y=1.69;y<h-.6;y+=2.97){
          if(!i&&y<2){
            part(x,1.29,k*(d/2+.04),1.61,2.58,.16,iron)
            part(x,1.17,k*(d/2+.16),1.37,2.34,.11,'#5e493b')
            part(x,2.64,k*d/2,1.94,.22,.42,stone)
            continue
          }
          part(x,y,k*(d/2+.04),1.2,1.57,.11,'#414b4b')
          part(x,y,k*(d/2+.12),1.21,.06,.08,stone)
          part(x,y,k*(d/2+.12),.058,1.57,.08,stone)
          part(x,y-.83,k*d/2,1.39,.14,.38,stone)
        }
        if(k>0&&i%3===1&&h<7.2){
          part(x,h+r,0,.83,2.53,1.15,brick)
          part(x,h+r+1.24,0,.98,.18,1.29,stone)
        }
      }
    }
  }
  // Back Stream leaves the covered channel behind Park End, rounds the
  // brewery buildings and disappears beneath Bookbinders' Bridge.
  // Stop both water and collision at the two bridge parapets. The road
  // surfaces continue on top of the culverts. Round the water at each bend
  // so adjoining rectangles leave no wedge of dry land between them.
  const channel=[[691,320],[701,370],[711,413],[681,446],[676,480],[707,513],[770,553],[796,591],[816,652]]
  for(const [u,v] of channel.slice(1,-1)){
    const [x,z]=pt(u,v)
    s.cyl(x,.055,z,2.5,2.5,.091,'#506966',18)
  }
  for(const [u,v,U,V,h] of [[681,321,701,319,1.04],[806,654,826,650,1.05],[816,680,836,676,2.86]]){
    const {w,part}=line(u,v,U,V,1.5)
    part(w/2,h/2,0,w,h,.5,h>2?brick:stone)
    part(w/2,h,0,w+.1,.16,.67,stone)
  }
  for(let i=1;i<channel.length;i++){
    const {w,d,part}=line(...channel[i-1],...channel[i],15)
    part(w/2,.055,0,w+1.4,.09,d,'#506966')
    for(const k of [-1,1]){
      part(w/2,.31,k*d/2,w+.74,.61,.45,'#947f68')
      part(w/2,.67,k*d/2,w+.8,.14,.6,stone)
    }
  }
}
