import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi} from '../architecture/range.js'
import {workedField} from './v2/cultivation.js'
import {cow} from '../activity/cattle.js'
import {placed,retain} from '../core/placement.js'
import {tree as plant,broadleaf,standard,mixedTree} from './trees.js'
import {plantStand} from './v2/trees.js'
import {broad,newWalk,bankWalk} from '../survey/southRoads.js'
import {channels,millStream,inChannel,level} from '../water/channelLevels.js'
import {sedgeBank} from './sedges.js'

export function meadow(s){
  let seed=1897
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const iron='#3e4037'
  function along(line,offset,step,fn){
    let next=step*.5
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[c,d]=line[i],len=Math.hypot(c-a,d-b),u=(c-a)/len,v=(d-b)/len
      for(;next<len;next+=step)fn(a+next*u-offset*v,b+next*v+offset*u,u,v)
      next-=len
    }
  }
  function tree(x,z,h,species){
    if(inChannel(x,z))return
    if(species)standard(s,x,z,h,species,{spread:.76})
    else plant(s,x,z,h)
  }
  for(const side of [-1,1]){
    along(newWalk,side*6.5,13.6,(x,z)=>{if(z>645)tree(x,z,13+rand()*6)})
    along(broad,side*9,16.3,(x,z)=>{if(x>690)tree(x,z,13+rand()*8)})
  }
  // OS 25-inch, plots 18.355 and 1.689. The two avenues split at
  // the gate. The north row resumes beyond the end of the east wing.
  // The older 1873–74 sheet (Insall pl. 2.8) also leaves the front open.
  for(const [x,z] of [[524,626],[532,626],[543,623],[553,622],[575,622],[589,621],[601,621],[609,620],[623,618],[634,618],[647,618],[657,617],[668,617],[684,616],
    [555,636],[572,635],[580,634],[592,633],[604,633],[622,632],[637,631],[651,630],[670,630],[686,629],
    [621,610],[632,609],[643,608],[654,608],[665,607],[678,606]]){
    broadleaf(s,x,z,13+rand()*6)
  }
  // Bank Walk passes directly under the lower limbs. Retain the same
  // stations and inferred mix, with individual shoots above the walk.
  const bankTrees=[]
  along(bankWalk,-4,8.3,(x,z)=>{
    if(rand()<=.29)return
    const height=7+rand()*9
    if(!inChannel(x,z))bankTrees.push(mixedTree(x,z,height))
  })
  plantStand(s,bankTrees,{landmark:true})
  // The OS shows an open field below the city wall. The trees run around
  // the eastern boundary and curve west along the north edge of Broad Walk.
  along([[947,501],[950,530],[938,551],[887,569],[837,582],[770,594],[680,600]],0,8.35,(x,z)=>tree(x,z,11+rand()*10))
  // Trill Mill Stream. The cart track turns between the outbuildings
  // and the thatched barn (Insall pl. 2.8, OS 25-inch college sheet).
  barn(s)
  for(const [x,z] of [[531,678],[543,682],[546,699],[545,714],[526,720]])tree(x,z,10+rand()*5)
  // The industrial plots abut the western bank. Keep the willows on the
  // meadow side, clear of the schools approach and the landing.
  along(millStream,-6.2,14,(x,z)=>{if(z>699&&z<932&&Math.abs(z-771)>7)tree(x,z,9+rand()*8,'willow')})
  for(let i=0;i<53;i++)tree(1073+rand()*52,600+rand()*425,12+rand()*10)
  // Willows along the far bank, in broken groups with gaps for landings.
  along([[514,1038],[602,1111],[703,1199],[825,1280]],0,9,(x,z)=>{
    if(rand()>.24)tree(x,z+rand()*18,10+rand()*11,'willow')
  })
  along([[925,549],[880,561],[832,575],[768,587],[692,595]],0,10,(x,z)=>tree(x,z,8+rand()*8))
  for(const [x,z,h] of [[583,504,15],[590,519,13],[578,565,17],[599,557,12],[501,451,12],[530,461,14],[566,459,13]])tree(x,z,h)
  // Across the river the boathouses need a clean water edge. On the
  // meadow side carry the beds with the widening channel and leave the
  // landing on the mill stream bare. Extent of the beds is inferred.
  const [isis,,cherwell]=channels
  function reeds(line,side,from,to){
    for(let i=1;i<line.length;i++){
      const [a,b,r]=line[i-1],[A,B,R]=line[i]
      if(b<from||B>to)continue
      const f=placed(s.level(a,b),a,b,-Math.atan2(B-b,A-a),0)
      const length=Math.hypot(A-a,B-b)
      for(let x=0;x<length;x+=5){
        const end=Math.min(x+5,length),t=(x+end)/2/length
        if(line===millStream&&Math.abs(b+(B-b)*t-771)<9)continue
        sedgeBank(f,level,side*(r+(R-r)*t-.11),x,end)
      }
    }
  }
  reeds(millStream,-1,624,957)
  reeds(isis,-1,942,1167)
  reeds(cherwell,1,578,1014)
  function railing(line,offset){
    const fence=retain(s,'meadow-fence',380)
    let prev
    along(line,offset,3.2,(x,z)=>{
      fence.cyl(x,.59,z,.032,.041,1.22,iron,6)
      if(prev)for(const y of [.4,.75,1.11])fence.beam(prev[0],y,prev[1],x,y,z,.037,iron)
      prev=[x,z]
    })
  }
  railing([[575,638],[894,628],[888,675],[900,734],[939,792],[946,870],[1021,1000],[1020,1119],[872,1140],[797,1113],[610,1005],[601,922],[592,806],[582,699],[575,638]],0)
  const western=[[555,642],[511,646],[524,678],[545,686],[544,715],[528,720],[527,762],[510,821],[518,889],[512,934],[570,976],[584,981],[571,807],[555,638]]
  railing(western,0)
  const eastern=[[577,640],[890,638],[902,722],[931,791],[939,880],[1018,1012],[1010,1116],[869,1136],[802,1107],[614,982],[594,806]]
  // 1907, as at the barn. POX0064474 (1900–10) looks north over
  // low, uneven grass. Interpret the two railed closes as grazed,
  // keeping the open turf free of cut rows across the view to Merton.
  for(const points of [western,eastern])workedField({points,use:'pasture',priority:0})
  // Keep the grazing positions independent of the extent of the beds.
  seed=120957980
  for(let i=0;i<22;i++){
    const x=625+rand()*195,z=701+rand()*228,a=rand()*Math.PI*2
    cow(s,x,z,-a,i+1897,(i*7%22)/22)
  }
}

// Early C19 thatched barn. OS footprint and the surviving ridge in EA
// DSM and Earth (534,701). West doors and braces are interpretive.
// Omit both recent end extensions (Purcell, Christ Church Visitor Centre).
export function barn(ground){
  const b=placed(ground.level(537,700),537,700,Math.PI/2-.113,0)
  const {box,beam,block,gable}=b,oak='#5b412c',reed='#8a7455'
  const model=building(face(b,0,3.885),{id:'meadow-yard/barn',width:25,depth:7.77,period:1907,
    base:-.92,eaves:3.44,roof:{rise:4.29,cover:reed},wall:material('wood','#9f8565'),
    source:'OS Oxford 25-inch, Purcell Christ Church Visitor Centre, EA DSM and Earth at 534,701',
    inferred:'Bay divisions, door braces, west elevation and thatch thickness'})
  box(0,1.26,0,25,4.36,7.77,'#9f8565')
  block(0,0,25,7.77)
  for(const e of [-1,1]){
    gable(e*12.35,3.44,0,.31,4.29,7.77,'#a18a69')
    box(0,5.54,e*2.01,25.88,.45,6.25,reed,0,0,e*.826)
    for(let j=0;j<9;j++){
      const t=j/9
      box(0,3.29+4.47*t,e*(4.33-t*4.1),25.91,.16,.23,j%2?'#756346':'#7d674f',0,0,e*.826)
    }
    box(0,.33,e*3.89,25,.83,.24,'#827463')
    for(let j=-6;j<=6;j++)box(j*2.02,1.96,e*3.9,.145,2.71,.138,oak)
    for(const y of [.9,3.09])box(0,y,e*3.89,25,.163,.19,oak)
    const wall=model.elevation(e>0?'east':'west',face(b,0,e*3.885,e>0?0:pi))
    for(const u of [-7,0,7]){
      wall.door({id:'bay-'+u,x:u,width:2.94,height:3.04,sill:.04,kind:'boarded',paired:true,paint:oak})
      for(const k of [-1,1]){
        wall.beam(u+1.38*k,.31,.217,u,2.74,.217,.104,'#947456')
        for(const y of [.31,2.74])wall.box(u+.71*k,y,.211,1.39,.128,.12,'#7a5a40')
      }
    }
  }
  box(0,7.83,0,26,.39,.64,'#776347')
}
