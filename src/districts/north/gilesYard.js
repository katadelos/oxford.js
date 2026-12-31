import {face,pi,groundLevel,sides} from '../../architecture/range.js'
import {placed,retain} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {gardenIron} from '../../architecture/railings.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {lawn,parcel,path,gravel} from '../../landscape/cover.js'
import {standard} from '../../landscape/trees.js'
import {shrubbery} from '../../university/parksPlanting.js'
import {gilesGreen} from '../../survey/gilesSurvey.js'
import {pavedApron} from '../../survey/pavedApron.js'

const wall=material('weatheredAshlar','#b8aa92'),dark=material('rubble','#a3947d')
const trim=material('ashlar','#d6c6a6'),iron=material('iron','#343634')
const coping=stockSection('giles-church-coping',[
  [-.5,-.41],[-.48,-.5],[.48,-.5],[.5,-.41],[.5,.198],[.461,.319],
  [.237,.5],[-.237,.5],[-.461,.319],[-.5,.198]])(trim)
const turf={...lawn,colour:'#7a8748',priority:17}
const walk={...gravel,colour:'#ad9c80',priority:23}

function span(s,[x,z],[X,Z]){
  const u=(x+X)/2,v=(z+Z)/2
  const f=face(s.level(u,v),u,v,Math.atan2(z-Z,X-x))
  f.w=Math.hypot(X-x,Z-z)
  return f
}

// POX0102371–72, 1900. Pales almost twice the exposed height of
// the dwarf wall. Return a folded leaf behind each end at the gates.
// Take the change in level in short steps between the iron standards.
function rail(s,a,b,hinge=0){
  const f=span(s,a,b),n=Math.ceil(f.w/3.18),width=f.w/n
  f.obstacle(0,0,f.w,.449)
  for(let i=0;i<n;i++){
    const x=width*(i+.5)-f.w/2,bed=groundLevel(f,x,0)+.797
    const g=face(f,x,0)
    g.box(0,bed-.603,0,width,1.007,.397,wall)
    g.box(0,bed-.733,0,width,.212,.443,dark)
    const blocks=Math.ceil(width/.966)
    for(let j=0;j<blocks;j++)
      g.box(width*((j+.5)/blocks-.5),bed-.057,0,width/blocks-.005,.121,.488,coping)
    const end=hinge<0?i===0:i===n-1
    gardenIron(g,{width,bed,top:bed+1.37,base:bed-.797,hand:hinge||1,leaf:hinge&&end?1.14:0})
    if(end&&hinge)g.obstacle(hinge*(width/2-.014),-.69,.113,1.136)
  }
}

// POX0026530 gives the hanging lantern, the doubled springing and
// little finial more clearly than the 1900 plate. Keep the hoop in
// the plane of the posts so the light is over the opening.
function lampGate(s,a,b){
  const f=span(s,a,b),g=retain(f,'st-giles-hoop'),r=f.w/2+.062
  for(const k of sides){
    const x=k*r
    g.box(x,1.237,0,.081,2.59,.085,iron)
    for(const y of [.297,.804,1.984,2.408])g.box(x,y,0,.117,.076,.123,iron)
    g.box(x,.19,0,.231,.401,.221,wall)
    g.obstacle(x,0,.23,.23)
    g.beam(x,2.452,0,x+k*.308,1.954,0,.029,iron)
  }
  for(let i=0;i<24;i++){
    const at=j=>[Math.cos(j*pi/24)*r,2.436+Math.sin(j*pi/24)*r,0]
    g.beam(...at(i),...at(i+1),.043,iron)
  }
  const top=2.436+r
  g.box(0,top+.017,0,.093,.178,.082,iron)
  g.cyl(0,top+.179,0,.021,.044,.219,iron,8)
  g.ball(0,top+.281,0,.047,.061,.047,iron)
  gasLantern(f,{y:top-.595,h:.38,r:.209,base:.129,tint:'#efdebb'})
  pavedApron(f,-f.w/2,-.72,f.w,1.44,3,2,.078)
}

function memorials(s,church){
  // The blocks on the north side and in the separate ground south of
  // the lane are indicative burials. Keep the long centre walk clear.
  function stone(a,b,angle,i){
    const f=face(s.level(a,b),a,b,angle)
    const h=.717+(i*5%7)*.082,w=.543+(i*3%5)*.051,col=[wall,dark,trim][i%3]
    f.obstacle(0,0,w+.127,.329)
    f.box(0,.084,0,w+.157,.247,.343,dark)
    f.box(0,.209,0,w+.087,.082,.223,col)
    f.box(0,h/2+.083,0,w,h-.166,.14,col)
    if(i%4){
      f.cyl(0,h,0,w*.484,w*.484,.14,col,18,0,pi/2)
    }else{
      f.box(0,h+.036,0,w+.031,.086,.167,col)
      f.box(0,h+.243,0,.097,.398,.091,col)
      f.box(0,h+.318,0,.269,.081,.091,col)
    }
  }
  for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    if((i*5+j)%6===0)continue
    stone(...church.point(-18+i*3.107+j*.22,-10.18-j*1.797),.19+pi/2,3*i+j)
  }
  for(const [j,z] of [-453.7,-451,-445.3,-442.8,-436.5,-432.1,-425.2].entries()){
    const mid=139.56+(z+463.58)*.264
    for(const k of sides)for(let i=0;i<4;i++){
      const x=mid+k*(3.86+i*3.18)
      if(x>162||x<121+(z+462)*.46||(j*3+i+k)%5===0)continue
      stone(x,z-(x-mid)*.147,pi/2+.146,i+5*j)
    }
  }
}

export function churchyard(s,church){
  // OS 25-inch north plate. Use the two yards and intervening lane
  // before the 1921 memorial. POX0560620 shows the lane walls and
  // POX0102371 the separate gated entrance beside the south chapel.
  const sw=[119.27,-467.41],se=[166.47,-473.2],ne=[161.69,-507.88],nw=[117.67,-497.64]
  const south=[[136.84,-470.11],[140.56,-470.7]]
  const east=z=>[se[0]+(z-se[1])*4.78/34.68,z]
  const choir=[east(-495.9),east(-498.32)],chapel=[east(-478.54),east(-481.04)]
  const heel=[119.37,-483.4]
  parcel([sw,...south,se,ne,nw,heel],turf)
  rail(s,sw,south[0],1)
  rail(s,south[1],se,-1)
  rail(s,se,chapel[0],1)
  rail(s,chapel[1],choir[0],-1)
  rail(s,choir[1],ne,-1)
  rail(s,ne,nw)
  rail(s,nw,heel)
  lampGate(s,...chapel)
  const door=church.point(-2.03,10.09)
  path([door,[138.7,-470.4],[139.56,-463.58]],2.15,walk)
  path([[138.78,-472.28],[147.55,-473.61],[158.68,-477.77],east(-479.79),[168.72,-480.32]],1.76,walk)
  path([[167.39,-497.73],east(-497.11),[159.34,-496.65],[154.11,-495.19]],1.79,walk)
  path([[115.98,-464.32],[138.98,-467.82],[165.94,-470.84],[169.44,-471.54]],3.36,walk)

  const a=[117.46,-461.87],b=[138.56,-465.05],c=[140.89,-465.38],d=[166.48,-468.94]
  const e=[167.12,-417.91],h=[142.54,-414.73],l=[150.69,-415.81],r=[153.21,-416.13]
  parcel([a,h,e,d],turf)
  rail(s,a,h)
  rail(s,h,l,1)
  rail(s,r,e,-1)
  rail(s,e,d)
  rail(s,d,c,1)
  rail(s,b,a,-1)
  path([[139.42,-466],[144.34,-445.64],[151.94,-415.88]],1.84,walk)
  memorials(s,church)
  // Restrict the dense evergreen growth to the ends of the long
  // railings, leaving a diagonal view of the tower above the porch.
  for(const [x,z,height,kind,spread] of [
    [161.53,-486.03,6.84,'yew',.81],[161.17,-491.49,4.77,'holly',1.05],
    [157.51,-500.38,7.19,'yew',.94],[123.63,-492.24,11.64,'elm',1.19],
    [125.62,-471.12,6.66,'yew',.86],[163.41,-475.97,4.43,'holly',1.01],
    [162.32,-465.18,9.77,'yew',.97],[126.24,-458.35,13.41,'lime',1.06],
    [157.52,-456.27,13.04,'elm',1.22],[134.91,-444.67,10.53,'yew',.83],
    [161.52,-437.21,14.54,'lime',1.09],[143.76,-425.56,11.49,'lime',1.05],
    [159.17,-425.61,8.06,'yew',1.13],[149.93,-407.47,13.74,'elm',1.14],
    [162.43,-398.31,14.33,'lime',1.16],[156.41,-384.45,14.62,'lime',1.05]
  ])standard(s,x,z,height,kind,{spread})
  for(const [p,q,w,t] of [
    [[160.95,-482.42],[161.33,-494.31],1.76,2.63],[[159.41,-500.47],[153.83,-501.76],2,2.43],
    [[120.63,-493.22],[127.46,-496.45],1.88,1.95],[[127.21,-470.33],[132.51,-471.26],1.12,1.21],
    [[164.46,-466.24],[164.97,-449.63],2.31,2.14],[[121.82,-458.85],[126.41,-446.56],1.62,1.38],
    [[164.54,-435.24],[164.11,-421.94],2,1.54],[[156.13,-418.65],[163.07,-419.17],1.91,1.43]
  ])shrubbery(s,p,q,w,t)
  parcel(gilesGreen,turf)
  path([[151.94,-415.88],[156.78,-398.22],[161.91,-365.81]],1.78,walk)
}
