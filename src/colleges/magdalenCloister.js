import * as T from 'three'
import {site} from '../core/site.js'
import {court} from '../survey/eastSurvey.js'
import {masonry} from '../districts/west/castle.js'
import {face,opening,pitch,stack,surface,trim,stone,shadow,iron,oak,ash,pi,sides} from '../districts/central/highSouthStone.js'
import {crest,tip} from './collegeGothic.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'

// 1906 ground plan, Magdalen College Archives, reproduced in Donald
// Insall Associates, Riverside Project, pl. 2.31. The 1874 OS detail
// (pl. 2.21) also shows the open walks and the steps into the garth.
// Dimensions in the same frame as the court paths in eastSurvey.
// EA 1 m DSM–DTM, Earth at 1112,292 and 1108,317: low south walk,
// chapel ridge c.15.6 m, tiled ranges 13 m, flat tower deck 18 m.
const R=pi/2,roof='#685c55',lead='#707478',dark='#625545',glass='#354145'
const ochre='#b89d75',pale='#e4d4b7'
const west=19.65,east=56.85,north=-68.75,south=-24.35
const width=east-west,length=south-north,midX=(east+west)/2,midZ=(north+south)/2

// The soffits and their mouldings follow the same low, pointed arcs.
function head(x,y,w,rise,n=5){
  const points=[]
  for(let i=-n;i<=n;i++){
    const t=1-Math.abs(i)/n
    points.push([x+Math.sign(i)*w*.5*(1-t*t),y+rise*(1.47*t-.47*t*t)])
  }
  return points
}
function mould(b,points,z,t,c){
  for(let i=1;i<points.length;i++)b.beam(...points[i-1],z,...points[i],z,t,c)
}
function wall(b,x,y,z,w,h,d,c=stone){
  masonry(b,x,y,z,w,h,d,c,0,'ashlar')
}
function hood(b,x,y,w){
  b.box(x,y,.184,w+.54,.112,.36,trim)
  for(const k of sides)b.box(x+k*(w/2+.188),y-.162,.205,.124,.38,.297,trim)
}
function lights(b,x,y,w,h,n){
  opening(b,x,y,w,h,n,0,stone)
  hood(b,x,y+h/2+.19,w)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*w/n
    mould(b,head(u,y+h/2-.33,w/n,.31,2),.205,.075,trim)
  }
  for(const k of sides)b.box(x,y+k*h/6,.167,w,.042,.052,iron)
}

// One pierced spandrel per straight run, including the undersides.
export function arcade(b,w,count,opening,base,rise,depth,h,round=false){
  const step=w/count
  const shape=new T.Shape()
  shape.moveTo(-w/2,h)
  for(let j=0;j<count;j++){
    const x=step*(j+.5)-w/2
    if(round)shape.absellipse(x,base,opening/2,rise,pi,0,true)
    else for(const [u,y] of head(x,base,opening,rise))shape.lineTo(u,y)
  }
  shape.lineTo(w/2,h)
  shape.closePath()
  const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:ash}))
  mesh.position.z=-depth
  mesh.receiveShadow=mesh.castShadow=true
  b.add(mesh)
}

// Magdalen, "The weird and wonderful hieroglyphics" (2023 photographs).
// Grouped silhouettes of beasts, birds and cloaked figures on crocketed
// shafts. The order and individual sculpture are interpretive.
function figure(b,x,i){
  const u=face(b,x,.37),c=i%2?stone:trim
  u.box(0,1.91,0,.48,4.08,.66,stone)
  for(const y of [.45,1.04,3.67,4.37])u.box(0,y,0,.68,.15,.85,trim)
  u.box(0,4.05,.13,.52,.6,.53,ochre)
  for(const k of sides)u.box(k*.116,4.07,.405,.106,.24,.04,dark)
  if(i%3===0){
    u.cyl(0,4.85,.13,.165,.318,.86,c,7)
    u.ball(0,5.44,.12,.18,.243,.184,c)
    for(const k of sides)u.beam(k*.16,5.17,.154,k*.09,4.95,.408,.154,c)
  }else{
    u.ball(0,4.87,.12,.29,.469,.264,c)
    u.ball(0,5.24,.308,.232,.202,.224,c)
    u.ball(0,5.19,.476,.149,.093,.16,ochre)
    for(const k of sides){
      u.cyl(k*.153,5.443,.299,.02,.093,.242,c,5)
      u.ball(k*.215,4.865,.058,.128,.349,i%3===1?.33:.185,c)
    }
  }
}

// Photochrom P.Z. 10,127 (LOC ppmsc.08768, 1890–1900). The ivy blankets
// both turrets and trails across the sill course; leave the oriel clear.
// Build a single irregular canopy with small, overlapping sprays of leaves.
function ivy(b){
  const vertices=[],colours=[]
  const palette=['#36432b','#49572b','#596534','#707436','#858344'].map(c=>new T.Color(c))
  let seed=918
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function spray(x,y,z,r){
    const point=(x,y,z,c)=>{vertices.push(x,y,z);colours.push(c.r,c.g,c.b)}
    const c=palette[Math.floor(random()*3)]
    for(let j=0;j<6;j++){
      const a=j*pi/3,t=a+pi/3
      point(x,y,z+r*.61,c)
      for(const v of [a,t])point(x+r*Math.cos(v),y+r*Math.sin(v),z,c)
      const u=x+Math.cos(a)*r*.65,h=y+Math.sin(a)*r*.74
      const leaf=palette[Math.floor(random()*5)]
      point(u-.092,h,z+r*.42,leaf)
      point(u+.125,h+.057,z+r*.46,leaf)
      point(u+.12-random()*.21,h-.197,z+r*.56,leaf)
    }
  }
  for(const k of sides){
    for(let j=0;j<69;j++){
      const y=.27+j*.256,x=k*(2.59+.147*Math.sin(y*1.94+k))
      const extent=.1+Math.min(.87,y*.096)+.14*Math.sin(y*2.73)
      for(let i=-2;i<=2;i++){
        const t=i*.43
        spray(x+t*extent,y+random()*.26,.93-.52*t*t+random()*.14,.21+random()*.229)
      }
    }
    // Anchor each vine to a pier. The two returns have different pitches.
    const stems=k<0?[[7.8,6.71],[12.78,3.82]]:[[7.58,3.42],[12.35,5.61],[17.11,2.18]]
    for(const [u,h] of stems){
      for(let j=0;j<h/.213;j++){
        const y=.23+j*.213,x=k*(u+.196*Math.sin(2*y+u))
        spray(x,y,.593+random()*.122,.22+random()*.274)
        if(j%7===0)for(let i=0;i<7;i++)
          spray(x+k*i*.182,y+i*.109,.53,.12+random()*.176)
      }
    }
    for(let j=0;j<(k<0?39:58);j++){
      const x=k*(3.12+j*.247)
      spray(x,3.93+.3*Math.sin(x*1.15)+random()*.35,.41,.31+random()*.32)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.receiveShadow=true
  b.add(mesh)
}

function cloisterWalk(b,w,n,low=false){
  const step=w/n,span=step-1.1
  arcade(b,w,n,span,2.54,.79,.54,3.96)
  b.box(0,3.93,-1.84,w,.21,3.72,low?lead:dark)
  b.box(0,3.89,.064,w,.18,.39,trim)
  b.box(0,3.68,-3.16,w,.21,.37,stone)
  if(low)crest(b,w,4.05,n*4)
  for(let j=0;j<=n;j++){
    const x=j*step-w/2
    b.box(x,1.21,-.272,1.1,2.68,.542,ash)
    b.block(x,-.27,1.1,.54)
    b.box(x,.431,-.217,1.29,.149,.85,trim)
    b.box(x,2.56,-.261,1.31,.147,.74,trim)
    b.box(x,3.67,-1.88,.164,.33,3.51,oak)
    if(j>0&&j<n)figure(b,x,j)
    if(j===n)break
    const u=x+step/2
    mould(b,head(u,2.54,span,.79),.045,.183,trim)
    b.box(u,.21,-.28,span,.981,.48,stone)
    b.box(u,.765,-.24,span,.17,.697,trim)
    b.obstacle(u,-.28,span,.49)
    for(let i=0;i<3;i++){
      const m=u+span*(i-1)/3,h=i===1?2.77:2.53
      if(i)b.box(m-span/6,1.84,-.19,.158,2.15,.332,trim)
      mould(b,head(m,h,span/3,.427,3),-.12,.109,pale)
      for(const k of sides)b.beam(m+k*span/6,h-.18,-.13,m+k*.203,h+.242,-.13,.083,trim)
    }
    if(low&&j===3){
      b.box(u,.96,-.135,1.29,1.41,.245,oak)
      for(let i=0;i<4;i++)b.box(u,.077*i-.019,1.161-i*.32,1.88,.193+i*.151,.37,stone)
    }
  }
}

// Carved canted windows face both quadrangles. The short side lights
// follow the actual splay, with horizontal transoms across each storey.
function oriel(b,base,tier,count){
  const w=2.55
  wall(b,0,base+tier*count/2,.36,w,tier*count,.82,ochre)
  for(const k of sides){
    const s=face(b,k*1.63,.389,k*.827)
    wall(s,0,base+count*tier/2,-.211,1.07,tier*count,.434)
    for(let j=0;j<count;j++)lights(s,0,base+tier*(j+.5),.729,tier-.371,1)
  }
  for(let j=0;j<count;j++)lights(face(b,0,.788),0,base+tier*(j+.5),2.34,tier-.36,4)
  for(const y of [base-.13,base+tier*count+.12]){
    b.box(0,y,.44,3.04,.258,1.14,trim)
    for(const k of sides)b.box(k*1.737,y,.327,1.15,.261,.539,trim,k*.81)
  }
  for(let j=-2;j<=2;j++)for(const k of sides)
    b.beam(j*.531,base-.91,.564,j*.531+k*.322,base-.267,.565,.096,trim)
}

function founder(b){
  // Keep the arch across the tower and the transverse cloister open.
  wall(b,0,10.91,-5.19,5.64,14.24,10.38)
  for(const k of sides){
    wall(b,k*2.207,1.58,-6.96,1.23,4.55,6.84)
    b.block(k*2.207,-6.96,1.23,6.84)
    b.box(k*1.6,1.17,-6.96,.099,2.87,6.81,oak)
  }
  const front=face(b,0,-10.38,pi)
  for(const f of [b,front]){
    crest(f,5.77,17.95,6)
    for(const k of sides){
      f.cyl(k*2.67,9.13,-.08,.892,.977,19.27,stone,8)
      for(const y of [.61,4.08,13.74,18.29,18.68])f.cyl(k*2.67,y,-.08,1,1,.199,trim,8)
      tip(f,k*2.67,18.79,-.08,4.39,.682)
      f.cyl(k*2.67,23.42,-.08,.018,.044,.753,iron,6)
      f.box(k*2.67,23.563,.022,.37,.184,.048,'#b18b49')
      f.box(k*1.569,1.24,.043,.21,2.61,.32,trim)
      f.box(k*1.761,1.69,-.246,.386,4.38,.55,stone)
      f.obstacle(k*2.36,-.118,1.56,1.26)
      if(f===b)f.box(k*2.78,7.96,-5.19,.22,.23,10.31,trim)
    }
    arcade(f,3.92,1,3.14,2.51,1.147,.5,3.98)
    for(const v of [0,.2,.39])mould(f,head(0,2.51,3.14+v*2,1.147+v),.154,.167,v===.2?shadow:trim)
    f.box(0,4.267,.119,4.81,.93,.73,ochre)
    oriel(f,5.06,2.45,4)
    lights(f,0,16.61,2.42,1.93,3)
    for(let i=-2;i<=2;i++)f.box(i*.559,15.263,.898,.341,.451,.24,stone)
  }
  for(const k of sides){
    const side=face(b,k*2.82,-5.19,k*R)
    crest(side,10.4,17.96,10)
    lights(side,0,14.96,1.15,2.12,2)
  }
  for(const z of [-4,-6.89,-9.91]){
    mould(b,head(0,2.57,3.15,1.18),z,.147,trim)
    for(const k of sides)b.box(k*1.569,1.24,z,.203,2.63,.255,trim)
  }
  for(const k of sides)for(const z of [-4,-6.89]){
    for(let j=0;j<5;j++){
      const t=j/5,u=t+.2
      b.beam(k*1.58*(1-t),2.56+1.18*(2*t-t*t),z-1.442*t,k*1.58*(1-u),2.56+1.18*(2*u-u*u),z-1.442*u,.156,trim)
      b.beam(k*1.58*(1-t),2.56+1.18*(2*t-t*t),z-2.884+1.442*t,k*1.58*(1-u),2.56+1.18*(2*u-u*u),z-2.884+1.442*u,.156,trim)
    }
  }
  b.cyl(0,3.52,-5.42,.036,.036,.58,iron,6)
  b.cyl(0,3.04,-5.42,.196,.13,.426,{gas:'#ffda98'},6)
  b.cyl(0,3.29,-5.42,.056,.236,.129,iron,6)
  ivy(b)
}

function doorway(b,x){
  b.box(x,1.031,.064,1.31,2.36,.15,oak)
  for(const k of sides)b.box(x+k*.713,1.118,.121,.159,2.43,.263,trim)
  mould(b,head(x,2.08,1.43,.449),.155,.182,trim)
  for(const y of [.35,1.72])b.box(x,y,.159,1.19,.1,.074,iron)
  b.ball(x+.44,1.04,.22,.068,.068,.078,ochre)
}

// The room walls are set back behind the arcade. Break their collision
// footprints at the narrow exits to the New Building and the river walk.
function wing(b,w,d,n,exits=[],dormers=true){
  const outer=face(b,0,-d,pi),step=w/n
  let left=-w/2
  for(const right of [...exits.map(x=>x-.926),w/2]){
    if(right>left){
      wall(b,(left+right)/2,1.39,-(d+3.48)/2,right-left,5.14,d-3.48)
      b.block((left+right)/2,-(d+3.48)/2,right-left,d-3.48)
    }
    if(right<w/2){
      for(const f of [face(b,right+.926,-3.48),face(outer,-right-.926,0)]){
        mould(f,head(0,2.4,1.88,.68),.126,.162,trim)
        for(const k of sides)f.box(k*.94,1.27,.105,.165,2.69,.253,trim)
        f.box(0,3.47,-.86,1.86,1,1.72,stone)
      }
    }
    left=right+1.852
  }
  wall(b,0,6.06,-d/2,w,4.29,d,ash)
  pitch(b,0,8.16,-d/2,w,d,4.88,roof,stone)
  crest(outer,w,8.03,Math.round(w/1.44))
  for(let i=0;i<n;i++){
    const x=(i+.5)*step-w/2
    const clear=exits.every(u=>Math.abs(x-u)>2)
    if(clear){
      if(i%3===1)doorway(face(b,0,-3.48),x)
      else lights(face(b,0,-3.48),x,1.89,1.52,1.83,2)
      lights(outer,-x,1.78,1.5,1.82,2)
    }
    lights(outer,-x,5.97,1.63,1.94,2)
    if(dormers&&i>0&&i<n-1){
      const f=face(outer,-x,-.642)
      wall(f,0,9.33,-.882,2.031,2.41,1.82)
      pitch(face(f,0,-1.861,R),0,10.45,0,3.81,2.14,1.78,roof)
      lights(f,0,9.642,1.297,1.306,2)
      f.box(0,10.46,0,2.326,.151,.414,trim)
    }
    if(i%3===1)stack(b,x,13,-d/2,3,stone)
    if(i%2===1){
      const u=-x-step/2
      outer.box(u,3.86,.144,.649,8.38,.726,stone)
      for(const y of [.41,3.811,7.71])outer.box(u,y,.241,.863,.187,.753,trim)
    }
  }
  outer.box(0,3.74,.078,w,.195,.278,trim)
}
function gallery(b,w,n){
  crest(b,w,8.025,Math.round(w/1.44))
  b.box(0,4.259,.117,w,.151,.329,trim)
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*w/n
    lights(b,x,6.04,2.066,2.102,3)
    if(j%3===2)b.cyl(x+w/n*.416,4.015,.295,.066,.066,8.13,iron,7)
  }
}

function chapelAndHall(p){
  const painted=churchGlass(),ante=churchGlass()
  // Reuse the painted glass atlas for colour, not a record of individual
  // panels. The hall's paired windows have plainer, iron-bound lights.
  function window(b,x,y,w,h,n,kind,atlas=painted){
    const spring=y+h-.385*w
    const outline=[[x-w/2,y],...head(x,spring,w,h+y-spring,8),[x+w/2,y]]
    if(kind)atlas.add(b,outline,x,y,w,h,kind)
    else{
      b.box(x,(y+spring)/2,.043,w,spring-y,.081,glass)
      b.gable(x,spring,.042,.08,.386*w,w,glass,R)
    }
    mould(b,outline,.098,.32,shadow)
    mould(b,outline,.238,.179,trim)
    mould(b,head(x,spring,w+.4,h+y-spring+.195),.17,.129,pale)
    const step=w/n
    for(let j=0;j<n;j++){
      const u=x+(j+.5-n/2)*step
      if(j)b.box(u-step/2,(y+spring)/2,.191,.112,spring-y,.196,trim)
      mould(b,head(u,spring-.55,step,.651,4),.177,.102,trim)
      // Carry the vertical tracery up to the outer arch. The cusp is
      // shallower over the two outermost lights.
      const t=Math.sqrt(Math.max(0,1-Math.abs(2*(u-x)/w)))
      const top=spring+.385*w*(1.47*t-.47*t*t)
      if(top>spring+.38){
        for(const k of sides){
          const a=u+k*.221*step
          b.beam(u,spring+.101,.173,a,spring+.374,.173,.079,trim)
          b.beam(a,spring+.374,.173,a,top-.134,.173,.081,trim)
          b.beam(a,top-.134,.173,u,top,.173,.083,trim)
        }
      }
    }
    for(let t=y+.551;t<spring;t+=.587)b.box(x,t,.121,w,.034,.048,iron)
    b.box(x,y+h*.394,.164,w,.146,.233,trim)
    b.box(x,y-.085,.171,w+.39,.172,.401,trim)
  }
  function pier(b,x,h){
    b.box(x,h/2,.176,.59,h,.692,stone)
    for(const y of [4.49,8.31,12.71,h])b.box(x,y,.24,.774,.219,.774,trim)
    tip(b,x,h+.09,.201,2.82,.419)
  }
  const rear=-20.81,front=-8.55
  wall(p,35.52,6.09,(rear+front)/2,46.68,14.2,front-rear)
  p.block(35.52,(rear+front)/2,46.68,front-rear)
  pitch(p,35.52,13.09,(rear+front)/2,46.68,front-rear,2.62,lead)
  for(const k of sides){
    const b=face(p,0,k===1?front:rear,k>0?0:pi)
    crest(face(b,k*35.52,0),46.68,13.09,34)
    for(const x of [13.07,17.84,22.61,27.38,32.15,36.92,41.69,46.46,51.23,56])pier(b,x*k,14.44)
    for(let i=0;i<9;i++){
      const x=15.455+i*4.77
      if(i===4&&k<0){
        oriel(face(b,-x,.01),5.03,2.84,2)
        continue
      }
      const hall=i>3
      window(b,x*k,hall?5.36:5.09,hall?2.55:3.25,hall?6.12:6.53,hall?2:3,hall?null:'choir')
      if(k>0&&hall)lights(b,x,2.21,1.61,1.82,2)
    }
  }
  // The antechapel is a cross range with lower roofs at either end.
  wall(p,6.72,6.016,-15.62,11.44,14.362,27.02,ash)
  p.block(6.72,-15.62,11.44,27.02)
  pitch(p,6.72,13.151,-14.946,11.44,11.281,2.28,lead)
  for(const k of sides){
    const z=-15.62+9.62*k
    pitch(face(p,6.72,z,R),0,13.15,0,7.94,11.44,1.93,lead)
    const end=face(p,6.72,-15.62+k*13.51,k>0?0:pi)
    crest(end,11.44,13.14,9)
    window(end,0,3.98,5.67,8.44,4,'aisle',ante)
    for(const j of sides)pier(end,j*5.32,14.6)
  }
  const screen=face(p,1,-15.62,-R)
  for(const x of [-13.13,-5.23,5.23,13.13])pier(screen,x,14.44)
  for(const x of [-9.14,9.14])window(screen,x,4.49,4.05,7.76,3,'choir',ante)
  window(screen,0,4.21,8.02,9.31,7,'west',ante)
  for(const k of sides){
    screen.beam(0,15.53,.157,k*5.388,13.19,.157,.226,trim)
    crest(face(screen,k*9.2,0),7.91,13.12,6)
  }
  doorway(screen,0)
  for(const k of sides)screen.box(k*1.39,1.55,.257,.471,3.91,.785,stone)
  screen.box(0,3.39,.29,3.46,.34,1.26,trim)
  // College Chapel guide: Greenbury's Last Judgement, 1630s. The
  // antechapel has sepia painted lights. The figures are impressions.
  const grisaille=ante.mesh()
  grisaille.material.defines.GRISAILLE=1
  p.add(grisaille)
  p.add(painted.mesh())
}

export function magdalenCloister(g){
  const p=site(midX,midZ,...court(midX,midZ),court.bearing)
  const n=face(p,midX,north),e=face(p,east,midZ,-R)
  const w=face(p,west,midZ,R),s=face(p,midX,south,pi)
  // North rooms run the full width, returning over the corner walks.
  wing(n,width+20.86,10.72,14,[-10.46,17.84])
  wing(e,length,10.56,10,[-1.94])
  for(const k of sides){
    // Close the ends of the north range beyond the corner walks.
    const x=midX+k*(width/2+10.43)
    const end=face(p,x,north-5.36,k*R)
    for(const y of [2.01,6.09,9.73])lights(end,0,y,1.61,1.79,2)
    for(const j of sides){
      end.beam(0,13.12,.102,j*5.47,8.13,.102,.204,trim)
      lights(end,j*3.24,5.94,1.39,1.89,2)
    }
    wall(p,x-k*3.5,1.41,north-1.74,7.02,5.15,3.48)
    p.block(x-k*3.5,north-1.74,7.02,3.48)
  }
  const gate=-42.11
  for(const [a,b,count] of [[north,gate-2.82,6],[gate+2.82,south,3]]){
    const f=face(p,west,(a+b)/2,R)
    wing(f,b-a,10.42,count,[],false)
    gallery(f,b-a,count)
    cloisterWalk(f,b-a,a===north?5:3)
  }
  gallery(n,width,8)
  gallery(e,length,10)
  cloisterWalk(n,width,8)
  cloisterWalk(e,length,10)
  cloisterWalk(s,width,8,true)

  founder(face(p,west,gate,R))
  chapelAndHall(p)
  surface(g,...court(midX,midZ),width,length,court.bearing,.064,'#778941')
  for(const f of [n,s,w,e]){
    const a=f===n||f===s?width:length
    f.box(0,-.067,-1.877,a+7,.224,3.74,'#a5947c')
    for(let i=0;i<a;i+=1.155)f.box(i-a/2,.052,-1.97,.022,.016,2.83,'#786b56')
  }
  // Covered return to the Muniment Tower and the hall stairs.
  const stair=face(p,58.46,-20.81,pi)
  for(let j=0;j<7;j++)stair.box(0,.083*j-.092,1.94-.29*j,2.89,.203+j*.171,.321,stone)
  doorway(stair,0)
  wall(p,63.72,1.46,-22.58,7.37,5.19,3.54)
  p.block(63.72,-22.58,7.37,3.54)
  wall(p,62.12,6.06,-22.58,10.54,4.29,3.54)
  pitch(face(p,62.12,-22.58,R),0,8.16,0,3.54,10.54,4.88,roof)
  wall(p,12.69,7.46,-25.29,6.94,6.83,8.94)
  wall(p,6.32,7.09,-32.08,6.04,16.31,5.89)
  p.block(6.32,-32.08,6.04,5.89)
  const muniment=face(p,3.3,-32.08,-R)
  crest(muniment,6.04,15.08,5)
  lights(muniment,0,11.77,1.76,2.28,2)
  doorway(muniment,0)
  for(const k of sides){
    const side=face(p,6.32,-32.08+2.945*k,k>0?0:pi)
    crest(side,6.04,15.08,5)
    lights(side,0,11.77,1.76,2.28,2)
    muniment.cyl(k*2.73,7.45,.078,.655,.714,16.38,stone,8)
    tip(muniment,k*2.73,15.61,.112,2.313,.52)
  }
  wall(p,63.67,5.61,-14.75,9.73,13.05,12.12)
  p.block(63.67,-14.75,9.73,12.12)
  pitch(p,63.67,12.14,-14.75,9.73,12.12,2.91,lead)
  for(const x of [60.68,64.62,67.25])lights(face(p,0,-8.69),x,6.15,1.58,2.74,2)
}
