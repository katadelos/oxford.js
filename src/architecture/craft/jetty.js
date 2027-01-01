import {retain} from '../../core/placement.js'
import {building} from '../building.js'
import {face,pi,sides} from '../range.js'
import {gableFace} from '../gable.js'
import {boardColour,material} from '../materials.js'
import {loft} from '../geometry/surfaces.js'
import {roofPlanes} from '../roofs/roofPlanes.js'
import {eavesGutter} from '../roofs/eavesIron.js'
import {timber} from './timber.js'

const peg=material('wood','#906e48')
const heart=material('wood','#604637')
const oak=material('wood','#544232')
const board=material('wood','#79624e')
const nail=material('iron','#46433b')

function pin(f,x,y,z,r=.009){
  f.cyl(x,y,z,r*1.07,r,.009,heart,10,0,pi/2)
  f.cyl(x,y,z+.006,r*.84,r,.008,peg,10,0,pi/2)
}

// A floor over the street. Stations are the principal posts, measured
// along the wall. The flying ends have square shoulders above the
// stopped chamfer. A narrow band of end grain shows under the plate.
export function jettyFloor(f,{width,soffit,projection,posts}){
  const fix=retain(f,'joist-fixings'),a=width/2,z=projection-.071
  const bed=soffit+.174,top=bed+.158,half=.093
  if(posts[0]-half < -a-1e-6||posts.at(-1)+half>a+1e-6||z<=.12)throw Error('Jetty outside bearings')
  timber(f,[-a,soffit-.069,-.039],[a,soffit-.069,-.039],{
    width:.138,depth:.137,stop:.16,chamfer:.007,colour:oak})
  // The boarding ends at the back of the bressummer. A stop at each
  // end keeps the posts square where they take the transverse joist.
  const n=Math.ceil((z+.101)/.141),pitch=(z+.101)/n
  for(let j=0;j<n;j++)timber(f,[-a,bed+.013,-.182+(j+.5)*pitch],[a,bed+.013,-.182+(j+.5)*pitch],{
    width:.026,depth:pitch-.002,colour:board,chamfer:.002,stop:0})
  function joist(x,main){
    const w=main?.177:.103,d=main?.174:.151
    const end=projection+(main?.033:.011)
    timber(f,[x,bed-d/2,-.229],[x,bed-d/2,end],{
      width:w,depth:d,stop:.046,chamfer:main?.01:.006,colour:main?heart:oak})
    // Short bevel cut across the heel of the nose.
    const cut=boardColour(heart,([u,v])=>[u,v])
    loft(f,cut,[-1,1].map(k=>[[end,bed-d],[end+.012,bed-d+.026],
      [end+.012,bed-.009],[end+.006,bed],[end,bed]].map(([v,y])=>[x+k*w/2,y,v])),
    {smooth:false,caps:true,range:185})
    if(main){
      pin(fix,x-.038,bed-.064,end+.013)
      pin(fix,x+.038,bed-.108,end+.013)
    }
  }
  // The mortise is a slot between continuous cheeks. Keep the full
  // section at each end of the bed and cut the tenon to the shoulders
  // of the upright. Peg through the near cheek and tenon.
  const cheek=.062,slot=half-cheek,tenon=.053
  for(const k of sides){
    const d=z+k*(half-cheek/2)
    timber(f,[-a,bed+.079,d],[a,bed+.079,d],{
      width:.158,depth:cheek,chamfer:.005,stop:.133,colour:oak})
  }
  let edge=-a
  const fill=end=>fix.box((edge+end)/2,bed+.079,z,end-edge,.158,slot*2,oak)
  for(const [i,x] of posts.entries()){
    fill(x-tenon)
    edge=x+tenon
    fix.box(x,bed+.008,z,2*tenon,.016,slot*2,oak)
    fix.box(x,bed+.088,z,2*tenon-.003,.144,slot*2-.002,heart)
    // Most of each upright disappears behind the plaster. The end
    // studs close the two cut ends of the front and stand a little proud.
    const end=i===0||i===posts.length-1
    timber(f,[x,top,z],[x,end?top+1.42:top+.138,z],{
      width:.177,depth:end?.174:.129,colour:heart,chamfer:.005,stop:.096})
    pin(fix,x,bed+.086,z+half)
    joist(x,true)
    if(i){
      const run=x-posts[i-1],count=Math.ceil(run/.451)
      if(run<.281)throw Error('Overlapping jetty posts')
      for(let j=1;j<count;j++)joist(x-run*j/count,false)
    }
  }
  fill(a)
  return top
}

// Raking boards meet on the centre plumb cut, not on two overlapping
// square tips. The narrow cover fillet turns over the upper edge.
export function cutVerge(f,{width,y,rise,z=.064,colour=oak}){
  const bolts=retain(f,'verge-fixings')
  const slope=rise*2/width,peak=y+rise
  for(const k of sides){
    const end=width/2+.089
    const grain=boardColour(colour,([u,v,d])=>[u*k,v+u*k*slope+d])
    const profile=[[-.023,-.144],[.016,-.144],[.021,-.139],[.021,-.045],
      [.033,-.041],[.033,-.018],[.029,-.013],[-.023,-.013]]
    loft(f,grain,[0,end].map(u=>profile.map(([d,h])=>[u*k,peak-u*slope+h,z+d])),
      {smooth:false,caps:true,range:380})
    for(let i=0;i<5;i++){
      const u=.071+(end-.156)*i/4
      for(const h of [-.066,-.114])bolts.cyl(k*u,peak-u*slope+h,z+.022,.005,.006,.009,nail,8,0,pi/2)
    }
  }
}

// Paired dormers above a continuous eaves line. Both the cheeks and
// the covering terminate on the parent's actual pitch. Stop the top
// of each weatherboard at the rake before fitting the next one.
export function dormerWing({x,z,width,base,lift,rise},slope){
  const length=(lift+rise+.099)/slope+.126,extend=.238*rise/width
  return {x,z:z+.126-length/2,y:base+lift+.099-extend,width:length,
    depth:width+.238,rise:rise+extend,yaw:pi/2}
}
export function boardedDormer(model,f,{x,z,width,base,lift,rise,id},slope,wall){
  const g=face(f,x,z),eaves=base+lift,r=width/2,peak=eaves+rise
  gableFace(g,{width,base:base-.018,eaves,rise,wall,thickness:.127})
  const leaf=model.elevation(id,g,{width,base:base-.018,top:peak,wall})
  const fix=retain(g,'dormer-iron')
  for(const k of sides){
    const u=k*(r-.029)
    timber(g,[u,base-.012,-.031],[u,eaves,-.031],{width:.083,depth:.094,chamfer:.004,colour:oak})
    const count=Math.ceil(lift/.154)
    for(let i=0;i<count;i++){
      const a=base+lift*i/count,b=base+lift*(i+1)/count
      const grain=boardColour(board,([x,h,d])=>[d,h+x])
      const section=[[a-.012,(base-a)/slope],[b,(base-b)/slope],[b,-.023],[a-.012,-.023]]
      // The short first board crosses the plane of the wall at its
      // toe. Bed it behind the arris instead of reversing the cut.
      section[0][1]=Math.min(-.038,section[0][1])
      const rings=[0,.021].map(d=>section.map(([h,v])=>
        [k*(r+.006+d+(b-h)*.048),h,v]))
      loft(g,grain,rings,{smooth:false,caps:true,range:185})
      fix.cyl(k*(r+.035),a+.049,-.074,.004,.005,.011,nail,8,pi/2)
    }
    pin(fix,k*(r-.029),eaves-.066,.015)
    const length=lift/slope
    timber(g,[u,eaves-.046,.079],[u,eaves-.046,-length],
      {width:.102,depth:.119,colour:heart,chamfer:.005})
  }
  timber(g,[-r,eaves-.053,.013],[r,eaves-.053,.013],{
    width:.111,depth:.073,colour:heart,chamfer:.005,stop:.057})
  cutVerge(g,{width,y:eaves+.099,rise,z:.089})
  return leaf
}

// A plastered upper wall bears directly on the oak sill, holding a
// single roof with the ridge midway between upper faces. Lower, upper
// and end walls are separate cut leaves, meeting at the jetty corners.
export function jettiedRange(f,spec,{projection,soffit,posts,dormers=[]}){
  const {depth:d,eaves:h,wall,roof:{rise,cover}}=spec
  const w=f.w,a=w/2,base=-1.42
  const model=building(f,{...spec,width:w})
  const plate=jettyFloor(f,{width:w,projection,soffit,posts})
  f.block(0,-d/2,w,d)
  f.box(0,(h+base)/2,-d/2,w-.32,h-base,d-.32,wall)
  f.box(0,soffit+.099,-.105,w-.017,.198,.119,oak)
  // The outer cheek seals the edge of the boarded floor at the
  // end of the jetty. A mere two-strip fascia leaves the coarse
  // wall core visible from the next doorway.
  for(const k of sides)f.box(k*(a-.022),soffit+.266,(projection-.34)/2,
    .043,.139,projection-.013,heart)
  const front=model.elevation('front',f,{base,top:soffit-.138,skin:true})
  const rear=model.elevation('rear',face(f,0,-d,pi),{base,skin:true})
  const upper=model.elevation('jetty',face(f,0,projection),{base:plate,top:h,skin:true})
  const ends={},span=d+projection,ridge=(projection-d)/2,slope=2*rise/span
  const recess=projection-.16
  for(const k of sides){
    const plane=face(f,k*a,-d/2,k*pi/2)
    ends[k]=model.elevation(k<0?'left-gable':'right-gable',plane,{base,width:d-.32,skin:true})
    f.gable(k*(a-.08),h,ridge,.16,rise,span,wall)
    f.box(k*(a-.08),(h+plate)/2,(recess-.16)/2,.16,h-plate,recess+.16,wall)
    f.box(k*(a-.08),soffit-.069,-.124,.16,.138,.072,wall)
    // Where the plaster stops, a narrow return protects the tenons
    // over the projecting end joist.
    timber(f,[k*(a-.091),plate+1.42,projection-.073],[k*(a-.091),h,projection-.073],
      {width:.177,depth:.174,colour:heart,chamfer:.005,stop:.065})
    cutVerge(face(f,k*a,ridge,k*pi/2),{width:span,y:h+.114,rise,z:.033})
  }
  const out=.147
  const wings=[{y:h+.114-out*slope,width:w+.177,z:ridge,depth:span+2*out,rise:rise+out*slope}]
  const attics=dormers.map(p=>{
    const bay={...p,base:h+.114+(projection-p.z)*slope}
    wings.push(dormerWing(bay,slope))
    return boardedDormer(model,f,bay,slope,wall)
  })
  roofPlanes(f,{wings,colour:cover,thickness:.089,valleyWidth:.197})
  for(const g of [upper,rear]){
    timber(g,[-a,h-.07,.052],[a,h-.07,.052],{width:.136,depth:.128,chamfer:.007,colour:oak})
    eavesGutter(g,w,h+.093-out*slope,.162)
  }
  return {front,rear,upper,ends,attics}
}
