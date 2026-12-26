import {blanketBale} from '../../architecture/industrial.js'
import {witneyGoods} from './witneyGoods.js'
import {weatherboard,platformCanopy} from '../../architecture/station.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {facingDepth} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {gradeTerrain,heightAt} from '../../landscape/terrain.js'
import {grid,world} from '../../survey/southRoads.js'
import {path,gravel,parcel} from '../../landscape/cover.js'
import {run,face,pitch,pi,slate,brick,iron,trim,sides} from '../../architecture/range.js'

// SP3508, East Gloucestershire Branch and original Witney terminus.
// Lens of Sutton 59141 (c.1912) catalogue describes the paired platforms.
// Museum of Thin Objects, Along the Fairford Branch, 9 April 2013:
// July 1956 view west and c.1960 goods office towards the shed. Use
// surviving signal box, timber canopy and clapboarding. Later coal bins
// omitted. Colours, equipment, heights and furniture are approximate.
const light='#e5dac2',brown='#5c3929',dark='#343737'
const ox=-15415,oz=-2385,yaw=.114,base=14.75
const main=[[-16300,-2228],[-16180,-2279],[-16058,-2320],[-15928,-2357],
  [-15810,-2379],[-15680,-2392],[-15605,-2395],[-15512,-2393],[-15462,-2390.4],
  [-15435,-2387.3],[-15415,-2385],[-15319,-2374],[-15284,-2370],
  [-15184,-2358],[-15125,-2348],[-15077,-2333],[-15030,-2315],[-14967,-2287],
  [-14875,-2237],[-14735,-2150]]
// SP3508. The through road of the shed rejoins the line behind the
// platform stores. The short loading siding stops on the town side.
const goods=[[-14924,-2264],[-14979,-2303],[-15022,-2342],[-15065,-2388],
  [-15119,-2450],[-15151,-2490],[-15184,-2532],[-15213,-2568],[-15238,-2598],
  [-15260,-2623.7],[-15314,-2687]]
const siding=[[-15151,-2490],[-15165,-2500],[-15177.88,-2512.3],[-15199.49,-2535.1],
  [-15219.8,-2559],[-15229,-2577],[-15238,-2598]]
const spur=[[-15119,-2450],[-15156,-2476],[-15196,-2506],[-15222,-2534],[-15263,-2586]]
// OS 25-inch, Curbridge 298–304, MP by 41, and Tower Hill 294.
// Single line to the western sheet edge. The level through the lost
// embankment is inferred from the EA 5 m DTM either side of the brooks.
const branch=[[-18100,-908],[-18000,-975],[-17911,-1038],[-17800,-1107],
  [-17700,-1172],[-17600,-1237],[-17500,-1312],[-17400,-1391],[-17300,-1482],
  [-17200,-1578],[-17100,-1668],[-17037,-1721],[-17000,-1751],[-16896,-1833],
  [-16800,-1905],[-16700,-1976],[-16600,-2043],[-16500,-2107],[-16400,-2168],main[0]]
const lines=[branch,main,goods,siding,spur]
function railLevel(x,z){
  if(x< -17037)return 16.9+(x+17037)*.00312
  if(x< -16896)return 16.9+(x+17037)*.25/141
  if(x< -16300)return 17.15+(x+16896)*(base+800*.0014-17.15)/596
  return base+Math.max(0,-z-2450)*.008+Math.max(0,-x-15500)*.0014
}
export function gradeWitneyStation(){
  for(const line of lines)for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[X,Z]=line[i],dx=X-x,dz=Z-z
    const width=line===main&&x>=-15462&&x< -15284?17:5
    const pad=width+9
    gradeTerrain(Math.min(x,X)-pad,Math.min(z,Z)-pad,Math.max(x,X)+pad,Math.max(z,Z)+pad,(u,v,h)=>{
      const [a,b]=grid(u,v)
      const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)))
      const d=Math.hypot(a-x-t*dx,b-z-t*dz)
      if(d>pad||Math.abs(a+15058)<11||Math.abs(a+14870)<10||
        Math.abs(a+15618-.42*(b+2394))<7)return h
      if(line===branch&&(Math.abs(a+17911-.18*(b+1038))<4||Math.abs(a+16896-.95*(b+1833))<5))return h
      return h+(railLevel(a,b)-h)*Math.min(1,(pad-d)/9)
    })
  }
  gradeTerrain(crossA-62,crossB-55,crossA+90,crossB+78,(X,Z,h)=>{
    const [a,b]=grid(X,Z),u=a-crossA,v=b-crossB
    const x=u*tc+v*ts,z=v*tc-u*ts
    if(x< -60||x>100||Math.abs(x)<7)return h
    const weight=Math.min(1,(Math.abs(x)-7)/6,Math.max(0,(12-Math.abs(z))/9))
    return h+weight*Math.max(0,curbridgeCrown(x)-.22-h)
  })
}
function track(line){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[A,B]=line[i]
    const f=run(a,b,A,B),h=railLevel(a,b)-f.height,H=railLevel(A,B)-f.height
    const slope=Math.atan2(H-h,f.w),mid=(h+H)/2
    f.box(0,mid-.12,0,f.w+.22,.43,3.3,'#80776a',0,slope)
    const n=Math.round(f.w/.84)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n
      f.box((t-.5)*f.w,h+(H-h)*t+.11,0,.249,.118,2.58,'#524337')
    }
    for(const k of sides){
      f.box(0,mid+.22,k*.75,f.w+.04,.136,.085,'#594f48',0,slope)
      f.box(0,mid+.29,k*.75,f.w+.04,.026,.091,'#afa99e',0,slope)
    }
  }
}
// OS SP3508, c.1912. Picture Oxon POX0070155 (1905–11), east from
// Station Road bridge: the short canopy has alternating spear ends.
// The postcard hides most openings. Bay spacing, colours, the booking
// entrance and stair on the forecourt side are reconstructed.
function bookingHall(f,y){
  const hall=face(f,16.25,-9.32),rear=face(hall,0,-4.42,pi)
  const wall=material('wood','#cebb95'),paint=material('paint',light)
  const model=building(hall,{id:'witney/passenger-station',period:1912,
    source:'OS SP3508, POX0070155 (1905–11), Lens of Sutton 59141',
    inferred:'Timber colours, forecourt stair and bay spacing.',
    width:20,depth:4.42,eaves:y+5,base:y+1.2,wall})
  hall.block(0,-2.21,20,4.42)
  hall.box(0,y+.52,-2.21,20.06,1.4,4.48,brick)
  hall.box(0,y+3.1,-2.21,20-2*facingDepth,3.8,4.42-2*facingDepth,wall)
  pitch(hall,0,y+5,-2.21,20.36,4.83,1.55,slate,light)
  for(const side of [hall,rear]){
    const front=side===hall
    const e=model.elevation(front?'platform':'forecourt',side,{skin:true})
    for(let i=-4;i<=4;i++){
      const x=i*2.15
      if(i===0||front&&Math.abs(i)===3){
        e.door({id:'door-'+i,x,width:i?1.08:1.65,height:2.38,sill:y+1.22,
          paint:brown,trim:light,paired:!i,kind:'glazed'})
      }else e.opening({id:'sash-'+i,x,y:y+2.93,width:1.36,height:1.79,
        kind:'sash',lights:3,rows:4,bars:0,trim:paint,sill:paint})
    }
    weatherboard(e,{base:y+1.2,top:y+5})
    if(front)platformCanopy(e,{id:'awning',x:-.48,width:11.25,depth:5.26,eaves:y+4.53,
      rise:.68,base:y+1.2,columns:[-4.83,0,4.83],setback:1.46,roof:slate,
      paint:light,stripe:'#a47c55',timber:brown,edge:dark,name:'WITNEY'})
    for(const k of sides)side.box(k*9.91,y+3.07,.03,.17,3.85,.15,brown)
    side.box(0,y+4.96,.16,20.46,.16,.19,dark)
    side.sign('WITNEY',0,y+3.96,.083,2.52,.45,brown,light)
  }
  for(const k of sides){
    const end=model.elevation(k>0?'east':'west',face(hall,10*k,-2.21,k*pi/2),
      {width:4.42-2*facingDepth,skin:true})
    weatherboard(end,{base:y+1.2,top:y+5})
    for(const j of sides)end.beam(0,y+6.6,.24,j*2.53,y+4.97,.24,.158,light)
    end.box(0,y+6.53,.21,.118,.88,.118,brown)
    end.ball(0,y+7,.21,.11,.16,.11,light)
    end.opening({id:'sash',kind:'sash',x:0,y:y+2.98,width:1.4,height:1.74,
      lights:3,rows:4,bars:0,trim:paint,sill:paint})
  }
  for(const x of [-7,-2,6]){
    hall.box(x,y+6.14,-2.21,.8,3.13,.71,brick)
    hall.box(x,y+7.68,-2.21,.96,.2,.86,brick)
    for(const k of sides)hall.cyl(x+k*.21,y+8.05,-2.21,.113,.145,.62,'#774634',10)
  }
  for(let j=0;j<7;j++){
    const h=(7-j)*.175
    rear.box(0,y+h/2,.165+j*.33,2.5,h,.33,'#a59782')
  }
  // Return both rails into the timber newels on the seven existing
  // risers. The stair and its swept width coincide with stationDeck.
  const rail=retain(rear,'forecourt-stair')
  for(const k of sides){
    const x=k*1.25
    rear.obstacle(x,1.155,.07,2.31)
    for(const j of [0,3,6]){
      const z=.165+j*.33,top=y+(7-j)*.175+.94
      rail.box(x,top-.57,z,.108,1.24,.108,brown)
      rail.box(x,top+.061,z,.15,.081,.15,light)
    }
    for(const h of [.339,.869])rail.beam(x,y+1.225+h,.165,x,y+.175+h,2.145,.088,brown)
    for(let j=0;j<7;j++)rail.box(x,y+(7-j)*.0875-.12,(j+.5)*.33,.135,(7-j)*.175+.226,.332,brick)
  }
  path([rear.survey(0,2.24),rear.survey(0,6.77)],2.598,gravel)
}

// July 1956 view west (Museum of Thin Objects, Along the Fairford
// Branch): glazed returns above the brick locking room, a louvred
// gable, swept shelter roof and suspended lamp. Applied to the OS
// footprints. The later pagoda hut is not established for 1912.
function signalCabin(f,y){
  const box=face(f,39.5,-6.34)
  const wall=material('wood',light),masonry=material('brick',brick)
  const model=building(box,{id:'witney/signal-box',period:1912,
    source:'OS SP3508, Along the Fairford Branch, July 1956 view west',
    inferred:'Earlier paint and framing, locking room openings and stair.',
    width:7.84,depth:3.68,eaves:y+5.92,base:y+1.2,wall})
  box.block(0,-1.84,7.84,3.68)
  box.box(0,y+2.35,-1.84,7.84-2*facingDepth,2.3,3.68-2*facingDepth,masonry)
  box.box(0,y+4.71,-1.84,7.84-2*facingDepth,2.42,3.68-2*facingDepth,wall)
  pitch(box,0,y+5.92,-1.84,8.25,4.11,1.18,slate,light)
  for(const k of sides)for(const end of [false,true]){
    const side=end?face(box,k*3.92,-1.84,k*pi/2):face(box,0,k>0?0:-3.68,k>0?0:pi)
    const width=end?3.68-2*facingDepth:7.84
    const name=end?k>0?'east':'west':k>0?'track':'rear'
    const lower=model.elevation(name+'-base',side,{width,top:y+3.5,wall:masonry,skin:true})
    const upper=model.elevation(name,side,{width,base:y+3.5,skin:true})
    if(!end&&k>0)for(const j of sides)lower.opening({id:'vent-'+j,x:j*2.21,
      y:y+1.98,width:.43,height:1.18,kind:'fixed',lights:1,rows:3,bars:0})
    const bays=end?2:k>0?4:1
    for(let j=0;j<bays;j++)upper.opening({id:'glazing-'+j,x:(j-(bays-1)/2)*(end?1.59:1.89),
      y:y+4.77,width:end?1.43:1.71,height:1.81,kind:'fixed',lights:3,rows:3,bars:0})
    weatherboard(upper,{base:y+3.5,top:y+5.92,shade:'#b8aa91'})
    side.box(0,y+3.52,.051,width+.13,.16,.23,light)
    side.box(0,y+3.8,.055,width+.13,.12,.185,brown)
    if(end){
      for(let j=0;j<4;j++)side.box(0,y+6.12+j*.101,.034,.72,.067,.11,dark)
      for(const j of sides)side.beam(0,y+7.13,.228,j*2.16,y+5.92,.228,.14,light)
    }
  }
  box.sign('WITNEY',0,y+3.12,.09,2.23,.37,brown,light)
}

function waitingShelter(f,y){
  const s=face(f,63.6,6.47,pi)
  const wall=material('wood',light)
  const model=building(s,{id:'witney/down-shelter',period:1912,
    source:'OS SP3508, Lens of Sutton 59141, Along the Fairford Branch, July 1956',
    inferred:'Roof profile, bench, earlier lights and paint.',
    width:4.65,depth:1.38,base:y+1.2,eaves:y+4.02,wall})
  const front=model.elevation('platform',s)
  front.part('opening',{kind:'passage',x:0,width:4.35,height:2.82})
  s.footprint(0,-.69,4.65,1.38)
  s.box(0,y+2.61,-1.31,4.65,2.82,.14,wall)
  s.obstacle(0,-1.31,4.65,.14)
  const back=model.elevation('back',face(s,0,-1.38,pi))
  weatherboard(back,{base:y+1.2,top:y+4.02})
  for(const k of sides){
    const end=model.elevation(k>0?'west':'east',face(s,k*2.25,-.69,k*pi/2),{width:1.38})
    s.box(k*2.25,y+2.61,-.69,.15,2.82,1.38,wall)
    s.obstacle(k*2.25,-.69,.15,1.38)
    weatherboard(end,{base:y+1.2,top:y+4.02})
    s.box(k*2.25,y+2.61,.036,.16,2.82,.14,brown)
    s.beam(k*2.25,y+3.26,0,k*2.25,y+4.23,1.02,.119,brown)
  }
  s.box(0,y+1.67,-1,4.36,.14,.48,brown)
  s.obstacle(0,-1,4.36,.48)
  s.box(0,y+4.14,.03,5.04,.16,3.06,slate,0,0,-.116)
  s.box(0,y+4.22,1.52,5.09,.21,.12,light)
  s.beam(0,y+4.31,1.52,0,y+4.64,2.15,.071,iron)
  s.cyl(0,y+4.39,2.15,.034,.034,.53,dark,8)
  s.cyl(0,y+3.94,2.15,.25,.146,.38,'#efddb1',6)
  s.cyl(0,y+4.18,2.15,.075,.34,.139,iron,6)
}

function platforms(){
  const f=site(0,0,ox,oz,yaw),y=base-f.height
  for(const k of sides){
    const width=k===1?4.2:6.05
    f.box(47,y+.49,k*(3.72+width/2),95,1.28,width,'#705244')
    f.box(47,y+1.13,k*(3.72+width/2),95,.13,width,'#948877')
    for(let x=0;x<95;x++)f.box(x,y+1.21,k*3.91,.987,.11,.57,trim)
    for(const x of [7,46,83]){
      f.obstacle(x,k*6,.15,.15)
      f.cyl(x,y+2.94,k*6,.042,.082,3.58,iron,8)
      f.cyl(x,y+4.92,k*6,.274,.159,.43,'#f0dfb8',4)
      f.cyl(x,y+5.21,k*6,.048,.39,.19,dark,4)
    }
    const board=face(f,74,k*7,k>0?pi:0)
    for(const j of sides){
      board.box(j*2.21,y+2.32,0,.15,2.42,.15,light)
      board.obstacle(j*2.21,0,.15,.15)
    }
    board.sign('W I T N E Y',0,y+3.15,.089,5.12,.83,dark,light)
    for(const x of [54,k>0?69:62]){
      f.obstacle(x,k*6.4,3.14,.57)
      f.box(x,y+1.68,k*6.32,3.14,.11,.5,brown)
      for(const j of sides)f.box(x+j*1.17,y+1.47,k*6.32,.14,.48,.45,iron)
      for(let j=0;j<3;j++)f.box(x,y+1.91+j*.15,k*6.56,3.14,.119,.08,brown)
    }
  }
  bookingHall(f,y)
  signalCabin(f,y)
  waitingShelter(f,y)
  // POX0070155: continuous paling, enamel board and light-painted
  // water crane. The boom is parked clear of the running line.
  const fence=face(f,31,7.84,pi)
  for(const h of [1.58,2.24])fence.box(0,y+h,0,60,.097,.108,brown)
  for(let i=-150;i<=150;i++)fence.box(i*.2,y+1.87,0,.079,1.34,.093,light)
  fence.obstacle(0,0,60,.14)
  fence.sign('MAPLE & Co',24,y+2.06,.082,3.36,.72,light,dark)
  const crane=face(f,51,5.36)
  crane.obstacle(0,0,.43,.43)
  crane.cyl(0,y+3.03,0,.145,.229,3.7,light,12)
  for(const h of [1.47,4.12,4.65])crane.cyl(0,y+h,0,.239,.239,.143,brown,12)
  crane.ball(0,y+4.73,0,.257,.257,.257,light)
  crane.cyl(1.32,y+4.73,0,.115,.115,2.64,light,12,pi/2)
  crane.cyl(2.64,y+4.46,0,.14,.167,.73,dark,12)
  crane.beam(0,y+5.33,0,2.61,y+4.82,0,.053,iron)
  crane.cyl(0,y+5.09,0,.047,.074,.65,iron,8)
}

// Station Road's western fork climbs over the loop throat. Model the
// approach separately so the railway remains level beneath the girders.
const turn=1.94,c=Math.cos(turn),s=Math.sin(turn)
function deck(x){
  if(Math.abs(x)<=8)return 20.51
  const end=Math.sign(x)*75
  const ground=heightAt(...world(-15429+end*c,-2386.6+end*s))+.04
  return 20.51+(ground-20.51)*(Math.abs(x)-8)/67
}
// BM 285.6 ft (87.05 m OD) assumed on parapet. The OS hachures
// taper faster to the north-west. Infer girder span, bond and fences.
const crossA=-17037,crossB=-1721,angle=Math.atan(.83),tc=Math.cos(angle),ts=Math.sin(angle)
function curbridgeCrown(x){
  // The hosted terrain is streamed. Sample both bridges' landings
  // when the fine survey is available near the crossing.
  const top=22.08,end=x<0?-60:100
  if(Math.abs(x)<=7)return top
  const ground=heightAt(...world(crossA+tc*end,crossB+ts*end))+.04
  return top+(ground-top)*(Math.abs(x)-7)/(Math.abs(end)-7)
}
function curbridgeBridge(){
  const f=site(0,0,crossA,crossB,angle),top=curbridgeCrown(0)-f.height
  for(let j=-60;j<100;j++){
    const x=j+.5,y=curbridgeCrown(x)-f.height,r=Math.atan(curbridgeCrown(j+1)-curbridgeCrown(j))
    f.box(x,y-.16,0,1.025,.32,7.4,'#ad997a',0,r)
    for(const k of sides){
      if(Math.abs(x)<12){
        f.box(x,y+.34,k*3.5,1.025,1.14,.42,brick,0,r)
        f.box(x,y+.99,k*3.5,1.03,.16,.54,trim,0,r)
      }else{
        if(j%2===0)f.box(j,curbridgeCrown(j)-f.height+.32,k*3.55,.15,1.43,.15,'#635238')
        for(const dy of [.45,.87])f.box(x,y+dy,k*3.55,1.025,.11,.08,'#806848',0,r)
      }
    }
  }
  for(const k of sides){
    f.box(0,top-.39,k*3.54,14,.59,.26,iron)
    f.box(k*7.87,top-3.54,0,2.49,6.4,7.31,brick)
    f.box(k*7.87,top-.76,0,2.72,.24,7.54,trim)
    f.obstacle(20,k*3.55,160,.29)
  }
  // Short spans at the two OS water crossings. Opening sizes inferred.
  for(const [a,b,r,w] of [[-17911,-1038,-.58,10],[-16896,-1833,-.65,9]]){
    const pier=site(0,0,a,b,r),h=railLevel(a,b)-pier.height
    pier.box(0,h-.18,0,w,.36,3.8,dark)
    for(const k of sides){
      pier.box(k*(w/2-.6),h-2.21,0,1.3,3.73,4.44,brick)
      pier.box(k*(w/2-.6),h-.47,0,1.48,.21,4.61,trim)
      pier.box(0,h-.06,k*1.86,w,.57,.21,iron)
    }
  }
}
// OS SP3508. The siding separates Station Road from the shed.
// Inferred boarded crossings beyond the standing wagons. Leave
// the rail heads and the inside flangeways open to the running line.
const yardCrossings=[[3,11],[2,10.5]].map(([i,distance])=>{
  const [a,b]=spur[i],[A,B]=spur[i-1],span=Math.hypot(A-a,B-b)
  const u=(A-a)/span,v=(B-b)/span
  return {x:a+distance*u,z:b+distance*v,u,v}
})
function crossingHeight(a,b,z){
  const h=railLevel(a,b)+.304
  return h-Math.max(0,Math.abs(z)-1.38)*.113
}
function crossingBoards(){
  for(const {x,z,u,v} of yardCrossings){
    const f=run(x-u*7.6,z-v*7.6,x+u*7.6,z+v*7.6)
    const slope=Math.atan(-.008*v)
    for(const k of sides){
      for(let i=0;i<15;i++){
        const offset=k*(i<3?.108+i*.215:.94+(i-3)*.268)
        const h=crossingHeight(x-v*offset,z+u*offset,offset)
        const roll=Math.atan(.008*u+(Math.abs(offset)>1.38?k*.113:0))
        f.box(0,h-f.height-.063,offset,f.w,.126,i<3?.209:.261,brown,0,slope,roll)
      }
    }
  }
}
export function stationDeck(a,b){
  if(a> -15224&&a< -15177&&b> -2536&&b< -2490){
    for(const {x,z,u,v} of yardCrossings){
      const lateral=(b-z)*u-(a-x)*v
      if(Math.abs(lateral)<4&&Math.abs((a-x)*u+(b-z)*v)<7.6)return crossingHeight(a,b,lateral)
    }
  }
  if(a< -16940){
    const u=a-crossA,v=b-crossB,x=u*tc+v*ts
    if(x>=-60&&x<=100&&Math.abs(v*tc-u*ts)<=3.7)return curbridgeCrown(x)
    return null
  }
  if(a>ox-3&&a<ox+99&&Math.abs(b-oz)<24){
    const along=(a-ox)*Math.cos(yaw)+(b-oz)*Math.sin(yaw)
    const across=(b-oz)*Math.cos(yaw)-(a-ox)*Math.sin(yaw)
    const stair=-across-13.74
    if(Math.abs(along-16.25)<1.25&&stair>=0&&stair<2.31)return base+(7-Math.floor(stair/.33))*.175
    if(along>-.5&&along<94.5&&Math.abs(across)>=3.72&&across>=-9.77&&across<=7.92)return base+1.2
  }
  const u=a+15429,v=b+2386.6
  if(Math.abs(u)>35||Math.abs(v)>78)return null
  const x=c*u+s*v
  if(Math.abs(x)>75||Math.abs(c*v-s*u)>4.56)return null
  return deck(x)
}
function roadBridge(){
  const f=site(0,0,-15429,-2386.6,turn)
  for(let j=-75;j<75;j++){
    const x=j+.5,y=deck(x)-f.height,r=Math.atan(deck(j+1)-deck(j))
    const depth=Math.abs(x)>8?7:.63
    f.box(x,y-depth/2-.11,0,1.015,depth,9.26,brick)
    f.box(x,y-.103,0,1.026,.206,9.31,'#aa977d',0,r)
    for(const k of sides){
      f.box(x,y+.51,k*4.41,1.017,1.18,.41,brick)
      f.box(x,y+1.14,k*4.41,1.026,.162,.54,trim,0,r)
    }
  }
  for(const k of sides){
    f.box(0,deck(0)-f.height-.47,k*4.59,17,.87,.21,dark)
    f.obstacle(0,4.41*k,150,.45)
    for(let i=-8;i<=8;i++)f.box(i,deck(0)-f.height-.47,k*4.73,.073,.92,.087,iron)
  }
  const river=run(-15082,-2334.5,-15037,-2317.7)
  for(const k of sides){
    river.box(0,base-river.height-.31,k*1.78,river.w,.86,.34,dark)
    for(let i=-23;i<=23;i+=2)river.box(i,base-river.height-.28,k*1.99,.12,.91,.15,iron)
  }
}

function depot(){
  parcel([[-15318,-2689],[-15298,-2694],[-15121,-2451],[-15205,-2440],[-15252,-2525]],gravel)
  witneyGoods()
  crossingBoards()
  // Cattle dock on the north-west stub, low timber loading pens.
  const pens=run(-15295.5,-2657.7,-15285.8,-2646.3)
  pens.box(0,.42,0,15,1.23,6.5,brick)
  pens.box(0,1.06,0,15.21,.15,6.58,trim)
  pens.block(0,0,15,6.5)
  for(const k of sides){
    for(let i=-7;i<=7;i+=2)pens.box(i,1.73,3*k,.16,1.51,.16,brown)
    for(const h of [1.42,1.85,2.29])pens.box(0,h,3*k,14.2,.122,.085,brown)
  }
  for(const i of [-7,0,7])for(const h of [1.42,1.85,2.29])pens.box(i,h,0,.1,.122,6,brown)
  // The short loading spur climbs towards its stop. Put both axles
  // on the rail heads, leaving room for the paired buffers.
  const [a,b]=spur.at(-2),[A,B]=spur.at(-1),line=run(a,b,A,B)
  const start=railLevel(a,b),grade=(railLevel(A,B)-start)/line.w
  const slope=Math.atan(grade)
  for(const distance of [6,12.84,19.68]){
    const wagon=face(line,distance-line.w/2,0)
    const y=start+grade*distance-line.height+.303
    wagon.box(0,y+.87,0,5.92,.29,2.39,brown,0,slope)
    for(const k of sides){
      const axle=y+.479+grade*1.69*k
      wagon.cyl(k*1.69,axle,0,.084,.084,2.03,iron,8,0,pi/2)
      for(const j of sides){
        wagon.cyl(1.69*k,axle,j*.75,.479,.479,.144,iron,14,0,pi/2)
        wagon.box(3.15*k,y+.84+grade*3.15*k,j*.88,.41,.16,.16,iron)
        wagon.cyl(3.355*k,y+.84+grade*3.355*k,j*.88,.19,.19,.09,iron,10,pi/2)
      }
      for(let i=0;i<5;i++){
        wagon.box(0,y+1.12+.19*i,k*1.14,5.86,.176,.119,'#635247',0,slope)
        wagon.box(2.89*k,y+1.12+.19*i+grade*2.89*k,0,.11,.176,2.26,'#635247')
      }
      for(let i=-2;i<=2;i++)wagon.box(i*1.33,y+1.5+grade*i*1.33,k*1.21,.097,1.12,.052,iron)
    }
    if(distance===6){
      for(const k of sides){
        for(const u of [-1.91,-.65,.61])blanketBale(wagon,u,y+1.01+grade*u,k*.53)
        blanketBale(wagon,-1.29,y+1.89-grade*1.29,k*.53)
      }
    }
    wagon.obstacle(0,0,6.76,2.41)
  }
}

export function witneyStation(){
  // OS XXXI.12. The single line spans Emma's Dike on the skew.
  // Infer short girders and masonry seats from the bank separation.
  const crossing=site(0,0,-15618,-2394.48,-.04)
  const y=railLevel(-15618,-2394.48)-crossing.height
  crossing.box(0,y-.36,0,15.5,.43,3.87,dark)
  for(const k of sides){
    crossing.box(k*6.42,y-1.54,0,2.82,2.31,5.58,brick)
    crossing.box(k*6.42,y-.65,0,3.05,.25,5.82,trim)
    crossing.box(0,y-.06,k*1.86,15.4,.91,.15,iron)
    for(const h of [-.48,.41])crossing.box(0,y+h,k*1.86,15.56,.1,.31,dark)
  }
  const fork=main.slice(0,8),join=main.slice(12)
  track(branch)
  curbridgeBridge()
  track(fork)
  for(const k of sides)track([fork.at(-1),[-15465,-2390.7+1.94*k],[-15415,-2385+1.94*k],
    [-15319,-2374+1.94*k],join[0]])
  track(join)
  for(const line of [goods,siding,spur])track(line)
  platforms()
  roadBridge()
  depot()
  path([[-15384,-2460],[-15400,-2432],[-15403,-2406],[-15381,-2402]],5.3)
}
