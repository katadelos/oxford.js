import {placed} from '../core/placement.js'
import {masonry} from '../districts/west/castle.js'
import {tree} from '../landscape/trees.js'

// NLS 25-inch outlines, EA surface and terrain, oblique views of the surviving
// ranges. Garden chronology: Historic England 1001293, including the original
// extent of Warden's Close. The southern courts omit the 20th-century wings.
const ash='#c6ae88',light='#e2cda7',dark='#a08b6e',pane='#353d3f',oak='#513b2b',stone='#796f62'
const D=[-1,1],pi=Math.PI
function roof(f,w,d,h,r){
  f.gable(0,h,0,w,r,d,ash)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.18,.172,Math.hypot(r,d/2)+.21,stone,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.22,.2,.36,light)
    for(const j of D)f.beam(k*w/2,h,j*d/2,k*w/2,h+r,0,.23,dark)
  }
  f.box(0,h+r,0,w+.28,.21,.28,dark)
}
function shell(f,w,d,h,r,gate=null){
  const g=gate===null?[[-w/2,w/2]]:[[-w/2,gate-1.43],[gate+1.43,w/2]]
  for(const [a,b] of g){
    const x=(a+b)/2
    masonry(f,x,h/2-.6,0,b-a,h+1.2,d,ash,0,'ashlar')
    f.box(x,.14,0,b-a,1.25,d+.25,dark)
    f.block(x,0,b-a,d)
  }
  if(gate!==null){
    f.box(gate,(h+3.85)/2,0,2.86,h-3.85,d,ash)
    for(const k of D)entrance(placed(f,gate,k*d/2,k===1?0:pi,0),true)
  }
  if(r)roof(f,w,d,h,r)
}
function entrance(f,through=false){
  if(!through){
    f.box(0,1.16,.091,2.85,2.48,.26,oak)
    f.cyl(0,2.39,.096,1.42,1.42,.26,oak,22,0,pi/2)
    for(const k of D)for(const y of [.85,2.13])f.box(k*.87,y,.256,.91,.085,.072,'#312b24')
    f.box(0,1.92,.247,.058,3.79,.047,dark)
  }
  for(const k of D){
    f.box(k*1.55,1.04,.115,.32,2.84,.44,light)
    f.box(k*1.56,2.36,.169,.52,.21,.52,light)
  }
  for(let i=0;i<13;i++){
    const a=(i+.5)*pi/13
    f.box(Math.cos(a)*1.56,2.39+Math.sin(a)*1.56,.137,.34,.363,.47,light,0,a)
  }
  f.box(0,3.98,.22,.35,.56,.42,light)
}
function window(f,x,y,w,h,n,tall=false){
  const top=y+h/2
  f.box(x,y,.055,w+.27,h+.2,.19,light)
  f.box(x,y,.155,w,h,.08,pane)
  f.box(x,y-h/2-.08,.12,w+.47,.15,.42,dark)
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,.216,.094,h,.109,light)
  if(h>1.22)f.box(x,y+h*.11,.206,w,.087,.115,light)
  if(!tall){
    f.box(x,top+.12,.123,w+.47,.14,.38,light)
    return
  }
  const peak=w*.39
  f.gable(x,top,.151,.086,peak,w,pane,pi/2)
  for(const k of D){
    f.beam(x+k*w/2,top,.177,x,top+peak,.177,.25,light)
    f.beam(x+k*w*.25,top,.215,x,top+peak*.89,.215,.109,light)
  }
  f.box(x,top,.21,w,.106,.11,light)
  for(let j=0;j<n;j++)for(const k of D){
    const a=x+w*((j+.5)/n-.5)
    f.beam(a+k*w/(2*n),top-.58,.232,a,top,.232,.093,light)
  }
}
function rooms(f,w,d,h,r,n,gate=null,gables=false){
  shell(f,w,d,h,r,gate)
  for(const k of D){
    const a=placed(f,0,k*d/2,k===1?0:pi,0)
    for(const y of [3.41,6.76,h-.23])a.box(0,y,.075,w,.148,.28,light)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*w/n
      if(gate!==null&&Math.abs(x-k*gate)<2.48)continue
      for(let t=0;t<3;t++){
        if(!t&&k===1&&j%5===2){
          a.box(x,1.19,.102,1.42,2.58,.28,oak)
          a.box(x,2.54,.145,1.84,.186,.4,light)
        }else window(a,x,1.94+t*3.28,j%3===0?1.91:1.39,1.61,j%3===0?3:2)
      }
      if(j%2===0){
        if(k===1){
          f.box(x,h+r-.55,0,1.42,3.34,.84,dark)
          f.box(x,h+r+1.16,0,1.67,.25,1.06,light)
          for(const p of [-.43,0,.43])f.box(x+p,h+r+1.58,0,.31,.67,.41,ash)
        }
        const wide=gables&&k===-1
        const v=wide?4.33:1.52
        a.gable(x,h+.23,-1.44,3.04,wide?3.12:1.15,v,wide?ash:stone,pi/2)
        a.box(x,h+.16,-1.4,v,.53,3.07,ash)
        window(a,x,h+.59,wide?1.73:1.06,wide?1.33:.87,2)
      }
    }
  }
}
function tower(f){
  shell(f,7.43,8.76,15.33,0,0)
  for(const y of [4.48,7.46,10.12,14.55,15.31])f.box(0,y,0,7.94,.247,9.17,light)
  f.box(0,15.42,0,7.26,.17,8.48,'#777775')
  for(const k of D){
    const b=placed(f,0,k*4.38,k===1?0:pi,0)
    for(const y of [5.98,8.81,12.63])window(b,0,y,2.94,1.97,4)
    for(const j of D){
      b.box(j*3.27,7.46,.066,.64,15.64,.58,light)
      b.box(j*3.25,15.66,.069,.84,.93,.81,ash)
      b.ball(j*3.25,16.31,.08,.29,.39,.29,light)
    }
    for(let i=0;i<5;i++){
      f.box((i-2)*1.47,15.71,k*4.23,.77,.56,.42,ash)
      f.box(k*3.55,15.71,(i-2)*1.72,.42,.56,.87,ash)
    }
  }
}
// Taunt collection, HE CC49/00297 and CC49/00300. The two founders
// beneath James I in the niches above the entrance on the hall range.
function frontispiece(a){
  a.box(0,6.48,.61,4.65,12.9,1.35,ash)
  const f=placed(a,0,1.31,0,0)
  entrance(f)
  for(let j=0;j<4;j++)f.box(0,j*.175,.4+(.4*(3-j)),5.93-j*.22,.24,1.41,light)
  for(const [y,w] of [[.74,5.11],[4.45,5.25],[8.48,5.1],[12.53,4.25]])f.box(0,y,-.49,w,.27,2.19,light)
  for(const k of D)for(const y of [2.6,6.43,10.53]){
    const x=k*(y>9?1.62:2.09)
    f.cyl(x,y,.24,.152,.211,3.54,light,9)
    for(const j of D)f.box(x,y+j*1.7,.24,.51,.27,.62,light)
  }
  for(const [x,y] of [[-1.01,6.38],[1.01,6.38],[0,10.44]]){
    f.box(x,y,.064,1.25,2.42,.16,dark)
    f.cyl(x,y+1.21,.08,.625,.625,.147,dark,14,0,pi/2)
    f.box(x,y-1.1,.19,1.02,.27,.74,light)
    f.cyl(x,y-.18,.31,.29,.44,1.57,light,8)
    f.ball(x,y+.84,.33,.223,.295,.248,light)
    for(const k of D)f.beam(x+k*.31,y+.42,.33,x+k*.37,y-.25,.53,.19,light)
    if(!x)f.cyl(x,y+1.12,.33,.254,.214,.24,'#be9a54',8)
  }
  f.gable(0,12.63,-.53,2.03,1.26,4.11,ash,pi/2)
  for(const k of D)f.beam(k*2.18,12.68,.52,0,14.01,.52,.29,light)
}
function hall(m){
  const f=placed(m,25.77,1.2,-pi/2,0)
  shell(f,56.21,11.37,10.15,5.23)
  const a=placed(f,0,5.69,0,0)
  frontispiece(a)
  for(const k of D){
    for(const x of [5.49,9.92,14.26,18.28])window(a,k*x,6.84,2.49,3.98,4,true)
    entrance(placed(a,k*16.47,0,0,0))
    f.cyl(k*17.86,15.4,0,.86,.86,2.15,dark,8)
    f.cyl(k*17.86,16.81,0,.23,1.24,1.31,'#707779',8)
    f.cyl(k*17.86,17.94,0,.049,.062,1.18,oak,7)
    f.ball(k*17.86,18.54,0,.146,.146,.146,'#bb9d53')
    const end=placed(f,k*28.12,0,k*pi/2,0)
    window(end,0,6.52,4.83,5.2,6,true)
  }
  for(const y of [3.68,9.67])a.box(0,y,0,39.6,.213,.49,light)
  const chapel=placed(m,41.27,-16.13,0,0)
  shell(chapel,19.62,9.32,10.57,4.09)
  for(const k of D){
    const face=placed(chapel,0,k*4.66,k===1?0:pi,0)
    for(let j=-2;j<=2;j++){
      window(face,j*3.79,5.87,2.41,5.2,4,true)
      for(const y of [2.86,5.26,8.54]){
        face.box(j*3.79-1.81,y-1.69,.49,.68,3.5,1.43-y*.067,ash)
        face.box(j*3.79-1.81,y,.51,.82,.21,1.68-y*.067,light,0,0,.24)
      }
    }
  }
  window(placed(chapel,9.81,0,pi/2,0),0,6.35,6.13,6.94,7,true)
  const south=placed(m,40.55,18.61,0,0)
  shell(south,18.24,9.21,10.13,4.08)
  for(const x of [-6,-3,0,3,6])window(placed(south,0,4.62,0,0),x,7.18,1.79,2.31,3)
  window(placed(south,9.12,0,pi/2,0),0,6.53,4.66,5.37,5,true)
  const cloister=placed(m,33.4,1.24,pi/2,0)
  roof(cloister,25.63,4.15,3.61,1.06)
  for(let i=-4;i<=4;i++){
    const x=i*3.1
    cloister.box(x,1.62,1.72,.44,4.01,.47,ash)
    cloister.block(x,1.72,.44,.47)
    for(const k of D)cloister.beam(x,2.51,1.72,x+k*1.42,3.56,1.72,.21,light)
  }
  for(const x of [-6.6,-3.3,0,3.3,6.6])window(placed(f,0,-5.69,pi,0),x,6.85,2.39,3.49,4,true)
}
function gardens(s){
  function segments(pts,fn){
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[x,z]=pts[i]
      fn((x+a)/2,(z+b)/2,Math.hypot(x-a,z-b),Math.atan2(b-z,x-a))
    }
  }
  function walk(...pts){
    segments(pts,(x,z,w,a)=>s.box(x,.052,z,w+.46,.131,2.13,'#bda988',a))
  }
  function wall(...pts){
    segments(pts,(x,z,w,a)=>{
      const f=placed(s.level(x,z),x,z,a,0)
      masonry(f,0,1.11,0,w+.26,4.38,.54,'#ae9b7a')
      f.box(0,3.33,0,w+.31,.223,.73,light)
      f.block(0,0,w,.54)
    })
  }
  // Cut the turf along the irregular property lines rather than projecting
  // rectangular lawns through the walls into Parks Road and Love Lane.
  function turf(...points){
    const segs=points.map(([x,z],i)=>[x,z,...points[(i+1)%points.length]])
    const start=Math.min(...points.map(p=>p[1])),end=Math.max(...points.map(p=>p[1]))
    for(let z=start+.5;z<end;z++){
      const hits=segs.filter(([,a,,b])=>(a>z)!==(b>z)).map(([x,a,X,b])=>x+(X-x)*(z-a)/(b-a)).sort((a,b)=>a-b)
      for(let i=0;i<hits.length;i+=2){
        const x=hits[i],X=hits[i+1]
        s.box((x+X)/2,.012,z,X-x,.118,1.005,Math.floor(z/6)%2?'#76874c':'#718249')
      }
    }
  }
  turf([513,-132],[477,-206],[479,-228],[468,-249],[504,-262],[485,-322],[548,-346],[600,-214],[611,-151],[634,-108],[596,-98],[577,-141],[526,-123])
  turf([545,-72],[590,-90],[600,-92],[604,-49],[590,-53],[555,-47])
  wall([511,-138],[478,-209],[463,-245],[504,-262],[485,-322],[548,-346],[578,-280],[599,-213],[611,-156],[635,-107],[607,-99])
  wall([478,-205],[523,-210],[543,-147])
  wall([524,-210],[590,-215])
  wall([597,-215],[599,-213])
  wall([522,-213],[509,-240],[504,-262])
  wall([527,-210],[524,-218])
  wall([531,-221],[547,-212])
  wall([599,-93],[604,-55],[595,-54])
  walk([515,-137],[493,-184],[493,-193],[498,-199],[519,-206],[535,-156],[532,-141],[518,-136])
  walk([525,-215],[513,-245],[509,-262],[490,-319],[544,-341])
  walk([593,-215],[580,-210],[532,-206],[549,-145],[571,-150],[604,-162],[627,-111],[604,-106])
  walk([571,-137],[571,-150])
  walk([586,-90],[562,-77],[548,-68],[554,-61],[573,-66],[589,-81])
  walk([589,-81],[597,-84],[597,-96])
  for(const [x,z,h] of [[499,-174,10],[508,-164,9],[515,-195,12],[518,-182,6],[531,-202,9],[538,-192,8],[546,-182,10],[560,-170,7],[569,-161,13],[592,-179,14],[601,-186,10],[587,-202,9],[556,-204,9],[618,-121,12],[611,-116,13],[580,-232,10],[552,-232,11],[535,-242,9],[553,-261,14],[570,-266,8],[544,-277,9],[519,-281,11],[504,-303,15],[545,-314,12],[537,-335,10],[525,-324,9],[481,-248,10],[483,-237,7],[494,-252,11],[562,-59,7],[590,-72,6]])tree(s,x,z,h)
  // Earthwork along Love Lane. The stone cow house sits into its west side.
  // DTM already carries the raised bank. Keep the path on that surface.
  walk([593,-215],[594,-223],[583,-253],[574,-279],[560,-307],[544,-341])
  const byre=placed(s.level(574,-258),574,-258,.374,0)
  shell(byre,4,4,2.61,0)
  byre.cyl(0,3.58,0,.04,3.33,2.03,stone,4,0,0,pi/4)
  byre.box(-2.07,1.09,0,.15,2.21,1.48,oak)
  const cottages=placed(s.level(484,-217),484,-217,-1.29,0)
  shell(cottages,17.34,5.42,5.41,2.59)
  for(const k of D){
    const face=placed(cottages,0,k*2.71,k===1?0:pi,0)
    for(const x of [-7,-4.18,-1.37,1.37,4.18,7]){
      window(face,x,4.1,1.21,1.32,2)
      if(Math.abs(x)===1.37)face.box(x,1.04,.081,1.31,2.27,.21,oak)
      else window(face,x,1.68,1.27,1.38,2)
    }
  }
}
export function wadham(s){
  const m=placed(s.level(563.6,-110),563.6,-110,.35,0)
  const g=placed(s,563.6,-110,.35,0)
  g.footprint(4,0,85,61)
  g.box(0,.019,1.14,42,.114,40.45,'#bca98a')
  g.box(0,.036,1.14,32.22,.14,31.68,light)
  for(let i=0;i<12;i++)g.box((i-5.5)*2.64,.055,1.14,2.644,.165,31.22,i%2?'#798b48':'#748645')
  for(const k of D){
    g.box(-35.7,.03,1.14+k*13.14,13.35,.116,22.33,'#758549')
    g.box(-35.7,.066,1.14+k*2.02,13.33,.129,.21,light)
  }
  g.box(-35.84,.046,1.14,14.42,.129,3.84,'#c8b99c')
  for(const k of D){
    g.box(-42.4,.092,1.14+k*13.19,.27,.17,22.4,dark)
    g.box(-35.67,.092,1.14+k*24.28,13.42,.17,.27,dark)
  }
  // Gatehouse and flanking staircases
  const west=placed(m,-24.95,1.14,-pi/2,0)
  tower(west)
  for(const k of D){
    rooms(placed(west,k*11.57,0,0,0),15.71,7.71,10.44,3.71,5)
    const end=placed(west,k*23.12,0,0,0)
    shell(end,7.4,7.73,10.38,3.77)
    const bay=placed(end,0,3.86,0,0)
    bay.gable(0,10.35,0,.34,3.71,7.51,ash,pi/2)
    for(const t of D)bay.beam(t*3.82,10.33,.23,0,14.17,.23,.27,light)
    for(const y of [1.93,5.19,8.54]){
      bay.cyl(0,y-.36,.15,1.83,1.83,3.45,ash,8,0,0,pi/8)
      bay.cyl(0,y+1.04,.15,1.94,1.94,.25,light,8,0,0,pi/8)
      for(const j of [-1,0,1])window(placed(placed(bay,0,.15,j*pi/4,0),0,1.71,0,0),0,y-.32,1.16,1.71,2)
    }
    window(bay,0,11.63,1.26,1.22,2)
  }
  rooms(placed(m,-.51,-22.71,0,0),41.11,8.26,10.61,3.82,12,17.32)
  rooms(placed(m,-.51,24.07,pi,0),41.11,7.37,10.48,3.76,12,-17.32,true)
  hall(m)
  const lodge=placed(s.level(522,-127),522,-127,.35,0)
  shell(lodge,12.8,6.18,5.76,2.49)
  for(const x of [-4.4,-1.44,1.44,4.4])for(const y of [1.92,4.33])window(placed(lodge,0,3.1,0,0),x,y,1.45,1.36,2)
  const north=placed(s.level(513,-142),513,-142,-1.19,0)
  shell(north,10.13,5.88,5.04,2.43)
  for(const x of [-3.09,0,3.09])for(const y of [1.53,3.84])window(placed(north,0,2.95,0,0),x,y,1.25,1.31,2)
  const back=placed(s.level(546,-66),545.91,-65.87,-1.15,0)
  rooms(back,14.72,7.54,10.34,3.65,5)
  gardens(s)
}
