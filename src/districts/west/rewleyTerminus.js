import * as T from 'three'
import {placed,retain} from '../../core/placement.js'
import {gradeTerrain} from '../../landscape/terrain.js'
import {grid} from '../../survey/southRoads.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,sides,pi,stack,pitch} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hip} from '../../architecture/hipped.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {glazing} from '../../architecture/glasshouse.js'
import {section} from '../../architecture/profiles.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'

// Oxford Archaeology, From Studium to Station (2007), pp 68–80, 88–92,
// figs 29, 31–32, 36, 38–40 and plates 14–19, 23. After the July 1906
// renewal. The 25-inch Jericho inset is later (LMS): use the two south
// corners of the canopy and check the far gable centre (-425.7,137.4).
const source='OA From Studium to Station pp 68–80, 88–92, figs 29–32, 36, 38–40. Taunt POX0000485/6 (1914)'
const site={period:1907,source,inferred:'Original iron sizes and transverse roof spacing. Colours, York paving joints and seating inferred.'}
const a=-371.35,b=223.5,yaw=.563,C=Math.cos(yaw),S=Math.sin(yaw),level=-6.19
const bay=7.32,light=bay/3,length=14*bay,eave=5.45,post=4.52
const island=.343,rail=island-.914,edge=3.48,axis=5.12,stop=34.4
const iron='#364441',metal='#525b55',cream='#e6d8b9',pale='#d5c7a6',paint='#4d6559'
const wood='#704b32',timber='#614133',slate='#555454',ash='#b4a58b',stone='#bcb09a',brass='#b69656'
const runout=10,fall=.713
const opal={gas:'#ffe5ac'}
const clamp=t=>Math.min(1,Math.max(0,t))
const ramp=d=>island*clamp((d-22)/(stop-22))
const porch=d=>-.254*clamp((bay-d)/bay)

// 1906 incline up from the flags to an island three feet above the rails.
// Modern DTM rises through the old track bed. Confine the cut to the
// station, tapering out along the two running lines beyond the last truss.
export function gradeRewley(){
  gradeTerrain(-457,98,-357,232,(x,z,h)=>{
    const [u,v]=grid(x,z),side=Math.abs((u-a)*C-(v-b)*S),d=(a-u)*S+(b-v)*C
    const cut=level-.19-.65*clamp((d-20)/11)
    const blend=clamp(Math.max((side-8)/6,(3-d)/6,(d-length-2)/23))
    return h+(Math.min(h,cut)-h)*(1-blend)
  })
}

export function rewleyHeight(x,z,h){
  const u=Math.abs((x-a)*C-(z-b)*S),d=(a-x)*S+(b-z)*C
  if(u>bay||d<0)return h
  if(d>length){
    if(d>length+runout||u>edge-.39)return h
    return level+island-fall*(d-length)/runout
  }
  if(d<stop)return level+porch(d)+ramp(d)
  return level+(u<edge?island:rail)
}

// Fig 31. The four narrow fillets on the hollow downpipes give the
// bolted flanges a square seat. Arcade plinths alone have six faces.
function column(f,x,z,h,arcade=false){
  const bottom=z===0?porch(0):z< -30?rail-.28:-.22
  f.cyl(x,(bottom+h)/2,z,.102,.102,h-bottom,iron,10)
  if(z>=-3*bay){
    for(const t of [0,pi/2])f.box(x,(bottom+Math.min(post,h))/2,z,.058,Math.min(post,h)-bottom,.231,metal,t)
    f.cyl(x,bottom+.255,z,.175,.18,.51,iron,arcade?6:4,0,0,pi/4)
    const shoe=retain(f,'rewley/column-shoe')
    shoe.cyl(x,bottom+.53,z,.125,.184,.067,pale,arcade?6:4,0,0,pi/4)
    f.obstacle(x,z,.26,.26)
  }
  if(h>=post)f.box(x,post,z,.304,.092,.304,metal)
  f.box(x,h-.035,z,.261,.069,.261,metal)
  if(arcade){
    const bolts=retain(f,'rewley/flange')
    f.box(x,post-.21,z,.267,.4,.24,iron)
    for(const i of sides)for(const j of sides)
      bolts.cyl(x+.113*i,post+.066,z+.113*j,.026,.026,.044,brass,6)
  }
}

// A1/P1 and A2/P2, OA table 8 and pl 18. In a wide bay the two
// quarter circles never meet; the head runs straight between them.
function spandrel(f,wide){
  const x=0
  const r=1.11,gap=wide?light/2:0,span=gap+light/2
  const path=[],quad=mouldings(f,380),finish=new T.Color(pale)
  const rib=points=>section(points,[[-.036,-.051],[-.036,.051],[.036,.051],[.036,-.051],[-.036,-.051]],
    (...p)=>quad(finish,...p))
  for(const k of sides)for(let j=0;j<=10;j++){
    const angle=pi*(k===-1?j:10-j)/20
    if(k===1&&!gap&&j===0)continue
    path.push([x+k*(gap+r*Math.cos(angle)),post-r+Math.sin(angle)*r])
  }
  rib(path)
  for(const u of wide?[-gap,gap]:[0]){
    rib(Array.from({length:25},(_,i)=>[x+u+.397*Math.sin(pi*i/12),post+.459+.397*Math.cos(pi*i/12)]))
  }
  for(const k of sides){
    const angle=i=>k*(.6+1.8*pi*i/16)
    rib(Array.from({length:17},(_,i)=>[x+k*(span-.36)+.153*Math.sin(angle(i)),post-.206+.153*Math.cos(angle(i))]))
  }
}

function canopy(f,model){
  const front=model.elevation('front',f),narrow=[],wide=[]
  function cast(x,z,yaw,double){
    const panel=retain(face(f,x,z,yaw),'rewley/arch-casting'),span=double?light:light/2
    panel.box(0,post,0,2*span,.108,.144,iron)
    for(const u of double?[-light/2,light/2]:[0])panel.box(u,post+.07,0,.28,.083,.125,pale)
    for(const k of sides)panel.box(k*(span-.092),post-.75,0,.085,.79,.115,pale)
    const parts=double?wide:narrow
    parts.push({x,z,yaw})
  }
  for(const x of [-bay,-light,light,bay])column(f,x,0,eave)
  for(const x of [-2*light,0,2*light])cast(x,0,0,true)
  front.part('carriage-arch',{kind:'arch',x:0,y:4.33,z:0,width:4.88,height:2.42})
  front.box(0,4.99,.124,14.9,.858,.141,paint)
  front.sign('LONDON & NORTH WESTERN RAILWAY',0,4.99,.202,14.9,.858,paint,cream,0,{font:'grotesque'})
  front.box(0,5.45,.112,15.04,.127,.25,pale)
  for(const k of sides){
    const end=face(f,k*bay,-bay/2,k*pi/2)
    column(f,k*bay,-2*light,eave)
    cast(k*bay,-2.5*light,k*pi/2,false)
    cast(k*bay,-light,k*pi/2,true)
    end.box(0,4.99,.124,bay,.858,.141,paint)
    end.sign('L & N W  STATION',0,4.99,.201,bay,.858,paint,cream,0,{font:'grotesque'})
    end.box(0,5.45,.112,bay+.25,.127,.25,pale)
  }
  // The carriage arch is in front of six narrower openings. Leave the
  // middle pair open all the way to the booking hall, including collision.
  const entrance=model.elevation('entrance',face(f,0,-bay-.08),{skin:true,base:0,top:post})
  entrance.aperture({width:2*light,top:post})
  for(let i=-3;i<=3;i++){
    if(Math.abs(i)<3)column(f,i*light,-bay,eave)
    if(i<3)cast((i+.5)*light,-bay,0,false)
  }
  for(const k of sides){
    entrance.obstacle(k*2*light,-.085,2*light,.17)
    const x=k*1.5*light
    entrance.opening({id:'vestibule-'+k,kind:'fixed',x,y:1.76,width:1.45,height:1.89,lights:2,rows:2},()=>{
      const g=retain(face(entrance,x,0),'rewley/vestibule')
      clearPane(g,0,1.76,1.45,1.89)
      for(const j of [-1,0,1]){
        g.box(.701*j,1.76,-.081,.063,1.89,.169,paint)
        g.box(0,1.76+.918*j,-.085,1.45,.066,.169,paint)
      }
    })
    bench(face(entrance,k*2.5*light,-.166,pi))
  }
  repeatRelief(f,narrow,g=>spandrel(g,false))
  repeatRelief(f,wide,g=>spandrel(g,true))
  entrance.part('circle',{kind:'ironwork',x:light*1.5,y:4.41,z:.08,width:light,height:2.44})
}

// Six Pratt panels between the hollow posts. The 1888 intermediate
// trusses are deeper. Within the hall their fish-bellied side girders
// keep supports out of the paths past the waiting-room doors.
function truss(f,z,secondary,porchBay=false){
  const half=secondary&&z< -3*bay?7:bay-.1,step=half/3
  const h=i=>post-(secondary&&(!porchBay||Math.abs(i)<3)?.34:0)
  f.box(0,eave-.051,z,2*half,.102,.165,metal)
  for(let i=-3;i<=3;i++){
    const x=i*step
    f.box(x,(h(i)+eave)/2,z,.088,eave-h(i),.117,iron)
    if(i===3)break
    f.beam(x,h(i),z,x+step,h(i+1),z,.114,iron)
    f.beam(x,i<0?eave:h(i),z,x+step,i<0?h(i+1):eave,z,.056,metal)
  }
  if(secondary&&z< -3*bay)for(const k of sides){
    const x=k*7
    for(const u of sides)f.beam(x,rail-.18,z+.45*u,x,4.28,z+.081*u,.11,iron)
    const ties=retain(f,'rewley/rail-tie')
    for(let i=0;i<=3;i++)ties.box(x,.19+i*1.22,z,.158,.078,.91-.171*i,metal)
    f.beam(x,3.19,z,k*5.85,4.21,z,.087,iron)
  }
}

function frame(f){
  const roof=glazing(f,{paint:metal,pitch:.89,bay:1.83,lap:1.37})
  // Hips close each glazed ridge independently. Paxton gutters fall
  // to the outside, where the posts double as downpipes.
  function roofBay(z,w){
    const mid=z-w/2,hi=eave+w*.251,ridge=bay-w/2
    for(const k of sides){
      const y=mid+w*k/2
      roof.light([-k*bay,eave,y],[k*bay,eave,y],[k*ridge,hi,mid],[-k*ridge,hi,mid])
      roof.light([k*bay,eave,y],[k*bay,eave,mid-w*k/2],[k*ridge,hi,mid],[k*ridge,hi,mid])
    }
    roof.bar([-ridge,hi,mid],[ridge,hi,mid],.099)
  }
  roofBay(0,2*light)
  roofBay(-2*light,light)
  truss(f,-2*light,true,true)
  for(let j=1;j<=14;j++){
    const z=-j*bay
    // The first cross member is the six-panel circle casting.
    if(j>1)truss(f,z,false)
    for(const k of sides)column(f,k*bay,z,eave,j<=3)
    if(j===14)break
    truss(f,z-bay/2,true)
    roofBay(z,bay/2)
    roofBay(z-bay/2,bay/2)
    for(const k of sides){
      const n=face(f,k*bay,z-bay/2,k*pi/2)
      n.box(0,eave-.022,0,bay,.165,.189,metal)
      for(let i=0;i<3;i++){
        const x=(i-1.5)*light,y=j<3&&i!==0?post-.34:post,Y=j<3&&i!==2?post-.34:post
        n.beam(x,y,0,x+light,Y,0,.105,iron)
        if(i)n.box(x,(eave+y)/2,0,.091,eave-y,.105,iron)
        n.beam(x,y,0,x+light,eave,0,.062,iron)
        n.beam(x,eave,0,x+light,Y,0,.062,iron)
      }
      if(j<3)continue
      // W5 survives behind the low wings. Leave the high ventilation
      // panels open, following Taunt rather than later replacement walls.
      n.box(0,1.71,.116,bay,5.56,.15,j===3?pale:'#988975')
      for(const y of [.22,2.24,4.36])n.box(0,y,-.022,bay,.176,.155,iron)
      for(const i of [-1,0,1])n.box(i*light,1.71,.211,.117,5.56,.117,metal)
    }
  }
  for(const k of sides)f.obstacle(k*bay,-8.5*bay,.4,11*bay)
  f.box(0,eave,-bay,2*bay,.139,.22,iron)
  roof.finish()
}

function wing(f,k){
  const east=k>0,id=east?'east':'west'
  const x=1.5*bay*k,w=face(f,x,-bay)
  const wall=material('paint','#dbcfb3')
  const model=building(w,{...site,id:'rewley/'+id,width:bay,depth:2*bay,eaves:4.37,wall,
    roof:{kind:'hipped',rise:1.39}})
  w.block(0,-bay,bay,bay*2)
  w.box(0,1.81,-bay,bay-.32,5.12,bay*2-.32,wall)
  hip(face(w,0,-bay,pi/2),bay*2,bay,4.37,1.39,slate)
  w.box(0,4.29,-bay,bay+.31,.184,bay*2+.32,iron)
  w.box(0,4.33,-bay,bay+.37,.084,bay*2+.38,pale)
  const ridge=face(w,0,-bay,pi/2)
  for(let i=0;i<2;i++){
    const u=(i?1:-1)*2.15
    pitch(ridge,u,5.46,0,2.83,1.97,.41,'#97a3a0',iron)
    for(let j=-2;j<=2;j++)for(const side of sides)
      ridge.beam(u+j*.565,5.53,side,u+j*.565,5.95,0,.058,iron)
  }
  stack(w,k*.53,5.84,-7.33,3,'#9a624b')
  // Each 24ft panel splits in thirds. Taunt shows three paired sashes
  // on both south fronts, before the later east lobby cut away the middle.
  function boarding(g,n){
    for(let i=1;i<n;i++)g.box((i-n/2)*light,2.15,.025,.142,4.3,.15,pale)
    for(let y=.17;y<4.28;y+=.17)g.course({y,z:.006,depth:.026,height:.019,material:{ornament:'#b6a990'}})
    g.box(0,.164,.018,g.w-.17,.328,.075,paint)
  }
  function sash(g,x,id){
    g.opening({id,x,y:1.92,width:1.55,height:1.94,kind:'sash',lights:2,rows:2,trim:material('paint',pale)})
    g.box(x,2.952,.014,1.77,.098,.132,cream)
  }
  const south=model.elevation('front',w,{base:-.9,skin:true})
  const side=model.elevation('outer',face(w,k*bay/2,-bay,k*pi/2),{width:2*bay,base:-.9,skin:true})
  const arcade=model.elevation('arcade',face(w,-k*bay/2,-bay,-k*pi/2),{width:2*bay,base:-.9,skin:true})
  const rear=model.elevation('rear',face(w,0,-bay*2,pi),{base:-.9,skin:true})
  boarding(south,3)
  boarding(side,6)
  for(let i=0;i<3;i++){
    const u=(i-1)*light
    sash(south,u,'sash-'+i)
    column(w,k*bay/2,-bay*i,4.37)
  }
  for(let i=0;i<6;i++){
    const u=(i-2.5)*light
    if(i===2||i===4)side.opening({id:'high-'+i,x:u,y:2.76,width:1.18,height:.78,kind:'fixed',lights:3,rows:1})
    else sash(side,u,'sash-'+i)
    if(i&&i!==3)arcade.box(u-light/2,2.18,.072,.164,4.36,.147,pale)
    if(!east&&i===2)continue
    arcade.door({id:'room-'+i,x:u*k,width:1.37,height:2.41,paired:true,kind:'glazed',
      fanlight:'round',fanHeight:.7,sill:.023,paint:timber})
  }
  rear.opening({id:'stair',x:-k*light,y:2.41,width:.91,height:1.46,kind:'fixed',lights:2,rows:2})
  // Plan, fig 29. Narrow low extensions rather than a third full bay.
  const d=4.88,g=face(w,-k*light/2,-bay*2)
  g.w=d
  const offices=streetRange({...site,id:'rewley/'+id+'-extension',depth:bay,eaves:3.25,
    wall,roof:{kind:'pitched',rise:.88,cover:slate},gableEnds:[k]},g)
  for(const i of sides)offices.ends[k].opening({id:'light-'+i,x:1.67*i,y:1.69,kind:'sash',width:1.21,height:1.62,lights:2,rows:2})
  offices.rear.door({id:'yard',x:k*1.17,width:1.17,height:2.38,paint})
  offices.rear.opening({id:'office',kind:'sash',x:-k,y:1.67,width:1.33,height:1.77,lights:2,rows:2})
}

// York flags around the footprint of the 5.1 x 8 m booking office.
// OA pp 90–93, plates 16 & 24. Use the later close view for panelling
// and clock only. The inquiry-office lettering may post-date 1907.
function booking(f){
  const d=18.3,r=2.55,half=4-r,n=7,w=2*r*Math.sin(pi/(2*n))
  const g=face(f,0,-d),wall=material('wood',timber)
  const corners=[]
  for(const k of sides)for(let j=0;j<=n;j++){
    const angle=pi*(j/n-.5)
    corners.push(g.survey(k*r*Math.sin(angle),k*(half+r*Math.cos(angle))))
  }
  const model=building(face(g,0,4),{...site,id:'rewley/booking',width:r*2,depth:8,eaves:3.85,
    outline:corners,wall,roof:{kind:'flat',rise:.31}})
  g.footprintPolygon(corners)
  g.obstacle(0,0,r*2,2*half)
  for(const k of sides){
    g.cyl(0,3.785,k*half,r,r,.131,slate,n*2,0,0,pi/(2*n))
    g.obstacle(0,k*2.44,4.77,1.97)
    g.obstacle(0,k*3.68,2.89,.64)
  }
  g.box(0,3.785,0,2*r,.131,2*half,slate)
  function panel(p,width,window,clock){
    if(window){
      p.box(0,.458,-.083,width,.916,.153,wall)
      p.box(0,2.59,-.083,width,2.34,.153,wall)
      p.box(0,1.176,-.341,width,.647,.129,'#231f1a')
      for(const k of sides)p.box(k*(width/2-.093),1.174,-.142,.187,.545,.326,wall)
      p.box(0,1.48,-.082,width,.14,.441,timber)
    }else p.box(0,1.88,-.083,width,3.76,.153,wall)
    p.box(-width/2,1.935,0,.083,3.87,.144,timber)
    p.box(0,.514,.011,width-.174,.568,.039,'#755440')
    p.box(0,2.017,.012,width-.161,1.03,.046,window?'#423c31':'#cabb9a')
    for(const y of [.144,.869,1.46,2.65,3.296,3.66])
      p.box(0,y,.044,width+.028,.068,.111,y===1.46?brass:timber)
    if(window){
      for(const i of [-3,-2,-1,1,2,3])p.box(i*width*.112,1.189,-.031,.015,.514,.021,brass)
      p.box(0,.912,.015,width-.097,.08,.589,timber)
    }
    if(clock){
      p.cyl(0,2.985,.071,.288,.288,.089,brass,16,0,pi/2)
      p.cyl(0,2.985,.122,.252,.252,.034,cream,16,0,pi/2)
      for(let i=0;i<12;i++){
        const t=i*pi/6
        p.box(.211*Math.sin(t),2.985+.211*Math.cos(t),.146,.016,.049,.015,iron,0,-t)
      }
      p.beam(0,2.985,.148,-.139,3.06,.148,.023,iron)
      p.beam(0,2.985,.148,.112,3.17,.148,.023,iron)
    }else p.box(0,2.98,.008,width-.154,.457,.056,iron)
    if(!window){
      p.box(0,2.345,.044,width*.59,.084,.026,paint)
      for(let j=0;j<6;j++)p.box(0,2.178-j*.097,.045,width*.57,.018,.026,'#786447')
    }
    for(let j=0;j<3;j++){
      const u=(j-1)*width/3
      p.cyl(u,3.915,0,.115,.035,.29,brass,5)
    }
  }
  for(const k of sides){
    for(let i=-3;i<=3;i++){
      const angle=i*pi/n+(k<0?pi:0),u=face(g,0,k*half,angle)
      const p=retain(face(u,0,r*Math.cos(pi/(2*n))),'rewley/booking-panel')
      if(!i){
        const end=model.elevation(k>0?'front':'rear',p,{width:w})
        end.part('clock',{kind:'clock',x:0,y:2.98,z:.094,width:.58,height:.58})
      }
      panel(p,w,Math.abs(i)<2,i===0)
    }
    const side=face(g,k*r,0,k*pi/2)
    for(const i of sides)panel(retain(face(side,half*i/2,0),'rewley/booking-panel'),half,true,false)
  }
}

// A cart and cases awaiting collection beside the left waiting room.
// Keep the exit from the cab bay and the walk along the counter free.
function porters(f){
  const cart=retain(face(f,-5.842,-5.84,.073),'rewley/porters')
  cart.box(0,.479,0,2.22,.16,.938,wood)
  cart.obstacle(0,0,2.52,1.06)
  for(const k of sides){
    for(const j of sides)cart.cyl(k*.737,.171,j*.391,.241,.241,.104,iron,12,0,pi/2)
    cart.box(-1.081,.819,k*.378,.071,.753,.064,iron)
    cart.box(0,.573,k*.499,2.339,.112,.077,iron)
  }
  cart.box(-1.081,1.189,0,.071,.069,.831,wood)
  for(const [x,y,w,h,d,col] of [[-.391,.876,1.108,.643,.775,'#7c5639'],[.658,.747,.861,.394,.622,'#795037'],[-.408,1.328,.924,.268,.545,'#563b2e']]){
    cart.box(x,y,0,w,h,d,col)
    cart.box(x,y+.271*h,0,w+.018,.027,d+.019,iron)
    for(const k of sides)cart.box(x+k*w*.349,y,0,.052,h+.018,d+.036,'#352e25')
    cart.box(x,y,.51*d,.183,.041,.042,brass)
  }
}

function bench(f){
  const seat=retain(f,'rewley/waiting')
  seat.obstacle(0,.42,1.83,.526)
  for(let i=0;i<=3;i++){
    seat.box(0,.471,.255+i*.121,1.83,.077,.106,timber)
    seat.box(0,.639+i*.132,.216,1.83,.111,.06,timber)
  }
  for(const k of sides){
    seat.box(k*.719,.536,.194,.061,1.11,.062,iron)
    seat.box(k*.719,.213,.572,.064,.529,.072,iron)
    seat.box(k*.719,.412,.441,.07,.087,.526,iron)
  }
}

function floor(f){
  function slab(x,w,start,end,h,H){
    const l=end-start,angle=Math.atan2(H-h,l)
    f.box(x,(h+H)/2-.11,-(start+end)/2,w,.22,Math.hypot(l,H-h),stone,0,0,angle)
  }
  slab(0,bay*2,0,bay,porch(0),0)
  slab(0,bay*2,bay,22,0,0)
  slab(0,2*bay,22,stop,0,island)
  slab(0,edge*2,stop,length,island,island)
  // Taper the island beyond the north gable as the rails converge.
  // End grade inferred at the meeting with the old running line.
  slab(0,2*(edge-.39),length,length+runout,island,island-fall)
  f.box(0,island-.722,-(stop+length)/2,edge*2,1.01,length-stop,material('brick','#834e3d'))
  f.box(0,-.68,-(22+stop)/2,2*bay,1.05,stop-22,material('brick','#834e3d'))
  for(let i=1;i<=12;i++)f.box(0,.004,-bay-i*1.105,2*bay,.012,.021,ash)
  for(const k of sides){
    f.box(k*(edge-.15),island-.066,-(stop+length)/2,.321,.159,length-stop,pale)
    f.box(k*(edge-.566),island+.003,-(stop+length)/2,.024,.011,length-stop,ash)
    f.box(k*axis,rail-.215,-(length+stop)/2,3.31,.124,length-stop,'#7a705f')
    for(let i=0;i<76;i++)f.box(k*axis,rail-.133,-stop-.48-i*.891,2.54,.099,.21,timber)
    for(const j of sides){
      const x=k*axis+.748*j
      f.box(x,rail-.065,-(length+stop)/2,.085,.13,length-stop,'#8b8881')
      f.box(x,.164,-stop-.69,.183,1.63,.226,iron)
      f.beam(x,rail,-stop-.12,x,.571,-stop-.74,.139,iron)
    }
    f.box(k*axis,.535,-stop-.875,3,.35,.31,'#78372a')
    f.obstacle(k*axis,-stop-.52,3.13,1.16)
  }
  // Trolleys, a hanging gas lantern and the spacious unbroken centre
  // of the island in Taunt's photograph of the platform (POX0000486).
  for(const [i,d] of [light*2,bay*1.5,bay*2.5,bay*3.5,5*bay,6*bay,7*bay,8*bay,9*bay,10*bay].entries()){
    const z=-d,x=d<stop?(i%2?-3.92:3.92):i%2?-1.9:1.9
    const lamp=retain(f,'rewley/gas')
    lamp.cyl(x,3.923,z,.027,.027,1.254,iron,6)
    f.cyl(x,3.429,z,.197,.096,.436,opal,8)
    lamp.cyl(x,3.715,z,.041,.226,.205,iron,8)
    lamp.cyl(x,3.169,z,.102,.036,.094,iron,8)
  }
  for(const [x,z,t] of [[1.21,-42,.22],[-1.64,-53,-.16]]){
    const cart=retain(face(f,x,z,t),'rewley/truck')
    cart.box(0,.825,0,1.05,.166,1.87,timber)
    cart.obstacle(0,0,1.17,1.97)
    for(const k of sides){
      for(const v of sides)cart.cyl(k*.49,island+.212,v*.568,.212,.212,.104,iron,12,pi/2)
      cart.box(k*.477,1.226,-.871,.066,.822,.064,iron)
      cart.box(k*.472,1.035,0,.068,.276,1.77,timber)
    }
    cart.box(0,1.615,-.871,1.04,.067,.075,iron)
  }
  for(const k of sides){
    const wall=face(f,k*(bay-.132),-51,-k*pi/2)
    wall.sign('OXFORD',0,3.235,0,4.7,.829,iron,cream)
  }
}

// Keep the original northern lead, bringing the road up out of the cut.
// Clear both platform roads through the last truss before turning in.
function throat(s,f){
  const X=-446.71,Z=105.63,end=(a-X)*S+(b-Z)*C,u=(X-a)*C-(Z-b)*S
  const finish=s.level(X,Z).datum+.252-level
  for(const k of sides){
    let x=k*axis,z=-length,h=rail
    for(const t of [.18,.4,.62,.84,1]){
      const next=k*axis+(u-k*axis)*t*t*(3-2*t),v=-length-t*(end-length)
      const y=rail+(finish-rail)*clamp(t*1.56),dy=y-h
      const span=Math.hypot(next-x,v-z),pitch=-Math.atan2(dy,span),l=Math.hypot(span,dy)
      const line=face(f,(x+next)/2,(z+v)/2,Math.atan2(next-x,v-z))
      line.box(0,(h+y)/2-.425,0,3.37,.539,l+.035,'#786d5e',0,0,pitch)
      for(const i of sides)line.box(i*.748,(h+y)/2-.066,0,.084,.132,l+.045,'#8a8984',0,0,pitch)
      const ties=Math.round(l/.89)
      for(let j=0;j<ties;j++)line.box(0,h+dy*(j+.5)/ties-.152,span*((j+.5)/ties-.5),2.6,.1,.21,timber,0,0,pitch)
      x=next;z=v;h=y
    }
  }
}

export function terminus(s){
  const base=s.level(a,b),f=placed(base,a,b,yaw,level-base.datum)
  const model=building(f,{...site,id:'rewley/terminus',width:2*bay,depth:length,eaves:eave,
    wall:material('wood',pale),roof:{kind:'ridge-and-furrow',rise:1.04}})
  f.footprint(0,-length/2,2*bay,length)
  canopy(f,model)
  frame(f)
  for(const k of sides)wing(f,k)
  booking(f)
  floor(f)
  porters(f)
  throat(s,f)
}
