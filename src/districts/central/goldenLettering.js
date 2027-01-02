// The broad sign over the arch and its much narrower hanging board
// (POX0089613), the swept script at Pike's, the scattered lines on
// the blinds. Stroke shapes are reconstructed, including the return
// of the brush under the baseline. Measurements in hundredths of a cap.
import {reliefColour} from '../../architecture/materials.js'
import {loft} from '../../architecture/geometry/surfaces.js'

const round=[42,0,[19,0,7,18,7,50],[7,82,19,100,42,100],[65,100,77,82,77,50],[77,18,65,0,42,0]]
const open=[75,76,[69,95,57,100,43,100],[19,100,7,77,7,50],[7,17,23,0,43,0],[59,0,69,6,76,22]]
const capital={
  ' ':[33], '’':[19,[10,100,[14,91,13,82,3,78]]],
  A:[83,[4,0,[41,100],[78,0]],[17,35,[65,35]]],
  B:[77,[9,0,[9,100],[43,100],[58,100,68,91,68,76],[68,60,57,53,41,53],
    [10,53]],[38,53,[60,53,71,45,71,26],[71,11,59,0,41,0],[8,0]]],
  C:[83,open],
  D:[83,[9,0,[9,100],[36,100],[64,100,76,80,76,50],[76,19,63,0,36,0],[9,0]]],
  E:[68,[67,100,[9,100],[9,0],[68,0]],[9,52,[58,52]]],
  F:[68,[68,100,[9,100],[9,0]],[9,54,[59,54]]],
  G:[86,open.slice(0,4).concat([[59,0,69,6,76,15],[76,45],[48,45]])],
  H:[83,[9,0,[9,100]],[74,0,[74,100]],[9,52,[74,52]]],
  I:[27,[13,0,[13,100]]],
  K:[79,[9,0,[9,100]],[10,42,[74,100]],[35,65,[76,0]]],
  L:[66,[9,100,[9,0],[66,0]]],
  M:[102,[9,0,[9,100],[50,0],[93,100],[93,0]]],
  N:[84,[9,0,[9,100],[75,0],[75,100]]],
  O:[84,round],
  P:[77,[9,0,[9,100],[42,100],[60,100,70,91,70,74],[70,57,59,46,42,46],[9,46]]],
  R:[81,[9,0,[9,100],[42,100],[60,100,70,90,70,74],[70,56,59,46,42,46],[9,46]],
    [39,46,[58,45,64,6,78,0]]],
  S:[76,[68,77,[65,104,12,111,9,78],[6,46,68,58,69,27],[71,-6,13,-11,6,19]]],
  T:[75,[0,100,[75,100]],[37.5,100,[37.5,0]]],
  U:[82,[8,100,[8,32],[8,-11,74,-11,74,32],[74,100]]],
  V:[82,[5,100,[40,0],[77,100]]],
  Y:[82,[3,100,[40,51],[79,100]],[40,51,[40,0]]],
  '&':[88,[84,1,[70,5,17,64,19,79],[19,111,59,103,57,81],
    [56,58,5,50,7,24],[11,-14,68,-8,72,55]]]
}
const loop=[40,49,[36,67,7,55,5,25],[2,-8,31,-3,39,24],[45,42,42,52,37,55]]
const trail=[40,56,[37,27],[32,-2,39,-8,57,13]]
const script={
  T:[75,[-8,78,[-8,123,41,78,77,103]],[41,94,[35,20],[32,-14,-2,-4,3,15]]],
  C:[73,[54,70,[86,100,44,119,16,76],[-8,40,2,-35,65,20]]],
  R:[82,[7,0,[15,96]],[-6,72,[-5,110,74,111,67,82],[63,53,25,51,18,48],
    [60,61,43,-20,79,8]]],
  G:[74,[61,77,[76,117,28,106,10,57],[-8,11,14,-23,55,23]],[68,41,
    [38,48,58,20,47,-8],[41,-31,8,-39,6,-28],[4,-14,44,-10,81,22]]],
  S:[67,[50,72,[82,99,30,116,14,87],[-6,56,65,49,55,19],[44,-15,-3,0,1,20],[3,30,9,32,14,31]]],
  a:[50,loop,trail],
  d:[49,loop,[50,103,[37,23],[35,0,38,-6,56,13]]],
  e:[43,[0,20,[42,34,37,64,18,53],[-7,38,0,-32,49,13]]],
  h:[52,[5,0,[18,102],[9,22]],[11,29,[34,71,52,61,39,27],[32,5,36,-9,58,13]]],
  i:[27,[3,47,[9,55,19,62,12,30],[4,-1,10,-7,33,13]],[17,79,[19,82]]],
  l:[30,[0,33,[31,70,27,117,16,99],[5,81,-8,-33,36,13]]],
  n:[55,[1,44,[16,66,18,51,7,0]],[12,23,[35,77,55,59,41,24],[34,4,45,-9,61,13]]],
  o:[47,loop,[39,52,[40,30,48,33,57,43]]],
  r:[39,[0,35,[10,63,16,65,6,2]],[10,24,[18,49,27,59,38,54],[33,46,35,39,44,40]]],
  s:[43,[0,25,[18,43,29,65,29,56],[27,47,34,28,31,15],[28,-5,6,-2,8,8],[15,2,32,-4,49,13]]],
  t:[30,[19,83,[9,27],[3,-1,11,-7,36,13]],[-2,52,[33,55]]],
  u:[52,[7,53,[3,26],[-4,-11,15,-10,36,30]],trail],
  y:[52,[7,53,[3,26],[-4,-11,15,-10,36,30]],[43,55,[32,-14],[26,-48,-5,-46,-3,-32],[-2,-19,31,-9,58,14]]]
}

// Set each letter tangent to the arc. Drawing each segment with its own
// outside normal keeps the small counters round and the ascenders fine.
export function lettering(f,label,x,y,z,width,height,tint,{hand=false,arc=0,roman=false,depth=.005,leaf=false,rake=0}={}){
  const letters=[...label].map(ch=>hand&&script[ch]||capital[ch])
  const tracking=hand?0:roman?27:20,total=letters.reduce((n,[w])=>n+w+tracking,-tracking)
  const sx=width/(total+(hand?41:14)),sy=height/(hand?143:119)
  const colour=reliefColour(tint,'paint')
  if(leaf)colour.finishId=27
  let start=-(total+(hand?25:0))/2
  for(const [w,...strokes] of letters){
    const ox=(start+w/2)*sx,u=ox/width
    const oy=y+rake*ox+arc*(.32-4*u*u),angle=Math.atan(rake-8*u*arc/width)
    const c=Math.cos(angle),s=Math.sin(angle)
    function point(X,Y,D){
      const a=(X-w/2+(hand?.275*Y:0))*sx,b=(Y-(hand?37:50))*sy
      return [x+ox+c*a-s*b,oy+s*a+c*b,z+D]
    }
    function line(x0,y0,[a,b,...rest],hair=false){
      const curve=rest.length>0,[d,e,m,n]=rest
      const count=curve?Math.max(10,Math.round(height*69)):1
      const rings=[]
      for(let i=0;i<=count;i++){
        const t=i/count,v=1-t
        const p=(h,j,k,l)=>curve?v*v*v*h+3*v*v*t*j+3*v*t*t*k+t*t*t*l:v*h+t*j
        const q=(h,j,k,l)=>curve?v*v*(j-h)+2*v*t*(k-j)+t*t*(l-k):j-h
        const X=p(x0,a,d,m),Y=p(y0,b,e,n),dx=q(x0,a,d,m),dy=q(y0,b,e,n),l=Math.hypot(dx,dy)
        const r=hair?2.7:hand?2.65+5.9*Math.max(0,-dy/l):roman?3.23+4.356*Math.abs(dy/l):7
        const extension=i===0?-1:i===count?1:0
        const at=(scale,D)=>point(X+(extension*2*dx-scale*r*dy)/l,Y+(extension*2*dy+scale*r*dx)/l,D)
        rings.push([at(-1,-.001),at(1,-.001),at(1,depth*.71),at(.85,depth),at(-.85,depth),at(-1,depth*.71)])
      }
      loft(f,colour,rings,{smooth:false,caps:true,range:185})
      if(roman&&!curve&&Math.abs(b-y0)>26&&Math.abs(a-x0)<40){
        for(const [X,Y] of [[x0,y0],[a,b]])if(Y===0||Y===100)line(X-15,Y,[X+15,Y],true)
      }
    }
    for(const [a,b,...segments] of strokes){
      let m=a,n=b
      for(const segment of segments){
        line(m,n,segment)
        m=segment.at(-2)
        n=segment.at(-1)
      }
    }
    start+=w+tracking
  }
}
