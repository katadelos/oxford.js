import {cowleyWest as w} from '../../survey/eastStreetSurvey.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {run,face,gradedSill,groundLevel,stone,trim,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {buttress} from '../../architecture/gothic/stonework.js'
import {traceryWindow} from '../../architecture/gothic/tracery.js'
import {ironwork} from '../../architecture/railings.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {yardGate} from '../../architecture/yardGate.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'

const wall=material('rubble',stone),dress=material('ashlar',trim)
const blue=material('slate','#56555a'),oak=material('wood','#513b30')
const source='OS 25-inch Headington, SP5205. Old Oxford, Cowley Road c.1900, rose, corner spire and boundary.'
const inferred='Five-bay side rhythm, stone sections, wheel divisions, gate and ironwork estimated. Tower hides the north end of the first bay.'

// The wheel occupies both the rectangular wall and the gable. Leave
// solid land at each spoke and carry the rebate round each pane.
function wheel(f){
  const y=8.87,r=2.58
  f.opening({id:'wheel',kind:'tracery',x:0,y,width:2*r,height:2*r,lights:10,bars:0},()=>{
    const cut=stoneTrace(mouldings(f,900)),glass=stoneTrace(glassFaces(f,900))
    const pale=reliefColour(dress),shadow=reliefColour(wall),pane=reliefColour('#4e606b','glass')
    const arc=(n,r,a=0,b=2*pi)=>Array.from({length:n+1},(_,j)=>{
      const t=a+j*(b-a)/n
      return [r*Math.sin(t),y+r*Math.cos(t)]
    })
    const ring=r=>arc(60,r).slice(1)
    const holes=[ring(.345)]
    for(let j=0;j<10;j++){
      const a=j*pi/5,b=a+pi/5
      holes.push([...arc(6,2.201,a+.031,b-.031),...arc(6,.515,b-.116,a+.116)])
    }
    cut.plane(shadow,0,[[-r,y-r],[r,y-r],[r,y+r],[-r,y+r]],[ring(2.51)])
    cut.bevel(pale,ring(2.54),-.016,ring(2.47),.145)
    cut.bevel(pale,ring(2.47),.145,ring(2.34),.145)
    cut.bevel(pale,ring(2.34),.145,ring(2.27),.052)
    cut.plane(pale,.052,ring(2.27),holes)
    for(const opening of holes){
      const inner=insetContour(opening,.033)
      cut.bevel(pale,opening,.052,inner,-.017)
      cut.bevel(shadow,inner,-.017,inner,-.135)
      glass.plane(pane,-.135,inner)
    }
  })
}

function lancet(f,id,x,sill,height,width,rise){
  const light={tiers:[{head:height*.46},{rise:width*.231}]}
  traceryWindow(f,{id,x,sill,width,height,rise,design:{lights:[light,light]},
    jamb:.12,rail:.089,mullion:.128,stone,trim,pitch:.191,glass:'#495660'})
  f.box(x,sill-.097,.028,width+.369,.194,.311,dress)
}

function tower(end){
  const t=face(end,-7.6,-1.33),r=2.265
  t.box(0,7.93,0,4.21,17.54,4.21,wall)
  t.obstacle(0,0,2*r,2*r)
  t.footprint(0,0,2*r,2*r)
  t.cyl(0,19.89,0,.08,3.19,6.67,blue,4,0,0,pi/4)
  for(let i=0;i<4;i++){
    const outer=face(face(t,0,0,i*pi/2),0,r)
    const f=end.elevation('tower-'+i,outer,{width:2*r-(i%2?.32:0),base:-.84,top:16.7,wall,skin:true})
    if(i!==2)lancet(f,'belfry',0,12.917,3.286,1.77,.974)
    f.gable(0,16.54,-.023,.27,1.86,4.48,dress,pi/2)
    for(const k of sides)f.beam(k*2.273,16.59,.154,0,18.474,.154,.209,dress)
    for(const y of [.691,8.352,12.15,16.46])f.box(0,y,.015,4.894,.218,.334,dress)
    if(i===0||i===3)for(const k of sides){
      const x=k*1.981
      f.box(x,4.015,.127,.48,8.45,.314,wall)
      f.box(x,8.192,.118,.515,.247,.374,dress)
      f.obstacle(x,.128,.48,.314)
    }
  }
}

// Front here means James Street. From Cowley Road the right hand
// return is the main entrance. Keep the whole way to the step open.
export function congregationalChurch(){
  const from=w(186,49.42),to=w(186,19),eaves=8.76
  const {front,rear,ends}=streetRange({id:'cowley-road/congregational',from,to,period:1905,
    depth:15,eaves,wall,source,inferred,gableEnds:[1],roof:{kind:'pitched',rise:6.97,cover:material('tile','#87493b')}})
  const end=ends[1]
  wheel(end)
  const sill=gradedSill(end,0,2.4,.27)
  end.door({id:'entry',width:2.18,sill,height:2.507,kind:'boarded',paired:true,paint:oak,fanlight:'round',fanHeight:1.023})
  end.box(0,sill-.081,.161,2.57,.162,.489,dress)
  end.box(0,sill-.267,.337,2.83,.214,.895,dress)
  for(const k of sides)end.beam(k*7.5,eaves,.128,0,eaves+7.098,.128,.276,dress)
  tower(end)
  for(const f of [front,rear]){
    // Stop before the projecting tower. With the old full-length
    // pitch the last head and jamb disappeared into the masonry.
    const span=f.w-(f===front?3.595:0),pitch=span/5
    for(let i=0;i<5;i++)lancet(f,'aisle-'+i,(i+.5)*pitch-f.w/2,2.055,5.486,2.11,1.061)
    for(let j=1;j<5;j++){
      const x=j*pitch-f.w/2
      buttress(face(f,x,0),{height:6.99,width:.724,depth:.676})
      f.box(x,-.27,.338,.724,.54,.676,wall)
      f.obstacle(x,.34,.724,.68)
    }
    for(const y of [.691,1.851,8.352])f.box(span/2-f.w/2,y,.019,span,.153,.224,dress)
    eavesGutter(f,span,eaves-.081,.17,span/2-f.w/2)
    for(const j of [0,5]){
      const x=j*pitch-f.w/2+(j?-.42:.42)
      fallPipe(f,x,eaves-.081,groundLevel(f,x),.17)
    }
  }
  const gate=run(...w(190,16),...w(169,16))
  yardGate(gate,{clear:2.8,x:1,height:.836,pier:.447,wall,cap:dress})
  // From the iron gates across the setback to the broad first tread.
  pavedApron(end,-1.396,.78,2.792,2.445,3,3,.103,.126)
  const rail=run(...w(187.62,49.42),...w(187.62,22.63))
  rail.box(0,-.074,0,rail.w,1.122,.216,wall)
  rail.box(0,.521,0,rail.w,.098,.304,dress)
  ironwork(rail,{x:-rail.w/2,width:rail.w,height:1.227,rails:[.589,1.129]})
  rail.obstacle(0,0,rail.w,.221)
}
