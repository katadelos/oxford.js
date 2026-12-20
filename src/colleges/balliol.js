import {stoneWindow} from '../core/sash.js'
import {bed,path as footpath} from '../landscape/cover.js'
import {portals} from '../architecture/portal.js'
import {face,passage as passageVault,sash} from '../architecture/range.js'
import {material,masonry} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {tree} from '../landscape/trees.js'
import {facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'

// 25-inch plan on the axis of Broad Street. Ridge and tower heights
// from EA surface minus terrain. Waterhouse frontage after the 1905
// postcard at oxfordhistory.org.uk/broad/buildings/north/balliol_college.html.
export function balliol(s){
  const P=Math.PI,R=P/2,D=[-1,1]
  const ground=face(s,364,46,.216)
  function frame(x,z){
    return face(s.level(...ground.point(x,z)),364,46,.216)
  }
  let p=frame(0,0)
  const ash='#c6af88',warm='#b89c74',light='#e4d2aa',dark='#967858',iron='#444643',slate='#54585a',glass='#344041'
  const limestone=material('ashlar',ash),dressed=material('ashlar',light)
  const quarries=material('glass',glass)
  function roof(b,w,d,e,h,c=ash,inset=0,shift=0){
    b.gable(shift,e,0,w-inset,h,d,c)
    for(const k of D){
      b.box(0,e+h/2,k*d/4,w+.16,.16,Math.hypot(h,d/2)+.17,slate,0,0,k*Math.atan2(2*h,d))
      b.box(0,e,k*d/2,w+.1,.21,.34,iron)
    }
    b.box(0,e+h,0,w+.13,.19,.24,dark)
  }
  function range(x,X,z,Z,e,h,ns=false,c=ash,ends=0){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    // Reserve one facing at the street/east gable, or both at the
    // Dining Hall. The roof planes and collision keep the full span.
    const inset=ends*facingDepth,shift=ends===1?-inset/2:0
    if(ns)p.box(u,e/2-.86,v+shift,w,e+1.72,d-inset,c)
    else p.box(u+shift,e/2-.86,v,w-inset,e+1.72,d,c)
    p.block(u,v,w,d)
    if(h)roof(face(p,u,v,ns?R:0),ns?d:w,ns?w:d,e,h,c,inset,ns?-shift:shift)
  }
  // Survey extents in the college frame drive the shell and collision.
  // Apertures and ornaments use each range's own outward-facing frame.
  function principal({id,left,right,front,rear,eaves,rise,cross=false,wall=limestone,ends=0,...record}){
    const width=right-left,depth=front-rear
    const f=face(p,(left+right)/2,front)
    const b=building(f,{id:'balliol/'+id,width,depth,eaves,wall,period:1905,...record,
      roof:{rise,axis:cross?'north-south':'east-west',cover:material('slate',slate)}})
    range(left,right,rear,front,eaves,rise,cross,wall,ends)
    function gable(id,frame,span){
      const f=b.elevation(id,frame,{width:span,base:-1.72,top:eaves+rise})
      return gableFace(f,{width:span,base:-1.72,eaves,rise,wall})
    }
    return {b,gable,front:cross&&ends?gable('front',f,width):b.elevation('front',f,{base:-1.72})}
  }
  function opening(f,spec){
    f.opening({trim:dressed,glass:quarries,sill:material('ashlar',warm),bars:0,...spec})
  }
  function window(b,x,y,w,h,n=2,point=false){
    const rise=point?w*.41:0
    stoneWindow(b,x,y+rise/2,w,h+rise,n,light,glass,{
      kind:point?'pointed':'square',rows:h>2.4?6:4,bars:n>1?1:0,sill:warm,rise
    })
  }
  const portal=portals({stone:ash,trim:light})
  // The lower string course returns at each jamb. Keep the boards and
  // the wicket clear across their full height.
  function interruptedBelt(f,w,y,doors,width,tint=light){
    let left=-w/2
    for(const x of [...doors,w/2+width/2]){
      const right=x-width/2
      if(right>left)f.box((left+right)/2,y,.025,right-left,.122,.206,tint)
      left=x+width/2
    }
  }
  function bay(b,x,y,w,h){
    const f=face(b,x,0)
    f.box(0,y,.49,w,h,1.04,ash)
    window(face(f,0,1.02),0,y,w-.4,h-.45,3)
    for(const k of D){
      window(face(f,k*w/2,.51,k*R),0,y,.68,h-.46,1)
      f.box(0,y+k*h/2,.55,w+.24,.22,1.33,light)
      if(y>3)f.beam(k*w*.4,y-h/2,1,k*w*.23,y-h/2-1.19,0,.28,warm)
    }
    if(y>3)for(let i=0;i<5;i++)f.box(0,y-h/2-.21-i*.21,.46-i*.09,w*(1-i*.15),.215,1-i*.17,warm)
  }
  function dormer(b,x,w,e,r){
    b.box(x,e+.68,-1.34,w,1.78,2.83,ash)
    b.gable(x,e+1.53,-1.31,2.89,r,w,ash,R)
    for(const k of D){
      b.box(x+k*w/4,e+1.53+r/2,-1.28,3,.128,Math.hypot(w/2,r)+.16,slate,R,0,k*Math.atan2(r,w/2))
      b.beam(x,e+1.54+r,.24,x+k*(w/2+.17),e+1.42,.24,.169,light)
    }
    const opening=face(b,x,.176)
    stoneWindow(opening,0,e+.63,w*.47,1.69,w>3?2:1,light,glass,{kind:'segmental',rows:4,bars:0})
    opening.cyl(0,e+1.6+r*.657,.069,.176,.176,.13,dark,10,0,R)
    b.ball(x,e+1.5+r+.16,.23,.145,.29,.145,warm)
  }
  function stack(x,z,y,a=0){
    const b=face(p,x,z,a)
    b.box(0,y-1.36,0,2.11,5.93,.94,warm)
    for(const h of [1.1,1.69])b.box(0,y+h,0,2.39,.24,1.15,ash)
    for(const i of [-1,0,1]){
      b.cyl(i*.62,y+2.04,0,.186,.22,.67,dark,8)
      b.flue(i*.62,y+2.375,0)
    }
  }
  function belt(b,w,y,c=light){b.box(0,y,.025,w,.122,.206,c)}
  function turret(x,z,y,h,r){
    p.cyl(x,y,z,r,r,h,ash,8)
    p.cyl(x,y+h/2+.14,z,r+.16,r+.11,.31,light,8)
    p.cyl(x,y+h/2+r*1.64+.33,z,.05,r+.12,r*3.28,slate,8)
    p.ball(x,y+h/2+r*3.28+.36,z,.136,.23,.135,dark)
  }

  // Brackenbury Buildings and the Master's Lodgings. The arch is
  // traversable under the tower, with no ground-level collision slab.
  const waterhouse={
    source:"Valentine’s 1905 Balliol postcard, Oxford History, Broad Street north, Balliol College. 25-inch OS and EA surface.",
    inferred:'Bay dimensions, inner cusps, leading, and court elevations.',
    storeys:[.5,4.84,8.41],front:4.27,rear:-5.76,eaves:11.05,rise:5.7
  }
  const westRange=principal({...waterhouse,id:'waterhouse/west-range',left:-23,right:-3.27})
  const eastRange=principal({...waterhouse,id:'waterhouse/east-range',left:3.27,right:15})
  const wing=principal({...waterhouse,id:'waterhouse/east-wing',left:15,right:24.15,rear:-29.1,rise:5.84,cross:true,ends:1})
  const tower=building(face(p,0,4.62),{id:'balliol/waterhouse/gate-tower',period:1905,
    source:waterhouse.source+' Victorian Web, Balliol 1g. S. Cadman, Main Gate, Balliol College (2007), Wikimedia Commons.',
    inferred:'Vault section, heraldry, court face, gate depth, folded leaf profile and scroll dimensions.',
    width:6.54,depth:10.8,eaves:20.8,wall:limestone,storeys:[4.7,9.99,14.12,18.43]})
  // Stepped hood and springing course after the postcard and 1g.
  // Cadman's oblique shows the paired scrolls on the folded leaf.
  const mainGate={id:'gate',width:3.42,height:4.7,depth:10.8,gates:true}
  for(const k of D){
    const a=k*2.49
    p.box(a,1.6,-.78,1.56,6.2,10.8,limestone)
    p.block(a,-.78,1.56,10.8)
    p.box(0,20.69+k*.36,-.78,7.04,.31,11.27,light)
  }
  // The lancets straddle the edges of the two supporting piers.
  p.box(0,12.76,-.78,6.54,16.12,10.8,limestone)
  turret(-2.71,-5.34,17.45,8.23,1.39)
  for(const k of D){
    const b=tower.elevation(k===1?'front':'quad',face(p,0,-.78+k*5.4,k===1?0:P),{base:-1.5})
    if(k>0)portal(b,mainGate)
    else b.part('gate',{kind:'passage',x:0,y:2.35,...mainGate})
    interruptedBelt(b,6.54,mainGate.height*.61,[0],mainGate.width+.72)
    for(const h of [9.99,14.12,18.43,19.4])belt(b,6.59,h)
    for(let i=-5;i<=5;i++){
      b.box(i*.566,19.99,.104,.294,.48,.122,glass)
      b.box(i*.566,18.98,.15,.24,.4,.41,warm)
    }
    opening(b,{id:'upper',kind:'square',x:0,y:16.32,width:2.36,height:3.09,lights:3,rows:6,bars:1})
    for(const i of D){
      opening(b,{id:i<0?'left-lancet':'right-lancet',kind:'pointed',x:i*1.69,y:12.105,
        width:.61,height:2.45,lights:1,rows:4,rise:.25})
      b.beam(i*1.45,7.32,.23,0,4.86,.23,.243,light)
      b.beam(i*1.02,13.22,.25,0,14.33,.25,.187,light)
    }
    b.part('oriel',{kind:'bay',x:0,y:8.37,width:3.41,height:2.85,projection:1.02})
    bay(b,0,8.37,3.41,2.85)
    b.box(0,12.31,.29,1.24,1.79,.49,warm)
    b.ball(0,12.74,.62,.28,.31,.26,light)
    b.cyl(0,12.04,.64,.21,.39,1.06,light,8)
    b.box(0,5.91,.41,.99,.98,.42,light)
    b.gable(0,6.4,.41,.43,.39,1.01,light,R)
    b.ball(0,5.97,.66,.34,.38,.1,dark)
  }
  const front=face(p,0,4.27)
  for(const [x,w] of [[-13.14,19.72],[13.71,20.9]]){
    const b=face(front,x,0)
    for(const y of [.5,4.84,8.41,9.58])belt(b,w,y)
    for(let i=0;i<Math.floor(w/.44);i++)b.box(-w/2+.25+i*.44,9.39,.121,.24,.35,.35,dark)
  }
  // Centres measured left-to-right from each range's midpoint. In the
  // 1905 Broad Street view the three pointed bays stop before the gate.
  function frontage(f,bays){
    for(const {id,x,gothic,oriel,attic=3.44} of bays){
      if(gothic){
        opening(f,{id:id+'-ground',kind:'tracery',pattern:'geometric',x,y:2.537,
          width:2.24,height:3.494,rise:1.254,lights:3,rows:9})
        opening(f,{id:id+'-upper',kind:'pointed',pattern:'y',x,y:6.751,
          width:1.76,height:2.712,rise:.722,lights:2,rows:4,bars:1})
      }else{
        opening(f,{id:id+'-ground',kind:'segmental',x,y:2.14,width:1.49,height:2.04,lights:2,rows:5})
        if(oriel){
          f.part(id+'-oriel',{kind:'bay',x,y:6.1,width:2.53,height:3.17,projection:1.02})
          bay(f,x,6.1,2.53,3.17)
        }else opening(f,{id:id+'-upper',kind:'segmental',x,y:6.43,width:1.61,height:2.34,lights:2,rows:5,bars:1})
      }
      f.part(id+'-attic',{kind:'dormer',x,y:12.235,width:attic,height:4.31})
      dormer(f,x,attic,10.08,2.78)
    }
  }
  frontage(westRange.front,[
    {id:'west-1',x:-7.725,gothic:true},{id:'west-2',x:-3.645,gothic:true},
    {id:'west-3',x:.395,gothic:true},{id:'west-4',x:4.495},{id:'gate',x:8.215,attic:2.35}
  ])
  frontage(eastRange.front,[
    {id:'gate',x:-4.215,attic:2.35},{id:'east-2',x:-.715,oriel:true},{id:'east-3',x:3.675}
  ])
  const end=wing.front
  for(const k of D){
    const hand=k<0?'left':'right'
    end.beam(k*4.68,10.88,.16,0,17.04,.16,.22,light)
    opening(end,{id:hand+'-ground',kind:'square',x:k*2.98,y:2.14,width:1.57,height:2.02,lights:2,rows:4,bars:1})
    opening(end,{id:hand+'-upper',kind:'square',x:k*2.07,y:6.13,width:1.17,height:2.48,lights:1,rows:6})
    opening(end,{id:hand+'-attic',kind:'pointed',x:k*2.67,y:9.715,width:.9,height:2.34,lights:1,rows:4,rise:.37})
  }
  end.part('oriel',{kind:'bay',x:0,y:6.03,width:2.92,height:3.59,projection:1.02})
  bay(end,0,6.03,2.92,3.59)
  opening(end,{id:'gable',kind:'tracery',pattern:'geometric',x:0,y:13.056,
    width:1.69,height:2.933,rise:.693,lights:2,rows:4,bars:1})
  turret(23.61,3.74,10.1,8.8,.73)
  for(const x of [-18.72,-6.59,10.55])stack(x,-.82,17.7)
  for(const z of [-6.85,-19])stack(19.6,z,17.38,R)
  function rooms(b,len,n,floors,doors=[],attic=false){
    const pitch=len/n
    interruptedBelt(b,len,.42,doors.map(i=>pitch*(i+.5)-len/2),1.98,warm)
    for(let j=1;j<floors;j++)belt(b,len,j*3.47+.42,warm)
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5)-len/2
      for(let j=0;j<floors;j++){
        if(!j&&doors.includes(i))portal(b,{id:b.part?'stair-'+(i+1):undefined,x,width:1.53,height:2.84})
        else window(b,x,2+j*3.47,Math.min(2.06,pitch-.91),2.09,3)
      }
      if(attic)dormer(b,x,Math.min(2.78,pitch-.31),floors*3.47+.12,1.98)
    }
  }
  rooms(wing.b.elevation('quad',face(p,15,-17.43,-R),{width:23.34}),23.34,6,3,[1,4],true)
  rooms(face(p,24.15,-12.52,R),33.4,8,3,[],true)
  rooms(westRange.b.elevation('quad',face(p,-13.13,-5.76,P)),19.7,5,3,[1],true)
  rooms(eastRange.b.elevation('quad',face(p,9.14,-5.76,P)),11.72,3,3,[0],true)
  // Old Hall, library and Butterfield's chapel
  range(-34,-23,-22.8,-5.76,8.63,2.68,true,warm)
  const oldHall=principal({id:'old-hall',left:-34,right:-23,rear:-38.43,front:-25.8,
    eaves:8.82,rise:2.46,cross:true,wall:material('ashlar',warm),
    source:'25-inch OS, EA heights.',inferred:'West aperture spacing, panel tracery and leading.'})
  const old=face(p,-28.5,-38.43,P)
  for(const y of [.46,4.25,8.68])belt(old,11,y)
  for(const x of [-3.7,0,3.7]){
    window(old,x,2.1,1.47,1.91,2)
    window(old,x,6.37,1.99,2.39,3)
  }
  p.box(-28.5,6.38,-24.3,11,5.24,3,warm)
  portal(face(p,-23,-24.3,R),{width:3,depth:11,height:3.76})
  range(-23,-.4,-35.2,-27.2,8.36,2.79,false,warm)
  for(const k of D){
    const b=face(p,k===1?-23:-34,-14.28,k*R)
    for(let j=-2;j<=2;j++){
      window(b,j*3.32,5.76,1.96,3.34,3,true)
      if(j)window(b,j*3.32,1.89,1.61,1.91)
      else portal(b,{width:1.61,height:2.69})
    }
    const lib=face(p,-11.7,k===1?-27.2:-35.2,k===1?0:P)
    for(let i=-3;i<=3;i++){
      window(lib,i*3.16,6.15,1.8,2.26,3)
      if(i===-2)portal(lib,{x:-6.32,width:1.37,height:2.86})
      else window(lib,i*3.16,2.17,1.23,1.74,2)
    }
    for(const [e,w,h] of [[lib,22.6,8.36],[b,17.04,8.63]]){
      belt(e,w,h-.19)
      e.box(0,h+.19,-.07,w,.59,.4,ash)
      const count=Math.round(w/1.16)
      for(let i=0;i<count;i++)e.box(w*((i+.5)/count-.5),h+.69,-.05,.62,.52,.43,light)
    }
    if(k<0){
      const f=oldHall.b.elevation('west',face(p,-34,-32,-R),{width:12.63,top:9.35})
      opening(f,{id:'hall',kind:'tracery',pattern:'panel',x:0,y:6.16,
        width:4.39,height:5.1,rise:2.17,lights:5,rows:13})
      for(const x of [-4.46,4.46])for(const y of [2.1,6.08])window(f,x,y,1.52,2.08,2)
      for(let i=-4;i<=4;i++)f.box(i*1.34,9.02,0,.71,.66,.43,ash)
    }
  }
  // Butterfield's chapel. Balliol College Chapel, Notes on the History
  // and Interpretation of the Stained Glass (2019), pp.1–6,15. The CVMA
  // numbers run east to west. The south wall abuts Waterhouse for the
  // last two bays. Compare G. P. Landow's views 2k and 2, Victorian Web,
  // Oxford/Balliol (2012). Use the stonework only, before the 1912 reset.
  const red='#9e6351',chalk='#e1cfb2'
  const chapel=principal({id:'butterfield/chapel',left:-.4,right:23.5,rear:-39.1,front:-29.1,
    eaves:10.51,rise:7.46,ends:1,wall:material('ashlar',chalk),
    source:'Balliol College Chapel, Stained Glass (2019), pp.1–6,15. Victorian Web, Balliol 2 and 2k, Landow 2012.',
    inferred:'Bay sizes, north heads and foils. Wailes glass of 1859 represented by tone only.'})
  // Measure the east window relative to the centre and shoulders of the
  // five lights. Two paired arches flank a narrow pointed central field.
  const eastHead={
    lightRise:.12,
    paths:D.flatMap(k=>[
      [[k,0],[k*.96,.114],[k*.86,.215],[k*.76,.267],[k*.6,.312],
        [k*.44,.267],[k*.34,.215],[k*.24,.114],[k*.2,0]],
      [[k*.2,0],[k*.18,.155],[k*.12,.29],[0,.4]],
      [[k*.6,.312],[k*.51,.338]]
    ]),
    roundels:[[0,.755,.235,.13,4],[-.34,.5,.34,.188,6],[.34,.5,.34,.188,6],
      [-.6,.207,.155,.086,3],[.6,.207,.155,.086,3]]
  }
  const chapelHead={
    lightRise:.19,
    paths:D.flatMap(k=>[
      [[k/3,0],[k/3,.09],[k*.405,.17]],
      [[k*2/3,.19],[k*.602,.214]],
      [[0,.19],[k*.109,.289]]
    ]),
    roundels:[[0,.68,.354,.22,4],[-.402,.365,.318,.195,0],[.402,.365,.318,.195,0]]
  }
  // Stop each coloured stone course at the reveal. A continuous facing
  // laid over a cut wall would stripe the recessed glass.
  function courses(f,width,count,holes,gable=false){
    for(let i=0;i<count;i++){
      const y=1.1+i*1.086
      const edge=gable?Math.min(width/2,(17.9-y)*.67):width/2
      let from=-edge
      function strip(to){
        if(to>from)f.box((from+to)/2,y,.004,to-from,.294,.046,red)
      }
      for(const o of holes){
        if(Math.abs(o.y-y)>o.height/2+.147)continue
        strip(o.x-o.width/2)
        from=o.x+o.width/2
      }
      strip(edge)
    }
  }
  for(const k of D){
    const south=k>0,b=south?chapel.front:chapel.b.elevation('north',face(p,11.55,-39.1,P))
    const windows=south?[['sIV',2],['sIII',3],['sII',3]]:[['nII',2],['nIII',2],['nIV',3],['nV',3],['nVI',2]]
    const pitch=23.9/5
    const holes=windows.map(([id,lights],i)=>({
      id,kind:'tracery',pattern:lights===2?'geometric':chapelHead,x:(i-2)*pitch,y:6.18,
      width:lights===2?1.98:3.04,height:6.52,rise:lights===2?1.88:2.34,lights,rows:16
    }))
    courses(b,23.89,9,holes)
    for(const o of holes)opening(b,o)
    for(let i=0;i<=windows.length;i++){
      const x=(i-2.5)*pitch
      b.box(x,4.68,.31,.66,10.49,.81,ash)
      b.box(x,2,.72,.78,4.99,.61,warm)
      b.box(x,9.94,.33,.81,.23,1.12,light)
      for(const y of [1.11,4.36,7.62])b.box(x,y,.43,.83,.21,y<5?1.3:.83,red)
    }
    const end=k>0?chapel.gable('east',face(p,23.5,-34.1,R),10):
      chapel.b.elevation('west',face(p,-.4,-34.1,-R),{width:10,top:17.97})
    const east={id:'east-window',kind:'tracery',pattern:eastHead,x:0,y:8.33,width:5.68,height:9.9,rise:4.95,lights:5,rows:25}
    courses(end,10,15,k>0?[east]:[],true)
    for(const t of D)end.beam(0,18,.1,t*5,10.56,.1,.25,light)
    if(k>0)opening(end,east)
    else{
      end.part('rose',{kind:'rose',x:0,y:12.28,width:3.34,height:3.34})
      end.cyl(0,12.28,.097,1.67,1.67,.196,light,32,0,R)
      end.cyl(0,12.28,.21,1.48,1.48,.074,warm,32,0,R)
      end.cyl(0,12.28,.261,1.34,1.34,.068,light,32,0,R)
      for(let i=0;i<8;i++){
        const a=i*P/4
        end.cyl(.884*Math.sin(a),12.28+.884*Math.cos(a),.301,.319,.319,.061,glass,12,0,R)
      }
      end.cyl(0,12.28,.31,.42,.42,.065,glass,12,0,R)
    }
  }
  const spire=face(p,.22,-38.91)
  spire.cyl(0,7.79,0,1.21,1.21,16.46,chalk,8)
  for(let i=0;i<14;i++)spire.cyl(0,1.1+i*1.086,0,1.232,1.232,.302,red,8)
  for(let i=0;i<8;i++){
    const a=i*P/4
    spire.cyl(.99*Math.sin(a),17.32,.99*Math.cos(a),.144,.18,2.69,light,8)
  }
  for(const y of [16.1,18.53])spire.cyl(0,y,0,1.31,1.34,.34,ash,8)
  spire.cyl(0,21.02,0,.025,1.31,4.78,slate,8)
  spire.cyl(0,23.63,0,.041,.075,.98,iron,6)

  // The two fronts of Keene's Fisher Building turn at Magdalen Street.
  // Earth plans and obliques at 319,52 and 291,51. The dormered range
  // east of it stops short of the turret at the Master's Lodgings.
  p=frame(-54,-6)
  const honey='#c9b692',pale='#d4c3a1'
  function classical(f,w,n,h,pediment){
    for(const y of [.51,4.13,h-.47,h]){
      belt(f,w,y)
      if(y===h)f.box(0,y,.14,w+.3,.27,.61,light)
    }
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      for(const [y,H] of [[2.26,2.03],[6.29,2.36],[h-1.81,1.53]]){
        sash(f,x,y,1.28,H)
        if(H>2)f.box(x,y+H/2+.19,.097,1.66,.229,.288,light)
      }
    }
    if(pediment){
      const span=w/n*3.15
      f.gable(0,h,.11,.61,2.16,span,pale,R)
      for(const k of D){
        f.box(k*(span/2-.18),h/2,.153,.43,h,.391,light)
        f.beam(k*span/2,h,.45,0,h+2.19,.45,.255,light)
      }
    }
  }
  range(-79.65,-48.55,-5.29,4.75,11.91,2.11,false,pale)
  classical(face(p,-64.1,4.75),31.1,11,11.91,true)
  classical(face(p,-64.1,-5.29,P),31.1,11,11.91,false)
  classical(face(p,-79.65,-.27,-R),10.04,3,11.91,false)
  range(-48.55,-29,-5.29,4.75,10.71,4.18,false,honey)
  range(-48.55,-34,-12.32,-5.29,9.39,3.84)
  range(-34,-23,-5.76,-1.22,8.49,2.91)
  rooms(face(p,-41.27,-12.32,P),14.55,4,2,[0],true)
  const lodge=face(p,-38.775,4.75)
  for(const y of [.64,4.1,7.64,10.52])belt(lodge,19.55,y)
  for(const x of [-7.1,-2.82,1.86,6.94]){
    window(lodge,x,2.31,2.17,2.23,3)
    if(x===1.86)bay(lodge,x,6.12,2.78,3.04)
    else window(lodge,x,6.14,2.41,2.29,3)
    dormer(lodge,x,x< -6?5.32:3.15,9.72,x< -6?3.68:2.54)
  }
  for(const x of [-73.7,-67.5,-60.9,-54.5,-47,-38,-31])stack(x,-.51,x< -48?13.71:15.34)
  range(-29,-23,3.97,4.68,3.45,0)
  p.box(-26,3.49,4.31,6.1,.21,.91,light)
  turret(-22.75,3.95,8.86,6.49,.93)

  // West elevations. Local X runs south down the street. Set each bend
  // out from the 25-inch north plate rather than rotating the whole row.
  function west(x,z,X,Z,d,h,r,c){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const f=face(frame((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,a)
    masonry(f,0,h/2-.62,-d/2,w,h+1.24,d,c,0,'ashlar')
    f.block(0,-d/2,w,d)
    roof(face(f,0,-d/2),w,d,h,r,c)
    return [f,w,face(f,0,-d,P)]
  }
  const [fisher,length,garden]=west(-79.15,-47.6,-79.65,-5.25,9.28,11.94,1.83,pale)
  classical(fisher,length,15,11.94,true)
  classical(garden,length,15,11.94,false)
  for(const x of [-17,-9,-1,7,15]){
    fisher.box(x,13.68,-4.61,1.34,2.74,.76,honey)
    fisher.box(x,15.04,-4.61,1.53,.19,.93,light)
    for(const k of D)fisher.cyl(x+k*.39,15.41,-4.61,.14,.17,.61,dark,8)
  }
  const [basevi,len,rear]=west(-82.13,-69.2,-79.15,-47.49,9.56,10.81,2.53,honey)
  classical(basevi,len,7,10.81,false)
  for(let i=-2;i<=2;i++){
    const x=i*4.11
    for(const y of [2.2,5.95,9.33]){
      if(Math.abs(i)===1)bay(rear,x,y,2.61,2.65)
      else window(rear,x,y,2.21,2.26,3)
    }
  }
  for(const k of D)basevi.box(k*7.64,12.98,-4.7,2.12,3.94,1.21,honey)

  // Salvin, 1853. Oxford History St Giles east, Salvin Buildings
  // (NHLE 1046768), Balliol Carvings and Inscriptions G.1. The tower
  // is at the cross on the north plate, opposite the end of Beaumont.
  // EA 1 m profile at N206544 gives 15–16 m above pavement.
  function salvin(x,z,X,Z,n){
    const [street,w,quad]=west(x,z,X,Z,9.37,8.29,4.16,pale)
    for(const f of [street,quad]){
      const stairs=[]
      if(f===quad)for(let i=1;i<n;i+=3)stairs.push(w*((i+.5)/n-.5))
      interruptedBelt(f,w,.61,stairs,1.92)
      belt(f,w,8.23)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(f===quad&&i%3===1)portal(f,{x:u,width:1.48,height:2.93})
        else window(f,u,2.24,1.43,1.62,2)
        window(f,u,6.01,2.01,2.31,3)
        const g=face(f,u,0)
        g.box(0,8.76,-1.83,3.96,1.21,3.83,pale)
        roof(face(g,0,-1.89,R),4.02,3.96,9.36,2.95,pale)
        for(const k of D)g.beam(k*2.07,9.26,.196,0,12.39,.196,.165,light)
        window(g,0,9.6,1.28,1.74,2)
        if(i%2===1&&f===street){
          const a=u-w/n*.5
          g.box(-w/n*.5,11,-3.46,.96,5.01,1.73,honey)
          street.box(a,13.48,-3.46,1.18,.32,1.98,light)
          for(const k of D)street.cyl(a,13.97,-3.46+k*.46,.205,.246,.79,dark,8)
        }
      }
    }
  }
  salvin(-86.02,-107.39,-85.62,-96.62,2)
  salvin(-85.62,-96.62,-82.13,-69.19,5)
  salvin(-85.86,-119.79,-86.02,-113.61,1)

  const gate=face(frame(-81.3,-110.5),-86.02,-110.5,-R)
  const depth=9.55
  for(const k of D){
    masonry(gate,k*2.39,1.98,-depth/2,1.44,5.34,depth,pale,0,'ashlar')
    gate.block(k*2.39,-depth/2,1.44,depth)
  }
  portal(gate,{width:3.34,height:4.22,depth,gates:true})
  gate.box(0,4.435,-depth/2,3.34,.43,depth,pale)
  masonry(gate,0,9.74,-depth/2,6.22,10.18,depth,pale,0,'ashlar')
  gate.box(0,14.89,-depth/2,6.34,.21,depth+.08,slate)
  for(const k of D){
    const front=face(gate,0,k===1?0:-depth,k===1?0:P)
    const side=face(gate,k*3.11,-depth/2,k*R)
    for(const [f,w,n] of [[front,6.22,4],[side,depth,6]]){
      for(const y of [14.28,14.5,15.24])f.box(0,y,0,w+.23,.211,.41,y===14.28?warm:light)
      f.box(0,14.97,-.078,w,.94,.39,pale)
      for(let j=0;j<n;j++)f.box(w*(j/(n-1)-.5)*.89,15.73,-.081,.973,.762,.404,pale)
      if(f===side)window(f,-.39,12.42,1.08,1.72,2)
    }
    window(front,0,12.63,1.32,1.69,2)
    if(k===1){
      // Canted stone oriel below, hooded three-light window above.
      front.box(0,6.53,.369,2.13,3.61,.831,pale)
      for(const t of D){
        front.box(t*1.16,6.53,.34,1.03,3.61,.29,pale,t*.83)
        window(face(front,t*1.29,.47,t*.83),0,6.51,.49,2.46,1)
      }
      window(face(front,0,.81),0,6.51,1.73,2.57,3)
      for(const y of [4.84,8.07,8.32])front.box(0,y,.413,2.74,.163,1.16,light)
      for(let i=0;i<4;i++)front.box(0,4.73-i*.14,.381-i*.071,2.32-i*.43,.17,.88-i*.17,honey)
      window(front,0,9.94,1.87,2.24,3)
      front.box(0,11.31,.22,2.37,.241,.53,light)
      for(const t of D){
        front.beam(t*1.23,11.33,.32,0,11.64,.32,.121,light)
        front.box(t*1.13,9.88,.234,.125,2.61,.47,honey)
      }
    }else for(const y of [6.36,10.03])window(front,0,y,1.87,2.33,3)
    for(const y of [.46,2.56,4.31])gate.box(k*2.68,y,.091,.71,.135,.31,light)
    gate.box(k*2.61,3.86,.116,.39,.44,.32,honey)
    gate.ball(k*2.61,3.91,.32,.17,.23,.136,light)
    gate.box(k*1.31,2.12,-5.42,.24,.39,.239,{gas:light})
    gate.box(k*1.46,2.39,-5.42,.49,.112,.418,iron)
  }
  const stair=face(gate,2.52,-9.6)
  stair.cyl(0,7.69,0,1.18,1.18,16.97,pale,8)
  stair.block(0,0,2.17,2.18)
  for(const y of [8.24,14.36,16.15])stair.cyl(0,y,0,1.28,1.31,.26,light,8)
  for(const k of D)for(const t of D)stair.box(k*.741,16.48,t*.741,.68,.61,.68,pale,P/4)
  for(const y of [4,7,10,13])stair.box(0,y,-1.162,.31,1.22,.122,glass)

  // Warren's 1906 yellow Guiting stone elevation, NHLE 1369624.
  // The grilled service arch faces the small court north of the Salvin turret.
  const warren=face(frame(-81,-130),-85.28,-129.45,-R+.061)
  const buff='#c59d66'
  const entry=face(warren,7.51,0)
  entry.w=4.44
  passageVault(entry,9.46,5.16,1.69,2.58,1.67,buff)
  masonry(warren,-2.22,1.99,-4.73,15.02,6.34,9.46,buff,0,'ashlar')
  warren.block(-2.22,-4.73,15.02,9.46)
  masonry(warren,0,8.39,-4.73,19.46,6.46,9.46,buff,0,'ashlar')
  roof(face(warren,0,-4.73),19.46,9.46,11.62,2.81,buff)
  warren.box(-2.22,1.02,.081,15.02,.196,.351,light)
  for(const y of [4.59,8.01,11.58])belt(warren,19.54,y)
  for(let i=-5;i<=5;i++){
    const x=i*.277
    entry.box(x,1.72,-.198,.042,3.66,.061,iron)
    entry.cyl(x,3.61,-.198,.008,.083,.164,iron,4)
  }
  for(const y of [.27,2.86,3.37])entry.box(0,y,-.198,3.29,.073,.094,iron)
  entry.obstacle(0,-.198,3.29,.085)
  for(const x of [-8.42,-6.04,-2.9,.18,3.23,7.49]){
    for(const y of [2.68,6.23,9.86]){
      if(x>6&&y<3)continue
      sash(warren,x,y,1.38,2.07)
      if(y===6.23)warren.box(x,y+1.29,.209,1.83,.182,.47,light)
    }
  }
  warren.gable(.18,11.64,0,1.06,2.99,10.36,buff,R)
  for(const k of D){
    warren.beam(.18+k*5.17,11.69,.57,.18,14.69,.57,.25,light)
    warren.box(.18+k*5.03,8.09,.111,.49,7.33,.364,honey)
    warren.box(.18+k*4.42,13.22,-3.41,.89,4.46,1.12,buff)
  }
  warren.cyl(.18,12.76,.58,.69,.69,.136,light,20,0,R)
  warren.cyl(.18,12.76,.679,.496,.496,.086,glass,20,0,R)
  warren.box(.18,4.66,.58,2.69,.19,1.24,light)
  warren.box(.18,5.58,1.14,2.69,.139,.18,light)
  for(let i=-5;i<=5;i++)warren.cyl(.18+i*.246,5.13,1.14,.063,.089,.828,honey,8)
  const bartizan=face(warren,9.61,.24)
  bartizan.cyl(0,8.23,0,.93,.93,8.56,pale,8)
  bartizan.cyl(0,3.61,0,.94,.27,.94,honey,8)
  for(const y of [4.12,8.35,12.42])bartizan.cyl(0,y,0,1.02,1.02,.177,light,8)
  for(const y of [6.31,10.46])bartizan.box(0,y,.91,.322,1.52,.109,glass)
  bartizan.cyl(0,13.52,0,.05,1.02,2.13,slate,8)
  const [house,w]=west(-83.83,-152.54,-84.69,-139.1,10.07,10.61,2.7,pale)
  classical(house,w,4,10.61,false)
  // Dining hall, stairs and older service buildings
  p=frame(-42,-123)
  range(-76.3,-48.5,-134.7,-126.55,9.23,4.03)
  range(-76.49,-60,-118.64,-113.71,8.28,4.19)
  range(-60,-54.16,-146,-134.7,9.66,3.14,true)
  range(-74,-60,-148,-142,7.91,3.27)
  range(-74,-62,-141.99,-134.7,6.51,3.23)
  rooms(face(p,-68.24,-113.71),16.49,5,2,[0],true)
  rooms(face(p,-62.4,-126.55),27.8,7,2,[4],true)
  const dining=principal({id:'waterhouse/dining-hall',left:-48.5,right:-12.61,rear:-134.7,front:-119.31,
    eaves:12.71,rise:6.57,ends:2,storeys:[1,4.47],
    source:'Victorian Web, Oxford/Balliol 3h, Landow. Four lights at end, pairs along the sides.',
    inferred:'Lateral spacing, opposite end, undercroft, boarded wicket and foil profiles.'})
  range(-44.2,-15.77,-142,-134.7,7.95,3.56)
  range(-17,-11.23,-119.31,-106.38,8.81,3.87,true)
  range(-11.23,-6.29,-112.72,-94.35,8.11,3.19,true)
  rooms(face(p,-17,-112.85,-R),12.92,3,2,[0])
  rooms(face(p,-14.12,-106.38),5.77,2,2)
  rooms(face(p,-11.23,-103.53,-R),18.37,5,2,[2])
  rooms(face(p,-8.76,-94.35),4.94,2,2)
  const hall=dining.front
  interruptedBelt(hall,35.89,1,[-15],3.04)
  for(const y of [3.9,4.47,12.28])belt(hall,35.89,y)
  for(let i=-3;i<=3;i++){
    const x=i*5
    if(i===-3){
      portal(hall,{id:'portal',x,width:2.59,height:3.61,wicket:{sill:.1,height:1.98}})
    }else opening(hall,{id:'undercroft-'+(i+4),kind:'square',x,y:2.21,width:2.13,height:1.88,lights:3,rows:4,bars:1})
    opening(hall,{id:'hall-'+(i+4),kind:'tracery',pattern:'geometric',x,y:8.604,
      width:3.19,height:6.968,rise:2.29,lights:2,rows:17})
  }
  for(let j=-3.5;j<4;j++){
    hall.box(j*5,5.89,.25,.64,13.14,.82,ash)
    hall.box(j*5,3.39,.61,.78,7.76,.49,warm)
    hall.box(j*5,7.35,.47,.86,.21,.9,light)
  }
  const hallHead={
    lightRise:.16,
    paths:D.flatMap(k=>[
      [[k,0],[k*.94,.26],[k*.76,.48],[k*.5,.586],[k*.24,.48],[k*.06,.26],[0,0]],
      [[k*.5,0],[k*.5,.165]],
      [[k*.24,.48],[k*.21,.545]]
    ]),
    roundels:[[0,.7,.304,.214,4],[-.5,.37,.291,.205,5],[.5,.37,.291,.205,5]]
  }
  for(const k of D){
    const f=dining.gable(k>0?'east':'west',face(p,k>0?-12.61:-48.5,-127.005,k*R),15.39)
    opening(f,{id:'great-window',kind:'tracery',pattern:hallHead,x:0,y:10.235,
      width:6.03,height:8.86,rise:4.08,lights:4,rows:16})
  }
  turret(-47.8,-120,12.71,6.3,1.34)
  for(const y of [11.62,14.82])p.cyl(-47.8,y,-120,1.43,1.43,.27,light,8)
  for(const k of D){
    for(const y of [10.8,13.59])window(face(p,-47.8,-120+k*1.29,k>0?0:P),0,y,.48,1.33,1,true)
  }
  // Eastern garden boundary turns at the west end of the chapel.
  function wall(x,z,X,Z){
    const u=(x+X)/2,v=(z+Z)/2,w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    ground.box(u,1.36,v,w,3.2,.48,warm,a)
    ground.box(u,2.97,v,w+.16,.19,.68,light,a)
    ground.obstacle(u,v,w,.48,a)
  }
  wall(-6.63,-94.4,3.92,-59.8)
  wall(3.92,-59.8,6.43,-39)
  wall(-12.65,-134.6,-10.89,-111.27)
  wall(-76.28,-126.7,-77.35,-119)
  // Dashed gravel paths and lawns on the survey
  function lawn(x,z,w,d){bed(ground,x,z,w,d)}
  function path(w,...points){footpath(points.map(p=>ground.point(...p)),w)}
  lawn(-4,-16.47,38,21.73)
  for(const z of [-8.53,-24.29])path(4,[-22.97,z],[14.9,z])
  for(const x of [-20.51,0,12.93])path(3.7,[x,-25.47],[x,-7.36])
  path(1.74,[-19,-24.44],[0,-8.73],[13,-24.44])
  path(3.4,[0,-9],[0,5])
  path(3.32,[-87.42,-110.5],[-74,-110.5],[-70,-103])
  lawn(-51.6,-60.8,36,94.78)
  lawn(-20,-77.21,28.3,75.84)
  lawn(-38.67,-109.39,41.4,19.6)
  path(3.15,[-23,-24.3],[-38,-24.3],[-44,-29],[-43,-105],[-46,-110],[-46,-119])
  path(3.34,[-66,-8],[-66,-83],[-70,-103],[-52,-110],[-45,-109],[-22,-109],[-11,-98],[-10,-54],[-14,-46],[-43,-46],[-63,-51],[-66,-62],[-10,-62])
  path(2.74,[-66,-81],[-43,-81])
  path(2.53,[-66,-15],[-50,-15],[-44,-29])
  // Planting inferred from the plan and the surviving belts of trees.
  for(const [x,z,h] of [
    [-58,-18,14],[-22,-43,14],[-30,-44,9],[-52,-98,8],[-59,-89,9],
    [-63,-68,8],[-50,-37,6],[-19,-87,10],[-34,-101,7],[-62,-32,9],
    [-58,-27,10],[-63,-24,6],[-55,-29,7],[-53,-76,11],[-68,-101,6],[-37,-41,6]
  ]){
    tree(s,...ground.point(x,z),h)
  }
}
