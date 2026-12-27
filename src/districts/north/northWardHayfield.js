import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {run,face,slate,trim,iron,oak,gradedSill,groundLevel,stack,sides,surface,wall} from '../../architecture/range.js'
import {tree} from '../../landscape/trees.js'
import {world} from '../../survey/southRoads.js'

const red=material('brick','#ad6247'),stone=material('ashlar','#d6c5a7')
const putty='#e4dbc6',green='#25483b',blue='#263945'
const source='OS 25-inch North Ward, SP505080. North Oxford Victorian Suburb appraisal pp.36–38, fig.28. Summertown & St Margaret’s Forum, L.1 Hayfield Road (2017).'
const inferred='1911. Pitch, joinery colours, rear doors and garden use inferred. Modern alterations and rear extensions omitted.'

// The lintel stops at the end of the pair. Two little opposing curls
// are cut into its upper lip above EACH door, not above the windows.
// Fig.28 gives the undercut. The individual fruit and leaves vary.
function scroll(f,x,y){
  const draw=mouldings(f,48),light=new Color('#e1cfaa'),dark=new Color('#a89476')
  for(const k of sides){
    let last
    for(let i=0;i<=14;i++){
      const t=i/14,a=t*2.52*Math.PI,r=.1-.086*t
      const u=x+k*(.12-r*Math.cos(a)),v=y+r*Math.sin(a)
      const row=[[u,v-.029,.119],[u,v-.016,.203],[u,v+.028,.178]]
      if(last){
        draw(dark,last[0],last[1],row[1],row[0])
        draw(light,last[1],last[2],row[2],row[1])
      }
      last=row
    }
    draw(light,[x+k*.16,y-.073,.145],[x+k*.26,y+.014,.194],[x+k*.41,y-.051,.154])
  }
}

export function eavesLine(f,h,drains){
  f.box(0,h-.126,.093,f.w+.065,.19,.167,oak)
  f.box(0,h-.103,.207,f.w+.112,.119,.117,iron)
  for(const x of drains){
    const foot=groundLevel(f,x,.18)+.15
    f.cyl(x,(foot+h-.304)/2,.098,.046,.046,h-.304-foot,iron,7)
    f.beam(x,h-.321,.098,x,h-.122,.213,.094,iron)
    f.beam(x,foot,.098,x,foot-.102,.229,.094,iron)
    for(const y of [foot+.34,h-.51,h*.547])f.cyl(x,y,.098,.064,.064,.063,iron,7)
  }
}

function sash(f,id,x,bottom,top,width,lights){
  f.opening({id,x,y:(bottom+top)/2,width,height:top-bottom,kind:'sash',lights,rows:4,trim:putty,sill:stone})
}

// Each pair shares a single rear ridge. Leave two open strips beside
// the sculleries for light to reach the back rooms and the yard gates.
function outshot(rear,id,x,width,depth){
  const f=face(rear,x,depth)
  f.w=width
  const {front}=streetRange({id,depth,eaves:2.7,roof:{rise:1.15,cover:slate},wall:red,source,period:1911,inferred},f)
  for(const k of sides){
    const door=k*(width/2-.68)
    front.door({id:'yard-'+k,x:door,width:.814,sill:gradedSill(front,door,.82,.12),height:1.985,paint:oak,kind:'boarded'})
    sash(front,'kitchen-'+k,k*.658,.974,2.136,.822,2)
  }
  eavesLine(front,2.7,[0])
}

function cottages(g,row,id,canalGardens){
  const [a,b,A,B,depth,houses,wing,garden]=row
  const f=run(a,b,A,B),h=5.79,span=f.w/houses
  const {front,rear,plots}=pairedTerrace(f,{id,width:f.w,from:[a,b],to:[A,B],depth,period:1911,source,inferred,
    wall:red,eaves:h,roof:{rise:2.08,cover:slate},base:-1.24,houses,doorInset:1.438,windowFraction:.207})
  const pipes=[-f.w/2+.134]
  for(const p of plots){
    const {x,hand:k,door,window:u}=p,stair=x+k*(span/2-.472)
    const sill=gradedSill(front,door,.926,.136)
    front.door({id:p.id+'-entry',x:door,z:-.097,width:.92,height:2.438-sill,sill,
      paint:k===1?green:blue,trim:putty})
    front.box(door,sill-.081,.146,1.074,.135,.366,stone)
    // 4R-IFFIj-MbG5_M327QnPg and 6ulJkMSTX04zYRKKPmmvSw, Apr 2026.
    // Both storeys have the small stair lights. The lower pair has
    // raised sills and shares a head with the doors and parlours.
    sash(front,p.id+'-parlour',u,1.02,2.438,.993,3)
    sash(front,p.id+'-stair',stair,1.224,2.438,.347,1)
    sash(front,p.id+'-bed',u,3.775,5.244,1.027,3)
    sash(front,p.id+'-landing',stair,4.036,5.244,.347,1)
    for(const [at,width] of [[stair,.666],[u,1.34]])front.box(at,5.363,.027,width,.227,.164,stone)
    scroll(front,door,2.764)
    sash(rear,p.id+'-room',-u,.975,2.429,.978,3)
    sash(rear,p.id+'-upper',-u,3.736,5.174,.978,3)
    if(p.party!==null){
      const width=2*(p.party-u)+1.356
      front.box(p.party,2.573,.035,width,.27,.174,stone)
      front.box(p.party,2.73,.064,width+.036,.066,.186,stone)
      for(const y of [1.178,3.99])front.box(p.party,y,.062,.65,.107,.179,stone)
      outshot(rear,id+'/wash-'+p.index,-p.party,span*.947,wing)
    }
    if(p.index%2===1){
      const edge=x+span/2
      pipes.push(edge-(p.index===houses-1?.134:0))
    }
    if(!garden)continue
    const yaw=-f.yaw,edge=x-span/2
    wall(...f.point(edge,-depth-wing),...f.point(edge,-depth-garden),1.18,red.tint)
    const length=garden-wing
    surface(g,...f.point(x,-depth-wing-length/2),.77,length,yaw,.044,'#b4a487')
    for(const side of sides)surface(g,...f.point(x+side*span*.278,-depth-wing-length*.46),span*.31,length*.61,yaw,.035,'#7e764e')
    if(k===1)tree(g,...world(...f.point(x,-depth-garden+2.72)),6.32)
  }
  eavesLine(front,h,pipes)
  eavesLine(rear,h,pipes)
  for(const edge of pipes){
    const end=Math.abs(edge)>f.w/2-.2
    stack(f,end?Math.sign(edge)*(f.w/2-.54):edge,h+1.886,-depth/2,end?2:4,red)
  }
  if(!garden)canalGardens(g,f,depth,houses)
  else wall(...f.point(-f.w/2,-depth-garden),...f.point(f.w/2,-depth-garden),1.42,red.tint)
}

// Forum L.1 dates the two shops at 4–6 to 1890. The plate has two
// outshots and a narrow yard. The separate gables, two over three
// upper lights and outside entrances survive in 5YZObVF-L7hABD4GbhpdlQ,
// Apr 2026. Façade colours and independent cases inferred. No sign.
function shops(g){
  const f=run(-476,-1453,-476,-1443),depth=7.82
  const {front,rear}=streetRange({id:'hayfield/4-6',wall:red,eaves:6.44,depth,roof:{rise:2.34,cover:slate},source,inferred,period:1911},f)
  for(const k of sides){
    const x=k*2.5
    front.shop({id:'shop-'+k,x,width:4.962,entry:k,tint:k<0?green:blue,lights:3})
    for(let j=-1;j<=1;j++)sash(front,'room-'+k+'-'+j,x+j*.894,4.066,5.795,.815,1)
    front.box(x,5.93,.042,3.113,.249,.178,stone)
    const loft=crossGable(front,'gable-'+k,{x,z:.21,width:4.78,eaves:7.614,base:6.042,rise:1.876,
      depth:2.9,wall:red,cover:slate,coping:trim})
    for(const side of sides)loft.box(side*2.312,6.828,-1.189,.156,1.572,2.378,red)
    for(const u of sides)sash(loft,'attic-'+u,u*.522,6.431,7.887,.916,1)
    loft.box(0,8.006,.021,2.285,.192,.121,stone)
    sash(rear,'room-'+k,-x,4.112,5.73,1.155,2)
    stack(f,k*4.33,8.482,-3.91,3,red)
  }
  surface(g,...f.point(0,.554),f.w,1.112,-f.yaw,.044,'#aa9779')
  surface(g,-470,-1454,14,1.3,0,.045,'#ab9a7b')
  outshot(rear,'hayfield/4-6/store',0,5.04,4.3)
}

// Read from the garden strips and outshots of the OS North Ward
// inset, not from equal divisions of the entire street. The Forum
// dates 72 dwellings to Oct 1888. The inset shows extra plots, so
// use its complete 8/8/10/10 and 10/8/8/8/8 runs for the later street.
export function hayfieldCottages(g,canalGardens){
  const west=[
    [-490.8,-1487,-491.9,-1539,7.13,10,3],
    [-492,-1541,-493.9,-1591.8,7.24,10,3.2],
    [-494,-1594.5,-496.2,-1635.4,7.45,8,2.9],
    [-496.4,-1638,-500,-1680,7.08,8,2.9]
  ]
  const east=[
    [-489,-1680,-486.4,-1629.3,7.9,10,3.2,36],
    [-486.3,-1626,-483.7,-1586.6,7.9,8,3.2,34],
    [-483.6,-1583,-481.4,-1543.1,7.9,8,3.2,32],
    [-481.3,-1541,-479.1,-1499.8,7.9,8,3.2,30],
    [-479,-1498,-476,-1455,7.9,8,3.2,27]
  ]
  for(const [name,side] of [['canal',west],['east',east]]){
    for(const [i,row] of side.entries()){
      cottages(g,row,'hayfield/'+name+'-'+(i+1),canalGardens)
      if(!i)continue
      // The passage runs between the blank fire walls. Take the mean
      // of the two inward bearings. A narrow gravel surface is inferred.
      const [a,b,A,B,d]=row,[u,v,U,V,D]=side[i-1]
      const yaw=(Math.atan2(B-b,A-a)+Math.atan2(V-v,U-u))/2
      const length=Math.min(d,D)+1.12
      surface(g,(a+U+length*Math.sin(yaw))/2,(b+V-length*Math.cos(yaw))/2,
        Math.min(1.57,Math.hypot(a-U,b-V)-.14),length,yaw,.039,'#ad9c7a')
    }
  }
  shops(g)
}
