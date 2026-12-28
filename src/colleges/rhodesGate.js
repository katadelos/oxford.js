import {material,reliefColour} from '../architecture/materials.js'
import {crest,statues,bayHead} from './rhodesCarving.js'
import {repeatColumn} from '../architecture/classical/orders.js'
import {jointedArch} from '../architecture/masonry/jointedStone.js'
import {samples,sweep,revolve,loft} from '../architecture/geometry/surfaces.js'
import {inscription,shield,keystone} from '../architecture/ornament/sculpture.js'
import {face,trim,sides,pi} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {projection,gateTower,stoneLight} from '../architecture/stoneRange.js'
import {placed} from '../core/placement.js'
import {panel} from '../architecture/craft/oak.js'
import {solomonicColumn} from '../architecture/baroque/column.js'
import {carving} from '../architecture/ornament/relief.js'
import {profile,course} from '../architecture/geometry/moulding.js'

const stonework=reliefColour('#cbb794','ashlar'),oak=reliefColour('#724427','wood')

// July 2026 Street View sRsQ3ROokuKaB4fgsWAtNw. The two leaves below
// the segmental timber screen are shown swung back against the jambs.
// The hidden lining and spacing of the transverse bands are inferred.
function passageJoinery(f,depth){
  const timber=carving(f,{y:2.84,z:-.38,colour:material('wood','#68402a'),range:280})
  const arc=samples(26,t=>[-1.62*Math.cos(t*pi),1.5*Math.sin(t*pi)])
  timber.slab(arc,-.16,.18)
  timber.block(0,.023,.041,3.25,.132,.17,.013)
  for(const k of sides){
    const leaf=face(f,k*1.54,-1.205,-k*pi/2)
    leaf.box(0,1.424,-.043,1.618,2.815,.095,material('wood','#583623'))
    leaf.obstacle(0,-.034,1.617,.126)
    for(const x of [-.398,.398])for(let i=0;i<4;i++)
      panel(placed(leaf,x,0,0,.038+.693*i),{width:.786,height:.692,style:'raised'})
    leaf.cyl(-k*.62,1.28,.103,.067,.055,.096,material('brass','#aa8751'),10,0,pi/2)
    const rake=[[0,.978,.073],[k*1.17,.11,.073]]
    timber.tube(rake,.065,{section:[[-1,-1],[1,-1],[1,1],[-1,1]],caps:true})
    timber.tube([[0,.839,.051],[k*.854,.153,.051]],.033)
    for(const x of [.3,.62,.94])timber.block(k*x,.697,.025,.118,.913-.48*x,.06,.015)
    for(let j=0;j<3;j++){
      const z=-2.1-(depth-2.16)*(j+.5)/3
      f.box(1.59*k,1.407,z,.088,2.83,(depth-2.18)/3,material('ashlar','#b39e7f'))
      f.box(1.545*k,2.78,z,.167,.159,(depth-2.16)/3,material('ashlar',trim))
    }
  }
  timber.block(0,.586,.093,.162,.904,.153,.031)
  sweep(f,oak,arc.map(([x,y])=>[x*.948,2.84+y*.949,-.338]),
    [[-.068,-.097],[.067,-.097],[.067,.063],[.018,.085],[-.068,.063]],{up:[0,0,1],closed:true})
  for(const z of [-2.11,-depth+.12]){
    sweep(f,stonework,arc.map(([x,y])=>[x,2.85+y,z]),
      [[-.128,-.104],[.03,-.104],[.03,.104],[-.128,.104]],{up:[0,0,1],closed:true})
  }
  for(const k of sides)f.box(k*1.57,1.414,-.45,.144,2.864,.211,material('wood','#633823'))
}

// Break each course forward over the two pairs of columns and follow
// the three chords of the oriel. The uppermost break carries the crest.
function cornices(f){
  const cap=profile(-.084,0,.004).projection(.114).fillet(.057).ovolo(.063,.062)
    .fillet(.033).projection(.053).fillet(.081).weather(.128,.057).points
  const base=profile(-.077).projection(.126).fillet(.055).cymaRecta(.082,.078).fillet(.027).points
  for(const y of [4.556,9.014,14.156]){
    const half=[[-3.07,-.06],[-3.07,.662],[-1.83,.662],[-1.83,.158]]
    if(y>14)half.push([-.756,.158],[-.756,.602])
    else half.push([-1.094,.158],[-1.094,.455],[-.353,.641])
    const path=half.concat(half.slice().reverse().map(([x,z])=>[-x,z]))
    course(f,stonework,path.map(([x,z])=>[x,y,z]),cap)
    course(f,stonework,path.map(([x,z])=>[x,y-.158,z-.028]),base)
    // Solid bearing from the broken front line to the masonry.
    loft(f,stonework,[y-.158,y+.281].map(v=>path.map(([x,z])=>[x,v,z-.043])),
      {smooth:false,caps:true})
  }
}

// The larger Roman numeral letters in the High Street chronogram sum
// to 1911. Scale them from the same baseline, keeping the word spacing.
function dedication(f){
  const glyphs={':':[[[3,2],[3,2.7]],[[3,5],[3,5.7]]]}
  for(const [text,x,y,w] of [['E:LARGA:MVNIFICENTIA',0,9.966,3.738],['CAECILII',-1.234,9.59,1.294],['RHODES',1.227,9.59,1.269]]){
    const widths=Array.from(text,c=>c===':'?.38:c==='I'?.63:c==='M'?1.24:1)
    const scale=w/widths.reduce((a,b)=>a+b)
    let u=x-w/2
    for(const [i,c] of Array.from(text).entries()){
      const step=scale*widths[i]
      inscription(f,{text:c,x:u+step/2,y,z:.276,height:'MDCLXVI'.includes(c)?.257:.193,
        range:180,colour:'#b39a74',glyphs})
      u+=step
    }
  }
}

// In the close view, the gate oriel has three facets between a pair
// of narrow fixed lights. The sloping apron meets the arch cornice.
function gateOriel(model,gate,dressed){
  gate.part('oriel',{kind:'bay',x:0,y:7.146,width:2.183,height:3.793,projection:.604,lights:3})
  const run=.706,angle=.251,drop=run*Math.tan(angle)
  for(const k of [-1,0,1]){
    const plane=face(gate,k*run,.604-Math.abs(k)*drop/2,k*angle)
    const width=run/Math.cos(k*angle)
    const light=projection(model,['oriel-left','oriel-centre','oriel-right'][k+1],plane,
      {width,base:5.227,top:9.073,depth:.639,wall:dressed})
    stoneLight(light,'light',0,7.157,width-.117,3.078,1)
    for(const y of [5.444,8.883])light.box(0,y,.034,width+.03,.178,.121,trim)
    if(k){
      stoneLight(gate,k<0?'side-left':'side-right',k*1.427,7.154,.503,3.023,1)
      gate.box(k*1.057,7.154,.229,.115,3.827,.463,dressed)
    }
  }
  course(gate,stonework,[[-1.09,4.785,.438],[-.353,4.785,.619],[.353,4.785,.619],[1.09,4.785,.438]],
    profile(-.633).projection(.688).weather(.051,.069).fillet(.362).ovolo(.046,.048).fillet(.046).points)
  for(const y of [5.32,8.773])course(gate,stonework,
    [[-1.108,y,.093],[-1.108,y,.436],[-.353,y,.628],[.353,y,.628],[1.108,y,.436],[1.108,y,.093]],
    profile(-.046).projection(.092).fillet(.053).ovolo(.031,.043).fillet(.04).points)
}
export function rhodesGate(front,d,evidence,dressed,limestone,cover){
  const frame=face(front,0,.63)
  frame.w=6
  const dimensions={depth:d+1.28,eaves:14.26,radius:1.62,spring:2.85,rise:1.5,wall:dressed}
  const model=building(frame,{...evidence,...dimensions,id:'high-street/95-101/gate',width:6,
    storeys:[7.18,12.05],roof:{kind:'pediment',rise:1.44}})
  const [gate,court]=gateTower(model,frame,dimensions)
  jointedArch(face(gate,0,.233),{width:3.298,spring:2.864,rise:1.513,band:.256,depth:.319,
    count:13,base:-.206,key:false,rows:6})
  passageJoinery(gate,dimensions.depth)
  cornices(gate)
  keystone(gate,{y:4.339,z:.155,size:.733,width:.944,mask:'green'})
  const cartouche=carving(gate,{y:4.377,z:.467,range:240,colour:'#bba67f'})
  cartouche.oval(0,0,0,.312,.319,.254)
  for(const k of sides)cartouche.slab([[.14,-.061],[.29,.005],[.425,.041],[.585,.045],
    [.671,.168],[.423,.137],[.212,.163]].map(([x,y])=>[k*x,y]),-.365,.462,.029)
  shield(gate,{y:4.398,z:.692,size:.351,colour:'#965543'})
  const positions=[]
  for(const k of sides){
    const x=k*2.374
    for(const u of [2.103,2.673]){
      positions.push({x:k*u,z:.347})
      revolve(gate,stonework,[[.574,.312],[.678,.31],[.728,.258],[.773,.291],[.819,.254],
        [.89,.239],[3.938,.204],[3.986,.246],[4.037,.257],[4.108,.29]],
        {x:k*u,z:.302,steps:18,creases:[2,4,6],caps:true})
    }
    gate.box(x,.118,.271,1.23,1.073,.722,limestone)
    gate.box(x,4.255,.29,1.224,.342,.679,dressed)
    for(const y of [.62,4.066])course(face(gate,x,0),stonework,
      [[-.589,y,.02],[-.589,y,.584],[.589,y,.584],[.589,y,.02]],
      profile(-.055).projection(.115).fillet(.052).ovolo(.048,.051).fillet(.063).points)
    for(const y of [1.375,2.539,3.695])
      carving(gate,{x,y,z:-.014,colour:'#c5af8d',range:540}).block(0,0,0,1.172,.49,.652,.029)
    gate.box(x,6.926,.148,1.087,4.364,.383,dressed)
    for(let i=0;i<6;i++)gate.box(x,5.056+i*.689,.283,1.056,.638,.217,limestone)
    stoneLight(gate,k<0?'attic-left':'attic-right',k*1.244,11.902,1.049,2.374,2)
    gate.box(k*2.384,14.106,.301,1.109,.433,.834,dressed)
    solomonicColumn(face(gate,k*.498,.415),{y:10.603,height:2.067,radius:.118,
      turns:k*2.24,amplitude:.348,colour:'#bfa885',trim:'#cfb68e',order:'ionic'})
  }
  for(const k of sides)gate.box(k*2.384,9.348,.309,1.219,.121,.688,dressed)
  gate.box(0,13.386,.072,1.371,1.433,.239,limestone)
  for(const k of sides)gate.box(k*.51,12.693,.261,.354,.096,.682,dressed)
  repeatColumn(gate,positions,{horizon:false,y:9.402,height:4.503,radius:.214,order:'corinthian',drums:6})
  statues(gate,'king',sides.map(k=>({x:k*2.374,y:5.982,z:.654,wall:.386})))
  gate.box(0,11.634,.084,1.198,2.344,.239,limestone)
  statues(gate,'suit',[{x:0,y:10.751,z:.461,wall:.201}])
  gateOriel(model,gate,dressed)
  gate.box(0,9.939,.122,4.109,1.174,.301,dressed)
  dedication(gate)
  bayHead(gate,9.277,1.807,.527)
  gate.box(0,14.959,-5.548,5.862,1.424,10.52,limestone)
  gate.box(0,15.702,-5.548,5.904,.137,10.607,cover)
  gate.gable(0,14.353,-.019,.677,1.71,6.257,dressed,pi/2)
  crest(gate)
  return court
}
