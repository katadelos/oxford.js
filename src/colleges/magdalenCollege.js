import {magdalenStreet} from './magdalenStreet.js'
import {masonry} from '../districts/west/castle.js'
import {magdalenCloister,arcade} from './magdalenCloister.js'
import {crest,range,lancet,tip} from './collegeGothic.js'
import {court} from '../survey/eastSurvey.js'
import {parcel} from '../landscape/cover.js'
import {tree} from '../landscape/trees.js'
import {world} from '../survey/southRoads.js'
import {run,face,surface,pitch,arch,opening,sash,door,pediment,stack,
  ash,trim,shadow,stone,lead,iron,pi,sides} from '../districts/central/highSouthStone.js'

const buff='#d1bc97'
// Riverside Project, Donald Insall Associates, pls 2.21, 2.29–31.
// 1906 boundaries with the late Victorian kitchen and east garden. H.
// Taunt's 1880s view supplies the ivy, shrub beds and turreted skyline.
// Heights of the service rooms and the yard-facing windows are estimated.
const span=range.bind(null,court)
function stoneRange(f,d,h,r,c=stone){
  masonry(f,0,h/2-.81,-d/2,f.w,h+1.62,d,c,0,'ashlar')
  f.block(0,-d/2,f.w,d)
  pitch(f,0,h,-d/2,f.w,d,r,'#716560',c)
  for(const k of sides)f.box(0,h-.087,-d/2+k*d/2,f.w+.14,.176,.37,trim)
  return face(f,0,-d,pi)
}

function riverside(g){
  const kitchen=span(74.25,-8.34,13.91)
  const rear=stoneRange(kitchen,19.42,10.53,3.77)
  for(let i=-1;i<=1;i++){
    for(const f of [kitchen,rear]){
      opening(f,i*4.2,6.46,2.31,2.94)
      opening(f,i*4.2,1.88,1.48,1.87,2)
    }
    stack(kitchen,i*4,14,-8,3)
  }
  const river=face(kitchen,6.955,-9.71,pi/2)
  crest(river,19.42,10.36,14)
  for(let j=-2;j<=2;j++){
    const x=j*3.78
    opening(river,x,2.08,1.61,2.18,2)
    lancet(river,x,4.82,1.91,4.8,2,.95)
    river.box(x-1.77,4.86,.28,.55,10.11,.72,ash)
  }
  // Narrow range south of the garden. Stop at the diagonal river path.
  const service=span(73.14,-27.51,11.44)
  const garden=stoneRange(service,7.2,6.39,2.27)
  crest(garden,11.44,6.43,9)
  for(let j=-1;j<=1;j++){
    opening(garden,j*3.31,4.63,1.58,1.86,2)
    if(j)opening(garden,j*3.31,1.69,1.32,1.63,2)
    else door(garden,0)
  }
  for(const k of sides){
    const f=face(service,k*5.72,-3.6,k*pi/2)
    for(const y of [1.74,4.76])opening(f,0,y,1.65,1.77,2)
    tip(garden,k*5.34,6.37,0,2.21,.46)
  }
  // North of the kitchen, keep the link to the cloister free.
  surface(g,...court(72.19,-63.95),9.08,27.7,court.bearing,.045,'#728445')
  for(const [x,z,h] of [[73,-38,4.2],[77,-41,4.6],[71,-59,5.6],[71,-73,4.9]])
    tree(g,...world(...court(x,z)),h)
  const bed=span(69.04,-51,1)
  for(let i=0;i<30;i++){
    const z=-27+i*1.38
    if(Math.abs(z-2.57)<2.93)continue
    bed.ball(.27*Math.cos(i*1.31),.41,z,.69,.58+.26*Math.cos(i),.99,i%3?'#536038':'#697239')
  }
}

function lodgings(){
  // Earth west elevation, 116:23. Keep the narrow gap on the south
  // of the annexe for the approach from St Swithun's.
  const school=span(-16.675,-64.28,26.4,-pi/2)
  const yard=stoneRange(school,10.25,10.64,5.07)
  for(const side of [school,yard]){
    for(const y of [.53,4.36,9.98])side.box(0,y,.079,26.4,.182,.311,trim)
    for(let i=-3;i<=3;i++){
      const x=i*3.54
      if(i===-2)door(side,x,1.57,2.91)
      else opening(side,x,2.19,1.59,1.98,2)
      lancet(side,x,5.03,2.04,4.41,3,1.05)
      side.box(x-1.62,4.71,.18,.46,10.39,.5,stone)
    }
  }
  for(const k of sides){
    const end=span(-11.55,k>0?-51.08:-77.48,10.25,k>0?0:pi)
    for(const y of [.54,3.74,7.41,10.62])end.box(0,y,.068,10.36,.184,.32,trim)
    for(const y of [1.98,5.49,8.98])opening(end,0,y,y===5.49?2.55:1.74,2.01,y===5.49?3:2)
    lancet(end,0,11.39,1.44,2.54,2,.71)
    for(const j of sides)end.beam(j*5.19,10.63,.132,0,15.82,.132,.213,trim)
    end.box(4.16,6.04,.1,2.28,13.44,2.06,stone)
    crest(face(end,4.16,1.11),2.26,12.95,3)
    for(const y of [3.72,8.62])opening(face(end,4.16,1.134),0,y,.56,1.34,1)
    stack(school,9*k,15.62,-5.12,3,stone)
  }
  const rooms=span(.52,-51.16,14.18)
  for(const f of [rooms,stoneRange(rooms,13.64,9.07,3.47,ash)]){
    for(let i=-1;i<=1;i++)for(const h of [2.51,6.52])sash(f,i*4.31,h,1.62,2.46)
    f.box(0,4.38,.06,14.18,.215,.373,trim)
  }
  const annex=span(-29.13,-43.44,10.44)
  const back=stoneRange(annex,13,8.46,4.03)
  for(const side of [annex,back,face(annex,-5.22,-6.5,-pi/2),face(annex,5.22,-6.5,pi/2)]){
    const end=side!==annex&&side!==back
    const width=end?13:10.44
    for(const y of [.46,4.11,8.21])side.box(0,y,.071,width,.166,.347,trim)
    for(let j=-1;j<=1;j++){
      const x=j*width*.316
      if(!j&&!end)door(side,x,1.46,2.83)
      else opening(side,x,2.04,1.48,1.82,2)
      opening(side,x,6.04,1.89,2.09,3)
    }
    if(end){
      opening(side,0,9.75,1.51,1.62,2)
      for(const k of sides)side.beam(0,12.56,.108,k*6.61,8.45,.108,.221,trim)
    }
  }
  stack(annex,3.49,12.36,-6.5,3,stone)
}

// Historic England 1199727 / Oxford UAD MOX15418. Twenty-seven bays,
// the Harrison wings before the 1925 refacing. Earth 26:9 and 206:12
// at 1150,200. End pavilions each take three bays and the portico five.
function newBuilding(){
  const n=span(28.66,-141.07,97.2),step=3.6
  const back=face(n,0,-4.1)
  back.w=n.w
  const grove=face(back,0,-9.32,pi)
  masonry(back,0,6.83,-4.66,n.w,16.16,9.32,'#c2ac88',0,'ashlar')
  back.block(0,-4.66,n.w,9.32)
  // The retained end descends below the millstream waterline. Keep the
  // stone footing inside the pavilion instead of extending the lawn.
  masonry(n,n.w/2-5.4,-2.45,-6.18,10.8,2.57,14.49,'#a89370',0,'ashlar')
  pitch(n,0,14.91,-6.125,n.w,14.59,3.08,lead)
  const warm='#c7ac80'
  for(const [start,count,z] of [[-13,3,1.07],[-10,8,0],[-2,5,1.17],[3,8,0],[11,3,1.07]]){
    const x=(start+(count-1)/2)*step,w=count*step
    const f=face(n,x,z),pavilion=count===3
    const color=pavilion?'#c69961':warm
    masonry(f,0,9.86,-2.11-z/2,w,9.81,4.22+z,color,0,'ashlar')
    if(pavilion){
      masonry(f,0,1.84,-2.11-z/2,w,6.51,4.22+z,color,0,'ashlar')
      f.block(0,-2.08-z/2,w,4.16+z)
      for(const y of [.39,.86,1.61,4.54])f.box(0,y,.08,w,.144,.327,stone)
    }else{
      // Each arch opens into the continuous covered walk.
      arcade(f,w,count,2.72,3.04,1.38,.874,5.11,true)
      f.box(0,4.987,-2.41,w,.261,4.57,shadow)
      for(let j=0;j<=count;j++){
        const u=(j-count/2)*step
        f.box(u,1.29,-.437,.88,3.57,.873,stone)
        f.obstacle(u,-.437,.88,.873)
        for(const y of [.28,2.91])f.box(u,y,-.42,1.138,.21,1.13,trim)
        if(j===count)continue
        arch(f,u+step/2,3.04,1.412,1.421,.054,.174,trim)
        f.box(u+step/2,4.34,.082,.293,.539,.228,trim)
      }
    }
    for(const y of [5.01,5.4,9.72,14.48,14.87])f.box(0,y,.071,w+.07,y===5.01?.296:.154,y===14.87?.878:.481,trim)
    for(const k of sides)f.box(k*(w/2-.277),9.97,.11,.57,9.512,.326,stone)
    for(let j=0;j<count;j++){
      const u=step*(j-(count-1)/2)
      for(const y of [7.39,11.92]){
        sash(f,u,y,1.38,2.539)
        f.box(u,y+1.421,.123,1.779,.17,.362,y>10?stone:trim)
      }
      if(pavilion)f.box(u,2.56,.034,1.49,2.29,.16,'#b89364')
      if((j+start)%4===0)door(back,x+u,1.384,3.02)
      else sash(back,x+u,2.39,1.44,2.56)
    }
  }
  // Roofs of the open sections span the full depth of the loggia.
  n.box(0,14.797,-1.45,n.w,.24,5.33,lead)
  for(let j=-13;j<=13;j++){
    const x=j*step
    for(const y of [2.51,7.44,11.95])sash(grove,x,y,1.44,2.54)
    if(j%4===0)stack(n,x,17.98,-8.91,3)
    const dormer=face(grove,x,-1.02)
    dormer.box(0,15.51,-.677,1.38,1.52,1.69,lead)
    sash(dormer,0,15.57,.902,.911,2)
    pitch(face(dormer,0,-1.09,pi/2),0,16.148,0,2.34,1.49,.559,lead)
  }
  for(const y of [1.08,5.11,9.79,14.76])grove.box(0,y,.06,n.w,.187,.55,trim)
  for(const f of [face(n,0,1.17),grove]){
    pediment(f,0,14.89,18.39,3.45,buff)
    f.cyl(0,16.15,.234,.67,.67,.197,stone,16,0,pi/2)
    f.cyl(0,16.15,.36,.47,.47,.101,shadow,16,0,pi/2)
  }
  for(const k of sides){
    const end=face(n,k*n.w/2,-6.15,k*pi/2)
    for(const y of [5.11,9.79,14.76])end.box(0,y,.048,14.45,.176,.458,trim)
    for(const x of [-4.1,0,4.1])for(const y of [2.51,7.44,11.95])sash(end,x,y,1.386,2.54)
  }
  for(const [x,w] of [[-5.87,17.48],[17.1,21.76],[43.32,22.34],[67.19,19.13]])
    parcel([court(x-w/2,-135.17),court(x+w/2,-135.17),court(x+w/2,-93.97),court(x-w/2,-93.97)],
      {colour:'#788b46',height:.052})
}

export function magdalenCollege(g){
  magdalenStreet(g)
  magdalenCloister(g)
  lodgings()
  riverside(g)
  newBuilding()
  // Low coped wall with intermittent piers and a clipped hedge, as
  // seen in the view from west of the chapel. Leave the lodge opening.
  for(const line of [[991.38,278.98,1018.45,292.15],[1018.45,292.15,1036.81,305.45]]){
    const f=run(...line),n=Math.round(f.w/4.21)
    f.box(0,.19,0,f.w,1.19,.52,stone)
    f.box(0,.82,0,f.w,.15,.67,trim)
    f.box(0,1.19,-.65,f.w,1.67,.77,'#3d512a')
    f.obstacle(0,-.33,f.w,1.15)
    for(let i=0;i<=n;i++){
      const x=f.w*(i/n-.5)
      f.box(x,.58,0,.69,2.02,.79,buff)
      f.box(x,1.6,0,.78,.18,.94,trim)
      f.gable(x,1.69,0,.71,.28,.77,ash)
      f.box(x,1.18,.024,.39,.31,.85,shadow)
    }
    for(const y of [1.14,1.45])f.box(0,y,0,f.w,.052,.052,iron)
  }
}
