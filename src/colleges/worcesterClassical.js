import {columnRow} from '../architecture/classical/completeOrder.js'
import {Color} from 'three'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {placed} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,stack} from '../architecture/range.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {vaultedWalk} from '../architecture/masonry/cloister.js'
import {facingDepth as skin} from '../core/facade.js'
import {vault,surround} from './houseStone.js'

// 1909. VCH Worcester College ground plan (also reproduced in Aston Rowant,
// Worcester Col Buildings, "Worcester College Plan") against OS north.
// HE 1184311: weathered Headington, before synthetic and Clipsham refacings.
// EA DSM fixes ridge envelopes, not the later attic over Clarke's range.
const source='VCH Oxford III, Worcester College, plan and Buildings; HE 1184311; OS north; EA DSM'
const ash=material('ashlar','#c4b498'),dress='#dfceb1',shade='#ac997e',roof='#646360'
const iron='#353a38',oak='#493327',base=-3.25,top=14.45
function record(f,name,width,depth,eaves,rise,inferred,joins){
  return building(f,{id:'worcester-college/'+name,width,depth,eaves,wall:ash,base,period:1909,
    roof:{rise,material:roof},source,inferred,joins})
}

function light(f,id,x,b,width,height,rows,round=false,lights=3){
  f.opening({id,kind:round?'fan':'sash',x,y:b+height/2,width,height,rows,lights})
  if(round)surround(f,x,b,b+height-width/2,width/2,width/2,false,0,.13)
}

function cornice(f,h){
  for(const [y,t,d,c] of [[-.79,.13,.16,dress],[-.46,.14,.27,shade],[-.31,.17,.55,dress],
    [-.16,.13,.61,dress],[.07,.35,.29,ash],[.29,.12,.35,dress]])
    f.box(0,h+y,d/2-.085,f.w+2*(d-.085),t,d,c)
  const n=Math.round(f.w/.64)
  for(let i=0;i<n;i++)f.box(((i+.5)/n-.5)*f.w,h-.57,.136,.19,.23,.34,dress)
}
function pediment(f,w,h,r){
  f.gable(0,h,-.16,.75,r,w,ash,pi/2)
  f.box(0,h,.14,w+.55,.16,.78,dress)
  for(const k of sides){
    f.beam(0,h+r,.23,k*(w/2+.18),h-.04,.23,.29,dress)
    f.beam(0,h+r-.23,.215,k*(w/2-.43),h,.215,.105,shade)
  }
}
function swag(f,x,y,w,fall,z){
  for(let i=0;i<=16;i++){
    const t=i/16,s=Math.sin(t*pi)
    f.ball(x+(t-.5)*w,y-fall*s,z,.055+w/32,.074+.052*s,.103,dress)
  }
}

// POX0638386 and VCH. Nine groined bays, open at both ends. The walk
// has three doors on its east side, each belonging to the room behind.
function library(s){
  const f=face(s,-6,0,-pi/2),m=record(f,'library',36,6.25,top,2.66,
    'Vault section, pilaster profiles and roof pitch; central three lights project as a group')
  const walk=m.elevation('loggia',f,{top:5.26})
  const leaf=1.02,step=(36-2*leaf)/9,xs=Array.from({length:10},(_,i)=>(i-4.5)*step)
  const plan=vaultedWalk(walk,{xs,zs:[-5.28,-leaf],runs:[{from:[0,0],to:[8,0]}],
    spring:3.28,rise:1.44,top:5.26,leaf,pier:1.02,colour:ash,trim:dress,base,
    edge:({k})=>k===2?'wall':'arcade'})
  for(const {x,i} of plan.cells){
    walk.part('arch-'+i,{kind:'arch',x,y:2.36,width:step-leaf,height:4.72,z:-leaf/2,depth:leaf})
    walk.box(x,4.78,.041,.26,.39,.145,dress)
  }
  f.footprint(0,-3.125,36,6.25)
  f.box(0,(5.26+top)/2,-(6.25+skin)/2,36,top-5.26,6.25-skin,ash)
  // Project the central lights with their backing and returns, leaving
  // the sash planes recessed equally on either side of the break.
  for(const k of [-1,0,1]){
    const w=k?(36-3*step)/2:3*step,x=k*(18-w/2),z=k?0:.33
    const g=m.elevation(['north','centre','south'][k+1],face(f,x,z),{width:w,skin:true,base:5.26})
    if(z)g.box(0,(top+5.26)/2,-skin-z/2,w,top-5.26,z,ash)
    for(let j=-1;j<=1;j++){
      const u=(k*3+j)*step-x
      light(g,'reading-'+(4+k*3+j),u,6.52,1.85,k?4.67:5.49,8,!k)
      g.box(u,6.34,.061,2.17,.19,.34,dress)
      if(k)g.box(u,11.37,.072,2.16,.18,.32,dress)
    }
    if(!k){
      for(const i of [-1.5,-.5,.5,1.5]){
        g.box(step*i,9.43,.085,.59,8.05,.225,ash)
        for(const y of [5.71,13.29,13.54])g.box(step*i,y,.14,.83,.18,.35,dress)
      }
      pediment(g,w+.67,top+.24,2.64)
      // The west tympanum in POX0638386 has a wreath, not a second dial.
      for(let j=0;j<22;j++){
        const a=j*pi/11
        g.ball(.691*Math.sin(a),top+1.39+.691*Math.cos(a),.24,.16,.155,.105,dress)
      }
    }
    g.box(0,5.37,.065,w,.27,.49,dress)
    cornice(g,top)
  }
  roofPlanes(f,{wings:[{width:36,depth:6.25,z:-3.125,y:top,rise:2.66,hip:3.02}],colour:roof})
}

function clock(f){
  const h=top+.28
  f.box(0,h+1.12,-.28,10.5,2.28,.61,ash)
  for(const k of sides){
    for(const x of [1.61,3.14])f.box(k*x,h+1.14,.073,.46,2.28,.24,dress)
    f.box(k*4.36,h+2.23,.02,2.06,.18,.34,dress)
  }
  pediment(f,7.14,h+2.29,1.34)
  for(const [r,c,z] of [[1.09,dress,.07],[.93,'#514639',.16]])f.cyl(0,h+1.12,z,r,r,.14,c,36,0,pi/2)
  const quad=mouldings(f,220),gold=new Color('#f7e2a9')
  function stroke(a,r,R,w){
    const point=(d,u)=>[d*Math.sin(a)+u*Math.cos(a),h+1.12+d*Math.cos(a)-u*Math.sin(a),.255]
    quad(gold,point(r,-w),point(R,-w),point(R,w),point(r,w))
  }
  for(let i=0;i<12;i++)stroke(i*pi/6,.645,.854,.052)
  stroke(-1.39,-.09,.752,.069)
  stroke(-.55,-.09,.556,.084)
}

function gate(s){
  const g=face(s,6,0,pi/2),m=record(g,'gate',14.4,5.75,top,2.29,
    'Vault and clock profiles; porter’s room on north, stair well on south behind closed doors',
    [{to:'worcester-college/chapel',straight:true,step:11.5}])
  const r=1.59,spring=3.03,head=5.26,depth=6.72
  const entry=m.elevation('front',g,{skin:true}),back=m.elevation('loggia',face(g,0,-depth,pi),{skin:true,top:head})
  // Cut right through both skins. The barrel itself closes the haunches.
  for(const f of [entry,back]){
    f.cut(0,(head+base)/2,r*2,head-base)
    f.part('passage',{kind:'arch',x:0,y:(spring+r)/2,width:r*2,height:spring+r,depth})
  }
  vault(entry,0,spring,r,r,head,depth)
  surround(back,0,0,spring,r,r,false,0,.18)
  g.box(0,(top+head)/2,-(5.75+skin)/2,14.4,top-head,5.75-skin,ash)
  for(const k of sides){
    const w=7.2-r,x=k*(r+w/2)
    g.box(x+k*skin/2,(head+base)/2,-depth/2,w-skin,head-base,depth-2*skin,ash)
    g.obstacle(x,-depth/2,w,depth)
    g.footprint(x,-5.75/2,w,5.75)
    const side=m.elevation(k===1?'porter':'stair',face(g,k*r,-depth/2,-k*pi/2),{width:depth-2*skin,top:head,skin:true})
    side.door({id:'inner',x:0,width:1.18,height:2.42,sill:.24,paint:oak})
    light(entry,'lodge-'+k,k*4.66,1.07,1.56,2.96,4,true)
  }
  for(const i of [-1,0,1]){
    light(entry,'lobby-'+i,i*4.66,5.93,1.66,3.79,6)
    light(entry,'upper-'+i,i*4.66,10.71,1.66,1.43,2)
  }
  entry.box(0,5.44,.06,14.4,.29,.45,dress)
  cornice(entry,top)
  clock(entry)
  roofPlanes(g,{wings:[{width:14.4,depth:5.75,y:top,z:-2.875,hip:2.59,rise:2.29}],colour:roof})
}

export function worcesterClassical(s){
  library(s)
  gate(s)
  for(const k of sides)wing(s,k)
  forecourt(s)
  north(s)
  lodge(s)
}

// Aston Rowant plate "Worcester College Main Block – Hall left & Chapel
// right". The festoons hang ABOVE the arch; a blind roundel separates the
// keystone from the attic. Both low flanking lights end under one lintel
// per pair of columns; keep the glass back behind the four shaft axes.
function palladian(f){
  const axes=[-3.11,-1.18,1.18,3.11],sill=4.4,bearing=8.67
  f.part('venetian',{kind:'window',x:0,y:6.7,width:6.96,height:6.92,depth:.67})
  f.box(0,3.38,.165,6.94,.21,.57,dress)
  f.box(0,sill-.104,.215,6.94,.208,.75,dress)
  for(const x of axes)f.box(x,3.84,.171,.6,.86,.59,ash)
  for(let i=0;i<3;i++){
    const a=axes[i],d=axes[i+1]-a,n=i===1?8:6
    for(let j=0;j<n;j++){
      const x=a+.3+(j+.5)*(d-.6)/n
      f.cyl(x,3.85,.27,.049,.081,.78,dress,7)
      f.cyl(x,3.73,.27,.093,.093,.123,dress,7)
    }
  }
  columnRow(f,axes.map(x=>({x,z:.247})),{base:sill,bearing,radius:.184,order:'ionic',colour:'#c9b997',trim:dress})
  light(f,'east-centre',0,sill,1.89,bearing-sill+.945,6,true)
  for(const k of sides){
    light(f,'east-side-'+k,k*2.145,sill,1.42,bearing-sill-.065,6,false,2)
    f.box(k*2.145,bearing+.163,.201,2.52,.326,.69,ash)
    f.box(k*2.145,bearing+.379,.21,2.63,.116,.75,dress)
    swag(f,k*1.3,10.16,1.84,.43,.078)
  }
  f.cyl(0,10.57,.02,.736,.736,.155,dress,28,0,pi/2)
  f.cyl(0,10.57,.078,.619,.619,.071,shade,28,0,pi/2)
  f.box(0,9.83,.095,.28,.4,.27,dress)
  light(f,'attic',0,11.72,1.88,1.38,2)
  f.box(0,13.22,.06,2.28,.15,.28,dress)
}

function wing(s,k){
  const f=face(s,17.5,12.6*k,pi/2),w=10.8,d=17.25
  const m=record(f,k<0?'chapel':'hall',w,d,top,1.86,
    'Outer walls blind below attics; inferred glazing divisions and west door offset from plan',
    k===1?[{to:'worcester-college/gate',straight:true,step:-11.5}]:undefined)
  const end=m.elevation('front',f,{skin:true})
  const rear=m.elevation('loggia',face(f,0,-18.22,pi),{skin:true,top:5.26})
  f.box(0,(top+base)/2,-d/2,w-2*skin,top-base,d-2*skin,ash)
  f.box(0,(5.26+base)/2,-d-.485+skin,w,5.26-base,.97,ash)
  f.box(0,(top+5.26)/2,-d+skin/2,w,top-5.26,skin,ash)
  f.block(0,-d/2,w,d)
  f.obstacle(0,-d-.485,w,.97)
  rear.door({id:'ceremonial',x:-k*.91,width:2.16,height:3.41,paired:true,paint:oak})
  for(const j of sides)rear.box(-k*.91+j*1.29,1.81,.089,.29,3.62,.34,dress)
  rear.box(-k*.91,3.74,.105,3.14,.285,.43,dress)
  palladian(end)
  cornice(end,top)
  end.box(0,3.04,.057,w,.25,.29,dress)
  for(const j of sides){
    const inner=j!==k,side=m.elevation(inner?'court':'outer',face(f,-j*w/2,-d/2,-j*pi/2),
      {skin:true,width:d-2*skin})
    for(const i of [-1,0,1]){
      const x=i*3.42+j*2.875
      if(inner)light(side,'court-'+i,x,4.4,1.87,4.32,6)
      light(side,'attic-'+i,x,11.72,1.66,1.38,2)
    }
    cornice(side,top)
    side.box(0,3.04,.057,side.w,.25,.29,dress)
  }
  roofPlanes(f,{wings:[{width:d,depth:w,z:-d/2,yaw:pi/2,y:top,rise:1.86,hip:4.97}],colour:roof})
}

// The comparatively low straight 1870 railings in the black-and-white
// plate, removed 1937. Leave both leaves open against the court.
function forecourt(s){
  const f=placed(s,17.42,0,pi/2,.9)
  function bars(g,width,n){
    for(let i=0;i<=n;i++){
      const x=width*(i/n-.5)
      g.box(x,1.52,0,.035,2.94,.046,iron)
      g.cyl(x,3.02,0,.008,.071,.205,iron,5)
      if(i%2===0)g.ball(x,2.43,0,.062,.096,.061,iron)
    }
    for(const y of [.24,1.03,2.61])g.box(0,y,0,width,.068,.064,iron)
  }
  for(const k of sides){
    const fence=face(f,k*4.425,0)
    fence.box(0,-.22,0,5.55,.71,.37,ash)
    fence.block(0,0,5.55,.37)
    bars(fence,5.55,27)
    const leaf=face(f,k*1.65,-.825,pi/2)
    bars(leaf,1.65,8)
    leaf.block(0,0,1.65,.105,false)
    f.cyl(k*1.65,1.56,0,.081,.094,3.16,iron,8)
    f.ball(k*1.65,3.2,0,.136,.15,.136,dress)
  }
}

// OHC POX0594050 (west) and POX0638386 (east, 1910). Plan from west
// 8 + 3 + 8 openings; ground-floor stairs 3, 8, 14, 19. Under the
// pediment, three flat hoods replace the eight plain sashes either side.
const terraceTop=12.4
function stackRoof(f,w,d,rise,hip,axes){
  const openings=axes.map(x=>{
    const z=-d/2
    stack(f,x,terraceTop+rise-.44,z,4,ash)
    return {plan:roofFootprint({x,z,width:1.722,depth:.736}),apron:.13,upstand:.15}
  })
  roofPlanes(f,{wings:[{width:w,depth:d,y:terraceTop,rise,z:-d/2,hip}],colour:roof,openings})
}
function hood(f,x,y,w=1.82){
  f.box(x,y,.089,w,.155,.277,ash)
  f.box(x,y+.139,.134,w+.19,.121,.375,dress)
  for(const k of sides)f.box(x+k*(w/2-.147),y-.179,.084,.153,.205,.248,shade)
}
function rooms(f,x,i,grand=false){
  light(f,'middle-'+i,x,5.28,1.33,2.29,4)
  light(f,'upper-'+i,x,8.89,1.34,2.25,4)
  if(grand)hood(f,x,7.7)
  else{
    f.box(x,11.26,.05,1.76,.13,.22,dress)
    for(const k of sides)f.box(x+k*.8,9.78,.025,.128,2.98,.131,ash)
    f.box(x,8.46,.026,1.52,.23,.14,dress)
  }
}
function north(s){
  const f=face(s,-33.55,-20),w=55.1,d=10.3,h=terraceTop
  const m=record(f,'north',w,d,h,2.77,
    'North rear subdivisions, downpipes and stack offsets estimated; omit 1926 attic')
  f.box(0,(h+base)/2,-d/2,w,h-base,d-2*skin,ash)
  f.block(0,-d/2,w,d)
  const rear=m.elevation('yard',face(f,0,-d,pi),{skin:true})
  const step=w/19
  for(const k of [-1,0,1]){
    const count=k?8:3,a=k*5.5,offset=k?0:.4,span=count*step
    const g=m.elevation(['eaton','centre','clarke'][k+1],face(f,a*step,offset),{width:span,skin:true})
    if(offset){
      g.box(0,(h+base)/2,-skin-offset/2,span,h-base,offset,ash)
      g.block(0,-offset/2,span,offset)
      pediment(g,span+.35,h+.27,1.88)
    }
    // POX0010292: each sash stands at the back of a deeper blind
    // arcade. The fanlight glazing springs below the masonry arch.
    const reach=.256,r=1.13,pier=(step-2*r)/2
    const axes=Array.from({length:count},(_,j)=>({x:(j-(count-1)/2)*step,z:reach}))
    repeatRelief(g,axes,bay=>vault(bay,0,3.03,r,r,4.54,reach))
    g.obstacle(0,reach/2,span,reach)
    for(const [j,{x}] of axes.entries()){
      const i=a+j-(count-1)/2+10
      for(const hand of sides){
        const v=x+hand*(r+pier/2)
        g.box(v,(4.54+base)/2,reach/2,pier,4.54-base,reach,ash)
        g.box(v,3.03,.141,pier,.128,.36,dress)
      }
      if([3,8,14,19].includes(i)){
        g.door({id:'stair-'+i,x,width:1.42,height:2.85,fanlight:'round',fanHeight:.83,sill:.055,paint:oak})
        surround(g,x,0,2.99,.798,.798,false,0,.204)
      }else light(g,'lower-'+i,x,1.08,1.38,2.63,4,true)
      rooms(g,x,i,!k)
      g.box(x,4.26,.279,.214,.347,.155,dress)
    }
    g.box(0,4.62,.133,span,.215,.51,dress)
    g.course({y:.46,height:.13,depth:.21,z:.203,material:dress})
    cornice(g,h)
  }
  for(const k of sides)for(const i of [2.5,6.5]){
    const x=k*i*step
    f.cyl(x,8.08,.201,.061,.081,7.21,iron,8)
    f.cyl(x,2.24,.426,.061,.081,4.62,iron,8)
    f.beam(x,4.54,.426,x,4.84,.201,.14,iron)
    f.cyl(x,11.59,.208,.159,.084,.31,iron,8)
  }
  for(let i=0;i<19;i++){
    const x=(i-9)*step
    // The raised kitchen gable reaches the first two middle sills.
    // The stable link further east only masks the ground floor.
    const east=-33.55-x
    if(east< -54.96)light(rear,'upper-'+i,x,8.89,1.34,2.25,4)
    else rooms(rear,x,i)
    if((east> -54.96&&east< -43.85)||east> -36)
      light(rear,'yard-'+i,x,.98,1.3,2.17,4)
  }
  rear.box(0,4.62,.046,w,.19,.29,dress)
  cornice(rear,h)
  stackRoof(f,w,d,2.77,3.23,[-22.4,-14.5,-6.4,6.4,14.5,22.4])
}

// Keene's garden stair climbs from the cellar level to the floor of
// the raised terrace. Two flights meet a shared landing above the
// basement door. The upper arch embraces three separate openings.
// Hugh Chevallier, Geograph 4062637; POX0594050 for south return.
function stair(f){
  const low=-2.35,landing=.09,run=2.38,n=13,tread=run/n
  f.part('garden-stair',{kind:'stair',x:0,y:(landing+low)/2,z:1.61,width:6.84,depth:3.22,height:landing-low})
  f.box(0,landing-.14,1.6,2.1,.28,3.2,ash)
  f.block(0,1.6,2.1,3.2)
  for(const k of sides){
    for(let j=0;j<n;j++){
      const y=landing-(j+1)*(landing-low)/n,x=k*(1.05+(j+.5)*tread)
      f.box(x,(base+y)/2,1.61,tread,y-base,3.22,ash)
      f.box(x,y-.034,1.615,tread+.039,.069,3.25,dress)
      f.box(x,y+.394,3.13,.04,.978,.04,iron)
    }
    f.beam(k*1.05,landing+.89,3.13,k*3.43,low+.89,3.13,.082,iron)
    f.block(k*2.24,1.61,run,3.22)
  }
  f.box(0,landing+.89,3.13,2.14,.079,.079,iron)
  for(let j=-6;j<=6;j++)f.box(j*.166,landing+.444,3.13,.035,.89,.035,iron)
}
function lodge(s){
  const f=face(s,-73.8,-25.95,-pi/2),w=20.1,d=12.7,h=terraceTop
  const m=record(f,'provost',w,d,h,2.23,
    'Garden stair geometry, buried lower rooms, east return and stacks inferred')
  f.box(0,(base+h)/2,-d/2,w-2*skin,h-base,d-2*skin,ash)
  f.block(0,-d/2,w,d)
  const g=m.elevation('garden',f,{skin:true})
  for(const k of sides){
    const x=k*6.91
    rooms(g,x,k,true)
    light(g,'parlour-'+k,x,.58,1.46,2.91,5)
    light(g,'basement-'+k,x,-1.9,1.4,1.39,2)
    hood(g,x,3.61)
    const end=m.elevation(k===1?'quad':'north',face(f,k*w/2,-d/2,k*pi/2),{width:d-2*skin,skin:true})
    for(let i=-1;i<=1;i++){
      const u=i*3.81
      rooms(end,u,i,true)
      light(end,'lower-'+i,u,.58,1.49,2.91,5)
      hood(end,u,3.61)
      light(end,'basement-'+i,u,-1.9,1.4,1.39,2)
    }
    end.box(0,4.62,.047,end.w,.215,.351,dress)
    end.box(0,.14,.077,end.w,.173,.365,dress)
    cornice(end,h)
  }
  const rear=m.elevation('terrace',face(f,0,-d,pi),{skin:true})
  rear.door({id:'quad-door',x:-8.14,width:1.71,height:3.28,paired:true,paint:oak})
  rooms(rear,-8.14,0,true)
  // The kitchen meets this return below the landing sashes.
  for(const x of [6.31,8.47])light(rear,'landing-'+x,x,5.28,1.03,2.29,4,false,2)
  cornice(rear,h)
  g.door({id:'garden-door',x:0,width:1.48,height:3.27,paired:true,paint:oak})
  g.door({id:'cellar',x:0,sill:-2.35,width:1.17,height:2.07,paint:oak})
  hood(g,0,3.61)
  for(const k of sides){
    light(g,'vestibule-'+k,k*1.73,.44,.88,2.67,4,false,2)
    light(g,'side-'+k,k*1.73,5.14,.88,2.41,4,false,2)
    light(g,'arch-side-'+k,k*1.44,8.85,.71,1.57,3,false,2)
    g.box(k*3.09,2.24,.135,1.13,4.49,.32,ash)
    for(let i=0;i<9;i++)g.box(k*3.09,.25+i*.5,.295,1.18,.46,.181,ash)
    g.box(k*3.09,4.55,.184,1.46,.38,.819,dress)
    g.box(k*3.09,8.64,.135,1.52,.24,.81,dress)
  }
  columnRow(g,sides.map(k=>({x:k*3.09,z:.224})),{base:4.74,bearing:8.52,radius:.213,
    order:'ionic',colour:'#c9b997',trim:dress})
  light(g,'saloon',0,5.14,1.38,2.41,4)
  light(g,'arch-centre',0,8.85,1.37,2.17,4)
  surround(g,0,8.68,8.68,2.54,2.54,false,.03,.31)
  swag(g,0,8.45,1.93,.437,.076)
  g.box(0,4.62,.047,w,.215,.351,dress)
  g.course({y:.14,height:.18,depth:.36,z:.08,material:dress})
  cornice(g,h)
  pediment(g,8.43,h+.24,1.86)
  stair(g)
  stackRoof(f,w,d,2.23,4.51,[-5,5])
}
