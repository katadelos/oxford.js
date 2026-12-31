import {face,groundLevel,pi,sides} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {frontage,iron,red,old,dress} from './streetFabric.js'
import {pavedApron} from '../survey/pavedApron.js'
import {gravel,parcel,oval} from '../landscape/cover.js'
import {shrub,standard} from '../landscape/trees.js'
import {ivy} from '../landscape/shoots.js'

// Stokes plan, The Builder 18 May 1901. Leave the two strips beside
// the hall free for the classroom exits. The broad empty surface on
// the later 25-inch plan runs all the way to the printer's back.
// The 1920 aerial (St Peter's College heritage assessment p.5) has
// trees at that end. Flags, seats, shrub beds and gates are inferred.
const clinker={...gravel,colour:'#a79b86',priority:14}
const soil={colour:'#706344',height:.021,priority:17}
const oak=material('wood','#624931'),green=material('paint','#344338')
const coping=stockSection('central-court-roll',[[-.5,-.5],[.5,-.5],[.5,-.062],
  [.444,.101],[.304,.326],[.147,.458],[0,.5],[-.147,.458],[-.304,.326],[-.444,.101],[-.5,-.062]])(dress)
const edging=stockSection('central-court-bullnose',[[-.5,-.5],[.5,-.5],[.5,.219],
  [.482,.307],[.411,.404],[.298,.461],[.144,.497],[-.5,.5]])(red)
const plank=stockSection('central-seat',[[-.5,-.5],[.5,-.5],[.5,.281],[.469,.416],
  [.394,.5],[-.413,.5],[-.487,.383],[-.5,.167]])(oak)

// Classroom thresholds face each other across a transverse run of
// flags. Keep the rolled brick edges behind the cast iron leaves.
function frontCourt(s,p){
  const q=(x,z)=>p.survey(x,z)
  parcel([q(-8.17,.13),q(8.17,.13),q(8.17,6.51),q(-8.17,6.51)],clinker)
  pavedApron(p,-1.072,1.34,2.144,2.322,3,4,.068,.047)
  pavedApron(p,-8.136,3.662,16.272,2.787,19,4,.047,.072)
  for(const k of sides){
    const x=4.844*k,z=1.849,w=5.523,d=1.971
    parcel([q(x-w/2,z-d/2),q(x+w/2,z-d/2),q(x+w/2,z+d/2),q(x-w/2,z+d/2)],soil)
    for(const j of sides){
      for(const [g,l] of [[face(p,x,z+j*d/2,j<0?pi:0),w],[face(p,x+j*(w/2-.067),z,j*pi/2),d-.139]]){
        const n=Math.round(l/.229)
        for(let i=0;i<n;i++){
          const u=l*((i+.5)/n-.5)
          g.box(u,groundLevel(g,u,0)-.022,0,l/n-.005,.238,.132,edging)
        }
      }
    }
    for(let i=-4;i<=4;i++){
      const u=x+.578*i
      shrub(s,...q(u,z-.294),[.786,.637,.723,.965,1.074,.943,.831,.671,.824][i+4])
      shrub(s,...q(u+.124,z+.321),.481+(i%3)*.041)
    }
    // Shoe scraper set across the corner of the first paving slab.
    const g=face(p,k*7.752,3.881,k*pi/2)
    const h=groundLevel(g,0)+.074
    for(const j of sides){
      g.box(j*.207,h+.084,0,.032,.177,.037,iron)
      g.box(j*.207,h+.012,0,.091,.015,.097,iron)
      g.ball(j*.207,h+.174,0,.028,.029,.033,iron)
      for(const a of [-.032,.032])g.ball(j*.207,h+.022,a,.007,.006,.007,iron)
    }
    g.box(0,h+.151,0,.418,.039,.016,iron)
  }
}

// Brackets are split feet with a curved heel and a narrow return
// carrying three seat boards. The end fastenings sit flush with the top.
function seat(f,x){
  const g=face(f,x,0)
  for(const u of [-.856,0,.856]){
    const h=groundLevel(g,u,.537)
    for(const k of sides){
      const z=.56+.168*k
      g.box(u,h+.046,z,.097,.021,.127,iron)
      g.beam(u,h+.056,z,u,.387,.56+.076*k,.051,iron)
      g.beam(u,.227,.56+.126*k,u,.397,.56+.163*k,.028,iron)
      for(const a of [-.036,.036])g.ball(u,h+.062,z+a,.011,.009,.011,iron)
    }
    g.box(u,.398,.564,.068,.051,.412,iron)
    g.beam(u,.382,.419,u,.876,.307,.042,iron)
    for(let i=-1;i<=1;i++)g.ball(u,.458,.562+i*.125,.009,.004,.009,iron)
    for(const v of [.637,.83])g.ball(u,v,.471-(v-.382)*.225,.01,.009,.006,iron)
  }
  for(let i=-1;i<=1;i++)g.box(0,.438,.562+i*.125,2.056,.04,.117,plank)
  for(const v of [.637,.83])g.box(0,v,.45-(v-.382)*.225,2.056,.041,.128,plank,0,0,1.347)
  g.obstacle(0,.547,2.056,.433)
}

function rearScreen(s){
  // Gaps between the Baptist rooms, along with the return at the
  // east end of the school, are distinct from the yard entrance.
  const f=frontage(s,[157.78,321.75],[165.754,318.675])
  const w=f.w,axis=.472,half=.971,top=2.148
  for(const k of sides){
    const g=face(f,axis+half*k,0,k<0?pi:0),span=w/2-half-k*axis
    g.box((span+.047)/2,.754,0,span+.047,2.726,.311,red)
    g.obstacle(span/2,0,span,.321)
    const n=Math.round(span/.313)
    for(let i=0;i<n;i++)g.box((i+.5)*span/n,top+.059,0,span/n-.007,.171,.413,coping)
    const bed=stoneBed(g,{joint:.006,arris:.006})
    for(let i=0;i<9;i++){
      const y=i*.253,b=i%2?.438:.569
      bed.stone([[0,y],[b,y],[b,y+.253],[0,y+.253]],.239,.478,i%2?old:dress)
    }
    g.box(.232,2.301,0,.593,.086,.594,old)
    g.box(.232,2.412,0,.64,.154,.653,coping)
    // Leaves lie back against the school side of both piers.
    const leaf=face(f,axis+half*k,-.295,-k*pi/2)
    leaf.obstacle(-k*.451,0,.897,.072)
    for(let i=0;i<7;i++){
      const x=-k*(i+.5)*.131
      leaf.box(x,1.07,0,.128,1.965,.045,green)
      for(const y of [.287,1.79])leaf.ball(x,y,.034,.008,.008,.005,iron)
    }
    leaf.box(-k*.459,2.053,0,.925,.044,.091,oak)
    leaf.beam(-k*.086,.313,-.046,-k*.813,1.762,-.046,.063,oak)
    for(const y of [.287,1.79]){
      leaf.box(-k*.461,y,-.046,.911,.126,.049,oak)
      leaf.box(-k*.278,y,.027,.552,.058,.012,iron)
      leaf.cyl(0,y,.031,.019,.019,.124,iron,12)
      leaf.box(.025*k,y-.071,.072,.029,.021,.167,iron)
    }
  }
  ivy(f,[[-3.161,1.291,-.173,.916,1.279],[-2.817,2.153,-.167,.957,.314],
    [-2.394,1.63,-.194,.672,.76],[3.564,.982,-.179,.508,1.032]])
  seat(face(f,0,0,pi),2.772)
}

function playground(s,p){
  parcel([[119.8,297.4],[143.312,289.179],[148.8,293.66],[161.905,312.154],
    [166.01,318.7],[143,326.55],[128.259,321.68],[132.706,306.932],[117.68,302.91]],clinker)
  const f=frontage(s,[119.8,297.4],[143.312,289.179])
  for(const x of [-3.842,-1.181,6.878])seat(f,x)
  for(const [x,z,h,species] of [[123.351,297.691,8.907,'ash'],[134.78,293.492,11.15,'lime'],
    [148.269,322.738,7.692,'birch'],[157.53,320.134,4.773,'holly']]){
    oval(x,z,1.123,.897,-.38,soil)
    standard(s,x,z,h,species,{spread:.782,diameter:.039})
    for(let i=0;i<6;i++){
      const t=i*2.392
      shrub(s,x+.658*Math.cos(t),z+.476*Math.sin(t),.642+.136*(i%3))
    }
  }
  for(const k of sides){
    // The corridor doors are displaced towards the classroom block.
    pavedApron(p,k*9.15-1.031,15.127,2.062,1.587,3,3,.088,.058)
    const f=face(p,k*6.84,22.275,k*pi/2)
    ivy(f,[[k*.573,1.438,.039,.287,1.233],[k*.384,3.157,.059,.652,.913],
      [k*.243,4.282,.052,.412,.469],[-k*.397,4.612,.147,.778,.214]])
  }
}

export function schoolYards(s,p){
  frontCourt(s,p)
  playground(s,p)
  rearScreen(s)
}
