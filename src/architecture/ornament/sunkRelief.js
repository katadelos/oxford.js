// Workshop studies. All dimensions use the same panel axes as the
// Examination Schools groups. The figures are generic academic dress.
import {samples} from '../geometry/surfaces.js'
import {carving,acanthusSpray} from './relief.js'
import {figureRelief} from './figureRelief.js'

const tau=2*Math.PI

function scholar(f,g,{yaw=-.208,bow=.23,look=.114,lean=0,compression=.611,folds=10,
    hands=[[-.171,1.102,.358],[.171,1.102,.358]]}){
  if(!(compression>0&&hands.length===2&&Number.isInteger(folds)&&folds>0))throw Error('Invalid scholar pose')
  const pose=figureRelief(f,{x:0,y:1.124,z:.041,bed:.004,scale:.604,yaw,bow,look,lean,
    hands,depthCurve:z=>z*(z<0?.57:compression),
    dress({joint,loft,line}){
      joint(0,.94)
      loft([[.023,.304,.195],[.097,.31,.193],[.64,.249,.173],[.997,.182,.157],
        [1.271,.207,.136],[1.389,.19,.108],[1.46,.079,.071]],'white',48,(p,t,j)=>{
        const d=.036*Math.sin(folds*t+.297*j)*Math.max(0,1-j/6)
        p[0]+=d*Math.sin(t)
        p[2]+=d*Math.cos(t)
      })
      for(const k of [-1,1]){
        joint(0,1.06)
        line('white',.018,[[k*.069,1.449,.069],[k*.143,1.387,.125],[k*.098,1.111,.159],
          [k*.069,.952,.174],[k*.092,.104,.205]])
      }
      joint(3,.734)
      loft([[1.637,.098,.102],[1.712,.111,.122]],'white',16)
      loft([[1.711,.199,.213],[1.734,.199,.213],[1.746,.038,.035]],'white',4)
    }})
  // Spine and pages use the same depth curve as the reader's hands.
  for(const k of [-1,1]){
    const outer=hands[k<0?0:1],centre=outer.map((_,i)=>(hands[0][i]+hands[1][i])/2)
    const page=[centre,outer].flatMap(([x,y,z])=>[[x,y-.044,z+.024],[x,y+.185,z-.111]])
    const path=[page[0],page[1],page[3],page[2]]
    const edge=path.map(([x,y,z])=>pose.onPanel([x,y+.038*Math.abs(x),z+.24*Math.abs(x)]))
    g.skin([edge.map(([x,y,z])=>[x,y,z-.018]),edge],true,false,true)
    g.child(0,0,0,1,0,.55).tube(edge,.006,{loop:true,steps:5})
  }
}

export function reliefStudy(f,{style,heights,stations=[[0,.342,.249],[.092,.374,.243],[.133,.438,.191],[.211,.387,.234]],
    lobes=6,scallop=.122,...options}){
  const g=carving(f)
  g.child(0,0,0,1,0,.43).block(0,.667,-.071,1.16,1.297,.075,.012)
  for(const k of [-1,1]){
    g.block(.558*k,.666,-.018,.056,1.31,.126,.012)
    g.block(0,.666+.621*k,-.013,1.061,.068,.126,.012)
  }
  if(style==='acanthus')acanthusSpray(g.child(-.024,.218,0,.871),options)
  else if(style==='scholar')scholar(f,g,options)
  else if(style==='depth'){
    // Integer elevations of a fluted shell, laid out from foot to rim.
    const left=[[2,3,4,4,5,5,6,8],[2,4,4,6,7,7,12,9],[2,4,7,7,9,12,18,13],
      [2,6,9,12,14,19,14,24],[2,11,14,15,26,19,31,34],[2,8,12,26,17,34,28,39],
      [2,7,21,14,31,36,18,42],[2,18,21,12,38,29,16,43],[2,17,12,32,41,19,22,45],
      [2,4,9,26,32,12,19,39],[2,3,4,5,9,14,18,23],[2,2,2,2,2,3,3,4]]
    g.field({width:.93,height:1,origin:[-.465,.162],depth:.006,
      heights:heights??left.map(row=>[...row,...row.slice(0,-1).reverse()])})
  }else if(style==='contour'){
    const loop=(r,n)=>samples(n,t=>{
      const a=tau*t,d=r*(1+scallop*Math.cos(a*lobes))
      return [d*Math.sin(a),.667+d*Math.cos(a)]
    },true)
    g.contour(stations.map(([z,r,h])=>
      ({z,path:loop(r,48),holes:[loop(h,48)]})))
    g.oval(0,.667,.036,.141,.141,.108)
  }else throw Error('Unknown relief study')
}
