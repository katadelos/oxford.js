import {Matrix4,Vector3} from 'three'
import {reachHand} from '../activity/people/motion.js'
import {upperArm,forearm} from '../activity/people/rig.js'
import {posedStatue} from '../architecture/ornament/figureRelief.js'
import {carving} from '../architecture/ornament/relief.js'
import {stone,buff} from './kebleDetail.js'

// Victorian Web, Butterfield 1m (Landow, 2012). The western figure
// gathers its hands lower, the eastern holds a rectangular object
// across its breast. Read it as a book. The surviving Keble Road
// niches (Street View 3LfdHGINjGkhWJd1cDF3Ig) have the same habit.
// The other poses and the folds behind the shafts are inferred.
const poses=[
  {look:.165,twist:.113,step:.078,cope:1.074,
    hands:[[-.068,.988,.251],[.069,1.041,.251]]},
  {look:-.166,twist:-.092,step:-.113,cope:.984,
    hands:[[-.153,1.154,.221],[.137,1.024,.236]],book:true},
  {look:.048,twist:.061,step:.081,cope:1.251,
    hands:[[-.123,1.297,.213],[.071,1.081,.235]]}
]

function saint(f,pose){
  const range=265
  const {hands,twist,step,cope,look}=pose
  const figure=posedStatue(f,{x:0,y:14.826,z:.318,height:1.429,colour:stone,
    bow:.135,stance:{twist,bend:.039},look,hands,range,
    dress({joint,loft}){
      // Raise one knee into the fabric. Folds gather towards the hip
      // on that side, then spread and turn out over the plinth.
      joint(0,1)
      loft([[0,.296,.197],[.049,.281,.19],[.164,.237,.177],[.357,.228,.157],
        [.534,.228,.172],[.733,.21,.156],[.883,.182,.146],[1.116,.153,.143],
        [1.285,.194,.142],[1.36,.205,.129],[1.452,.068,.082]],'white',123,
        (p,t)=>{
          const h=p[1],front=Math.max(0,Math.cos(t)),leg=Math.sign(step)
          const fold=.031*Math.min(1,1.46-h)*Math.cos(9*t+leg*h*2.54)
          const knee=Math.exp(-((h-.47)**2/.038+(t-leg*.569)**2/.21))
          p[0]+=fold*Math.sin(t)+leg*.038*Math.sin(4.47*h)
          p[2]+=fold*Math.cos(t)+Math.abs(step)*knee+.024*front
        })
    }})
  // Tailor the loose sleeves on the same bones as the hands. Let
  // the upper sleeve narrow and gather into a wider hanging cuff.
  const bones=[]
  for(const [i,target] of hands.entries()){
    reachHand(bones,i,new Matrix4(),new Vector3(...target),{curl:.45})
    const k=2*i-1
    for(const arm of [upperArm,forearm]){
      const cloth=carving(f,{colour:stone,range,transform:p=>
        figure.onPanel(new Vector3(...p).applyMatrix4(bones[arm+i]).toArray(),true)})
      const levels=arm===upperArm?
        [[1.397,.173,.035],[1.356,.183,.089],[1.246,.196,.093],[1.11,.214,.084],[1.026,.22,.079]]:
        [[1.09,.22,.048],[1.026,.22,.083],[.943,.22,.081],[.838,.22,.094],[.805,.22,.091],[.799,.22,.049]]
      cloth.skin(levels.map(([y,x,r])=>Array.from({length:16},(_,j)=>{
        const a=j*Math.PI/8,d=r*(1+.087*Math.sin(5*a+8*y))
        return [k*x+d*Math.cos(a),y,Math.max(0,1.035-y)*.31+d*Math.sin(a)]
      })),true,true,true)
    }
  }
  const [left,right]=figure.hands
  const carvingAt=carving(f,{range,colour:stone})
  if(pose.book){
    // Set the spine and fore-edge between the palms. Both boards
    // project beyond the leaves along the lower edge.
    const [x,y,z]=left.map((v,i)=>(v+right[i])/2)
    const angle=Math.atan2(right[1]-left[1],right[0]-left[0])
    const book=carvingAt.child(x,y,z-.066,1,angle)
    for(const d of [0,.061])book.block(0,.068,d,.243,.255,.018,.006)
    book.tint(buff).block(0,.068,.017,.228,.238,.045)
    book.tube([[-.112,-.057,.038],[-.112,.193,.038]],.036,{caps:true,steps:8})
  }
  // The mantle opens over the advanced knee. Pull several festoons
  // across the waist from the raised forearm into the opposite hip.
  const cloth=carving(f,{range,colour:'#d3bc98',transform:figure.onPanel})
  const k=Math.sign(step)
  const mantle=Array.from({length:19},(_,j)=>{
    const t=j/18
    return Array.from({length:23},(_,i)=>{
      const u=i/22,a=(u-.5)*Math.PI
      const drop=.17+.228*t,fold=.024*Math.cos(7*Math.PI*t)
      return [.174*Math.sin(a),1.069-t*.31*cope+k*.098*Math.sin(a)-drop*Math.cos(a),
        .014+(.237+fold)*Math.cos(a)]
    })
  })
  cloth.skin(mantle)
  for(const j of [0,18])cloth.tube(mantle[j],.014,{steps:5,caps:true})
}

export function nicheStatue(g,index,order){
  // The upper slab beds on a corbel let into the masonry behind
  // the niche. Keep the robe and both feet clear of the dark back.
  g.box(0,14.583,.214,.622,.326,.572,buff)
  g.box(0,14.775,.24,.784,.102,.644,stone)
  const pose=index<0?0:index%poses.length
  order.repeat(g,0,0,0,['keble-saint',pose],local=>saint(local,poses[pose]))
}
