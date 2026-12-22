import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,profiledSupport} from '../architecture/nearby.js'
import {site} from '../core/site.js'
import {facade} from '../core/facade.js'
import {archPath,quarterRoll} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {meadowLight} from './meadowLights.js'
import {meadowDormer} from './meadowDormers.js'
import {meadowStone,meadowSource,stripes} from './meadowCrown.js'
import {range,leaf} from './houseStone.js'

const pale=new Color('#e1bd90'),honey=new Color('#c59b70'),brown=new Color('#966b49')
const trim='#e0c193',depth=1.317,width=3.32

// Peel 2007 and the frontal detail. The lower two rolls draw towards
// the centre of each support. The two upper rolls stop short of the
// centreline, leaving the soffit exposed over the sloping buttress.
function brackets(f){
  const draw=mouldings(f)
  const block=x=>profiledSupport(f,(y,r,d)=>[[x-r,y,0],[x-r,y,d],[x+r,y,d],[x+r,y,0]],240)
  const extrude=block(0)
  for(const k of sides){
    const x=k*.988,roll=block(x)
    const bottom=.193
    draw(brown,[x-bottom,3.499,0],[x+bottom,3.499,0],[x+bottom,3.499,.503],[x-bottom,3.499,.503])
    let r=bottom,d=.503,y=3.499
    for(const [radius,dy,reach] of [[.147,.273,.244],[.141,.306,.266],[.164,.357,.287]]){
      const v=y+dy,a=r+radius,z=d+reach
      roll(honey,quarterRoll([y,r,d],[v,a,z],12))
      y=v+.05
      r=a
      d=z
      roll(brown,[[v,a,z],[v+.019,a-.017,z-.017],[y,r,d]])
    }
  }
  extrude(pale,[[4.585,1.65,depth],[4.627,1.683,depth+.03],[4.702,1.718,depth+.062],
    [4.744,1.718,depth+.062],[4.767,1.66,depth]])
  draw(brown,[-1.65,4.585,0],[-1.65,4.585,depth],[1.65,4.585,depth],[1.65,4.585,0])

  // The central pier rises from the plinth, then slopes back between
  // the brackets. Its ledge continues the course over the paired lights.
  const pier=[[-.81,.376,1.178],[1.972,.376,1.178],[2.012,.422,1.233],
    [2.094,.422,1.233],[2.136,.354,1.13],[3.245,.354,1.13],
    [3.295,.366,1.159],[3.338,.353,1.134],[3.81,.338,.918],
    [4.314,.315,.736],[4.589,.3,.697]]
  for(let i=1;i<pier.length;i++)extrude(i===3?pale:honey,pier.slice(i-1,i+1))
  f.obstacle(0,.586,.752,1.178)
}

function gallery(g){
  const {plane,bevel}=stoneTrace(mouldings(g))
  const frame=[[-1.66,11.67],[-1.66,12.56],[1.66,12.56],[1.66,11.67]],cuts=[]
  for(let i=-3;i<=3;i++){
    const x=i*.411
    const p=[[x-.128,11.879],...archPath(x,12.128,.128,.229,true,4),[x+.128,11.879]]
    bevel(honey,p,0,p,-.286)
    cuts.push(p)
  }
  plane(pale,0,frame,cuts)
  plane(honey,-.286,frame,cuts)
  bevel(honey,frame,0,frame,-.286)
}

export function eastOriel(f,x){
  const s=face(f,x,0)
  const g=f.elevation('oriel',face(s,0,depth),{width,base:4.756,top:12.56})
  g.part('bay',{x:0,y:8.452,width:7.03,height:16.9,kind:'oriel'})
  brackets(s)
  f.part('corbels',{x,y:4.066,width:3.76,height:2.633,kind:'bracket'})
  g.cut=facade(g,width,11.67,4.756,meadowStone,leaf)
  meadowLight(g,'lower',0,'cusps')
  meadowLight(g,'upper',0,'triple')
  gallery(g)
  for(const y of [5.237,8.389,9.327,11.68,12.551]){
    g.box(0,y,.022,width+.133,.112,.21,trim)
    for(const k of sides)s.box(k*1.671,y,depth/2,.101,.112,depth,trim)
  }
  for(const k of sides){
    const p=f.elevation('side-'+k,face(s,k*width/2,depth/2,k*pi/2),{width:depth,base:4.756,top:12.56})
    p.cut=facade(p,depth,12.56,4.756,meadowStone,.355)
    meadowLight(p,'low',0,'cheek')
    meadowLight(p,'high',0,'upper')
    for(const [i,y] of [6.998,10.717].entries()){
      const u=k*(i?.483:.452)
      g.cyl(u,y-.823,.02,.068,.079,1.662,trim,10)
      g.cyl(u,y-.061,.02,.157,.063,.19,'#ac845b',10)
      g.cyl(u,y+.056,.02,.158,.164,.076,trim,10)
    }
  }
  // Dormer stands back behind the little pierced parapet.
  meadowDormer(f,'triple',x,true)
}

export function projectionWindow(){
  const s=face(site(0,0,562.68,598.56,-.104),34.862,0)
  const g=range(s,'meadow/east',7.72,11.16,12.31,meadowSource,
    {wall:meadowStone,rise:5.92,roof:'#515763',courses:{front:stripes}})
  eastOriel(g.front,0)
}
