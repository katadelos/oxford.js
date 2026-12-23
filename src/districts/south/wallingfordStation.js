import {flatArch} from '../../architecture/masonry/brickwork.js'
import {wallingfordCroft} from './wallingfordCroft.js'
import {industrialRange,industrialFlue} from '../../architecture/industrial.js'
import {site} from '../../core/site.js'
import {broadleaf} from '../../landscape/trees.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {platformCanopy,weatherboard} from '../../architecture/station.js'
import {run,face,stack,pitch,sides,slate,iron,trim,gradedSill} from '../../architecture/range.js'
import {placed} from '../../core/placement.js'
import {heightAt} from '../../landscape/terrain.js'
import {world} from '../../survey/southRoads.js'
import {path} from '../../landscape/cover.js'

// OS 25-inch SU6089, Station Road by BM 159.6. The passenger line
// ends beside the single platform, with the crossover back in the yard.
// The preserved station farther south is outside this reconstruction.
const source='OS 25-inch SU6089, GWR Wallingford terminus, parcels 6 and 7'
const period=1905,inferred='Heights, openings, colours and platform fittings after the Witney branch.'
const brown='#593724',cream='#e1d4ae',brick=material('brick','#a56245'),timber=material('wood',cream)
const throat=[9149,17039],fork=[9164,17019],stop=[9224,16933]
const branch=[[9000,17296],[9018,17251],[9044,17198],[9066,17159],[9092,17120],
  [9120,17079],[9134,17060],throat,fork,stop]
const yard=[
  [throat,[9165,17013],[9188,16978],[9200,16964],[9209,16954]],
  [[9167,17021],[9187,17004],[9206.51,16981.77],[9243,16953]],
  [throat,[9167,17021],[9199,17000],[9255,16959]],
  [branch[5],[9139,17057],[9158,17043],[9183,17028],[9225,17009],[9247,16996],
    [9258,16985],[9281,16954]],
  [[9158,17043],[9185,17030],[9226,17012]]
]
function rail(point){
  const [a,b]=point
  return heightAt(...world(a,b))+.14
}
function track(line){
  for(let i=1;i<line.length;i++){
    const p=line[i-1],q=line[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/7)
    let previous=p
    for(let j=1;j<=n;j++){
      const next=p.map((v,k)=>v+(q[k]-v)*j/n)
      const f=run(...previous,...next),h=rail(previous)-f.height,H=rail(next)-f.height
      const slope=Math.atan2(H-h,f.w),y=(h+H)/2,length=f.w/Math.cos(slope)
      f.box(0,y-.24,0,length+.04,.47,3.13,'#877e70',0,slope)
      const count=Math.round(f.w/.82)
      for(let k=0;k<count;k++){
        const t=(k+.5)/count
        f.box((t-.5)*f.w,h+(H-h)*t+.034,0,.24,.12,2.61,'#584537',0,slope)
      }
      for(const side of sides)f.box(0,y+.155,side*.754,length+.025,.133,.073,'#645a50',0,slope)
      previous=next
    }
  }
  const f=run(...line.at(-2),...line.at(-1)),x=f.w/2
  f.box(x,1.32,0,.24,.28,2.7,'#923b2a')
  f.obstacle(x,0,.35,2.7)
  for(const k of sides)f.beam(x-1.45,.21,k*.75,x,1.32,k*.75,.19,iron)
}
function range(id,f,depth,eaves,rise,bays,entry,wall=brick){
  const {front,rear,ends}=streetRange({id:'wallingford/'+id,source,period,inferred,
    depth,eaves,wall,roof:{rise,cover:slate},gableEnds:sides},f)
  for(const e of [front,rear]){
    for(let i=0;i<bays;i++){
      const x=e.w*((i+.5)/bays-.5)
      if(i===entry)e.door({id:'door',x,width:1.35,height:2.38,paint:brown,fanlight:'square',fanHeight:.39})
      else e.opening({id:'window-'+i,x,y:1.79,width:1.27,height:1.88,kind:'sash',lights:3})
    }
    if(wall===timber)weatherboard(e,{base:0,top:eaves})
  }
  for(const k of sides)ends[k].opening({id:'end',x:0,y:1.79,width:1.37,height:1.88,kind:'sash',lights:3})
  return front
}
const length=Math.hypot(stop[0]-fork[0],stop[1]-fork[1])
const c=(stop[0]-fork[0])/length,s=(stop[1]-fork[1])/length
const platformHeight=()=>rail(stop)+1.02
export function stationDeck(a,b){
  if(a<9170||a>9230||b<16933||b>17010)return null
  const x=(a-stop[0])*c+(b-stop[1])*s+5,z=(b-stop[1])*c-(a-stop[0])*s
  if(x< -70||x>0||z<1.68||z>7.33)return null
  const h=platformHeight()
  return x< -59?h+(h-rail(ramp)+.14)*(x+59)/11:h
}
const ramp=[stop[0]-75*c-4.5*s,stop[1]-75*s+4.5*c]
function terminus(){
  const f=run(...fork,...stop)
  const p=placed(f,f.w/2-5,0,0,rail(stop)+1.02-f.height)
  const drop=platformHeight()-rail(ramp)+.14
  for(const [x,len,y,angle] of [[-29.5,59,0,0],[-64.5,Math.hypot(11,drop),-drop/2,Math.atan2(drop,11)]]){
    p.box(x,y-1.17,4.51,len,2.34,5.6,brick,0,angle)
    p.box(x,y-.08,4.51,len,.16,5.69,'#b7ad98',0,angle)
    p.box(x,y+.01,1.98,len,.09,.58,trim,0,angle)
  }
  const station=face(p,-11,7.33,Math.PI)
  station.w=14.7
  const front=range('station',station,6.48,4.16,2.22,5,2)
  const rise=platformHeight()-heightAt(...world(...station.survey(0,-8.4)))
  for(let i=0;i<7;i++){
    const h=rise*(1-i/7)
    station.box(0,-rise+h/2-.07,-6.68-.34*i,2.11,h+.14,.35,'#b6a48b')
  }
  stack(front,-5,6.42,-3.24,2,brick)
  platformCanopy(front,{id:'shelter',x:0,width:13.34,depth:4.45,eaves:3.71,base:0,
    rise:.41,columns:[-5.94,0,5.94],setback:.6,roof:slate,paint:cream,
    stripe:'#bca47e',timber:brown,edge:iron,name:'WALLINGFORD'})
  const box=run(9172.78,17026.51,9176.21,17021.59)
  range('signal-box',box,3.4,3.84,1.36,3,0,timber)
  range('station-store',run(9209,16942,9217,16930),5.5,3.41,1.53,4,1,timber)
}

// Through road on the north-west side of the goods shed. The separate
// branch to the north serves the cattle pens. Sliding leaves inferred.
function freight(){
  const f=run(9167,17021,9199,17000)
  const dock=face(f,f.w/2,8.28),width=11.7,depth=10.86
  const model=building(dock,{id:'wallingford/goods-shed',source,period,inferred,
    width,depth,eaves:5.71,wall:brick,roof:{rise:2.5,cover:slate}})
  model.part('through',{kind:'passage',x:0,width:4.41,height:4.91,y:2.455})
  pitch(dock,0,5.71,-depth/2,width+.22,depth+.25,2.5,slate,brick)
  const front=model.elevation('yard',dock)
  for(const [z,w,h,y] of [[-10.62,.48,7.45,1.99],[-2.95,5.9,2.66,-.12],[-.19,.38,1.47,4.98]]){
    dock.box(0,y,z,width,h,w,brick)
    if(y<4)dock.block(0,z,width,w,false)
  }
  dock.footprint(0,-depth/2,width,depth)
  for(const k of sides){
    const g=face(dock,k*width/2,-depth/2,k*Math.PI/2)
    const end=model.elevation('gable-'+k,face(g,k*2.48,0),{width:5.89,skin:true})
    g.box(-k*2.96,5.34,0,4.53,.74,.4,brick)
    g.cyl(0,6.66,.14,.49,.49,.23,iron,16,0,Math.PI/2)
    end.opening({id:'light',kind:'fixed',x:0,y:3.42,width:1.65,height:1.87,lights:3})
    front.box(k*3.83,2.73,-.19,4.05,3.08,.38,brick)
    front.box(k*2.86,2.77,.09,1.94,3.04,.13,brown)
    for(const y of [1.56,3.94])front.box(k*2.86,y,.17,1.94,.093,.07,iron)
  }
  const pens=run(9204.71,16980.51,9216.44,16969.18)
  for(const z of [0,-3.6]){
    pens.obstacle(0,z,pens.w,.18)
    for(let i=0;i<=8;i++)pens.box((i/8-.5)*pens.w,.79,z,.16,1.69,.16,brown)
    for(const h of [.48,.92,1.41])pens.box(0,h,z,pens.w,.13,.1,brown)
  }
  for(let i=-2;i<=2;i++){
    pens.obstacle(i*pens.w/4,-1.8,.15,3.6)
    for(const h of [.48,.92,1.41])pens.box(i*pens.w/4,h,-1.8,.13,.13,3.6,brown)
  }
}
export function wallingfordStation(g){
  croftRoad()
  wallingfordCroft()
  stationYards()
  works()
  stationRoad(g)
  school()
  path([[9253,16929],[9240,16947],[9225,16966],[9211,16978]],5.6)
  track(branch)
  for(const line of yard)track(line)
  terminus()
  freight()
}

// OS SU6089, parcel 4, corporation water works and the two circular
// holders either side of the retort ranges. Lift positions and guides
// inferred. Keep the access lane open on the railway side.
const worksSource='OS 25-inch SU6089, Water Works (Wallingford Corporation) and Gas Works, parcel 4'
function holder(id,a,b,r,height){
  const f=site(0,0,a,b),ring=[]
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12
    ring.push([r*Math.cos(t),r*Math.sin(t)])
  }
  const metal=material('iron','#535e58')
  building(f,{id:'wallingford/'+id,period,source:worksSource,inferred:'Guide frames and lift position',
    width:2*r,depth:2*r,eaves:height,wall:metal,outline:ring.map(p=>f.survey(...p))})
  f.footprintPolygon(ring)
  f.cyl(0,-.48,0,r,r,2.3,brick,24)
  f.cyl(0,height/2,0,r-.25,r-.25,height,metal,24)
  f.cyl(0,height+.35,0,.4,r-.25,.7,metal,24)
  for(let i=0;i<24;i+=2){
    const [x,z]=ring[i],[X,Z]=ring[(i+2)%24]
    f.cyl(x,4.8,z,.092,.13,9.6,iron,8)
    for(const y of [.71,5,9.29])f.beam(x,y,z,X,y,Z,.13,iron)
    for(const y of [.71,5])f.beam(x,y,z,X,y+4.29,Z,.066,iron)
  }
  for(let j=-3;j<=3;j++){
    const z=j*2*r/7
    f.obstacle(0,z,2*Math.sqrt(r*r-z*z),r*2/7)
  }
}
function works(){
  holder('north-holder',9158,16962,8.25,6.4)
  holder('south-holder',9136.6,16999.6,6.8,4.17)
  const buildings=[
    ['pumps',[9172.8,16923.8],[9179.5,16927.4],7.4,2,2.6,2],
    ['filter',[9175.1,16949.12],[9185.6,16931.52],4.29,1,1.73,5],
    ['gas-office',[9144.7,16972.4],[9153.35,16977.27],5.6,1,1.71,3],
    ['purifier',[9155.8,16997.1],[9166.5,16980.2],6.65,1,2.1,5],
    ['retorts',[9135.2,17023.7],[9146,17029.5],17.25,2,3.23,3],
    ['coal-store',[9153.85,17013.1],[9159.65,17004.6],3.6,1,1.4,3]
  ]
  for(const [id,from,to,depth,levels,rise,bays] of buildings)
    industrialRange({id:'wallingford/'+id,source:worksSource,period,from,to,depth,levels,rise,bays,
      wall:brick,graded:true,segmental:true,windowWidth:1.48,inferred:'Functions within site, roof and bay arrangement'})
  for(const [a,b,h] of [[9171,16927,15],[9136,17014,21]]){
    const f=site(0,0,a,b)
    f.box(0,1.5,0,2.67,4.15,2.67,brick)
    f.cyl(0,h/2,0,.71,1.27,h,brick,12)
    f.cyl(0,h-.39,0,.96,.96,.51,brick,12)
    f.block(0,0,2.67,2.67)
    industrialFlue(f,h+.1,.7,12,brick)
  }
}

// Wallingford Grammar School (1877), HE 1284345; Conservation Area
// Appraisal p.41 and POX0424541 (1987–89), looking north across the
// boundary wall. Paired projecting gables, large mullioned lights,
// lower entry and open brick bellcote. Side and rear ranges from OS.
function school(){
  const f=run(9340,16947,9381,16966)
  const red=material('brick','#aa5138'),roof={rise:4.02,cover:'#7c4432'}
  const spec={source:'OS SU6089; NHLE 1284345; POX0424541',period,wall:red,roof,
    inferred:'Rear openings, heights, extent of later alterations'}
  const light=(e,x,y,width=2.35,height=2.49)=>e.opening({id:x+'-'+y,x,y,width,height,
    kind:'square',lights:width>2?3:2,bars:1,rows:4})
  for(const k of sides){
    const wing=face(f,k*14.72,-2.2)
    wing.w=11.56
    const {front,rear,ends}=streetRange({...spec,id:'wallingford/school-wing-'+k,
      depth:k<0?12.9:16.4,eaves:k<0?6.55:8.29,gableEnds:[k]},wing)
    if(k<0)front.door({id:'entry',x:3.1,width:1.83,height:2.77,fanlight:'round',fanHeight:1,paint:brown,paired:true})
    for(const side of [front,rear])for(let i=-1;i<=1;i++){
      if(i===1&&k<0&&side===front)continue
      light(side,3.24*i,2.12)
      if(k>0)light(side,3.24*i,6.11)
    }
    for(let i=-1;i<=1;i++)light(ends[k],3.4*i,2.38)
    const bay=face(f,k*5.77,0)
    bay.w=6.29
    const gable=face(bay,3.145,-6.45,Math.PI/2)
    gable.w=12.9
    const range=streetRange({...spec,id:'wallingford/school-gable-'+k,
      depth:6.29,eaves:9.39,gableEnds:[-1,1]},gable)
    for(const side of sides){
      const g=range.ends[side]
      for(const y of [2.24,6.17,10.06])light(g,0,y,3.1,2.68)
      for(const j of sides){
        g.box(j*2.91,4.68,.13,.39,9.75,.55,red)
        g.beam(j*3.25,9.41,.16,0,13.55,.16,.26,trim)
      }
      g.box(0,8.12,.12,6.3,.17,.28,trim)
    }
  }
  const link=face(f,0,-1.05)
  link.w=5.25
  const {front,rear}=streetRange({...spec,id:'wallingford/school',depth:11.8,eaves:8.53},link)
  for(const e of [front,rear])for(const y of [2.16,6.04])light(e,0,y,2.7,2.67)
  const bell=face(link,0,-3.51)
  for(const k of sides){
    bell.box(k*1.26,12.8,0,.68,5.69,1.33,red)
    bell.box(k*1.26,15.81,0,.92,.28,1.57,trim)
    bell.cyl(k*1.26,16.25,0,.02,.42,.7,red,4)
  }
  bell.box(0,12.22,0,2.73,2.13,1.33,red)
  for(let i=0;i<12;i++){
    const t=i*Math.PI/12,u=t+Math.PI/12
    for(const z of [-.44,0,.44])bell.beam(1.16*Math.cos(t),14.44+1.16*Math.sin(t),z,
      1.16*Math.cos(u),14.44+1.16*Math.sin(u),z,.49,red)
  }
  for(const [x,w] of [[-17.1,6.8],[5.1,30.8]]){
    f.box(x,.15,5.92,w,1.16,.38,red)
    f.box(x,.77,5.92,w,.13,.49,trim)
    f.obstacle(x,5.92,w,.38)
  }
}
function stationRoad(g){
  const lime=material('render','#deceae')
  const plots=[
    ['rectory',[9297.2,16905.7,9305.9,16909.6],13,6.4,3.6,3,1,lime],
    ['rectory-east',[9310,16901.6,9319.2,16906],6.1,5.42,2.52,3,0,brick],
    ['school-house',[9327,16940.4,9335.3,16944.3],11.95,6.61,3.01,3,1,brick],
    ['yard-store',[9250,16987,9260,16970.6],5.32,3.92,1.83,5,2,timber],
    ['station-road-west',[9297.3,16958.6,9288.7,16955],21.6,6.13,3.46,3,1,brick],
    ['station-road-east',[9315,16966.3,9306.4,16962.7],14.28,6.03,3.27,3,1,lime],
    ['station-road-yard',[9283,16987,9271,17022],6.43,4.18,2.06,8,2,brick],
    ['station-road-yard-west',[9275,16998,9263,16993.3],7.16,4.01,2.76,4,0,brick],
    ['yard-lodge',[9216,17043,9209,17039],10.12,5.78,2.24,2,1,brick],
    ['station-end',[9370,16990.3,9357,16984.9],8.21,5.98,2.74,4,0,brick],
    ['station-end-east',[9388.7,16998.1,9370.5,16990.5],7.13,6.32,3.04,6,1,lime]
  ]
  for(const [id,points,d,h,r,n,door,wall] of plots){
    const f=run(...points)
    const {front,rear,ends}=streetRange({id:'wallingford/'+id,period,depth:d,eaves:h,
      source:'OS 25-inch SU6089, Station Road, plots 6–9',inferred:'Uses except Rectory, heights, bays, masonry',
      wall,roof:{rise:r,cover:h>5?slate:'#854636'},gableEnds:sides},f)
    for(const e of [front,rear])for(let i=0;i<n;i++){
      const x=f.w*((i+.5)/n-.5)
      if(i===door)e.door({id:'entrance',x,width:1.15,height:2.33,paint:brown})
      else e.opening({id:'lower-'+i,kind:'sash',x,y:1.65,width:1.29,height:1.69,lights:3})
      if(h>5)e.opening({id:'upper-'+i,kind:'sash',x,y:4.41,width:1.21,height:1.54,lights:3})
    }
    for(const k of sides)ends[k].opening({id:'return',kind:'fixed',x:0,y:2,width:1.32,height:1.72,lights:3})
    if(h>5)stack(f,f.w/2-1.02,h+r,-d/2,3,brick)
  }
  for(const [a,b,h] of [[9285,16918,11],[9289,16883,13],[9308,16931,10],[9264,17024,8],
    [9298,17039,7],[9321,16992,8],[9333,17017,9],[9346,16991,9]])broadleaf(g,a,b,h)
}

// OS SU6089, Victorian suburbs. Wallingford Conservation Area Appraisal
// (2018) pp.39–40: paired entrances, buff dressings, shared bracketed
// porches, slate, canted bays and low garden walls. Keep the measured
// break between the last house of each run and the rear of the next.
const suburbSource='OS 25-inch SU6089, Wallingford Conservation Area Appraisal (2018) pp.39–40'
const buff=material('brick','#c5a375'),red=material('brick','#a6573f')
function homes(id,coords,depth,houses,eaves,rise,style={}){
  const {bay=false,porch=false,wall=red,over=false,hedge=0}=style
  const s=run(...coords)
  const {front,rear,plots}=pairedTerrace(s,{id:'wallingford/'+id,source:suburbSource,period,
    inferred:'Individual finishes, roof pitch, rear joinery and distribution of bay windows',
    width:s.w,depth,houses,eaves,base:-1.4,wall,storeys:2,roof:{rise,cover:slate},
    doorInset:style.doorInset??1.01,windowFraction:.171})
  const dress=wall===red?buff:red
  const gauged=id.startsWith('croft-')&&!id.startsWith('croft-villas-')
  for(const y of [.53,gauged?2.98:2.79,eaves-.36])front.course({y,height:.112,depth:.09,material:dress})
  function sash(f,id,x,y,w,h){
    f.opening({id,kind:'sash',x,y,width:w,height:h,lights:2,rows:3})
    if(gauged)flatArch(f,{width:w,positions:[{x,y:y+h/2}],field:wall.tint,brick:dress.tint})
    else f.box(x,y+h/2+.116,.044,w+.32,.214,.134,dress)
  }
  for(const {id,door,window,x,hand,width,party} of plots){
    const sill=gradedSill(front,door,1.1)
    front.door({id:id+'-door',x:door,width:1.02,height:2.14,sill,paint:'#324238',fanlight:'square',fanHeight:.34})
    if(gauged)flatArch(front,{width:1.02,positions:[{x:door,y:sill+2.48}],field:wall.tint,brick:dress.tint})
    if(bay){
      front.bay({id:id+'-bay',x:window,width:2.52,frontWidth:1.34,projection:.73,
        base:-.29,top:2.7,y:1.55,height:1.73,lights:1,columns:2,rows:3,surround:dress})
      front.obstacle(window,.32,2.31,.7)
    }else sash(front,id+'-lower',window,1.56,1.31,1.7)
    sash(front,id+'-upper',window,eaves-1.52,1.16,1.55)
    if(over)sash(front,id+'-hall',door,eaves-1.49,.89,1.49)
    rear.door({id:id+'-yard',x:-door,width:.96,height:2.09,kind:'boarded',paint:brown,sill:gradedSill(rear,-door,.96)})
    for(const y of [1.54,eaves-1.56])sash(rear,id+'-rear-'+y,-window,y,1.09,1.39)
    if(porch&&party!==null){
      front.box(party,2.9,.51,3.76,.14,1.22,slate,0,0,.25)
      for(const k of sides)front.beam(party+k*1.7,2.22,.06,party+k*1.7,2.79,.89,.107,brown)
    }
    if(party!==null)stack(front,party,eaves+rise-.41,-depth/2,4,red)
    if(hedge)front.box(x-hand*.87,.36,hedge,width-1.74,.88,.49,'#505c30')
  }
  if(houses%2)stack(front,s.w/2-.94,eaves+rise-.39,-depth/2,2,red)
}
function croftRoad(){
  westGate()
  villas()
  stJohns()
  homes('egerton-south',[9346.4,17177.6,9308,17180.6],9.63,8,5.93,3.35,{bay:true,porch:true,over:true,hedge:2.12})
}

function suburbanStore(id,coords,depth,bays,h=2.56,wall=timber){
  const f=run(...coords),rise=Math.min(2,depth*.34)
  const {front,rear}=streetRange({id:'wallingford/'+id,period,source:'OS SU6089, outbuildings and garden plots',
    inferred:'Uses, materials and openings',depth,eaves:h,roof:{rise,cover:slate},wall},f)
  for(let i=0;i<bays;i++){
    const x=f.w*((i+.5)/bays-.5)
    front.door({id:'door-'+i,x,width:1.08,height:2.01,kind:'boarded',paint:brown,sill:gradedSill(front,x,1.08)})
    if(f.w/bays>3)rear.opening({id:'light-'+i,kind:'fixed',x,y:1.51,width:1.04,height:.86,lights:2,rows:2})
  }
}
function villas(){
  // Croft Villas: three detached pairs behind the hedge and a longer
  // end block. Short wings step back towards the tree-lined footpath.
  const plots=[
    [9304.6,17118,9316.8,17116.9,16.85],[9322.1,17114.1,9333.1,17113.2,11.81],
    [9343.2,17110.7,9353.6,17109.9,9.34],[9365.1,17108.1,9375.6,17107.3,8.12]]
  for(const [i,[a,b,A,B,d]] of plots.entries()){
    homes('croft-villas-'+i,[a,b,A,B],d,2,6.24,2.68,{wall:buff,over:true,hedge:1.95})
    const f=run(a,b,A,B)
    for(const k of sides){
      f.beam(k*f.w/2,6.42,0,k*f.w/2,9.03,-d/2,.17,trim)
      f.beam(k*f.w/2,9.03,-d/2,k*f.w/2,6.42,-d,.17,trim)
    }
  }
  for(const [i,a,b] of [[1,9322,17099],[2,9343,17097.7],[3,9367,17095.7]])
    suburbanStore('villas-store-'+i,[a,b,a+7.1,b-.53],3,2,2.64,brick)
  path([[9387,17115.6],[9361,17117.2],[9324,17121],[9303,17123]],2.16)
  // Croft Villas south side. The detached backyard sheds run parallel
  // to the boundary, leaving the rear passage outside their doors.
  homes('egerton-north',[9306,17167.7,9344,17164.5],6.96,8,5.78,2.6,{porch:true,wall:buff})
  homes('egerton-north-east',[9344.6,17164.4,9379.1,17161.9],6.85,7,5.8,2.61,{porch:true,wall:buff})
  for(let i=0;i<6;i++){
    const x=9309.2+i*11.72,b=17148.4-i*1.01
    suburbanStore('egerton-shed-'+i,[x,b,x+7.1,b-.58],2.48,2)
  }
  homes('south-view',[9311.1,17230.3,9348.4,17227.3],9.2,8,5.88,3.35,{bay:true,porch:true})
  homes('croft-cottages',[9390.6,17155.4,9390.4,17169.3],6.24,4,5.33,2.58,{wall:buff,doorInset:.82})
  homes('croft-bank',[9389.6,17185.2,9387.9,17228],9,7,5.71,3.21,{wall:buff})
  homes('croft-bank-south',[9386.2,17244.4,9385.2,17300.6],5.62,10,5.48,2.22)
  homes('croft-corner',[9385.1,17301.4,9385.1,17316.8],12.83,2,6.57,3.31,{over:true})
  suburbanStore('bank-yard',[9392.8,17287,9392.4,17292.8],3.51,1)
  suburbanStore('bank-stable',[9399.8,17196,9399.6,17210.1],5,3,3.16,brick)
  suburbanStore('croft-pavilion',[9336.1,17277.8,9347.1,17277.4],5.9,2,3.03,brick)
}
function stJohns(){
  // Three pairs on deep plots across the allotments, then the corner
  // near the letter box. A narrow lane runs behind the back gardens.
  for(const [i,a,b] of [[0,9285.5,17365.2],[1,9305.6,17363.1],[2,9325.6,17361.4]]){
    homes('johns-pair-'+i,[a,b,a+13.32,b-1.08],7.44,2,6.34,3.07,{wall:buff,bay:true,over:true})
    suburbanStore('johns-scullery-'+i,[a+8.2,b-15.2,a+4.41,b-14.9],6.7,2,3.35,brick)
  }
  homes('johns-corner',[9346.7,17359.9,9366.9,17358.16],7.64,3,6.46,3.36,{over:true})
  homes('johns-lodge',[9286.2,17318.1,9286.8,17325.9],15.4,1,5.81,3.61,{wall:buff,over:true})
  homes('allotment-row',[9374,17311.1,9305,17317.2],7.26,13,5.64,2.85,{porch:true,wall:buff})
  for(let i=0;i<4;i++){
    const x=9290.2+19.84*i,b=17339.7-i*1.72
    suburbanStore('allotment-shed-'+i,[x,b,x+10,b-.81],2.15,2)
  }
  homes('johns-return',[9373.7,17343.4,9374.1,17320.9],4.31,4,5.42,1.91)
  homes('johns-east',[9328.9,17384.9,9312.3,17385.9],7.11,3,5.87,2.67,{bay:true,over:true})
  homes('johns-mid',[9306.3,17388.1,9274.1,17389.3],6.51,7,5.45,2.61)
  homes('johns-west',[9269.6,17389.5,9245.7,17389.6],6.1,5,5.4,2.3)
  homes('allotment-cottages',[9240.8,17389.6,9215.8,17389.6],6,5,5.5,2.3)
  homes('allotment-pair',[9211.4,17389.9,9199.4,17389.9],5.9,2,5.72,2.41,{wall:buff})
  suburbanStore('garden-tools',[9223.2,17443,9233,17443],3.65,2)
  suburbanStore('garden-store',[9248.3,17444,9255.8,17444],5.1,1)
  homes('johns-west-villa',[9286.2,17353.4,9286.2,17366.2],5.1,2,6.04,2.37,{wall:buff})
  suburbanStore('pond-east',[9115.4,17365.1,9120.3,17366.2],6.81,1)
  suburbanStore('pond-shed',[9109.2,17359.2,9114.4,17359.9],8.41,1)
  suburbanStore('pond-store',[9119.6,17388.1,9135,17390.4],5.62,5,3.35,brick)
  suburbanStore('pond-return',[9134.9,17400.1,9134.9,17391.3],5.81,2,3.2,brick)
  suburbanStore('plot-17',[9142.1,17420,9142.1,17437.3],6.12,4,2.77)
  suburbanStore('plot-17-end',[9138.2,17511.3,9138.2,17500.8],3.86,2)
}

// Station Road bends into Croft Road beside the site of West Gate.
// Separate returns follow the changing line of the eastern footway;
// the belt of ground behind them belongs to the old ditch.
function westGate(){
  homes('west-corner',[9396.35,17009.6,9389.2,17006.2],5.51,1,6.38,2.61,{over:true})
  homes('croft-head',[9392.2,17033,9395.2,17015.2],6.24,3,5.84,2.58,{wall:buff})
  suburbanStore('corner-shed',[9375.6,17023,9386.4,17025.4],3.1,3)
  homes('gate-east',[9404.71,17017.6,9403.6,17023.76],10.62,1,6.11,3.11,{over:true})
  homes('ditch-house',[9402.2,17031.8,9400.6,17042.48],8.53,2,5.6,2.91,{wall:buff})
  homes('ditch-row',[9399,17051.2,9397.2,17065.3],6.43,3,5.37,2.3)
  suburbanStore('ditch-end',[9397.1,17066.1,9396.6,17070.6],9.02,1,3.46,brick)
  homes('ditch-footbridge',[9393.55,17095.1,9407,17097.3],7.19,4,5.66,2.66,{wall:buff})
  suburbanStore('orchard-store',[9352,17098.2,9359.8,17097.1],2.94,2)
  suburbanStore('croft-return',[9392.3,17318.5,9392.3,17335.1],5.23,3,3.16,brick)
  // Small outbuildings behind the Kinecroft school and west of the
  // brewery yard. The larger hatched ranges are in wallingfordWest.
  suburbanStore('kine-school-store',[9525.29,17139.6,9530.16,17139.6],3.52,1,3.12,brick)
  suburbanStore('kine-brewery-wing',[9548.53,17113.4,9542.24,17112.5],3.46,2,3.66,brick)
  suburbanStore('kine-inn-store',[9490.4,17180.7,9500.6,17180.7],3.15,2,2.68,brick)
  suburbanStore('wall-shed',[9534.67,17283.9,9534.67,17292.2],4.12,2)
  // School north of plot 19, south of the St John's Road junction.
  // OS shows the short parallel projections at both gables.
  const f=run(9401.55,17400.9,9380.5,17392.26)
  const {front,rear,ends}=streetRange({id:'wallingford/st-johns-school',
    source:'OS 25-inch SU6089, School beside plots 18 and 19',period,
    inferred:'Elevation, roof pitch and doorway, projecting gable rooms',depth:14.7,
    wall:red,eaves:5.09,roof:{rise:4.51,cover:'#8a4632'},gableEnds:sides},f)
  for(const side of [front,rear]){
    side.door({id:'entrance',width:1.73,height:2.46,paired:true,sill:gradedSill(side,0,1.73),paint:brown})
    for(const j of [-3,-2,-1,1,2,3])side.opening({id:'light-'+j,x:j*2.93,y:2.77,
      width:1.93,height:2.86,kind:'segmental',lights:3,rows:6})
  }
  for(const k of sides){
    const end=ends[k]
    end.opening({id:'high-light',x:0,y:6.1,width:2.12,height:2.35,kind:'fan',lights:3})
    const wing=face(end,0,2.58)
    wing.w=8.33
    const {front}=streetRange({id:'wallingford/classroom-'+k,source:'OS SU6089, St John’s Road School',
      inferred:'Uses and openings',period,depth:2.58,wall:red,eaves:3.86,roof:{rise:1.02,cover:slate}},wing)
    for(const j of [-1,0,1])front.opening({id:'light-'+j,x:j*2.53,y:2.11,width:1.63,height:2.33,kind:'segmental',lights:3})
  }
  suburbanStore('school-privy',[9378.5,17434,9378.9,17440.2],3.1,2)
  suburbanStore('plot-18',[9335.2,17472.5,9347.9,17472.5],4.15,2)
}

function stationYards(){
  // Small parcels on the stippled sheet. Yard tracks and the oil
  // siding are pairs of fine lines, distinct from filled rectangles.
  suburbanStore('rectory-stable',[9344.7,16880.7,9356,16886.1],5.24,3,3.62,brick)
  suburbanStore('rectory-coach',[9322,16894,9325.1,16895.5],5.1,1)
  suburbanStore('weigh-office',[9265.1,16960.5,9270,16954.5],3.16,2,2.89,brick)
  suburbanStore('goods-office',[9251,17001.7,9244,17012.6],4,3,3.58,brick)
  suburbanStore('goods-coal',[9257.45,17011.4,9262.2,17012.75],3.14,2)
  suburbanStore('goods-privy',[9236.6,17032,9239.4,17028.1],2.76,1)
  suburbanStore('goods-yard-store',[9239.8,17026.7,9242.4,17023.2],2.56,1)
  suburbanStore('signal-store',[9172.1,17054,9175.3,17051.9],3.61,1)
  suburbanStore('yard-return',[9266,17013.4,9272.5,17015.87],2.81,3)
  suburbanStore('yard-detached',[9296,17028,9299.1,17019.9],7.32,2,3.15,brick)
  suburbanStore('yard-east',[9299,17018,9304.8,17004.1],5.41,3,3.35,brick)
  // A broken row of privies on the rear boundary of the plots
  // opposite the school. The gate at the eastern end opens to Croft Rd.
  for(const [i,a,b] of [[0,9354,16999.42],[1,9360,17002],[2,9365.5,17004.7],[3,9372.3,17007.4]])
    suburbanStore('station-return-'+i,[a,b,a+3.25,b+1.38],5.04,1,3.45,brick)
  suburbanStore('water-yard',[9192.9,16942.8,9202.7,16928.6],5.61,3,3.57,brick)
  suburbanStore('gas-stable',[9160.4,16974.4,9167.2,16978.5],3.64,2,3.24,brick)
  suburbanStore('gas-coal',[9135.2,17024.7,9130.1,17021.8],3.81,1)
}
