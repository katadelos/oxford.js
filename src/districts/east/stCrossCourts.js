import {Color} from 'three'
import {placed,retain} from '../../core/placement.js'
import {hippedRange} from '../../architecture/hipped.js'
import {crossGable} from '../../architecture/gable.js'
import {face,run,wall,arch,pi,sides,groundLevel,gradedSill,brickHead,slate,oak,iron} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {projection,streetRange} from '../../architecture/stoneRange.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'

const red=material('brick','#a3573c'),work=material('brick','#8c4d38')
const dress=material('ashlar','#b89e78'),chalk=material('paint','#dacfb9')
const clay='#67473b',barge='#e2d8c5',bottle='#30453d',R=pi/2

function lights(f,id,x,y,width,height,count,rows=3,kind='casement'){
  f.opening({id,kind,x,y,width,height,lights:count,rows,trim:chalk,sill:dress})
}

// A stone cross frame with a short top light for each opening leaf.
function crossFrame(f,id,x,sill,n,w=.535){
  const span=n*w+(n-1)*.092,h=1.68
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*(w+.092)
    lights(f,id+'-'+i,u,sill+.602,w,1.204,2)
    lights(f,id+'-fan-'+i,u,sill+1.483,w,.394,1,1,'fixed')
    if(i)f.box(u-(w+.092)/2,sill+h/2,.006,.093,h,.17,dress)
  }
  f.box(x,sill+1.245,.015,span,.083,.184,dress)
  f.box(x,sill-.047,.026,span+.138,.102,.237,dress)
  brickHead(f,x,sill+h+.013,span,'#ad5938')
}

function pipe(host,x,eaves){
  const f=retain(host,'st-cross-downpipe')
  const bottom=groundLevel(f,x,.14)+.16,head=eaves-.28
  f.cyl(x,(head+bottom)/2,.104,.052,.052,head-bottom,iron,8)
  f.beam(x,head,.104,x,eaves-.064,.168,.095,iron)
  f.beam(x,bottom,.104,x,bottom-.078,.241,.095,iron)
  for(let y=bottom+.28;y<head;y+=2.06)f.box(x,y,.073,.156,.051,.153,iron)
}

function cap(f,x,y,z,n,wall=work){
  const w=n*.315+.19
  f.box(x,y-.09,z,w,2.47,.69,wall)
  for(const [dy,d] of [[.71,.083],[.97,.16],[1.13,.07]])f.box(x,y+dy,z,w+d,.137,.69+d,wall)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.315
    f.cyl(u,y+1.373,z,.111,.139,.39,'#ab6f4e',8)
    f.cyl(u,y+1.536,z,.137,.137,.083,'#af7955',8)
  }
  f.flue(x+(n%2?0:.1575),y+1.58,z)
}

function hood(f,x,width,head){
  const h=head+.52,z=1.18
  f.box(x,h-.237,z/2,width+.16,.115,1.37,clay,0,0,.408)
  for(let i=1;i<8;i++)f.box(x,h+.082-i*.064,.15*i,width+.163,.024,.044,'#53382e',0,0,.408)
  f.box(x,h-.561,z,width+.18,.12,.09,barge)
  for(const u of [x-width/2+.096,x+width/2-.096]){
    f.box(u,h-.874,.084,.115,.778,.154,bottle)
    f.box(u,h-.613,.575,.108,.108,1.16,barge)
    f.beam(u,h-1.2,.097,u,h-.858,.28,.083,barge)
    f.beam(u,h-.858,.28,u,h-.61,.918,.083,barge)
  }
}

// The small gables shelter the bedroom casements. No further light
// breaks the hanging tiles. The two end gables nearly reach the ridge.
function tileGable(f,x,y,w,rise,pitch,colour){
  const a=w/2,depth=rise/pitch,draw=mouldings(f,185)
  f.gable(x,y,-.038,.133,rise,w,'#a2583a',R)
  const edge=new Color('#703823')
  for(let v=.106;v<rise-.042;v+=.107){
    const d=a*(1-v/rise)
    draw(edge,[x-d,y+v,.031],[x+d,y+v,.031],[x+d,y+v+.017,.051],[x-d,y+v+.017,.051])
  }
  for(const k of sides){
    const u=x+k*a
    f.beam(u,y,.153,x,y+rise,.153,.151,colour)
    f.beam(u,y+.069,.217,x,y+rise+.069,.217,.05,clay)
  }
  roofPlanes(f,{faces:sides.map(k=>[[x+k*a,y+.024,.223],[x,y+rise+.023,.223],
    [x,y+rise+.023,-depth],[x+k*a,y+.024,0]]),colour:clay,thickness:.09})
}

function lowWall(f,left,right,z,h){
  if(right-left<=.02)return
  const w=right-left,x=(left+right)/2,y=groundLevel(f,x,z)+h
  f.box(x,(y-.58)/2,z,w,y+.58,.212,work)
  f.box(x,y+.032,z,w,.105,.248,'#976145')
  f.block(x,z,w,.218,false)
}

function entry(f,id,x,z,rise,paint=bottle){
  const sill=gradedSill(f,x,1.02,rise),count=Math.ceil(rise/.16)
  f.door({id,x,width:1.03,sill,height:2.14,kind:'glazed',paint,trim:chalk})
  for(let i=0;i<count;i++)f.box(x,sill-rise*i/count-.121,.17+i*.26,1.17,.242,.298,dress)
  const len=z-count*.26
  const level=groundLevel(f,x,z)
  f.box(x,level-.054,z-len/2,1.12,.181,len,'#978673')
}

function kitchen(back,id,x,hand,w,depth){
  const width=w*.56,u=-x-hand*(w-width)/2
  const wing=face(back,u,depth)
  wing.w=width
  const {front,ends}=streetRange({id:id+'/kitchen',period:1900,depth,wall:work,
    storeys:2,eaves:4.79,roof:{rise:1.27,cover:slate},gableEnds:[hand],
    source:'OS XXXIII.15, stagger of paired rear wings.',inferred:'Roof and yard openings.'},wing)
  front.door({id:'yard',x:0,width:.946,height:2.04,sill:gradedSill(front,0,.946),paint:oak,kind:'boarded'})
  lights(front,'loft',0,3.65,1.01,1.32,2)
  for(const y of [1.48,3.57])lights(ends[hand],'court-'+y,0,y,1.16,1.21,2)
  pipe(front,hand*(width/2-.118),4.79)
  for(const y of [1.59,4.27])lights(back,id+'-'+y,-x+hand*width/2,y,1.11,1.49,2,4,'sash')
}

// Rear partitions stop at the kinked estate line, leaving the narrow
// transverse passages clear between the ends of successive groups.
function gardenWall(rear,x,boundary){
  const [e,s]=rear.survey(x,0),[E,S]=rear.survey(x,1)
  for(let i=1;i<boundary.length;i++){
    const [a,b]=boundary[i-1],[A,B]=boundary[i]
    const len=((a-e)*(B-b)-(b-s)*(A-a))/((E-e)*(B-b)-(S-s)*(A-a))
    const z=s+len*(S-s)
    if(z>=b&&z<=B){
      lowWall(face(rear,x,len/2,R),-len/2,len/2,0,1.69)
      return
    }
  }
}

// Oxford Heritage Walks 3 pp.20–21, OHC E41. Read with the Cherwell OS
// before the later infill at the blind end. March 2026 view from
// 1118.8,-196.9 and July 2023 view from 1130.6,-159 show where the
// later bayed campaign starts, across the break between the east rows.
export function placeTerrace(id,from,to,hand,garden,limit,bays=false){
  const f=run(...from,...to),depth=7.82,rise=3.17,eaves=5.69
  const {front,rear,plots}=pairedTerrace(f,{id,period:1900,width:f.w,base:-1.42,
    depth,eaves,wall:red,storeys:2,roof:{rise,cover:clay},houses:5,
    doorInset:.797,firstHand:hand,windowFraction:.135,
    source:'OS XXXIII.15, POX0562940, Oxford Heritage Walks 3 pp.20–21. Tile-hung fronts and paired hoods.',
    inferred:'Door paint, rear fenestration and heights of garden walls.'})
  for(const {index:i,x,width:w,door,hand:k,window:u,party,id:name} of plots){
    const end=i===0||i===4,g=end?x-k*.34:u,edge=x+k*w/2
    const width=end?w-.88:2.34
    tileGable(front,g,eaves,width,end?2.78:1.27,2*rise/depth,barge)
    for(const side of sides){
      const left=side<0?x-w/2:g+width/2,right=side<0?g-width/2:x+w/2
      if(right>left)front.box((right+left)/2,eaves-.081,.16,right-left,.134,.115,iron)
    }
    const centre=end?x-k*.624:u
    for(let j=-1;j<=1;j++)lights(front,name+'-upper-'+j,centre+j*.594,eaves-.83,.523,1.412,2,4)
    front.box(centre,eaves-1.59,.024,1.9,.119,.229,dress)
    if(bays){
      front.bay({id:name+'-bay',x:centre,width:2.47,frontWidth:1.893,projection:.71,
        lights:3,returnLights:1,joinery:'casement',trim:chalk,surround:dress,plinth:red.tint,
        base:-.46,top:2.657,tiers:[{y:1.556,height:1.194,rows:3},{y:2.366,height:.347,rows:1}],
        roof:{colour:clay,out:.094,ridge:[[-.685,3.197,0],[.685,3.197,0]],thickness:.065}})
      front.block(centre,.325,2.237,.65,false)
    }else crossFrame(front,name,centre,.901,3)
    entry(front,name+'-door',door,garden,.208)
    if(party!==null)hood(front,party,3.1,2.44)
    else if(!i&&k<0||i===4&&k>0)hood(front,door,1.61,2.44)
    if(i===0||i===2||i===4)cap(front,x-k*w*.357,eaves+rise,-depth/2,4)
    if(k>0||!i)pipe(front,x-w/2+.108,eaves)
    lowWall(front,x-w/2,door-.62,garden,.61)
    lowWall(front,door+.62,x+w/2,garden,.61)
    if(party!==null){
      const v=face(front,edge,garden/2,R)
      lowWall(v,-garden/2,garden/2,0,.614)
    }
    kitchen(rear,id+'/'+name,x,-k,w,6.42)
    gardenWall(rear,-x+w/2,limit)
  }
  front.box(0,3.127,.035,f.w,.112,.107,work)
  rear.box(0,eaves-.06,.149,f.w,.107,.134,iron)
  pipe(front,f.w/2-.104,eaves)
  gardenWall(rear,-f.w/2,limit)
}

// The six and four divisions on the Manor Road OS are different
// from those in the two-storey rows. The deep end plots turn their
// front doors out onto the flanks. September 2024 east return and
// March 2026 west return from 1104.36,-235.97 and 1072.51,-234.43.
export function manorRoad(id,from,to,n,garden,backLimit){
  const frame=run(...from,...to),w=frame.w/n,depth=8.56,h=8.42,rise=3.18
  const {front:f,rear,ends}=streetRange({id,period:1900,depth,eaves:h,storeys:3,
    wall:red,roof:{rise,cover:clay},gableEnds:sides,
    source:'OS XXXIII.15, OHC E41, Oxford Heritage Walks 3 pp.20–21. Castle, Field & Castle 1891.',
    inferred:'Rear windows, west service entry, paint and forecourt levels.'},frame)
  for(let i=0;i<n;i++){
    const k=i%2?1:-1,x=(i-(n-1)/2)*w,end=i===0||i===n-1
    const name='house-'+(i+1),station=x-(end?0:k*.738),span=end?w-.14:2.29
    tileGable(f,station,h,span,end?2.98:1.28,2*rise/depth,'#403a36')
    for(let j=-1;j<=1;j++)lights(f,name+'-attic-'+j,station+j*.576,h-.877,.503,1.453,2,4)
    for(const [j,u] of (end?[x-w*.186,x+w*.186]:[station,x+k*(w/2-.757)]).entries()){
      const qty=end||!j?2:1
      for(let l=0;l<qty;l++)lights(f,name+'-first-'+j+'-'+l,u+(l-.5*(qty-1))*.625,4.943,.541,1.391,2,4)
      brickHead(f,u,5.652,qty*.62)
    }
    crossFrame(f,name,station,1.29,end?4:3,.567)
    if(end){
      const side=ends[k],u=k*1.17
      const inner=(n===4)===(k>0)
      if(inner){
        entry(side,'side-door',u,1.634,.381)
        hood(side,u,1.964,2.724)
        lowWall(side,-depth/2,u-.721,1.63,.591)
        lowWall(side,u+.721,depth/2,1.63,.591)
      }else{
        side.door({id:'side-door',x:u,width:.902,sill:gradedSill(side,u,.902),height:2.12,paint:bottle})
      }
      for(const v of [1.98,4.99,7.532])lights(side,'stair-'+v,-k*1.35,v,1.26,1.55,2,4)
      for(const y of [3.647,6.228])side.box(0,y,.028,depth,.123,.112,work)
      lowWall(f,x-w/2,x+w/2,garden,.444)
    }else{
      const door=x+k*(w/2-.757)
      entry(f,name+'-door',door,garden,.411)
      lowWall(f,x-w/2,door-.613,garden,.43)
      lowWall(f,door+.613,x+w/2,garden,.43)
      if(k>0){
        const u=x+w/2
        hood(f,u,3.055,2.696)
        lowWall(face(f,u,garden/2,R),-garden/2,garden/2,0,.42)
      }
    }
    if(k<0)cap(f,x+w*.31,h+rise,-depth/2,4)
    if(k<0||i===n-1)pipe(f,x-w/2+.121,h)
    const bed=x-(end?0:k*.756),level=groundLevel(f,bed,garden*.52)
    f.box(bed,level-.072,garden*.55,w*.548,.259,garden*.611,'#665039')
    kitchen(rear,id+'/'+name,x,k,w,7.52)
    lights(rear,name+'-attic',-x,7.54,1.26,1.335,2,4,'sash')
    lowWall(face(rear,-x+w/2,backLimit/2,R),-backLimit/2,backLimit/2,0,1.72)
  }
  for(const y of [3.647,6.228])f.box(0,y,.032,f.w,.123,.129,work)
  for(const p of [f,rear])p.box(0,h-.058,.147,f.w,.122,.143,iron)
  lowWall(rear,-f.w/2,f.w/2,backLimit,1.75)
}

const rubble=material('rubble','#b7a88e'),lime=material('render','#bfb39e')

function plainDoor(f,x,id='door',paint=oak,fanHeight=.32){
  const sill=gradedSill(f,x,1.14,.103)
  f.door({id,x,sill,width:1.137,height:2.087,kind:'panelled',paint,
    trim:'#bda785',fanHeight,fanlight:fanHeight?'square':null})
  f.box(x,sill-.091,.114,1.316,.182,.278,dress)
  return sill+2.087+fanHeight
}

function loft(f,id,x,y,w,wall,cover,base=-.372){
  const front=face(f,x,base),h=1.476
  front.box(0,y+h/2,-.926,w,h,1.529,wall)
  const g=f.elevation(id,front,{width:w,base:y,top:y+h,wall,skin:true})
  lights(g,'casement',0,y+.746,w-.249,1.227,2,3)
  g.gable(0,y+h,-.075,.157,.743,w,wall,R)
  for(const k of sides){
    const a=k*(w/2+.106)
    g.beam(a,y+h,.084,0,y+h+.796,.084,.116,'#8b7857')
  }
  roofPlanes(g,{wings:[{y:y+h,z:-1.273,width:2.847,depth:w+.211,yaw:R,rise:.796}],
    colour:cover,thickness:.076})
}

// POX0108252 (1913), looking south. The two-storey return and low
// offices of No. 1 precede the lodgings. Keep the lower range between
// them, and the blank strip against the stack. Compare POX0410068,
// POX0203352 and the 2026-07 panoramas at 930,-14 and 941,-43.
export function cottage(){
  const source='OS XXXIII.15, POX0108252 (1913), POX0410068, HE 1047129. Oxford History, Holywell Cottage directories, Mrs Florey 1895–1903.'
  const data={period:1900,source,inferred:'Office and garden elevations, slate and joinery colour.'}
  const wing=streetRange({...data,id:'st-cross/one-holywell-return',from:[920.98,-10.17],to:[924.02,-20.86],
    depth:6.505,eaves:5.936,storeys:2,roof:{rise:1.99,cover:slate},wall:lime})
  const f=wing.front
  for(const [i,x] of [-4.53,-2.64,-.885,1.12,2.06,3].entries()){
    if(i===2)plainDoor(f,x)
    else lights(f,'lower-'+i,x,1.663,.795,1.438,2,4,'sash')
    lights(f,'upper-'+i,x,4.517,i===1?1.152:.686,1.631,i===1?3:2,4,'sash')
    if(i<4)lights(wing.rear,'west-'+i,-x,4.39,1.04,1.347,2,4,'sash')
  }
  f.course({y:1.493,height:3.398,depth:.026,material:rubble})
  f.box(0,3.087,.042,f.w,.128,.132,dress)
  cap(f,f.w/2-.72,7.876,-1.994,4)
  pipe(f,f.w/2-.209,5.937)
  const office=streetRange({...data,id:'st-cross/one-holywell-offices',from:[924.02,-20.86],to:[926.17,-28.37],
    depth:4.84,eaves:3.13,storeys:1,wall:rubble,roof:{rise:1.647,cover:slate}})
  for(let i=-1;i<=1;i++){
    const x=i*2.287
    for(const k of sides)lights(office.front,'sash-'+i+'-'+k,x+k*.363,1.67,.63,1.294,2,4,'sash')
    office.front.box(x,2.421,.023,1.763,.18,.208,dress)
  }
  plainDoor(office.rear,0,'yard',bottle,0)
  const {front:a,rear}=hippedRange({...data,id:'st-cross/holywell-cottage',from:[926.17,-28.37],
    to:[932.07,-39.626],depth:6.94,eaves:6.114,wall:rubble,storeys:2,
    roof:{kind:'hipped',rise:3.308,cover:slate}})
  for(let i=-2;i<=2;i++){
    const x=i*2.475
    for(const y of [1.627,4.598]){
      if(!i&&y<2){plainDoor(a,x,'entrance',oak,.426);continue}
      lights(a,'transom-'+i+'-'+y,x,y+.612,1.304,.504,2,2)
      lights(a,'lower-'+i+'-'+y,x,y-.286,1.304,1.134,2,3)
      a.box(x,y+.326,.002,1.372,.085,.151,'#82513a')
      lights(rear,'garden-'+i+'-'+y,-x,y,1.193,1.586,2,4,'sash')
    }
    if(Math.abs(i)<=1)loft(a,'attic-'+i,i*3.385,6.583,1.52,lime,slate,-.643)
  }
  pipe(a,-a.w/2+.107,6.109)
  a.box(0,6.039,.165,a.w,.118,.126,iron)
  cap(a,-2.71,9.337,-3.577,3)
  wall(932.07,-39.626,936.27,-43.28,2.292,work)
}

// Grove Cottage has a conspicuous extra short light near the corner.
// POX0110801, c.1960–70. The west side of its yard is kept unbuilt at
// the gates in the East OS inset, before the twentieth-century garages.
export function grove(){
  const data={period:1900,source:'OS XXXIII.15 east inset, POX0110801, POX0108252.',
    inferred:'Yard openings, shed roofs and gate boards.'}
  const {front:f,rear,left}=hippedRange({...data,id:'st-cross/grove-cottage',
    from:[948.64,-27.56],to:[940.69,-12.42],depth:6.71,wall:rubble,storeys:2,eaves:5.97,
    roof:{kind:'hipped',rise:1.627,cover:slate}})
  for(const [i,x] of [-6.934,-5.29,-2.119,.592,3.413,6.691].entries()){
    if(i)lights(f,'front-'+i,x,1.653,1.177,1.571,3,4,'sash')
    else lights(f,'short',x,1.251,.644,.687,2,2,'fixed')
    lights(f,'upper-'+i,x,4.663,1.127,1.538,3,4,'sash')
    if(i===2)plainDoor(rear,-x)
    else lights(rear,'yard-'+i,-x,1.661,1.053,1.39,2,4,'sash')
  }
  lights(left,'return',-1.686,4.438,1.201,1.574,3,4,'sash')
  pipe(f,-f.w/2+.112,5.97)
  cap(f,2.04,7.531,-3.355,4)
  const lodge=hippedRange({...data,id:'st-cross/south-yard',from:[938.89,-1.52],to:[932.46,2.69],
    depth:7.21,storeys:2,eaves:5.43,wall:rubble,roof:{kind:'hipped',rise:2.64,cover:slate}})
  plainDoor(lodge.front,-1.687)
  for(const x of [-1.687,1.687]){
    lights(lodge.front,'upper-'+x,x,4.126,1.191,1.387,3,4,'sash')
    lights(lodge.rear,'yard-'+x,x,1.56,1.04,1.31,2,3)
  }
  lights(lodge.front,'lower',1.687,1.684,1.202,1.521,3,4,'sash')
  cap(lodge.front,-.966,8.021,-3.605,3)
  const shed=streetRange({...data,id:'st-cross/grove-yard',from:[957.28,-44.61],
    to:[951.11,-33.21],depth:6.91,eaves:3.17,storeys:1,wall:rubble,roof:{rise:1.932,cover:slate}})
  for(const x of [-3.34,3.34]){
    shed.front.door({id:'gate-'+x,x,width:2.417,height:2.59,paired:true,kind:'boarded',
      sill:gradedSill(shed.front,x,2.417,.068),paint:oak})
    lights(shed.rear,'shed-'+x,x,1.789,1.147,.867,2,2,'fixed')
  }
  wall(951.11,-33.21,948.64,-27.56,2.221,rubble)
  wall(940.69,-12.42,939.237,-9.561,2.04,rubble)
  wall(937.739,-7.065,936.94,-5.89,2.04,rubble)
  wall(932.46,2.69,931,4.83,2.064,rubble)
  wall(957.28,-44.61,961,-54,2.291,rubble)
}

// The end light over a boarded door and the low roof in front of the
// racket courts are visible on POX0108253 (1913). Oxford Heritage Walks
// 3, pp.20–21 describes rubble and pantiles. Leave the ridges unsquared.
export function crossCottages(){
  const data={period:1900,wall:rubble,storeys:1,
    source:'OS XXXIII.15 Cherwell, POX0108253 (1913), Oxford Heritage Walks 3 pp.20–21.',
    inferred:'Room divisions, the second yard range, fence and the roof at the lane mouth.'}
  for(const [id,from,to,depth,h,rise,n] of [
    ['racket-cottages',[976.2,-206],[980.6,-224],6.39,2.971,2.709,3],
    ['yard-return',[981.55,-204.1],[992,-211.34],5.437,3.281,2.574,2],
    ['parks-lane',[941.9,-254],[934,-251.8],6.9,3.487,2.563,1]
  ]){
    const {front:f,rear,ends}=streetRange({...data,id:'st-cross/'+id,from,to,depth,eaves:h,
      roof:{rise,cover:n===3?'#786354':clay},gableEnds:sides})
    const w=f.w/n
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*w,k=i===1?-1:1
      plainDoor(f,u+k*w*.284,'entry-'+i,oak,0)
      lights(f,'room-'+i,u-k*w*.142,1.521,1.233,1.243,2,3)
      lights(rear,'back-'+i,-u,1.418,.896,1.091,2,3)
      f.box(u-k*w*.142,2.225,.008,1.523,.121,.179,'#70523b')
      if(!i||n===3&&i===2)cap(f,u+w*.244,h+rise-.146,-depth/2,n===1?2:3)
    }
    for(const side of sides){
      const g=ends[side]
      lights(g,'loft',0,h+.563,1.141,.891,2,2)
      g.box(0,h+.056,.04,1.643,.116,.241,dress)
    }
    if(n===3){
      plainDoor(ends[-1],0,'end-door',oak,0)
      loft(f,'eyelid',1.188,h+.093,1.29,rubble,'#786354',-.12)
    }
    f.box(0,h-.061,.161,f.w,.113,.117,iron)
    pipe(f,-f.w/2+.126,h)
  }
  // Two short runs frame the path from the St Cross bend to the yard.
  for(const line of [[976.18,-205.313,977.903,-204.901],[979.631,-204.48,981.545,-204.094],
    [992,-211.34,994.285,-218.998]]){
    const f=run(...line)
    for(const y of [.23,.974])f.box(0,y,0,f.w,.06,.074,iron)
    const n=Math.ceil(f.w/.198)
    for(let j=0;j<=n;j++)f.box((j/n-.5)*f.w,.471,0,.036,1.402,.035,iron)
    f.block(0,0,f.w,.071,false)
  }
}

// The east inset records detached, shallow outbuildings against the
// backs of the Holywell strips. Keep bare party ends to their neighbours.
export function gardenCourts(){
  for(const [name,from,to,d,n] of [
    ['west',[772,-36],[773,-57],5.06,3],
    ['narrow',[804,-31],[806,-49],4.81,3],
    ['middle',[841,-51],[856,-49],5.04,2],
    ['east',[875,-45],[891,-43],4.36,2],
    ['stable',[909,-27],[912,-39],6.79,2]
  ]){
    const lofted=name==='west'||name==='stable',h=lofted?4.15:2.943
    const {front:f,rear}=streetRange({id:'st-cross/garden-'+name,period:1900,from,to,
      depth:d,eaves:h,wall:work,storeys:1,roof:{rise:lofted?1.817:1.489,cover:slate},
      source:'OS XXXIII.15, east inset, Holywell gardens.',inferred:'Service elevations and heights.'})
    const w=f.w/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*w
      f.door({id:'yard-'+j,x:x-w*.194,width:lofted?2.133:.972,height:lofted?2.526:2.083,
        paired:lofted,kind:'boarded',sill:gradedSill(f,x-w*.194,2.133),paint:oak})
      lights(f,'window-'+j,x+w*.214,1.658,1.267,.978,3,2,'fixed')
      if(lofted)lights(f,'hay-'+j,x-w*.194,3.393,.912,.813,2,2,'fixed')
      if(j===0)lights(rear,'back',-x,1.79,.962,.694,2,2,'fixed')
    }
    f.box(0,h-.103,.122,f.w,.132,.177,iron)
    pipe(f,-f.w/2+.117,h)
  }
}

// South Parks Road looking south. The OS and the July 2026 view from
// 568.99,-366.58 place the timber porch next to Love Lane. The Graham
// captions for POX0203609 and POX0203607 appear interchanged. Follow
// the standing pair for Nos. 1 and 2, then POX0203608 for the sixth
// and seventh plots. The tower of No. 3 survives in POX0202644.
const parksSource='OS XXXIII.15, Oxfordshire Buildings Index pp.98–99. Oxford Heritage Walks 3 p.14. POX0203609, POX0202648, POX0202644, POX0202646, POX0203608.'
const parks=[
  // Gate setback, gabled axes, street projection, roof of main body.
  [1.12,[-1,1],-1,'ridge'],
  [3.12,[-1],0,'hip'],
  [4.05,[],0,'hip'],
  [5.28,[1],1,'ridge'],
  [4.79,[-1],-1,'ridge'],
  [3.52,[-1,1],0,'ridge'],
  [5.95,[1],0,'ridge'],
  [3.47,[],1,'hip'],
  [3.34,[1],0,'ridge'],
  [4.24,[-1,1],1,'ridge']
]

function porch(f,x){
  const white='#e3d9c2'
  for(const k of sides){
    const p=x+k*1.29
    f.box(p,1.495,.925,.119,3.224,.119,white)
    f.box(p,.646,.469,.124,1.516,.93,white)
    f.beam(p,3.022,1.036,x,4.34,1.036,.151,white)
    f.beam(p,3.003,.918,x,3.848,.918,.084,white)
    f.beam(p,2.46,.92,p,3.095,.215,.089,white)
  }
  f.box(x,3.077,.919,2.74,.133,.199,white)
  f.box(x,3.932,.92,.098,.811,.107,white)
  roofPlanes(f,{wings:[{x,y:3.088,z:.53,width:1.178,depth:2.837,rise:1.329,yaw:R}],
    thickness:.071,colour:slate})
}

function gardenBay(f,id,x,y,w,colour,cover,projection=.882){
  f.bay({id,x,width:w,frontWidth:w-.617,projection,lights:3,returnLights:1,
    joinery:'sash',columns:2,rows:2,trim:chalk,plinth:colour.tint,surround:dress,
    base:-.617,y,height:2.179,top:y+1.328,
    roof:{colour:cover,out:.104,thickness:.092,ridge:[[-w*.279,y+1.969,0],[w*.279,y+1.969,0]]}})
  f.block(x,.46*projection,w-.271,.91*projection,false)
}

function tower(f,wall){
  const p=face(f,0,1.473)
  p.box(0,6.328,-.815,4.831,14.362,1.344,wall)
  p.block(0,-.723,4.823,1.445,false)
  const t=f.elevation('tower',p,{width:4.831,base:-.853,top:13.509,skin:true,wall})
  const sill=gradedSill(t,0,2.141,.215)
  t.door({id:'round-door',x:0,sill,width:2.141,height:2.413,
    fanlight:'round',fanHeight:1.071,paint:oak,paired:true,trim:dress})
  for(const r of [1.162,1.346]){
    for(const k of sides)t.box(k*r,sill+1.094,.106,.16,2.802,.271,dress)
    arch(t,0,sill+2.413,r,r,.14,.154,dress)
  }
  for(const x of [-.913,0,.913]){
    for(const y of [5.697,11.853]){
      t.opening({id:'arcade-'+y+'-'+x,x,y,width:.814,height:1.923,kind:'fan',lights:1,rows:3})
      arch(t,x,y+.533,.433,.433,.063,.094,dress)
    }
  }
  lights(t,'study',0,8.69,2.769,1.426,4,3)
  for(const y of [4.414,9.996,13.328,13.557])
    t.box(0,y,-.752,5.251,.177,2.134,dress)
  for(const k of sides)t.box(k*2.263,10.686,-1.701,.31,5.29,3.303,wall)
  t.box(0,13.464,-1.701,5.098,.281,3.514,slate)
  t.box(0,10.493,-3.147,4.706,5.733,.273,wall)
}

function pointedHead(f,x,y,width){
  for(const k of sides){
    f.beam(x,y+.621,.043,x+k*width*.319,y+.387,.043,.166,red)
    f.beam(x+k*width*.319,y+.387,.043,x+k*(width/2+.036),y,.043,.166,red)
  }
}

// Paired and tripled boxes in a stone surround, with one projecting
// drip across the heads. The returns of the piers remain visible
// against the glass even in shadow.
function stoneGroup(f,id,x,y,w,h,n){
  const gap=.117,l=(w-gap*(n-1))/n
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*(l+gap)
    lights(f,id+'-'+i,u,y,l,h,1,2,'sash')
    if(i)f.box(u-(l+gap)/2,y,.008,gap,h,.218,dress)
  }
  for(const k of sides)f.box(x+k*(w/2+.06),y,.011,.122,h,.212,dress)
  f.box(x,y+h/2+.113,.022,w+.286,.226,.222,dress)
  f.box(x,y+h/2+.224,.086,w+.427,.066,.201,dress)
  f.box(x,y-h/2-.089,.032,w+.324,.184,.279,dress)
}

function scullery(rear,number,wall){
  const x=number===4?-rear.w*.344:rear.w*.343
  const d=number===6?4.969:3.946
  const wing=placed(rear,x,d,0,groundLevel(rear,x,d))
  wing.w=4.214
  const {front,ends}=streetRange({id:'south-parks-road/'+number+'/service',
    period:1900,source:'OS XXXIII.15, first return into the gardens.',
    inferred:'Scullery roof, height and windows.',wall,depth:d,eaves:3.224,storeys:1,
    roof:{rise:1.569,cover:slate},gableEnds:sides},wing)
  plainDoor(front,-.994,'yard',oak,0)
  lights(front,'light',.951,1.718,1.124,1.281,2,3)
  lights(ends[x<0?1:-1],'sink',0,1.756,1.165,1.176,2,3)
  pipe(front,1.938,3.224)
}

// The flags outside the Vicarage are higher than the doorstep. Lay the
// gravel in short runs so its surface follows the fall inside the gate.
function gardenPath(f,x,start,end,width){
  const n=Math.ceil((end-start)/1.5),run=(end-start)/n
  let y=groundLevel(f,x,start)
  for(let i=1;i<=n;i++){
    const z=start+i*run,next=groundLevel(f,x,z)
    f.box(x,(y+next)/2-.071,z-run/2,width,.207,Math.hypot(run,y-next)+.015,'#b49e7b',0,0,Math.atan2(y-next,run))
    y=next
  }
}

export function parkVilla(frame,number,depth,h,rise,tint,cover){
  const [garden,gables,bay,shape]=parks[number-1],width=frame.w
  const wilkinson=number<=2,pale=number===4||number===10
  const wall=material('brick',wilkinson||number===3?'#ad9371':tint)
  const data={id:'south-parks-road/'+number,period:1900,depth,eaves:h,storeys:2,base:-2.753,gableBase:-2.753,
    wall,roof:{rise,cover,kind:shape==='hip'?'hipped':'pitched'},source:parksSource,
    inferred:'Rear service divisions and finishes. Lost elevations outside Nos. 1–3 and 6–7 are provisional.'}
  const house=shape==='hip'?hippedRange(data,frame):streetRange({...data,gableEnds:sides},frame)
  const {front:f,rear}=house
  const line=wilkinson?'#65493b':pale?'#aa8962':'#bf9f77'
  for(const k of sides){
    const side=house.ends?house.ends[k]:k===1?house.right:house.left
    for(const y of [2.118,5.736]){
      for(const u of [-.222*depth,.222*depth]){
        if(number===2&&k===1&&u<0&&y<3){plainDoor(side,u);continue}
        lights(side,'side-'+y+'-'+u,u,y,1.449,1.936,2,4,'sash')
        if(number===2)pointedHead(side,u,y+1.004,1.47)
      }
    }
    if(house.ends)lights(side,'attic',0,h+.943,1.743,1.57,2,3)
    side.box(0,4.101,.05,depth,.177,.174,line)
    const x=k*width*.32
    let rooms=f,axis=x
    if(gables.includes(k)){
      const out=number===1?.313:.779
      const breakFront=face(f,x,out)
      rooms=projection(house.model,'break-'+k,breakFront,{width:width*.341,base:-1.216,
        top:h,depth:out,wall})
      axis=0
      f.block(x,out/2,width*.341,out,false)
      for(const y of [4.101,h-.371])
        breakFront.box(0,y,-out/2+.037,width*.341+.088,.157,out+.142,line)
      const g=crossGable(f,'gable-'+k,{x,width:width*.341,eaves:h,rise:rise-.114,
        depth:depth*.5+out,wall,cover,coping:line,z:out})
      lights(g,'attic',0,h+.936,2.082,1.544,3,3)
      g.box(0,h+.103,.061,2.299,.126,.196,dress)
    }
    const room=number===2?1.93:2.283
    if(bay===k)gardenBay(rooms,'drawing-bay',axis,2.181,3.364,wall,cover,number===1?.752:1.153)
    else if(number===2)lights(rooms,'drawing-'+k,axis,2.152,room,2.147,3,4,'sash')
    else stoneGroup(rooms,'drawing-'+k,axis,2.152,room,2.147,wilkinson?3:2)
    stoneGroup(rooms,'chamber-'+k,axis,5.853,room-.206,1.965,2)
    if(number===2){
      for(const v of [3.247,6.851])pointedHead(rooms,axis,v,room)
    }
    for(const y of [2.121,5.829]){
      if(y<3&&((number===4&&k<0)||(number===6||number===9)&&k>0))continue
      if(y<3&&groundLevel(rear,x)<-.906){
        lights(rear,'cellar-'+k,x,-.194,1.231,.609,3,2,'fixed')
        brickHead(rear,x,.118,1.231)
      }
      if(number===3&&y<3&&k===1)gardenBay(rear,'garden-bay',x,y,3.572,wall,cover)
      else lights(rear,'garden-'+k+'-'+y,x,y,2.136,1.998,2,4,'sash')
    }
    cap(f,k*width*.207,h+rise+.268,-depth/2,4,wall)
    pipe(f,k*(width/2-.114),h)
    const a=k<0?-width/2:1.067,b=k<0?-1.067:width/2
    lowWall(f,a,b,garden,.632)
    const u=k*1.202,base=groundLevel(f,u,garden)
    f.box(u,base+.316,garden,.308,1.042,.319,work)
    f.box(u,base+.875,garden,.408,.119,.417,dress)
  }
  if(number===3)tower(f,wall)
  else{
    if(number===2){
      for(const y of [2.05,5.649]){
        lights(f,'stair-'+y,0,y,1.252,2.25,1,4,'sash')
        pointedHead(f,0,y+1.14,1.261)
      }
    }else{
      const head=plainDoor(f,0,'main',oak,.488)
      if(number===1)porch(f,0)
      else hood(f,0,2.073,head+.216)
      lights(f,'centre',0,5.628,1.926,1.981,2,4,'sash')
      if(width>=15.8)for(const k of sides)lights(f,'hall-'+k,k*2.228,2.053,1.041,1.926,2,4,'sash')
    }
    if(number===1||number===8||number===10)
      for(const k of sides)loft(f,'attic-'+k,k*1.484,h+.365,1.584,wall,cover,-.628)
  }
  if([4,6,9].includes(number))scullery(rear,number,wall)
  plainDoor(rear,0,'kitchen')
  lights(rear,'landing',0,5.297,1.342,1.786,2,4)
  for(const y of [4.101,h-.371])f.box(0,y,.039,width,.157,.177,line)
  f.box(0,h-.076,.197,width,.137,.116,iron)
  f.course({y:.473,depth:.127,height:.314,material:work})
  if(number===2){
    // Turn past the staircase window to the door in the right flank.
    const turn=garden*.554,side=width/2+.958,door=-depth*(.5-.222)
    gardenPath(f,0,turn+.615,garden,1.23)
    gardenPath(face(f,0,turn,R),0,-.615,side+.615,1.23)
    gardenPath(f,side,door-.615,turn-.615,1.23)
    gardenPath(face(f,0,door,R),0,width/2,side-.615,1.23)
  }else gardenPath(f,0,number===3?1.473:0,garden,1.678)
}
