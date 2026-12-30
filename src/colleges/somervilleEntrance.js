import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {brickHead,face,pi,pitch,run,sides,stack} from '../architecture/range.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {airBrick,sashDressings} from '../architecture/masonry/terraceMasonry.js'
import {streetRange} from '../architecture/stoneRange.js'
import {eavesBoards} from '../architecture/roofs/cover.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {gateFittings} from './somervilleWoodstockIron.js'
import {drain,yardDoor,yardLight} from './somervilleYardJoinery.js'

const buff=material('brick','#bb9070'),red=material('brick','#995740')
const slate='#4c5057',stone=material('ashlar','#c5b492'),paint=material('paint','#ded5bd')
const post=stockLoft('woodstock-mullion',[-.5,.5].map(y=>[
  [-.5,y,-.5],[.5,y,-.5],[.5,y,.347],[.23,y,.42],[.23,y,.462],
  [.18,y,.5],[-.18,y,.5],[-.23,y,.462],[-.23,y,.42],[-.5,y,.347]
]))(paint)

// Separate sash boxes share a timber mullion and one weathered stone
// sill. Cut the wall right across behind the post, including the rebate.
function watch(f){
  const x=.76,y=1.69,w=2.04,h=1.8
  for(const k of sides)f.opening({id:k<0?'watch':'watch-north',kind:'sash',
    x:x+k*.538,y,width:.964,height:h,lights:2,rows:4,sill:false,trim:paint,
    chamber:{station:f.survey(x,0),shift:k*.538,use:'accounts'}})
  f.cut(x,y,.112,h)
  f.box(x,y,-.073,.114,h,.174,post)
  sashDressings(f,{x,base:y-h/2,top:y+h/2,width:w,stone})
  airBrick(f,x,.53)
}

const foot=[[-.01,-.65],[.068,-.65],[.068,-.075],[.062,-.068],[.062,-.061],
  [.067,-.058],[.067,-.048],[.015,0],[-.01,0]]
const string=[[-.008,-.09],[.044,-.09],[.054,-.077],[.054,-.064],[.067,-.064],
  [.072,-.052],[.078,-.064],[.109,-.064],[.114,-.059],[.114,.017],[.031,.063],[-.008,.063]]

// OXSCW17 §1.3.18 dates Lane's gatehouse to 1892. The 1879 plan
// precedes it. Use the drive, not the later OS crossing literally:
// the four houses of waltonManor.js (77.06,-525.17 to 71.45,-542.46)
// occupy the whole southern plot. Keep their common wall and line.
// Buff brick and a sparse red band follow the House additions in
// image-122. The two-storey section, openings and ironwork are estimates.
export function somervilleEntrance(){
  const street=run(71.45,-542.46,68.05511646,-552.92301896)
  const depth=7.57,eaves=6.44,rise=2.42
  const gate=face(street,2.58-street.w/2,0)
  gate.w=5.16
  const spec={period:1900,depth,eaves,wall:buff,roof:{rise,cover:slate},
    source:'OS 25-inch north, Through the decades plate 3, OXSCW17 §1.3.18',
    inferred:'Crossing shifted north to party wall. Section, lodge elevation, dressings and gates.'}
  const model=building(gate,{...spec,id:'somerville/gate',width:gate.w,joins:[{to:'somerville/lodge',straight:true}]})
  const width=4.1,spring=2.69,vaultRise=.72,beds=19
  const faces=jointedPassage(model,gate,{...spec,width,spring,rise:vaultRise,
    ring:{band:.24,depth:.31,base:-.48,count:beds,rows:10,arris:.006,joint:.008,tolerance:.001}})
  gateFittings(gate,depth,width,spring,vaultRise,beds)
  for(const [i,f] of faces.entries()){
    for(const k of sides)yardLight(f,(i?-k:k)<0?'south-light':'north-light',k*1.03,4.96,.92,1.4)
    f.moulding({y:3.903,profile:string,colour:stone})
    f.moulding({y:.414,profile:foot,colour:stone})
  }

  // Seat the chimney and lay the slates on the same continuous roof.
  // Only the northern end is exposed, the south gable abuts the houses.
  pitch(street,0,eaves,-depth/2,street.w,depth,rise,slate,buff,[-1],[1])
  const lodge=face(street,gate.w/2,0)
  lodge.w=street.w-gate.w
  const {front,rear,ends}=streetRange({...spec,id:'somerville/lodge',gableEnds:[1],eavesTrim:false},lodge,()=>{})
  const outer=ends[1]
  for(const f of [front,rear,outer]){
    const mitres=f===outer?[1,1]:f===front?[0,1]:[1,0]
    f.moulding({y:.414,mitres,profile:foot,colour:stone})
    f.moulding({y:3.903,mitres,profile:string,colour:stone})
    f.moulding({y:3.15,mitres,profile:[[-.006,-.075],[.035,-.075],[.035,-.013],
      [.029,-.008],[.029,0],[.035,.005],[.035,.066],[.028,.075],[-.006,.075]],colour:red})
  }
  const entry={width:1.01,height:2.04,fanHeight:.37,boarded:false}
  yardDoor(front,'street-door',-1.73,{...entry,scraper:true})
  watch(front)
  yardDoor(rear,'yard-door',1.67,entry)
  yardLight(rear,'kitchen',-.94,1.62,1.52,1.56,{kind:'casement',lights:4,use:'kitchen'})
  yardLight(rear,'landing',1.67,3.88,.91,1.92,{use:'landing'})
  yardLight(rear,'yard-chamber',-.94,4.84,1.01,1.53)
  for(const k of sides)yardLight(front,k<0?'south-room':'north-room',k*1.37,4.84,1.01,1.53)
  yardLight(outer,'gable-light',0,4.84,1.01,1.53)
  yardDoor(outer,'side-door',0,entry)
  brickHead(outer,0,eaves+1.055,.46)
  outer.opening({id:'attic',kind:'fixed',x:0,y:eaves+.657,width:.46,height:.796,
    lights:1,rows:2,trim:paint,chamber:{station:outer.survey(0,0),use:'loft'}})
  const court=face(street,0,-depth,pi)
  eavesBoards(street,depth,eaves,rise,slate,buff,[street,court])
  drain(street,street.w,eaves,street.w/2-.255)
  drain(court,street.w,eaves,-street.w/2+.255)
  stack(street,gate.w/2+1.37,eaves+rise-.26,-depth/2,3,buff)
}
