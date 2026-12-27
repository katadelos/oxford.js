import {building} from '../architecture/building.js'
import {perimeter} from '../architecture/geometry/perimeter.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {face,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {retain} from '../core/placement.js'
import {facade} from '../core/facade.js'
import {schoolParapet,schoolStack} from './oldSchoolsWindows.js'
import {door} from './oldSchoolsGates.js'

const wall=material('ashlar','#c3ae8c'),old=material('weatheredAshlar','#b49c7a')
const base=-.85,eaves=15.96,right=pi/2,axis=18.65,centre=-25.25
const lead='#504b46',cap='#d6c29f'
const lights=[[1.71,4.88],[7,10.22],[12.08,15.32]]

// Stop return skins against the back of the quoin. Clark, Guide (1906)
// pp.13–14, plates II–III and Taunt POX0105058 show the newer facing
// above the upper string on the south.
function elevation(model,id,plane,width,{aged=false,left=0,right=0}={}){
  plane.cut=facade(plane,width,eaves,base,(x,y,z,w,h,d)=>{
    const l=Math.max(-width/2+left,x-w/2),r=Math.min(width/2-right,x+w/2)
    if(l>=r)return
    const a=y-h/2,b=y+h/2
    if(aged&&a<10.48){
      const top=Math.min(10.48,b)
      plane.box((l+r)/2,(a+top)/2,z,r-l,top-a,d,old)
      if(b<=10.48)return
      y=(10.48+b)/2
      h=b-10.48
    }
    plane.box((l+r)/2,y,z,r-l,h,d,wall)
  },.5)
  return model.elevation(id,plane,{width})
}
function ranges(s,name,w,d){
  return building(s,{id:'old-schools/'+name,width:w,depth:d,eaves,base,wall,period:1905,
    source:'RCHME Oxford Bodleian plans, Clark 1906 plates II–III, POX0105058, POX0145325',
    inferred:'Opening heights from the string courses, blind bays inferred from gallery fittings.'})
}
function stack(f,x,width,blocked=false){
  const cuts=lights.map(([sill,top],i)=>{
    const height=top-sill
    return f.opening({id:'lights-'+x.toFixed(2)+'-'+i,kind:'tracery',x,width,height,y:sill+height/2,lights:4,
      bars:0,rise:.34},item=>[sill,item.height])
  })
  schoolStack(f,x,width,cuts,blocked)
}
function entrance(f,x,id){
  f.aperture({x,width:1.8,top:3,part:id})
  f.part(id,{kind:'door',x,y:1.5,width:1.8,height:3,courseContour:[[-1.09,0],[1.09,0],[1.09,3.65],[-1.09,3.65]]})
  door(f,x,id)
}
function crossArch(f,x){
  f.aperture({x,width:2.44,top:4.36,part:'passage'})
  f.part('passage',{kind:'passage',x,width:2.44,y:2.18,height:4.36,
    courseContour:[[-1.52,0],[1.52,0],[1.52,4.36],[-1.52,4.36]]})
}
function dress(...faces){
  const run=perimeter(faces,{closed:false})
  run.moulding({y:0,colour:'#a59070',range:380,profile:[
    [-.014,-.66],[.137,-.66],[.137,.31],[.109,.364],[.109,.91],[.16,.944],
    [.16,.991],[.122,1.026],[.122,1.099],[.067,1.162],[-.014,1.162]]})
  run.moulding({y:1.16,colour:cap,range:380,profile:[
    [-.013,-.044],[.147,-.044],[.194,-.012],[.194,.047],[.155,.057],
    [.167,.104],[.212,.11],[.217,.172],[-.013,.243]]})
  for(const y of [5.14,10.48])run.moulding({y,colour:'#c9b491',range:800,profile:[
    [-.008,-.121],[.062,-.116],[.084,-.076],[.132,-.048],[.128,-.015],
    [.168,-.005],[.171,.054],[.154,.065],[.15,.083],[-.008,.124]]})
}

// Clark p.16 and RCHME Oxford pp.1–10, south wall of the court.
// Only the pipe between the western school and the stair carries
// the recorded initials. The hopper narrows under the cornice.
function rainwater(frame,x,dated=false){
  const f=retain(frame,'schools-rainwater')
  f.cyl(x,7.99,.237,.065,.074,14.99,lead,10)
  f.box(x,15.3,.221,.22,.27,.224,lead)
  f.box(x,15.492,.19,.32,.158,.318,lead)
  f.box(x,15.589,.19,.367,.055,.356,'#746c5d')
  for(const [i,y] of [1.74,3.95,6.18,8.46,10.91,13.14,15.12].entries()){
    f.box(x,y,.114,.269,.133,.216,lead)
    f.cyl(x,y,.237,.091,.093,.166,lead,10)
    if(dated){
      for(const k of sides)f.box(x+k*.134,y,.249,.121,.121,.086,lead,0,pi/4)
      if(i<3)f.sign(['T B','I B','1618'][i],x,.004+y,.334,.185,.072,lead,'#ad9d82')
    }
  }
  f.beam(x,.56,.232,x,.31,.36,.13,lead)
  f.box(x,.293,.36,.185,.128,.17,lead)
}

// RCHME ground plan. The passage occupies the long pier on all
// three floors. The two rows of school doors face one another across
// the gravel. Clark pp.63–70 counts the gallery windows left clear.
// Which two on the south court face were obscured is uncertain.
function wing(s,k){
  const south=k===1,z=centre+k*20.25,a=south?0:pi,b=south?pi:0
  const outer=face(s,22.25,z+5*k,a),model=ranges(outer,south?'south':'north',44.5,10)
  const ext=elevation(model,'front',outer,44.5,{aged:south})
  const end=elevation(model,'garden',face(s,0,z,-right),10,{left:.5,right:.5,aged:south})
  const mid=(7.1+30.03)/2
  const inner=elevation(model,'court',face(s,mid,z-5*k,b),30.03-7.1,{aged:south})
  const street=x=>k*(x-22.25),court=x=>k*(mid-x)
  // Counted from Exeter to Catte Street. The return light stands on
  // its own axis. POX0105058 shows the four windows east of the gap.
  const stations=south?[3.12,8.91,14.78,22.46,28.32,34.57,40.64]:
    [3.32,9.08,14.83,22.37,28.35,34.54,40.82]
  for(const x of stations)stack(ext,street(x),2.83,!south)
  stack(end,0,2.86,!south)
  for(const x of [9.26,14.95,22.37,27.95])stack(inner,court(x),2.89,south&&(x<10||x>27))
  entrance(inner,court(12.09),south?'natural':'moral')
  entrance(inner,court(25.16),south?'music':'grammar')
  crossArch(ext,street(axis))
  crossArch(inner,court(axis))
  // Beating the Bounds, Clark pp.6–7. A chalked saltire below the
  // westernmost window and its freshly cut fellow in the north wall.
  const mark=retain(ext,'bounds-cross')
  for(const t of sides)mark.beam(street(stations[0])-.078,1.52-t*.08,.009,
    street(stations[0])+.078,1.52+t*.08,.009,.016,south?'#ece6ce':'#877253')
  for(const x of [7.4,29.74])rainwater(inner,court(x),south&&x===7.4)
  for(const x of [6.07,11.88,25.42,31.49,37.58])rainwater(ext,street(x))
  schoolParapet(inner,-inner.w/2,inner.w/2,[7.36,12.09,axis,25.16,29.77].map(court))
  schoolParapet(ext,-22.25,22.25,[.21,6.07,11.88,18.65,25.42,31.49,37.58,44.29].map(street),
    eaves,{left:true,right:true})
  schoolParapet(end,-5,5,[],eaves,{left:!south,right:south})
  for(const [l,r] of [[0,axis-1.22],[axis+1.22,44.5]])s.block((l+r)/2,z,r-l,10)
  for(const t of sides)s.box(axis+t*1.56,(4.36+base)/2,z,.68,4.36-base,9,wall)
  // Stair well open right up to this bearing, including the Anatomy
  // School doorway on the seventh half landing.
  const back=(l,r,offset)=>s.box((l+r)/2,(eaves+base)/2,z-k*offset,r-l,eaves-base,.5,wall)
  back(1.51,7.1,5.06)
  back(0,1.51,4.75)
  back(30.03,35,4.75)
  return {ext,end,inner}
}

// POX0145325 (1890), POX0109651 (1907) and Clark plate III. One
// four-light between the gate and school door inside, three outside.
// Five upper windows in use towards Hertford. Location of blind bay inferred.
function east(s,k){
  const south=k===1,z=centre+k*14.95
  const outer=face(s,44.5,z,right),model=ranges(outer,south?'catte-south':'catte-north',20.6,9.5)
  const ext=elevation(model,'front',outer,20.6,{left:south?.5:0,right:south?0:.5})
  const mid=(4.65+10.325)/2
  const inner=elevation(model,'court',face(s,35,centre+k*mid,-right),10.325-4.65,{aged:true})
  for(const v of [7.55,13.95,20.58])stack(ext,k*(14.95-v),2.83,!south&&v===20.58)
  // Leave a full plinth return in the angle behind the doorway.
  stack(inner,k*(6.39-mid),2.76)
  entrance(inner,k*(8.96-mid),south?'logic':'metaphysics')
  for(const v of [10.75,17.26])rainwater(ext,k*(14.95-v))
  schoolParapet(ext,-10.3,10.3,[5.38,10.75,17.26].map(v=>k*(14.95-v)),eaves,
    {left:south,right:!south})
  schoolParapet(inner,-inner.w/2,inner.w/2,[k*(9.93-mid)])
  s.box(35.25,(eaves+base)/2,centre+k*12.7875,.5,eaves-base,4.925,wall)
  s.block(39.75,centre+k*9.95,9.5,10.6)
  return {ext,inner}
}

export function schoolsRanges(s,corners){
  for(const k of sides){
    const {ext,end,inner}=wing(s,k),catte=east(s,k)
    // The plinth and strings return round the eastern stair projections.
    // Cut the two internal mitres along with the exposed corner.
    if(k>0){
      dress(end,ext,catte.ext)
      dress(catte.inner,...corners.get(k),inner)
    }else{
      dress(catte.ext,ext,end)
      dress(inner,...corners.get(k),catte.inner)
    }
    roof(s,k)
  }
}

// Clark (1906), pp.67–68 and view from the Camera, pale sea-green
// copper. EA 1 m DSM: peaks 18.1–18.4 m over world zero on both
// long ranges. Hip and back gutter widths inferred behind the merlons.
// The short ridge butts against the tower. Its two pitches share the
// arris at B and the valley at C with the long roof.
function roof(s,k){
  const z=centre+20.25*k,ridge=17.99,foot=16.08,metal='#758c80'
  const A=[4.98,ridge,z],B=[39.75,ridge,z],T=[39.75,ridge,centre+4.65*k]
  const L=[.63,foot,z+k*4.37],M=[.63,foot,z-k*4.37]
  const R=[43.87,foot,L[2]],C=[35.63,foot,M[2]]
  const E=[R[0],foot,T[2]],W=[C[0],foot,T[2]]
  const faces=[[L,M,A],[L,A,B,R],[A,M,C,B],[B,C,W,T],[R,B,T,E]]
  const {panels}=roofPlanes(s,{faces,colour:metal,flashing:'#8f9e8c',thickness:.12})
  s.box(22.25,15.868,z,43.7,.18,9.2,'#585859')
  s.box(39.75,15.868,centre+k*9.75,8.7,.18,10.2,'#585859')
  // Sheet rolls clipped to hips and valleys, clear of their flashings.
  const rolls=retain(s,'copper-rolls')
  panels.forEach((panel,i)=>{
    const along=i===1||i===2,u=along?0:2
    const stations=panel.map(p=>p[u]),l=Math.min(...stations),r=Math.max(...stations)
    const n=Math.round((r-l)/.79)
    for(let j=1;j<n;j++){
      const x=l+(r-l)*j/n,ends=[]
      for(const [m,p] of panel.entries()){
        const q=panel[(m+1)%panel.length]
        if((p[u]<=x)===(q[u]<=x))continue
        const t=(x-p[u])/(q[u]-p[u])
        ends.push(p.map((a,i)=>a+(q[i]-a)*t))
      }
      if(ends.length!==2)continue
      const [a,b]=ends
      rolls.beam(a[0],a[1]+.009,a[2],b[0],b[1]+.009,b[2],.032,'#83998a')
    }
  })
}
