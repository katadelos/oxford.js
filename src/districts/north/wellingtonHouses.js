// Stanton Williams, 32–42 Wellington Square (2025), pp 2.10, 2.16,
// 2.18. The ground plan retains twelve bay projections even where a
// door has been replaced by a sash. The view along the lost north
// terrace shows a continuous balcony carried across the door heads.
// Keep its two end returns. The bays on the west have separate caps.
import {material} from '../../architecture/materials.js'
import {run,face,groundLevel,brickHead,stack,sides,pi} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {projection,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {fallPipe,eavesGutter} from '../../architecture/roofs/eavesIron.js'
import {light,lobby,putty,grey,old,iron,dress,ledge,fillet} from '../../union/streetFabric.js'
import {rail} from '../west/newRoadEdges.js'
import {divide} from './beaumontGardens.js'
import {border} from './beaumontBorders.js'
import {standard,shrub} from '../../landscape/trees.js'
import {path,lawn,parcel,oval} from '../../landscape/cover.js'

const source='OS north inset, EPW038403, Stanton Williams 32–42 Wellington Square pp. 2.10, 2.16, 2.18.'
const inferred='Pre-conversion door positions, rear additions, balcony pattern, garden layouts and east terrace details.'
const stock=material('brick','#a68c6a'),buff=material('brick','#b69c72')
const head=material('brick','#986442'),soil={colour:'#715537',height:0,priority:12}
const paint=['#293441','#3d3936','#2b4439','#492e29']

function windowBay(f,x,i,north){
  const w=2.952,d=1.024
  const bay=projection(face(f,x,0),cantedPlan({width:w,projection:d}))
  const {leaves}=bay.storey(f,{id:'bay-'+i,base:-.62,top:4.679,wall:stock})
  for(const [j,g] of leaves.entries()){
    // A broad two-light sash with much narrower single side lights.
    // The cornice and sill mitre round both external corners.
    for(const k of j===1?[-1,0,1]:[0]){
      const u=k*.964,width=k?.474:j===1?1.21:.562
      light(g,'light-'+(k+1),u,2.761,width,2.267,!k&&j===1?2:1,'sash',2,putty,
        {blind:i%3===1?.283:.085,drape:i%4===2?'#cdc0a5':null})
      for(const side of sides)g.box(u+side*(width/2+.047),2.758,.042,.089,2.381,.122,dress)
    }
    if(j===1){
      const y=groundLevel(g,0,.2)+.576
      g.opening({kind:'sash',id:'basement',x:0,y,width:1.534,height:.727,lights:3,rows:2})
      for(let k=-7;k<=7;k++)g.box(k*.096,y,.068,.014,.826,.017,iron)
      for(const t of [-.332,.332])g.box(0,y+t,.068,1.541,.029,.04,iron)
    }
  }
  for(const y of [1.452,3.934,4.34,4.601])bay.band(y,dress,fillet)
  bay.band(4.046,old,[[-.021,0],[.05,0],[.05,.294],[-.021,.294]])
  bay.weather({y:4.749,rise:.056,out:.151,thickness:.069,colour:grey})
  f.obstacle(x,d/2,w,d)
  if(north)return
  for(const u of [x-w/2+.15,x+w/2-.15])f.box(u,4.804,.53,.064,.11,1.06,old)
  f.box(x,4.804,1.036,w-.238,.11,.061,old)
}

// The rail is pinned into the upstand. Each end turns in past the
// cheek of the projecting window and stops beside the bottom tread.
function area(f,l,r,y,turn){
  if(r-l<.109)return
  const m=(l+r)/2
  f.box(m,y-.043,1.448,r-l,.622,.22,stock)
  f.box(m,y+.246,1.448,r-l,.106,.284,old)
  rail(f,l,r,y+.299,1.448,.853,'area')
  f.obstacle(m,1.448,r-l,.24)
  if(turn){
    const a=face(f,turn<0?l:r,.768,pi/2)
    rail(a,-.68,.68,y+.299,0,.853,'return')
    a.box(0,y-.043,0,1.36,.622,.18,stock)
    a.box(0,y+.246,0,1.36,.106,.218,old)
    a.obstacle(0,0,1.36,.196)
  }
}

function steps(f,x,i){
  const base=groundLevel(f,x,1.523)+.087
  const y=lobby(f,x,1.021,2.514,{id:'door-'+i,step:.963,paint:paint[i%4],fan:.424,setback:.327,
    wall:dress})-2.514
  const rise=(y-base)/5
  for(let j=0;j<5;j++){
    const z=1.545-j*.285,h=y-(4-j)*rise
    f.box(x,h-.167,z/2,1.425,.314,z,old)
    f.box(x,h-.023,z-.141,1.451,.045,.321,dress)
    f.box(x,h-.05,z+.009,1.412,.011,.02,old)
  }
  f.obstacle(x,.774,1.417,1.548)
  f.box(x,y+3.085,.061,1.664,.264,.22,dress)
  ledge(f,x,y+3.215,1.783)
  for(const k of sides){
    const u=x+k*.642
    f.box(u,y+1.472,.048,.091,2.927,.158,old)
    for(const z of [.278,.44])f.box(u,y+.103,z,.021,.218,.023,iron)
    f.box(u,y+.196,.359,.054,.054,.202,iron)
  }
}

function rearWing(f,id,x,depth,w,end,wall){
  const origin=face(f,x,0,pi)
  origin.w=w
  const spec={id:id+'/washhouse',period:1899,source,inferred,depth,eaves:6.791,wall,
    rearDepth:.444,roof:{rise:1.013,cover:grey},gableEnds:[1]}
  const {rear,right}=streetRange(spec,origin)
  light(rear,'landing',0,5.26,1.084,1.695,2,'sash',2,putty)
  lobby(rear,0,.921,2.134,{paint:'#414137',kind:'boarded',setback:.25,id:'back-door'})
  for(const y of [1.731,5.324])light(right,'work-'+y,0,y,.87,1.456,2,'sash',2,putty)
  eavesGutter(rear,w,6.741)
  fallPipe(rear,w/2-.133,6.741,groundLevel(rear,w/2-.133))
  const start=rear.survey(0,.21),turn=rear.survey(0,.908)
  path([start,turn,end],.886)
}

function plots(s,name,back,n,w,fence){
  const east=name==='east',d=east?2.85:2.479
  const land=Array.from({length:n+1},(_,i)=>{
    const a=back.survey(w*(n/2-i),0)
    const b=fence[0].map((v,j)=>v+i/n*(fence[1][j]-v))
    return [a,b]
  })
  parcel([land[0][0],land[n][0],land[n][1],land[0][1]],lawn)
  for(const [i,[a,b]] of land.entries()){
    divide([a,b],1.659+i%3*.091,i%3===1)
    if(i===n)break
    const mid=w*(n/2-i-.5)
    const c=land[i+1][1]
    const end=b.map((v,j)=>v+.286*(c[j]-v))
    const point=back.survey(mid+w/2-1.263,d)
    const reach=run(...point,...end)
    const finish=reach.survey(reach.w/2-.896,0)
    rearWing(back,'wellington/'+name+'-'+(i+1),mid+w/2-1.263,d,2.36,finish,stock)
    border(s,b,c,1,east?1.27:.948)
    const side=run(...land[i+1][0],...c)
    if(side.w>8.44){
      border(s,side.survey(-side.w/2+1.74,-.194),side.survey(side.w/2-1.28,-.194),-1,.898)
      const [x,z]=side.survey(side.w/2-(east?5.162:2.196),-1.729)
      oval(x,z,.763,.617,.12,soil)
      if(i%4!==3)standard(s,x,z,(east?5.7:3.61)+i%3*.672,east&&i%5===0?'lime':'orchard',{spread:.792})
      shrub(s,x-.36,z-.36,.82)
      if(east){
        const [a,b]=side.survey(-1.18,-1.351)
        standard(s,a,b,4.12+i%3*.5,'orchard',{spread:.736})
      }
    }
  }
  divide(fence,1.72,true)
}

function row(s,name,from,to,n,depth,fence){
  const north=name==='north',east=name==='east'
  const f=run(...from,...to),w=f.w/n,eaves=12.67
  const wall=east?buff:stock,roof={rise:4.16,cover:grey}
  const spec={id:'wellington/'+name,period:1899,source,inferred,wall,depth,eaves,roof,
    frontDepth:.542,rearDepth:.412,gableEnds:sides}
  const attic=Array.from({length:n},(_,i)=>streetDormer(w*(i+.5-n/2),spec,
    {width:2.634,maxHeight:1.632,maxRise:.855,z:-.655}))
  roof.crossings=attic.map(d=>d.wing)
  const {model,front,rear,right}=streetRange(spec,f)
  attic.forEach((d,i)=>d.build(model,front,i))
  for(const y of [4.352,8.393,9.272,12.102]){
    ledge(front,0,y,f.w,fillet,0,y<5?dress:head,.086)
    ledge(right,0,y,depth,fillet,0,head,.086)
  }
  for(const g of [front,rear])eavesGutter(g,f.w,eaves-.058)
  for(const y of [2.89,6.61,10.69,13.95]){
    light(right,'landing-'+y,0,y,1.066,y>13?1.26:1.745,2,'sash',2,putty)
    brickHead(right,0,y+(y>13?.63:.8725),1.066,head)
  }
  if(east)right.sign('WELLINGTON SQUARE',-3.46,4.19,.118,2.32,.38,'#dcd5bd','#31352d')
  for(let i=0;i<n;i++){
    const m=w*(i+.5-n/2),x=w*.219
    const a=m-w/2,b=a+w,door=a+1.022
    windowBay(front,b-1.785,i,north)
    steps(front,door,i)
    const y=groundLevel(front,m,1.448)
    if(!i)area(front,a,door-.769,y,-1)
    area(front,door+.769,i===n-1?b:b+.253,y,i===n-1?1:0)
    for(const k of sides){
      const u=m+k*x
      for(const [j,h,v] of [[1,2.36,6.623],[2,1.829,10.71]]){
        light(front,'sash-'+j+'-'+i+'-'+k,u,v,1.207,h,2,'sash',2,putty,
          {blind:(i+j)%4===1?.302:.083})
        const top=v+h/2
        brickHead(front,u,top,1.207,head)
        ledge(front,u,v-h/2-.131,1.415,fillet,0,dress)
        for(const side of sides)front.box(u+side*.667,top+.046,.039,.121,.075,.065,old)
      }
      for(let j=k===1?2:0;j<3;j++){
        light(rear,'garden-'+i+'-'+k+'-'+j,-m+k*x,2.79+j*3.848,1.166,1.844,2,'sash',2,putty)
        brickHead(rear,-m+k*x,3.712+j*3.848,1.166,stock)
      }
    }
    if(north){
      front.box(m,4.808,.588,w,.146,1.349,old)
      rail(front,a,b,4.881,1.195,.865,'balcony')
      for(const k of sides)if(k<0?i===0:i===n-1)
        rail(face(front,m+k*(w/2-.022),.6,pi/2),-.596,.596,4.881,0,.865,'balcony-return')
    }
    stack(front,b-(i===n-1?.882:0),eaves+roof.rise-.08,-depth/2,4,wall)
    if(!(i%2))for(const g of [front,rear]){
      const u=g===front?a+.069:-a-.069
      fallPipe(g,u,eaves-.058,groundLevel(g,u))
    }
  }
  plots(s,name,rear,n,w,fence)
}

export function wellingtonHouses(s){
  row(s,'west',[-7.79,-262.12],[-28.18,-322.16],12,10.72,[[-29,-251.2],[-44.8,-317.5]])
  row(s,'north',[-29.07,-322.9],[10.44,-346.79],8,10.81,[[-39.88,-346.12],[-1.15,-370.61]])
  row(s,'east',[19.94,-358.71],[59.94,-292.02],15,10.37,[[49,-377],[91.5,-310]])
  divide([[-44.8,-317.5],[-48.32,-338.88]],1.72,true)
  divide([[-28.18,-322.16],[-29.07,-322.9]],2.279)
  divide([[59.94,-292.02],[60,-290.35]],2.13)
}
