import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {building} from '../architecture/building.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {bearing,bedBlock,attach} from '../architecture/geometry/bearings.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {runMoulding,profile} from '../architecture/geometry/moulding.js'
import {revolve} from '../architecture/geometry/surfaces.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {cartouche,scroll} from '../architecture/ornament/heraldry.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {ivy} from '../landscape/shoots.js'

// Trinity in 1910. POX0064495 (1900–10), Taunt POX0097868 (1885)
// and the engraved north elevation & plan POX0163824. Four arches each
// side. The passage is west of all four, the chapel door under the first
// Durham window. The interval after the last light takes the reredos.
// Commons, Trinity College, South Range (2013-09-20) and Durham Quad,
// Trinity College, Oxford for surviving sections and glazing divisions.
const stone=material('weatheredAshlar','#c6ae88'),trim='#dcc6a2',bed='#b69d79',oak='#503629'
const lead='#454743',gilt='#d2a849',ash=new Color(trim),base=-1.32,eaves=11.2
const source='POX0064495, POX0097868, POX0163824'
const naveWidth=21.38,depth=9.92,axes=[-8.49,-3.83,.83,5.49]

// The cut is rectangular. Return the spandrels to the rebate on the
// same arc as the architrave so the reveal stays continuous at the impost.
function head(f,r,y,sill){
  const path=archPath(0,y,r,r,false,12),draw=mouldings(f,640),trace=stoneTrace(draw)
  for(const k of sides){
    const edge=k<0?path.slice(0,13):path.slice(12)
    trace.plane(new Color(stone.tint),0,[...edge,[k*r,y+r]])
    for(const [dy,w,h,z] of [[-.15,.39,.13,.19],[-.043,.46,.09,.26],[.018,.51,.055,.32]])
      f.box(k*(r+.145),y+dy,z/2,w,h,z,trim)
  }
  const reveal=sill===y?path:[[-r,sill],...path,[r,sill]]
  section(reveal,[[0,-.134],[0,.066],[.047,.098],[.074,.098],[.074,.065],
    [.173,.065],[.207,.129],[.239,.128],[.27,.174],[.306,.174],[.306,-.01]],(...points)=>draw(ash,...points))
  f.cyl(0,y+r+.149,.143,.234,.137,.38,trim,4,0,0,pi/4)
  return path
}

function naveLight(f,x,i){
  const id='round-head-'+i,r=1.34,sill=3.87,spring=8.15,top=spring+r
  f.part(id,{kind:'window',x,y:(top+sill)/2,width:2*r,height:top-sill,depth:.34})
  f.aperture({x,width:2*r,base:sill,top,part:id})
  const g=face(f,x,0),path=head(g,r,spring,sill)
  stoneTrace(glassFaces(g,1200)).plane(new Color('#56616a'),-.124,[[-r,sill],...path,[r,sill]])
  const bars=retain(g,'trinity-leads')
  // Three rectangular panels across, with two arcs and radiating leads above.
  for(let j=-4;j<=4;j++)
    bars.box(j*2*r/9,(sill+spring)/2,-.095,j%3?.012:.038,spring-sill,.033,lead)
  for(let j=1;j<=15;j++)
    bars.box(0,sill+(spring-sill)*j/15,-.084,2*r,j%3?.012:.033,.027,lead)
  const draw=mouldings(g,185)
  for(const radius of [.46,.88]){
    section(archPath(0,spring,radius,radius,false,10),[[0,-.095],[.036,-.095]],
      (...q)=>draw(new Color(lead),...q))
  }
  for(let j=1;j<12;j++){
    const a=pi*j/12,t=j%2?.88:.46
    bars.beam(t*Math.cos(a),spring+t*Math.sin(a),-.096,r*Math.cos(a),spring+r*Math.sin(a),-.096,.023,lead)
  }
  g.box(0,sill-.06,.054,3.37,.126,.336,bed)
  rosette(g,{x:0,y:top+.146,z:.245,size:.32,colour:trim,petals:6})
}

function nave(m){
  const n=face(m,13.94,0),front=face(n,0,depth/2)
  const model=building(front,{id:'trinity/chapel',period:1910,width:naveWidth,depth,base,eaves,wall:stone,source,
    inferred:'Lead pattern and nave roof fall. Dormant panels on Durham side follow the engraved elevation.'})
  n.block(0,0,naveWidth,depth)
  n.box(0,(eaves+base)/2,0,naveWidth,eaves-base,depth-.32,stone)
  const capitals=[],urns=[]
  for(const k of sides){
    const f=model.elevation(k>0?'front':'durham',face(n,0,k*depth/2,k>0?0:pi),{skin:true})
    const piers=axes.slice(0,3).map(x=>x+2.33)
    for(const [i,x] of axes.entries()){
      naveLight(f,k*x,i)
      if(k<0&&i===0)chapelDoor(f,-x)
      else {
        // Flush centre tablet, raised field around the edge.
        for(const j of sides){
          f.box(k*x+j*1.81,2.12,.052,.84,3.18,.132,stone)
          f.box(k*x,2.12+j*1.38,.052,2.8,.42,.132,stone)
        }
      }
    }
    for(const [y,h,d,c] of [[.17,.77,.47,bed],[.573,.1,.54,trim],[3.68,.156,.53,trim]])
      f.course({y,height:h,depth:d,material:c})
    for(const x of piers){
      f.box(k*x,2.1,.123,.79,3.1,.29,stone)
      f.box(k*x,6.62,.104,.642,5.81,.226,stone)
      for(const [y,w,h,d] of [[.32,.92,.5,.39],[3.69,.97,.21,.41],[3.86,.84,.112,.33],[9.14,.69,.092,.32]])
        f.box(k*x,y,d/2,w,h,d,trim)
      capitals.push({x,y:9.15,z:k*5.17,yaw:k>0?0:pi})
    }
    // Paired close-set dies at the blind east end. Six turned
    // balusters between each pair of fielded panels (Commons 5650280972).
    const posts=[-10.69,...piers,7.82,10.23]
    for(const x of posts){
      f.box(k*x,12.08,-.189,.74,1.47,.78,stone)
      f.box(k*x,12.856,-.189,.86,.142,.882,trim)
      urns.push({x,y:12.927,z:k*4.771})
    }
    for(let j=1;j<posts.length;j++){
      const a=posts[j-1],b=posts[j]
      rail(f,k*(a+b)/2,b-a-.72,11.6,-.19,j===5?2:6)
    }
  }
  repeatRelief(n,capitals,capital)
  repeatRelief(n,urns,flambeau)
  const east=face(n,naveWidth/2,0,pi/2)
  for(const k of sides){
    for(let i=0;i<23;i++){
      east.box(k*4.716,.707+i*.393,.064,i%2?.471:.624,.376,.17,stone)
      east.box(k*4.912,.707+i*.393,-.277,.176,.376,i%2?.717:.524,stone)
    }
  }
  for(const [y,h,d] of [[.17,.77,.47],[.573,.1,.54],[3.68,.156,.53]])
    east.box(0,y,0,10.32,h,d,trim)
  rail(east,0,8.79,11.6,-.46,18)
  for(const x of [-3.35,3.35]){
    east.box(x,12.2,-.46,.64,1.22,.73,stone)
    flambeau(placed(east,x,-.46,0,12.81))
  }
  ivy(front,[[-6.83,2.08,.18,3.69,1.59],[-6.22,5.3,.227,.4,2.61],
    [-1.79,2.07,.15,3.38,1.65],[3.62,2.51,.17,2.37,.98]])
}

// A square engaged shaft, its acanthus and volutes confined to the
// exposed face. The sides finish against the wall behind the bell.
function capital(f){
  const g=carving(f,{colour:trim})
  g.block(0,.27,-.22,.63,.54,.23,.024)
  for(const k of sides){
    scroll(g.child(k*.266,.414,0,.671),{side:k})
    g.tube([[k*.267,.41,.028],[k*.125,.29,.067],[k*.08,.066,.12]],.038)
  }
  for(let i=-2;i<=2;i++){
    const u=i*.12
    g.tube([[u*.77,.021,0],[u,.142,.056],[u,.214,.13],[u,.176,.176]],.054,{steps:5})
  }
  g.block(0,.589,-.223,.891,.127,.404,.027)
}

function flambeau(f){
  // Gadrooned bowl and gilded flame above a turned stone cup.
  revolve(f,ash,[[0,.28],[.093,.3],[.152,.174],[.241,.143],[.318,.209],[.397,.173],
    [.445,.178],[.561,.432],[.69,.449],[.734,.357],[.79,.231],[.934,.116],[1.04,.148]],
    {steps:16,radius:(r,a,y)=>y>.5&&y<.76?r+.045*Math.cos(8*a):r})
  revolve(f,new Color('#728374'),[[1.04,.148],[1.153,.284],[1.242,.296],[1.33,.203],
    [1.384,.187],[1.421,.21],[1.502,.109],[1.562,.095],[1.629,.152]],{steps:12})
  const flame=carving(f,{colour:gilt})
  for(let i=-2;i<=2;i++)
    flame.tube([[i*.039,1.604,0],[i*.063,1.794,.042],[i*.082-.034,2.148-Math.abs(i)*.083,-.029]],.063,
      {steps:5,scale:t=>1-.94*t})
}

function rail(frame,x,w,y,z,count){
  const f=retain(frame,'chapel-balustrade')
  const margin=Math.min(.68,w*.14),span=w-2*margin
  f.box(x,y+.163,z,w,.332,.524,stone)
  f.box(x,y+1.119,z,w,.144,.469,stone)
  f.box(x,y+1.22,z,w,.087,.577,trim)
  for(const k of sides){
    const a=x+k*(w-margin)/2
    f.box(a,y+.65,z,margin,.928,.428,stone)
    f.box(a,y+.952,z+.236,margin,.134,.073,trim)
    for(const j of sides)f.box(a+j*(margin/2-.054),y+.598,z+.236,.105,.667,.073,trim)
  }
  repeatRelief(f,Array.from({length:count},(_,i)=>({x:x+span*((i+.5)/count-.5),y,z})),g=>{
    revolve(g,ash,[[.32,.103],[.397,.106],[.421,.078],[.51,.127],[.64,.112],[.86,.056],
      [.901,.09],[.964,.084],[1,.115],[1.06,.115]],{steps:8})
  })
}

function chapelDoor(f,x){
  const id='chapel-door',w=1.834
  f.part(id,{kind:'door',x,y:1.5,width:w,height:3,depth:.23})
  f.aperture({x,width:w,top:3,part:id})
  f.box(x,1.45,-.104,w,3.11,.091,oak)
  for(const k of sides){
    f.box(x+k*1.006,1.425,.066,.199,3.36,.204,trim)
    for(const y of [.582,1.501,2.429]){
      const u=x+k*.449
      f.box(u,y,-.037,.717,.724,.06,'#321f18')
      f.box(u,y,-.013,.604,.622,.044,oak)
    }
  }
  f.box(x,3.116,.08,2.276,.228,.252,trim)
  f.box(x,.054,.09,2,.214,.48,bed)
  retain(f,'chapel-latch').ball(x-.087,1.12,.036,.052,.052,.054,gilt)
}

// The forward bays on both sides of the gate carry the lower dial in
// the parapet. The paired four-row windows have a carved stone lunette.
function gateFace(f){
  const r=1.24,sill=5.34,y=8.043
  f.aperture({width:2*r,base:sill,top:y+r})
  f.part('lunette',{kind:'window',x:0,y:7.32,width:2*r,height:y+r-sill,depth:.42})
  const path=head(f,r,y,sill)
  stoneTrace(mouldings(f,640)).plane(new Color(bed),-.053,path)
  cartouche(f,{x:0,y:8.536,z:.013,size:.663,colour:trim,charges:roses})
  for(const k of sides){
    scroll(carving(f,{x:k*.72,y:8.365,z:.021,size:1.33,colour:trim}),{side:k})
    sash(face(f,k*.613,0),1.121,sill,y-.077,2)
    f.box(k*2.07,7.435,.036,.759,4.688,.104,stone)

    // The forward cornice is borne by scroll consoles at each end.
    const a=k*2.156
    f.box(a,2.046,.108,.481,4.931,.256,stone)
    for(const [b,w,h,d] of [[.32,.634,.645,.447],[4.378,.62,.224,.427],[4.541,.783,.114,.516]])
      f.box(a,b,d/2,w,h,d,trim)
    scroll(carving(f,{x:a,y:4.14,z:.233,colour:trim}),{side:k})
  }
  f.box(0,6.657,-.028,.202,2.687,.226,trim)
  f.box(0,8,.012,2.5,.198,.189,trim)
  f.box(0,5.292,.09,2.77,.114,.448,trim)
  for(const [a,w,h,d] of [[4.655,4.972,.183,.34],[4.868,5.041,.248,.469],
    [5.036,5.12,.112,.531],[5.165,5.342,.15,.673]])
    f.box(0,a,d/2,w,h,d,trim)
  for(const k of sides)f.box(k*2.081,6.131,.095,.674,1.36,.062,bed)
}

function sash(f,w,y,t,cols){
  const g=retain(f,'chapel-sash'),paint=material('paint','#cfc5ab')
  f.box(0,(y+t)/2,-.134,w,t-y,.036,material('glass','#394447'))
  for(let j=0;j<=cols;j++)
    g.box((j/cols-.5)*w,(y+t)/2,-.066,j===0||j===cols?.092:.041,t-y,.11,paint)
  for(let j=0;j<=4;j++)
    g.box(0,y+(t-y)*j/4,-.062,w,j%2?.043:.081,.114,paint)
}

function dials(f){
  const y=11.991,z=.592
  const g=retain(f,'chapel-dial')
  g.cyl(0,y,z-.13,.871,.871,.326,trim,36,0,pi/2)
  g.cyl(0,y,z+.058,.752,.752,.091,'#242c30',36,0,pi/2)
  const letters=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']
  for(const [j,text] of letters.entries()){
    const a=j*pi/6
    inscription(f,{x:.527*Math.sin(a),y:y+.527*Math.cos(a),z:z+.114,text,angle:-a,
      height:.159,advance:.55,colour:gilt})
  }
  for(const [x,h] of [[-.346,.218],[.294,.566]])g.beam(0,y,z+.14,x,y+h,z+.14,.045,gilt)
  g.ball(0,y,z+.154,.097,.097,.052,gilt)
}

// Preserve the full arch when open. The east leaf is shut in POX0064495.
// The two leaves fold into the barrel a short distance beyond its spring.
function leaves(frame){
  const m=retain(frame,'chapel-lantern')
  for(const k of sides){
    const f=retain(face(frame,k*1.408,3.926,-k*pi/2),'chapel-leaves')
    f.box(0,1.331,-.047,1.406,2.9,.091,oak)
    for(const j of sides){
      for(let i=0;i<3;i++){
        f.box(j*.342,.493+i*.887,.012,.591,.784,.064,'#39261e')
        f.box(j*.342,.493+i*.887,.042,.471,.643,.064,'#64462d')
      }
    }
    for(const y of [.345,2.583]){
      f.box(k*.292,y,.114,.811,.071,.066,lead)
      f.cyl(k*.662,y,.069,.076,.076,.276,lead,8)
    }
    f.ball(-k*.575,1.125,.12,.057,.057,.071,gilt)
  }
  m.box(0,3.98,0,.036,.676,.036,lead)
  m.cyl(0,3.407,0,.173,.124,.433,'#bda679',6)
  m.cyl(0,3.709,0,.031,.218,.192,lead,6)
  for(let j=0;j<6;j++){
    const a=j*pi/3
    m.beam(.121*Math.sin(a),3.197,.121*Math.cos(a),.176*Math.sin(a),3.614,.176*Math.cos(a),.022,lead)
  }
  m.cyl(0,3.153,0,.161,.041,.099,lead,6)
}

const roses=[[-.223,.223],[.223,.223],[0,-.157]].map(([x,y])=>({kind:'rose',size:.209,x,y}))
function tower(m){
  const s=face(m,0,depth/2)
  s.w=6.5
  const model=building(s,{id:'trinity/chapel-tower',period:1910,width:s.w,depth,base,eaves,wall:stone,source,
    inferred:'Gate leaves folded open. Corner assignments and lost limbs of faculty statues partly inferred.'})
  const faces=jointedPassage(model,s,{wall:stone,depth,eaves,width:2.98,spring:2.762,rise:1.49,
    projection:.251,ring:{band:.342,base:-.67,joint:.009,arris:.016,rows:8,count:17},rear:'durham'})
  for(const f of faces){
    gateFace(f)
    dials(f)
    f.box(0,11.923,-.01,6.5,1.485,.544,stone)
    f.box(0,12.781,-.01,6.626,.23,.762,trim)
    for(const k of sides){
      f.box(k*2.07,12.03,.162,.923,1.537,.394,stone)
      f.box(k*2.07,12.859,.162,1.068,.123,.538,trim)
    }
  }
  const frontages=sides.flatMap(k=>sides.map(j=>({x:j*2.07,y:8.816,z:k*5.079,yaw:k>0?0:pi})))
  repeatRelief(m,frontages,g=>cartouche(g,{size:1.041,colour:trim,charges:roses}))
  leaves(m)
  ivy(s,[[-2.348,1.697,.288,.483,1.921]])
  // Battered cornice beds and projecting drip. The breakfront advances
  // below each clock and returns to the common entablature.
  const path=[[-3.25,4.96],[-2.73,4.96],[-2.73,5.163],[2.73,5.163],[2.73,4.96],[24.63,4.96],
    [24.63,-4.96],[2.73,-4.96],[2.73,-5.163],[-2.73,-5.163],[-2.73,-4.96],[-3.25,-4.96]]
  const cornice=profile(-.012,9.795).projection(.256).fillet(.121).projection(-.09).fillet(.479)
    .ovolo(.082,.093).fillet(.072).cavetto(.113,.167).fillet(.088).projection(.105)
    .drip(.086,.032).fillet(.12).cymaRecta(.112,.163).fillet(.097).weather(.403,.059)
    .fillet(.383).astragal(.051)
  runMoulding(m,{path:path.map(([x,z])=>[x,0,z]),section:cornice.points,colour:trim,loop:true})
  m.box(10.69,11.43,0,27.88,.481,depth,stone)
  m.box(13.94,11.751,0,21.363,.106,9.142,'#716d62')
  for(const k of sides){
    m.box(13.94,11.9,k*2.033,21.206,.117,4.103,'#777972',0,0,k*.066)
    for(let i=0;i<17;i++)
      m.box(3.689+i*1.273,11.966,k*2.035,.044,.086,4.091,'#615e59',0,0,k*.066)
  }
  belfry(m,model)
}

function belfry(m,model){
  m.box(0,14.322,0,5.324,5.355,9.6,stone)
  for(const k of sides){
    const f=model.elevation(k>0?'upper':'upper-durham',face(m,0,k*4.96,k>0?0:pi),
      {base:12.537,top:17,width:5.324,skin:true})
    f.aperture({width:1.862,base:12.982,top:15.783})
    sash(f,1.862,12.982,15.783,3)
    for(const j of sides){
      f.box(j*1.073,14.405,.076,.294,3.149,.194,trim)
      f.box(j*1.198,14.405,.135,.092,3.237,.299,trim)
      f.box(j*2.088,14.762,.098,.819,3.956,.239,stone)
      f.box(j*2.088,14.797,.247,.573,3.153,.125,trim)
      const stem=carving(f,{x:j*2.088,y:15.131,z:.307,colour:trim})
      scroll(stem.child(0,0,0,1.154),{side:j})
      for(let i=0;i<3;i++)
        rosette(f,{x:j*2.088,y:14.749-i*.321,z:.331,size:.537-.085*i,colour:trim,petals:5})
      scroll(stem.child(j*.391,-.221,-.08,.903),{side:-j})
    }
    for(const [y,w,h,d] of [[12.911,3.309,.17,.372],[15.925,2.398,.295,.219],[16.113,2.576,.09,.382]])
      f.box(0,y,d/2,w,h,d,trim)
    rail(f,0,3.122,17.086,-.275,5)
    for(const a of sides)pedestal(m,f,a,k)
    const side=face(m,k*2.662,0,k*pi/2)
    for(const j of sides){
      side.box(j*4.49,14.731,.067,.769,4.118,.176,stone)
      side.box(j*3.743,14.163,.083,.682,3.079,.276,stone)
      scroll(carving(side,{x:j*3.707,y:14.985,z:.217,size:1.46,colour:trim}),{side:-j})
    }
    rail(side,0,7.941,17.086,-.18,14)
  }
  for(const [y,h,d,c] of [[16.47,.419,.11,stone],[16.712,.083,.279,bed],[16.857,.221,.347,trim],
    [17.013,.091,.469,'#73756e'],[17.23,.352,.119,stone]]){
    m.box(0,y,0,5.324+2*d,h,9.92+2*d,c)
  }
  const shields=sides.flatMap(k=>sides.map(j=>({x:j*2.097,y:17.83,z:k*5.019,yaw:k>0?0:pi})))
  repeatRelief(m,shields,g=>cartouche(g,{size:.506,colour:trim,charges:roses}))
  m.box(0,17.435,0,4.709,.139,9.123,'#747971')

}

// Trinity College’s Missing Statues (18 May 2026) dates the four
// replacements to 1822–23. President, The Afterlife of Statues (Trinity
// 2026, week 7) gives 2.75 m, and shows Wenham's study of Medicine.
// Wallman's photograph looking north locates the book, veiled head and
// outstretched arm. POX0097868 confirms the raised arm seen from Durham.
// Correspondence to disciplines is inferred. Medicine was interchanged
// in 1960. Her two versions here share attributes, not a claim of identity.
const poses={
  theology:{hands:[[-.198,1.067,.28],[.202,1.08,.279]],look:-.3,bow:-.143,step:.087,twist:-.145},
  geometry:{hands:[[-.182,1.176,.234],[.316,.86,.197]],look:.329,bow:.172,step:-.093,twist:.23},
  medicine:{hands:[[-.624,1.36,.239],[.19,1.044,.263]],look:-.31,bow:-.163,step:.105,twist:-.091},
  astronomy:{hands:[[-.256,1.032,.259],[.456,1.587,.274]],look:.441,bow:-.254,step:-.083,twist:.127}
}
function faculty(s,seat,subject,garden=false){
  const foot=attach(seat,{id:subject,width:.818,depth:.75,height:2.75,inset:.02})
  const f=placed(s,foot.x,foot.z,foot.yaw,foot.y)
  const colour=garden?'#aa987e':'#c7b494'
  const {hands:[a,b],onHead,onPanel}=drapedStatue(f,{x:0,y:0,z:0,height:foot.height,lady:true,
    colour,folds:7,cope:garden?.921:.85,shift:garden?-.046:.036,...poses[subject]})
  const g=carving(f,{colour,range:380})
  const point=p=>onPanel(p,true)
  const hem=[[-.221,1.362,.094],[-.164,1.275,.166],[.026,1.18,.199],[.191,1.111,.138]]
  g.tube(hem.map(point),.054,{steps:6})
  for(const k of sides)for(let i=0;i<3;i++)
    g.oval(...onHead([k*.087,1.642-.044*i,-.034]),.067,.089,.081,7)
  if(subject==='medicine'){
    const [x,y,z]=a
    g.oval(x,y-.185,z,.143,.154,.143)
    g.tube([[x,y-.13,z],[x,y+.12,z]],.044,{caps:true})
    g.oval(x,y+.116,z,.066,.031,.066)
    for(const dy of [.066,.165])g.block(b[0],b[1]+dy,b[2]-.198,.44,.102,.329,.024)
    g.tube([[b[0],b[1]+.185,b[2]+.086],point([.204,1.258,.273]),point([.069,1.258,.242]),
      point([.038,1.302,.231]),point([.108,1.363,.217]),point([.035,1.394,.207])],.033)
    g.oval(...point([.035,1.394,.207]),.069,.041,.062)
  }else if(subject==='theology'){
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2
    for(const k of sides)g.block(x+k*.171,y+.208,z-.047,.339,.599,.134,.032)
    g.tube([[x,y-.095,z+.04],[x,y+.512,z+.04]],.037)
  }else if(subject==='geometry'){
    for(const k of sides)
      g.tube([a,[a[0]+.193*k,a[1]-.567,a[2]+.043]],.037,{scale:t=>1-.72*t})
    g.tube([onHead([-.093,1.52,-.069]),onHead([-.106,1.677,-.005]),
      onHead([0,1.721,.018]),onHead([.099,1.684,-.011]),onHead([.099,1.511,-.059])],.073)
  }else{
    g.oval(a[0],a[1]+.159,a[2],.207,.207,.207)
  }
}

function pedestal(m,model,k,j){
  const x=k*2.097,z=j*4.437
  m.box(x,17.742,z,1.078,1.197,1.067,stone)
  m.box(x,18.339,z,1.175,.15,1.18,trim)

  const seat=bearing({id:'corner',x,y:18.414,z,width:1.175,depth:1.18,yaw:j>0?0:pi})
  const foot=bedBlock(m,seat,{id:'socle',width:1.038,depth:1.022,height:.111},bed)
  const subject=j===1?k>0?'geometry':'theology':k>0?'medicine':'astronomy'
  model.part(subject,{kind:'statue',x:x*j,y:19.9,z:-.523,width:1.605,height:2.75,depth:1.38})
  faculty(m,foot,subject)
}

function gardenMedicine(s){
  // The original was in the President's Garden between the two tower
  // campaigns. Its station, bearing and low plinth here are conjectural.
  const g=placed(s.level(407,-76),407,-76,.264,0)
  const front=face(g,0,.746)
  const model=building(front,{id:'trinity/medicine',period:1910,width:1.492,depth:1.492,eaves:3.922,
    wall:stone,source:'Trinity College, The Afterlife of Statues, Trinity 2026, week 7.',
    inferred:'Position within President’s Garden, pedestal and lost details.'})
  model.elevation('front',front).part('original',{kind:'statue',x:0,y:2.49,z:-.746,width:1.85,height:2.75,depth:1.227})
  g.block(0,0,1.492,1.492,false)
  g.box(0,-.151,0,1.492,.693,1.492,bed)
  g.box(0,.583,0,1.19,.799,1.19,stone)
  g.box(0,.972,0,1.357,.185,1.357,trim)
  const seat=bearing({id:'garden-cap',y:1.0645,width:1.357,depth:1.357})
  const foot=bedBlock(g,seat,{id:'garden-socle',width:1.13,depth:1.104,height:.107},bed)
  faculty(g,foot,'medicine',true)
}

export function trinityChapel(s){
  const m=placed(s.level(370,-53),370,-35.9,.406,0)
  nave(m)
  tower(m)
  gardenMedicine(s)
}
