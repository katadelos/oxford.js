// County Hall, New Road, c.1907. HE 1047201; Henry Taunt, POX0091396
// (1885); OCC County Hall commemorative collection, New Road c.1910,
// and the October 1910 valuation survey. The screen, lower porch and
// projecting upper order are independently set out on that survey.
// Preserve the two street corners of the 25-inch block. The court wall
// at the rear and the offset gate give checks on depth and orientation.
import {enclosure,fasces} from './countyHallScreen.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {projection} from '../../architecture/stoneRange.js'
import {range,courts} from './countyHallCourts.js'
import {wall,dress,coping,baseStone,door,lights,loop,turret,battlement,corbels,datedHood} from './countyHallStone.js'

const source='HE 1047201, POX0091396, OCC Oct 1910 survey and New Road postcard c.1910'

function bay(f,x,id){
  const g=face(f,x,0)
  // Twin lower lights separated by a short shaft, visible below the
  // main sill on the New Road side. The end bays repeat the pairing.
  for(const k of sides){
    f.opening({kind:'sash',id:id+'-lower-'+k,x:x+k*.467,y:1.187,width:.765,height:1.31,lights:2,rows:4})
    g.box(k*.93,1.187,.014,.159,1.58,.171,dress)
  }
  g.cyl(0,1.187,.037,.109,.124,1.31,dress,10)
  for(const y of [.474,1.9]){
    g.box(0,y,.039,2.06,.152,.237,dress)
    g.box(0,y,.086,.355,.187,.261,dress)
  }
  g.box(0,8.145,.044,3.91,.17,.246,dress)
  const dentils=retain(g,'dentils')
  for(let j=-2;j<=2;j++)dentils.box(j*.739,7.99,.041,.147,.174,.185,dress)
  for(const k of sides)g.box(k*1.588,5.813,.039,.843,.088,.178,coping)
}

function pier(f,x,width){
  const g=face(f,x,0)
  g.box(0,2.288,.116,width,6.966,.253,wall)
  g.box(0,7.603,.168,width+.091,3.616,.398,wall)
  for(const k of sides){
    g.box(k*(width/2-.111),2.929,.211,.216,5.72,.077,dress)
    g.box(k*(width/2-.084),7.05,.337,.211,2.415,.094,dress)
  }
  loop(g,0,7.227,.357,.936)
  g.box(0,5.794,.189,width+.202,.13,.514,coping)
  g.box(0,9.663,.168,width+.091,.556,.398,wall)
  g.box(0,9.97,.161,width+.172,.189,.546,coping)
}

function fortress(f){
  const {front,model}=f
  const upper=projection(model,'watch',face(front,0,1.29),
    {width:5.04,base:-.92,top:11.28,depth:1.29,wall})
  upper.part('east-turret',{kind:'turret',x:-2.52,y:10.16,z:.028,height:5.06,width:2.19,depth:2.19})
  upper.part('lettering',{kind:'inscription',x:0,y:9.56,width:3.93,height:2.31,depth:.22})
  lights(upper,[['upper-sash',0]],1.206,7.21,8.795)
  datedHood(upper)
  battlement(upper,4.34,11.28,5)
  const porch=range(face(front,0,3.31),'porch',6.26,2.02,5.96,source,-1.04)
  const p=porch.front
  const sill=gradedSill(p,0,2.41,.103)
  door(p,sill)
  p.box(0,sill-.093,.091,3.11,.181,.334,coping)
  corbels(p,6.26,5.877,11)
  p.box(0,5.924,.073,6.64,.132,.377,dress)
  p.box(0,6.338,-.019,6.64,.733,.398,wall)
  battlement(face(p,0,.194),6.64,6.705,8)
  for(const k of sides){
    const flank=projection(model,k<0?'east-stage':'west-stage',face(front,4.035*k,1.12),
      {width:3.03,base:-1.04,top:9.681,depth:1.12,wall})
    lights(flank,[['stair',0]],.862,2.59,5.147)
    loop(flank,0,7.07,0,.925)
    for(const j of sides)flank.box(j*1.349,4.103,.038,.335,8.602,.132,dress)
    flank.box(0,5.124,.05,3.17,.101,.149,coping)
    corbels(flank,3.03,8.519,5)
    flank.box(0,8.577,.079,3.29,.136,.321,dress)
    flank.box(0,9.137,.082,3.29,1.066,.286,wall)
    battlement(face(flank,0,.226),3.29,9.68,4)
    const post=face(p,k*2.486,0)
    post.box(0,2.522,.061,1.277,6.588,.151,wall)
    post.box(0,3.597,.145,.439,1.522,.063,dress)
    post.box(0,3.597,.18,.124,1.165,.039,'#615543')
    const end=k<0?porch.east:porch.west
    lights(end,[['lobby',0]],.754,2.51,4.035)
    corbels(end,2.021,5.877,3)
    end.box(-k*.092,5.924,.073,2.202,.132,.377,dress)
    end.box(0,6.338,-.019,1.994,.733,.398,wall)
    battlement(face(end,0,.194),1.79,6.705,3)
    const lamp=face(p,k*2.13,.528)
    lamp.box(0,.56,0,.644,1.59,.656,wall)
    lamp.box(0,1.332,0,.749,.161,.754,dress)
    lamp.obstacle(0,0,.69,.736)
    fasces(lamp,0,0,1.408)
    turret(upper,k*2.52)
  }
}

export function millQuarter(){
  const s=site(0,0,57.03,335.18,.55-pi)
  const hall=range(s,'courts',31.6,18.65,9.34,source)
  const f=hall.front
  f.box(0,9.811,.041,31.75,.168,.336,coping)
  f.box(0,.101,.039,31.62,.361,.197,baseStone)
  s.block(0,.56,11.1,1.12)
  fortress(hall)
  courts(hall)
  enclosure(s)
  const windows=[['nisi-1',-12.668],['nisi-0',-7.804],['crown-0',7.804],['crown-1',12.668]]
  lights(f,windows,1.64,2.61,5.84,false)
  for(const [id,x] of windows)bay(f,x,id)
  for(const k of sides){
    pier(f,k*10.236,1.017)
    pier(f,k*15.249,1.092)
  }
}
