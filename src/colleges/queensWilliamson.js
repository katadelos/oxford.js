import {Color} from 'three'
import {profile,course} from '../architecture/geometry/moulding.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {pediment} from '../architecture/classical/portico.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {balustrade} from '../architecture/circulation/stairs.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run,pi,gradedSill} from '../architecture/range.js'
import {facingDepth} from '../core/facade.js'

const stone=material('ashlar','#c5af8d'),depth=12.38,eaves=11.49
const inner=28.44,centre=-1.69

const dress=new Color('#d7c5a6'),ash=new Color('#c5af8d'),iron=new Color('#56524d')
const paint=material('paint','#594439'),cream=material('paint','#dfd6bd')
const string=profile(-.035,0,.004).projection(.148).fillet(.034).ovolo(.059,.056)
  .projection(.047).fillet(.105).weather(.201,.055).points
const cornice=profile(-.045,0,.004).projection(.15).astragal(.027).fillet(.042)
  .cymaReversa(.079,.057).projection(.097).drip(.042,.025).fillet(.105)
  .line(-.041,.012).ovolo(.057,.066).fillet(.045).weather(.31,.049).points
const courtPitch=inner/11
const courtRows=[[2.13,2.024],[5.86,2.137],[9.487,1.553]]
const laneRows=[[2.23,2.332],[5.943,1.958],[9.48,1.457]]

function casing(f,x,y,w,h,projection=0){
  const draw=mouldings(f,185),a=w/2+.006,top=y+h/2,b=y-h/2
  const edge=[[0,-.034],[0,.047],[.031,.079],[.061,.079],[.061,.061],[.094,.061],
    [.115,.089],[.147,.089],[.147,-.005]]
  section([[x-a,b],[x-a,top],[x+a,top],[x+a,b]],edge.map(([d,z])=>[d,z+projection]),
    (...p)=>draw(dress,...p))
  course(f,dress,[[x-a-.169,b-.14,projection],[x+a+.169,b-.14,projection]],string.map(([d,v])=>[d,.57*v]))
}

function guard(f){
  const draw=mouldings(f,185)
  for(let j=-3;j<=3;j++){
    const x=j*.147,top=1.553
    section([[x,0],[x,top]],[[-.014,0],[-.014,.031],[.014,.031],[.014,0]],(...p)=>draw(iron,...p))
    draw(iron,[x-.026,top,.027],[x,top+.074,.027],[x+.026,top,.027])
  }
  draw(iron,[-.62,1.429,.041],[.62,1.429,.041],[.62,1.48,.041],[-.62,1.48,.041])
}

// The former loggia has a stair at either end and one in the centre.
// POX0411004 shows the two taller lower registers and a low top sash.
function innerBay(f,i){
  const x=i*courtPitch
  for(const [j,[y,h]] of courtRows.entries()){
    if(j===0&&i%5===0){
      const sill=gradedSill(f,x,1.9,.326,.753)
      f.door({id:'stair-'+(i+6),x,width:1.202,height:3.198-sill,sill,fanlight:'square',fanHeight:.311})
      casing(f,x,(sill+3.528)/2,1.395,3.528-sill,.047)
      pediment(f,{x,y:3.751,z:.273,width:2.183,rise:.411,depth:.303})
      for(const k of [0,1])f.box(x,sill-.273+k*.157,.491-.149*k,1.898-k*.173,.164,.96-.298*k,stone)
      continue
    }
    f.opening({id:'sash-'+j+'-'+(i+6),x,y,width:1.211,height:h,kind:'sash',lights:3,rows:j===2?4:6,trim:cream})
    casing(f,x,y,1.211,h)
    if(j!==2){
      const head=y+h/2+.153
      course(f,dress,[[x-.849,head,0],[x+.849,head,0]],string)
      f.box(x,y-h/2-.364,.029,1.409,.476,.069,stone)
    }
    if(j===0)f.opening({id:'cellar-'+(i+6),x,y:.232,width:.505,height:.396,kind:'fixed',lights:3,rows:1,trim:cream})
  }
}

function innerRange(f){
  for(let i=-5;i<=5;i++)innerBay(f,i)
  for(const [y,p] of [[3.613,string],[7.263,string],[11.085,cornice]])
    course(f,dress,[[-inner/2,y,0],[inner/2,y,0]],p,{range:900})
  for(const k of [-1,1]){
    const x=k*2.5*courtPitch
    downpipe(f,{path:[[x,10.751,.102],[x,7.75,.102],[x,7.58,.282],[x,7.15,.282],[x,6.961,.102],
      [x,4.025,.102],[x,3.891,.282],[x,3.496,.282],[x,3.35,.102],[x,.431,.102],[x,.308,.258]]})
  }
  // Short pierced panels below the dormers with broad stone dies.
  for(let i=-5;i<=5;i++){
    const x=i*courtPitch
    balustrade(f,{path:[[x-.738,11.53,-.117],[x+.738,11.53,-.117]],height:.631,spacing:.284})
  }
  for(let i=0;i<=11;i++){
    const w=(courtPitch-1.47)*(i===0||i===11?.5:1)
    const x=(i-5.5)*courtPitch+(i===0?w/2:i===11?-w/2:0)
    f.box(x,11.847,-.112,w,.728,.322,stone)
  }
  f.box(0,12.245,-.103,inner,.136,.392,stone)
}

// Earth 830,146 looking west at 48 degrees: two bays, three under a
// pediment, four, three under a second pediment, four to the corner.
function laneRange(m,s,width){
  const spacing=width/16,rail=[],grilles=[]
  let i=0
  for(const [id,n,project] of [['south',2,false],['south-pediment',3,true],['front',4,false],
      ['north-pediment',3,true],['north',4,false]]){
    const a=-width/2+i*spacing,b=a+spacing*n,z=project?0:-.254
    rail.push([a,z],[b,z])
    const f=m.elevation(id,face(s,(a+b)/2,z),{width:b-a,skin:true})
    if(project)s.box((a+b)/2,5.145,-facingDepth-.127,b-a,12.69,.254,stone)
    for(let j=0;j<n;j++,i++){
      const x=(j-(n-1)/2)*spacing
      for(const [floor,[y,h]] of laneRows.entries()){
        if(floor===2&&!project){
          for(const k of [-1,1])
            f.opening({id:'upper-'+j+'-'+k,x:x+k*.357,y,width:.619,height:h,kind:'sash',lights:2,rows:4,trim:paint})
          casing(f,x,y,1.362,h)
        }else{
          const w=floor===0?1.247:1.304
          f.opening({id:'sash-'+floor+'-'+(j+1),x,y,width:w,height:h,kind:'sash',lights:4,rows:floor===2?4:6,trim:paint})
          casing(f,x,y,w,h)
        }
        if(floor!==2){
          grilles.push({x:(a+b)/2+x,y:y-h/2,z:z+.039})
          if(!floor){
            const head=y+h/2+.168
            course(f,dress,[[x-.997,head,0],[x+.997,head,0]],string)
          }
        }
      }
      if(i%2===1||project)
        f.opening({id:'cellar-'+j,x,y:.283,width:.56,height:.423,kind:'fixed',lights:3,rows:1,trim:paint})
    }
    if(project)pediment(f,{width:b-a+.171,y:11.568,z:.256,rise:1.375,depth:1.064})
    f.course({y:.017,z:.026,height:1.793,depth:.082,material:stone})
  }
  repeatRelief(s,grilles,guard)
  for(const [y,p] of [[3.661,string],[7.349,cornice],[11.078,cornice]])
    course(s,dress,rail.map(([x,z])=>[x,y,z]),p,{range:900})
  for(const i of [1,7,14]){
    const x=-width/2+i*spacing
    downpipe(s,{path:[[x,10.71,-.157],[x,7.977,-.157],[x,7.784,.165],[x,7.219,.165],
      [x,7.056,-.157],[x,4.094,-.157],[x,3.96,.076],[x,3.535,.076],[x,3.37,-.157],
      [x,.31,-.157],[x,.153,.048]]})
  }
}

// The older three-bay north return has a blind centre niche, a
// stopped western window and a transomed eastern window. July 2022,
// 818.68,118.67. The adjacent narrow openings follow the north range.
function northEnd(m,s,width){
  const f=m.elevation('return',face(s,width/2,-depth/2,pi/2),{width:depth,skin:true})
  const start=-depth/2+.254,step=2.579,end=start+step*3
  for(const [j,[y,h]] of laneRows.entries()){
    for(let i=0;i<3;i++){
      const x=start+step*(i+.5),w=1.33
      if(i===1&&j<2){
        f.opening({id:'niche-'+j,x,y,width:w,height:h,kind:'segmental',rise:w/2,blind:true,lights:1,bars:0})
        f.box(x,y-h/2-.064,.039,1.59,.13,.231,stone)
      }else{
        f.opening({id:'return-'+j+'-'+i,x,y,width:w,height:h,kind:'square',bars:j===2?0:1,lights:2,rows:6,blind:i===0})
        casing(f,x,y,w,h)
      }
    }
    for(const [i,x] of [end+.646,end+3.118].entries()){
      const height=j===2?1.42:2.05,v=[1.85,5.35,8.63][j]
      f.opening({id:'narrow-'+j+'-'+i,x,y:v,width:.57,height,kind:'sash',lights:2,rows:6,trim:paint,blind:i===1})
      casing(f,x,v,.57,height)
      if(j===0&&!i)for(const k of [-1,0,1])f.box(x+.124*k,v,.034,.022,height,.035,'#44403a')
    }
  }
  for(const [y,p] of [[3.661,string],[7.349,cornice],[11.078,cornice]])
    course(f,dress,[[start,y,0],[end,y,0]],p,{range:900})
  f.box((end+depth/2)/2,11.091,-.027,depth/2-end,.798,.653,stone)
  f.box((end+depth/2)/2,3.598,.053,depth/2-end,.165,.293,stone)
  downpipe(f,{path:[[end+.092,10.311,.124],[end+.092,.237,.124],[end+.092,.121,.271]]})
}

const tile=new Color('#84685b'),lead=new Color('#77777b'),cheek=new Color('#756b62')
const runIn=2.75,apron=2.39
export function dormers(model,s,id,positions,width,eavesLevel=eaves){
  const z=-.681,level=eavesLevel-z*apron/runIn,top=level+1.045,peak=top+.637
  const back=h=>-(h-eavesLevel)*runIn/apron
  const masks=[],draw=mouldings(s,900)
  for(const [j,x] of positions.entries()){
    const g=face(s,x,z),w=1.32,a=w/2
    const attic=model.elevation(id+'-'+(j+1),g,{base:level,top,width:w,skin:true,wall:cream})
    attic.opening({id:'light',x:0,y:level+.532,width:.99,height:.884,kind:'casement',lights:2,rows:3,trim:cream})
    draw(dress,[x-a,top,z],[x,peak,z],[x+a,top,z])
    masks.push([[x-a,z],[x+a,z],[x+a,back(top)],[x,back(peak)],[x-a,back(top)]])
    for(const k of [-1,1]){
      const u=x+k*a
      draw(cheek,[u,level,z],[u,top,z],[u,top,back(top)])
      draw(tile,[u,top,z+.118],[x,peak,z+.118],[x,peak,back(peak)],[u,top,back(top)])
      draw(lead,[u,top+.026,z+.118],[x,peak+.026,z+.118],[x,peak+.026,z+.059],[u,top+.026,z+.059])
      g.beam(k*.758,top-.095,.081,0,peak,.081,.087,'#cebea7')
    }
    g.box(0,level,.019,1.385,.076,.197,stone)
  }
  const a=width/2
  roofPlanes(s,{faces:[[[-a,eavesLevel,0],[a,eavesLevel,0],[a,eavesLevel+apron,-runIn],[-a,eavesLevel+apron,-runIn]]],
    colour:tile,openings:masks,seams:false})
  for(const x of [-a,a])draw(cheek,[x,eavesLevel,0],[x,eavesLevel,-runIn],[x,eavesLevel+apron,-runIn])
  s.box(0,eavesLevel+apron,-runIn,width,.094,.137,lead)
}

function roof(model,s,width,rear){
  const a=width/2,y=eaves+apron
  const xs=Array.from({length:16},(_,j)=>(j-7.5)*width/16)
  dormers(model,s,'lane-roof',xs,width)
  dormers(model,rear,'court-roof',Array.from({length:11},(_,j)=>centre+(j-5)*courtPitch),width)
  const openings=[]
  for(const [x,z,yaw,n] of [[-10.67,-3.758,pi/2,5],[-1.34,-8.13,0,3],[1.11,-8.13,0,3],[4.66,-3.62,0,5]]){
    openings.push(roofStack(s,{x,z,yaw,flues:n,width:n*.444,depth:.693,colour:ash,
      base:13.63,shoulder:14.583,sill:15.264,top:15.994,pots:false}))
    const g=face(s,x,z,yaw)
    for(let j=0;j<n;j++)g.box((j-(n-1)/2)*.444,16.293,0,.237,.027,.361,'#413732')
  }
  roofPlanes(s,{wings:[{y,width,depth:depth-2*runIn,z:-depth/2,rise:.68,hip:2.77}],openings,colour:'#967667'})
  for(const x of [-a,a]){
    const end=face(s,x,-depth/2,Math.sign(x)*pi/2)
    end.box(0,(eaves+y)/2,-.135,depth-2*runIn,apron,.27,stone)
    end.box(0,y,-.122,depth-2*runIn,.136,.351,lead)
  }
}

export function queensWilliamson(){
  const s=run(830.37,165.78,824.24,124.04),width=s.w
  const model=building(s,{id:'queens/williamson',period:1910,width,depth,eaves,base:-1.2,wall:stone,
    source:'OS east plate. Historic England 1183514, east side and infilled loggia. Picture Oxon POX0411004 and POX0411009 (1985–89), court openings. Queen’s Lane Street View July 2022, 834.68,143.06 and 818.68,118.67. Earth 830,146 L21 dormers and roof breaks.',
    inferred:'Joinery, stacks, dormer depth and cellar lights. Surviving fabric assumed in 1910.'})
  s.block(0,-depth/2,width,depth)
  s.box(-width/2+.08,5.145,-depth/2,.16,12.69,depth-.32,stone)
  s.box(-facingDepth/2,(eaves-1.2)/2,-depth/2-.127,width-facingDepth,eaves+1.2,depth-2*facingDepth-.254,stone)
  laneRange(model,s,width)
  northEnd(model,s,width)
  const rear=face(s,0,-depth,pi)
  const court=model.elevation('court',face(rear,centre,0),{width:inner,skin:true})
  innerRange(court)
  roof(model,s,width,rear)
  for(const k of [-1,1]){
    const a=centre+k*inner/2,b=k*width/2
    rear.box((a+b)/2,(eaves-1.2)/2,-facingDepth/2,Math.abs(a-b),eaves+1.2,facingDepth,stone)
  }
}
