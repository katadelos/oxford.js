import {site} from '../../core/site.js'
import {facade} from '../../core/facade.js'
import {broadleaf} from '../../landscape/trees.js'
import {path,parcel,gravel,lawn,pasture} from '../../landscape/cover.js'
import {minsterLovellRoads} from '../../survey/minsterLovell.js'
import {arch,face,pitch,opening,door,iron,oak,pane,pi,sides,slate} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {hip} from './woodstockCentre.js'
import {barn} from './wolvercotHouses.js'

// Charterville, c.1905. NLS OS 25 inch SP 310 095–317 110. Follow
// the later holdings and yard plans where they differ from the 1851
// plan in Annmarie Adams, Charterville and the Landscape of Social
// Reform (1991), fig. 2. The Brize Norton road, Upper Crescent and
// Bushey Ground are in the Minster Lovell road survey.
const ashlar='#c7b69b',rubble='#b7a88a',cream='#e1d7c0',sill='#d6c4a4'
const plank='#785b42',tar='#4e4034',clay='#985f48'
const render=['#d6c9ae','#cfbfa2','#e1d6bd','#d8cfb6','#cdbfa7']
const roofs=['#636364','#5b6062','#686560','#5e5d58']
const gates=['#4e5943','#5c4a35','#3e5549','#774836','#625641']

// Adams figs. 3–4, including the Northern Star plan, 13 Feb 1847.
// NHLE 1053464, No. 44 Brize Norton Road: roughcast over rubble,
// rendered quoins, hipped slate, end stacks and central rear stack.
// Omit the later glazed porch. The observed four-lobed ventilator is
// repeated on the other projected kitchen gables. EA 1 m DSM minus
// DTM around SP313106 gives surviving ridges close to 4.4 m.
function kitchen(f,wall,roof,paint){
  const p=face(f,0,.91)
  p.box(0,.79,-.55,4.35,4.12,.78,wall)
  p.cut=facade(p,4.35,2.85,-1.27,wall)
  p.block(0,-.455,4.35,.91)
  door(p,0,.983,2.26,paint)
  p.box(0,.036,.43,1.7,.208,.611,ashlar)
  for(const k of sides){
    opening(p,k*1.37,1.54,.493,1.32,1,2,cream)
    for(let j=0;j<7;j++){
      const w=j%2?.231:.374
      p.box(k*(2.185-w/2),.25+.387*j,.022,w,.363,.092,ashlar)
      p.box(k*2.188,.25+.387*j,-.191,.065,.363,.42-w*.49,ashlar)
    }
    p.beam(k*2.28,2.86,.085,0,4.25,.085,.104,'#e6ddcc')
  }
  pitch(face(f,0,-.81,pi/2),0,2.85,0,3.45,4.39,1.42,roof,wall)
  p.cyl(0,3.55,.083,.188,.188,.069,cream,8,0,pi/2)
  for(const k of sides){
    p.cyl(.061*k,3.55,.126,.055,.055,.03,iron,9,0,pi/2)
    p.cyl(0,3.55+.061*k,.126,.055,.055,.03,iron,9,0,pi/2)
  }
}

function flue(f,x,z,y,wall){
  f.box(x,y-.68,z,.55,1.89,.59,wall)
  f.box(x,y+.214,z,.661,.13,.693,ashlar)
  f.box(x,y+.34,z,.706,.093,.741,wall)
  f.cyl(x,y+.572,z,.136,.167,.394,clay,9)
  f.cyl(x,y+.774,z,.158,.149,.084,clay,9)
}

// General type used on both sides of the old turnpike. Survey origins
// are midpoints of the long front wall, +z towards the lane. Type 1
// retains just the service range, 2 a single return, 3 both returns.
// Negative values put the long wing at the opposite end of the yard.
export function chartist(g,a,b,angle,type=1,index=0){
  const f=site(0,0,a,b,angle),w=12.22,d=5.64,h=2.85
  const wall=render[index%render.length],roof=roofs[index%roofs.length]
  f.box(0,.79,-(d+.16)/2,w,4.12,d-.16,wall)
  f.cut=facade(f,w,h,-1.27,wall)
  f.block(0,-d/2,w,d)
  hip(f,w,d,h,1.57,roof)
  for(const k of sides){
    opening(f,k*4.26,1.54,1.19,1.34,2,2,cream)
    f.box(k*4.18,2.741,.055,4.06,.162,.183,cream)
    f.box(k*4.18,2.81,.17,4.13,.087,.12,iron)
    f.cyl(k*5.78,1.25,.117,.047,.047,3.08,iron,7)
    f.box(k*6.136,2.74,-d/2,.147,.177,d+.167,cream)
    flue(f,k*5.3,-2.86,4.03,ashlar)
  }
  flue(f,-.16,-3.89,4.417,wall)
  kitchen(f,wall,roof,gates[index%gates.length])
  if(type)yard(f,type,index)
  else{
    const back=face(f,0,-d,pi)
    door(back,0,.91,2.05,plank)
    for(const k of sides)opening(back,k*4.11,1.47,.83,1.04,2,1)
  }
  return f
}

// The published design proposed a dairy, cart shed and byres behind
// the kitchen, and a walled yard with pigsties and a fowl house. The
// survey shows substantial variation by 1900. Uses of individual sheds
// and the extent of timber, slate and pantile are inferred.
function yard(f,type,index){
  const roof=index%4===1?'#885b46':'#746d5d',n=Math.abs(type)
  const back=face(f,0,-8.47,pi)
  back.box(0,.59,-1.42,12.18,3.08,2.84,rubble)
  back.block(0,-1.42,12.18,2.84)
  back.box(0,2.47,-1.42,12.43,.137,3.28,roof,0,0,.237)
  for(const k of sides){
    back.box(k*2.03,1,-.002,1.12,2.02,.082,plank)
    back.beam(k*2.03-.48,.12,.056,k*2.03+.48,1.88,.056,.095,tar)
    back.box(k*2.03,2.069,.018,1.32,.127,.21,oak)
    back.box(k*3.23,1.42,.046,.625,.48,.049,pane)
  }
  back.box(0,1.012,.021,1.67,2.03,.08,index%2?tar:oak)
  back.box(0,1.013,.074,.074,2.03,.077,plank)
  parcel([f.point(-5.84,-8.51),f.point(5.84,-8.51),
    f.point(5.84,-17.7),f.point(-5.84,-17.7)],{...gravel,colour:'#a49171'})
  if(n<2)return
  for(const k of sides){
    if(n===2&&k!==Math.sign(type))continue
    const w=k===Math.sign(type)?6.02+index%4:4.18+index%3
    const s=face(f,k*3.53,-8.47-w/2,-k*pi/2)
    s.box(0,.495,-1.29,w,2.81,2.58,rubble)
    s.block(0,-1.29,w,2.58)
    pitch(s,0,1.9,-1.29,w,2.58,.77,roof,rubble)
    for(const j of sides){
      s.box(j*w*.239,.76,.028,1.06,1.56,.057,tar)
      s.box(j*w*.239,.52,.076,.978,1.057,.082,plank)
      s.beam(j*w*.239-.45,.11,.137,j*w*.239+.45,.96,.137,.078,tar)
    }
  }
  if(n===4){
    const rear=face(f,0,-17.73,pi)
    for(const k of sides){
      rear.box(k*3.67,.31,0,4.87,1.94,.37,rubble)
      rear.box(k*3.67,1.317,0,4.9,.115,.418,ashlar)
      rear.obstacle(k*3.67,0,4.87,.37)
    }
  }
}

// NHLE 1053438, 19 and 21 Upper Crescent. The former Chartist school
// and meeting room has three basket-arched doorways, cross windows
// and an octagonal attic light. The institutional use had ended.
// EA 1 m profiles SP31209 10884: 9–10 m centre, roughly 5.8 m wings.
function schoolPorch(f,centre){
  const w=centre?2.63:2.26
  f.block(0,-.86,w,1.72)
  const back=face(f,0,-1.62)
  door(back,0,1.14,2.41,oak)
  for(const k of sides){
    const x=k*(w/2-.245)
    masonry(f,x,.88,-.81,.478,2.81,1.76,ashlar,0,'ashlar')
    if(centre)for(let i=0;i<7;i++)
      f.box(x,.19+.322*i,.091,.537,.288,.258,sill)
    f.box(x,2.19,.036,.576,.13,.336,cream)
  }
  f.box(0,2.754,-.8,w,.42,1.77,ashlar)
  f.box(0,3.027,-.8,w+.262,.176,1.97,sill)
  for(let i=0;i<13;i++){
    const t=pi*(i+.5)/13,x=(w/2-.465)*Math.cos(t)
    const y=2.199+.45*Math.sin(t)
    f.box(x,y,-.719,.242,i===6?.388:.277,1.826,i===6?cream:sill,0,
      -Math.atan2(.45*Math.cos(t),(w/2-.465)*Math.sin(t)))
  }
  f.box(0,.071,-.56,w+.18,.189,2.23,sill)
}

function school(){
  const f=site(0,0,-19806.4,-4388.1,3.032)
  const roof='#555c61'
  function window(p,x,y){
    opening(p,x,y,1.411,1.761,2,1,cream)
    p.box(x,y+1.043,.082,1.89,.222,.284,sill)
    p.box(x,y+1.041,.108,.252,.349,.341,ashlar)
    for(const k of sides)p.box(x+k*.353,y,.078,.032,1.73,.05,cream)
    for(const j of [-1,1])p.box(x,y+j*.435,.079,1.406,.038,.049,cream)
  }
  function body(p,w,h,d){
    masonry(p,0,h/2-.771,-d/2,w,h+1.542,d,rubble,0,'ashlar')
    p.block(0,-d/2,w,d)
    p.box(0,h-.19,-d/2,w+.18,.203,d+.22,sill)
    for(const k of sides)for(let j=0;j<h/.44-1;j++){
      const width=j%2?.265:.487
      p.box(k*(w-width)/2,.24+j*.44,.032,width,.418,.124,ashlar)
    }
  }
  body(f,9.6,6.89,7.44)
  f.box(0,3.324,-3.72,9.84,.174,7.71,sill)
  pitch(f,0,6.89,-3.72,9.62,7.43,2.47,roof,rubble)
  pitch(face(f,0,-2.03,pi/2),0,6.89,0,4.39,8.17,2.83,roof,ashlar)
  schoolPorch(face(f,0,1.72),true)
  const attic=face(f,0,.153)
  for(let j=0;j<8;j++){
    const t=(j+.5)*pi/4
    attic.beam(.705*Math.cos(t),7.997+.705*Math.sin(t),.106,
      .705*Math.cos(t+pi/4),7.997+.705*Math.sin(t+pi/4),.106,.164,sill)
  }
  attic.cyl(0,7.997,.041,.671,.671,.083,pane,8,0,pi/2)
  attic.box(0,7.997,.105,.087,1.2,.095,cream)
  window(f,0,5.095)
  for(const k of sides){
    attic.beam(0,9.824,.119,k*4.286,6.834,.119,.176,sill)
    window(f,k*3.091,1.712)
    window(f,k*3.091,5.095)
    const wing=face(f,k*10.296,-.76)
    body(wing,11,4.11,5.97)
    schoolPorch(face(wing,0,1.72),false)
    pitch(wing,0,4.11,-2.985,11,5.97,1.71,roof,ashlar)
    wing.box(0,4.249,.012,11,.554,.38,ashlar)
    wing.box(0,4.562,.012,11.08,.132,.455,sill)
    for(const j of sides){
      window(wing,j*3.39,1.846)
      window(face(wing,0,-5.97,pi),j*3.39,1.638)
      wing.beam(k*5.5,5.864,-2.985,k*5.5,4.118,-2.985+j*3.096,.158,sill)
      f.beam(k*4.826,9.428,-3.72,k*4.826,6.921,-3.72+j*3.85,.171,sill)
    }
    flue(wing,k*4.14,-2.973,6.432,ashlar)
    const rear=face(f,0,-7.44,pi)
    window(rear,k*2.667,1.692)
    window(rear,k*2.667,5.057)
    path([wing.point(0,1.59),wing.point(0,8.92)],1.199)
  }
  parcel([f.point(-16.7,1.16),f.point(16.7,1.16),f.point(16.7,8.41),
    f.point(-16.7,8.41)],lawn)
  path([f.point(0,1.52),f.point(0,8.71)],2.46)
  barn(-19790.5,-4385.1,-19783.4,-4386,3.57,2.44)
  barn(-19797.4,-4372.65,-19789.3,-4373.3,5.81,2.64,slate)
}

// Primitive Methodist chapel on the east of Brize Norton Road,
// OS SP312 101 at BM 388.7. The Methodist 1940 inventory records
// stone and 100 sittings. EA composite still shows a narrow 6 m
// ridge. The entrance, gable furniture and glazing are conjectural.
function chapel(){
  const f=site(0,0,-19782.2,-3606.4,2.226)
  const w=5.36,d=10.09,h=4.19
  masonry(f,0,h/2-.63,-d/2,w,h+1.26,d,rubble)
  f.block(0,-d/2,w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d,w,2.016,slate,ashlar)
  door(f,0,1.428,2.317,'#594638')
  f.cyl(0,2.325,.096,.648,.648,.109,pane,22,0,pi/2)
  f.box(0,1.128,.22,.056,2.223,.072,tar)
  arch(f,0,2.34,.775,.715,.172,.161,cream)
  f.box(0,3.712,.067,2.28,.752,.19,ashlar)
  f.sign('PRIMITIVE',0,3.851,.17,2.03,.258,ashlar,tar)
  f.sign('METHODIST CHAPEL',0,3.547,.17,2.093,.229,ashlar,tar)
  f.cyl(0,4.803,.069,.39,.39,.116,sill,16,0,pi/2)
  f.cyl(0,4.803,.133,.292,.292,.038,iron,16,0,pi/2)
  for(const k of sides){
    f.beam(0,6.29,.067,k*2.8,4.184,.067,.177,sill)
    f.box(k*(w/2-.203),2.012,.043,.411,4.287,.208,ashlar)
    const side=face(f,k*w/2,-d/2,k*pi/2)
    for(const x of [-3.042,0,3.042]){
      side.cyl(x,2.907,.048,.591,.591,.071,pane,16,0,pi/2)
      opening(side,x,2.08,1.18,1.689,3,2,cream)
      arch(side,x,2.927,.646,.622,.102,.126,sill)
    }
  }
  path([f.point(0,.27),f.point(0,7.43)],1.773)
}

// Each frontage is taken separately, including abandoned and rebuilt
// returns of the original court. The last pair, where given, locates
// an OS well or pump. Street numbers have changed as plots were split.
const crescent=[
  [-20007.5,-4385.5,3.169,3],[-19955.8,-4381.2,3.14,4],
  [-19901.9,-4380.3,3.127,3],[-19851.3,-4384.2,3.094,4],
  [-19764.1,-4397.8,2.937,4],[-19712.9,-4414.4,2.894,-2],
  [-19662.9,-4433.3,2.817,-2],[-19607.7,-4459.4,2.41,2]
]
const witneyRoad=[
  [-19481.4,-4472.7,-2.965,4],[-19424.1,-4458.6,-2.945,2],
  [-19380.7,-4448.6,-2.919,3]
]
const east=[
  [-19538.2,-4337.6,2.058,1],[-19559.8,-4297.3,2.016,1],
  [-19577.3,-4263.7,2.03,2],[-19593.4,-4225.5,2.013,2],
  [-19615.1,-4184.5,1.979,3],[-19642.6,-4126.1,1.936,2],
  [-19652.2,-4088.3,1.939,3,-19659,-4078],
  [-19676.2,-4043.7,1.938,4,-19681,-4040],
  [-19698.4,-3997.5,1.937,3,-19696,-3990],
  [-19706.6,-3953.7,1.648,3,-19711.1,-3944.6],
  [-19707.1,-3901.4,1.551,4,-19698,-3893],
  [-19705.6,-3837.1,1.57,3,-19697.4,-3828.8],
  [-19711.9,-3780.9,1.684,3,-19708.2,-3768.6],
  [-19719,-3727.4,1.664,3,-19710.3,-3717.3],
  [-19722.2,-3678.3,1.638,4,-19729,-3701],
  [-19733.6,-3634,1.809,4,-19724,-3625.1],
  [-19759.6,-3570.3,1.963,4],[-19784.5,-3508.6,1.702,2],
  [-19799.9,-3439.3,1.774,2],[-19819.3,-3375.3,1.896,2],
  [-19844.6,-3315.6,1.923,3],[-19873.2,-3257,1.941,3],
  [-19896.1,-3208.2,1.966,3],[-19918.5,-3164.9,1.993,2],
  [-19942.9,-3115.5,2.042,4],[-19966.9,-3075,2.273,3]
]
const west=[
  [-19685.1,-4215.3,-1.139,-3],[-19709.7,-4167.4,-1.131,4],
  [-19734.4,-4117.8,-1.184,-2],[-19755.4,-4061.1,-1.156,2,-19751.9,-4070.7],
  [-19783.8,-4010.7,-1.191,3],[-19794.8,-3951.6,-1.592,3],
  [-19790.7,-3893.9,-1.61,4],[-19788.6,-3839.2,-1.584,2],
  [-19793.4,-3780,-1.46,4],[-19799.6,-3724.8,-1.508,2],
  [-19829.2,-3620.6,-1.254,3],[-19848.8,-3565.8,-1.413,3],
  [-19862.9,-3516.9,-1.429,-2],[-19876.2,-3462.4,-1.326,2],
  [-19890.7,-3409.6,-1.332,3],[-19912.3,-3355.9,-1.238,2],
  [-19939.8,-3297.4,-1.247,2],[-19964,-3227.9,-1.253,1],
  [-20006.9,-3136,-1.109,-2]
]
const bushey=[
  [-19610.6,-3238.8,2.869,3,-19607,-3211],[-19563.8,-3257.5,2.853,1,-19574,-3244.7],
  [-19527.2,-3335.7,-.319,-2,-19520,-3357],[-19500.3,-3276.3,2.843,-2,-19507,-3261],
  [-19461.1,-3288.7,2.856,-2],[-19452.6,-3359.1,-.265,4],
  [-19425.8,-3299.5,2.864,3,-19441,-3291],[-19384.8,-3312.9,2.862,0,-19376,-3311],
  [-19373.8,-3386.1,-.328,3,-19364,-3394],[-19343.2,-3328.6,2.854,2,-19353,-3318],
  // At the end of the spur the path turns across the cottage gable.
  [-19319.1,-3405.8,.621,-2,-19309.4,-3407.6,-.298]
]

function pump(a,b){
  const f=site(0,0,a,b)
  f.cyl(0,.04,0,.751,.789,.25,ashlar,12)
  f.cyl(0,.686,0,.11,.159,1.186,'#435144',9)
  f.cyl(0,1.31,0,.167,.173,.14,iron,9)
  f.beam(0,.86,0,.39,.842,0,.096,iron)
  f.beam(.39,.842,0,.39,.707,0,.102,iron)
  f.beam(.02,1.29,0,-.49,.96,0,.04,iron)
  f.beam(-.49,.96,0,-.54,.63,0,.055,plank)
  f.obstacle(0,0,.36,.36)
}

// Intersect the approach from the front door with the lane, using
// its true bearing at the gate, not that of the cottage. Set back
// from the carriageway where the path symbols disappear into the verge.
function entrance([points,width],a,b,angle){
  const dx=-Math.sin(angle),dz=Math.cos(angle)
  let gate
  for(let j=1;j<points.length;j++){
    const [u,v]=points[j-1],[U,V]=points[j],x=U-u,z=V-v
    const den=x*dz-z*dx
    if(Math.abs(den)<.01)continue
    const t=((u-a)*dz-(v-b)*dx)/-den
    if(t<0||t>1)continue
    const A=u+x*t,B=v+z*t,d=(A-a)*dx+(B-b)*dz
    if(d<=0||d>84||gate&&d>gate.d)continue
    const turn=Math.atan2(z,x)+(den>0?pi:0)
    const setback=width/2+(width<4?1.42:2.48)
    gate={A,B,d,turn,x:A-Math.sin(turn)*setback,z:B+Math.cos(turn)*setback}
  }
  return gate
}

function gate(s,g,index){
  const f=site(0,0,g.x,g.z,g.turn),colour=index%3===0?gates[index%5]:plank
  for(const k of sides){
    f.box(k*1.159,.372,0,.188,1.719,.193,oak)
    f.box(k*1.159,1.243,0,.22,.098,.217,colour)
    f.obstacle(k*1.159,0,.197,.203)
    for(const y of [.34,.93])f.box(k*1.159,y,0,.201,.096,.207,iron)
    // Short rails flank the opening. Grade each length separately
    // on the rise from the chapel towards the foot of the allotments.
    const run=g.d<13?2:4
    for(let j=0;j<run;j++){
      const p=site(0,0,...f.point(k*(2.19+2.06*j),0),g.turn)
      p.box(k*1.03,.303,0,.092,1.486,.096,tar)
      for(const y of [.45,.855])p.box(0,y,0,2.079,.082,.057,plank)
      p.obstacle(0,0,2.06,.068)
      // A cropped thorn hedge grows behind portions of the post and
      // rail, leaving the gate leaf and the line of sight open.
      if(run>2&&(index+k+j*3)%5!==0){
        const h=.756+.134*((index+j)%5)
        p.box(0,h/2-.24,.512,2.086,h+.277,.69,'#4f6235')
        for(const m of [-.74,0,.71])
          p.ball(m,h-.131+.097*Math.sin(j+m),.523,.596,.368,.438,
            (index+j)%2?'#637644':'#5a6d3b')
      }
    }
    if(g.d>24&&(index+2*k)%3===0)broadleaf(s,...f.point(k*8.92,2.02),5.73+index%5)
  }
  // Hang each leaf open into the holding, clear of the road and path.
  const k=index%2?-1:1,leaf=face(f,k*1.086,.11,k*.211)
  for(const y of [.282,.524,.746,.998])leaf.box(0,y,.989,.082,.091,2.07,colour)
  for(const z of [.063,.974,1.978])leaf.box(0,.621,z,.097,.942,.109,colour)
  leaf.beam(0,.26,.055,0,.999,1.976,.081,colour)
  leaf.box(0,1.073,1.943,.121,.063,.416,iron)
  leaf.cyl(0,1.157,1.789,.038,.039,.18,iron,7)
  leaf.obstacle(0,.992,.093,2.031)
}

function garden(s,f,entry,index,angle,approach){
  const end=Math.min(21,entry.d-6.52)
  const walk=[f.point(0,1.01),[entry.x,entry.z],[entry.A,entry.B]]
  path(walk,1.51,{...gravel,colour:'#b3a07d'})
  if(end<3.76)return
  const side=index%2?-1:1
  parcel([f.point(-6.95,1.23),f.point(6.95,1.23),f.point(6.95,end),
    f.point(-6.95,end)],lawn)
  const last=Math.min(11.75,end-1)
  if(last>4){
    const soil={colour:index%2?'#937448':'#836c4f',height:.042,priority:6}
    const row={colour:index%3?'#637742':'#73804a',height:.28,priority:7}
    const bed=(x,X,material)=>parcel([f.point(x,2.6),f.point(X,2.6),f.point(X,last),f.point(x,last)],material)
    bed(side*1.64,side*5.79,soil)
    for(let i=0;i<6;i++)bed(side*(1.76+i*.678),side*(2.13+i*.678),row)
    if(index%3!==0)broadleaf(s,...f.point(-side*5.3,last),4.37+(index%5)*.43)
    const shrub=site(0,0,...f.point(-side*2.19,3.46))
    for(let j=0;j<4;j++){
      shrub.ball(j*.42*side,.368,j*.174,.42,.492,.54,j%2?'#636c38':'#4c6137')
      shrub.ball(j*.42*side,.746,j*.174,.13,.089,.128,index%2===0?'#d6c290':'#af7164')
    }
  }
  if(entry.d<24||angle!==approach)return
  // Adams fig. 4: a long straight path with beds and shrubs set
  // back from the entrance. Vegetable ridges, bean poles, fences
  // and their state of cultivation are interpretations.
  const length=entry.d-8.77
  const point=(x,z)=>f.point(x,z)
  for(const k of sides){
    const left=k*1.258,right=k*2.171
    parcel([point(left,12.43),point(right,12.43),point(right,length),point(left,length)],
      {colour:'#927758',height:.042,priority:4})
    for(let j=13.51;j<length;j+=4.16){
      const shrub=site(0,0,...point(k*1.733,j))
      const c=(index+Math.floor(j))%4
      shrub.ball(0,.311,0,.429,.413,.546,c%2?'#546c3a':'#667537')
      if(c!==0){
        const petal=c===1?'#a95d53':c===2?'#c18a66':'#dcc095'
        for(const m of sides)shrub.ball(.134*m,.626,m*.153,.108,.105,.125,petal)
      }
    }
    if(index%3!==1||k===side){
      const [a,b]=point(k*8.99,3.25),[A,B]=point(k*8.99,length)
      hedge(a,b,A,B,.765+.1*(index%4))
    }
  }
  if(index%4!==3){
    const row=site(0,0,...point(side*4.1,13.74),angle)
    for(let j=0;j<5;j++)for(const k of sides)
      row.beam(.829*j-1.66,0,k*.52,.829*j-1.66,1.875,-k*.1,.037,plank)
    row.box(0,1.579,0,3.95,.049,.054,oak)
  }
  if(index%3===2)broadleaf(s,...point(-side*5.31,length-2.3),5.83,true)
}

function holdings(s,plots,road,offset){
  for(const [i,[a,b,angle,type,x,z,approach=angle]] of plots.entries()){
    const index=i+offset,f=chartist(s,a,b,angle,type,index)
    const entry=entrance(road,a,b,approach)
    if(entry){
      gate(s,entry,index)
      garden(s,f,entry,index,angle,approach)
    }
    if(x)pump(x,z)
  }
}

// Orchard outlines from tree symbols, particularly 17k west of the
// Brize road and the fruit rows in 26a–c. Keep the open centre of
// each cottage approach and leave the much longer arable plots bare.
function orchards(s){
  for(const [a,b,n,m,dx,dz] of [
    [-20017,-3825,12,9,16.09,-1.91],
    [-19991,-3477,7,3,16.43,-.65],[-19998,-3426,6,2,16.58,.28],
    [-19837,-3393,9,3,16.01,1.2],[-19866,-3342,4,1,15.6,2.98]
  ]){
    const corner=(i,j)=>[a+dx*i-dz*j,b+dz*i+dx*j]
    parcel([corner(-.46,-.46),corner(n-.54,-.46),corner(n-.54,m-.54),corner(-.46,m-.54)],pasture)
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const [x,z]=corner(i,j),seed=i*97+j*37
      if(x< -19848&&x> -19895&&z> -3408&&z< -3347)continue
      if(x> -19900&&z> -3475&&z< -3454)continue
      if(x> -19832&&x< -19790&&z> -3389&&z< -3359)continue
      broadleaf(s,x+.84*Math.sin(seed),z+1.02*Math.cos(seed),4.24+seed%7*.49,true)
    }
  }
  for(const [x,z] of [
    [-19704,-4055],[-19691,-4049],[-19716,-4038],[-19704,-4035],[-19690,-4031],
    [-19778,-3917],[-19767,-3919],[-19778,-3890],[-19759,-3888],
    [-19820,-3815],[-19797,-3819],[-19779,-3821],[-19763,-3810],
    [-19793,-3793],[-19779,-3797],[-19762,-3793],[-19801,-3759],[-19786,-3759],
    [-19746,-3734],[-19732,-3726],[-19750,-3715],[-19729,-3707],[-19711,-3716],
    [-19745,-3699],[-19708,-3698],[-19744,-3686],[-19730,-3670],[-19717,-3661],
    [-19693,-3668],[-19756,-3651],[-19733,-3653],[-19711,-3650],[-19749,-3624],
    [-19758,-3605],[-19743,-3611],[-19715,-3605],[-19732,-3607],[-19779,-3587],
    [-19764,-3583],[-19744,-3581],[-19723,-3583],[-19707,-3587],
    [-19793,-3563],[-19779,-3561],[-19762,-3558],[-19616,-3261],[-19605,-3252],
    [-19628,-3223],[-19633,-3209],[-19594,-3226],[-19514,-3292],[-19501,-3299],
    [-19514,-3272],[-19379,-3361],[-19366,-3369],[-19360,-3341],[-19344,-3343],
    [-19357,-3324],[-19348,-3337],[-19332,-3336]
  ])broadleaf(s,x,z,4.1+Math.abs(x*7+z)%6*.61,true)
}

// The survey distinguishes solid boundaries from lightly dotted
// divisions. Reserve hedges for the former. Draw the long strips of
// tillage across the contours, using turf and soil as field colours.
function hedge(a,b,A,B,h=1.2){
  const angle=Math.atan2(B-b,A-a),length=Math.hypot(A-a,B-b)
  const n=Math.ceil(length/5.8),w=length/n
  for(let i=0;i<n;i++){
    const u=(i+.5)/n
    const p=site(0,0,a+(A-a)*u,b+(B-b)*u,angle)
    p.box(0,h*.37-.36,0,w+.022,h+.71,1.07,'#4d5b33')
    for(const k of sides)p.ball(k*w/4,h-.197+.09*Math.sin(i*13+k),0,
      .355*w,.38,.683,i%3?'#62743e':'#596935')
    p.obstacle(0,0,w,.95)
  }
}

function strips(){
  for(const [a,b,A,B] of [
    [-20040,-4381,-20040,-4146],[-20040,-4146,-19654,-4195],
    [-19700,-4394,-19712,-4184],[-19832,-4362,-19840,-4103],
    [-19840,-4103,-19847,-3995],[-19847,-3995,-19849,-3912],
    [-19849,-3912,-19843,-3818],[-20030,-3835,-20012,-3669],
    [-20012,-3669,-19847,-3691],[-19847,-3691,-19829,-3658],
    [-19821,-3648,-19823,-3623],[-19823,-3614,-19825,-3592],[-19825,-3592,-19809,-3595],
    [-19995,-3491,-19836,-3497],[-20005,-3395,-19899,-3385],
    [-19836,-3402,-19602,-3391],[-19856,-3353,-19708,-3341],
    [-19554,-4362,-19330,-4319],[-19330,-4319,-19488,-3661],
    [-19488,-3661,-19412,-3500],[-19412,-3500,-19364,-3470],
    [-19364,-3470,-19305,-3435],[-19305,-3435,-19232,-3299],
    [-19232,-3299,-19373,-3186],[-19373,-3186,-19507,-3105],
    [-19718,-4044,-19728,-4021],[-19770,-3883,-19787,-3888],
    [-19746,-3646,-19758,-3646],[-19774,-3615,-19756,-3613],
    [-19756,-3613,-19770,-3598],[-19366,-3341,-19362,-3309]
  ])hedge(a,b,A,B,1.04+Math.abs(b)%6*.11)
  // Plot ends taken at the old outer hedge, not the post-war roads.
  const bands=[
    [-19560,-4356,-19334,-4316],[-19580,-4319,-19348,-4261],
    [-19597,-4283,-19357,-4223],[-19617,-4246,-19366,-4181],
    [-19637,-4209,-19378,-4134],[-19666,-4156,-19390,-4086],
    [-19682,-4117,-19403,-4037],[-19698,-4073,-19417,-3984],
    [-19722,-4029,-19433,-3924],[-19738,-3983,-19447,-3867],
    [-19742,-3940,-19460,-3813],[-19739,-3874,-19473,-3745],
    [-19738,-3806,-19485,-3680],[-19747,-3754,-19488,-3658]
  ]
  for(let j=1;j<bands.length;j++){
    const [a,b,A,B]=bands[j-1],[x,z,X,Z]=bands[j]
    const strip=(u,v)=>[[a+(A-a)*u,b+(B-b)*u],[a+(A-a)*v,b+(B-b)*v],
      [x+(X-x)*v,z+(Z-z)*v],[x+(X-x)*u,z+(Z-z)*u]]
    const field={colour:['#9f9a5a','#8d904d','#958d4f','#99924c','#947951'][j%5],height:.227,priority:-2}
    parcel(strip(.335,.993),field)
    for(let i=0;i<6;i++)parcel(strip(.34+i*.036,.36+i*.036),
      {colour:j%2?'#817347':'#758248',height:.202,priority:-1})
  }
}

export function charterville(s){
  const brize=minsterLovellRoads.find(([line])=>line.at(-1)[0]===-20030)
  const upper=minsterLovellRoads.find(([line])=>line[0][0]===-20040)
  const spur=minsterLovellRoads.find(([line])=>line[0][0]===-19899)
  holdings(s,crescent,upper,0)
  holdings(s,witneyRoad,minsterLovellRoads[0],8)
  holdings(s,east,brize,11)
  holdings(s,west,brize,37)
  holdings(s,bushey,spur,56)
  school()
  chapel()
  pump(-19817,-4376.3)
  barn(-19456,-4490.5,-19440.8,-4487.4,3.722,2.67,slate)
  barn(-19600.3,-3317.4,-19590.1,-3320.3,3.45,2.36)
  barn(-19289.1,-3334.6,-19280.1,-3334.6,5.71,2.96)
  barn(-19290,-3396.5,-19295.6,-3407.5,4.71,2.61)
  pump(-19852.6,-4381.43)
  orchards(s)
  strips()
}
