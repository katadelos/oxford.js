// 15 Speedwell Street, 1911. Kelly p.256 and the census (St Ebbe's,
// district 8, Brown). Oxfordshire XXXIX.3, revised 1898. Compare
// POX0109197 (1 May 1966) before the adjoining houses came down with
// Crawley POX0105734 (March 1968). Only the lower corner is splayed.
// Two sashes over the single tap window, three in the brick return,
// two separate pitches draining to a pipe just beside the side door.
// Keep the house name alone, without the later brewery lettering.
import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,groundLevel,pi,sides,slate} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {lineWall,wallPiers} from '../../architecture/masonry/lining.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {downpipe,gutter,flashing} from '../../architecture/roofs/rainwater.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {cut,depth,rise,entry} from '../../survey/plumbers.js'
import {publicWindow,cornerDoor,sideDoor,cellar,houseName} from './plumbersFront.js'
import {plumbersRooms} from './plumbersRooms.js'
import {plumbersBar} from './plumbersBar.js'

const wall=material('render','#e1d3b7'),inside=material('render','#ecd8ae')
const brick=material('brick','#89513c'),dress=material('ashlar','#cab698')
const cream=material('paint','#eee1c6'),iron=material('iron','#3c3b36')
const deck=3.145,h=5.84,b=depth/2

// The exposed verge, rather than the Speedwell parapet, gives the two
// pitches. End the slates of both inner slopes at one lead valley.
function roofs(f,end,rear){
  const a=f.w/2,ridge=h+1.17,span=depth/4,over=.129
  const section=[[over,h+.012],[-span,ridge],[-b,h+.09],[-3*span,ridge],[-depth-over,h+.012]]
  const faces=section.slice(1).map(([z,y],i)=>{
    const [Z,Y]=section[i]
    return [[-a-.066,Y,Z],[a,Y,Z],[a,y,z],[-a-.066,y,z]]
  })
  const x=a-.27,z=-3.73
  const hole=[[x-.276,z-.449],[x+.276,z-.449],[x+.276,z+.449],[x-.276,z+.449]]
  roofPlanes(f,{faces,openings:[{plan:hole,apron:.12,upstand:.14}],thickness:.118,
    colour:slate,valleyWidth:.234})
  for(const k of sides){
    f.gable(-a+.092,h,-b+k*span,.184,1.08,b,brick)
    f.gable(a-.09,h,-b+k*span,.18,1.08,b,brick)
    const p=face(end,k*span,0)
    for(const j of sides){
      p.beam(0,ridge-.087,.031,j*span,h-.023,.031,.104,iron)
      p.beam(0,ridge-.077,.084,j*span,h-.013,.084,.019,'#615953')
    }
    // A plain horizontal tie with a few slightly projecting headers.
    p.box(0,h-.13,.012,b-.01,.082,.034,brick)
    for(let i=-10;i<=10;i++)p.box(i*.169,h-.128,.035,.104,.062,.019,'#82402e')
  }
  for(const p of [f,rear]){
    p.box(0,h-.054,.042,f.w,.144,.09,iron)
    gutter(p,{path:[[-a,h-.043,.058],[a,h-.043,.058]],colour:reliefColour(iron)})
    for(let i=-4;i<=4;i++)p.box(i*.588,h-.154,.105,.026,.044,.19,iron)
    const u=(p===f?1:-1)*(a-.135)
    downpipe(p,{radius:.039,path:[[u,h-.089,.15],[u,h-.316,.079],[u,.221,.079],[u,.092,.205]],head:false})
  }
  downpipe(end,{radius:.047,path:[[0,h-.297,.13],[0,h-.54,.089],[0,3.564,.089],
    [0,3.399,.166],[0,3.049,.166],[0,2.922,.084],[0,.192,.084],[0,.085,.194]]})
  // A shared breast against the taller neighbour. Turn the lead up
  // the party wall over both slopes at the back of the shaft.
  const p=face(f,x,z,-pi/2)
  p.box(0,6.34,0,.898,1.578,.552,brick)
  for(const [y,w,d,c] of [[7.08,.946,.602,brick],[7.173,.998,.656,brick],[7.241,.993,.651,dress]])
    p.box(0,y,0,w,.092,d,c)
  for(const k of sides){
    p.cyl(k*.21,7.327,0,.166,.195,.091,'#ad9477',16)
    p.cyl(k*.21,7.527,0,.125,.147,.357,'#99553e',16)
    p.cyl(k*.21,7.721,0,.148,.144,.061,'#b07050',16)
    p.cyl(k*.21,7.753,0,.108,.108,.005,'#322a24',16)
  }
  f.flue(x,7.76,z+.21)
  flashing(p,{path:[[-.45,6.26,.281],[.08,5.946,.281],[.45,6.165,.281]]})
}

function upstairs(f,model,rear){
  const a=f.w/2
  const front=model.elevation('front',f,{base:deck,skin:true})
  const end=model.elevation('gables',face(f,-a,-b,-pi/2),{base:deck,width:depth,wall:brick,skin:true})
  f.box(.08,(h+deck)/2,-b,f.w-.16,h-deck,depth-.32,brick)
  for(const k of sides){
    const x=k*1.09
    front.opening({id:'room-'+k,x,y:4.589,width:.953,height:1.504,kind:'sash',lights:3,rows:4,trim:cream})
    front.box(x,3.746,.052,1.121,.085,.17,dress)
    rear.opening({id:'chamber-'+k,x:k*1.154,y:4.42,width:1.03,height:1.32,kind:'sash',lights:2,rows:4})
  }
  // The middle light is immediately behind the pipe, on the north
  // side of the valley. Keep the longer unpierced pier to its left.
  for(const [i,x] of [-2.31,-.531,1.801].entries()){
    const w=i===1?.71:.916
    end.opening({id:i===1?'stair':'window-'+(i-1),x,y:4.528,width:w,height:1.406,
      kind:'sash',lights:2,rows:4,trim:cream})
    for(let j=-4;j<=4;j++){
      const u=(w+.1)/9
      end.box(x+j*u,5.337,.012,u-.005,.207,.041,j%2?'#94533c':'#814535',0,-j*.024)
    }
    end.box(x,5.45,.013,w+.239,.024,.041,dress)
  }
  const ledge=profile(-.01,0).projection(.081).drip(.024,.008).projection(.032)
    .fillet(.039).weather(.052,.016).fillet(.146).weather(.095,.023)
  course(f,reliefColour(dress),[[-a,deck,-depth],[-a,deck,0],[a-.217,deck,0]],ledge.points)
  roofs(f,end,rear)
}

export function plumbers(row){
  // The terrace and the bar sit on different points of the grade.
  const f=placed(row,0,0,0,groundLevel(row,0,0))
  const w=f.w=row.w,a=w/2,base=-.85
  const outline=[[-a+cut,0],[a,0],[a,-depth],[-a,-depth],[-a,-cut]]
  const model=building(f,{id:'blackfriars/plumbers',period:1911,width:w,depth,base,eaves:h,wall,
    outline:outline.map(p=>f.survey(...p)),roof:{kind:'pitched',rise:1.08,cover:slate},
    source:'OS Oxfordshire XXXIX.3 rev. 1898. Kelly 1911 p.256. POX0109197 (1966), POX0105734 (1968). Oxford Drinker 127 pp.10–11.',
    inferred:'Splay depth, roof valley, colours and 1911 glazing. Reconstructed public room, counter, furnishings and lighting.'})
  f.footprintPolygon(outline)
  const front=model.elevation('bar',face(f,cut/2,0),{width:w-cut,top:deck,skin:true})
  const side=model.elevation('bar-return',face(f,-a,-b-cut/2,-pi/2),{width:depth-cut,top:deck,skin:true})
  const door=model.elevation('splay',face(f,...entry,-pi/4),{width:cut*Math.SQRT2,top:deck,skin:true})
  const rear=model.elevation('rear',face(f,0,-depth,pi),{skin:true})
  publicWindow(front,'tap',-.099,1.944,true)
  for(const k of sides)publicWindow(side,'bar-'+k,k*1.873,1.344,false)
  cornerDoor(door)
  // The two runs of street flags stop square of the lost corner.
  // Four closing flags run under their backs and the diagonal step.
  pavedApron(f,-a-1.22,-1.033,1.604,1.612,2,2,.094,.083)
  sideDoor(side)
  cellar(front,-.099)
  houseName(front)
  for(const p of [front,side,door,rear]){
    lineWall(p,{base,top:deck,depth:.14,material:inside})
    wallPiers(p,.3)
  }
  f.box(a-.15,(deck+base)/2,-b,.3,deck-base,depth-.6,inside)
  f.obstacle(a-.15,-b,.3,depth-.6)
  f.box(0,deck-.06,-b,w,.12,depth,dress)
  upstairs(f,model,rear)
  const room=placed(f,0,0,0,rise)
  model.part('servery',{x:.5125,y:rise+.5085,z:-5.525,width:3.665,height:1.017,depth:.55})
  plumbersRooms(room,a-.3)
  plumbersBar(room)
}
