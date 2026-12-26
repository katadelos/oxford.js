import {retain} from '../core/placement.js'
import {Color} from 'three'
import {revolve} from '../architecture/geometry/surfaces.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {arch,face,pi,run,sides} from '../architecture/range.js'
import {ironwork} from '../architecture/railings.js'
import {ivy} from '../landscape/shoots.js'

// Minn POX0109377 (1890s), Oxford History, Trinity College main gates,
// Walter Scott V169 and JOJ 17 Oct 1885. The 1889 piers have recessed
// niches and three urns apiece. Street View f5ku0aY8_X4nIqOJ-JNG0g,
// March 2026 for mouldings, fixed side panels and the gate of the lodge.
const stone=material('ashlar','#c2a77e'),light='#ddc59d',cap='#ae916b'
const iron='#22292a',rail={ornament:iron}
function pier(p){
  p.block(0,0,1.84,1.75)
  p.box(0,1.84,0,1.79,4.4,1.49,stone)
  for(const k of sides){
    const f=face(p,0,k*.745,k===1?0:pi)
    for(const side of sides){
      f.box(side*.63,1.92,.078,.52,3.26,.19,stone)
      for(const y of [3.39,3.52])f.box(side*.63,y,.132,.56,.073,.24,light)
    }
    f.box(0,.69,.069,.78,.56,.18,stone)
    f.box(0,.99,.102,.81,.11,.22,light)
    arch(f,0,2.94,.411,.354,.099,.115,stone)
    f.box(0,3.43,.09,.76,.35,.2,stone)
    f.box(0,3.35,.185,.238,.49,.124,light)
  }
  for(const [y,w,h,c] of [[.11,1.93,.55,cap],[.42,1.91,.1,light],[3.59,1.91,.143,cap],
    [3.86,1.97,.14,cap],[3.98,2.12,.13,light],[4.1,2.24,.13,cap]])
    p.box(0,y,0,w,h,w-.125,c)
  for(const [x,z] of [[-.56,.51],[.56,.51],[0,-.52]]){
    p.box(x,4.24,z,.47,.15,.47,stone)
    revolve(p,new Color(light),[[4.303,.207],[4.351,.227],[4.39,.219],[4.425,.125],
      [4.49,.142],[4.524,.23],[4.571,.261],[4.653,.241],[4.812,.144],[4.924,.112],
      [4.949,.159],[5.006,.157],[5.036,.099],[5.118,.118],[5.193,.056],[5.296,.01]],
      {x,z,steps:14,creases:[1,3,5,9,10,11,12,14],caps:true,range:420})
  }
}

function grille(host,width){
  const p=retain(host,'gate-iron')
  ironwork(p,{width,height:2.86,spacing:.106,rails:[.12,.53,.77,2.71,2.84],colour:iron})
  // Mirrored rising scrolls between the crest and the outer standards.
  for(const k of sides){
    const x=width/2+k*.22
    let a=width/2,b=3.25
    for(let i=0;i<=11;i++){
      const t=i*.62,r=.167-i*.011
      const u=x+k*r*Math.sin(t),v=2.99+r*Math.cos(t)
      p.beam(a,b,0,u,v,0,.032,rail)
      a=u
      b=v
    }
  }
  p.cyl(width/2,3.19,0,.022,.022,.69,iron,6)
  p.ball(width/2,3.49,0,.061,.109,.061,iron)
}

export function broadGate(){
  const s=run(395.1,41.1,402.92,40.1)
  const model=building(s,{id:'trinity/broad-gate',period:1910,width:s.w,depth:1.75,eaves:4.16,wall:stone,
    source:'POX0109377, Walter Scott V169, Oxford History Trinity College main gates. HE 1046621.',
    inferred:'Urn profiles, scroll pattern, open leaves, extent of ivy and lodge wicket.'})
  const f=model.elevation('front',s,{top:5.35})
  f.part('opening',{kind:'passage',x:0,y:1.45,width:2.36,height:2.9,depth:1.75})
  for(const k of sides){
    pier(face(f,k*3.02,0))
    const x=k*1.34
    f.box(x,1.56,0,.21,3.15,.25,iron)
    f.block(x,0,.21,.25)
    for(const y of [.17,2.83,3.12])f.box(x,y,0,.324,.091,.342,iron)
    f.ball(x,3.31,0,.113,.162,.113,iron)
    grille(face(f,k>0?1.45:-2.15,0),.7)
    grille(face(f,k*1.21,0,pi/2),1.19)
  }
  const west=run(388.56,42.03,395.1,41.1),east=run(402.92,40.1,407.46,39.53)
  for(const wall of [west,east]){
    wall.box(0,.79,0,wall.w+.12,3.13,.49,material('rubble','#b09b7e'))
    wall.box(0,2.36,0,wall.w+.16,.136,.63,light)
    wall.box(0,2.459,0,wall.w+.21,.09,.72,cap)
    wall.block(0,0,wall.w,.49)
  }
  east.box(.71,1.06,.259,1.12,2.12,.074,'#49392b')
  for(let i=-3;i<=3;i++)east.box(.71+i*.15,1.07,.303,.013,2.06,.027,'#30281e')
  east.box(.71,2.17,.18,1.38,.154,.32,stone)
  ivy(west,[[-2.07,1.58,.26,1.06,1.36],[-.29,2.13,.27,1.77,.58],[1.98,1.35,.26,.73,1.09]])
  ivy(east,[[-1.3,1.16,.26,.62,.95],[-.95,2.28,.26,.87,.62],[1.92,2.16,.26,.25,.42]])
}
