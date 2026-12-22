import {stoneVolute,ovalFrame} from '../architecture/ornament/scrollwork.js'
import {Color} from 'three'
import {face,sides,pi} from '../architecture/range.js'
import {carving,carvedLeaf} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {samples,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {placed} from '../core/placement.js'
import {rhodesFigure} from './rhodesFigures.js'

const bath=new Color('#d3c19f')
const lip=profile(0,0,.006).projection(.147).fillet(.047).ovolo(.065,.064)
  .fillet(.035).projection(.086).fillet(.072).weather(.295,.047).points

export function bed(f,y,w,z=0){
  course(f,bath,[[-w/2,y,z],[w/2,y,z]],lip)
}

// Fluted shell behind the head. Each radius starts on the backing
// and rolls out to a scalloped rim with a complete outer return.
function hood(f,x,y,wall,r){
  const g=carving(f,{x,y,z:wall,size:r,range:460,colour:'#cbb595'})
  const sections=[[.012,-.24],[.31,.026],[.56,.113],[.743,.245],[.86,.437],
    [.91,.608],[.945,.657],[1.002,.67],[1.067,.573],[1.08,-.24]]
  const ribs=sections.map(([radius,d],i)=>samples(48,t=>{
    const a=pi*t,b=i>0&&i<7?.044*(1-Math.cos(20*a)):0
    return [radius*Math.cos(a),radius*Math.sin(a),d+b]
  }))
  g.skin(ribs)
  for(const k of sides){
    g.block(k*.97,.017,-.062,.287,.119,.799,.032)
    // Close the springing faces of the conch on both sides.
    g.skin(ribs.map(row=>{const [u,,d]=row[k>0?0:48];return [[u,0,d],[u,0,-.24]]}))
  }
}

// Each radius describes a D in plan. Its two straight sides continue to
// the actual wall face, including where the outer wing breaks forward.
function pedestal(f,x,y,z,wall,king){
  const shape=[[-.557,.047],[-.531,.115],[-.494,.126],[-.466,.18],[-.436,.251],
    [-.391,.296],[-.345,.321],[-.337,.361],[-.306,.387],[-.267,.387],
    [-.239,.351],[-.219,.339],[-.051,.339],[-.036,.359],[0,.359]]
  const g=carving(f,{x,y,z,colour:'#cdb893',range:640})
  const rows=shape.map(([v,r])=>{
    const w=r*(king?1:.936)
    return [[-w,v,wall-z-.071],...samples(24,t=>[-w*Math.cos(pi*t),v,.9*w*Math.sin(pi*t)]),[w,v,wall-z-.071]]
  })
  g.skin(rows,true,false,true)
  for(let i=-3;i<=3;i++){
    const a=i*.349
    carvedLeaf(g.child(.157*Math.sin(a),-.499,.137*Math.cos(a),.159,-a*.306),{veins:false,curl:1.7})
  }
}

export function statues(f,role,positions){
  for(const [index,{x,y,z,wall}] of positions.entries()){
    rhodesFigure(placed(f,x,z,0,y),role,index)
    f.part?.(role+'-'+index,{kind:'statue',x,y:y+.89,z,width:.85,height:2.37,depth:.77})
    if(role==='suit'){
      const edge=z+.307
      // Return the projecting bed through the inscription panel.
      course(f,bath,[[x-.644,y-.301,wall-.044],[x-.644,y-.301,edge],
        [x+.644,y-.301,edge],[x+.644,y-.301,wall-.044]],profile(-.074)
        .projection(.068).fillet(.031).ovolo(.069,.062).fillet(.033).weather(.072,.021).points)
      f.box(x,y-.15,edge/2,1.281,.3,edge,'#cfbd9f')
      for(const k of [-1,0,1]){
        const u=x+k*.483
        sweep(f,bath,[[u-.103,y-.603,0],[u+.103,y-.603,0]],
          [[-.024,0],[.32,0],[.38,.068],[.438,.167],[.559,.262],[.71,.31],[.71,.361],[-.024,.361]],
          {closed:true,caps:true})
        carvedLeaf(carving(f,{x:u,y:y-.601,z:.313,size:.318,colour:'#c3ae8e'}),{curl:1.64,veins:false})
      }
      inscription(f,{text:'RHODES',x,y:y-.134,z:edge,height:.099,colour:'#a7937b'})
    }else{
      pedestal(f,x,y,z,wall,role==='king')
      if(role==='king'){
        const word=x>0?'EDWARD':'GEORGE'
        for(let i=0;i<word.length;i++){
          const a=(i-2.5)*.225
          inscription(face(f,x+.339*Math.sin(a),z+.305*Math.cos(a),a),
            {text:word[i],y:y-.165,height:.092,colour:'#ab9879'})
        }
      }
    }
    if(role==='gown'){
      const edge=z+.158
      f.box(x,y+1.92,(edge+wall)/2-.014,.529,.145,edge-wall+.028,'#d2c6ad')
      course(f,bath,[[x-.288,y+1.932,wall-.023],[x-.288,y+1.932,edge],
        [x+.288,y+1.932,edge],[x+.288,y+1.932,wall-.023]],
        profile(-.032).projection(.068).fillet(.029).cavetto(.052,.054).fillet(.044).weather(.096,.028).points)
      for(const k of sides)curl(f,x+k*.173,y+1.864,edge,.085,k)
    }else hood(f,x,y+1.779,wall,role==='king'?.342:.367)
  }
}

function curl(f,x,y,z,r,k){
  stoneVolute(carving(f,{x,y,z,size:r,colour:'#d9c39d',range:360}),k)
}

export function finial(f,x,y,z,r){
  revolve(f,bath,[[0,.82],[.21,.82],[.26,.57],[.48,.7],[.83,.46],[.904,.236],[1.046,.341],[1.64,.038]]
    .map(([u,v])=>[y+u*r,r*v]),{x,z,steps:8,caps:true,range:640})
}

// High Street 2018. The three-light attic has square jambs. Concave
// shoulders run down to the volutes and a second, smaller cap at the apex.
export function shapedGable(f,y,w){
  const points=[[.484,.675],[.512,.796],[.522,.93],[.52,1.064],[.502,1.182],
    [.471,1.279],[.416,1.384],[.375,1.496],[.35,1.622],[.338,1.791],[.334,2.083],
    [.321,2.246],[.294,2.39],[.255,2.517],[.201,2.637],[.127,2.748],[.087,2.841],[.079,2.909]]
  const coping=[[0,-.204],[0,.064],[.034,.094],[.068,.094],[.076,.122],[.112,.122],[.112,-.204]]
  const g=carving(f,{y,colour:'#cbbb9f',range:1200})
  for(const k of sides){
    const path=points.map(([u,v])=>[k*w*u,v])
    g.slab([[k*.282*w,0],[k*.484*w,0],...path,[0,2.909],[0,2.018],[k*.282*w,2.018]],-.397,.443)
    // Sweep projects to the right of travel. Run down the left rake
    // and up the right so both mitres fall outside the same stone outline.
    if(k<0)path.reverse()
    sweep(f,bath,path.map(([x,v])=>[x,y+v,.039]),coping,
      {up:[0,0,1],closed:true,caps:true,range:750})
    curl(f,k*w*.43,y+.987,.037,Math.min(.256,w*.082),k)
  }
  const neck=w*.079+.053
  f.box(0,y+2.923,-.024,2*neck,.181,.461,'#d8c8ac')
  course(f,bath,[[-neck,y+2.982,.189],[neck,y+2.982,.189]],
    profile(-.43).projection(.452).ovolo(.048,.043).fillet(.029).points)
  finial(f,0,y+3.054,0,.189)
  f.box(0,y+2.114,.054,w*.62,.103,.224,'#d8c8ac')
  g.block(0,2.451,.043,.334,.302,.054,.023)
}

// A broken, returned pediment with an urn and a banded oval cartouche.
export function crest(f){
  const g=carving(f,{y:14.461,z:.581,colour:'#d0bc99',range:640})
  const edge=profile(-.533,0,.005).projection(.603).fillet(.037).ovolo(.061,.073)
    .projection(.072).fillet(.099).points
  for(const k of sides){
    const path=[[3.091,14.464,.545],[1.899,15.063,.545],[1.899,15.063,.367],[.691,15.702,.367]]
    if(k>0)path.reverse()
    course(f,bath,path.map(([x,y,z])=>[k*x,y,z]),edge)
    // The cartouche is built out from the tympanum. A broad stone
    // ribbon turns from the foot of the oval up to the rolled ends.
    const cheek=[[.13,.05],[.388,.075],[.534,.16],[.577,.283],[.532,.503],
      [.565,.746],[.757,.95],[.749,1.097],[.47,1.14],[.355,.941],[.37,.575],[.291,.22]]
    g.slab(cheek.map(([x,y])=>[k*x,y]),-.34,.45,.017)
    curl(f,k*.597,15.532,.689,.207,k)
    const swag=[[.508,.57],[.609,.425],[.751,.324],[.963,.267],[1.149,.279],
      [1.263,.366],[1.202,.209],[1.093,.142],[.892,.132],[.621,.208],[.503,.302]]
    g.slab(swag.map(([x,y])=>[k*x,y]),-.31,.355,.023)
  }
  g.block(0,.597,-.36,.764,.881,.408,.062)
  ovalFrame(g.child(0,.648,.032,1),.391,.497,.163)
  g.oval(0,.648,.051,.307,.398,.082,20)
  const badge=g.child(0,.682,.149,1,-.469)
  carving(f,{angle:-.469,y:15.143,z:.705,colour:'#974f3e'}).block(0,0,0,.704,.176,.033,.013)
  for(const k of sides){
    for(let j=0;j<6;j++)g.oval(k*(.647+j*.103),.29+.024*(j-2)**2,.036,.069,.074,.048,6)
    carvedLeaf(g.child(k*.474,.571,.047,.322,-k*.43))
  }
  for(const u of [-.21,0,.21])badge.oval(u,0,.04,.044,.061,.024,6)
  revolve(f,bath,[[15.492,.137],[15.636,.203],[15.712,.128],[15.891,.226],[15.944,.224]],
    {z:.568,steps:12,caps:true})
  // Open stone rail behind the pediment, between the end dies.
  f.box(0,15.718,-.323,5.445,.373,.732,'#c3b08c')
  f.box(0,16.321,-.324,5.44,.142,.414,'#d6c6a6')
  for(const k of sides){
    f.box(k*2.349,16.024,-.324,.763,.781,.681,'#c3b08c')
    finial(f,k*2.349,16.399,-.324,.445)
    for(let i=0;i<6;i++)revolve(f,bath,[[15.879,.081],[15.965,.086],[16.057,.048],[16.174,.051],[16.267,.09]],
      {x:k*(.577+i*.244),z:-.313,steps:6})
  }
  f.box(0,16.076,-.313,.842,.397,.386,'#c3b08c')
}

// The outer windows and the gate share the broken scroll pediment.
// Trace the two webs back to the ashlar. The opening in each side
// continues through the stone, under the curved rake.
export function bayHead(f,y,w,z){
  const g=carving(f,{y,z,range:540,colour:'#cbb58e'})
  const r=w/2
  const outline=[[-.312,0],[.312,0],[.312,.385],[.268,.522],[.151,.571],
    [.096,.648],[-.096,.648],[-.151,.571],[-.268,.522],[-.312,.385]]
  g.slab(outline,-z-.02,z+.064,.015)
  const eye=g.child(0,.244,.055,1)
  eye.child(0,0,0,1,0,.378).slab(samples(32,t=>[.171*Math.cos(2*pi*t),.16*Math.sin(2*pi*t)],true),-.031,.043)
  ovalFrame(eye,.235,.227,.098)
  for(const k of sides){
    const path=[[.267,.493],[.356,.408],[.483,.277],[r*.71,.143],[r*.93,.068],[r,.04]]
    const foot=[[r,-.031],[r*.76,-.031],[r*.53,.056],[.316,.203],[.267,.224]]
    g.slab([...path,...foot].map(([u,v])=>[k*u,v]),-z-.02,z+.043,.011)
    const rake=path.map(([u,v])=>[k*u,y+v,z+.038])
    if(k<0)rake.reverse()
    sweep(f,bath,rake,[[0,-z-.05],[0,.03],[.028,.056],[.061,.056],[.078,.029],[.078,-z-.05]],
      {closed:true,up:[0,0,1],caps:true,range:540})
    curl(f,k*.267,y+.492,z+.063,.133,k)
    curl(f,k*(r-.071),y+.038,z+.051,.078,-k)
  }
  carvedLeaf(g.child(0,.435,.066,.244),{veins:false,curl:.35})
}
