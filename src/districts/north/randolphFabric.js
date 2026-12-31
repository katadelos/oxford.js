import {randolphFirst} from '../../survey/randolph.js'
import {retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {profile} from '../../architecture/geometry/moulding.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {facetedBay,cantedPlan} from '../../architecture/masonry/facetedBay.js'
import {leaf,rosette} from '../../architecture/ornament/relief.js'
import {randolphLight} from './randolphLights.js'

// Looking south from the Ashmolean. The set-back over the reading
// rooms runs through to the two blind inner cheeks of the end blocks.
export const half=19.22,centre=9.95,wing=half-centre,recess=2.64
export const east=27.70,west=21,back=11.86,porch=4.96,tower=6.72
export const cornice=17.32,lower=14.53,first=randolphFirst,second=10.56,third=14.04
export const wall=material('brick','#c4a783'),stone=material('ashlar','#dac9a7')
export const pale='#e4d8bf',plinth='#a09077',iron='#302e2a',slate='#554f4e',lead='#686664'

const bead=profile(-.01,-.054).projection(.062).astragal(.023).fillet(.029).weather(.064,.032).points
const string=profile(-.01,-.106).projection(.062).ovolo(.039,.04).projection(.028)
  .fillet(.074).weather(.125,.083).points
const foot=profile(-.01,-.151).projection(.14).fillet(.162).weather(.14,.124).points
const table=profile(-.017,-.207).projection(.195).cavetto(.106,.074)
  .projection(.047).fillet(.107).weather(.23,.058).points

export function courses(g,levels,mitres=[1,1],width=g.w){
  for(const y of levels){
    const spring=y===4.28||y===8.57||y===12.66||y===15.97||y===19.43
    g.moulding({y,from:-width/2,to:width/2,mitres,colour:spring?'#c8ad83':stone,
      profile:spring?bead:string,clearance:.078})
  }
}

export function base(g,mitres=[1,1]){
  g.moulding({y:.016,profile:[[-.013,-.773],[.099,-.773],[.099,.773],[-.013,.773]],colour:plinth,mitres})
  g.moulding({y:.825,profile:foot,colour:'#b5a789',mitres,clearance:.148})
}

export function drain(g,x,y,base=-.011){
  downpipe(retain(g,'rainwater'),{path:[[x,y,.228],[x,y-.46,.228],[x,y-.67,.146],[x,base+.208,.146],
    [x,base+.048,.265],[x,base,.265]],radius:.054,head:false})
}

export function eaves(g,h,from=-g.w/2,to=g.w/2,mitres=[1,1]){
  g.moulding({y:h-.69,from,to,mitres,colour:'#c7aa81',profile:bead})
  g.moulding({y:h-.394,from,to,mitres,colour:stone,profile:bead})
  g.moulding({y:h,from,to,mitres,colour:stone,profile:table})
  const bricks=retain(g,'corbel-table'),n=Math.round((to-from)/.473)
  for(let j=0;j<n;j++){
    const x=from+(j+.5)*(to-from)/n
    bricks.box(x,h-.471,.071,.174,.311,.154,stone)
    bricks.box(x,h-.334,.125,.207,.159,.256,stone)
    bricks.box(x,h-.247,.15,.217,.099,.309,pale)
  }
  gutter(g,{path:[[from-.19*mitres[0],h,.231],[to+.19*mitres[1],h,.231]]})
}

// Foliage on both the oversailing course and the bed above the corbel.
// Follow the splay independently so the last leaf dies at the corner.
function frieze(bay,y){
  bay.band(y,'#937d61',[[0,-.106],[.061,-.106],[.061,.106],[0,.106]])
  for(const {plane,width} of bay.facets){
    const n=Math.round(width/.195),fruit=retain(plane,'foliage')
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*width
      for(const k of sides)leaf(plane,{x,y:y-.088,z:.066,angle:k*.49,size:.17,
        lobes:2,veins:false,colour:'#cbb590',range:90})
      fruit.ball(x,y-.046,.096,.037,.046,.032,stone)
    }
  }
  for(const k of sides)bay.band(y+k*.151,stone,bead)
}

function shaft(f,x,z,sill,top){
  const p=retain(f,'oriel-shaft')
  const low=sill+.069,high=top-.216
  p.cyl(x,(high+low)/2,z,.087,.095,high-low,'#aa9176',12)
  p.cyl(x,low-.048,z,.125,.15,.128,stone,12)
  for(const y of [low,high])p.cyl(x,y,z,.12,.12,.053,pale,14)
  p.cyl(x,high+.102,z,.187,.096,.187,stone,12)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    leaf(face(p,x+.117*Math.sin(a),z+.117*Math.cos(a),a),
      {y:high+.027,size:.167,colour:'#bea683',veins:false,lobes:2,range:90})
  }
  p.cyl(x,top-.018,z,.191,.187,.059,pale,12)
}

// Taunt POX0146874. The three kinds of canted window share dressings,
// but only Beaumont's end oriels have a hanging base and slate cap.
export function bay(model,g,id,x,kind){
  const hanging=kind==='wing',middle=kind==='hall',tall=kind==='south'
  const width=hanging?3.56:middle?4.51:4.32,frontWidth=middle?2.18:hanging?1.84:2.14
  const depth=middle?1.62:hanging?1.27:1.04
  const plan=cantedPlan({width,frontWidth,projection:depth})
  const bottom=middle?first:hanging?6.21:-.77,top=middle?14.57:tall?14.24:hanging?10.49:10.54
  const f=face(g,x,0)
  g.part(id,{kind:'bay',x,y:(bottom+top)/2,width,height:top-bottom,projection:depth,frontWidth})
  g.abut(g,{x,width,base:bottom,top})
  const b=facetedBay(model,f,{id,plan,wall,base:bottom,top,
    support:hanging?{colour:stone,strips:[
      [[2.87,.039,.065],[3.36,.111,.144],[4.28,.115,.149]],[[4.32,.165,.201],[4.39,.18,.21]],
      [[4.72,.29,.31],[4.79,.375,.398]],[[4.81,.432,.49],[4.95,.432,.49]],
      [[5.013,.457,.52],[5.094,.52,.574],[5.168,.64,.663]],[[5.24,.711,.721],[5.353,.722,.749]],
      [[5.455,.768,.783],[5.53,.854,.889],[5.594,.953,.968]],[[5.7,1],[bottom,1]]
    ]}:undefined,
    roof:hanging?{y:top+.054,out:.098,ridge:[[0,14.12,0]],colour:slate,
      hip:{width:.073,material:lead}}:undefined})
  const tiers=[]
  if(!middle&&!hanging){
    tiers.push([1.185,3.968,'bay'])
    f.footprintPolygon(plan)
    f.obstacle(0,depth/2,frontWidth,depth)
    for(const k of sides){
      const side=b.facets[k<0?0:2]
      side.plane.obstacle(0,-.072,side.width-.014,.144)
    }
    b.band(0,plinth,[[0,-.767],[.099,-.767],[.099,.769],[0,.769]])
    b.band(.825,'#b5a789',foot)
    b.band(first,stone,string)
  }
  tiers.push([6.656,middle?2.958:3.017,middle?'oriel':'bay'])
  if(middle||tall){
    tiers.push([10.863,2.775,middle?'oriel':'bay'])
    b.band(second,stone,string)
  }
  for(const [i,[y,h,style]] of tiers.entries()){
    for(const [j,leaf] of b.leaves.entries()){
      randolphLight(leaf,'tier-'+(i+1),0,y,leaf.w-(j===1?.41:.466),h,style,j===1?2:1)
    }
    // The corner shaft bears on the canted stool, not the sill in
    // the adjacent reveal. Carry the weathering round the arris.
    b.band(y-.059,stone,[[0,-.085],[.142,-.085],[.172,-.063],[.172,.011],[.131,.029],[0,.029]])
    for(const k of sides)shaft(f,k*frontWidth/2,depth+.033,y,y+h-.291)
  }
  if(hanging){
    frieze(b,5.954)
    frieze(b,top-.284)
    retain(f,'oriel-finial').cyl(0,14.165,.036,.027,.072,.31,iron,8)
  }else if(middle)frieze(b,top-.27)
  else b.band(top-.21,stone,bead)
  b.weather({y:top-.012,rise:.054,out:.115,thickness:.083,colour:lead})
}

export function roundel(f,x){
  const g=retain(f,'dining-roundel')
  g.cyl(x,5.075,.018,.335,.335,.052,stone,24,0,pi/2)
  g.cyl(x,5.075,.052,.252,.252,.025,'#877053',24,0,pi/2)
  rosette(g,{x,y:5.075,z:.07,petals:6,size:.426,colour:'#ddc8a6'})
}
