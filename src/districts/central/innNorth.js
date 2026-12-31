import {house,frontage,light,back,lobby,architrave,ledge,keystone,fillet,cornice,
  green,oak,putty,dress,old,stone,buff,red,tiles,iron} from '../../union/streetFabric.js'
import {face,pi,sides,brickHead} from '../../architecture/range.js'
import {column} from '../../architecture/classical/orders.js'
import {entablature,pediment} from '../../architecture/classical/portico.js'
import {jointedArch} from '../../architecture/masonry/jointedStone.js'
import {runMoulding} from '../../architecture/geometry/moulding.js'
import {samples} from '../../architecture/geometry/surfaces.js'
import {picket,scroll} from '../../architecture/craft/wrought.js'
import {parcel,gravel,lawn,path} from '../../landscape/cover.js'
import {shrub,standard} from '../../landscape/trees.js'
import {ivy} from '../../landscape/shoots.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'

const source='OS SP 511 063, Kelly’s Oxfordshire 1895 clubs and 1899 New Inn Hall Street.'
const inferred='Lost elevations. Heights, order, glazing and letter forms conjectural within the OS outline.'
function range(s,id,from,to,depth,eaves,rise,wall,extra){
  return house(s,{id:'new-inn-hall/'+id,source,inferred,from,to,depth,eaves,rise,wall,...extra})
}

// The Liberal Hall of 1877. The club and its materials are recorded.
// Retain the narrow return to the grocer’s yard south of the portico.
function club(s){
  const {front:f,rear,returns}=range(s,'reform-club',[124.91,167.05],[129.17,177.86],
    14.46,8.18,3.63,stone,{parapet:true,ends:[1],setback:.658})
  const spring=lobby(f,0,1.678,2.339,{step:.279,fan:.522,paired:true,paint:green,setback:.618})
  jointedArch(face(f,0,.167),{base:.269,width:1.939,spring:spring+.532,rise:0,depth:.274,
    band:.217,count:9,rows:6,arris:.013,key:false})
  for(const k of sides){
    for(const [j,u] of [2.372,4.461].entries()){
      const x=k*u
      light(f,'office-'+x,x,1.874,1.223,2.072,3,'sash',4,putty,{blind:j?.31:.185})
      architrave(f,x,1.874,1.223,2.072,true)
      light(f,'hall-'+x,x,5.696,1.358,2.829,3,'fan',5,putty,{drape:'#86665a'})
      jointedArch(face(f,x,.112),{width:1.404,spring:6.435,base:4.262,band:.172,
        count:11,depth:.174,rows:5,arris:.011})
    }
    for(const x of [k*1.373,k*5.474]){
      const z=Math.abs(x)>2?.027:.188
      f.box(x,1.535,z,.494,3.508,.317,old)
      for(const v of [.486,.578,3.103])ledge(f,x,v,.546,fillet,z+.179,dress,z+.216)
      f.box(x,3.538,z,.518,.501,.391,stone)
      f.box(x,3.843,z+.058,.659,.134,.67,dress)
      column(f,{x,y:3.91,z:z+.058,radius:.204,height:3.698,order:'ionic',flutes:20})
    }
    column(f,{x:k*1.243,y:.254,z:.452,radius:.188,height:2.959,order:'doric',flutes:16})
    f.box(k*1.243,.077,.388,.612,.354,.79,old)
  }
  light(f,'central',0,5.658,1.784,2.847,4,'fan',6,putty,{drape:'#7e5b51'})
  jointedArch(face(f,0,.173),{width:1.841,spring:6.202,base:4.223,band:.152,depth:.236,count:13})
  keystone(f,0,7.004,.294,.357,.255)
  entablature(f,{y:3.213,width:3.103,height:.685,depth:.724,dentils:17})
  f.sign('REFORM CLUB',0,3.51,.739,2.647,.173,iron.tint,'#dbcaa2')
  for(const y of [3.37,4.031])ledge(f,0,y,f.w,fillet,.071,dress,.123)
  entablature(f,{y:7.608,width:f.w+.132,depth:.479,height:.647,dentils:59})
  f.box(0,8.423,-.082,f.w,.39,.393,stone)
  ledge(f,0,8.511,f.w+.18,fillet,.079,dress,.371)
  pediment(f,{y:8.35,z:.479,width:4.029,rise:1.018,depth:.78})
  back(rear,5,[5.792],2)
  for(const [i,x] of [-5.422,-2.832,-.231,2.513,5.123].entries())
    light(returns[1],'committee-'+i,x,5.746,1.342,2.319,3,'fan',5)
}

// The school lay behind the street entrance. Wesley's Oxford, Oxford's
// Methodist Heritage, p.3: the new halls to the north of the church
// belong to the 1930s. Leave the walk between school and church open.
function school(s){
  const {front:f,rear,returns}=range(s,'school',[89.47,199.03],[116.86,187.51],
    8.17,7.43,2.91,red,{ends:sides,setback:.442,pots:[[-13.762,2],[13.762,2]]})
  for(const g of [f,rear]){
    for(const [j,x] of samples(9,t=>(t-.5)*(g.w-.44)).entries()){
      g.box(x,3.366,.037,.379,7.519,.243,buff)
      ledge(g,x,.491,.513,fillet,.105,old,.223)
      ledge(g,x,6.881,.502,fillet,.163,dress,.232)
      if(!j||j===9)continue
      g.box(x,6.307,.139,.246,1.204,.172,red)
    }
    for(let j=-4;j<=4;j++){
      const x=j*(g.w-.44)/9
      if(j===0&&g===f){
        const spring=lobby(g,x,1.622,2.24,{paired:true,step:.23,setback:.401,paint:oak,wall:red,fan:.534})
        ledge(g,x,spring+.592,2.229,fillet,.116,dress,.173)
      }else{
        light(g,'room-'+j,x,1.845,1.264,1.753,3,'fixed',4)
        brickHead(g,x,2.72,1.264,buff)
      }
      light(g,'schoolroom-'+j,x,5.212,1.57,2.476,4,'segmental',6,putty)
      jointedArch(face(g,x,.077),{width:1.613,base:3.924,spring:6.222,rise:.23,depth:.136,
        palette:[red,buff,red],count:11,rows:6,key:false,band:.151,arris:.008})
    }
    if(g===f){
      pavedApron(g,-1.48,.043,2.96,1.691,4,3,.109,.051)
      for(const k of sides){
        const w=g.w/2-1.094
        ledge(g,k*(1.094+w/2),.598,w,fillet,.066,stone,.155)
      }
    }else ledge(g,0,.598,g.w,fillet,.066,stone,.155)
    for(const y of [3.606,6.716])ledge(g,0,y,g.w,fillet,.066,stone,.155)
  }
  for(const k of sides){
    const side=returns[k]
    for(const x of [-1.641,1.641])for(const y of [1.831,5.283]){
      light(side,'stair-'+x+'-'+y,x,y,1.341,1.853,3,'segmental',4)
      jointedArch(face(side,x,.081),{width:1.368,base:y-.926,spring:y+.696,rise:.234,
        band:.156,count:9,rows:5,key:false,palette:[red,buff],joint:.008,arris:.007})
    }
    light(side,'loft',0,8.041,1.091,1.069,2,'casement',3)
    for(const y of [.598,3.606,6.716])ledge(side,0,y,side.w,fillet,.066,stone,.164)
    if(k<0)ivy(side,[[-3.236,1.607,.131,.401,1.477],[-3.278,3.153,.113,.452,.786],
      [-2.728,3.704,.173,.963,.28],[-3.193,4.286,.152,.504,.695]])
  }
  const {front:entry,rear:yard,returns:flanks}=range(s,'school-door',[122.91,185.08],[120.64,179.79],
    6.32,5.91,2.19,buff,{setback:.592,hip:true,ends:[-1,1]})
  const spring=lobby(entry,0,1.447,2.362,{paint:oak,step:.252,paired:true,fan:.723,round:true,setback:.55})
  jointedArch(face(entry,0,.137),{width:1.724,spring,base:.231,depth:.208,band:.273,rows:6,count:11})
  ledge(entry,0,3.767,entry.w-.17,fillet,.124,dress,.187)
  ledge(entry,0,5.612,entry.w,cornice)
  // A round stair light with a pierced grille in a square brick field.
  const y=4.756,r=.619
  entry.cyl(0,y,.011,r,r,.048,'#374346',40,0,pi/2)
  runMoulding(entry,{path:samples(48,t=>[r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t),.045],true),
    section:[[-.048,-.066],[-.048,.086],[-.013,.117],[.039,.117],[.039,.088],[.103,.088],[.103,-.067]],
    plane:'elevation',loop:true,colour:dress})
  for(let j=0;j<8;j++){
    const a=pi*j/4
    entry.beam(0,y,.073,.588*Math.cos(a),y+.588*Math.sin(a),.073,.029,iron)
  }
  entry.ball(0,y,.078,.112,.112,.049,putty)
  for(const k of sides){
    light(entry,'side-'+k,k*1.99,1.846,.707,1.894,2,'segmental',5,putty,{leaded:true})
    light(yard,'upper-'+k,k*1.118,4.336,1.104,1.414)
  }
  for(const k of sides){
    const g=flanks[k]
    for(const x of [-1.36,1.36])for(const y of [1.854,4.444]){
      const w=y>3?.947:1.04
      light(g,'entry-'+x+'-'+y,x,y,w,1.719,2,'segmental',4,putty,{leaded:y>3})
      jointedArch(face(g,x,.073),{width:w+.036,spring:y+.633,rise:.23,base:y-.869,
        band:.144,palette:[buff,red,buff],rows:5,key:false,depth:.151,count:9,arris:.01})
    }
    ledge(g,0,3.177,g.w,fillet,.127,dress,.187)
    ledge(g,0,5.612,g.w,cornice)
  }
  historicDoor(yard,{id:'yard',sill:.15,width:1.264,height:2.254,head:'segmental',hardware:'scroll'})
}

function yards(s){
  // Short ranges behind the Royal Champion and south of the club.
  for(const [id,a,b,d,h,r,wall,bays,door] of [
    ['shed',[92.88,172.69],[96.94,171.74],7.89,3.39,1.66,buff,2,1],
    ['mews',[101.91,175.51],[96.24,157.54],1.57,3.22,.69,red,5,2],
    ['mews-end',[96.489,158.318],[101.805,157.93],1.71,4.58,1.31,buff,2,0],
    ['side',[129.26,178.04],[130.96,181.87],4.27,4.79,1.32,buff,2,1],
    ['court',[140.39,163.18],[146.83,160.92],2.44,4.27,.87,red,3,0]
  ]){
    const {front:f,rear}=range(s,id,a,b,d,h,r,wall,{cover:tiles})
    for(let j=0;j<bays;j++){
      const x=((j+.5)/bays-.5)*f.w
      if(j===door)historicDoor(f,{id:'service',x,sill:.133,height:2.382,width:1.194,head:'segmental',
        paired:bays===5,hardware:'strap',paint:'#453a2c'})
      else light(f,'turner-'+j,x,1.771,Math.min(f.w/bays*.53,1.246),1.628,3,'casement',4)
    }
    if(d>2)back(rear,bays,[],door)
  }
  // Close the south walk onto the shoulder of Wesley's tower.
  // Leave the east end of the school facing its own little court.
  for(const [x,z,X,Z,h] of [[122.49,161.88,124.91,167.05,1.81],[122.91,185.08,125.021,194.82,1.18],
      [118.266,174.041,120.64,179.79,1.84],[96.187,157.615,90.48,159.72,1.96],
      [90.48,159.72,87.788,163.43,1.96]]){
    const f=frontage(s,[x,z],[X,Z]),w=f.w
    if(z===185.08){
      f.box(0,.036,0,w,.643,.373,red)
      for(let j=0;j<46;j++)picket(f,{x:(j/45-.5)*w,y:.331,height:1.021,tip:.13,twisted:false})
      for(const y of [.445,1.142])f.box(0,y,0,w,.037,.048,iron)
      for(const k of sides)scroll(f,{x:k*(w/2-.134),y:1.264,radius:.106,hand:k,to:[k*w/2,1.141,0]})
    }else f.box(0,h/2-.26,0,w,h+.52,.31,red)
    ledge(f,0,(z===185.08?.32:h)-.025,w+.076,fillet,.095,stone,.311)
    f.block(0,0,w,.31,false)
    for(const k of sides){
      const u=k*w/2
      if(x===90.48&&k<0)continue
      const d=z===185.08?.351:.407
      f.box(u,h/2-.238,0,d,h+.603,d,red)
      f.box(u,h-.097,0,d+.065,.049,d+.066,buff)
      f.box(u,h+.114,0,d+.123,.135,d+.112,old)
      f.box(u,h+.208,0,d+.047,.054,d+.054,dress)
      if(x===122.49&&k<0){
        f.box(u,h+.267,0,.372,.091,.372,stone)
        f.ball(u,h+.427,0,.163,.172,.163,dress)
        for(const v of [.265,1.553]){
          f.cyl(u-.238,v,0,.025,.025,.171,iron,10)
          f.box(u-.201,v-.086,0,.149,.023,.038,iron)
        }
      }
    }
  }
}

// In 1909 this is still an open strip between the two buildings.
// Use the three entrances to set the service walk, keeping a railed
// planted edge only at the street. Planting and surfaces conjectural.
function schoolWalk(s){
  const dust={...gravel,priority:14,colour:'#b7a98a'}
  parcel([[87.788,163.43],[90.48,159.72],[96.372,157.651],[101.809,157.908],
    [110.214,177.789],[101.601,177.385],[88.822,176.854]],dust)
  path([[102.47,176.03],[100.33,167.81],[98.461,159.791]],1.817)
  parcel([[89.47,199.03],[116.86,187.51],[122.91,185.08],[125.021,194.82],
    [95.756,207.811],[87.11,201.474]],dust)
  parcel([[89.96,200.114],[102.056,195.181],[104.287,199.978],[93.417,204.692]],{...lawn,priority:15})
  parcel([[105.127,194.207],[122.641,186.734],[124.88,194.721],[107.257,198.274]],{...lawn,priority:15})
  path([[87.04,201.46],[89.31,199.953],[101.633,194.859],[117.635,188.254],
    [120.169,187.31],[120.351,186.074]],1.372)
  path([[89.963,201.253],[95.456,205.573],[104.883,201.659],[119.19,195.863],[122.577,194.316]],1.583)
  path([[104.883,201.659],[105.232,198.597],[103.438,193.963]],2.147)
  path([[120.169,187.31],[117.941,192.817],[119.19,195.863]],1.322)
  for(const [x,z,h,species] of [[93.921,201.446,6.884,'birch'],[108.893,194.779,5.242,'holly'],
    [120.984,191.782,6.211,'lime'],[91.273,161.225,4.847,'holly']])
    standard(s,x,z,h,species,{spread:.779})
  for(const [x,z,h] of [[123.31,190.438,.971],[123.118,189.659,.891],[122.778,188.954,.843],
    [123.548,191.35,1.386],[123.634,192.177,1.133],[123.955,192.837,.934],[122.713,190.437,.741],
    [108.353,195.416,.979],[109.036,195.846,.756],[110.19,195.374,1.036],
    [91.813,160.101,.611],[92.453,159.79,.917],[93.278,159.522,1.142],[94.267,159.209,1.234],
    [94.793,159.946,.664],[95.131,158.813,.971]])shrub(s,x,z,h)
}

export function innNorth(s){
  school(s)
  club(s)
  yards(s)
  schoolWalk(s)
}
