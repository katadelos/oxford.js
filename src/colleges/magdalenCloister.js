import * as T from 'three'
import {site} from '../core/site.js'
import {court} from '../survey/eastSurvey.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {portals} from '../architecture/portal.js'
import {building} from '../architecture/building.js'
import {facade} from '../core/facade.js'
import {ivy} from '../landscape/shoots.js'
import {carvedStop,gothicWindow,squareLight} from './magdalenWindows.js'
import {masonry,material} from '../architecture/materials.js'
import {face,opening,pitch,stack,surface,trim,stone,shadow,iron,oak,ash,pi,sides} from '../architecture/range.js'
import {tip} from './collegeGothic.js'
import {battlementBorder,crest,octagon} from './magdalenStone.js'
import {antechapelGlass} from './magdalenGlass.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'

// 1906 ground plan, Magdalen College Archives, reproduced in Donald
// Insall Associates, Riverside Project, pl. 2.31. The 1874 OS detail
// (pl. 2.21) also shows the open walks and the steps into the garth.
// Dimensions in the same frame as the court paths in eastSurvey.
// EA 1 m DSM–DTM, Earth at 1112,292 and 1108,317: low south walk,
// chapel ridge c.15.6 m, tiled ranges 13 m, flat tower deck 18 m.
const R=pi/2,roof='#685c55',lead='#707478',dark='#625545'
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
  const u=face(b,x,.37),c={ornament:i%2?'#938573':'#aa9981'}
  u.box(0,1.91,0,.48,4.08,.66,stone)
  for(const y of [.45,1.04,3.67,4.37])u.box(0,y,0,.68,.15,.85,trim)
  u.box(0,4.05,.13,.52,.6,.53,{ornament:ochre})
  for(const k of sides){
    u.box(k*.116,4.024,.405,.106,.137,.04,dark)
    u.ball(k*.116,4.117,.402,.056,.058,.021,dark)
    u.ball(k*.116,4.244,.402,.043,.049,.019,dark)
  }
  if(i%3===0){
    u.cyl(0,4.85,.13,.165,.318,.86,c,7)
    u.ball(0,5.44,.12,.18,.243,.184,c)
    for(const k of sides)u.beam(k*.16,5.17,.154,k*.09,4.95,.408,.154,c)
  }else{
    const bird=i%3===1
    u.ball(0,4.99,.12,.23,.407,.247,c)
    u.ball(0,5.382,bird?.393:.27,.162,.182,.198,c)
    if(bird)u.cyl(0,5.247,.566,.09,.01,.223,c,5,0,-.54)
    else{
      u.ball(0,5.352,.454,.124,.079,.128,c)
      u.ball(0,5.291,.46,.109,.023,.098,dark)
      u.ball(0,5.254,.443,.11,.033,.116,c)
    }
    for(const k of sides){
      if(!bird)u.cyl(k*.112,5.517,.248,.017,.065,.175,c,5)
      u.ball(k*.104,5.42,bird?.524:.421,.027,.028,.024,dark)
      u.ball(k*.189,bird?4.957:4.728,.048,.099,.261,bird?.34:.171,c)
      u.cyl(k*.119,4.666,.251,.08,.051,.389,c,6)
      u.ball(k*.119,4.487,.291,.091,.057,.121,c)
    }
  }
}

// Photochrom P.Z. 10,127 (LOC ppmsc.08768, 1890–1900). The ivy blankets
// both turrets and trails across the sill course; leave the oriel clear.
// Build a single irregular canopy with small, overlapping sprays of leaves.
function founderIvy(b){
  const patches=[]
  for(const k of sides){
    const stems=k<0?[[7.8,6.71],[12.78,3.82]]:[[7.58,3.42],[12.35,5.61],[17.11,2.18]]
    for(const [u,h] of stems){
      patches.push([k*u,h/2,.471,.311,h/2],[k*(u+.251),h*.722,.477,.562,.445])
    }
    for(let j=0;j<4;j++)patches.push([k*(2.635+.068*Math.sin(j)),2.352+j*4.21,.756,.533+j*.087,2.527])
    for(let j=0;j<(k<0?4:6);j++)patches.push([k*(4.251+j*2.384),4.024+.182*Math.sin(j),.345,1.396,.461])
  }
  ivy(b,patches)
}

// Plate P.Z. 10,127. Three low cusped lights under each arch, the
// centre raised, with daylight through the small spandrels. The same
// piercing returns to a second finished face inside the covered walk.
const arris=new T.Color(trim),hollow=new T.Color(shadow),bed=new T.Color(ash)
function walkScreen(f,span){
  const q=mouldings(f,250),trace=stoneTrace(q),r=span/2
  const profile=[[-.078,-.22],[-.078,-.048],[-.02,.027],[.033,.027],[.068,-.016],[.11,.049],[.162,.049],[.197,-.014]]
  const path=[[-r,.84],...head(0,2.54,span,.79),[r,.84]]
  section(path,profile,(...points)=>q(arris,...points))
  section(path,[[-.063,-.34],[-.063,-.483],[.025,-.573],[.102,-.573],[.126,-.51]],
    (...points)=>q(bed,...points))
  const cuts=[]
  for(const k of [-1,0,1]){
    const x=k*r*2/3,a=r/3-.048,y=k?2.35:2.591,h=k?.377:.427
    const flank=sign=>[[1,0],[.944,.41],[.717,.578],[.531,.522],[.54,.714],[.302,.911]]
      .map(([u,v])=>[x+sign*a*u,y+h*v])
    cuts.push([[x-a,.845],...flank(-1),[x,y+h],...flank(1).reverse(),[x+a,.845]])
  }
  for(const k of sides){
    const point=(t,y)=>[k*t*r,y]
    cuts.push([point(.362,2.575),point(.501,2.753),point(.627,2.799),point(.362,2.996)],
      [point(.047,3.099),point(.295,2.822),point(.295,3.058),point(.047,3.225)])
  }
  trace.plane(bed,-.125,path,cuts)
  trace.plane(bed,-.412,path,cuts)
  for(const cut of cuts){
    const inner=insetContour(cut,cut.length>5?.049:.023)
    trace.bevel(arris,cut,-.125,inner,-.197)
    trace.bevel(hollow,inner,-.197,inner,-.34)
    trace.bevel(bed,inner,-.34,cut,-.412)
  }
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
    b.box(x,2.56,-.261,1.115,.116,.632,trim)
    b.box(x,3.67,-1.88,.164,.33,3.51,oak)
    if(j>0&&j<n)figure(b,x,j)
    if(j===n)break
    const u=x+step/2
    walkScreen(face(b,u,0),span)
    b.box(u,.21,-.28,span,.981,.48,stone)
    b.box(u,.765,-.24,span,.17,.697,trim)
    b.obstacle(u,-.28,span,.49)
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

// July 2015, 2-DzNo3CrYnawP6UY4Q_-A. The west oriel has glazed
// tiers separated by a tall blind panel, flanked by canopied figures.
// The garth face in P.Z. 10,127 is glazed continuously above the arch.
function towerBay(f,outer){
  const stonework=material('ashlar',ash),edge={ornament:trim}
  const facets=[['centre',0,.86,0,1.67,3]]
  for(const k of sides)facets.push([k<0?'left':'right',k*1.174,.43,k*.903,1.102,2])
  for(const [id,x,z,yaw,w,n] of facets){
    const plane=face(f,x,z,yaw)
    const bay=f.elevation(id,plane,{width:w,base:5,top:14.96})
    bay.cut=facade(bay,w,14.96,5,stonework,.169)
    for(let j=0;j<4;j++){
      const y=6.245+j*2.49
      if(outer&&j===1){
        for(let i=0;i<=n;i++)bay.box((i/n-.5)*w,y,.028,.081,2.49,.122,edge)
      }else squareLight(bay,'tier-'+j,0,y,w-.074,2.337,n,'oriel')
      bay.box(0,y-1.245,.044,w+.048,.11,.173,trim)
    }
    bay.box(0,14.96,.044,w+.052,.132,.209,trim)
    for(let j=0;j<n;j++)bay.box(w*((j+.5)/n-.5),15.169,.034,w/n*.578,.351,.16,edge)
  }
  f.box(0,4.981,.424,2.432,.179,.875,trim)
  f.box(0,14.949,.424,2.432,.159,.875,trim)
  if(outer)for(const k of sides)for(const y of [5.55,10.47]){
    const x=k*1.889
    f.box(x,y+1.048,.037,.641,2.24,.135,shadow)
    f.cyl(x,y,.201,.436,.245,.292,edge,6)
    f.cyl(x,y+.872,.203,.133,.279,1.52,edge,7)
    f.ball(x,y+1.752,.215,.166,.229,.176,edge)
    for(const j of sides){
      f.beam(x+j*.199,y+1.417,.282,x+j*.055,y+1.085,.439,.139,edge)
      f.cyl(x+j*.322,y+1.095,.273,.041,.056,2.269,edge,6)
      f.beam(x+j*.33,y+1.987,.382,x,y+2.272,.382,.113,edge)
    }
    f.cyl(x,y+2.463,.205,.072,.465,.718,edge,6)
  }
}

function founder(b,front){
  // Keep the arch across the tower and the transverse cloister open.
  wall(b,0,10.91,-5.19,5.64,14.24,10.38)
  for(const k of sides){
    wall(b,k*2.207,1.58,-6.96,1.23,4.55,6.84)
    b.block(k*2.207,-6.96,1.23,6.84)
    b.box(k*1.6,1.17,-6.96,.099,2.87,6.81,oak)
  }
  for(const f of [b,front]){
    crest(f,5.77,17.95,6)
    for(const k of sides){
      if(f===front){
        for(const [base,top,d] of [[-.51,5.12,1.029],[5.12,13.58,.792],[13.58,18.79,.534]]){
          wall(f,k*2.713,(base+top)/2,d/2-.111,.823,top-base,d)
          f.box(k*2.713,top,d/2-.086,.931,.185,d+.177,trim,0,0,.143)
        }
      }else{
        const stages=[[-.51,.86]]
        for(const y of [.61,4.08,13.74,18.29,18.68])
          stages.push([y-.147,.86],[y-.084,.95,trim],[y+.075,.95,trim],[y+.137,.86,stone])
        octagon(face(f,k*2.67,-.08),stages)
        f.cyl(k*2.67,18.806,-.08,.922,.922,.116,stone,8)
      }
      tip(f,k*2.67,18.79,-.08,4.39,.682)
      f.cyl(k*2.67,23.42,-.08,.018,.044,.753,iron,6)
      f.box(k*2.67,23.563,.022,.37,.184,.048,'#b18b49')
      f.box(k*1.569,1.24,.043,.21,2.61,.32,trim)
      f.box(k*1.761,1.69,-.246,.386,4.38,.55,stone)
      f.obstacle(k*2.36,-.118,1.56,1.26)
      if(f===b)f.box(k*2.78,7.96,-5.19,.22,.23,10.31,trim)
    }
    arcade(f,3.92,1,3.14,2.51,1.147,.5,3.98)
    const q=mouldings(f,250)
    const path=[[-1.57,-.19],...head(0,2.51,3.14,1.147,10),[1.57,-.19]]
    section(path,[[-.036,-.211],[-.036,.067],[.049,.151],[.106,.151],[.153,.073],
      [.227,.187],[.282,.187],[.304,.14],[.357,.14],[.421,.238],[.479,.238],[.479,-.011]],
      (...p)=>q(arris,...p))
    f.box(0,4.484,.119,4.52,.846,.547,stone)
    for(const y of [4.119,4.889])f.box(0,y,.22,4.63,.139,.638,trim)
    for(let j=-6;j<=6;j++){
      const x=j*.326
      f.box(x,4.506,.403,.061,.727,.161,{ornament:trim})
      if(f===b&&j<6)for(const k of sides)
        f.beam(x,4.501+k*.285,.447,x+.326,4.501-k*.285,.447,.041,{ornament:trim})
    }
    towerBay(f,f===front)
    lights(f,0,16.61,2.42,1.93,3)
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
  const fitting={ornament:iron}
  b.cyl(0,3.573,-5.42,.036,.036,.647,fitting,6)
  b.cyl(0,3.04,-5.42,.196,.13,.426,{gas:'#ffda98'},6)
  b.cyl(0,3.29,-5.42,.056,.236,.129,fitting,6)
  b.cyl(0,2.811,-5.42,.146,.064,.081,fitting,6)
  founderIvy(b)
}

function doorway(b,x){
  const q=mouldings(b),door=stoneTrace(q),fitting={ornament:iron}
  const path=[[x-.657,-.15],...head(x,2.02,1.314,.469,7),[x+.657,-.15]]
  door.plane(new T.Color(oak),.043,path)
  section(path,[[0,.038],[.052,.129],[.134,.129],[.169,.07],[.214,.07],[.214,-.023]],
    (...points)=>q(arris,...points))
  for(let j=-3;j<=3;j++){
    const h=2.466-.026*j*j
    b.box(x+j*.166,h/2,.047,.013,h,.012,{ornament:'#48392b'})
  }
  for(const y of [.35,1.72])b.box(x-.126,y,.061,1.024,.071,.027,fitting)
  b.ball(x+.44,1.04,.101,.068,.068,.078,{ornament:ochre})
}

// The room walls are set back behind the arcade. Break their collision
// footprints at the narrow exits to the New Building and the river walk.
function wing(model,id,b,w,d,n,exits=[],dormers=true){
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
  const skin=material('ashlar',ash)
  const rear=model.elevation(id+'-outer',outer,{width:w,base:3.916})
  rear.cut=facade(rear,w,8.205,3.916,skin,.36)
  wall(b,0,6.06,-d/2,w,4.29,d-.72,ash)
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
    squareLight(rear,'chamber-'+i,-x,5.97,1.63,1.94,2,'upper')
    if(dormers&&i>0&&i<n-1){
      const f=face(outer,-x,-.642)
      wall(f,0,9.33,-1.081,2.031,2.41,1.422)
      const attic=model.elevation(id+'-dormer-'+i,f,{width:2.031,top:10.535,base:8.125})
      attic.cut=facade(attic,2.031,10.535,8.125,skin,.37)
      pitch(face(f,0,-1.861,R),0,10.45,0,3.81,2.14,1.78,roof)
      squareLight(attic,'light',0,9.642,1.297,1.306,2,'upper')
      for(const k of sides)f.beam(k*1.138,10.442,.077,0,12.305,.077,.164,trim)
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
// Pair the two-light room windows behind each bay of the walk,
// leaving the broader wall between pairs for the projecting figures.
function gallery(b,w,n,full=w){
  b.cut=facade(b,full,8.205,3.916,material('ashlar',ash),.36)
  crest(b,w,8.025,Math.round(w/1.44))
  b.box(0,4.259,.117,w,.151,.329,trim)
  const step=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*step
    for(const k of sides){
      const u=x+k*step*.192
      squareLight(b,'room-'+j+(k<0?'-left':'-right'),u,6.04,step*.306,2.086,2,'upper')
    }
    if(j%3===1&&j<n-1)b.cyl(x+step*.4,6.17,.119,.064,.064,4.17,iron,7)
  }
}

const leaf=.53
const chapelSource='Magdalen 1906 plan pl 2.31. Picture Oxon POX0079712 (1814), POX0079703 (1820), POX0423152. Street View afZnOmWtZlju_GmadV32qg (2015)'
function chapelModel(frame,id,width,depth,wall){
  return building(frame,{id:'magdalen/'+id,width,depth,base:-1.165,eaves:13.15,wall,period:1900,
    source:chapelSource,inferred:'Moulding sections, glazing, statuary, hall service rooms and east returns'})
}
function chapelFace(model,id,frame,width,wall){
  const f=model.elevation(id,frame,{width})
  f.cut=facade(f,width,13.15,-1.165,wall,leaf)
  return f
}

// The antechapel stands across the choir. Use its long west wall as
// the primary elevation so that the workshop has the true wall cut.
function antechapel(only){
  const p=site(midX,midZ,...court(midX,midZ),court.bearing)
  const surface=material('ashlar',ash),frame=face(p,1,-15.62,-R)
  const model=chapelModel(frame,'chapel',27.02,11.44,surface)
  const screen=chapelFace(model,'front',frame,27.02,surface)
  const ante=churchGlass(antechapelGlass())
  screen.box(0,5.9925,-(11.44+leaf)/2,27.02-leaf*2,14.315,11.44-leaf,surface)
  for(const [id,x] of [['north-light',-9.14],['judgement',0],['south-light',9.14]]){
    if(only&&only!==id)continue
    if(x)gothicWindow(screen,id,x,4.02,3.74,7.65,'flank',ante)
    else gothicWindow(screen,id,0,3.86,7.74,9.17,'west',ante)
  }
  if(!only){
    screen.block(0,-5.72,27.02,11.44)
    pitch(p,6.72,13.15,-15.62,11.44,11.28,1.51,lead)
    for(const k of sides){
      pitch(face(p,6.72,-15.62+9.57*k,R),0,13.15,0,7.86,11.44,1.93,lead)
      const end=chapelFace(model,k>0?'south':'north',face(p,6.72+leaf/2,-15.62+k*13.51,k>0?0:pi),11.44-leaf,surface)
      const axis=-k*leaf/2
      crest(face(end,axis,0),11.44,13.14,9)
      gothicWindow(end,'end-light',axis,3.98,5.67,8.44,'end',ante)
      for(const j of sides)chapelPier(end,axis+j*5.32,14.6)
    }
    westFront(screen)
  }
  // The college guide dates Greenbury's sepia glazing to the 1630s.
  const grisaille=ante.mesh()
  grisaille.material.defines.GRISAILLE=1
  p.add(grisaille)
  return leaf
}
export function chapelWindow(part){return antechapel(part)}
export function magdalenChapel(){antechapel()}

// Weathered offsets at sill, spring and parapet. Nearest the entrance
// the shafts continue up through the raking cornice to the pinnacles.
function chapelPier(f,x,y){
  let base=-.63
  for(const [top,w,d] of [[.59,1.03,1.32],[3.86,.89,1.14],[8.32,.73,.83],[y,.607,.554]]){
    f.box(x,(base+top)/2,d/2-.027,w,top-base,d,ash)
    f.box(x,top-.057,d/2-.022,w+.12,.158,d+.153,trim)
    f.box(x,top+.058,d-.177,w+.073,.148,.44,stone,0,0,.43)
    base=top
  }
  tip(f,x,y+.012,.265,3.39,.373)
}
// POX0079712 shows the west portal long before the period. The figures
// are silhouettes in canopied niches, separated by four foliated panels.
function westPortal(f){
  const {plane,bevel}=stoneTrace(mouldings(f))
  const wood=new T.Color('#473934'),buff=new T.Color(ochre),light=new T.Color(trim)
  const arch=(r,y,h)=>[[-r,-.21],...archPath(0,y,r,h,true,7),[r,-.21]]
  const front=arch(1.61,2.14,1.17),leaf=arch(.937,2.021,.715)
  const step=arch(1.366,2.122,.992),inner=arch(1.268,2.122,.94)
  for(const k of sides){
    const side=front.slice(1,-1).filter(([x])=>k*x>=0)
    if(k<0)side.reverse()
    plane(buff,.472,[...side,[1.61*k,3.48],[0,3.48]])
    const x=k*.942
    plane(new T.Color(k>0?'#784835':'#3d4a5a'),.486,[[x-.205,2.947],[x+.205,2.947],[x+.149,2.702],[x,2.585],[x-.149,2.702]])
    f.box(x,2.927,.507,.386,.059,.058,pale)
    f.box(k*1.729,1.593,.28,.245,3.791,.719,stone)
    f.box(k*1.727,2.137,.423,.313,.181,.563,trim)
    f.box(k*1.721,1.129,.639,.094,2.14,.082,trim)
  }
  bevel(light,front,.472,step,.329)
  bevel(buff,step,.329,inner,.371)
  bevel(light,inner,.371,leaf,.085)
  plane(wood,.085,leaf)
  for(let j=-5;j<=5;j++){
    const h=2.71-.556*Math.pow(Math.abs(j)/5,1.7)
    f.box(j*.175,h/2-.073,.094,.024,h+.146,.03,iron)
  }
  for(const y of [.374,1.519,1.919])f.box(0,y,.116,1.842,.061,.036,iron)
  f.box(0,3.431,.33,3.94,.159,.892,trim)
  f.box(0,3.917,.495,3.847,.893,.342,ash)
  for(let i=-4;i<=4;i++){
    const x=i*.424
    f.box(x,3.945,.686,.372,.736,.075,dark)
    if(i%2){
      for(const k of sides)for(const j of sides)
        f.beam(x,3.954+k*.266,.745,x+j*.168,3.954,.745,.056,{ornament:trim})
      f.cyl(x,3.956,.743,.089,.093,.104,pale,5)
    }else{
      f.cyl(x,3.839,.796,.086,.143,.474,pale,6)
      f.cyl(x,4.127,.815,.097,.081,.147,{ornament:stone},6)
      for(const k of sides)f.box(x+k*.195,3.921,.758,.061,.778,.243,trim)
      f.box(x,4.294,.774,.45,.112,.391,trim)
      f.cyl(x,4.506,.745,.026,.231,.381,stone,4)
    }
  }
}
function westFront(f){
  stairTurret(f)
  for(const x of [-5.23,5.23,13.13])chapelPier(f,x,14.44)
  f.box(0,13.331,-.088,10.494,.423,.341,ash)
  f.gable(0,13.113,-.14,.429,1.657,11.018,ash,R)
  for(const k of sides){
    const wing=face(f,k*9.215,0)
    crest(wing,8.139,13.12,6)
    wing.box(0,3.905,.053,8.18,.178,.368,trim)
    if(k<0)wing.box(0,.52,.053,8.18,.178,.368,trim)
    else{
      wing.box(-1.502,.52,.053,5.17,.178,.368,trim)
      wing.box(3.531,.52,.053,1.1,.178,.368,trim)
    }
    for(const x of [-2.6,-.851,.851,2.6])carvedStop(wing,x,13.065,.334,1)
    wing.cyl(k*3.114,6.478,.138,.07,.07,13.12,iron,7)
    wing.box(k*3.114,12.819,.165,.298,.452,.341,iron)
    for(let i=0;i<5;i++)wing.box(k*3.114,i*2.69+1.09,.135,.188,.092,.184,iron)
    const pitch=1.203,border=[[k*.125,15.275-.125*.28]]
    for(let j=0;j<4;j++){
      const x=pitch*(j+.5),y=14.608-x*.28
      f.box(k*x,y+.176,-.038,pitch*1.039,.946,.46,ash,0,-k*Math.atan(.28))
      f.box(k*x,y+.914,-.038,.647,.766,.46,ash)
      border.push([k*(x-.3235),y+.758],[k*(x-.3235),y+1.297],
        [k*(x+.3235),y+1.297],[k*(x+.3235),y+.576])
      if(j%2)carvedStop(f,k*x,y,.34,j)
    }
    border.push([k*4.812,15.275-4.812*.28])
    battlementBorder(f,k<0?border.reverse():border,.192,.119,'#80715e')
    f.beam(0,14.629,.112,k*5.217,13.12,.112,.269,trim)
    f.beam(0,14.496,.154,k*5.217,12.987,.154,.095,shadow)
    f.box(k*3.51,.498,.055,3.244,.204,.4,trim)
  }
  f.box(0,15.28,0,.688,1.56,.534,ash)
  tip(f,0,15.966,0,2.32,.309)
  carvedStop(f,0,14.652,.333,0)
  portals({stone:ash,trim})(f,{id:'south-door',x:11.247,width:1.115,height:2.42,spring:2.09})
  westPortal(f)
}

// Left of the west glass, 3SbCrIPiaA2pf9gn70DsgA (2015). The stair
// turret projects forward, with staggered slits and a crocketed cone.
function stairTurret(f){
  const t=face(f,-13.116,.116)
  octagon(t,[[-.896,1.076],[.318,1.076],[.379,1.15,shadow],[.545,1.15,trim],
    [.612,1.048],[3.734,1.048],[3.826,1.124,shadow],[3.981,1.124,trim],
    [4.064,.987],[14.231,.987],[14.319,1.081,shadow],[14.5,1.081,trim],
    [14.52,1.017],[18.857,.039,stone]])
  for(let i=0;i<4;i++){
    const side=face(t,0,0,i%2?pi/4:0),d=i?.991:1.052,y=2.38+i*3.064
    side.box(0,y,d,.241,.524,.053,iron)
    side.box(0,y+.291,d,.409,.086,.127,trim)
    side.box(0,y-.302,d,.367,.096,.112,pale)
  }
  for(let i=0;i<8;i++){
    const a=face(t,0,0,(i+.5)*pi/4)
    a.beam(0,14.461,1.09,0,18.876,.039,.089,trim)
    for(let j=0;j<8;j++)a.box(0,14.842+j*.474,1.082-.114*j,.143,.174,.204,{ornament:trim},0,pi/4)
  }
  t.cyl(0,19.361,0,.024,.039,1.15,iron,5)
  t.box(.171,19.74,0,.384,.166,.051,{ornament:oak})
}

export function magdalenMuniment(){
  const p=site(midX,midZ,...court(midX,midZ),court.bearing)
  const f=face(p,3.3,-32.08,-R),wall=material('ashlar',stone)
  const model=building(f,{id:'magdalen/muniment',period:1900,width:5.89,depth:6.04,base:-1.065,
    eaves:15.245,wall,source:chapelSource,inferred:'Side lights and guards, stair head and turret offsets'})
  f.box(0,7.09,-3.19,5.89,16.31,5.7,wall)
  f.block(0,-3.02,5.89,6.04)
  const front=model.elevation('front',f)
  front.cut=facade(front,5.89,15.245,-1.065,wall,.34)
  crest(front,5.89,15.08,5)
  for(const [i,y] of [6.216,10.764].entries())
    squareLight(front,'chamber-'+(i+1),.082,y,2.258,2.095,3,'plain')
  squareLight(front,'porter',.878,2.208,1.525,1.768,2,'plain')
  portals({stone:ash,trim})(front,{id:'entrance',x:-1.215,width:1.18,height:2.644,spring:2.16})
  for(const y of [3.896,14.846])front.box(0,y,.061,5.96,.193,.374,trim)
  for(const k of sides){
    const side=face(p,6.32,-32.08+2.945*k,k>0?0:pi)
    crest(side,6.04,15.08,5)
    lights(side,0,11.77,1.76,2.28,2)
  }
  front.cyl(-2.73,7.45,.078,.655,.714,16.38,stone,8)
  tip(front,-2.73,15.61,.112,2.313,.52)
}

export function magdalenChoir(){
  const p=site(midX,midZ,...court(midX,midZ),court.bearing)
  const painted=churchGlass(),skin=material('ashlar',stone)
  const front=face(p,35.52,-8.55),model=chapelModel(front,'choir-hall',46.68,12.26,skin)
  front.box(0,5.9925,-6.13,46.68,14.315,12.26-2*leaf,skin)
  front.block(0,-6.13,46.68,12.26)
  pitch(front,0,13.15,-6.13,46.68,12.26,2.56,lead)
  for(const k of sides){
    const b=chapelFace(model,k>0?'front':'cloister',k>0?front:face(p,35.52,-20.81,pi),46.68,skin)
    crest(b,46.68,13.136,34)
    for(let j=0;j<=9;j++)chapelPier(b,k*(13.07+j*4.77-35.52),14.44)
    for(let i=0;i<9;i++){
      const x=k*(15.455+i*4.77-35.52),hall=i>3
      for(const s of sides)carvedStop(b,x+s*1.059,13.083,.312,i)
      if(i===4&&k<0){
        oriel(face(b,x,.01),5.03,2.84,2)
        continue
      }
      if(hall){
        gothicWindow(b,'hall-'+(i-3),x,5.36,2.55,6.12,'hall')
        if(k>0)b.opening({id:'service-'+(i-3),kind:'square',x,y:2.21,width:1.61,height:1.82,lights:2})
      }else gothicWindow(b,'choir-'+(i+1),x,5.09,3.25,6.53,'choir',painted)
    }
  }
  p.add(painted.mesh())
}

export function magdalenQuad(){
  const p=site(midX,midZ,...court(midX,midZ),court.bearing)
  const n=face(p,midX,north),e=face(p,east,midZ,-R)
  const w=face(p,west,midZ,R),s=face(p,midX,south,pi)
  const model=building(n,{id:'magdalen/cloister',width:width+20.86,depth:10.72,eaves:8.16,
    wall:material('ashlar',ash),period:1900,
    source:'1906 plan pl. 2.31, LOC ppmsc.08768, Street View 2-DzNo3CrYnawP6UY4Q_-A (2015), Magdalen Hieroglyphics (2023)',
    inferred:'East and north opening schedules, figure order, passage vaults and carved detail'})
  const front=model.elevation('north',n,{width})
  front.part('walk',{x:width/16,y:2,width:width/8,height:4,kind:'arcade'})
  const gate=-42.11
  const outerGate=model.elevation('gate',face(p,west-10.38,gate,-R),{width:7.3,top:23})
  const innerGate=model.elevation('tower',face(p,west,gate,R),{width:7.3,top:23})
  for(const view of [outerGate,innerGate]){
    view.part('portal',{x:0,y:2.5,width:5,height:5,kind:'arch'})
    view.part('oriel',{x:0,y:10,width:5,height:10,kind:'bay'})
  }
  // North rooms run the full width, returning over the corner walks.
  wing(model,'north',n,width+20.86,10.72,14,[-10.46,17.84])
  wing(model,'east',e,length,10.56,10,[-1.94])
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
  for(const [a,b,count] of [[north,gate-2.82,6],[gate+2.82,south,3]]){
    const f=face(p,west,(a+b)/2,R)
    const id=a===north?'west-north':'west-south',bays=a===north?5:3
    wing(model,id,f,b-a,10.42,count,[],false)
    gallery(model.elevation(id,f,{width:b-a}),b-a,bays)
    cloisterWalk(f,b-a,bays)
  }
  gallery(front,width,8,width+20.86)
  gallery(model.elevation('east',e,{width:length}),length,10)
  cloisterWalk(n,width,8)
  cloisterWalk(e,length,10)
  cloisterWalk(s,width,8,true)

  founder(innerGate,outerGate)
  for(const f of [n,s,w,e]){
    const a=f===n||f===s?width:length
    f.box(0,-.067,-1.877,a+7,.224,3.74,'#a5947c')
    for(let i=0;i<a;i+=1.155)f.box(i-a/2,.052,-1.97,.022,.016,2.83,'#786b56')
  }
}

export function magdalenCloister(g){
  const p=site(midX,midZ,...court(midX,midZ),court.bearing)
  magdalenQuad()
  magdalenChapel()
  magdalenChoir()
  surface(g,...court(midX,midZ),width,length,court.bearing,.064,'#778941')
  // Covered return to the Muniment Tower and the hall stairs.
  const stair=face(p,58.46,-20.81,pi)
  for(let j=0;j<7;j++)stair.box(0,.083*j-.092,1.94-.29*j,2.89,.203+j*.171,.321,stone)
  doorway(stair,0)
  wall(p,63.72,1.46,-22.58,7.37,5.19,3.54)
  p.block(63.72,-22.58,7.37,3.54)
  wall(p,62.12,6.06,-22.58,10.54,4.29,3.54)
  pitch(face(p,62.12,-22.58,R),0,8.16,0,3.54,10.54,4.88,roof)
  wall(p,12.69,7.46,-25.29,6.94,6.83,8.94)
  magdalenMuniment()
  wall(p,63.67,5.61,-14.75,9.73,13.05,12.12)
  p.block(63.67,-14.75,9.73,12.12)
  pitch(p,63.67,12.14,-14.75,9.73,12.12,2.91,lead)
  for(const x of [60.68,64.62,67.25])lights(face(p,0,-8.69),x,6.15,1.58,2.74,2)
}
