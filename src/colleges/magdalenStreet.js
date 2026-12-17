import {range,lancet} from './collegeGothic.js'
import {swithun,streetGate} from '../survey/eastSurvey.js'
import {masonry} from '../districts/west/castle.js'
import {face,pitch,opening,passage,arch,surface,door,ash,trim,shadow,stone,
  slate,iron,gilt,cream,pi,sides,oak} from '../districts/central/highSouthStone.js'

// Oxford History, The High, Magdalen College, c.1900 tramline postcard.
// The 1876 town plan index XXXIII.15.23/24 predates Bodley and Garner.
// Use the OS 25-inch east plate and the college history's 1880s scheme,
// before the 1928–31 Longwall work. EA 1m DSM minus DTM and Earth
// plan, 40° and 215° at 1060,321 give the High range a 10 m ridge.
const pale='#d4c29f',grey='#716756',tawny='#b99c70',R=pi/2
const front=range.bind(null,streetGate)

function stonework(b,d,h,r,c=stone){
  masonry(b,0,h/2-.69,-d/2,b.w,h+1.38,d,c,0,'ashlar')
  b.block(0,-d/2,b.w,d)
  b.box(0,h-.07,-d/2,b.w+.18,.23,d+.25,trim)
  pitch(b,0,h,-d/2,b.w,d,r,slate,c)
  return face(b,0,-d,pi)
}

// Hood moulds, cusps and small iron glazing bars.
function light(f,x,y,w,h,n){
  opening(f,x,y,w,h,n,0,pale)
  const top=y+h/2
  f.box(x,top+.16,.175,w+.46,.132,.33,trim)
  for(const k of sides)f.box(x+k*(w/2+.21),top,.168,.101,.359,.31,trim)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    for(const k of sides)f.beam(u,top,.198,u+k*w/(2*n),top-.19,.198,.064,trim)
  }
  for(const k of sides)f.box(x,y+k*h/6,.173,w,.038,.052,iron)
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
    f.cyl(u,base+2.12,z,.246,.25,2.11,pale,8,0,0,pi/8)
    for(const y of [1.41,2.99,3.15])f.cyl(u,base+y,z,.299,.296,.131,ash,8,0,0,pi/8)
  }
}

// Earth obliques at 1087,341, facing 40°, 130° and 305°. The paired
// belfry lights sit above three single windows. The upper edges are
// open between the four corner pinnacles and the smaller axial peaks.
// EA roof returns 34–35 m. Vanes to 144 ft, crockets approximated.
function greatTower(){
  const w=9.28,b=front(1.42,.665,w)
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
    for(const u of [.035,.399,.45])s.cyl(0,base+h*u,0,r*1.12,r*1.13,.142,trim,8,0,0,pi/8)
    s.cyl(0,base+h*.717,0,.044,r*1.056,h*.543,stone,8,0,0,pi/8)
    for(let j=0;j<4;j++){
      const g=face(s,0,0,j*R)
      g.box(0,base+h*.215,.879*r,.56*r,h*.276,.088,shadow)
      for(const k of sides)g.box(k*r*.314,base+h*.219,.913*r,.079,h*.34,.089,trim)
      g.beam(0,base+h*.983,0,0,base+h*.447,r*1.02,.098,pale)
      for(let i=1;i<8;i++)g.ball(0,base+h*(.452+i*.064),r*(1.05-i*.116),.124,.099,.132,trim)
    }
    s.ball(0,base+h,0,.14,.157,.14,cream)
    s.cyl(0,base+h+.427,0,.022,.041,.92,iron,6)
    s.box(.176,base+h+.651,0,.392,.211,.042,gilt)
  }
  for(let j=0;j<4;j++){
    const f=face(face(b,0,0,j*R),0,w/2)
    for(const y of [5.68,10.89,18.11]){
      if(y<6&&j%2===1)continue
      lancet(f,0,y,1.48,3.38,2,1.04)
      arch(f,0,y+2.34,.994,1.235,.237,.137,ash)
      for(const k of sides)f.box(k*.946,y+2.28,.203,.226,.245,.324,trim)
    }
    f.box(0,28.98,.195,.358,9.11,.477,pale)
    for(const k of sides){
      const u=k*1.919
      lancet(f,u,24.99,2.54,7.34,4,1.655,true)
      arch(f,u,30.675,1.514,1.856,.272,.139,pale)
      for(let i=-1;i<=1;i++)f.box(u+i*.635,27.88,.224,.099,5.824,.189,trim)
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
      f.cyl(x,y-.12,-.464,1.037,1.05,.144,grey,8,0,0,pi/8)
      f.cyl(x,y,-.464,1.119,1.08,.155,trim,8,0,0,pi/8)
    }
    spire(f,x,-.464,33.59,9.45,.973)
  }
}

// Bodley and Garner Gate (1885). Compare Geograph 2950202 and
// Wikimedia Commons, Oxford MagdalenCollege Gate&Ranges. A free-standing
// screen beside the gable. Niches, folded drapery and shields are symbolic.
function gateway(){
  const gate=front(-56.85,3.15,6.26)
  passage(gate,1.05,4.75,1.77,2.98,1.35,ash)
  for(const f of [gate,face(gate,0,-1.05,pi)]){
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
      f.cyl(x,4.273,.71,.03,.484,.741,pale,6)
      f.ball(x,4.671,.699,.094,.141,.093,cream)
      for(const t of sides)f.cyl(x+.293*t,3.32,.806,.037,.051,1.285,trim,6)
    }
    for(const d of [.22,.39]){
      arch(f,0,2.98,1.77+d,1.35+d,.218,.159,d>.3?trim:shadow)
      for(const k of sides)f.box(k*(1.77+d),1.47,.21,.149,3.12,.301,ash)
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
    for(const b of [f,rear]){
      for(const y of [3.55,6.39,7.1])b.box(0,y,.064,f.w,.168,.318,trim)
      const count=n*3
      for(let j=0;j<count;j++){
        const u=(j+.5-count/2)*f.w/count
        b.box(u,7.58,.051,f.w/count*.534,.68,.396,pale)
        b.box(u,7.975,.053,f.w/count*.573,.117,.448,shadow)
      }
      for(let i=0;i<n;i++){
        const u=step*(i+.5-n/2)
        if(west&&b===f&&!i){
          b.box(u,1.288,.147,1.16,3.18,.147,oak)
          for(const k of sides){
            b.box(u+k*.24,1.334,.237,.366,1.882,.073,'#674a37')
            b.box(u+k*.643,2.87,.206,.154,.655,.329,pale)
          }
          b.box(u,3.015,.142,1.762,.313,.292,ash)
          arch(b,u,2.19,.687,.622,.276,.148)
          for(const k of sides)b.box(u+k*.662,1.055,.248,.148,2.369,.243,trim)
        }else light(b,u,2.12,1.417,1.295,2)
        light(b,u,4.991,1.537,1.78,2)
        if(!west||![1,3,10].includes(i)){
          const dormer=crossGable(b,u,7.32,2.04,1.79,2.77,ash)
          light(dormer,0,7.991,.927,.818,2)
        }
        b.box(u,6.599,.279,.21,.241,.605,shadow)
        if(i%2===0){
          b.cyl(u-step*.449,3.36,.204,.057,.071,6.64,iron,7)
          b.cyl(u-step*.449,6.527,.204,.197,.118,.344,iron,7)
        }
      }
    }
    for(const i of west?[1,3,10]:[1])hearth(f,step*(i+.5-n/2),-1.981,9.51,3)
    const g=face(f,(west?-1:1)*f.w/2,-3.045,west?-R:R)
    for(const y of [3.55,6.39])g.box(0,y,.049,6.11,.163,.307,trim)
    light(g,0,4.92,3.18,1.77,4)
    light(g,0,7.883,1.645,1.599,3)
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

function oriel(f,x,base){
  const b=face(f,x,0)
  b.cyl(0,base-.391,0,1.398,.473,.944,stone,8,0,0,pi/8)
  b.cyl(0,base+2.47,0,1.337,1.337,5.103,ash,8,0,0,pi/8)
  for(const y of [0,2.41,4.84,5.22])b.cyl(0,base+y,0,1.429,1.416,.213,trim,8,0,0,pi/8)
  for(const j of [-1,0,1]){
    const panel=face(face(b,0,0,j*pi/4),0,1.22)
    for(const y of [1.23,3.63])light(panel,0,base+y,.759,1.93,1)
  }
  b.cyl(0,base+5.49,0,1.153,1.384,.42,slate,8,0,0,pi/8)
}

// St Swithun’s ranges. Earth plan and 301°/111° obliques at 996,241.
// Keep the school yard on the unfinished west side. Alternate paired
// rooms with the narrow stair gables. Rear partitions are interpreted.
function swithuns(g){
  const span=range.bind(null,swithun)
  function rooms(f,widths,stairs,bays=[],d=10.14){
    const rear=stonework(f,d,9.12,4.36,tawny)
    const unit=f.w/widths.reduce((a,b)=>a+b)
    for(const [side,k] of [[f,1],[rear,-1]]){
      for(const y of [4.38,8.34,8.97])side.box(0,y,.032,f.w,.161,.346,y===4.38?grey:pale)
      let edge=-f.w/2
      widths.forEach((scale,i)=>{
        const width=unit*scale,x=(edge+width/2)*k,stair=stairs.includes(i)
        if(stair){
          door(side,x,1.34,2.61)
          arch(side,x,2.49,.873,.78,.244,.168)
          for(const t of sides)light(side,x+t*1.38,2.37,.56,1.28,1)
        }else{
          for(const t of sides)light(side,x+t*width*.22,2.16,1.61,1.93,3)
        }
        const rise=stair?2.01:3.67
        const gable=crossGable(side,x,9.12,width*.94,rise,4.93,tawny)
        if(bays.includes(i)&&k>0)oriel(side,x,5.06)
        else{
          light(side,x,6.43,stair?1.48:2.61,2.18,stair?2:4)
          if(!stair)light(gable,0,10.28,1.93,1.526,3)
        }
        if(stair)light(gable,0,9.634,.666,.764,1)
        else if(k>0)hearth(f,x+width*.41,-d*.49,13.02,3)
        if(i>0)side.cyl(k*edge,4.55,.212,.072,.078,9.115,iron,7)
        edge+=width
      })
    }
    return rear
  }

  const south=span(30.14,.42,54.93)
  rooms(south,[7,4,7,8,4,7,4,7,8],[1,4,6],[0,3,5,8])
  const end=face(south,south.w/2,-5.07,R)
  for(const y of [.51,4.38,8.34])end.box(0,y,.054,10.14,.179,.424,pale)
  for(const t of sides){
    for(const y of [2.23,6.51,9.65])light(end,t*2.16,y,2.58,1.787,4)
    end.beam(t*5.1,9.12,.151,0,13.57,.151,.17,trim)
  }
  light(end,0,11.61,1.45,1.247,2)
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
