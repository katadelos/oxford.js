import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {samples} from '../architecture/geometry/surfaces.js'

const {PI,sin,cos}=Math
const iron=material('iron','#343632'),collar=material('iron','#49473e')
const coping=stockSection('press-plinth',[
  [-.47,-.5],[.47,-.5],[.5,-.41],[.5,.27],[.47,.44],[.18,.5],[-.18,.5],[-.47,.44],[-.5,.27],[-.5,-.41]])
const stone=material('weatheredAshlar','#baab8d'),bed=material('ashlar','#a08e74')

// POX0109468, low continuous stone plinth, spear points and flat
// diagonal stays returning to the garden. Spacings, ferrules and lead
// sockets estimated from the corner with the deciduous tree.
function railing(g,points,side){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],angle=Math.atan2(z-Z,X-x)
    const length=Math.hypot(X-x,Z-z)
    const p=placed(g,(X+x)/2,(Z+z)/2,angle,0)
    const f=retain(p,'press-rail')
    const bays=Math.ceil(length/2.76),n=Math.ceil(length/(bays*.147))
    const pitch=length/(bays*n)
    // A half-angle extension closes the bed around each short chord.
    // The open gate end and the last abutment have square stops.
    const corner=length<1,extra=corner?.039:.011
    p.box(0,-.021,0,length+extra,.358,.286,bed)
    const count=Math.ceil(length/1.23)
    for(let j=0;j<count;j++){
      const w=length/count
      p.box((j+.5)*w-length/2,.226,0,w+(corner?extra:-.007),.148,.344,
        coping(material('weatheredAshlar',['#c3b392','#bdab8a','#b4a482','#bfaf8b'][(j+i)%4])))
    }
    p.obstacle(0,0,length,.332)
    // Two flats carry every bar. Retain them with the standards
    // so that Walton Street never sees a row of isolated finials.
    for(const y of [.417,1.559])f.box(0,y,0,length+.008,.023,.053,iron)
    for(let j=0;j<bays*n;j++){
      const u=j*pitch-length/2,post=!corner&&j%n===0
      const w=post?.051:.023,h=post?1.711:1.634
      f.box(u,(h+.29)/2,0,w,h-.29,w,iron)
      p.cyl(u,.302,0,w*.83,w*.89,.012,collar,8)
      if(post){
        for(const y of [.338,.401,1.586,1.666])p.box(u,y,0,.074,.032,.074,collar)
        p.ball(u,1.73,0,.053,.072,.053,iron)
        p.cyl(u,1.814,0,.007,.032,.074,iron,6)
        if(i!==1){
          const t=side*.49
          p.box(u,.027,t,.119,.063,.146,bed)
          p.box(u,.072,t,.061,.026,.089,iron)
          f.beam(u,.083,t,u,1.27,.028*side,.027,iron)
          p.cyl(u,1.275,.032*side,.012,.012,.086,collar,8,0,PI/2)
        }
      }else{
        p.cyl(u,1.615,0,.024,.021,.021,collar,8)
        p.cyl(u,1.647,0,.035,.014,.041,iron,4)
        p.cyl(u,1.708,0,.003,.035,.082,iron,4)
      }
    }
  }
}

// The two short returns are tangent to quarter-circles on the later
// OS Jericho plate. The curve nearest each arch turns out of the path
// of the side wicket. Keep the plinth continuous round the return.
export function pressRail(g){
  for(const k of [-1,1]){
    const front=k===1?13.65:13.22,reach=38.43
    const r=2.37,R=2.09
    const corner=samples(8,t=>[front-r+r*sin(t*PI/2),k*(6.66+r-r*cos(t*PI/2))])
    const end=samples(8,t=>[front-R+R*cos(t*PI/2),k*(reach-R+R*sin(t*PI/2))])
    railing(g,[[5.18,6.66*k],...corner,...end,[5.09,k*reach]],k)
  }
}
