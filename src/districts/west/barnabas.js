import {houses} from './jerichoCardigan.js'
import {wharfFrame} from './jerichoWharfYards.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {light,leadLight,pierced} from '../../architecture/lombard.js'
import {church} from './barnabasChurch.js'
import {districtPlan} from '../../architecture/districtPlan.js'
import {gardenIron} from '../../architecture/railings.js'
import {standard,shrub} from '../../landscape/trees.js'
import {placed} from '../../core/placement.js'
import {material,masonry} from '../../architecture/materials.js'
import {face,sash,door,stack,pitch,oak,trim,iron,brickHead,gradedSill} from '../../architecture/range.js'

// NLS 25-inch plots.
// The foundry was redeveloped. Shop roofs and stack positions are inferred.
const cream='#d1bea4',sand='#b09a7d',band='#945943',pale='#eadabe',pane='#343638',slate='#615c5a'
const pi=Math.PI,D=[-1,1]
function roof(f,w,d,h,r,col=slate,wall=cream){
  for(const k of D)f.gable(k*(w/2-.093),h,0,.186,r,d,wall)
  for(const k of D){
    f.box(0,h+r/2,k*d/4,w+.24,.16,Math.hypot(d/2,r)+.27,col,0,0,k*Math.atan2(2*r,d))
    f.box(0,h,k*d/2,w+.22,.17,.39,sand)
    for(const t of D)f.beam(t*w/2,h+r,0,t*w/2,h,k*d/2,.19,sand)
  }
  f.box(0,h+r,0,w+.19,.16,.22,sand)
}
function base(f,w,d,h,col,style){
  masonry(f,0,h/2-.68,0,w,h+1.36,d,col,0,style)
  f.block(0,0,w,d)
}
function opening(a,x,y,w,h,c=pane,edge=band){
  a.box(x,y,.072,w,h,.191,c)
  a.cyl(x,y+h/2,.071,w/2,w/2,.194,c,16,0,pi/2)
  for(let i=0;i<11;i++){
    const t=(i+.5)*pi/11
    a.box(x+Math.cos(t)*(w/2+.08),y+h/2+Math.sin(t)*(w/2+.08),.11,.192,(w+.23)*.147,.23,i%2?edge:sand,0,t)
  }
  for(const k of D)a.box(x+k*(w/2+.072),y,.109,.145,h,.225,sand)
  a.box(x,y-h/2,.111,w+.42,.18,.41,pale)
}
function boundary(m,x,z,X,Z,h=1.35,c=band){
  const g=face(m,(x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x)),w=Math.hypot(X-x,Z-z)
  g.box(0,h/2-.35,0,w,h+.7,.29,c)
  g.box(0,h,0,w+.08,.142,.37,cream)
  g.block(0,0,w,.29)
}
// Use the street survey for the plan but a separate sill per range.
function range(s,m,x,z,yaw){
  const [a,b]=m.point(x,z),[A,B]=m.point(x+1,z)
  return face(s.level(a,b),a,b,yaw+Math.atan2(b-B,A-a))
}
// Keep measured and graded frontages in the live survey, separately
// from the school and church plans. Each run starts at the left jamb
// as seen from the street. The central connecting streets are lost.
// OS 1899 party lines. Google Street View Jun 2022 at -490.77,-284.28,
// -478.33,-268.71 and -497.18,-292.34: red brick gives way to yellow
// with contrasting heads, then to a red bay with a cart opening. The
// extent of the original commercial frontages is uncertain.
function schoolStreets(s){
  const church=face(s,-505.38,-339.73,.714),schools=face(s,-402,-348,.67)
  function row(m,x,z,a,width){
    const f=face(m,x,z,a)
    let u=-width/2
    return (id,n,d,h,c,style='',yards=0,length=width,options={})=>{
      const p=wharfFrame(s,f.survey(u,0),f.survey(u+length,0))
      p.scene=s
      houses(p,id,n,d,h,c,style,yards,options)
      u+=length
    }
  }
  const red='#9d583f',buff='#bc9e6d',clay='#a96347'
  row(church,3.83,-17.44,.012,28.61)('dawson/place',6,7.63,5.26,'#ae7955','six',5.1)
  const yaw=pi/2-.096
  row(church,-35.68,32.94,yaw,8.46)('barnabas/corner',1,9.28,6.59,red,'',0,8.46,{display:0})
  const middle=row(church,-37.19,46.64,yaw,18.81)
  middle('barnabas/middle-stock',2,8.05,5.42,buff,'band',4.31,9.87)
  middle('barnabas/middle-red',2,8.05,5.31,red,'',4.31,8.94)
  const south=row(church,-39.68,70.68,yaw,27.67)
  south('barnabas/south',2,7.72,5.47,clay,'six',0,9.08)
  south('barnabas/south-stock',2,7.72,5.61,buff,'band',0,9.35)
  south('barnabas/south-return',2,7.72,5.41,red,'',0,9.24)

  // Google Street View Sep 2024, Canal Street east (-462.34,-326.20
  // through -437.85,-295.15). Separate the tall red range from the
  // yellow leases with paired pointed lights. The last houses have
  // been replaced. Infer their sash pattern from the surviving turn.
  institute(wharfFrame(s,schools.point(-57.4,-33.61),schools.point(-57.4,-18.783)))
  const canal=row(schools,-57.4,1.071,-pi/2,39.708)
  canal('canal/red',1,8.66,5.685,clay,'six',7.98,4.982)
  canal('canal/single',1,8.66,5.424,buff,'band',7.98,4.734)
  canal('canal/pointed',4,8.66,5.421,buff,'gothic',7.98,19.763,{first:-1})
  canal('canal/old-school',2,8.66,5.344,'#b2916c','six',7.98,10.229)
  // Cardigan, Albert, Great Clarendon (Jun 2022, -423.65,-382.19,
  // -387.69,-388.63, -417.98,-290.18, -369.54,-328.48). Use plain
  // heads on the narrow Cardigan leases. Both Clarendon ends rebuilt.
  row(schools,-44.54,-33.91,pi+.041,8.31)('cardigan/school-return',2,8.12,5.57,red)
  row(schools,7.65,-36.02,pi+.039,28.27)('cardigan/school-east',6,8.54,5.46,red,'six',10.13,28.27,{first:-1})
  row(schools,29.11,-22.94,pi/2,27.11)('albert/school-north',6,7.09,5.33,clay)
  row(schools,29.11,5.14,pi/2,10.11)('albert/school-south',2,9.26,5.7,red,'six')
  row(schools,8.43,-3.13,pi/2,26.22)('albert/school-court',6,7.76,5.28,'#9b694d','six',6.93)
  row(schools,-46.61,30.92,.018,21.49)('clarendon/school-west',5,7.89,5.51,red,'six')
  row(schools,12.65,29.91,.023,32.49)('clarendon/school-east',7,7.45,5.66,buff,'band',10.39)
}
// Jericho Online, Canal Street, late C19 Church Institute. Google
// Street View Jun 2022, -468.66,-334.42 and -461.46,-349.53. Pairs on
// Canal, triplets on Cardigan, a narrower stair sash over the canopy.
// Infer the earlier glazing of the two converted ground-floor openings
// from the left pair and omit the modern doors, notices and bunting.
function institute(p){
  const wall=material('brick','#94523c'),paint=material('paint','#73332b')
  const blue=material('brick','#55403a'),cover=material('slate',slate)
  const depth=8.66,eaves=6.482,width=p.w,rise=2.764
  const {front,rear,model,ends}=streetRange({
    id:'jericho/canal/institute',depth,eaves,wall,storeys:2,period:1910,
    source:'Jericho Online, Canal Street. Street View June 2022, Canal and Cardigan.',
    inferred:'Original ground lights, dormer construction and school yard elevation.',
    roof:{type:'pitched',rise:0,cover},gableEnds:[-1],eavesTrim:false
  },p,()=>{})
  const left=ends[-1],gable=6.146,axis=(gable-width)/2
  const wings=[
    {x:axis,z:-depth/2,y:eaves,width:depth+.28,depth:gable+.28,rise,yaw:pi/2},
    {x:gable/4,z:-depth/2,y:eaves,width:width-gable/2+.231,depth:depth+.28,rise}
  ]
  for(const [f,d,xs] of [[front,depth,[2.873,5.858]],[left,gable,[-1.981,1.981]]]){
    for(const x of xs){
      const {wing,build}=streetDormer(x,{depth:d,eaves,roof:{rise}},{width:1.782,lights:3,
        id:(f===front?'canal':'cardigan')+(x<0?'west':'east')+Math.round(Math.abs(x))})
      if(f===left)wings.push({...wing,x:-width/2-wing.z,z:-depth/2+x,yaw:pi})
      else wings.push(wing)
      build(model,f)
    }
  }
  roofPlanes(p,{wings,colour:cover,thickness:.147})
  p.gable(width/2-.091,eaves,-depth/2,.182,rise,depth,wall)
  for(const z of [0,-depth]){
    const g=face(p,axis,z,z===0?0:pi)
    pierced(g,[[-gable/2,eaves],[gable/2,eaves],[0,eaves+rise]],
      [light(0,eaves+.218,1.222,eaves+1.478)],wall,.225)
    for(const k of D)leadLight(g,k*.3055,eaves+.218,.611,eaves+1.478,0,-.16,{pitch:.22})
    g.box(0,eaves+.853,-.051,.086,1.275,.112,paint)
    for(const k of D)g.beam(k*gable/2,eaves,.072,0,eaves+rise,.072,.137,paint)
  }
  function group(f,x,n,y,h){
    const w=.662*n
    for(let j=0;j<n;j++){
      const a=x+.662*(j-(n-1)/2)
      f.opening({id:'sash-'+x+'-'+y+'-'+j,kind:'sash',x:a,y,width:.613,height:h,lights:2,rows:4,sill:false})
      if(j)f.box(a-.331,y,.021,.097,h+.071,.099,paint)
    }
    for(const k of D){
      f.box(x+k*w/2,y,.009,.069,h+.064,.081,paint)
      f.box(x,y+k*h/2,.008,w+.054,.049,.074,paint)
    }
    brickHead(f,x,y+h/2+.017,w,wall)
    f.box(x,y-h/2-.071,.044,w+.194,.113,.207,blue)
    f.box(x,y-h/2-.021,.094,w+.201,.044,.141,blue,0,0,.235)
  }
  const belt=perimeter([rear,left,front],{closed:false})
  belt.moulding({y:.081,colour:wall,profile:[[-.016,-.328],[.023,-.328],[.023,.093],[-.016,.116]]})
  belt.moulding({y:3.139,colour:blue,profile:[[-.011,-.038],[.031,-.038],[.031,.038],[-.011,.038]]})
  belt.moulding({y:3.224,colour:wall,profile:[[-.011,-.036],[.046,-.036],[.046,.023],[-.011,.043]]})
  for(const [f,span] of [[front,width],[left,depth],[rear,width]]){
    for(const [y,h] of [[1.682,1.791],[4.836,1.707]]){
      if(f===left)for(const x of [-1.981,1.981])group(f,x,3,y,h)
      else for(const x of [-5.816,-2.922,.081,2.873,5.858]){
        if(y<2&&x===.081)continue
        group(f,x,x===.081?1:2,y,h)
      }
    }
    const w=f===left?span:span-gable,x=f===left?0:(f===front?1:-1)*gable/2
    eavesGutter(f,w,eaves-.067,.158,x)
    fallPipe(f,f===left?0:x+(f===front?1:-1)*1.372,eaves-.067,.052)
  }
  for(const f of [front,rear]){
    const sill=gradedSill(f,.081,1.54,.123)
    f.door({id:'door',x:.081,sill,width:1.342,height:2.277,paired:true,kind:'panelled',trim:paint,paint})
    f.box(.081,sill-.108,.179,1.676,.209,.629,sand)
    f.box(.081,2.767,.411,1.985,.122,1.202,cover,0,0,.509)
    f.box(.081,2.431,.937,2.014,.118,.083,paint)
    for(const k of D){
      const x=.081+k*.818
      f.beam(x,1.934,.038,x,2.393,.816,.104,paint)
      f.beam(x,2.998,.038,x,2.433,.943,.106,paint)
    }
  }
}
// Brick screen with blue saddle coping on Canal Street (2022 panorama).
// The 1910 garden planting, railings and west gate leaves are estimates.
// Keep the two canal approaches and a separate path to the vestry open.
function churchyard(s,m){
  const wall=material('brick','#93573f'),cap=material('brick','#604e46')
  const flags=[material('ashlar','#b8a17f'),material('ashlar','#b49d7c')]
  function plot(x,z,a=0){return range(s,m,x,z,a)}
  function screen(x,z,a,w,h){
    const row=plot(x,z,a)
    row.box(0,h/2-.421,0,w,h+.842,.31,wall)
    row.box(0,h-.065,0,w+.012,.074,.348,cap)
    const n=Math.ceil(w/.114)
    for(let i=0;i<n;i++)for(const k of D)
      row.box(w*((i+.5)/n-.5),h+.047,k*.089,w/n-.006,.099,.202,cap,0,0,k*.338)
    row.block(0,0,w,.312)
  }
  screen(18.976,2.874,pi/2,16.486,2.161)
  screen(14.858,11.122,0,8.486,2.161)
  screen(-11.381,-12.5,0,28.438,1.482)
  screen(2.838,-11.791,pi/2,1.422,1.482)
  function rail(x,z,a,w,hand,leaf){
    const row=plot(x,z,a)
    row.box(0,-.139,0,w,.871,.237,wall)
    row.box(0,.338,0,w,.088,.297,cap)
    row.block(0,0,w,.237)
    gardenIron(row,{width:w,hand,bed:.382,top:1.116,leaf})
    if(leaf)row.obstacle(hand*w/2,-leaf/2, .122,leaf)
  }
  rail(-25.6,-10.81,-pi/2,3.38,1,1.523)
  rail(-25.6,0,-pi/2,11.86,1,1.523)
  rail(-25.6,13.33,-pi/2,8.324,-1,1.523)
  rail(-23.512,17.5,0,4.196,1,1.462)
  rail(-11.944,17.5,0,12.288,-1,1.462)
  rail(-2.168,17.5,0,1.262,-1)
  function walk(x,z,angle,w,d){
    const n=Math.round(d/.562),cols=Math.ceil(w/.699)
    for(let i=0;i<n;i++){
      const t=d*((i+.5)/n-.5),row=plot(x+t*Math.sin(angle),z+t*Math.cos(angle),angle)
      for(let j=0;j<cols;j++){
        const u=w*((j+.5)/cols-.5)
        row.box(u,-.036,0,w/cols-.006,.156,d/n-.007,flags[(i+j)%2])
      }
      for(const k of D)row.box(k*(w/2+.039),-.024,0,.074,.151,d/n-.003,cap)
    }
  }
  for(const k of D)walk(-24.668,k*7.526,pi/2,2.359,2.51)
  walk(-19.751,13.813,0,2.151,7.924)
  walk(-4.302,15.067,0,1.771,5.443)
  walk(-2.444,13.218,pi/2,1.741,1.934)
  walk(-11.292,11.812,pi/2,1.077,14.595)
  for(const [x,z,h,species] of [[-22.65,14.699,6.36,'lime'],[-14.74,15.968,4.427,'maple']])
    standard(s,...m.point(x,z),h,species,{spread:.835})
  for(const [x,z,w,d] of [[-11.93,14.92,12.102,4.615],[-10.861,10.381,13.785,.876],[-2.438,15.689,1.322,2.466]]){
    const row=plot(x,z)
    row.box(0,-.076,0,w,.198,d,d<1?'#6d553b':'#727740')
    for(const k of D)row.box(0,-.022,k*d/2,w,.143,.069,wall)
  }
  for(const [x,z,h] of [[-16.546,10.397,1.14],[-12.664,10.417,.689],[-11.032,10.479,1.034],
    [-7.287,10.372,.82],[-5.48,10.438,.861],[-2.46,16.673,1.587],[-2.406,15.389,1.374],
    [-6.93,16.58,.834],[-7.93,16.64,1.111],[-17.564,13.876,.726],[-17.583,15.278,.952]])
    shrub(s,...m.point(x,z),h)
}
// Jericho Study, Appendix 1, OS 1876 and 1899. School Court and
// Baptist Chapel histories, Jericho Online. Compare Earth L21 obliques
// with EA DSM. The infill behind the former schools is later.
function schools(s){
  const m=face(s,-402,-348,.67),red='#a05d46'
  const plot=(x,z,yaw=0)=>range(s,m,x,z,yaw)
  function hall(f,w,d,h,r,c=red){
    base(face(f,0,-d/2),w,d,h,c,'brick')
    pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,r,slate,c)
    for(const k of D){
      f.beam(k*w/2,h,.154,0,h+r,.154,.21,trim)
      const a=face(f,k*w/2,-d/2,k*pi/2)
      const n=Math.round(d/3.35)
      for(let i=0;i<n;i++){
        const x=d*((i+.5)/n-.5)
        sash(a,x,h*.58,1.59,h*.54)
        a.box(x,h*.88,.12,2.04,.16,.43,trim)
      }
    }
  }
  function lights(f,y,h){
    for(let i=-1;i<=1;i++){
      const extra=i?0:.62
      opening(f,1.01*i,y+extra/2,.76,h+extra,pane,trim)
      f.box(1.01*i,y,.216,.826,.085,.109,trim)
    }
  }
  // G.E. Street, 1856. NHLE 1369374. Earth L21 321:17 and 0:90
  // show three narrow gables breaking a single long slate roof.
  // The yard openings and the tracery are approximate.
  const boys=plot(-19.78,30.53,.021)
  base(face(boys,0,-3.79),32.04,7.58,4.26,cream,'rubble')
  pitch(boys,0,4.26,-3.79,32.04,7.58,4.45,slate,cream)
  for(const t of D){
    const wall=t>0?boys:face(boys,0,-7.58,pi)
    wall.box(0,3.96,.124,32.05,.16,.32,trim)
    // The west return takes the last 2½ m of the courtyard elevation.
    const gables=t>0?[-12.91,.22,12.67]:[-12.27,-7.98,-3.88,.18,6.36,11.5]
    for(const x of gables){
      const a=face(wall,x,.11)
      a.box(0,4.61,-.58,3.24,1.71,1.53,cream)
      pitch(face(a,0,-1.36,pi/2),0,5.46,0,3.09,3.24,2.53,slate,cream)
      const tracery=face(a,0,.185)
      for(const j of D)tracery.beam(j*1.68,5.43,.085,0,8.1,.085,.165,trim)
      for(let i=-1;i<=1;i++){
        opening(tracery,i*.72,4.93,.53,1.55,pane,trim)
        tracery.cyl(i*.58,i?6.23:6.86,.072,.193,.193,.15,pane,9,0,pi/2)
      }
    }
    const bays=t>0?[-12.91,-8.68,-4.51,4.51,8.68,12.67]:[-12.27,-7.98,-3.88,3.46,7.44,11.5]
    for(const x of bays)lights(face(wall,x,0),1.86,1.45)
    opening(wall,0,1.12,2.12,2.3,oak,trim)
    for(const j of D)wall.beam(j*1.28,2.28,.27,0,3.84,.27,.211,sand)
    wall.box(0,1.46,.31,.062,3.01,.095,iron)
  }
  // Former school quadrangles with a gate in the Cardigan Street wall.
  for(const [x,z,a,w,d,h] of [
    [-36.39,22.93,0,6.14,19.29,4.84],[-33.86,-20.91,pi,11.58,15.07,5.31],
    [-27.98,-17.61,-pi/2,6.49,13.66,4.87],[-10.34,-35.09,pi,7.91,32.14,5.27]
  ]){
    const g=plot(x,z,a)
    hall(g,w,d,h,2.82)
    lights(g,3.32,2.43)
    stack(g,w*.33,h+1.62,-d*.59,2,red)
  }
  const fence=plot(0,0)
  for(const [a,b] of [[-40,-30],[-26.8,-14.19]])boundary(fence,a,-34.4,b,-34.4,1.72)
  for(const x of [-30,-26.8]){
    fence.box(x,.99,-34.4,.63,2.78,.63,red)
    fence.box(x,2.44,-34.4,.78,.17,.78,trim)
  }
  boundary(fence,-6.4,-4,-6.4,21.8,1.78)
  // Albert Street chapel (1881), western gable and adjacent return.
  // The side range and the arrangement of the doors are conjectural.
  const chapel=plot(39.58,-13.24,-pi/2)
  hall(chapel,6.52,14.67,5.64,2.97)
  for(const k of D){
    opening(chapel,k*1.37,3.39,1.13,3.21,pane,trim)
    chapel.box(k*1.37,3.49,.24,.098,3.51,.117,pale)
    chapel.box(k*2.94,2.69,.119,.58,5.91,.62,red)
  }
  for(const [r,z,c] of [[.84,.146,cream],[.63,.26,pane]])chapel.cyl(0,6.44,z,r,r,.173,c,19,0,pi/2)
  door(chapel,0,1.19,2.22)
  const side=plot(39.58,-18.87,-pi/2)
  hall(side,4.72,10.44,3.93,1.81)
  opening(side,0,1.29,1.64,2.66,oak,trim)
}
function works(s){
  function plot(x,z,a=0){return placed(s.level(x,z),x,z,a,0)}
  function shop(x,z,w,d,h,r,a=0,office=false){
    shed(plot(x,z,a),w,d,h,r,office)
  }
  function shed(f,w,d,h,r,office=false){
    base(f,w,d,h,office?'#a75f47':'#935a46','brick')
    roof(f,w,d,h,r,office?slate:'#594c45',band)
    for(const k of D){
      const wall=placed(f,0,k*d/2,k===1?0:pi,0)
      const n=Math.max(2,Math.round(w/4))
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(i===0){
          wall.box(u,1.56,.12,2.68,3.24,.3,'#494238')
          for(const t of D)wall.beam(u+t*1.23,.18,.303,u,3.01,.303,.119,'#706354')
        }else opening(wall,u,office?2.01:h*.55,1.71,office?1.67:2.25,pane,band)
        if(office)opening(wall,u,5.23,1.53,1.73,pane,band)
      }
      const end=placed(f,k*w/2,0,k*pi/2,0)
      opening(end,0,h-.7,Math.min(d*.57,3.5),1.79,pane,band)
      for(let i=-1;i<=1;i++)end.box(i*.46,h-.36,.185,.067,2.24,.086,sand)
      if(!office&&w>16){
        f.box(0,h+r+.22,0,w*.76,.86,1.27,pane)
        f.box(0,h+r+.71,0,w*.79,.18,1.71,slate)
      }
    }
  }
  // Iron and brass shops between canal and St Sepulchre's cemetery.
  shop(-551.74,-748.92,44.93,10.18,7.12,2.56,-.024,true)
  shop(-518.87,-744.81,20.97,5.96,5.44,1.92,-.024)
  shop(-526.99,-759.31,10.88,11.7,6.88,2.85,-.2,true)
  // The three parallel shops address the quay. The form of the
  // timber sliding doors and the lower lights is conjectural.
  const sheds=plot(-554.91,-726.14,.014)
  for(let i=0;i<3;i++){
    const shopfront=face(sheds,0,(i-1)*8.34)
    shed(shopfront,36.43,8.32,7.55,2.43)
    // OS Jericho, Eagle Ironworks. Continue the plinth down the
    // falling east end of the quay without tilting the roof trusses.
    shopfront.box(0,-2,0,36.42,2,8.31,'#744737')
    const a=face(shopfront,-18.215,0,-pi/2)
    a.box(0,1.23,.088,3.88,5.88,.21,'#201f1e')
    a.box(0,4.34,.31,7.52,.19,.28,iron)
    for(const k of D){
      const x=k*(i===1?1.29:.942)
      a.box(x,1.18,.224,1.82,5.73,.23,'#534035')
      for(let j=-2;j<=2;j++)a.box(x+j*.36,1.21,.363,.047,5.67,.054,'#43362e')
      for(const y of [.34,2.01,3.81])a.box(x,y,.39,1.85,.142,.137,oak)
      for(const t of D){
        a.box(x+t*.63,4.04,.434,.093,.71,.081,iron)
        a.beam(x-.84,2.01,.402,x+.84,2.01+t*1.72,.402,.14,oak)
      }
      opening(a,k*2.97,2.43,1.23,1.87,pane,band)
      for(const j of D)a.box(k*2.97+j*.188,2.54,.212,.056,2.19,.071,iron)
      for(const j of [-1,0,1])a.box(k*2.97,2.56+j*.49,.211,1.22,.056,.077,iron)
    }
  }
  shop(-539.44,-712.21,28.78,10.34,6.89,2.46,.502)
  shop(-523.24,-722.3,18.91,7.43,5.32,1.84,.49)
  shop(-488.09,-742.42,42.43,10.57,7.73,3.04,.545)
  shop(-481.19,-756.96,19.55,8.54,6.11,2.55,.703)
  shop(-552.22,-697.09,11.16,5.14,4.63,1.44,.51)
  shop(-558.32,-677.93,14.42,5.28,4.49,1.68,-1.462)
  shop(-565.51,-680.26,7.76,8.65,4.64,2.39,-.076)
  for(const [x,z,h] of [[-530,-735,24.42],[-504,-750,18.49]]){
    const a=plot(x,z)
    base(a,3.39,3.39,4.13,'#7d503c','brick')
    a.cyl(0,h/2,0,.88,1.51,h,'#894e39',12)
    for(const y of [h-.83,h-.33,h])a.cyl(0,y,0,1.07,1.07,.25,'#5c4034',12)
  }
  const board=face(sheds,-18.215,0,-pi/2)
  board.sign('W. LUCY  &  CO.    •    EAGLE  FOUNDRY',0,5.19,.52,15.46,1.08,'#362e24','#eadbb5')
}
export function barnabas(s){
  districtPlan(s,'west/barnabas',drawDistrict)
  schoolStreets(s)
}

export function drawDistrict(s){
  const plot=face(s.level(-505,-340),-505.38,-339.73,.714)
  church(plot)
  churchyard(s,plot)
  schools(s)
  works(s)
}
