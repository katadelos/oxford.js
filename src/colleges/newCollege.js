import * as T from 'three'
import {wykeham as at} from '../survey/eastSurvey.js'
import {world,angle} from '../survey/southRoads.js'
import {site} from '../core/site.js'
import {tree} from '../landscape/trees.js'
import {crest,lancet,range,tip} from './collegeGothic.js'
import {face,run,wall,pitch,shell,passage,opening,door,sash,surface,stack,
  ash,trim,shadow,stone,lead,slate,cream,oak,pi,sides} from '../districts/central/highSouthStone.js'

// The west gate, the arch under the east range and the garden share a
// sightline. The chapel and the medieval wall have different alignments.
const span=range.bind(null,at),axis=-23.44
const pale='#d4c19e',dark='#a38d6e',grass='#748043',gravel='#b7a385'
function coping(f,w,y){
  f.box(0,y-.14,.074,w,.14,.44,shadow)
  f.box(0,y,.105,w+.122,.19,.54,trim)
  f.box(0,y+.43,0,w,.68,.32,ash)
  f.box(0,y+.79,.04,w+.08,.127,.439,pale)
}
function rooms(f,n,d,h=11.23,r=1.74,c=stone){
  const rear=shell(f,d,h,r,c,lead),step=f.w/n
  for(const side of [f,rear]){
    coping(side,f.w,h)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*step
      if(i%5===2)door(side,u,1.35,2.56)
      else opening(side,u,2.08,1.48,1.74,2)
      opening(side,u,5.92,1.51,1.93,2)
      opening(side,u,h-1.73,1.43,1.66,2,0)
      if(side===f&&i%3===1)stack(f,u+step*.33,h+r-.1,-d*.47,i%2+2,stone)
    }
    side.box(0,7.87,.07,f.w,.17,.26,pale)
  }
}
function gate(x,z,w,d,h,turn,west=false){
  const f=span(x,z,w,turn)
  passage(f,d,h,1.71,2.48,1.17)
  f.box(0,h-.03,-d*.5,w,.19,d,lead)
  for(const s of [f,face(f,0,-d,pi)]){
    coping(s,w,h)
    for(const k of sides){
      s.box(k*(w/2-.31),h*.5,.09,.57,h,.32,pale)
      opening(s,k*w*.224,5.68,1.45,2.27,2)
    }
    if(west&&s===f){
      // Three canopied figures above the original gate. The central
      // niche rises into the string course above its two neighbours.
      for(const k of [-1,0,1]){
        const u=k*2.12,y=k?9.11:9.94
        s.box(u,y,.186,1.11,2.72,.34,dark)
        s.box(u,y-1.35,.31,1.26,.21,.74,pale)
        s.cyl(u,y-.29,.46,.205,.409,1.41,cream,8)
        s.ball(u,y+.63,.49,.23,.272,.219,pale)
        for(const j of sides){
          s.beam(u+j*.19,y+.32,.52,u+j*.31,y-.07,.57,.147,cream)
          s.beam(u+j*.31,y-.07,.57,u+j*.09,y+.04,.72,.137,pale)
          s.ball(u+j*.09,y+.04,.72,.093,.112,.098,cream)
          s.box(u+j*.49,y,.35,.132,2.49,.26,pale)
        }
        s.cyl(u,y+1.61,.41,.17,.83,1.04,trim,6)
        tip(s,u,y+2.1,.34,1.07,.175)
      }
      for(const k of sides){
        s.box(k*1.67,1.32,.09,.19,2.68,.44,oak)
        s.box(k*3.11,4.04,.2,2.21,.21,.45,shadow)
      }
    }else opening(s,0,h-1.91,2.72,2.06,4)
  }
}
function greatQuad(g){
  // Stone lodgings south of the lane and the short, oblique return
  // behind the warden's range.
  rooms(span(-37.81,-20,31.43,pi),8,6.81,9.66,3.24)
  // All Souls garden and the angled outside of the turn into Queen’s Lane.
  wall(648.01,78.79,686.13,80.11,3.27)
  wall(686.13,80.11,693.14,110.54,3.27)
  wall(693.14,110.54,714.52,115.7,3.27)
  wall(...at(-22.12,-20),...at(-19.91,-20),4.03)
  wall(...at(-12.4,-20),...at(-2.63,6.15),4.03)
  wall(...at(-2.63,6.15),...at(43.61,6.48),3.71)
  wall(...at(43.61,6.48),...at(81.04,3.68),3.2)
  rooms(span(8,-10.46,18.87,pi/2),5,13.27,12.56,1.14)
  rooms(span(8,-30.28,6.45,pi/2),2,12.58,13.02,1.11)
  gate(-4.53,axis,7.34,12.62,14.61,-pi/2,true)
  const south=span(38.16,-4.31,62.51,pi)
  rooms(south,16,7.62)
  rooms(span(61.34,-13.09,13.64,-pi/2),3,8.25)
  rooms(span(61.34,-34.94,16.27,-pi/2),4,8.25)
  gate(61.34,axis,6.95,8.25,12.87,-pi/2)
  // Chapel transept, five great choir windows and hall windows.
  const transept=span(7.06,-36.27,14.53)
  shell(span(-.2,-50.07,27.63,-pi/2),14.53,17.85,2.98,pale,lead)
  const choir=span(30.17,-41.7,31.53)
  const north=shell(choir,11.98,17.85,2.98,pale,lead)
  for(const side of [choir,north]){
    coping(side,31.57,17.81)
    for(let i=-2;i<=2;i++)lancet(side,i*6.26,3.04,4.29,13.71,5,3.01)
    for(let i=-3;i<=2;i++){
      const u=(i+.5)*6.26
      side.box(u,8.76,.42,.93,19.11,1.31,stone)
      for(const v of [2.45,10.92,17.74])side.box(u,v,.47,1.16,.28,1.58,trim)
      tip(side,u,18.22,.68,4.26,.724)
    }
  }
  for(const side of [transept,face(transept,0,-27.63,pi)]){
    lancet(side,0,3.15,7.61,13.08,7,3.46)
    coping(side,14.55,17.8)
    for(const k of sides){
      side.box(k*5.82,8.86,.32,1.12,19.81,1.6,ash)
      tip(side,k*5.82,18.71,.44,4.99,.78)
    }
  }
  const hall=span(59.73,-41.51,27.81)
  shell(hall,13.59,16.02,3.03,pale,lead)
  for(let i=-2;i<=2;i++){
    lancet(hall,i*5.51,6.06,2.81,8.74,3,1.61)
    opening(hall,i*5.51,2.45,1.47,1.96,2)
    hall.box(i*5.51-2.75,7.83,.35,.78,17.21,.95,ash)
  }
  const turret=span(64.98,-36.33,7.84)
  turret.box(0,9.61,-3.47,7.84,21.52,6.94,pale)
  turret.block(0,-3.47,7.84,6.94)
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=face(turret,3.92*Math.sin(a),-3.47+3.47*Math.cos(a),a)
    crest(f,i%2?6.94:7.84,20.24,5)
    lancet(f,0,15.39,1.33,2.73,2,.51,true)
    tip(f,3.44,21.36,0,3.61,.56)
  }
  // A flat surveyed court lets the arch thresholds meet the paths.
  surface(g,...at(34.57,axis),55.21,39.16,at.bearing,.06,gravel)
  const lawn=new T.Mesh(new T.CircleGeometry(1,72),new T.MeshLambertMaterial({color:grass}))
  lawn.geometry.rotateX(-pi/2)
  lawn.scale.set(19.95,1,13.99)
  const [x,z]=world(...at(34.52,axis))
  lawn.position.set(x,.085,z)
  lawn.rotation.y=-angle-at.bearing
  lawn.receiveShadow=true
  g.add(lawn)
}
function cloister(g){
  // A blind outside wall and open galleries with a low stone sill.
  function gallery(f,n,end=false){
    const w=f.w,d=4.95
    f.box(0,1.66,-d+.21,w,5.37,.42,stone)
    f.block(0,-d+.21,w,.42)
    f.box(0,.04,0,w,1.34,.55,pale)
    f.obstacle(0,0,w,.55)
    f.box(0,4.08,-d/2,w,.49,d,ash)
    pitch(f,0,4.33,-d/2,w,d,1.66,slate)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5),b=w/n
      for(const k of sides){
        f.box(x+k*b/2,2.21,.02,.32,3.69,.45,pale)
        f.beam(x+k*(b/2-.09),2.76,.11,x,3.91,.11,.218,trim)
        f.beam(x+k*(b/2-.09),2.56,.07,x+k*b/4,3.11,.07,.117,trim)
        f.beam(x,2.57,.07,x+k*b/4,3.11,.07,.117,trim)
      }
      f.box(x,1.9,0,.11,2.74,.24,trim)
    }
    if(end)f.box(0,4.19,-d,w,.29,.71,trim)
  }
  gallery(span(-29.76,-59.81,53.41),15)
  gallery(span(-29.76,-31.57,53.41,pi),15,true)
  gallery(span(-51.78,-45.66,28.41,pi/2),8,true)
  gallery(span(-10.13,-48.45,22.76,-pi/2),7)
  gallery(span(-10.13,-32.43,1.87,-pi/2),1)
  const entry=span(-10.13,-35.14,3.86,-pi/2)
  passage(entry,10.22,5.76,1.26,2.07,.97)
  surface(g,...at(-30.73,-45.71),40.62,27.63,at.bearing,.065,grass)
  tree(g,...world(...at(-42.62,-54.39)),14.24)
  // Detached bell tower north of the gallery. The pointed corner
  // pinnacles rise above the low-pitched roof seen in the surface survey.
  const b=span(-19.67,-64.71,9.47)
  b.box(0,13.62,-4.94,9.47,30.01,9.88,stone)
  b.block(0,-4.94,9.47,9.88)
  for(let i=0;i<4;i++){
    const a=i*pi/2,f=face(b,4.74*Math.sin(a),-4.94+4.94*Math.cos(a),a)
    const w=i%2?9.88:9.47
    crest(f,w,28.46,6)
    for(const h of [7.34,15.61,21.59,27.83])f.box(0,h,.12,w,.19,.49,pale)
    for(const k of sides)lancet(f,k*1.39,22.73,1.59,4.04,2,.87,true)
    for(const h of [9.32,18.16])opening(f,0,h,.72,1.33,1,0)
    f.box(w/2-.34,13.92,.19,.77,30.24,.78,ash)
    tip(f,w/2-.34,29.66,.18,3.86,.59)
  }
}
function gardenQuad(g){
  // The ends turn outwards. Leave the opening to the garden between
  // them as shown on the town plan.
  rooms(span(89.51,-33.04,40.12),11,6.94,10.86,1.47,pale)
  rooms(span(89.34,-14.38,39.92,pi),11,6.33,10.74,1.44,pale)
  for(const k of sides){
    const z=k<0?-27.54:-19.86
    const wing=span(74.94,z,11.11,k===1?pi:0)
    rooms(wing,3,10.83,11.86,1.63,ash)
    for(const u of [-4.99,4.99])tip(wing,u,12.59,.15,3.54,.47)
    const end=span(116.45,k<0?-40.08:-6.47,14.45,k===1?pi:0)
    rooms(end,4,8.73,11.19,1.45,pale)
    const outer=face(end,k<0?7.23:-7.23,-4.36,-k*pi/2)
    crest(outer,8.71,11.07,7)
    for(const i of [-1,0,1])for(const y of [2.21,5.67,9.23])sash(outer,i*2.4,y,1.49,1.97)
  }
  surface(g,...at(89,-23.84),40,19.77,at.bearing,.046,gravel)
  // The service wing north of the quad meets a bastion of the city wall.
  rooms(span(86.67,-44.72,26.32),7,11.46,9.55,3.15)
  const back=span(55.66,-54.51,10.56,pi)
  shell(back,6.39,9.2,3.61,stone)
  for(let i=-1;i<=1;i++)opening(back,i*3.16,6.51,1.76,2.02)
  // Along Queen's Lane, the plot turns independently of the quad.
  const library=run(783.21,118.51,808.96,117.98)
  rooms(library,7,8.05,9.1,3.57)
  wall(808.96,117.98,827.97,117.69,2.21)
}
function rampart(a,b,A,B){
  const f=run(a,b,A,B)
  f.box(0,1.24,0,f.w+.12,5.51,1.61,dark)
  f.block(0,0,f.w,1.62)
  const n=Math.max(1,Math.round(f.w/3.01))
  for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    f.box(u,4.53,.35,2.12,1.25,.82,stone)
    f.box(u,5.14,.35,2.18,.135,.93,ash)
    f.box(u,4.06,.32,f.w/n,.19,.89,stone)
  }
}
function gardens(g){
  // The wall is broken by the entrances from Holywell. The straight
  // continuation to Longwall turns south behind the houses.
  rampart(...at(-15.3,-65.17),...at(94.22,-65.92))
  rampart(...at(99.75,-65.92),...at(148.49,-66.2))
  for(const line of [[861.31,54.18,898.12,59.63],[898.12,59.63,925.86,63.58],
    [925.86,63.58,933.31,61.52],[933.31,61.52,931.37,119.47],[931.37,119.47,929.53,151.37],[929.53,151.37,927.48,182.51]])rampart(...line)
  for(const [a,b] of [[...at(47.48,-65.51)],[...at(106.29,-66.17)],[877.31,55.83],[933.31,61.52],[930.98,129.36],[927.48,182.51]]){
    const r=site(0,0,a,b)
    r.cyl(0,1.42,0,3,3.4,5.57,dark,16)
    r.cyl(0,4.18,0,3.24,3.24,.28,ash,16)
    r.obstacle(0,0,5.57,5.57)
    for(let j=0;j<8;j++){
      const t=j*pi/4
      r.box(2.63*Math.sin(t),4.91,2.63*Math.cos(t),1.45,1.35,.88,stone,t)
    }
  }
  // The 19th-century wooded mound rises from open lawn. Its slopes
  // come from the terrain tile so the trees and walking height agree.
  for(const [a,b,h] of [[839,58,9],[853,59,11],[871,63,12],[887,65,9],[906,67,11],[919,70,9],
    [887,91,8],[891,99,10],[896,87,7],[902,87,10],[910,94,7],[904,104,9],[896,107,6],
    [835,108,8],[844,113,7],[913,177,10],[900,177,7],[891,170,9]])
    tree(g,...world(a,b),h)
}
function holywellBuildings(){
  // The gables of Scott's range face the court as well as Holywell.
  // Robinson Tower has a through arch and an octagonal staircase.
  const tower=span(97,-101.43,9.26)
  passage(tower,13.23,20.52,1.95,2.68,1.64)
  for(const f of [tower,face(tower,0,-13.23,pi)]){
    crest(f,tower.w,20.37,6)
    for(const k of sides){
      f.cyl(k*4.16,10.28,.02,1.23,1.29,22.26,stone,8)
      for(const y of [5.04,12.57,18.23,21.32])f.cyl(k*4.16,y,.02,1.38,1.41,.23,trim,8)
      for(let j=0;j<8;j++)if(j%2===0)f.box(k*4.16+Math.sin(j*pi/4),21.84,Math.cos(j*pi/4),.73,.78,.67,pale,j*pi/4)
    }
    for(const h of [7.07,11.66,16.45])opening(f,0,h,4.03,2.86,4)
    f.box(0,19.27,.18,7.81,.29,.56,pale)
  }
  function rangeOfGables(x,X,n,h){
    const f=span((x+X)/2,-101.87,X-x),w=f.w/n
    const rear=shell(f,12.46,h,4.07,pale)
    for(const side of [f,rear]){
      for(let i=0;i<n;i++){
        const u=w*(i+.5-n/2)
        side.gable(u,h-.03,-1.91,3.96,3.87,w-.1,ash,pi/2)
        for(const k of sides){
          side.beam(u+k*w/2,h,.19,u,h+3.98,.19,.18,trim)
          side.box(u+k*w/4,h+1.92,-1.95,Math.hypot(w/2,3.93)+.22,.16,4.18,slate,0,-k*Math.atan2(7.86,w))
        }
        opening(side,u,h+1.23,1.86,1.69,3,0)
        for(let y=h-2.15;y>1;y-=3.92){
          if(y<4&&i%5===2)door(side,u)
          else opening(side,u,y,w*.495,2.23,3)
        }
        side.box(u-w/2,h*.5,.119,.34,h,.39,stone)
        if(i%2===0&&side===f)stack(f,u+w*.44,h+4.08,-6.33,4,ash)
      }
      for(let y=h-4.01;y>1;y-=3.92)side.box(0,y,.082,f.w,.17,.41,trim)
    }
  }
  rangeOfGables(11.42,42.09,6,15.68)
  rangeOfGables(50.94,92.44,8,15.68)
  rangeOfGables(101.5,145.14,9,11.62)
  const oriel=span(46.52,-96.54,9.19)
  shell(oriel,17.82,17.89,2.53,pale,lead)
  crest(oriel,9.21,17.81,6)
  for(const f of [oriel,face(oriel,0,-17.82,pi)]){
    for(const h of [2.56,6.58,10.61,14.79])opening(f,0,h,4.79,2.77,6)
    for(const k of sides)f.box(k*4.23,8.47,.26,.69,18.67,.87,stone)
  }
}
export function newCollege(g){
  greatQuad(g)
  cloister(g)
  gardenQuad(g)
  gardens(g)
  holywellBuildings()
}
