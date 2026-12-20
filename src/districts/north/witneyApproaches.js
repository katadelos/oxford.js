import {building} from '../../architecture/building.js'
import {streetRange,gateTower} from '../../architecture/stoneRange.js'
import {hoodMould} from '../../architecture/hood.js'
import {ironwork} from '../../architecture/railings.js'
import {run,face,wall,shell,arch,pitch,pi,door,sash,opening,stack,pediment,slate,trim,brick} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {material} from '../../architecture/materials.js'
import {gravel,parcel,path} from '../../landscape/cover.js'

// OS 25 inch SP3510 and SP3509. The short ranges step up from the
// bridge towards West End. EA DSM/DTM and the listed grid references
// locate the surviving groups. Bay widths, yard doors, colours, signs
// and infill between the documented elevations are provisional.
const ash='#cab994',wash='#ded4ba',rubble='#bbaa8d',stone='#867968'
const dark='#304238',oak='#553c2c',cream='#ebe1c8',iron='#393c36'
function row(points,d,h,r,pattern,wall=rubble,roof=stone,dormers=[]){
  const f=run(...points)
  const rear=shell(f,d,h,r,wall,roof)
  const bay=f.w/pattern.length
  f.bay=i=>(i+.5)*bay-f.w/2
  for(const [i,code] of [...pattern].entries()){
    const x=f.bay(i),w=Math.min(1.37,bay*.51)
    if(code==='d'||code==='a'){
      door(f,x,1.07,2.33,wall===wash?dark:oak)
      if(code==='a'){
        arch(f,x,2.41,.71,.67,.18,.17,trim)
        f.cyl(x,2.44,.057,.52,.52,.08,'#3c4647',16,0,pi/2)
        f.box(x,2.22,.111,1.1,.49,.07,oak)
        for(const k of [-1,0,1])f.beam(x,2.47,.126,x+.39*k,2.47+.51-.16*Math.abs(k),.126,.04,cream)
      }
    }else if(code==='g'){
      for(const k of [-1,1]){
        f.box(x+k*.7,1.43,.094,1.39,3.11,.16,oak)
        for(const y of [.51,2.45])f.box(x+k*.99,y,.19,.81,.086,.05,iron)
      }
      f.box(x,3.08,.11,3.13,.18,.3,trim)
    }else if(code==='c')opening(f,x,1.52,1.57,1.31,3,1)
    else if(code==='b'){
      const t=face(f,x,.44)
      t.box(0,1.32,-.23,bay-.13,3.22,.51,dark)
      opening(t,0,1.62,bay-.65,1.96,4,1,cream)
      t.box(0,2.97,.12,bay+.07,.18,.36,dark)
    }else sash(f,x,1.64,w,1.75,2)
    if(code==='c')opening(f,x,h-1.19,1.54,1.34,3,1)
    else sash(f,x,h>7.6?4.78:h-1.34,w,1.55,2)
    if(h>7.6)sash(f,x,h-1.03,w,1.19,2)
    if(i%2===0)opening(rear,-x,h-1.36,1.1,1.29,2,1)
    if(dormers.includes(i)){
      const t=face(f,x,-.66)
      t.box(0,h+.81,-1,1.66,1.59,2,wall)
      opening(t,0,h+.83,1.07,1.04,2)
      pitch(face(t,0,-.99,pi/2),0,h+1.56,0,2.25,1.81,.59,roof,wall)
    }
  }
  for(const k of f.w>12?[-1,1]:[1])stack(f,k*(f.w/2-.72),h+r-.51,-d/2,2,wall===ash?ash:brick)
  return f
}

// Bridge Street west, 1912. OS SP3510SE distances along the front,
// registered to the bridge approach and the bend at the next group.
// POX0134009 (1905) looking north past Smith's Mill fixes the sequence
// of door, railings, carriage arch, York and Buchan. EA SP3510 DSM
// separates the two low houses from York's taller roof.
const masonry=material('rubble',rubble),freestone=material('ashlar','#cbbc9f')
const paint=material('paint','#ece2d2')
function bridgeLight(f,id,x,y,width,height,lights=3,rows=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows,trim:paint})
  f.box(x,y+height/2+.112,.033,width+.34,.21,.141,freestone)
  f.box(x,y-height/2-.055,.081,width+.23,.108,.208,trim)
}

function roundEntry(f,id,x,width,sill,kind='panelled'){
  const height=2.21,r=width/2
  f.door({id,x,width,height,sill,kind,paint:kind==='boarded'?oak:dark,
    fanlight:'round',fanHeight:r,trim:ash})
  hoodMould(f,{x,spring:sill+height,radius:r+.073,rise:r+.073,drop:height,thickness:.17,colour:trim})
  for(const k of [-1,1])f.box(x+k*(r+.079),sill+height,.086,.257,.14,.26,trim)
  const steps=Math.ceil(sill/.19)
  for(let i=0;i<steps;i++)f.box(x,sill*(i+1)/steps-.383,.13+(steps-1-i)*.233,
    width+.22,.73,.245,'#a0907a')
}

function parapet(f,h,band){
  f.course({y:band,z:.041,height:.167,depth:.212,material:freestone})
  f.box(0,h+.225,-.093,f.w,.61,.36,freestone)
  f.box(0,h+.56,-.094,f.w+.08,.092,.49,trim)
  hoodMould(f,{spring:h-.12,radius:f.w/2,thickness:.239,colour:trim})
}

function bridgeHouses(){
  const axis=run(-15222.7,-3720.1,-15181.8,-3770.2)
  const at=(x,z=0)=>axis.point(x-axis.w/2,z)
  function plot(id,from,to,depth,eaves,rise,wall,cover,source,inferred,gableEnds){
    return streetRange({id:'witney/bridge-street-'+id,period:1912,from,to,depth,eaves,wall,
      source:'OS SP3510SE, EA DSM SP3510, '+source,inferred,roof:{rise,cover},gableEnds})
  }
  const early='POX0134009 (1905), POX0069736 (1900–15), POX0170214'
  const first=plot(1,at(5.22,-.47),at(14.92,-.47),13.94,6.59,2.91,freestone,slate,early,
    'South doorway position, double-depth roof division, colours and yard sashes.',[-1])
  const one=first.front
  parapet(one,6.59,3.22)
  for(const x of [-3.28,0,3.28]){
    bridgeLight(one,'upper-'+x,x,4.85,1.27,1.99)
    if(x===0)roundEntry(one,'entrance',x,1.19,.22)
    else bridgeLight(one,'lower-'+x,x,1.68,1.23,1.85)
    bridgeLight(first.rear,'rear-'+x,x,4.73,1.21,1.65)
  }
  for(const x of [-3.22,.17,3.58]){
    bridgeLight(first.ends[-1],'return-'+x,x,4.82,1.2,1.83)
  }
  stack(one,-4.05,9.18,-6.97,2,ash)
  wall(...at(-5.62,-.52),...at(4.99,-.52),1.92,rubble)

  const three=plot(3,at(15),at(26.74),14.72,6.59,2.91,freestone,slate,early,
    'Railings and central approach width estimated. Rear lights provisional.')
  const f=three.front
  parapet(f,6.59,3.22)
  for(const x of [-4.12,0,4.12]){
    bridgeLight(f,'upper-'+x,x,4.87,1.27,1.96)
    if(x){
      bridgeLight(f,'lower-'+x,x,1.77,1.22,1.83)
      hoodMould(f,{x,spring:2.74,radius:.75,rise:.19,thickness:.122,colour:trim})
      ironwork(f,{x:x<0?-5.78:1.06,z:1.09,width:4.72,height:1.12,rails:[.21,.94]})
    }else roundEntry(f,'entry',0,1.21,.47)
    bridgeLight(three.rear,'upper-'+x,x,4.73,1.27,1.68)
  }
  stack(f,-5.37,9.17,-7.36,3,ash)

  // The arch opens into a narrow court. Keep the wings on opposite
  // sides of the mapped passage and leave the full soffit walkable.
  const carriage=run(...at(26.75),...at(30.23))
  const spec={id:'witney/bridge-street-3-arch',period:1912,width:carriage.w,depth:6.33,eaves:6.59,
    wall:freestone,source:'OS SP3510SE, POX0134009 (1905)',inferred:'Arch rise and inner elevation.'}
  const [entry]=gateTower(building(carriage,spec),carriage,{...spec,radius:1.37,spring:2.7,rise:.49})
  pitch(carriage,0,6.59,-3.165,carriage.w,6.33,2.91,slate,freestone)
  bridgeLight(entry,'over-arch',0,4.88,1.24,1.89)
  parapet(entry,6.59,3.44)
  path([at(28.48,1.61),at(28.48,-15),at(28.93,-31.5)],2.22)

  // York House, No. 5. The replacement plank door and the adjoining
  // carriage arch are separate openings in the 1905 oblique.
  const york=plot(5,at(30.28),at(38.14),8.82,8.67,2.71,freestone,slate,
    'NHLE 1212007, POX0134009 (1905), BLB 114809',
    'Earlier left leaf and rear window divisions inferred.')
  const y=york.front
  parapet(y,8.67,3.64)
  roundEntry(y,'left',-2.73,1.16,.22,'boarded')
  roundEntry(y,'right',2.73,1.21,.21)
  bridgeLight(y,'middle',0,1.84,1.35,2.02)
  hoodMould(y,{spring:2.91,radius:.823,rise:.185,thickness:.141,colour:trim})
  for(const k of [-1,1]){
    bridgeLight(y,'upper-'+k,k*1.86,4.98,1.24,1.93)
    bridgeLight(y,'attic-'+k,k*1.86,7.54,1.16,1.26)
    for(const h of [1.62,4.93,7.51])bridgeLight(york.rear,'rear-'+k+'-'+h,k*1.86,h,1.12,h>7?1.12:1.63)
    stack(y,k*3.48,11.42,-4.41,2,ash)
  }

  // No dormers visible on Buchan in 1905. NHLE dates those seen
  // above the modern parapet only to the twentieth century.
  const buchan=plot('7-9',at(38.2),at(52.21),9.46,7.39,3.62,freestone,slate,
    'NHLE 1367891, BLB 115732, POX0134009 (1905)',
    'Raised thresholds, sash margins and attic treatment estimated.')
  const b=buchan.front
  parapet(b,7.39,3.85)
  b.course({y:.77,z:.036,height:.14,depth:.17,material:freestone})
  for(const k of [-1,1]){
    roundEntry(b,'outer-'+k,k*5.96,1.13,.87)
    for(const x of [k*2.1,k*4.89]){
      bridgeLight(b,'upper-'+x,x,5.62,1.26,1.99,k<0?3:2)
      bridgeLight(buchan.rear,'rear-'+x,x,5.29,1.22,1.74)
      if(k<0)for(const side of [-1,1])b.box(x+.463*side,5.62,.009,.034,1.89,.056,cream)
    }
  }
  bridgeLight(b,'single',-3.14,2.23,1.35,2.17)
  for(const i of [-1,0,1])bridgeLight(b,'tripartite-'+i,2.51+i*1.06,2.23,i?.54:1.28,2.17,i?1:3)
  stack(b,0,11.12,-4.73,4,wash)

  // No. 11. The listing distinguishes the raking dormer from the
  // gabled one and dates the ground-floor replacements to the C20.
  const eleven=plot(11,at(52.28),at(62.46),8.3,5.59,2.94,masonry,stone,
    'NHLE 1053082, BLB 114726, POX0134009 (1905)',
    'Ground openings before alteration and extent of mixed slating approximate.')
  const e=eleven.front
  e.door({id:'entrance',x:-4.17,width:1.03,height:2.18,paint:dark})
  for(const k of [-1,1]){
    const x=k*2.29
    for(const h of [1.49,4.19]){
      e.opening({id:'case-'+x+'-'+h,kind:'casement',x,y:h,width:1.94,height:1.69,lights:3,rows:3})
      e.box(x,h+.956,.069,2.22,.19,.179,oak)
    }
    const d=face(e,x,-.83)
    d.box(0,6.19,-1.18,1.86,1.37,2.04,masonry)
    const window=e.elevation('dormer-'+k,d,{width:1.86,base:5.51,top:6.88,skin:true})
    window.opening({kind:'casement',id:'light',x:0,y:6.21,width:1.67,height:1.14,lights:3,rows:2})
    if(k>0)pitch(face(d,0,-1.12,pi/2),0,6.88,0,2.36,1.86,.79,stone,masonry)
    else d.box(0,7.32,-1.19,2.04,.14,2.84,slate,0,0,.347)
    bridgeLight(eleven.rear,'rear-'+k,x,4.03,1.25,1.51)
  }
  stack(e,0,8.62,-4.15,3,brick)

  for(const [name,x,z,end,d,h] of [
    ['3-store',26.62,-14.85,-27.83,4.21,3.91],
    ['5-wing',31.9,-24.44,-8.96,4.86,5.32],
    ['11-wing',57.74,-8.45,-24.28,5.38,5.52]
  ]){
    const {front,rear}=plot(name,at(x,z),at(x,end),d,h,1.92,masonry,stone,
      'OS SP3510SE, NHLE 1053082 (No. 11)','Yard doors, stacks and elevations conjectural.')
    front.door({id:'yard',x:0,width:1.91,height:2.31,paired:true,kind:'boarded'})
    for(const k of [-1,1]){
      const x=k*front.w*.31
      bridgeLight(front,'lower-'+k,x,1.58,1.09,1.34)
      if(h>5){
        bridgeLight(front,'upper-'+k,x,4.14,1.17,1.37)
        bridgeLight(rear,'upper-'+k,x,4.14,1.17,1.37)
      }
    }
  }
  wall(...at(30.31,-6.49),...at(30.31,-34.8),1.64,rubble)
  wall(...at(30.31,-34.8),...at(26.87,-34.8),1.65,rubble)
  wall(...at(26.87,-34.8),...at(26.87,-28.11),1.67,rubble)
}

function bridgeStreet(g){
  bridgeHouses()
  // NHLE 1367930 and 1053081. Older casements and stone slates.
  row([-15181.7,-3770.3,-15173.5,-3779.26],7.25,5.17,3.27,'cddc',rubble,stone,[0,3])
  row([-15173.4,-3779.4,-15160.62,-3791.3],8.23,5.93,3.11,'sdsdb',ash,slate)
  row([-15160.51,-3791.39,-15151.68,-3799.64],7.9,5.68,2.96,'sds',wash,stone,[0,2])
  row([-15151.61,-3799.76,-15144.2,-3806.52],9.1,5.38,2.41,'dcs')
  // NHLE 1053080. Nos.35–37. The Court Inn turns the corner
  // at the far end of this row, see witneyWestEnd.
  const shop=row([-15144.09,-3806.6,-15132.44,-3817.21],7.5,6.11,2.66,'bsdsdg',wash,slate,[1,4])
  pediment(shop,shop.bay(2),2.89,1.86,.41)
  row([-15132.33,-3817.32,-15123.29,-3825.13],8.67,5.94,2.94,'dscs',ash,stone)
  row([-15123.21,-3825.2,-15115.14,-3832.37],7.43,5.78,2.86,'ssd',rubble,stone)
  for(const [x,z,X,Z,d] of [
    [-15179,-3790,-15208,-3811,5.66],[-15160,-3808,-15183,-3828,4.28],[-15133,-3832,-15152,-3847,7.1]]){
    const f=run(x,z,X,Z)
    shell(f,d,3.71,1.98,rubble,slate)
    for(const u of [-.31,0,.31])door(f,f.w*u,2.09,2.73,oak)
  }
  for(const [x,z] of [[-15259,-3755],[-15241,-3781],[-15213,-3809],[-15192,-3821]])tree(g,x,z,10+Math.abs(x%6),-x)
}

export function witneyApproaches(g){
  bridgeStreet(g)
  parcel([[-15843,-3164],[-15702,-3113],[-15605,-3081],[-15549,-3079],
    [-15426,-3081],[-15426,-3068],[-15547,-3064],[-15650,-3062],
    [-15700,-3076],[-15735,-3094],[-15839,-3135]],gravel)
}
