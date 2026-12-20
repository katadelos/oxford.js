import {range,lancet} from './collegeGothic.js'
import {swithun,streetGate} from '../survey/eastSurvey.js'
import {building} from '../architecture/building.js'
import {material,masonry} from '../architecture/materials.js'
import {portals} from '../architecture/portal.js'
import {facingDepth} from '../core/facade.js'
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

function stonework(b,d,h,r,c=stone){
  masonry(b,0,h/2-.69,-d/2,b.w,h+1.38,d,c,0,'ashlar')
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

// A shallow projecting dressed stone frame takes the cut. Keep the slate
// pitches and the triangular backing behind the glazing, also on dormers.
function gableLight(model,f,id,x,y,w,h,n){
  if(!model)return light(f,x,y,w,h,n)
  const plane=face(f,x,facingDepth+.016)
  const reveal=model.elevation(id,plane,{width:w+.23,base:y-h/2-.09,top:y+h/2+.1,wall:dress,skin:true})
  light(reveal,0,y,w,h,n,'light')
}

function crossGable(f,x,y,w,h,d,c){
  const g=face(f,x,.12)
  pitch(face(g,0,-d/2,R),0,y,0,d,w,h,slate,c)
  for(const k of sides)g.beam(k*(w/2+.08),y,.085,0,y+h+.08,.085,.158,trim)
  return g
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
  masonry(b,0,16.3,0,w,34.5,w,stone,0,'ashlar')
  b.block(0,0,w,w)
  const courses=[.54,10.06,17.17,24.29,29.86,33.14,33.59]
  for(const y of courses){
    if(y===29.86)continue
    b.box(0,y-.146,0,w+.22,.132,w+.22,grey)
    b.box(0,y,0,w+.449,.191,w+.449,pale)
  }
  b.box(0,33.68,0,w,.13,w,slate)
  function spire(f,x,z,base,h,r){
    const s=face(f,x,z)
    s.cyl(0,base+.23*h,0,r*.92,r,h*.46,ash,8,0,0,pi/8)
    for(const u of [.035,.399,.45])s.cyl(0,base+h*u,0,r*1.13,r*1.13,.142,trim,8,0,0,pi/8)
    s.cyl(0,base+h*.717,0,0,r*1.056,h*.543,stone,8,0,0,pi/8)
    for(let j=0;j<4;j++){
      const g=face(s,0,0,j*R)
      g.box(0,base+h*.215,.879*r,.56*r,h*.276,.088,shadow)
      for(const k of sides)g.box(k*r*.314,base+h*.219,.913*r,.079,h*.34,.089,trim)
      g.beam(0,base+h*.983,0,0,base+h*.447,r*1.02,.098,pale)
      for(let i=1;i<8;i++)g.ball(0,base+h*(.452+i*.064),r*(1.05-i*.116),.124,.099,.132,trim)
    }
    s.ball(0,base+h,0,.14,.157,.14,cream)
    s.cyl(0,base+h+.427,0,.034,.034,.92,iron,6)
    s.box(.176,base+h+.651,0,.392,.211,.042,gilt)
  }
  for(let j=0;j<4;j++){
    const f=model.elevation(['front','east','rear','west'][j],face(face(b,0,0,j*R),0,w/2),{top:35.91})
    for(const [i,y] of [5.68,10.89,18.11].entries()){
      if(y<6&&j%2===1)continue
      f.opening({id:'lancet-'+(i+1),kind:'tracery',x:0,y:y+1.69,width:1.48,height:3.38,
        lights:2,rise:1.04,rows:9,pattern:'panel'})
      arch(f,0,y+2.34,.994,1.235,.237,.137,ash)
      for(const k of sides)f.box(k*.946,y+2.28,.203,.226,.245,.324,trim)
    }
    f.box(0,28.98,.195,.358,9.11,.477,pale)
    for(const k of sides){
      const u=k*1.919
      f.part(k<0?'left-louvres':'right-louvres',{kind:'louvres',x:u,y:28.66,width:2.54,height:7.34,lights:4,rise:1.655})
      lancet(f,u,24.99,2.54,7.34,4,1.655,true)
      arch(f,u,30.675,1.514,1.856,.272,.139,pale)
      // The louvre already carries the four-light stone mullions.
      for(const y of [27.22,29.92])f.box(u,y,.21,2.61,.161,.241,pale)
      for(let i=-1;i<=1;i++){
        const t=u+i*.635
        for(const l of sides)f.beam(t,30.67,.246,t+l*.303,31.18,.246,.085,pale)
      }
      f.box(u,24.83,.24,3.03,.218,.624,trim)
      f.box(u,33.83,.118,3.32,.411,.46,ash)
      f.box(u,35.13,.118,3.32,.201,.48,pale)
      for(let i=-3;i<=3;i++){
        f.box(u+i*.5,34.535,.117,.138,1.117,.208,pale)
        f.box(u+i*.5,35.51,.117,.291,.658,.376,stone)
        f.box(u+i*.5,35.84,.117,.356,.119,.432,trim)
      }
    }
    for(let i=-8;i<=8;i++)f.box(i*.482,33.378,.284,.223,.315,.279,shadow)
    spire(f,0,.178,33.58,6.82,.45)
    const x=4.16
    f.cyl(x,16.79,-.464,.897,1.002,35.36,ash,8,0,0,pi/8)
    for(const y of courses){
      f.cyl(x,y-.12,-.464,1.05,1.05,.144,grey,8,0,0,pi/8)
      f.cyl(x,y,-.464,1.1,1.1,.155,trim,8,0,0,pi/8)
    }
    spire(f,x,-.464,33.59,9.45,.973)
  }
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
  const street=model.elevation('front',gate,{top:6.5})
  const court=model.elevation('rear',face(gate,0,-depth,pi),{top:6.5})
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
  for(const f of [street,court]){
    for(const k of sides){
      const x=k*2.61
      f.box(x,2.09,.169,.888,5.27,.65,stone)
      for(const y of [.32,.852,4.83])f.box(x,y,.247,1.042,.211,.794,trim)
      f.box(x,3.37,.474,.651,1.269,.148,grey)
      f.box(x,2.69,.621,.661,.148,.561,pale)
      f.cyl(x,3.119,.678,.119,.236,.79,cream,8)
      f.ball(x,3.651,.687,.136,.171,.132,trim)
      for(const t of sides){
        f.beam(x+.138*t,3.4,.758,x+.064*t,3.055,.841,.079,trim)
        f.beam(x,4.255,.953,x+.31*t,3.935,.953,.076,pale)
      }
      f.cyl(x,4.273,.71,0,.484,.741,pale,6)
      f.ball(x,4.671,.699,.094,.141,.093,cream)
      for(const t of sides)f.cyl(x+.293*t,3.32,.806,.048,.048,1.285,trim,6)
    }
    f.box(0,4.775,.099,4.48,.178,.43,pale)
    for(let j=-3;j<=3;j++){
      const x=.614*j,h=j===0?1.475:j%2?1.04:.57
      f.box(x,4.745+h/2,.112,.631,h,.53,ash)
      f.box(x,4.759+h,.116,.739,.127,.629,pale)
      f.box(x,4.74+h*.51,.398,.499,h*.812,.052,shadow)
      if(j===0){
        f.cyl(0,5.217,.512,.103,.212,.706,cream,8)
        f.ball(0,5.731,.517,.136,.181,.145,cream)
        for(const k of sides)f.box(k*.264,5.49,.481,.082,1.351,.197,trim)
      }else{
        f.ball(x,4.731+h*.46,.446,.208,.268*h,.081,pale)
        for(const k of sides)f.beam(x,4.745+h*.896,.474,x+k*.206,4.745+h*.633,.474,.073,trim)
      }
    }
  }
  // Short iron screen up to the west gable of the lodge.
  gate.box(3.728,.198,-.28,1.46,1.54,.56,stone)
  gate.box(3.728,1.02,-.28,1.46,.193,.654,trim)
  gate.block(3.728,-.28,1.46,.56)
  for(let i=0;i<9;i++){
    const x=3.17+.15*i
    gate.box(x,1.9,-.28,.042,1.78,.046,iron)
    gate.cyl(x,2.84,-.28,.01,.071,.218,iron,5)
  }
  for(const y of [1.21,2.56])gate.box(3.764,y,-.287,1.424,.068,.074,iron)
}

function streetRange(){
  // The lodge door is in the first bay, below the first of the chimney
  // groups. The gabled dormers sit behind a continuous crenellated screen.
  function wing(x,X,start,end,n,west){
    const f=range(streetGate,(x+X)/2,(start+end)/2,Math.hypot(X-x,end-start),-Math.atan2(end-start,X-x))
    const rear=stonework(f,6.09,7.37,2.84,pale),step=f.w/n
    const name=west?'west':'east'
    const model=highRange(f,'high-street/'+name,6.09,7.37,2.84,pale,{bays:n,storeys:2})
    for(const [side,plane] of [['front',f],['rear',rear]]){
      const b=model.elevation(side,plane)
      for(const y of [3.55,6.39,7.1])b.box(0,y,.064,f.w,.168,.318,trim)
      const count=n*3
      for(let j=0;j<count;j++){
        // The middle merlon gives way to the dormer sill.
        if(j%3===1&&(!west||![1,3,10].includes((j-1)/3)))continue
        const u=(j+.5-count/2)*f.w/count
        b.box(u,7.58,.051,f.w/count*.534,.68,.396,pale)
        b.box(u,7.975,.053,f.w/count*.573,.117,.448,shadow)
      }
      for(let i=0;i<n;i++){
        const u=step*(i+.5-n/2)
        const bay='bay-'+(i+1)
        if(west&&side==='front'&&!i){
          b.door({id:'lodge',x:u,width:1.16,height:2.09,sill:.1,kind:'boarded',paint:oak,trim:dress,
            fanlight:'round',fanHeight:.622})
          for(const k of sides)b.box(u+k*.643,2.87,.206,.154,.655,.329,pale)
          b.box(u,3.015,.142,1.762,.313,.292,ash)
          arch(b,u,2.19,.687,.622,.276,.148)
          for(const k of sides)b.box(u+k*.662,1.055,.248,.148,2.369,.243,trim)
        }else light(b,u,2.12,1.417,1.295,2,bay+'-ground')
        light(b,u,4.991,1.537,1.78,2,bay+'-first')
        if(!west||![1,3,10].includes(i)){
          const dormer=crossGable(b,u,7.32,2.04,1.79,2.77,ash)
          gableLight(model,dormer,side+'-dormer-'+(i+1),0,7.991,.927,.818,2)
        }
        b.box(u,6.599,.279,.21,.241,.605,shadow)
        if(i%2===0){
          b.cyl(u-step*.449,3.36,.204,.067,.067,6.64,iron,6)
          b.cyl(u-step*.449,6.527,.204,.197,.118,.344,iron,6)
        }
      }
    }
    for(const i of west?[1,3,10]:[1])hearth(f,step*(i+.5-n/2),-1.981,9.51,3)
    const g=model.elevation(name,face(f,(west?-1:1)*f.w/2,-3.045,west?-R:R),{width:6.09})
    for(const y of [3.55,6.39])g.box(0,y,.049,6.11,.163,.307,trim)
    light(g,0,4.92,3.18,1.77,4,'first')
    gableLight(model,g,name+'-gable',0,7.883,1.645,1.599,3)
    for(const k of sides)g.beam(k*3.114,7.35,.118,0,10.303,.118,.186,trim)
    g.box(0,10.548,0,.136,.807,.153,stone)
    g.box(0,10.66,0,.517,.144,.163,stone)
  }
  wing(-52.82,-3.09,3.14,4.63,13,true)
  wing(5.92,18.23,4.61,4.68,4,false)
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
  const storage=stonework(sheds,6.63,3.41,2.12)
  for(let j=-2;j<3;j++){
    door(storage,j*3.26,1.89,2.57)
    sheds.box(j*3.26,2.59,.086,1.09,.49,.162,grey)
    for(const t of sides)sheds.box(j*3.26,2.59+.094*t,.18,1.14,.061,.068,iron)
  }
  const coal=range(streetGate,41.98,-13.28,6.37,-R+.227)
  stonework(coal,4.2,3.41,1.57)
  door(coal,0,1.57,2.37)
}

function oriel(f,x,base,model,id){
  const b=face(f,x,0),r=1.337,d=r*Math.cos(pi/8),w=2*r*Math.sin(pi/8)
  b.cyl(0,base-.391,0,1.398,.473,.944,stone,8,0,0,pi/8)
  // Cut the three outward facets without leaving a solid octagon in
  // front of the glass. The two short returns butt against the wall.
  const core=model?(d-facingDepth)/Math.cos(pi/8):r
  b.cyl(0,base+2.47,0,core,core,5.103,ash,8,0,0,pi/8)
  if(model){
    f.part(id,{kind:'oriel',x,y:base+2.47,width:2*d,height:5.103,projection:d,lights:3,storeys:2})
    for(const k of sides)b.box(k*(d-facingDepth/2),base+2.47,w/4,facingDepth,5.103,w/2,ashlar(ash))
  }
  for(const y of [0,2.41,4.84,5.22])b.cyl(0,base+y,0,1.424,1.424,.213,trim,8,0,0,pi/8)
  for(const j of [-1,0,1]){
    const plane=face(face(b,0,0,j*pi/4),0,d)
    const panel=model?model.elevation(id+'-'+(j+2),plane,
      {width:w,base:base-.0815,top:base+5.0215,skin:true,wall:ashlar(ash)}):plane
    for(const [i,y] of [1.23,3.63].entries()){
      if(model)panel.opening({id:i?'upper':'lower',x:0,y:base+y,kind:'square',width:.759,height:1.93,
        lights:1,bars:0,rows:6,trim:dress})
      else light(panel,0,base+y,.759,1.93,1)
    }
  }
  b.cyl(0,base+5.49,0,1.153,1.384,.42,slate,8,0,0,pi/8)
}

// St Swithun’s ranges. Earth plan and 301°/111° obliques at 996,241.
// Keep the school yard on the unfinished west side. Alternate paired
// rooms with the narrow stair gables. Rear partitions are interpreted.
function swithuns(g){
  const span=range.bind(null,swithun)
  function rooms(f,widths,stairs,bays=[],d=10.14,model){
    const rear=stonework(f,d,9.12,4.36,tawny)
    const unit=f.w/widths.reduce((a,b)=>a+b)
    for(const [plane,k] of [[f,1],[rear,-1]]){
      const name=k>0?'front':'rear',side=model?model.elevation(name,plane):plane
      for(const y of [4.38,8.34,8.97])side.box(0,y,.032,f.w,.161,.346,y===4.38?grey:pale)
      let edge=-f.w/2
      widths.forEach((scale,i)=>{
        const width=unit*scale,x=(edge+width/2)*k,stair=stairs.includes(i)
        const bay='bay-'+(i+1),upper=name+'-gable-'+(i+1)
        if(stair){
          if(model)side.door({id:bay+'-stair',x,width:1.34,height:2.39,sill:.1,
            paint:oak,trim:dress,kind:'boarded',fanlight:'round',fanHeight:.56})
          else door(side,x,1.34,2.61)
          arch(side,x,2.49,.873,.78,.244,.168)
        }
        for(const t of sides){
          const id=bay+(t<0?'-left':'-right')
          if(stair)light(side,x+t*1.38,2.37,.56,1.28,1,id)
          else light(side,x+t*width*.22,2.16,1.61,1.93,3,id)
        }
        const rise=stair?2.01:3.67
        const gable=crossGable(side,x,9.12,width*.94,rise,4.93,tawny)
        if(bays.includes(i)&&k>0){
          oriel(side,x,5.06,model,bay+'-oriel')
        }else{
          light(side,x,6.43,stair?1.48:2.61,2.18,stair?2:4,bay+'-first')
          if(!stair)gableLight(model,gable,upper,0,10.28,1.93,1.526,3)
        }
        if(stair)gableLight(model,gable,upper,0,9.634,.666,.764,1)
        else if(k>0)hearth(f,x+width*.41,-d*.49,13.02,3)
        if(i>0)side.cyl(k*edge,4.55,.212,.076,.076,9.115,iron,6)
        edge+=width
      })
    }
    return rear
  }

  const south=span(30.14,.42,54.93)
  const widths=[7,4,7,8,4,7,4,7,8],stairs=[1,4,6],bays=[0,3,5,8]
  const model=highRange(south,'st-swithuns/south',10.14,9.12,4.36,tawny,{widths,stairs,bays})
  rooms(south,widths,stairs,bays,10.14,model)
  const end=model.elevation('east',face(south,south.w/2,-5.07,R),{width:10.14})
  for(const y of [.51,4.38,8.34])end.box(0,y,.054,10.14,.179,.424,pale)
  for(const t of sides){
    const id=t<0?'left':'right'
    light(end,t*2.16,2.23,2.58,1.787,4,id+'-ground')
    light(end,t*2.16,6.51,2.58,1.787,4,id+'-first')
    gableLight(model,end,'east-'+id,2.16*t,9.59,2.46,1.787,4)
    end.beam(t*5.1,9.12,.151,0,13.57,.151,.17,trim)
  }
  gableLight(model,end,'east-gable',0,11.61,1.45,1.247,2)
  rooms(span(12.37,-19.29,19.92,R),[7,4,7],[1],[2])
  rooms(span(12.37,-55.79,30.51,R),[8,4,7,4,8],[1,3],[0,2])
  rooms(span(-11.18,-68.51,47.39),[7,4,7,7,4,7,7],[1,4],[0,5],9.72)

  const gate=span(12.37,-34.82,11.55,R)
  passage(gate,10.14,9.17,1.688,2.315,1.255,tawny)
  pitch(gate,0,9.17,-5.07,11.58,10.14,4.36,slate,tawny)
  for(const side of [gate,face(gate,0,-10.14,pi)]){
    for(const y of [4.38,8.34,8.97])side.box(0,y,.027,11.56,.157,.332,pale)
    for(const k of sides){
      light(side,k*3.86,2.29,1.85,1.761,3)
      light(side,k*3.86,6.39,1.61,2.16,3)
    }
    arch(side,0,2.315,1.936,1.491,.231,.153,pale)
    crossGable(side,0,9.17,7.43,3.93,5.477,tawny)
    oriel(side,0,4.93)
  }
  surface(g,...swithun(-10,-43.41),21.76,40.25,.314,.067,'#728045')
}

export function magdalenStreet(g){
  streetRange()
  greatTower()
  gateway()
  swithuns(g)
}
