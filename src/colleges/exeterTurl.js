import {retain} from '../core/placement.js'
import {crossGable} from '../architecture/gable.js'
import {turlLight} from './exeterWindows.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,pi,sides,gradedSill,pitch} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {hoodMould} from '../architecture/hood.js'
import {portals} from '../architecture/portal.js'
import {gableFace} from '../architecture/gable.js'
import {facingDepth,facade} from '../core/facade.js'

// POX0064966, Turl Street front of Exeter, c.1890, looking south.
// The oriels interrupt the first-floor string and sit above wider lights.
// March 2026 Street View kqEKAfCXSVttF_u3wn73Vw and 4_4o62x3eteMr3D2azhhkA
// resolve the gate orders, the stops of the labels and the splayed returns.
const wall=material('ashlar','#c5ad86'),trim='#dbc59e',shadow='#a28b68',lead='#555359'
const string={colour:shadow,mitres:[1,1],range:900,profile:[
  [-.02,-.082],[.12,-.082],[.128,-.066],[.14,-.066],[.146,-.082],
  [.165,-.082],[.182,-.058],[.182,.03],[-.02,.082]]}
const source='POX0064966, c.1890. OS 25-inch and EA surface. Street View Turl Street, March 2026.'
const inferred='Height of strings, window spacing, cusps, undercrofts, stack profiles and inner faces.'
const portal=portals({stone:'#cbb38d',trim})
const levels=[[2.48,2.03],[6.08,2.13],[9.46,1.84]]

function lights(f,id,x,y,n,h){
  const w=n*.593+.088
  f.opening({id,x,y,width:w,height:h,kind:'square',lights:n,rows:6,bars:0,trim:wall})
  hoodMould(f,{x,spring:y+h/2+.152,radius:w/2+.127,drop:.35,thickness:.104,colour:trim})
}

// A single continuous canted face. The recesses along the parapet
// follow both mitres, including the narrow side lights.
function oriel(f,x,base,height){
  const head=base+height+.48,top=head+.56
  const faces=f.bay({id:'oriel',x,base,top,width:height>4?3.13:2.56,frontWidth:height>4?2.02:1.54,projection:.79,
    joinery:'square',lights:height>4?3:2,returnLights:1,rows:8,bars:1,y:base+.48+height/2,height,
    surround:wall,trim,courses:[base+.14,head+.18,top],
    // Carry the two mitres down to the corbel. The successive beds
    // are inferred within the clearance above the lower hood.
    support:{strips:[
      [[base-.589,.48,.23],[base-.546,.53,.31],[base-.49,.54,.31]],
      [[base-.468,.61,.43],[base-.416,.64,.47]],
      [[base-.382,.637,.455],[base-.314,.72,.58],[base-.231,.86,.82]],
      [[base-.202,.91,.9],[base-.151,.91,.9]],
      [[base-.128,.982,.98],[base-.078,1.022,1.04]],
      [[base-.041,1.022,1.04],[base,1,1]]
    ]}})
  for(const facet of faces){
    const p=retain(facet,'oriel-parapet')
    const n=facet===faces[0]?4:2
    for(let i=0;i<n;i++){
      const u=p.w*((i+.5)/n-.5)
      p.box(u,head+.381,.009,.182,.214,.023,shadow)
      p.box(u,top+.102,.021,.192,.198,.198,trim)
      if(height>4)p.box(u,base+.293,.036,.215,.215,.091,trim,0,pi/4)
    }
  }
}

// Wilson ABDMS018172. From either edge of the tower the first pair
// precedes a triple. The ladder of narrow stair lights breaks the rhythm.
// Thomas POX0333584 (1970) supplies the obscured chapel end only.
function court(rear,north,m){
  const bays=north?[[-5.54,2],[-8.38,3],[-11.19,1],[-14.21,3],[-17.58,2],[-20.71,2]]:
    [[5.56,2],[8.4,3],[11.43,2],[14.88,3]]
  for(const [i,[z,n]] of bays.entries()){
    const u=m-z
    for(const [j,[y,h]] of levels.entries()){
      if(!j&&i===2){
        const sill=gradedSill(rear,u,1.26)
        rear.door({id:'stair-'+i,x:u,width:1.26,height:2.65,sill,kind:'boarded'})
        hoodMould(rear,{x:u,spring:sill+2.83,radius:.87,drop:.38,colour:trim})
        rear.box(u,sill-.09,.19,1.74,.18,.46,shadow)
      }else lights(rear,'room-'+i+'-'+j,u,y,n,h)
    }
    if(i!==2){
      rear.opening({id:'cellar-'+i,x:u,y:.49,width:.94,height:.487,kind:'square',lights:2,rows:2,bars:0,trim:shadow})
    }
  }
  const a=north?m+4:m-16.99,b=north?m+22.9:m-4
  for(const y of [.94,1.134,3.815,7.483,10.84,11.49]){
    if(y<11)rear.course({y,z:.034,height:.135,depth:.26,material:trim,from:a,to:b})
    else rear.box((a+b)/2,y,.025,b-a,.145,.367,trim)
  }
  rear.box((a+b)/2,11.23,-.112,b-a,.474,.33,wall)
  // Low paired garret casements behind the court parapet, visible
  // from the Hall corner (Commons Exeter College Quad 6104451171).
  const attic=north?[-5.71,-8.02,-10.33,-12.64,-14.95,-17.26,-19.57]:[5.68,7.77,9.86,11.95,14.04,16.13]
  for(const [i,z] of attic.entries()){
    const g=crossGable(rear,'garret-'+i,{x:m-z,width:1.43,base:11.47,
      eaves:12.365,rise:.326,depth:1.83,z:-.674,wall,cover:lead})
    g.opening({id:'pair',x:0,y:11.968,width:1.171,height:.644,kind:'casement',lights:2,rows:2})
    for(const k of sides)g.box(k*.664,11.925,-.663,.106,.91,1.352,lead)
  }
  for(const z of north?[-9.95,-16.06,-21.94]:[9.94,13.06]){
    rear.cyl(m-z,5.53,.162,.058,.058,11.19,lead,9)
    rear.box(m-z,10.76,.183,.279,.322,.24,lead)
  }
}

export function flues(f,x){
  f.box(x,13.07,-4,1.13,3.3,2.56,wall)
  for(const y of [14.57,14.79])f.box(x,y,-4,1.29,.18,2.73,trim)
  for(let i=0;i<4;i++){
    const z=-4+(i-1.5)*.637
    f.cyl(x,16.14,z,.317,.34,2.72,wall,8)
    for(const y of [14.98,17.28,17.493])f.cyl(x,y,z,.389,.4,.159,trim,8)
    f.cyl(x,17.586,z,.238,.238,.044,lead,8)
  }
  f.flue(x,17.58,-4)
}

// The Brasenose Lane gable needs a cut end AND the full street rebate.
// Stop the core short on three sides, including the depth of the end leaf.
function laneReturn(s,site){
  const {width:w,depth:d,eaves:h,frontDepth:a,roof}=site,b=building(s,site)
  const base=-1.42
  s.block(0,-d/2,w,d)
  s.box(-facingDepth/2,(h+base)/2,(-d-a+facingDepth)/2,w-facingDepth,h-base,d-a-facingDepth,wall)
  pitch(s,0,h,-d/2,w,d,roof.rise,roof.cover,wall,[-1])
  s.cut=facade(s,w,h,base,wall,a)
  const end=face(s,w/2,-d/2,pi/2)
  gableFace(end,{width:d,base,eaves:h,rise:roof.rise,wall})
  return {front:b.elevation('front',s,{base}),rear:b.elevation('rear',face(s,0,-d,pi),{base,skin:true}),
    ends:{1:b.elevation('lane',end,{width:d,base,top:h+roof.rise})}}
}

function wing(b,name,start,end,axes,stacks){
  // Keep the chapel abutment at x=4.06. At the bend by Swiss
  // Cottage the west arris steps back inside the traced footway.
  const street=name==='north'?-3.86:-4.06
  const w=end-start,s=face(b,street,(start+end)/2,-pi/2)
  s.w=w
  const site={id:'exeter/turl/'+name,period:1913,source,inferred,width:w,
    frontDepth:.4,depth:4.06-street,eaves:11.12,wall,roof:{rise:2.83,cover:lead}}
  const {front:f,rear,ends}=name==='north'?streetRange(site,s):laneReturn(s,site)
  for(const y of [.36,1.19,4.26,7.92,10.82,11.29]){
    f.course({y,z:.036,height:.134,depth:.249,material:y===.36?shadow:trim})
    if(y>1)f.box(0,y+.087,.088,w,.047,.294,shadow)
  }
  f.box(0,11.14,-.046,w,.284,.24,wall)
  for(const [i,[x,n,bay]] of axes.entries()){
    for(const [j,[y,h]] of levels.entries()){
      if(bay&&j===1)oriel(f,x,4.32,2.68)
      else turlLight(f,'light-'+i+'-'+j,x,y,n,h,wall)
    }
  }
  for(const z of stacks){
    flues(retain(f,'turl-flues'),z)
    const pipe=retain(f,'turl-pipe')
    pipe.cyl(z,5.45,.238,.067,.067,11.09,'#4c4945',9)
    for(const y of [1.3,4.31,7.94,10.92])pipe.cyl(z,y,.237,.101,.101,.142,lead,9)
  }
  court(rear,name==='north',(start+end)/2)
  if(ends[1]){
    const g=ends[1]
    for(const [i,[y,h]] of levels.entries())lights(g,'lane-'+i,2.07,y,2,h)
    lights(g,'attic',0,12.054,2,1.242)
    for(const y of [.36,1.19,4.26,7.92,10.82,11.29])g.box(0,y,.036,8.12,.134,.249,trim)
    for(const k of sides)g.beam(k*4.06,11.21,.084,0,14.08,.084,.233,trim)
    g.cyl(0,14.452,0,.061,.192,.954,trim,8)
  }
}

function gate(b){
  const s=face(b,-4.44,0,-pi/2),w=8,d=8.88,h=18.81
  const model=building(s,{id:'exeter/turl/gate',period:1913,source,inferred,width:w,depth:d,eaves:h,wall})
  const front=model.elevation('front',s,{base:-1.1,skin:true})
  const quad=model.elevation('quad',face(s,0,-d,pi),{base:-1.1,skin:true})
  for(const k of sides){
    s.box(3*k,2.17,-d/2,2,6.54,d-2*facingDepth,wall)
    s.block(3*k,-d/2,2,d)
  }
  s.box(0,9.77,-d/2,w,8.66,d-2*facingDepth,wall)
  s.box(0,(h+14.1)/2,-d/2,w-2*facingDepth,h-14.1,d-2*facingDepth,wall)
  portal(front,{id:'passage',width:4,height:5.44,spring:3.44,depth:d,gates:true,cut:true,rear:quad})
  for(const f of [front,quad]){
    for(const k of sides){
      f.box(k*2.61,2.86,.089,.159,5.88,.266,trim)
      f.box(k*3.29,1.21,.089,1.48,.208,.394,trim)
      lights(f,'belfry-'+k,k*1.83,16.38,2,1.69)
    }
    f.box(0,5.83,.114,5.39,.173,.41,trim)
    for(const y of f===front?[8.66,14.49,18.11]:[9.55,14.49,18.11]){
      if(y<14.1)f.moulding({...string,y,mitres:[0,0],stopAt:f===front?['oriel']:[]})
      else f.moulding({...string,y})
    }
    if(f===front){
      oriel(f,0,6.67,5.31)
      hoodMould(f,{spring:5.99,radius:2.62,drop:2.57,colour:trim})
      // Blind niche between the upper lights, empty on the Turl.
      f.box(0,16.41,.026,.721,2.31,.09,shadow)
      for(const k of sides)f.box(.403*k,16.41,.129,.113,2.358,.274,trim)
      for(const y of [15.18,17.62])f.box(0,y,.17,1.041,.141,.39,trim)
    }
    else for(const y of [7.94,12.05])lights(f,'quad-'+y,0,y,3,2.07)
  }
  const returns=sides.map(k=>{
    const side=model.elevation(k<0?'north':'south',face(s,k*w/2,-d/2,k*pi/2),{width:d,base:14.1,skin:true})
    for(let i=-1;i<=1;i++)lights(side,'bell-'+i,i*2.44,16.36,2,1.64)
    for(const y of [14.49,18.11])side.moulding({...string,y})
    return side
  })
  s.box(0,h-.04,-d/2,w-.26,.16,d-.26,lead)
  for(const side of [front,quad,...returns]){
    const span=side.w
    side.box(0,h,0,span+.16,.234,.46,trim)
    for(let i=0;i<6;i++){
      const u=(i-2.5)*(span-.72)/5
      side.box(u,h+.431,0,.754,.72,.41,wall)
      side.box(u,h+.822,0,.831,.104,.52,trim)
    }
  }
}

export function exeterTurl(b){
  wing(b,'north',-36.44,-4,[[-14.81,1],[-12.22,3],[-9.42,1],[-6.92,2],
    [-3.61,3,true],[-.72,2],[1.84,3],[4.43,1],[6.96,3],[9.83,1],[12.21,3],[14.81,1]],[3.39,13.84])
  gate(b)
  wing(b,'south',4,27,[[-10.24,2],[-7.57,3],[-4.79,1],[-2.05,3],[.74,1],[3.28,3],[6.26,3,true],[9.43,1]],[-6.06,1.56])
}
