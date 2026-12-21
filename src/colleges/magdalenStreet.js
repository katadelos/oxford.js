import {Color} from 'three'
import {archPath,section} from '../architecture/profiles.js'
import {hoodMould} from '../architecture/hood.js'
import {crossGable as cutGable,gableFace} from '../architecture/gable.js'
import {mouldings} from '../architecture/nearby.js'
import {range} from './collegeGothic.js'
import {swithun,streetGate} from '../survey/eastSurvey.js'
import {building} from '../architecture/building.js'
import {material,masonry} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {battlementBorder,octagon} from './magdalenStone.js'
import {carvedStop,gothicWindow,squareLight,towerScreen} from './magdalenWindows.js'
import {facade,facingDepth} from '../core/facade.js'
import {face,pitch,opening,passage,arch,surface,door,ash,trim,shadow,stone,
  slate,iron,gilt,cream,pi,sides,oak} from '../architecture/range.js'

// Oxford History, The High, Magdalen College, c.1900 tramline postcard.
// The 1876 town plan index XXXIII.15.23/24 predates Bodley and Garner.
// Use the OS 25-inch east plate and the college history's 1880s scheme,
// before the 1928–31 Longwall work. EA 1m DSM minus DTM and Earth
// plan, 40° and 215° at 1060,321 give the High range a 10 m ridge.
const pale='#d4c29f',grey='#716756',tawny='#b99c70',R=pi/2
const front=range.bind(null,streetGate)
const ashlar=tint=>material('ashlar',tint),dress=ashlar(pale)
const source='Oxford History, The High, Magdalen College, c.1900 postcard. OS 25-inch east plate'

function highRange(f,id,depth,eaves,rise,tint,extra={}){
  return building(f,{id:'magdalen/'+id,period:1900,source,
    inferred:'Rear openings, glazing divisions and individual mouldings',
    width:f.w,base:-1.38,depth,eaves,wall:ashlar(tint),roof:{rise,material:material('slate',slate)},...extra})
}

function stonework(b,d,h,r,c=stone,end=0,base=-1.38){
  // The far end meets the tower or another range. Only the exposed
  // return needs its own leaf, spanning between the two long faces.
  masonry(b,-end/2,(h+base)/2,-d/2,b.w-Math.abs(end),h-base,d-2*Math.abs(end),c,0,'ashlar')
  b.block(0,-d/2,b.w,d)
  b.box(0,h-.07,-d/2,b.w+.18,.23,d+.25,trim)
  pitch(b,0,h,-d/2,b.w,d,r,slate,c)
  return face(b,0,-d,pi)
}

// Hood moulds, cusps and small iron glazing bars.
function light(f,x,y,w,h,n,id){
  if(f.opening)f.opening({id,x,y,width:w,height:h,kind:'square',lights:n,bars:0,trim:dress,sill:dress})
  else opening(f,x,y,w,h,n,0,pale)
  const top=y+h/2
  f.box(x,top+.16,.175,w+.46,.132,.33,trim)
  for(const k of sides)f.box(x+k*(w/2+.21),top,.168,.101,.359,.31,trim)
  const z=f.opening?-.053:.173
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    for(const k of sides)f.beam(u,top,z+.035,u+k*w/(2*n),top-.19,z+.035,.064,trim)
  }
  for(const k of sides)f.box(x,y+k*h/6,z,w,.038,.052,iron)
}

function hearth(f,x,z,base,n){
  f.box(x,base-.28,z,.46*n+.32,2.76,.97,stone)
  f.box(x,base+1.04,z,.46*n+.41,.23,1.07,trim)
  for(let i=0;i<n;i++){
    const u=x+.46*(i-(n-1)/2)
    // Match the octagonal sections across pots, collars and tower
    // string courses. Millimetric differences in taper split batches.
    f.cyl(u,base+2.12,z,.25,.25,2.11,pale,8,0,0,pi/8)
    for(const y of [1.41,2.99,3.15])f.cyl(u,base+y,z,.299,.299,.131,ash,8,0,0,pi/8)
  }
  f.flue(x,base+3.21,z)
}

// Earth obliques at 1087,341, facing 40°, 130° and 305°. The paired
// belfry lights sit above three single windows. The upper edges are
// open between the four corner pinnacles and the smaller axial peaks.
// EA roof returns 34–35 m. Vanes to 144 ft, crockets approximated.
function greatTower(){
  const w=9.28,b=front(1.42,.665,w)
  const model=building(face(b,0,w/2),{id:'magdalen/great-tower',period:1900,source,
    inferred:'Crockets, panel tracery and louvre spacing',width:w,depth:w,base:-.95,
    eaves:33.55,wall:ashlar(stone),roof:material('slate',slate),pinnacles:8})
  masonry(b,0,16.3,0,w-.944,34.5,w-.944,stone,0,'ashlar')
  b.block(0,0,w,w)
  // Flat-to-flat setbacks at the strings, estimated from the 2026
  // vZxm1ynN9lFDPT8cPMVuiA and 2024 ITVBS0F_EQQkwJ-svi4C8A obliques.
  const courses=[[.54,1.027],[10.06,.969],[17.17,.915],[24.29,.856],[29.86,.783],[33.14,.755]]
  const shaft=[[-.95,1.11]]
  for(const [y,next] of courses){
    const r=shaft.at(-1)[1]
    shaft.push([y-.188,r],[y-.124,r+.089,shadow],[y-.049,r+.089,grey],
      [y+.026,r+.081,pale],[y+.143,next,stone])
  }
  shaft.push([33.337,.755],[33.428,.922,grey],[33.59,1.004,pale],[33.714,.833,stone])
  b.box(0,33.68,0,w,.13,w,slate)
  function spire(f,x,z,base,h,r){
    const s=face(f,x,z),corner=x!==0,neck=base+h*.604
    const y=base+h*(corner?.124:.33),a=r*.72
    if(corner)octagon(s,[[base,r*.88],[y-.22,r*.86],[y-.149,r,grey],[y,r,pale],[y+.04,a]])
    else{
      s.box(0,base+1.074,0,.878,2.163,.752,dress)
      for(const k of sides)s.box(0,base+1.082+k*1.095,0,1.049,.14,.883,pale)
      saint(s,0,base+.198,.381,.991)
    }
    octagon(s,[[y,a],[neck-.224,a],[neck-.127,r*.94,grey],[neck,r*.94,trim],
      [neck+.036,r*.824],[base+h-.031,.022,stone]])
    // The corner shafts carry two registers of shallow, cusped panels.
    for(let j=0;j<8;j++){
      const g=face(s,0,0,j*pi/4),rib=face(s,0,0,(j+.5)*pi/4)
      const levels=corner?2:1,step=(neck-y-.245)/levels
      const cut=mouldings(g,320),recess=new Color('#998568')
      for(let i=0;i<levels;i++){
        const foot=y+step*i+.092,top=foot+step-.124,w=a*.303
        cut(recess,[-w,foot,a+.004],[w,foot,a+.004],[w,top-w,a+.004],[-w,top-w,a+.004])
        cut(recess,[-w,top-w,a+.004],[w,top-w,a+.004],[0,top,a+.004])
        for(const k of sides)g.beam(k*w,top-w,a+.018,0,top,a+.018,.067,trim)
      }
      rib.box(0,(neck+y-.196)/2,a*1.066,.109,neck-y-.196,.106,pale)
      rib.beam(0,neck,r*.885,0,base+h-.032,.028,.086,pale)
      for(let i=0;i<8;i++){
        const u=(i+.51)/8
        rib.box(0,neck+(base+h-neck)*u,r*.887*(1-u)+.056,.157,.144,.19,{ornament:trim},0,pi/4)
      }
    }
    s.ball(0,base+h,0,.14,.157,.14,cream)
    s.cyl(0,base+h+.427,0,.034,.034,.92,iron,6)
    s.box(.176,base+h+.651,0,.392,.211,.042,gilt)
  }
  for(let j=0;j<4;j++){
    const f=model.elevation(['front','east','rear','west'][j],face(face(b,0,0,j*R),0,w/2),{top:35.91})
    // POX0064480 and vZxm1ynN9lFDPT8cPMVuiA. Each of the two belfry
    // apertures has three lights, with shutters above blind vent panels.
    f.cut=facade(f,j%2?w-.944:w,33.55,-.95,ashlar(stone),.472)
    for(const [y] of courses){
      if(y===29.86)continue
      f.box(0,y-.101,.032,8.436,.125,.192,grey)
      f.box(0,y+.008,.045,8.436,.105,.224,pale)
    }
    f.box(0,33.55,.057,8.436,.159,.319,trim)
    for(const [i,y] of [5.31,10.314,17.426].entries()){
      if(!i&&j%2)continue
      gothicWindow(f,'lancet-'+(i+1),0,y,1.743,3.68,'vent')
    }
    f.box(0,28.912,.137,.463,9.024,.366,dress)
    for(const y of [24.716,29.764,31.041,32.497])f.box(0,y,.196,.617,.172,.453,trim)
    f.box(0,31.743,.344,.403,1.241,.096,grey)
    f.cyl(0,31.539,.413,.112,.185,.856,pale,6)
    f.cyl(0,32.094,.439,.122,.132,.267,{ornament:trim},6)
    f.cyl(0,32.694,.298,.048,.392,.518,pale,4)
    for(const k of sides){
      const u=k*1.919
      gothicWindow(f,k<0?'left-louvres':'right-louvres',u,24.99,2.665,7.34,'bells')
      towerScreen(f,u)
      f.box(u,24.83,.24,3.03,.218,.624,trim)
      f.box(u,33.83,.118,3.339,.411,.46,ash)
      f.box(u,35.13,.118,3.32,.201,.48,pale)
      const border=[[u-1.66,35.23]]
      for(const t of sides){
        const centre=u+t*.815
        f.box(centre,35.565,.118,.895,.67,.48,stone)
        border.push([centre-.4475,35.23],[centre-.4475,35.9],[centre+.4475,35.9],[centre+.4475,35.23])
      }
      border.push([u+1.66,35.23])
      battlementBorder(f,border,.358,.129,'#81745f')
    }
    for(let i=-8;i<=8;i++)f.box(i*.482,33.378,.284,.223,.315,.279,shadow)
    spire(f,0,.178,33.58,6.82,.45)
    const corner=face(f,4.23,-.41)
    octagon(corner,shaft)
    // The projecting foot has clipped corners. Keep the clearance at
    // the two diagonals free of a full square collision box.
    corner.obstacle(0,0,2.22,.92)
    corner.obstacle(0,0,.92,2.22)
    corner.obstacle(0,0,1.57,1.57)
    spire(f,4.23,-.41,33.59,9.45,.973)
  }
}

// Shallow carved shields. The outlines and positions are legible on
// the drawing. Individual charges and faces are left interpretive.
function crestShield(f,x,y,z){
  const q=mouldings(face(f,x,z)),paint=new Color(pale),splay=new Color(tawny)
  const rim=[[-.169,.186],[.169,.186],[.152,-.065],[0,-.213],[-.152,-.065]]
  for(let j=0;j<rim.length;j++){
    const [u,v]=rim[j],[a,b]=rim[(j+1)%rim.length]
    q(paint,[0,y,.111],[u,y+v,.062],[a,y+b,.062])
    q(splay,[u,y+v,.062],[a,y+b,.062],[a,y+b,-.107],[u,y+v,-.107])
  }
}
function saint(f,x,y,z,s){
  const b=face(f,x,z),p={ornament:trim},robe={ornament:cream}
  b.box(0,y+.607*s,-.065,.468*s,1.231*s,.16,grey)
  b.cyl(0,y,.097,.314*s,.183*s,.197*s,p,6)
  b.cyl(0,y+.498*s,.106,.109*s,.198*s,.841*s,robe,6)
  b.cyl(0,y+1.009*s,.127,.106*s,.097*s,.237*s,robe,7)
  for(const k of sides){
    b.beam(k*.131*s,y+.836*s,.191,k*.059*s,y+.573*s,.264,.079*s,p)
    b.beam(k*.071*s,y+.579*s,.224,k*.12*s,y+.091*s,.24,.046*s,p)
    b.cyl(k*.251*s,y+.649*s,.198,.032,.032,1.222*s,p,5)
    b.beam(0,y+1.361*s,.322,k*.246*s,y+1.152*s,.322,.068*s,p)
  }
  b.cyl(0,y+1.402*s,.112,.026,.346*s,.433*s,p,6)
  b.cyl(0,y+1.677*s,.115,.021,.068,.227,p,5)
}

// Bodley and Garner Gate (1885). Magdalen College Archives, FA7.4.1AD.1
// and P322.P27.2, show the stepped orders, flanking niches and panelled
// gates. The open position leaves the old width clear through the screen.
function gateway(){
  const gate=front(-56.85,3.15,6.26),r=1.77,depth=1.05,eaves=4.75,height=4.33,spring=2.98
  const model=building(gate,{id:'magdalen/bodley-garner-gate',period:1900,
    source:'Magdalen College Archives FA7.4.1AD.1, P322.P27.2. NHLE 1369635',
    inferred:'Inner faces, panel sizes and hinge positions. Statuary and arms simplified',
    width:gate.w,base:-1.24,depth,eaves,wall:ashlar(ash)})
  const street=model.elevation('front',gate,{top:6.92})
  const court=model.elevation('rear',face(gate,0,-depth,pi),{top:6.92})
  const portal=portals({stone:ash,trim})
  portal(street,{id:'passage',width:2*r,height,depth,spring})
  for(const k of sides){
    const side=gate.w/2-r,x=k*(r+side/2)
    gate.box(x,eaves/2-.62,-depth/2,side,eaves+1.24,depth,ashlar(ash))
    gate.block(x,-depth/2,side,depth)
    // Fold each panelled leaf against the inner jamb. Vertical muntins
    // run up to the curved top rail. Both faces are visible from the court.
    const leaf=face(gate,k*(r+.092),-depth-r/2,-k*R)
    const edge=t=>k*r*(.5-t),head=t=>spring+(height-spring)*Math.sqrt(t*(1.49-.49*t))
    const timber=material('wood',oak),panel=material('wood','#583e2e')
    for(let i=0;i<=4;i++){
      const x=edge(i/4),y=head(i/4)
      leaf.box(x,y/2,0,.114,y,.135,timber)
      if(i===4)break
      const u=edge((i+1)/4),v=head((i+1)/4)
      leaf.beam(x,y-.074,0,u,v-.074,0,.154,oak)
      const boards=Math.ceil((v-y)/.095)
      for(let j=0;j<boards;j++){
        const t=(j+.5)/boards,h=y+(v-y)*t-.048
        leaf.box(x+(u-x)*t,h/2,0,r/(4*boards),h,.079,panel)
      }
    }
    for(const y of [.21,1.31,2.57]){
      leaf.box(0,y,0,r,.154,.147,timber)
      leaf.box(edge(.34),y,.086,r*.68,.072,.03,iron)
      leaf.cyl(edge(.016),y,.087,.045,.045,.248,iron,6)
    }
  }
  gate.box(0,(height+eaves)/2,-depth/2,2*r,eaves-height,depth,ashlar(ash))
  // FA7.4.1AD.1. St Mary Magdalene between three shields on each
  // side, with the outer saints below high crocketed gablets.
  const crestHeights=[2.062,1.536,.919,1.536]
  for(let j=-3;j<=3;j++){
    const h=crestHeights[Math.abs(j)],x=.632*j
    gate.box(x,4.746+h/2,-depth/2,.632,h,depth,ashlar(ash))
    gate.box(x,4.76+h,-depth/2,.741,.132,depth+.225,trim)
  }
  for(const f of [street,court]){
    for(const k of sides){
      const x=k*2.633
      f.box(x,2.455,.156,.989,7.67,.597,ashlar(ash))
      for(const y of [.236,.952,1.716,6.29])f.box(x,y,.241,1.078,.183,.774,trim)
      for(const t of sides){
        f.beam(x,6.023,.499,x+t*.532,4.864,.499,.105,pale)
        for(let j=1;j<4;j++)f.box(x+t*.138*j,6.11-j*.301,.506,.103,.103,.123,{ornament:trim},0,pi/4)
      }
      f.cyl(x,6.081,.529,.017,.119,.344,{ornament:trim},5)
      saint(f,x,3.107,.556,.876)
      f.box(k*2.116,3.867,.196,.104,1.767,.321,trim)
      for(let j=0;j<3;j++)carvedStop(f,k*(1.296+.272*j),4.568,.124,j)
    }
    f.box(0,4.754,.144,4.491,.195,.514,pale)
    f.box(0,4.892,.087,4.485,.088,.345,stone)
    for(let j=-3;j<=3;j++){
      const x=.632*j,h=crestHeights[Math.abs(j)]
      const top=4.697+h
      if(!j){
        saint(f,0,4.891,.166,1.154)
        continue
      }
      for(const k of sides){
        f.box(x+k*.289,4.775+h/2,.085,.063,h,.182,trim)
        f.beam(x,top-.043,.135,x+k*.263,top-.238,.135,.064,{ornament:trim})
      }
      crestShield(f,x,top-.397,.102)
      if(j%2){
        f.box(x,5.493,.079,.63,.067,.156,trim)
        for(const k of sides)for(const t of sides)
          f.beam(x,5.206+k*.233,.123,x+t*.224,5.206,.123,.064,{ornament:trim})
        f.box(x,5.206,.133,.134,.134,.117,{ornament:pale},0,pi/4)
      }
    }
  }
  // POX0071077 (1900–10). Spearheads over a narrow lattice band.
  gate.box(3.728,.198,-.28,1.46,1.54,.56,stone)
  gate.box(3.728,1.02,-.28,1.46,.193,.654,trim)
  gate.block(3.728,-.28,1.46,.56)
  for(let i=0;i<9;i++){
    const x=3.17+.15*i
    gate.box(x,1.9,-.28,.042,1.78,.046,iron)
    gate.cyl(x,2.84,-.28,.01,.071,.218,{ornament:iron},5)
    if(i)for(const k of sides)gate.beam(x-.15,2.461+k*.09,-.253,x,2.461-k*.09,-.253,.023,{ornament:iron})
  }
  for(const y of [1.21,2.356,2.56])gate.box(3.764,y,-.287,1.424,.068,.074,iron)
}

// The slightly splayed ranges meet the tower at its flanking turrets.
// Keep the cuts and measured elevations on precisely the same frames.
const skin=.34
function highWing(west){
  const [x,X,start,end,n]=west?[-52.82,-3.09,3.14,4.63,12]:[5.92,18.23,4.61,4.68,4]
  const f=range(streetGate,(x+X)/2,(start+end)/2,Math.hypot(X-x,end-start),-Math.atan2(end-start,X-x))
  const name=west?'west':'east',model=highRange(f,'high-street/'+name,6.09,7.37,2.84,pale,{bays:n,storeys:2})
  return {f,n,model,name}
}
function cutFace(model,id,f,width,h,wall){
  const b=model.elevation(id,f,{width})
  b.cut=facade(b,width,h,-1.38,wall,skin)
  return b
}

function room(b,x,i,first,style){
  const id='bay-'+(i+1)+(first?'-first':'-ground')
  const single=style==='single'
  squareLight(b,id,x,first?4.809:2.031,single?.927:first?1.634:1.715,first?1.964:1.737,
    single?1:2,first?'upper':style||'grille')
}
export function highWindow(part){
  const {f,n,model}=highWing(true)
  const b=cutFace(model,'front',f,f.w,7.37,dress)
  b.box(0,2.995,-skin-.25,f.w,8.75,.5,dress)
  const [,index,level]=part.split('-'),i=+index-1
  room(b,f.w*((i+.5)/n-.5),i,level==='first')
  return skin
}

function pipe(f,x,top){
  f.cyl(x,top/2,.207,.066,.066,top,iron,7)
  f.cyl(x,top-.166,.207,.194,.095,.326,iron,7)
  for(let y=.831;y<top-.45;y+=2.17)f.box(x,y,.178,.179,.097,.228,iron)
}
// GJvqf22T2KiYzzU2qJ9gPg. The main dormers stand in the line of
// battlements and have vertical jambs up to the foot of the gable.
// The dark timber lights sit further back, behind the merlons.
function highDormer(f,x,i,kind){
  const timber=kind==='timber',rear=kind==='rear'
  const id='dormer-'+(i+1)
  const width=timber?1.617:rear?1.298:2.067,z=timber?-.238:rear?.197:.317
  const eaves=timber?9.033:rear?8.448:8.928,rise=timber?.746:rear?.717:1.072
  const wall=timber?material('wood','#6b5749'):dress,base=timber?7.657:rear?7.334:6.493
  // Continue the ridge just into the main slope. Close each cheek
  // down to that slope, leaving a clear recess behind the whole light.
  const run=(eaves-7.37)*3.045/2.84+z
  const d=cutGable(f,id,{x,z,width,eaves,rise,base,depth:run+rise*3.045/2.84+.086,
    wall,cover:slate,coping:timber?oak:rear?grey:trim})
  for(const k of sides)
    d.box(k*(width/2-.083),(eaves+base)/2,-(run+facingDepth)/2,.166,eaves-base,run-facingDepth,wall)
  if(timber){
    // The lower lights recede behind the merlon. Keep the upper pair
    // visible over its cap from the roadway at ordinary eye height.
    d.opening({id:'light',kind:'casement',x:0,y:8.598,width:1.214,height:.732,lights:2,rows:2,
      trim:wall,sill:wall})
  }else if(rear){
    d.opening({id:'light',kind:'casement',x:0,y:7.959,width:.696,height:.835,lights:1,rows:2,
      trim:material('wood',oak),sill:dress})
  }else{
    squareLight(d,'light',0,8.18,1.327,1.282,2,'upper')
    d.box(0,6.525,-.075,width+.098,.142,.312,trim)
    chapelCross(d,0,eaves+rise+.289)
  }
}

function highEnd(f){
  const frame=face(f,0,facingDepth+.013),width=6.09,eaves=7.37,rise=2.84
  gableFace(frame,{width,base:eaves,eaves,rise,wall:dress})
  const g=f.elevation('gable',frame,{width,base:eaves,top:eaves+rise})
  squareLight(g,'light',0,8.224,1.427,1.312,2,'oriel')
  hoodMould(g,{spring:8.958,radius:.821,drop:.33,thickness:.098})
  g.box(0,7.531,.041,1.729,.11,.203,trim)
  for(const k of sides)g.beam(k*3.114,7.35,.061,0,10.303,.061,.186,trim)
  g.box(0,9.417,.027,.351,.683,.182,shadow)
  g.cyl(0,9.397,.156,.057,.124,.439,trim,6)
  g.cyl(0,9.68,.163,.072,.081,.147,{ornament:pale},6)
  chapelCross(g,0,10.535)
}
function highParapet(b,n,breaks,dormerWidth){
  const pitch=b.w/n,seat=7.433,top=7.991,z=.141
  b.box(0,6.381,.052,b.w,.246,.458,trim)
  b.box(0,6.263,.081,b.w,.083,.371,shadow)
  b.box(0,(seat+6.471)/2,z-.164,b.w,seat-6.471,.328,dress)
  // The weathering follows both risers and seats. The timber dormers
  // stand behind an unbroken run. Only stone cheeks interrupt it.
  function run(left,right){
    const count=Math.max(1,Math.round((right-left)*3/pitch)),step=(right-left)/count
    const half=Math.max(.176,.269*step),path=[[left,seat]]
    for(let i=0;i<count;i++){
      const x=left+(i+.5)*step
      b.box(x,(seat+top)/2,z-.164,2*half,top-seat,.328,dress)
      path.push([x-half,seat],[x-half,top],[x+half,top],[x+half,seat])
    }
    path.push([right,seat])
    battlementBorder(b,path,z,Math.min(.15,.4*half),'#706456')
  }
  let left=-b.w/2
  for(const bay of breaks){
    const x=(bay+.5-n/2)*pitch
    run(left,x-dormerWidth/2)
    left=x+dormerWidth/2
  }
  run(left,b.w/2)
  for(let i=0;i<n*2+1;i++)carvedStop(b,(i-n)*b.w/(n*2+.58),6.356,.313,i)
}
function chapelCross(f,x,y){
  f.box(x,y,.096,.142,.642,.183,stone)
  f.box(x,y+.081,.096,.502,.129,.184,stone)
  f.box(x,y-.226,.092,.249,.148,.227,pale)
}
// Court side of the lodge in 3SbCrIPiaA2pf9gn70DsgA. Enclosed oak
// doors here face the court. The through passage is in the gate screen.
function courtEntrance(b,x,main){
  const width=main?1.323:1.084,spring=main?1.988:1.91
  portals({stone:ash,trim})(b,{id:main?'court-lodge':'court-door',x,width,height:spring+.412,spring})
  hoodMould(b,{x,spring:main?3.22:2.791,radius:width/2+.47,drop:.748,thickness:.09})
  if(!main)return
  for(const k of [-1,0,1]){
    b.box(x+k*.474,2.866,.058,.419,.49,.128,shadow)
    for(const j of sides)for(const l of sides)
      b.beam(x+k*.474+.156*j,2.866,.144,x+k*.474,2.866+l*.194,.144,.042,{ornament:trim})
  }
  const l=face(b,x+1.429,0)
  l.box(0,3.084,.448,.046,.059,.954,iron)
  l.beam(0,2.631,.041,0,3.07,.59,.051,iron)
  l.cyl(0,3.086,.872,.19,.127,.479,{gas:'#ffdf9e'},4,0,0,pi/4)
  l.cyl(0,3.438,.872,.051,.27,.23,iron,4,0,0,pi/4)
  for(const k of sides)for(const j of sides)
    l.beam(k*.103,2.826,.872+j*.103,k*.143,3.331,.872+j*.143,.027,{ornament:iron})
}

function streetRange(){
  // ITVBS0F_EQQkwJ-svi4C8A (August 2024) gives twelve upper pairs.
  // POX0098691 (1910) gives the general rhythm but does not resolve
  // the infills. Retain surviving blocked pairs 7, 8, 10 around the
  // old doorway at bay 9. Both pairs beside the tower have grilles
  // and glass in tR9_SDnxTrcuK6x1sie4oQ (July 2026).
  // GJvqf22T2KiYzzU2qJ9gPg (2008) gives the bridge return.
  const oldDoor=9,blind=[7,8,10]
  for(const west of [true,false]){
    const {f,n,model,name}=highWing(west)
    const rear=stonework(f,6.09,7.37,2.84,pale,west?-skin:skin),step=f.w/n
    const large=west?[]:[0,3]
    // 3SbCrIPiaA2pf9gn70DsgA (July 2015). Narrow court dormers break
    // the merlons by the gate. Leave the return of the chapel clear.
    const court=west?[1,2,3,4,7,8,9,10,11]:[0,2,3]
    const b=cutFace(model,'front',f,f.w,7.37,dress)
    const back=cutFace(model,'rear',rear,f.w,7.37,dress)
    highParapet(b,n,large,2.067)
    highParapet(back,n,court.map(i=>n-1-i).reverse(),1.298)
    // The plinth stops at the old doorway as well as the lodge.
    const plinth=(a,c)=>b.box((a+c)/2,.465,0,c-a,.167,.293,dress)
    if(west){
      const lodge=(.5-n/2)*step,old=(oldDoor-.5-n/2)*step
      plinth(-b.w/2,lodge-.894)
      plinth(lodge+.894,old-.891)
      plinth(old+.891,b.w/2)
    }else plinth(-b.w/2,b.w/2)
    b.box(0,3.697,.054,b.w,.158,.328,trim)
    b.box(0,3.603,.051,b.w,.072,.279,shadow)
    let edge=-b.w/2
    for(let i=0;i<n;i++){
      const u=step*(i+.5-n/2),bay='bay-'+(i+1)
      if(west&&!i){
        portals({stone:ash,trim})(b,{id:'lodge',x:u,width:1.174,height:2.399,spring:1.933})
        b.box(u,3.032,.067,1.534,.543,.17,dress)
        b.box(u,3.045,.164,1.226,.337,.032,grey)
        for(const y of [2.738,3.339])b.box(u,y,.107,1.818,.096,.245,trim)
      }else if(west&&i+1===oldDoor)squareLight(b,bay+'-blocked',u,1.357,1.624,2.512,1,'blocked')
      else room(b,u,i,false,west&&blind.includes(i+1)?'blind':!west&&(i===1||i===2)?'single':null)
      const single=!west&&(i===1||i===2)
      room(b,u,i,true,single?'single':null)
      const r=(single?.927:1.634)/2+.081
      b.box((edge+u-r)/2,5.435,.059,u-r-edge,.103,.228,pale)
      edge=u+r
      if((west?[1,2,4,8,10]:[1,3]).includes(i))pipe(b,u-step*.5,6.29)
      if(large.includes(i))highDormer(b,u,i,'stone')
      else if(west||i===2)highDormer(b,u,i,'timber')
      if(west&&(i===0||i===3))courtEntrance(back,-u,!i)
      else room(back,-u,i,false)
      room(back,-u,i,true)
      if(west&&[1,4,7,10].includes(i))pipe(back,-u+step*.5,6.29)
      if(court.includes(i))highDormer(back,-u,i,'rear')
    }
    b.box((edge+b.w/2)/2,5.435,.059,b.w/2-edge,.103,.228,pale)
    for(const i of west?[1,3,6,9,11]:[1.5])hearth(f,step*(i-n/2),-2.657,9.51,3)
    const g=cutFace(model,name,face(f,(west?-1:1)*f.w/2,-3.045,west?-R:R),6.09-2*skin,7.37,dress)
    for(const y of [.465,3.697,6.381])g.box(0,y,.049,6.11,.163,.307,trim)
    if(!west){
      squareLight(g,'ground',-.388,2.033,2.223,1.721,3,'grille')
      squareLight(g,'first',-.984,4.809,1.618,1.966,2,'upper')
      squareLight(g,'first-single',1.381,4.809,.934,1.966,1,'upper')
    }
    highEnd(g)
  }
  // Magdalen College Archives, 1906 plan reproduced in Donald Insall,
  // Riverside Project fig. 2.31. Buttery, stores and coal sheds beside
  // an open yard. Heights of the lost sheds and door positions estimated.
  const returnWing=range(streetGate,18.29,-12.04,21.33,R)
  const inner=stonework(returnWing,7.35,8.04,3.04)
  for(const side of [returnWing,inner]){
    for(let i=-2;i<=2;i++){
      if(i===0)door(side,0,1.37,2.35)
      else light(side,i*4.09,2.24,1.61,1.73,2)
      light(side,i*4.09,5.93,1.76,1.86,3)
    }
  }
  hearth(returnWing,1,-3.79,10.61,3)
  const sheds=range(streetGate,31.76,-2.85,17.94,.227)
  const storage=stonework(sheds,6.63,3.41,2.12,stone,0,-2.08)
  for(let j=-2;j<3;j++){
    door(storage,j*3.26,1.89,2.57)
    sheds.box(j*3.26,2.59,.086,1.09,.49,.162,grey)
    for(const t of sides)sheds.box(j*3.26,2.59+.094*t,.18,1.14,.061,.068,iron)
  }
  const coal=range(streetGate,41.98,-13.28,6.37,-R+.227)
  // The river bank falls away at the outside corner.
  stonework(coal,4.2,3.41,1.57,stone,0,-2.14)
  door(coal,0,1.57,2.37)
}

function oriel(f,x,base,model,id){
  const b=face(f,x,0),r=1.337,d=r*Math.cos(pi/8),w=2*r*Math.sin(pi/8)
  b.cyl(0,base-.391,0,1.398,.473,.944,stone,8,0,0,pi/8)
  // Cut the three outward facets without leaving a solid octagon in
  // front of the glass. The two short returns butt against the wall.
  const core=(d-facingDepth)/Math.cos(pi/8)
  b.cyl(0,base+2.47,0,core,core,5.103,ash,8,0,0,pi/8)
  f.part(id,{kind:'oriel',x,y:base+2.47,width:2*d,height:5.103,projection:d,lights:3,storeys:2})
  for(const k of sides)b.box(k*(d-facingDepth/2),base+2.47,w/4,facingDepth,5.103,w/2,ashlar(ash))
  for(const y of [0,2.41,4.84,5.22])b.cyl(0,base+y,0,1.424,1.424,.213,trim,8,0,0,pi/8)
  for(const j of [-1,0,1]){
    const plane=face(face(b,0,0,j*pi/4),0,d)
    const panel=model.elevation(id+'-'+(j+2),plane,
      {width:w,base:base-.0815,top:base+5.0215,skin:true,wall:ashlar(ash)})
    for(const [i,y] of [1.23,3.63].entries())
      squareLight(panel,i?'upper':'lower',0,base+y,.796,1.93,1,'oriel')
  }
  b.cyl(0,base+5.49,0,1.153,1.384,.42,slate,8,0,0,pi/8)
}

// XT9F2zoAjmDaXp8LtuUjGw. The short three-sided corbelled windows
// occupy just the first floor. Only the west one rises into the gable.
// The two larger eastern bays have three front and two canted lights.
function projectingBay(f,x,id,kind){
  const tall=kind==='stacked',wide=kind==='state'
  const base=tall?4.26:wide?4.01:4.929,h=tall?5.47:wide?3.61:2.081
  const b=face(f,x,0),span=wide?2.423:.882,run=wide?.682:.602,z=wide?.691:.514
  const depth=Math.hypot(run,z),a=Math.atan2(z,run),w=span+run*2
  // Seat the splayed returns on short stone jambs. Without them the
  // inside edge of a recessed side light passes behind the main wall.
  const jamb=facingDepth
  f.part(id,{x,y:base+h/2,kind:'oriel',width:w,height:h,projection:z+jamb,lights:wide?5:3,storeys:tall?2:1})
  for(const k of sides)b.box(k*(w/2-.053),base+h/2,jamb/2,.106,h,jamb,dress)
  const quad=mouldings(b),stonework=new Color(pale),shade=new Color(tawny)
  const heel=tall?base-1.51:wide?base-.603:base-.611
  for(const j of [-1,0,1]){
    const width=j?depth:span
    const plane=face(b,j*(span+run)/2,jamb+(j?z/2:z),j*a)
    const panel=f.elevation(id+'-'+(j+2),plane,{width,base,top:base+h,skin:true,wall:dress})
    if(tall){
      squareLight(panel,'upper',0,base+h-1.064,width-.14,1.798,1,'oriel')
      squareLight(panel,'lower',0,base+1.193,width-.14,1.927,1,'oriel')
      if(!j)crestShield(panel,0,base+2.716,.074)
    }else squareLight(panel,'light',0,base+h/2,width-.142,wide?2.337:1.846,j||!wide?1:3,'oriel')
    for(const v of [base,base+h])panel.box(0,v,.019,width+.144,.136,.226,trim)
    const low=wide?.951:tall?.411:.509
    const p=(u,d)=>[u,base,d+jamb],q=(u,d)=>[u*low,heel,d*.228]
    const u=j>0?span/2:j<0?-w/2:-span/2,v=j<0?-span/2:j>0?w/2:span/2
    const l=j<0?0:z,r=j>0?0:z
    quad(j?shade:stonework,p(u,l),p(v,r),q(v,r),q(u,l))
    if(j){
      quad(shade,q(v,r),q(u,l),[j*span/2*low,heel,0])
      quad(shade,p(j*w/2,0),q(j*w/2,0),[j*w/2,base,0])
    }else quad(shade,q(u,l),q(v,r),[v*low,heel,0],[u*low,heel,0])
    if(tall||wide)panel.box(0,base+h+.135,.016,width+.116,.164,.206,pale)
    if(wide){
      const count=j?2:4
      for(let i=0;i<count;i++){
        const x=width*((i+.5)/count-.5)
        panel.box(x,base+h+.371,.034,width/count*.539,.349,.239,dress)
        panel.box(x,base+h+.587,.038,width/count*.66,.091,.294,trim)
        carvedStop(panel,x,base+h+.019,.192,i)
      }
    }
  }
  // Carry the flashing all the way into the jambs and close the corners.
  const lid=(u,d)=>[u,base+h+.072,d]
  quad(shade,lid(-w/2,0),lid(-w/2,jamb),lid(w/2,jamb),lid(w/2,0))
  quad(shade,lid(-w/2,jamb),lid(-span/2,z+jamb),lid(span/2,z+jamb),lid(w/2,jamb))
  if(!wide)b.box(0,heel,.081,w*.502,.139,.302,stone)
}
function swithunStack(f,x,z,n){
  const w=n===1?.752:1.617,y=n===1?10.881:13.473
  f.box(x,y-.559,z,w,2.011,.964,dress)
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*.452
    f.cyl(u,y+1.059,z,n===1?.388:.369,n===1?.388:.369,2.346,pale,8,0,0,pi/8)
    f.cyl(u,y+2.262,z,.417,.417,.192,trim,8,0,0,pi/8)
    f.cyl(u,y+2.394,z,.362,.362,.112,shadow,8,0,0,pi/8)
  }
  for(const v of [y+.259,y+2.111])f.box(x,v,z,w+.073,.147,.971,stone)
  if(n>1)for(let j=0;j<3;j++)carvedStop(f,x,y+.731+j*.41,z+.471,j)
  f.flue(x,y+2.49,z)
}
function streetRooms(f,model,widths){
  // In the street view the attic lights straddle the spring of the
  // gables. Stop the main facing at the string and cut each gable from
  // there upwards, including the stone between its sill and the eaves.
  const wall=ashlar(tawny),base=8.032,eaves=9.12
  const b=cutFace(model,'front',f,f.w,base,wall)
  for(const y of [.445,4.074])b.box(0,y,.041,f.w,.174,.325,pale)
  const pitch=(f.w-2*skin)/widths.reduce((s,w)=>s+w)
  let left=-f.w/2+skin
  // Leave the east return clear of the overhanging transverse roof and
  // its coping. Close the short corner strips on both ends of the run.
  for(const k of sides){
    b.box(k*(f.w-skin)/2,(base+eaves)/2,-skin/2,skin,eaves-base,skin,wall)
    b.box(k*(f.w-skin)/2,7.852,.041,skin,.174,.325,pale)
  }
  for(const [i,scale] of widths.entries()){
    const width=scale*pitch,x=left+width/2,id='bay-'+(i+1),gable='gable-'+(i+1)
    const rich=i===8||i===9,shaft=i===4||i===7
    if(i)b.box(x,7.852,.041,width,.174,.325,pale)
    else for(const k of sides){
      const length=(width-2.086)/2
      b.box(x+k*(width-length)/2,7.852,.041,length,.174,.325,pale)
    }
    if(i&&i!==9&&i!==8&&i!==10)pipe(b,left,9.12)
    if(shaft){
      b.box(x,(base+eaves)/2,-skin/2,width,eaves-base,skin,wall)
      squareLight(b,id+'-ground',x,1.541,1.569,1.359,2,'plain')
      squareLight(b,id+'-first',x,5.218,1.747,1.891,2,'plain')
      crestShield(b,x,8.479,.089)
      swithunStack(b,x,-.701,1)
    }else if(i===1||i===10){
      const w=i===1?.923:1.36
      squareLight(b,id+'-ground',x,2.419,w,2.055,i===1?1:2,'plain')
      squareLight(b,id+'-first',x,6.027,w,1.976,i===1?1:2,'plain')
      const g=cutGable(b,gable,{x,width,base,eaves,rise:1.252,depth:2.987,wall,cover:slate})
      squareLight(g,'light',0,9.176,1.167,.948,2,'oriel')
    }else{
      const rise=rich?3.118:2.957
      const g=cutGable(b,gable,{x,width,base,eaves,rise,depth:4.963,wall,cover:slate})
      g.cyl(0,9.353+rise,0,.068,.171,.634,{ornament:trim},6)
      if(i){
        const span=rich?2.364:1.927
        squareLight(g,'light',0,9.292,span,1.75,3,'oriel')
        hoodMould(g,{spring:10.307,radius:span/2+.117,drop:.337,thickness:.088})
        g.box(0,8.358,.039,span+.175,.131,.235,trim,0,0,.187)
      }
      if(rich){
        for(const k of sides){
          const u=x+k*width*.225
          squareLight(b,id+(k<0?'-left':'-right'),u,2.269,2.309,2.32,3,'plain')
          crestShield(b,x+k*2.382,5.958,.16)
          for(const t of sides)for(const j of sides)
            b.beam(x+k*2.382+t*.308,6.848,.114,x+k*2.382,6.848+j*.312,.114,.079,{ornament:pale})
        }
        projectingBay(b,x,id+'-oriel','state')
        for(const u of i===8?[left,left+width]:[left+width]){
          b.box(u,3.396,.068,.499,9.102,.577,dress)
          saint(b,u,7.612,.409,.769)
        }
      }else if(i===0){
        for(const k of sides){
          const u=x+k*.943
          squareLight(b,id+(k<0?'-left':'-right'),u,2.218,.941,2.222,1,'plain')
          hoodMould(b,{x:u,spring:3.062,radius:.723,rise:.704,pointed:true,thickness:.138})
        }
        projectingBay(b,x,id+'-oriel','stacked')
      }else{
        squareLight(b,id+'-ground',x,2.362,1.806,2.156,2,'plain')
        if(i===11)squareLight(b,id+'-first',x,5.962,2.182,2.036,3,'plain')
        else projectingBay(b,x,id+'-oriel','room')
      }
      if([2,5,8].includes(i))swithunStack(b,left+width,-4.521,3)
    }
    for(const k of sides)carvedStop(b,x+k*(width/2-.53),7.831,.221,i)
    if(!shaft&&!rich)for(const k of sides)b.box(x+k*(width/4+.488),1.614,.047,width/2-.995,.122,.25,pale)
    left+=width
  }
}

// The east end is hipped over the armorial panels. The last street
// gable meets the near slope, with a smaller one facing the court.
function southRoof(f,d){
  const wall=ashlar(tawny),eaves=9.12,rise=4.36,span=d-2*skin
  f.box(-skin/2,(eaves-1.38)/2,-d/2,f.w-skin,eaves+1.38,span,wall)
  f.block(0,-d/2,f.w,d)
  const hip=4.058,x=f.w/2
  pitch(f,-hip/2,eaves,-d/2,f.w-hip,span,rise,slate,tawny,[-1])
  const quad=mouldings(f,3200),cover=new Color(slate)
  const ridge=[x-hip,eaves+rise,-d/2],near=[x+.077,eaves,-.161],far=[x+.077,eaves,.161-d]
  quad(cover,near,far,ridge)
  for(const toe of [near,far]){
    quad(cover,toe,ridge,[x-hip-.01,eaves,toe[2]])
    f.beam(...toe,...ridge,.135,slate)
  }
  return face(f,0,-d,pi)
}

// July 2015 Street View synfiznboGIoFEz06EAMFg, looking across
// St John's at 301 degrees. The stairs interrupt the paired gables.
// Each small corbelled bay stops below the separate attic light.
function courtModel(f,id,d,widths){
  return highRange(f,'st-swithuns/'+id,d,id==='gate'?9.17:9.12,4.36,tawny,{
    widths,storeys:3,source:'OS 25-inch east plate, Earth 996,241, Street View synfiznboGIoFEz06EAMFg (2015)',
    inferred:'Bay spacing, school yard returns, gate ornament and stair openings'})
}

function courtRooms(f,id,widths,stairs,bays,d=10.14){
  const model=courtModel(f,id,d,widths),wall=ashlar(tawny)
  const unit=f.w/widths.reduce((a,b)=>a+b),base=8.044,eaves=9.12
  f.box(0,(eaves-1.38)/2,-d/2,f.w,eaves+1.38,d-2*skin,wall)
  f.block(0,-d/2,f.w,d)
  pitch(f,0,eaves,-d/2,f.w,d,4.36,slate,tawny)
  for(const k of [1,-1]){
    const plane=k>0?f:face(f,0,-d,pi)
    const side=cutFace(model,k>0?'front':'rear',plane,f.w,base,wall)
    for(const y of [4.38,7.942])side.box(0,y,.042,f.w,.155,.331,pale)
    let edge=-f.w/2
    for(const [i,scale] of widths.entries()){
      const w=unit*scale,x=(edge+w/2)*k,bay='bay-'+(i+1)
      if(i)pipe(side,k*edge,9.12)
      const stair=stairs.includes(i)
      const run=stair?(w-1.772)/2:w
      if(stair)for(const t of sides)side.box(x+t*(w-run)/2,.466,.042,run,.155,.331,pale)
      else side.box(x,.466,.042,w,.155,.331,pale)
      if(stair){
        side.box(x,(base+eaves)/2,-skin/2,w,eaves-base,skin,wall)
        side.box(x,eaves,.046,w,.218,.315,pale)
        portals({stone:ash,trim})(side,{id:bay+'-stair',x,width:1.281,height:2.655,spring:2.15})
        hoodMould(side,{x,spring:3.17,radius:1.154,drop:.584,thickness:.098})
        squareLight(side,bay+'-landing',x,6.032,1.619,2.158,2,'upper')
        crestShield(side,x,8.481,.093)
      }else{
        const g=cutGable(side,'gable-'+(i+1),{x,width:w,base,eaves,rise:3.107,depth:4.93,wall,cover:slate})
        squareLight(g,'light',0,9.386,2.037,1.786,3,'oriel')
        hoodMould(g,{spring:10.417,radius:1.127,drop:.38,thickness:.098})
        g.cyl(0,12.477,0,.066,.163,.558,{ornament:trim},6)
        const bayWindow=k>0&&bays.includes(i)
        if(bayWindow){
          squareLight(side,bay+'-ground',x,2.062,1.723,1.774,2,'grille')
          projectingBay(side,x,bay+'-oriel','short')
        }else{
          for(const t of sides)light(side,x+t*w*.219,2.186,1.781,1.936,3,bay+(t<0?'-left':'-right'))
          squareLight(side,bay+'-first',x,6.103,2.647,2.13,4,'upper')
        }
        if(k>0&&i<widths.length-1)swithunStack(f,x+w*.41,-d*.49,3)
      }
      edge+=w
    }
  }
}

function courtGate(gate){
  const model=courtModel(gate,'gate',10.14,[4.087,3.376,4.087])
  passage(gate,10.14,9.17,1.688,2.315,1.255,tawny)
  pitch(gate,0,9.17,-5.07,11.58,10.14,4.36,slate,tawny)
  for(const [id,plane] of [['front',gate],['rear',face(gate,0,-10.14,pi)]]){
    const side=model.elevation(id,plane)
    side.part('passage',{kind:'arch',x:0,y:1.785,width:3.376,height:3.57})
    for(const y of [4.38,8.34,8.97])side.box(0,y,.027,11.56,.157,.332,pale)
    // The vault carries its own solid cheeks. Seat the pierced surrounds
    // in projecting stone panels, leaving the clear width unchanged.
    for(const k of sides){
      const panel=side.elevation(k<0?'left':'right',face(side,k*3.86,.316),{width:2.459})
      panel.cut=facade(panel,2.459,7.831,.799,dress,.316)
      squareLight(panel,'lower',0,2.29,1.85,1.761,3,'grille')
      squareLight(panel,'upper',0,6.39,1.844,2.16,3,'upper')
      panel.box(0,4.38,.067,2.574,.17,.226,pale)
      carvedStop(side,k*2.192,3.329,.233,k)
    }
    const quad=mouldings(side),edge=new Color(trim)
    const path=[[-1.688,-.19],...archPath(0,2.315,1.688,1.255,false,10),[1.688,-.19]]
    section(path,[[.097,.019],[.135,.226],[.233,.27],[.27,.206],[.353,.289],[.436,.289],[.482,-.011]],
      (...points)=>quad(edge,...points))
    hoodMould(side,{x:0,spring:4.135,radius:2.197,drop:.752,thickness:.124})
    cutGable(side,'gable',{x:0,width:7.43,eaves:9.17,rise:3.93,depth:5.477,wall:ashlar(tawny),cover:slate})
    oriel(side,0,4.93,model,id+'-oriel')
    crestShield(side,0,11.584,.118)
  }
}

// St Swithun’s ranges. Earth plan and 301°/111° obliques at 996,241.
// Keep the school yard on the unfinished west side. Alternate paired
// rooms with the narrow stair gables. Rear partitions are interpreted.
function swithuns(g){
  const span=range.bind(null,swithun)
  // The south range already has its own High Street elevation.
  function southCourt(f,model){
    const widths=[7,4,7,8,4,7,4,7,8],stairs=[1,4,6]
    const rear=southRoof(f,10.14),unit=f.w/widths.reduce((a,b)=>a+b)
    const side=cutFace(model,'rear',rear,f.w,9.12,ashlar(tawny))
    for(const y of [4.38,8.34,8.97])side.box(0,y,.032,f.w,.161,.346,y===4.38?grey:pale)
    let edge=-f.w/2
    // The last 7.85 m is the party wall against the eastern tower.
    widths.slice(0,-1).forEach((scale,i)=>{
      const width=unit*scale,x=-(edge+width/2),stair=stairs.includes(i)
      const bay='bay-'+(i+1)
      if(stair){
        side.door({id:bay+'-stair',x,width:1.34,height:2.39,sill:.1,
          paint:oak,trim:dress,kind:'boarded',fanlight:'round',fanHeight:.56})
        arch(side,x,2.49,.873,.78,.244,.168)
      }
      for(const t of sides){
        const id=bay+(t<0?'-left':'-right')
        if(stair)light(side,x+t*1.38,2.37,.56,1.28,1,id)
        else light(side,x+t*width*.22,2.16,1.61,1.93,3,id)
      }
      const gable=cutGable(side,'gable-'+(i+1),{x,width:width*.94,eaves:9.12,
        rise:stair?2.01:3.67,depth:4.93,wall:ashlar(tawny),cover:slate})
      light(side,x,6.43,stair?1.48:2.61,2.18,stair?2:4,bay+'-first')
      if(stair)squareLight(gable,'light',0,9.634,.666,.764,1,'oriel')
      else squareLight(gable,'light',0,10.28,1.93,1.526,3,'oriel')
      if(i>0)side.cyl(-edge,4.55,.212,.076,.076,9.115,iron,6)
      edge+=width
    })
  }

  const south=span(30.14,.42,54.93)
  const widths=[5,2.4,4.78,4.78,3.19,4.78,4.78,3.19,6.89,6.89,2.66,4.63]
  const model=highRange(south,'st-swithuns/south',10.14,9.12,4.36,tawny,{widths,storeys:3})
  southCourt(south,model)
  streetRooms(south,model,widths)
  // Wdw8XGFqudve1Y0WykfNKA, July 2015. The two pairs on the
  // ground floor have three-light chambers above. Only the northern
  // stair has a gable, with three relief panels to its left.
  const plane=face(south,south.w/2,-5.07,R),width=10.14-2*skin,wall=ashlar(tawny)
  const end=cutFace(model,'east',plane,width,9.12,wall)
  for(const y of [.512,4.074,7.852])end.box(0,y,.047,10.14,.164,.351,pale)
  for(const k of sides){
    const id=k<0?'left':'right',x=k*2.012
    squareLight(end,id+'-ground',x,2.17,1.732,2.093,2,'plain')
    squareLight(end,id+'-first',x,5.969,2.091,1.974,3,'plain')
    end.box(x,7.187,.123,2.362,.127,.377,trim)
    end.box(x,7.292,.168,2.535,.099,.435,pale)
  }
  for(const x of [-3.628,-1.955,-.282]){
    end.box(x,8.519,.021,1.081,.923,.069,dress)
    crestShield(end,x,8.526,.121)
    for(const k of sides)for(const t of sides)
      end.beam(x+k*.439,8.526,.119,x,8.526+t*.416,.119,.069,stone)
  }
  const attic=cutGable(end,'stair',{x:2.235,z:.186,width:3.278,base:7.956,eaves:9.328,
    rise:1.411,depth:2.376,wall,cover:slate})
  squareLight(attic,'pair',0,8.813,1.293,1.474,2,'oriel')
  for(const k of sides)attic.box(k*1.581,8.64,-.099,.112,1.368,.198,wall)
  pipe(end,.099,8.516)
  swithunStack(south,south.w/2-4.369,-4.821,3)
  courtRooms(span(12.37,-19.29,19.92,R),'south-west',[7,4,7],[1],[2])
  courtRooms(span(12.37,-54.5525,27.915,R),'north-west',[8,4,7,4,8],[1,3],[0,2])
  courtRooms(span(-11.18,-68.51,47.1),'north',[7,4,7,7,4,7,7],[1,4],[0,5],9.72)
  courtGate(span(12.37,-34.82,11.55,R))
  surface(g,...swithun(-10,-43.41),21.76,40.25,.314,.067,'#728045')
}

export function magdalenStreet(g){
  streetRange()
  greatTower()
  gateway()
  swithuns(g)
}
