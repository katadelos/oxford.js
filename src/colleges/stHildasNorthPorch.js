import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {course} from '../architecture/geometry/moulding.js'
import {cap,loft,revolve} from '../architecture/geometry/surfaces.js'
import {section,archPath} from '../architecture/profiles.js'
import {carvedLeaf,carving} from '../architecture/ornament/relief.js'
import {glassFaces,wallOpening} from '../architecture/masonry/deepOpening.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {framedSash} from '../core/sash.js'
import {clearPane} from '../architecture/plateGlass.js'
import {retain} from '../core/placement.js'

const freestone=reliefColour('#d3bf9f','ashlar'),shadow=reliefColour('#a59279','ashlar')
const pale=reliefColour('#ddd0b7','ashlar'),red=reliefColour('#95563f','brick')
const oak=material('wood','#655040'),paint=material('paint','#e3dac7')
const brass=material('brass','#a68252')

// The dark wedges run through the archivolt on the 1923 print (fig. 6).
// Use the same bed lines through the roll and quirk. The colours and
// number of blocks per half are estimated.
function archivolt(f,path,start,band){
  const draw=mouldings(f,900)
  const edge=[[start,-.006],[start,.025],[start+.008,.033],[start+.018,.033],
    [start+.022,.029],[start+.025,.029],[start+.028,.036],[start+.036,.041],
    [start+.045,.045],[start+band-.023,.045],[start+band-.014,.038],
    [start+band-.006,.035],[start+band,.029],[start+band,-.007]]
  // Four chords to each wedge. Pull the 6 mm bed back behind both
  // arrises. Continue the joint through the hollows of the moulding.
  function joint(a,b,c,d){
    const cut=(p,q)=>{
      const t=.003/Math.hypot(p[0]-q[0],p[1]-q[1])
      return p.map((v,k)=>v+(q[k]-v)*t)
    }
    const back=([x,y,z])=>[x,y,z-.004]
    const u=cut(a,b),v=cut(d,c)
    draw(shadow,back(a),back(u),back(v),back(d))
    draw(freestone,back(u),u,v,back(v))
    return [u,v]
  }
  let j=0
  section(path,edge,(a,b,c,d)=>{
    const i=Math.floor(j++/(edge.length-1))
    const stone=Math.floor(i/4)%2?red:pale
    if(i&&i%4===0)[a,d]=joint(a,b,c,d)
    if(i<path.length-2&&i%4===3)[b,c]=joint(b,a,d,c)
    draw(stone,a,b,c,d)
  },loop=>cap(draw,freestone,loop))
}

// A light shared with an open porch needs two good faces. Give the
// outer stock sash the same rails on the inside, with their own stops
// and lifting ears. Clear glass here looks back to the double doors.
function porchSash(f,x,sill,width,spring,height){
  const g=face(f,x,0),p=retain(g,'porch-sash'),r=width/2,h=spring-sill
  const mid=(sill+spring)/2
  g.box(0,mid,0,width,h,.06,{window:{kind:'sash',lights:1,rows:2,blind:true,
    depth:-.12,sill:freestone,trim:paint}})
  for(const [low,high,z,foot] of [[sill+.033,mid+.025,-.13,.076],[mid-.025,spring-.036,-.081,.046]]){
    const y=(low+high)/2
    clearPane(face(g,0,z+.13),0,y,width-.17,high-low-.044)
    for(const k of sides)p.box(k*(r-.068),y,z-.013,.044,high-low,.018,paint)
    for(const [v,d] of [[low+foot/2,foot],[high-.023,.046]])
      p.box(0,v,z-.013,width-.18,d,.018,paint)
  }
  clearPane(face(g,0,.033),0,spring+(height-h)/2,width,height-h)
  course(g,paint,[[-r-.076,sill,-.15],[r+.076,sill,-.15]],
    [[-.074,-.056],[.034,-.056],[.034,.012],[-.074,.012],[-.079,.006],[-.079,-.048]])
  for(const k of sides){
    const u=k*width*.253
    p.box(k*(r-.018),mid,-.149,.058,h,.03,paint)
    p.box(u,sill+.072,-.16,.114,.036,.019,brass)
    p.box(u,sill+.074,-.18,.102,.009,.026,brass)
  }
}

// In fig. 6 the light at the foot of each cant has a high fixed head.
// The very pale rectangular sashes stop below it. Keep the head glazing
// in its own rebate behind the two-centred putty line.
export function lancet(f,id,x,sill,width,height,through=false){
  const r=width/2,rise=.56*width,spring=sill+height-rise
  const arch=archPath(x,spring,r,rise,true,20),draw=mouldings(f,900)
  f.opening({id,kind:'pointed',x,y:sill+height/2,width,height,lights:1,rows:2,bars:0,
    rise,trim:paint,sill:freestone},o=>{
    if(through)porchSash(f,x,sill,width,spring,height)
    else{
      framedSash(f.box,x,(sill+spring)/2,0,width,spring-sill,o.glass,paint,freestone,1,2,1,o.depth)
      stoneTrace(glassFaces(f,900)).plane(reliefColour('#495156'),-.097,arch)
    }
    // Brick spandrels and their internal face close the top of the cut.
    for(let j=1;j<arch.length;j++){
      const [a,b]=arch[j-1],[u,v]=arch[j],head=sill+height
      for(const z of [0,-.16])draw(red,[a,b,z],[u,v,z],[u,head,z],[a,head,z])
    }
    const lining=reliefColour(paint)
    section(arch,[[.004,-.156],[-.019,-.156],[-.023,-.152],[-.023,-.128],
      [-.055,-.128],[-.06,-.123],[-.06,-.104],[-.053,-.091],[-.053,-.079],
      [-.048,-.074],[-.019,-.074],[-.015,-.078],[-.015,-.117],[.004,-.117]],
      (...p)=>draw(lining,...p))
    course(f,lining,[[x-r,spring,0],[x+r,spring,0]],
      [[-.117,-.009],[-.019,-.009],[-.017,0],[-.026,.02],[-.083,.026],[-.096,.02],[-.117,.02]])
  })
  const widthOfBand=width<.85?.101:.147
  section([[x-r,sill],...arch,[x+r,sill]],
    [[-.012,-.15],[-.012,-.046],[.01,-.017],[.01,.016],[.016,.024],
      [.021,.026],[.028,.024],[.034,.017],[.034,.012],[.039,.012],
      [.039,.017],[.06,.017],[.066,.011],[.066,-.15]],(...p)=>draw(freestone,...p))
  archivolt(f,arch,.034,widthOfBand)
  for(const k of sides){
    const u=x+k*(r+.023)
    course(f,freestone,[[u-.09,spring,0],[u+.09,spring,0]],
      [[-.026,-.059],[.051,-.059],[.074,-.042],[.074,-.036],[.065,-.036],
        [.065,-.028],[.084,-.02],[.084,-.006],[.077,0],[-.026,0]])
  }
}

// NHLE 1369685 credits Woodward and O'Shea. The curled tips interpret
// the deep shadow under the abacus. Species and leaf count uncertain.
function capital(f){
  const profile=[[3.732,.128],[3.744,.14],[3.749,.153],[3.757,.16],[3.769,.162],
    [3.781,.157],[3.787,.148],[3.793,.148],[3.793,.154],[3.802,.154],
    [3.807,.143],[3.877,.15],[3.966,.176],[4.013,.209],[4.028,.211],[4.034,.22],
    [4.046,.22],[4.052,.212],[4.052,.203]]
  revolve(f,freestone,profile,{steps:32,creases:[1,6,7,8,9,10,13,14,15,16,17]})
  for(let i=0;i<8;i++){
    const g=carving(face(f,0,0,i*pi/4),{y:3.798,z:.135,size:.232,colour:pale,range:640})
    carvedLeaf(g,{curl:i%2?1.11:.96})
  }
  const square=(y,a,c)=>[[-a+c,a],[a-c,a],[a,a-c],[a,-a+c],[a-c,-a],
    [-a+c,-a],[-a,-a+c],[-a,a-c]].map(([x,z])=>[x,y,z])
  loft(f,freestone,[[4.045,.201,.06],[4.067,.235,.043],[4.076,.235,.043],
    [4.076,.227,.043],[4.083,.227,.043],[4.083,.244,.042],[4.14,.244,.042]]
    .map(p=>square(...p)),{smooth:false,caps:true})
}

function shaft(f){
  const rect=(h,r)=>[[-r,h,r],[r,h,r],[r,h,-r],[-r,h,-r]]
  loft(f,freestone,[[1.529,.223],[1.693,.223],[1.702,.214],[1.706,.214],
    [1.71,.22],[1.839,.22],[1.883,.194]].map(p=>rect(...p)),{caps:true,smooth:false})
  revolve(f,freestone,[[1.882,.193],[1.899,.193],[1.906,.203],[1.921,.207],
    [1.941,.201],[1.954,.18],[1.958,.165],[1.969,.159],[1.981,.157],
    [1.991,.161],[2.001,.172],[2.013,.174],[2.025,.167],[2.03,.155],
    [2.041,.155],[2.044,.141],[2.053,.137],[3.733,.128]],
  {steps:28,creases:[1,6,10,13,14,15],caps:true})
  capital(f)
}

// The outer springer lands on the end of the splayed wall. Return the
// square stones around that corner, exposing one chamfer to the doorway.
function respond(g,k,x){
  const f=face(g,x,0)
  const block=(h,d)=>[[.112+d,.027+d],[.161+d,-.48],[.129+d,-.486],
    [-.106-d,-.445],[-.163-d,-.411],[-.163-d,-.019-d],
    [-.117-d,.027+d]].map(([u,z])=>[u*k,h,z])
  const lay=(c,...profile)=>loft(f,c,profile.map(p=>block(...p)),{caps:true,smooth:false})
  lay(freestone,[1.523,.048],[1.835,.048],[1.92,.008],[1.944,.008])
  const pitch=(3.924-1.944)/8
  for(let j=0;j<8;j++){
    const y=1.944+j*pitch,t=y+pitch
    lay(j%2?pale:freestone,[y,-.006],[y+.005,0],[t-.006,0],[t,-.006])
  }
  lay(freestone,[3.924,.002],[3.94,.018],[3.946,.018],[3.951,.011],
    [3.97,.012],[4.036,.057],[4.049,.057],[4.053,.051],[4.061,.051],
    [4.065,.078],[4.131,.078],[4.14,.071])
  const end=y=>[[-.009,-.004],[.112,-.004],[.161,-.48],[-.071,-.44],[-.071,-.39],
    [-.009,-.378]].map(([u,z])=>[u*k,y,z])
  loft(f,freestone,[end(4.14),end(5.241)],{caps:true,smooth:false})
}

// POX0150673 catches the sky in a common row of transoms immediately
// behind the arcade. Fig. 6 sees through into the darker hall. Glaze
// the inside arris, keeping the full stone soffit in front. Position of
// the opening leaf and thickness of the framing are inferred.
function screen(g,landing,spring){
  const f=face(g,0,-.436),frame=retain(f,'porch-screen')
  const stain=material('paint','#574437'),light=reliefColour(stain)
  const foot=landing+.034,head=spring-.139
  const bead=[[0,-.021],[.015,-.021],[.019,-.017],[.019,.009],
    [.016,.015],[.012,.016],[.009,.014],[.004,.005],[0,.002]]
  const draw=mouldings(f,640)
  function pane(l,r,b,t){
    clearPane(face(f,0,.13),.5*(l+r),.5*(b+t),r-l,t-b)
    const m=(l+r)/2
    section([[m,b],[r,b],[r,t],[l,t],[l,b],[m,b]],bead,(...p)=>draw(light,...p))
  }
  for(const k of sides){
    for(const x of [.7,1.963])frame.box(k*x,(foot+spring)/2,0,.107,spring-foot,.093,stain)
    frame.box(k*1.333,(foot+head)/2,0,.046,head-foot,.06,stain)
    for(const x of [1.032,1.635])pane(k*x-.285,k*x+.285,foot+.046,head-.044)
    pane(k*1.333-.584,k*1.333+.584,head+.042,spring+.027)
  }
  frame.box(0,foot,0,3.984,.11,.122,stain)
  frame.box(0,head,0,3.982,.094,.113,stain)
  frame.box(0,spring+.039,0,4.01,.073,.086,stain)
  pane(-.661,.661,head+.042,spring+.027)
  for(const x of [-.612,.612])frame.box(x,(foot+head)/2,0,.064,head-foot,.071,stain)
  frame.box(0,foot+.113,0,1.163,.126,.071,stain)
  frame.box(0,head-.074,0,1.163,.066,.071,stain)
  pane(-.584,.584,foot+.17,head-.102)
  frame.box(.609,foot+.921,.038,.039,.169,.007,brass)
  frame.cyl(.609,foot+.95,.059,.013,.015,.046,brass,12,0,pi/2)
  frame.ball(.609,foot+.95,.085,.026,.026,.021,brass)
}

// Front-to-back section. Both moulded orders return onto the bearings.
// The spandrel is solid masonry above the pierced intrados. The boards
// stop against its inner face.
export function arcade(model,bay,landing){
  const {plane,width}=bay.facets[1],pitch=width/3
  const g=model.elevation('arcade',plane,{width,base:landing,top:5.24})
  const posts=sides.map(k=>({x:k*pitch/2,z:-.19}))
  repeatRelief(g,posts,shaft)
  for(const k of sides)respond(g,k,k*width/2)
  const spring=4.14,rise=.78,span=pitch-.35
  for(const [i,x] of [-pitch,0,pitch].entries()){
    const f=face(g,x,0)
    g.part('arch-'+i,{kind:'arch',x,y:spring+rise/2,width:span,height:rise,spring,rise,depth:.38})
    const cut=d=>archPath(0,spring,span/2+d,rise+d,true,24)
    wallOpening(f,{width:pitch,top:5.24,base:spring,depth:.38,front:freestone,back:shadow,
      endCaps:false,lining:freestone,layers:[[0,.049],[.024,.035],[.058,.035],
        [.064,.028],[.08,.022],[.086,.012],[.091,.004],[.097,0],[.301,0],
        [.336,.03],[.36,.03],[.38,.047]].map(([depth,d])=>({depth,cut:cut(d)}))})
    const arch=cut(0),draw=mouldings(f,640)
    archivolt(f,arch,.048,.124)
    // A rebate meeting the stone at the head of each glazed light.
    section(arch,[[-.013,-.379],[-.021,-.39],[-.021,-.427],[-.016,-.438],
      [-.004,-.439],[.002,-.442],[.025,-.442],[.025,-.38]],
      (...p)=>draw(oak,...p))
    clearPane(face(f,0,-.298),0,spring+rise/2,span+.05,rise+.018)
  }
  screen(g,landing,spring)
}

export function vestibule(f,bay,landing,projection){
  f.door({id:'porch-door',sill:landing,width:1.46,height:2.55,paired:true,
    kind:'glazed',trim:'#75543c',paint:'#503521',fanlight:'plain',fanHeight:.428})
  for(const k of sides){
    f.opening({id:'side-'+k,x:k*1.6,y:3.18,width:.88,height:2.58,kind:'sash',lights:1,rows:4,trim:paint})
  }
  course(f,freestone,[[-.84,landing,0],[.84,landing,0]],
    [[-.08,-.054],[.236,-.054],[.236,-.018],[.228,-.01],[.082,.017],[-.08,.017]])
  // Fitted joints in the landing slabs. The paving falls towards the
  // steps. Scribe the outside edges to the cheek walls.
  const span=z=>2.5-.4*z/projection
  const bed=(x,z)=>[x,landing-.014*z/projection,z]
  for(let i=0;i<4;i++){
    const a=i*projection/4,b=a+projection/4-.005
    const draw=mouldings(f,640)
    for(let j=-3;j<3;j++){
      const l=j/3,r=(j+1)/3
      draw(i%2?freestone:pale,bed(l*span(a),a),bed(r*span(a)-.004,a),
        bed(r*span(b)-.004,b),bed(l*span(b),b))
    }
  }
  const depth=projection-.38
  bay.deck(5.24,shadow,true)
  for(let j=0;j<16;j++){
    const a=j*depth/16,b=(j+1)*depth/16
    loft(f,reliefColour(oak),[5.203,5.24].map(y=>[[-span(a),y,a],[span(a),y,a],
      [span(b),y,b-.004],[-span(b),y,b-.004]]),{caps:true,smooth:false})
  }
  for(const k of sides){
    const x=k*1.3
    course(f,reliefColour(oak),[[x,5.204,0],[x,5.204,depth]],
      [[-.071,0],[-.071,-.121],[-.06,-.132],[.06,-.132],[.071,-.121],[.071,0]])
  }
}
