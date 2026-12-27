import {face,stack,gradedSill,brickHead} from '../../architecture/range.js'
import {retain,placed} from '../../core/placement.js'
import {villaHost,rain} from './norhamVillas.js'
import {fyfield} from './norhamFyfield.js'
import {framedSash} from '../../core/sash.js'
import {bed} from '../../landscape/cover.js'
import {tree} from '../../landscape/trees.js'

// OS 25-inch, origin SP 51500 07700, x along Norham Road.
// Saint, Three Oxford Architects, pp.90–91 dates Fyfield to 1872–81,
// Codd's mews and Moore's addition to before 1897. EA 1m DSM less
// DTM for surviving ridges. Bay details, brick shades and garden planting
// are inferred, as are the demolished stables' heights and openings.
const yaw=24*Math.PI/180, c=Math.cos(yaw), t=Math.sin(yaw)
const xy=(x,z)=>[500+c*x+t*z,-1200+c*z-t*x]
const pi=Math.PI,brick='#a85d45',stock='#b49a73',slate='#4c5057',
  tile='#844537',cream='#e3dac0',stone='#cdb896',glass='#39474d',green='#37473e',iron='#3a3734'
export const norhamEastViews=[
  ['Fyfield villas',...xy(-54,-42),78,1.7,13],
  ['Norham Mews',...xy(46,27),275,1.7,6],
  ['Benson Place',...xy(62,20),338,1.7,5],
  ['University lawn tennis ground',...xy(96,23),310,1.7,5],
  ['Norham Mews from above',...xy(50,108),327,94,-48]
]
function roof(p,w,d,h,r,col,cover){
  p.gable(0,h,0,w,r,d,col)
  for(const k of [-1,1]){
    p.box(0,h+r/2,k*d/4,w+.29,.17,Math.hypot(d/2,r)+.39,cover,0,0,k*Math.atan2(r,d/2))
    p.box(0,h-.04,k*d/2,w+.27,.19,.29,iron)
  }
  p.box(0,h+r,0,w+.39,.22,.28,cover)
}
function shell(p,w,d,h,r,col,cover=slate){
  p.block(0,0,w,d)
  p.box(0,(h-.9)/2,0,w,h+.9,d,col)
  roof(p,w,d,h,r,col,cover)
}
function sash(p,x,y,w=1.13,h=1.85){
  framedSash(p.box,x,y,0,w,h,glass,cream,stone,2)
  p.box(x,y+h/2+.13,.02,w+.255,.23,.16,stone)
}
function mews(plot,g){
  // Keep the carriage opening on Benson Place clear between the ranges.
  function stable(x,z,X,Z,d,n,h){
    const w=Math.hypot(X-x,Z-z),p=plot((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x))
    const {front:f,rear}=villaHost(face(p,0,d/2),{id:'norham-mews/'+x+'-'+z,w,d,h,r:1.96,col:brick,
      source:'OS 25-inch SP 515 077. Saint pp.90–91.',inferred:'Stall divisions, hoists, heights and vents.'})
    f.course({y:h-.348,height:.151,depth:.198,z:.019,material:stock})
    const fittings=retain(f,'mews-iron')
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5),sill=gradedSill(f,u,3.018,.031)
      f.door({id:'stable-'+i,x:u,sill,width:3.018,height:2.653,paired:true,paint:green,kind:'boarded',trim:'#675740'})
      brickHead(f,u,sill+2.657,3.18,'#b89c73')
      for(const k of [-1,1]){
        fittings.beam(u+k*.116,sill+.49,.025,u+k*1.391,sill+2.178,.025,.073,iron)
        f.box(u+k*1.756,sill+.304,.048,.222,.735,.261,stock)
      }
      if(h>4.2&&i%3===2){
        f.door({id:'hay-'+i,x:u,width:1.424,sill:3.336,height:1.393,paint:green,paired:true,kind:'boarded'})
        f.box(u,4.931,.74,.18,.181,1.65,iron)
        f.beam(u,4.432,.131,u,4.877,1.191,.117,iron)
        f.cyl(u,4.784,1.41,.167,.167,.113,iron,10,0,pi/2)
      }else if(h>4.2)f.opening({id:'loft-'+i,kind:'casement',x:u,y:3.97,width:1.18,height:1.07,lights:2,rows:2})
      else{
        f.aperture({x:u,width:1.12,base:3.089,top:3.465})
        f.box(u,3.275,-.146,1.12,.378,.032,iron)
        for(let j=0;j<4;j++)fittings.box(u,3.138+j*.087,-.04,1.117,.049,.141,green,0,0,.29)
      }
      if(i%3===1)stack(p,u+1.537,h+1.265,-.75,2,brick)
      if(Math.abs(X-x)<4)rear.opening({id:'outer-'+i,kind:'fixed',x:u,y:h-1.131,width:.91,height:.92,lights:2,rows:2})
    }
    rain(f,h)
    rain(rear,h)
  }
  g.box(29,.006,38,44,.027,65,'#ab957a')
  g.box(54,.017,27,13,.048,4.59,'#b19d85')
  stable(6,31,4,3,4.9,6,5.38)
  stable(11,5,46,1.72,4.5,7,3.84)
  stable(51.45,0,51.45,24.5,5.46,5,5.21)
  stable(50.86,30.35,50.86,71.59,5,8,5.18)
  stable(12,73.65,8.77,38.86,5.1,7,3.81)
  stable(43.83,69.69,18,71.88,5.04,5,4.98)
  for(const [x,z] of [[33,21],[29,46]]){
    const p=plot(x,z,.09)
    const {front,ends}=villaHost(face(p,0,2.665),{id:'norham-mews/yard-'+z,w:3.96,d:5.33,h:2.54,r:1.26,
      col:stock,source:'OS 25-inch SP 515 077. Saint pp.90–91.'})
    front.opening({id:'yard',kind:'fixed',x:0,y:1.491,width:.88,height:.91,lights:2,rows:2})
    ends[1].door({id:'door',width:.91,sill:gradedSill(ends[1],0,.91),height:2.045,kind:'boarded'})
    rain(front,2.54)
  }
}

function tennis(plot,g){
  // Norham Gardens LTC history records 17 grass courts by 1893.
  // Their distribution within the two plots and the pavilion joinery
  // are reconstructed. No 1913 hard courts or later college ranges.
  const p=plot(86.24,-12.94,0)
  shell(p,17.51,4.63,3.47,1.87,'#ac8059',tile)
  const f=placed(p,0,2.32,0,0)
  for(const x of [-7,-4.63,-2.21,.26,2.62,5.11,7.39])sash(f,x,1.94,1.52,1.62)
  for(let i=-4;i<=4;i++)f.box(i*2.14,1.42,2.04,.13,2.87,.13,cream)
  f.box(0,3,1.08,17.92,.17,2.69,green,0,0,.28)
  const bay=placed(p,3.12,4.24,pi/2,0)
  shell(bay,4.16,5.23,3.37,2.08,'#b38864',tile)
  for(const k of [-1,1])sash(placed(bay,2.09,0,pi/2,0),k*1.07,1.76)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    if(i===1&&j===0)continue
    const x=77.24+i*15.67,z=7.19+j*31.19
    bed(g,x,z,14.98,30.51,{colour:(i+j)%2?'#798743':'#7e8b4b',height:.033})
    for(const k of [-1,1]){
      for(const u of [4.115,5.485])g.box(x+k*u,.051,z,.074,.027,23.77,cream)
      g.box(x,.051,z+k*11.885,11.03,.027,.084,cream)
      g.box(x,.051,z+k*6.4,8.25,.027,.071,cream)
      g.box(x+k*6.4,.54,z,.084,1.08,.084,green)
      g.beam(x,.91,z,x+k*6.4,1.06,z,.054,cream)
    }
    g.box(x,.051,z,.073,.027,12.8,cream)
    g.box(x,.42,z,12.8,.79,.025,'#63644b')
    g.obstacle(x,z,12.8,.05)
  }
}
export function norhamEast(s){
  const g=placed(s,500,-1200,yaw,0)
  function plot(x,z,a){
    const [u,v]=xy(x,z)
    return placed(s.level(u,v),u,v,yaw+a,0)
  }
  fyfield(plot)
  mews(plot,g)
  tennis(plot,g)
  function fence(x,z,X,Z,h,col){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    g.box((x+X)/2,h/2-.12,(z+Z)/2,w,h+.24,.36,col,a)
    g.obstacle((x+X)/2,(z+Z)/2,w,.36,a)
    if(col===brick)g.box((x+X)/2,h,(z+Z)/2,w+.06,.12,.47,stock,a)
  }
  for(const z of [-66,-49,-37.78,-25.61,-12.86,-.88,10.91,22.37,34.49,43.03,56.28,65.64,77.22]){
    const x=z>41?-45:-46
    if([-37.78,-12.86,10.91,22.37,56.28,65.64].includes(z)){
      fence(x,z,-36,z,1.08,'#536039')
      fence(-22,z,4,z-.34,1.44,'#536039')
    }else fence(x,z,z>41?5:3.15,z-.28,1.48,z===-66?brick:'#546034')
  }
  const gates=[-66,-55.1,-44.365,-31.195,-20.115,-5.605,8.05,13.78,25.23,34.49,43.03,49.26,58.62,67.98,93.15,114]
  for(let i=1;i<gates.length;i++){
    const z=gates[i],x=z>41?-45:-46
    if(z!==34.49&&z!==43.03&&z!==114){
      g.box(x+(z===93.15?7.9:5.17),.016,z,z===93.15?16.1:10.92,.041,1.95,'#bca986')
      for(const k of [-1,1]){
        g.box(x,.67,z+k*1.29,.49,1.69,.49,brick)
        g.box(x,1.52,z+k*1.29,.62,.17,.62,stone)
      }
    }
    if(z===43.03||z-gates[i-1]<3.1)continue
    const from=gates[i-1]+1.28,to=z-1.28
    fence(x,from,x,to,.81,brick)
    if(to-from>5.6&&z<78)fence(x+1.19,from+.54,x+1.19,to-.54,1.34,'#4b5835')
  }
  fence(6,-65,6,1,1.84,brick)
  fence(6,-65,47,-64,1.17,'#526333')
  fence(54,-57,54,-2,1.41,'#516134')
  fence(67,-12,67,4,1.19,'#59663a')
  fence(67,7,67,83,1.19,'#59663a')
  fence(68,-17,163,-17,1.22,'#59663a')
  fence(164,-17,164,85,1.33,'#59663a')
  fence(-43,114,50,92,1.28,'#556037')
  for(const [x,z,h] of [[-42,-62,9],[-7,-54,12],[-41,-40.8,8],[-16,-31,9],[-5,-21,11],[-42,-9,10],[-13,9,8],[-4,19,9],[-41,32,7],[-9,48,12],[-42,61.8,8],[-15,73,9],[-38,86,11],[-13,102,9],[3,88,10],[39,82,8],[14,-50,10],[45,-56,9],[31,-22,12],[50,-14,7],[71,-13,6],[71,80,9]])tree(s,...xy(x,z),h)
}
