// Francis, 1866–68. Oxford History 120–122, NHLE 1047258.
// Street View 2026-07 at (462,290), (472,287) and (483,284). The bank
// has a projecting entrance, narrow stair light, two pairs and an
// octagonal angle turret. Only Russell's carries three equal gables.
// Sill heights, the upper Alfred Street return and the bank sign inferred.
import {retain} from '../../core/placement.js'
import {boss} from '../../architecture/ornament/sculpture.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {Color} from 'three'
import {cuspedHead,traceryWindow} from '../../architecture/gothic/tracery.js'
import {registerWindow} from '../../architecture/windows/registers.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {portals} from '../../architecture/portal.js'
import {rosette} from '../../architecture/ornament/relief.js'
import {face,pi,sides} from '../../architecture/range.js'
import {ledge} from './highDressings.js'

const dress='#cbb38e',stone='#baa17c',slate='#575358'
const colour=new Color(stone)
function hood(f,x,y,r,rise,z=.09){
  const draw=mouldings(f)
  section(archPath(x,y,r,rise,true,7),[[0,z-.02],[0,z+.045],[.052,z+.098],[.09,z+.098],[.13,z+.045],[.13,z-.05]],
    (...p)=>draw(colour,...p))
}
// Compare the trefoils above the banking hall with the plain heads below.
// The cusp, chamfer, reveal and glass all use the same boundary.
function trefoil({x,width,sill,head,rise}){
  return [[x-width/2,sill],...cuspedHead(x,head-rise,width/2,rise),[x+width/2,sill]]
}
function lights(f,id,x,base,head,width,n=2,upper=false){
  const rise=n===1?.5:.41
  registerWindow(f,{id,x,width,base,groups:[n],bar:.105,
    rows:[{head,rise,pointed:true,contour:id==='hall'||base<1?undefined:trefoil,device:'clear',grid:{columns:[],rows:[.47],gauge:.036}}],
    glass:'#849091',colours:{pale:dress,bed:stone},range:185,
    profiles:{surround:[[-.13,-.08],[-.13,.045],[-.098,.045],[-.07,.007],[-.03,.007],[-.03,0]],
      rebate:[[.013,.052,'pale'],[.035,-.019,'bed']]}})
  if(!upper){
    hood(f,x,head-.487,width/2+.039,.618)
    for(const k of sides)f.box(x+k*(width/2+.086),head-.52,.145,.173,.133,.191,stone)
  }
}

function gable(b,f,id,x,h,w,r,wall,stepped){
  // A cross roof dies into the main pitch. The attic sits in a full
  // depth cheek, behind the coping and clear of the slopes.
  const d=4.52
  f.gable(x,h,-d/2+.016,d,r,w,wall,pi/2)
  for(const k of sides){
    f.box(x+k*w/4,h+r/2,-d/2-.066,Math.hypot(r,w/2),.115,d,slate,0,-k*Math.atan2(r,w/2))
    if(!stepped)f.beam(x+k*w/2,h,.095,x,h+r,.095,.162,dress)
  }
  if(stepped){
    const step=w/11
    for(let j=-5;j<=5;j++){
      const y=h+r*(1-Math.abs(j)/5.5)
      f.box(x+j*step,(h+y)/2,.072,step,y-h,.262,wall)
      f.box(x+j*step,y,.075,step+.039,.105,.336,dress)
    }
  }
  const width=Math.min(1.42,w*.535),top=h+r*.599
  const g=face(f,x,stepped?.392:.212)
  g.box(0,(h+top)/2,-.248,width+.29,top-h+.156,.176,wall)
  const attic=b.elevation(id,g,{base:h-.079,top:top+.078,width:width+.29,skin:true})
  const height=top-h-.04,rise=height*.38
  traceryWindow(attic,{id:'attic',sill:h+.04,width,height,rise,
    design:{tiers:[{head:height*.58,lights:[{rise:.264,cusps:3},{rise:.264,cusps:3}]},
      {roundel:{radius:width*.105,y:height*.763,foils:4}}]},
    jamb:.062,mullion:.085,rail:.06,pitch:0,stone:dress,glass:'#526066'})
  const iron='#423f37',finial=retain(f,id+'-cross')
  finial.cyl(x,h+r+.17,.088,.017,.029,.384,iron,8)
  finial.box(x,h+r+.258,.088,.203,.037,.037,iron)
  finial.ball(x,h+r+.382,.088,.037,.047,.037,iron)
}

function turret(b,f,x,wall){
  const z=-.197
  // Bellamy's distant silhouette and Oxford History, 2018. The splayed
  // arris grows out above the shop course. Alternate windows and blind
  // lancets are set into eight independent thicknesses of masonry.
  f.cyl(x,1.39,z,.622,.654,4.19,wall,8,0,0,pi/8)
  f.obstacle(x,z,1.212,1.212)
  for(const [y,r] of [[3.26,.747],[3.42,.82],[3.59,.907],[3.79,.954],[6.94,.91],[10.19,.94],[11.92,.84]])
    f.cyl(x,y,z,r,r-.057,.148,stone,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const axis=face(f,x,z,i*pi/4)
    for(const [j,base,top,r] of [[0,3.48,10.23,.829],[1,10.17,11.97,.748]]){
      const g=b.elevation('turret-'+i+'-'+j,face(axis,0,r*Math.cos(pi/8)),
        {width:2*r*Math.sin(pi/8),base,top,wall,skin:true})
      if(!j&&i>2)continue
      for(const y of j?[10.52]:[4.252,7.367]){
        registerWindow(g,{id:y<7?'lower':'upper',width:.397,base:y,groups:[1],bar:.055,rail:.062,
          rows:[{head:y+(j?1.205:2.104),rise:.273,pointed:true,blind:!!j,device:'clear',
            grid:{columns:[],rows:[.51],gauge:.022}}],
          colours:{pale:dress,bed:stone,panel:stone},glass:'#657376',
          profiles:{rebate:[[.017,.053,'pale'],[.036,.011,'bed']]}})
      }
      if(!j){
        for(const k of sides)axis.beam(k*.255,9.754,.794,0,10.058,.794,.063,dress)
        rosette(axis,{x:0,y:9.773,z:.769,size:.236,petals:4,range:75})
      }
    }
  }
  const spire=retain(f,'bank-spire')
  spire.cyl(x,13.23,z,.023,.894,2.66,slate,8,0,0,pi/8)
  for(let i=0;i<4;i++){
    const r=.907-i*.213
    spire.cyl(x,11.96+i*.646,z,r-.061,r,.136,'#85796a',8,0,0,pi/8)
  }
  spire.cyl(x,14.64,z,.027,.055,.515,'#534b43',8)
  spire.box(x,14.792,z,.253,.039,.039,'#534b43')
  for(const k of sides)spire.ball(x+k*.122,14.792,z,.038,.038,.038,'#534b43')
}

function porch(f,x,wall){
  // Keep the shaft bases behind the walking line on the south flags.
  const g=retain(face(f,x,.31),'bank-porch')
  const oriel=f.elevation('porch',g,{width:3.314,base:-.83,top:6.94,wall,skin:true})
  g.box(0,3.12,-.314,3.314,7.64,.307,wall)
  g.obstacle(0,.093,3.314,.522)
  g.box(0,.041,.166,2.296,.159,.511,dress)
  const portal=portals({stone,trim:dress})
  portal(oriel,{id:'bank',cut:true,width:2.194,height:3.492,spring:2.126})
  hood(g,0,2.126,1.431,1.645,.067)
  for(const k of sides){
    const u=k*1.306
    g.cyl(u,1.073,.241,.116,.13,2.138,stone,10)
    g.cyl(u,2.094,.241,.205,.124,.257,dress,10)
    // The 2018 photograph shows two projecting round bosses. The
    // carving is too small there to identify a figure or heraldry.
    boss(g,{x:k*1.189,y:3.363,z:.056,size:.401,colour:dress,range:85})
  }
  ledge(g,0,3.772,3.562,stone)
  for(let j=-5;j<=5;j++){
    const u=j*.286
    g.box(u,4.142,.038,.235,.394,.081,'#88765a')
    g.box(u-.132,4.127,.102,.054,.443,.162,dress)
    for(const k of sides)g.beam(u+k*.127,4.247,.145,u,4.392,.145,.046,dress)
  }
  ledge(g,0,4.382,3.532,dress)
  lights(oriel,'first',0,4.655,6.594,2.466,3)
  ledge(g,0,6.917,3.593,stone)
  lights(f,'second',x,7.378,9.516,2.456,3,true)
  for(const k of sides){
    g.cyl(k*1.316,.204,.241,.188,.213,.348,dress,10)
    g.cyl(k*1.316,.421,.241,.136,.19,.115,dress,10)
  }
}

export function francis(b,f,plot,shopFront){
  const {eaves:h,wall,shop,depth}=plot,w=f.w,bank=shop.trade==='bank'
  for(const y of [3.831,6.925,9.931])ledge(f,0,y,w,stone,y>9)
  if(!bank){
    for(let i=0;i<3;i++){
      const x=w*(i-1)/3
      lights(f,'bay-'+(i+1)+'-0',x,4.285,6.509,1.716)
      lights(f,'bay-'+(i+1)+'-1',x,7.398,9.502,1.716,2,true)
      gable(b,f,'attic-'+(i+1),x,h,w/3,2.397,wall,false)
    }
    return shopFront.shop(shop)
  }
  porch(f,-w/2+1.882,wall)
  // A pair of little gables appears behind the pierced field, over
  // the left-hand triplet and the stair, unlike the stepped east face.
  const attic=face(f,0,-1.18)
  for(const k of sides)gable(b,attic,'porch-dormer-'+k,-w/2+2.496+k*1.074,h+.178,1.977,1.927,'#ebdfc8',false)
  const centre=w/2-3.111
  for(const [j,y] of [4.386,7.375].entries()){
    lights(f,'stair-'+j,-1.213,y,y+2.092,.838,1)
    for(const k of sides)lights(f,'pair-'+j+'-'+k,centre+k*.988,y,y+2.092,1.648,2,j===1)
  }
  lights(shopFront,'stair',-1.213,.794,3.357,.852,1,true)
  lights(shopFront,'hall',centre,.735,3.371,3.577,4,true)
  f.sign('LONDON & COUNTY BANK',centre,4.105,.051,3.738,.304,'#413d34','#e2c68b')
  rosette(f,{x:centre,y:6.698,z:.065,size:.344,petals:6,range:110})
  gable(b,f,'attic-2',centre,h,4.996,2.967,wall,true)
  // Retain the pierced parapet together with its coping on compact tiles.
  const draw=mouldings(f,640)
  for(let i=0;i<11;i++){
    const u=-w/2+.237+i*.44
    const crown=archPath(u,h+.179,.166,.211,true,5)
    section([[u-.166,h],...crown,[u+.166,h]],
      [[0,-.069],[0,.111],[.061,.111],[.061,-.069],[0,-.069]],(...p)=>draw(colour,...p))
  }
  f.box(-w/2+2.436,h+.476,.021,4.881,.144,.245,stone)
  turret(b,f,w/2-.39,wall)
  // The joint between the high stair light and the two pairs is a
  // projecting brick pier. Each stone weathering reduces its section.
  const u=-.437
  for(const [base,top,w,d] of [[-.53,3.761,.529,.423],[3.761,6.897,.439,.33],[6.897,9.49,.327,.245]]){
    f.box(u,(base+top)/2,d/2,w,top-base,d,wall)
    ledge(f,u,top-.172,w+.093,dress,false,d-.13)
    f.box(u,top+.054,d/2,w+.068,.117,d+.073,stone,0,0,-.452)
  }
  for(const k of sides)f.beam(u+k*.25,5.164,.364,u,5.56,.364,.094,dress)
  rosette(f,{x:u,y:5.231,z:.353,size:.234,petals:4,range:75})
  const side=b.elevation('return',face(f,w/2,-depth/2,pi/2),{width:depth,skin:true})
  for(const y of [3.831,6.925,9.931])ledge(side,0,y,depth,stone,y>9)
  const pipe=depth/2-.38
  gutter(side,{path:[[-depth/2,10.18,0],[depth/2,10.18,0]]})
  downpipe(side,{path:[[pipe,9.871,.21],[pipe,9.517,.21],[pipe,9.317,.103],[pipe,.215,.103],[pipe,.115,.233]]})
  for(let i=0;i<5;i++){
    const x=(i-2)*2.603+.173
    for(const [j,y] of [.783,4.391,7.373].entries())
      lights(side,'floor-'+(j+1)+'-'+(i+1),x,y,y+(j?2.084:2.51),1.52,2,j!==1)
  }
}
