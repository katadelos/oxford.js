import {placed} from '../../core/placement.js'
import {cuspedHead,piercedTracery} from '../../architecture/gothic/tracery.js'
import {grey,dress,glaze} from './burfordChurchFabric.js'

// Gretton pl VI (1920), POX0063351 and St John, Burford, the
// tower.JPG. Hand-set holes above the three-light transept and four
// lights of St Thomas. Follow the branching mullions, which open away
// from the central pair under one head and fold in under the other.
export function southGlass(order,f,canterbury){
  const [id,sill,width,height,rise,n]=canterbury?['canterbury',2.651,3.512,5.746,2.02,4]:
    ['transept',1.493,3.629,6.425,2.354,3]
  const holes=[]
  const pane=(mouth,bevel=.018)=>holes.push({mouth,maxBevel:bevel})
  const paired=(mouth,bevel=.012)=>{
    pane(mouth,bevel)
    pane(mouth.map(([x,y])=>[-x,y]),bevel)
  }
  const r=canterbury?.37:.512,spring=canterbury?3.188:3.71,h=canterbury?.433:.544
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*(canterbury?.846:1.169)
    pane([[x-r,.119],...cuspedHead(x,spring,r,h,5),[x+r,.119]])
  }
  if(canterbury){
    // The outer mullions split below three narrow lights in each
    // compartment. The branches sweep back in to a pair at the apex.
    paired([[1.619,3.47],[1.617,3.831],[1.551,4.144],[1.411,4.435],[1.25,4.732],
      [1.243,3.947],[1.331,3.82],[1.395,3.856],[1.462,3.686],[1.552,3.609]])
    paired([[1.151,3.855],[1.156,4.821],[1.047,4.914],[.936,4.844],[.82,4.643],
      [.866,4.224],[.921,3.752],[1.016,3.68],[1.065,3.799]])
    paired([[.909,3.425],[1.016,3.566],[1.131,3.664],[1.072,3.7],[.983,3.626]],.007)
    paired([[.805,3.476],[.766,3.81],[.727,4.382],[.59,4.203],[.52,3.868],
      [.521,3.72],[.628,3.744],[.686,3.587]])
    paired([[.383,3.782],[.296,3.788],[.253,3.662],[.119,3.495],[.079,3.65],
      [.037,4.604],[.082,4.864],[.143,4.799],[.218,5.006],[.297,4.834],[.358,4.87],[.402,4.653]])
    paired([[.504,4.199],[.644,4.513],[.837,4.874],[.934,5.076],[.818,5.133],
      [.698,5.18],[.517,4.937]])
    paired([[.055,5.053],[.148,5.123],[.252,5.08],[.423,5.146],[.487,5.064],
      [.602,5.245],[.476,5.359],[.377,5.372],[.326,5.295],[.252,5.409],[.121,5.517],[.055,5.484]])
  }else{
    // The small transom is horizontal across the central two lights.
    paired([[.043,4.436],[.098,4.397],[.177,4.443],[.225,4.319],[.387,4.218],[.444,4.398],
      [.451,5.067],...cuspedHead(.247,5.113,.204,.289,3).reverse()])
    paired([[.043,5.503],[.447,5.503],[.453,5.798],[.389,5.991],
      [.331,5.94],[.247,6.079],[.131,6.16],[.043,6.029]])
    paired([[.565,4.179],[.631,4.457],[.746,4.825],[.903,5.187],[1.099,5.461],
      [1.008,5.557],[.844,5.689],[.722,5.731],[.662,5.827],[.54,5.898]])
    paired([[.671,4.022],[.774,4.08],[.814,4.217],[.955,4.19],[.993,4.339],
      [1.126,4.47],[1.206,4.409],[1.318,4.471],[1.425,4.701],
      [1.389,4.944],[1.298,5.054],[1.236,5.013],[1.13,5.277],
      [1.049,5.158],[.974,5.157],[.929,5.019],[.777,4.676]])
    paired([[1.332,4.276],[1.432,4.254],[1.533,4.09],[1.577,4.143],
      [1.671,4.026],[1.638,4.369],[1.57,4.656],[1.493,4.622]])
  }
  f.opening({id,x:0,y:sill+height/2,width,height,rise,kind:'tracery',lights:n,
    bars:canterbury?0:1,glass:glaze,trim:dress},(_,wall)=>{
    piercedTracery(placed(f,0,0,0,sill),{holes,width,height,rise,spring:height-rise},
      {wall,glass:glaze,depth:.142,stone:grey,trim:dress,pitch:.25})
  })
  order.label(f,{x:0,spring:sill+height-rise,width:width+.17,rise:rise+.085})
  f.box(0,sill-.076,.03,width+.27,.134,.296,dress,0,0,.165)
}
