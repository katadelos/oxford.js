import {Color} from 'three'
import {costs} from '../../core/inspection.js'
import {building} from '../../architecture/building.js'
import {placed} from '../../core/placement.js'
import {cap,samples} from '../../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {carving,flower,blade} from '../../architecture/ornament/relief.js'
import {armorialShield} from '../../architecture/ornament/heraldry.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {martyrFigure} from './martyrsFigures.js'

// St Giles, 1908. POX0104924 (NE), Taunt POX0104990 and WHC POX0064454
// put the iron fence outside the steps. The inscription and Cranmer face
// up St Giles. Latimer faces down Magdalen Street, Ridley towards Balliol.
// Oxford Illustrated p.48 gives 72 ft overall, including the steps.
const {PI,sin,cos,tan}=Math,turn=PI/3,half=turn/2,side=tan(half)
const stone='#c6b597',pale='#d7c7aa',bed='#ad9d84',recess='#938470'
const hands=[-1,1],iron='#333735',edge='#52544a'
const angles=Array.from({length:6},(_,i)=>i*turn)
const radius=4.33
const facet=(f,yaw,r=0,y=0)=>placed(f,r*sin(yaw),r*cos(yaw),yaw,y)
const circuit=(r,y=0)=>angles.map(yaw=>({x:r*sin(yaw),y,z:r*cos(yaw),yaw}))

// Set out every course by the perpendicular distance to its finished
// face. The cornices mitre at the same angles as the steps below.
function ring(y,r,n=6,x=0,z=0){
  const R=r/cos(PI/n)
  return samples(n,t=>[x+R*sin(2*PI*t-PI/n),y,z+R*cos(2*PI*t-PI/n)],true)
}
function course(f,colour,profile,n=6,x=0,z=0){
  const draw=mouldings(f,1300),c=new Color(colour)
  const rows=profile.map(([y,r])=>ring(y,r,n,x,z))
  costs?.joints.bed(f,rows)
  cap(draw,c,rows[0].slice().reverse())
  for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
    const k=(j+1)%n,a=rows[i-1],b=rows[i]
    draw(c,a[j],a[k],b[k],b[j])
  }
  cap(draw,c,rows.at(-1))
}

// Eight courses, each corner stone cut back to the bisector. The risers
// and tread joints remain visible through the standards in POX0104990.
function steps(f){
  const draw=mouldings(f,640),joint=new Color('#928775')
  const colours=['#b5a995','#b9ad98','#c0b29a'].map(c=>new Color(c))
  for(let j=0;j<8;j++){
    const r=4.08-.3048*j,back=r-(j===7?.49:.3048),n=j<3?4:3
    const y=.098+j*.1875,top=y+.1875
    const point=(i,r,y)=>[(i*2/n-1)*r*side,y,r]
    for(let i=0;i<n;i++){
      const c=colours[(i+j)%3]
      const a=point(i,r,y),b=point(i+1,r,y)
      const u=point(i,r,top-.01),v=point(i+1,r,top-.01)
      const p=point(i,r-.01,top),q=point(i+1,r-.01,top)
      const s=point(i,back,top),t=point(i+1,back,top)
      draw(c,a,b,v,u)
      draw(c,u,v,q,p)
      draw(c,p,q,t,s)
      if(i){
        draw(joint,[a[0]-.003,y,r+.001],[a[0]+.003,y,r+.001],
          [u[0]+.003,u[1],r+.001],[u[0]-.003,u[1],r+.001])
        draw(joint,[p[0]-.003,top+.001,p[2]],[p[0]+.003,top+.001,p[2]],
          [s[0]+.003,top+.001,back],[s[0]-.003,top+.001,back])
      }
    }
  }
}

// Taunt (1895) and Minn (1910, POX0144741): light paired rails and
// alternating taller points. Section and the little shoulders inferred.
function railings(f){
  const w=radius*side*2,g=carving(f,{colour:iron,range:380})
  for(const y of [.233,1.165,1.265])g.block(0,y,-.023,w,.028,.046)
  for(let i=0;i<32;i++){
    const x=(i/32-.5)*w,post=i%8===0
    const r=post?.033:.013,top=post?1.432:i%2?1.285:1.32
    g.block(x,(top+.093)/2,-r,r*2,top-.093,r*2)
    if(post)for(const y of [.137,.235,1.165,1.265]){
      g.tint(edge).block(x,y,-.0465,.093,.048,.093)
      g.block(x,y+.026,-.0385,.077,.026,.077)
    }
    const d=post?.063:.032
    course(f,iron,[[top-.01,r],[top+d*.23,d],[top+d*.57,d],[top+d*.91,d*.64],
      [top+d*1.34,d],[top+d*3.15,.003]],4,x)
  }
}

function foundation(f){
  course(f,bed,[[-.45,radius+.12],[.064,radius+.12],[.098,radius+.086]])
  repeatRelief(f,circuit(0),steps)
  repeatRelief(f,circuit(radius),railings)
  course(f,stone,[[1.598,1.791],[1.81,1.791],[1.866,1.759],[2.005,1.759],
    [2.026,1.794],[2.058,1.794],[2.157,1.729],[2.201,1.729],[2.238,1.749],
    [2.277,1.749],[2.309,1.675]])
}

function bead(f,path,z,w,d,colour=pale){
  const draw=mouldings(f,590),c=new Color(colour)
  section(path,[[-w/2,z],[-w/2,z+d*.53],[-w*.22,z+d],[w*.27,z+d],[w/2,z+d*.61],[w/2,z]],
    (...pts)=>draw(c,...pts))
}

// The little blind trefoils take their weight on a transom which dips
// in the centre of each lobe. A second, inverted pair hang the shields.
function trefoil(f,x,y,w,h,z){
  const r=w/2
  const path=[...cuspedHead(x,y,r,h),[x+r*.69,y-.026],[x+r*.31,y-.021],[x,y],
    [x-r*.32,y-.021],[x-r*.69,y-.026],[x-r,y]]
  bead(f,path,z,.039,.067)
}

function bud(g){
  for(const a of [0,.85,-.85,1.73,-1.73]){
    const b=g.child(0,0,0,.69,a)
    b.skin([[[0,0,0],[.02,0,.11],[.04,0,0]],
      [[-.234,.42,.14],[0,.52,.43],[.208,.42,.14]],
      [[-.143,.81,.31],[0,.67,.59],[.16,.81,.31]],
      [[-.08,.9,.71],[0,.74,.76],[.069,.93,.71]]])
  }
  g.oval(0,.075,.19,.24,.18,.19,6)
}

function gablet(f,x,y,halfWidth,rise,z,n){
  const ridge=[[x-halfWidth,y],[x,y+rise],[x+halfWidth,y]]
  bead(f,ridge,z,.061,.085)
  const size=Math.min(.146,rise*.117)
  const g=carving(f,{colour:stone,range:390})
  for(const k of hands)for(let j=0;j<n;j++){
    const t=(j+.32)/n
    bud(g.child(x+k*halfWidth*(1-t),y+t*rise,z+.026,size,-.718*k))
  }
  bud(g.child(x,y+rise,z+.037,size*1.13))
}

function pinnacle(f,x,z,y,r,h){
  course(f,stone,[[y,r],[y+.076*h,1.16*r],[y+.124*h,.87*r],[y+.812*h,.19*r],
    [y+.84*h,.37*r],[y+.881*h,.37*r],[y+.9*h,.25*r],[y+.962*h,.25*r],[y+h,.003]],8,x,z)
  const g=carving(f,{colour:bed,range:550})
  for(const k of hands)for(let j=0;j<5;j++){
    const t=(j+1)/7
    bud(g.child(x+k*r*(1-t),y+t*h,z,r*(1.05-t*.52),-.7*k))
  }
}

// Stone diaper. Four swept leaves in each square, sunk at the corners.
// Keep it out of the gable tympanum and the adjacent little pinnacles.
function diaper(f){
  const g=carving(f,{colour:bed,range:260})
  g.block(0,0,0,.131,.131,.021,.006)
  const leaves=g.tint('#d3c2a6')
  for(let j=0;j<4;j++){
    const p=leaves.child(0,0,.018,.061,j*PI/2)
    p.skin([[[-.07,.07,.01],[0,.15,.31],[.07,.07,.01]],
      [[-.58,.49,.19],[0,.35,.061],[.58,.49,.19]],
      [[-.375,.827,.22],[0,.618,.098],[.375,.827,.22]],
      [[-.177,.924,.153],[0,.951,.319],[.177,.924,.153]]])
  }
  g.tint(pale).oval(0,0,.034,.017,.017,.013,6)
}

function lowerArch(f){
  const g=carving(f,{colour:pale,range:590})
  g.block(0,2.359,-.017,1.526,.162,.191,.016)
  g.block(0,2.467,-.034,1.431,.077,.122,.023)
  g.block(0,2.526,-.023,1.36,.066,.097,.009)
  // Outer order, two clustered columns to each spring. The soffit
  // sweeps back all the way into the blind arcade.
  const draw=mouldings(f,800),dressed=new Color(stone)
  section(archPath(0,5.014,.514,1.172,true,19),
    [[0,-.021],[0,.104],[.029,.154],[.046,.152],[.058,.119],
      [.074,.119],[.112,.187],[.126,.23],[.16,.23],[.195,.203],[.21,-.015]],
    (...pts)=>draw(dressed,...pts))
  for(const k of hands){
    for(const [r,x,z] of [[.048,.497,.066],[.054,.582,.165],[.046,.665,.102]]){
      course(f,pale,[[2.31,r*1.35],[2.51,r*1.35],[2.545,r*1.52],[2.578,r*1.52],
        [2.592,r],[4.84,r],[4.853,r*1.16],[4.89,r*1.16],[4.947,r*1.49],
        [4.975,r*1.49],[4.99,r*1.67],[5.02,r*1.67]],10,x*k,z)
      bud(g.child(x*k,4.891,z+r,.113))
    }
    const x=.246*k
    bead(f,cuspedHead(x,4.608,.246,.437),.002,.033,.061)
    trefoil(f,x,5.046,.434,.497,0)
    bead(f,archPath(x,5.014,.246,.57,true),.024,.054,.086)
  }
  trefoil(f,0,5.585,.488,.541,0)
  bead(f,archPath(0,5.014,.482,1.133,true),.003,.042,.082)
  gablet(f,0,5.633,.673,1.597,.184,7)
  g.tint(bed).slab([[-.529,5.997],[0,7.207],[.529,5.997],[0,6.331]],-.004,.2,.006)
  for(const s of hands){
    blade(g.child(-s*.02,6.529,.204,.256,s*.968),{curl:.3,lobes:3})
    for(let i=0;i<3;i++)blade(g.child(s*.022,6.5+i*.088,.217,.169,s*(.583+i*.073)),
      {width:.7,curl:.43,lobes:3})
    bud(g.child(s*.593,5.553,.19,.184))
  }
  flower(g.child(0,6.602,.218,.178),5)
}

function anglePier(f){
  const g=carving(f,{colour:stone,range:800})
  // The projecting foot eases back twice. A hooded shaft occupies the
  // ledge on the diagonal, below the taller finial of the outer order.
  g.block(0,3.136,-.163,.302,1.666,.432,.012)
  g.block(0,4.756,-.127,.278,1.736,.327,.014)
  for(let j=0;j<3;j++)g.block(0,3.984+j*.064,.177,.31,.077,.098-j*.023,.01)
  g.block(0,5.671,-.157,.334,.129,.407,.018)
  for(const k of hands){
    g.block(k*.091,4.691,.186,.039,1.163,.068,.007)
    bud(g.child(k*.108,5.546,.212,.166))
  }
  bead(f,cuspedHead(0,5.196,.082,.156),.179,.032,.047)
  gablet(f,0,5.191,.122,.308,.212,3)
  for(const x of [-.081,0,.081])course(f,pale,[[5.735,.054],[5.8,.045],[6.446,.045],
    [6.505,.06],[6.54,.045]],8,x,.087)
  gablet(f,0,6.45,.124,.304,.098,3)
  pinnacle(f,0,.057,6.532,.088,.854)
}

function armature(f){
  const a=1.402,panels=[]
  for(const yaw of angles)for(let j=0;j<12;j++)for(let i=-5;i<=5;i++){
    const y=7.167-.134*j,x=i*.134
    if(Math.abs(x)<(7.287-y)*.425+.054)continue
    panels.push({x:a*sin(yaw)+x*cos(yaw),y,z:a*cos(yaw)-x*sin(yaw),yaw})
  }
  repeatRelief(f,panels,diaper)
  repeatRelief(f,circuit(a),lowerArch)
  repeatRelief(facet(f,half),circuit(a/cos(half)),anglePier)
}

// The original bronze dedication breaks the central mullion. Twenty-five
// lines incl. the three names and date, from the surviving north tablet
// (Oxford History, Oxford Inscriptions, The Protestant Martyrs' Memorial).
const dedication=[
  'TO.THE.GLORY.OF.GOD','AND.IN.GRATEFUL.COMMEMORATION','OF.HIS.SERVANTS',
  'THOMAS.CRANMER','NICHOLAS.RIDLEY','HUGH.LATIMER','PRELATES.OF.THE.CHURCH',
  'OF.ENGLAND','WHO.NEAR.THIS.SPOT','YIELDED.THEIR.BODIES','TO.BE.BURNED',
  'BEARING.WITNESS','TO.THE.SACRED.TRUTHS','WHICH.THEY.HAD','AFFIRMED.AND.MAINTAINED',
  'AGAINST.THE.ERRORS','OF.THE.CHURCH.OF.ROME','AND.REJOICING.THAT','TO.THEM.IT.WAS.GIVEN',
  'NOT.ONLY.TO.BELIEVE.IN.CHRIST','BUT.ALSO.TO.SUFFER.FOR.HIS.SAKE',
  'THIS.MONUMENT.WAS.ERECTED','BY.PUBLIC.SUBSCRIPTION','IN.THE.YEAR.OF.OUR.LORD.GOD','M.DCCCXLI'
]
const stops={'.':[[[3,1],[3,1.94]]]}
function tablet(f){
  f.part('dedication',{kind:'inscription',x:0,y:3.475,width:.932,height:1.395})
  for(const [i,text] of dedication.entries()){
    const height=i>=3&&i<=5?.036:.0318
    inscription(f,{text,height,y:4.129-i*.0553,advance:.929,colour:'#403328',glyphs:stops,
      transform:([u,v,z])=>[u,v,.002+z*3],scale:1.73,range:90})
  }
  course(f,pale,[[4.481,.039],[4.52,.074],[4.59,.082],[4.609,.097],
    [4.641,.097],[4.656,.048],[4.97,.048],[5.04,.043]],10,0,.052)
  bud(carving(f,{y:4.505,z:.104,size:.103}))
}

// Van der Krogt, gbse131, six pairs photographed 18 October 2015.
// Order checked against the shields in Street View. Colour, particularly
// the gilding surviving in 1908, is uncertain. The relief is modelled
// from the charges visible on the restored shields.
const gold='#c19b54',blue='#437298',red='#964b43',white='#e3dfce',black='#423c36'
function bird(g){
  g.slab([[-.43,.15],[-.26,.29],[-.087,.081],[.294,.415],[.19,.056],[.052,-.107],
    [.381,-.276],[.324,-.339],[.023,-.287],[-.241,-.14],[-.274,.091]],0,.068)
}
function sword(g){
  g.tint(white).slab([[-.047,-.194],[-.037,.406],[0,.512],[.037,.406],[.047,-.194]],0,.04)
  g.block(0,-.201,.012,.362,.055,.044)
  g.block(0,-.33,.012,.042,.245,.04)
  g.oval(0,-.443,.033,.05,.05,.04)
}
function ox(g){
  g.slab([[-.428,.21],[-.311,.215],[-.257,.156],[.215,.161],[.324,.095],
    [.264,-.109],[.353,-.232],[.253,-.215],[.146,-.105],[-.123,-.104],
    [-.242,-.23],[-.23,-.093],[-.307,.003],[-.395,-.043]],0,.061)
  g.tube([[.277,.122,.019],[.369,.029,.024],[.399,-.122,.024]],.015)
  g.tint(white).tube([[-.338,.193,.022],[-.42,.25,.023],[-.443,.326,.025]],.019)
  g.tint('#465d45').block(0,-.27,0,.621,.076,.049)
}
function palm(g){
  g.block(0,0,0,.029,.957,.027)
  for(const k of hands)for(let j=0;j<5;j++){
    const y=-.25+j*.114
    g.slab([[0,y],[k*.123,y+.191],[k*.049,y+.165],[0,y+.061]],0,.043)
  }
}
function torch(g){
  g.slab([[-.034,-.48],[-.065,.108],[.065,.108],[.034,-.48]],0,.044)
  g.block(0,.117,0,.214,.052,.058)
  g.slab([[-.078,.138],[-.125,.252],[-.057,.205],[-.092,.36],[.006,.496],
    [.063,.221],[.099,.289],[.086,.148]],0,.058)
}
function bible(g){
  for(const k of hands)g.block(k*.186,0,0,.361,.49,.062,.023)
}
function chalice(g){
  g.slab([[-.272,.342],[.272,.342],[.214,.143],[.046,.049],[.039,-.167],
    [.221,-.249],[.221,-.284],[-.221,-.284],[-.221,-.249],[-.039,-.167],
    [-.046,.049],[-.214,.143]],0,.096,.015)
  g.oval(0,-.074,.065,.097,.055,.059)
}
function crest(g){
  g.slab([[-.319,-.162],[-.411,.279],[-.178,.082],[0,.374],
    [.174,.082],[.406,.279],[.319,-.162]],0,.081)
  g.block(0,-.158,0,.679,.087,.119)
}
function wreath(g){
  g.tube(samples(18,t=>[.271*sin(t*PI*2),.271*cos(t*PI*2),.063],true),.064,{loop:true})
  for(let i=0;i<14;i++){
    const t=i*PI/7
    g.oval(.274*sin(t),.274*cos(t),.067,.077,.079,.08,5)
  }
}
function pall(g){
  for(const k of hands)g.tube([[0,.02,.044],[.37*k,.37,.044]],.079,{steps:5})
  g.block(0,-.18,.009,.154,.509,.097)
  for(const [x,y] of [[0,-.267],[0,-.018],[.214,.224],[-.214,.224]]){
    g.tint(black).block(x,y,.104,.032,.134,.021)
    g.tint(black).block(x,y,.104,.12,.033,.021)
  }
}
function chevron(g){
  for(const i of [-2,-1,0,1,2])g.child(i*.116,.109-Math.abs(i)*.116,0,1,PI/4)
    .block(0,0,0,.155,.155,.026,.006)
}
const charge=(kind,size=1,x=0,y=0,colour=gold,angle=0)=>({kind,size,x,y,colour,angle})
const crossed=kind=>hands.map(k=>charge(kind,.833,0,.073,gold,k*.735))
const shields=[
  [[blue,charge(pall)],[white,...[[-.272,.27],[.272,.27],[0,-.257]].map(([x,y])=>charge(bird,.384,x,y,black)),
    charge(chevron,1,0,0,blue)]],
  [[red,...crossed(torch)],[gold,...hands.map(k=>charge(palm,.84,0,.064,'#4d7258',k*.69))]],
  [[white,...[4,3,2,1].flatMap((n,i)=>Array.from({length:n},(_,j)=>
    charge('roundel',.124,(j-(n-1)/2)*.207,.357-i*.207,red)))],
  [red,{kind:'pale',colour:gold,width:.219},{kind:'fess',colour:gold,width:.219},
    {kind:'bend',colour:'#527787',width:.156},...[-1,0,1].map(i=>charge('rose',.11,i*.238,-i*.238))]],
  [[red,charge(bible,1,0,.061,white)],[red,charge(chalice)]],
  [[red,...crossed(sword)],[blue,charge(ox,1,0,.043,'#986542')]],
  [[red,charge(wreath)],[blue,charge(crest)]]
]
function heraldry(f,i){
  if(!i)tablet(f)
  else{
    // Six horizontal joints rise to the shields on the Magdalen Street
    // faces. The tablet interrupts that bond on the St Giles side.
    const draw=mouldings(f,185),c=new Color(recess)
    for(let j=1;j<=6;j++){
      const y=2.56+j*.282
      draw(c,[-.463,y,.001],[.463,y,.001],[.463,y+.005,.001],[-.463,y+.005,.001])
    }
    course(f,pale,[[2.54,.066],[2.622,.066],[2.65,.073],[2.681,.048],
      [4.953,.048],[5.005,.055],[5.04,.038]],10,0,.047)
  }
  for(const [j,[field,...charges]] of shields[i].entries()){
    const x=hands[j]*.256
    f.part('shield-'+j,{kind:'shield',x,y:4.46,width:.306,height:.354})
    armorialShield(f,{x,y:4.46,z:.014,colour:bed,size:.306,field,charges,range:300})
    const g=carving(f,{x,y:4.62,z:.027,colour:'#58725d',range:170})
    for(const k of [0,...hands])blade(g.child(0,0,0,k?.142:.192,k*.721),{veins:false})
    if(i===3&&j===0)for(const [k,lines] of [['THE','BYBLE','IN','ENGLYSH'],['AUTHO','RIZED','MAYE','MDXLI']].entries())
      for(const [m,text] of lines.entries())inscription(f,{x:x+hands[k]*.057,y:4.516-.029*m,z:.079,
        height:.014,text,colour:black,range:45})
  }
}

// Open trefoils in the gallery coping, seven complete lobes per side.
// Taper both end joints back to the radial plane, including the inner lip.
function gallery(f){
  const g=carving(f,{colour:pale,range:600}),trace=stoneTrace(mouldings(f,650))
  const w=1.576*side,colour=new Color(stone)
  const face=z=>[[-w-z*side,7.72],[w+z*side,7.72],[w+z*side,7.982],[-w-z*side,7.982]]
  const holes=Array.from({length:7},(_,i)=>roundel((i-3)*.226,7.856,.112,3))
  for(const z of [0,-.109])trace.plane(colour,z,face(z),holes)
  trace.bevel(colour,face(0),0,face(-.109),-.109)
  for(const hole of holes){
    const lip=insetContour(hole,.014)
    trace.bevel(colour,hole,0,lip,-.031)
    trace.bevel(colour,lip,-.031,lip,-.091)
    trace.bevel(colour,lip,-.091,hole,-.109)
  }
  for(let i=-4;i<4;i++)g.block((i+.5)*.22,8.086,-.102,.093,.089,.095,.01)
  // Broad corbels support the underside of the pierced parapet.
  for(let j=-2;j<2;j++){
    const x=(j+.5)*.425
    bud(g.child(x,7.398,-.035,.278))
    for(const k of hands)bud(g.child(x+k*.103,7.45,-.028,.158,-k*.681))
  }
}

export function martyrSeat(f,{name}){
  // The octagon broadens above the scroll into a bell of leaves. Keep
  // the fillet below Weekes's hem distinct from the band of ornament.
  course(f,stone,[[7.72,.269],[8.456,.269],[8.486,.291],[8.513,.291],[8.53,.266],
    [8.56,.266],[8.584,.284],[8.662,.284],[8.732,.33],[8.843,.334],
    [8.875,.339],[8.893,.327]],8)
  course(f,pale,[[8.893,.32],[8.96,.32]],8)
  const g=carving(f,{colour:recess,y:8.379,z:.266,range:280})
  const wave=x=>Math.sin(31*x)*.011
  const roll=x=>.03-.84*Math.max(0,Math.abs(x)-.095)
  const ribbon=samples(24,t=>{
    const x=(t-.5)*.376,d=roll(x)
    return [[x,wave(x)-.045,d-.034],[x,wave(x)+.045,d-.034],[x,wave(x)+.045,d],[x,wave(x)-.045,d]]
  })
  g.skin(ribbon,true,false,true)
  for(const k of hands){
    const tail=samples(14,t=>{
      const x=k*(.185+.043*sin(t*PI*.77)),y=.034-.107*t+.014*cos(t*PI)
      const z=roll(x)+.023*sin(PI*t)
      return [[x-.018,y,z-.022],[x+.018,y,z-.022],[x+.018,y,z],[x-.018,y,z]]
    })
    g.skin(tail,true,false,true)
  }
  const label={cranmer:'T.CRANMER.',ridley:'N.RIDLEY.',latimer:'H.LATIMER.'}[name]
  inscription(f,{text:label,height:.039,y:8.359,advance:.907,range:185,colour:'#e3d7bd',
    glyphs:stops,scale:1.49,transform:([x,y,z])=>[x,y+wave(x),.269+roll(x)+4*z]})
  for(let i=0;i<8;i++){
    const h=carving(facet(f,i*PI/4,.317,8.752),{colour:bed,range:260})
    flower(h.child(0,0,0,.212),6)
    for(const k of hands)blade(h.child(k*.062,-.089,.009,.168,k*-.44),{lobes:2,veins:false})
  }
  martyrFigure(placed(f,0,0,0,8.96),{name,height:7*.3048})
}

const galleryRadius=1.393,shaftX=.55
function standard(f){
  const g=carving(f,{colour:stone,range:700})
  course(f,stone,[[7.72,.161],[8.344,.161],[8.38,.172],[8.403,.172],
    [8.475,.121],[8.51,.128],[8.56,.128],[8.575,.113],[10.926,.113],
    [10.971,.144],[11.057,.144],[11.088,.168],[11.129,.168]],8)
  for(const k of hands)course(f,pale,[[8.45,.042],[8.517,.049],[8.59,.038],
    [10.917,.038],[10.949,.048],[10.984,.048],[11.034,.062],[11.078,.062]],10,k*.108,.047)
  g.block(0,9.75,.078,.135,2.43,.074,.009)
  g.block(0,9.597,.088,.169,.075,.103,.012)
  for(const k of hands){
    g.block(k*.054,10.11,.141,.021,.986,.036,.006)
    bud(g.child(k*.094,10.979,.094,.109))
  }
  bead(f,cuspedHead(0,10.57,.054,.13),.145,.017,.038)
  gablet(f,0,10.555,.083,.212,.168,3)
  g.block(0,11.446,-.067,.179,.687,.22,.016)
  gablet(f,0,11.596,.112,.221,.159,3)
  pinnacle(f,0,.059,11.78,.114,1.315)
}

// Twelve clustered uprights. The short arch across each corner closes
// the interval between adjacent canopies. There is sky through both
// flank arches, even when looking up from the nearest rail.
function hood(f,statue,corner=false){
  const centre=corner?(galleryRadius-2*shaftX*cos(half))*.5:shaftX
  const r=centre-(corner?.106:.137),rise=corner?.328:.663
  const spring=11.083,apex=spring+rise,outer=archPath(0,spring,r,rise,true)
  const inner=statue?cuspedHead(0,spring,r,rise):outer
  const tip=corner?11.775:statue?12.843:12.337
  const outline=[...inner,[centre,spring],[centre,11.278],[0,tip],[-centre,11.278],[-centre,spring]]
  const trace=stoneTrace(mouldings(f,1000)),c=new Color(stone)
  trace.plane(c,.037,outline)
  trace.bevel(c,outline,.037,outline,-.149)
  trace.plane(new Color(bed),-.149,outline)
  bead(f,inner,.031,.038,.054)
  bead(f,outer,.031,.057,.079)
  gablet(f,0,11.303,centre,tip-11.303,.033,corner?4:7)
  const g=carving(f,{colour:pale,range:380})
  if(statue){
    for(const k of hands){
      bud(g.child(k*.182,spring+.215,.059,.063))
      for(let j=0;j<3;j++)blade(g.child(k*.188*(1-j*.229),apex-.024+j*.163,.04,.209,k*.573),
        {lobes:2,veins:false})
    }
    flower(g.child(0,apex+.175,.047,.23),5)
    // A narrow climbing rib carries the apex up to the upper annulet.
    const back=carving(placed(f,0,0,PI/2,0),{colour:stone,range:850})
    back.slab([[0,tip-.42],[.54,13.504],[.65,13.938],[.51,13.92],[-.072,tip]],
      -.101,.202,.016)
    for(let i=0;i<5;i++)bud(g.child(0,tip+.216*i,.051-.111*i,.121))
    pinnacle(f,0,-.422,13.549,.118,1.051)
  }else if(!corner){
    bead(f,cuspedHead(0,spring,r-.019,rise-.034),-.008,.034,.052)
    flower(g.child(0,apex+.177,.041,.214),5)
  }
  if(corner)return
  // Behind the hanging cusps the two webs rise to meet the core. The
  // narrow rib thrown back from either shaft describes the underside.
  const back=new Color(bed),drawWeb=mouldings(f,800)
  const throat=([u,v])=>[u*.79,v+.172,-.68]
  for(let i=1;i<outer.length;i++){
    const p=outer[i-1],q=outer[i]
    drawWeb(back,[...p,-.145],[...q,-.145],throat(q),throat(p))
  }
  for(const k of hands)g.tube(samples(10,t=>[
    k*(r-.12*t),spring+.532*Math.sin(t*PI/2),-.123-.561*(1-cos(t*PI/2))]),.044,{steps:8})
}

function backing(f){
  for(const k of hands)for(const [x,z,r] of [[.302,.014,.039],[.346,.083,.042]]){
    course(f,stone,[[7.72,r+.027],[8.041,r+.027],[8.126,r],[10.864,r],
      [10.926,r+.018],[10.98,r+.031],[11.046,r+.026]],8,x*k,z)
  }
  bead(f,archPath(0,11.009,.342,.59,true),.017,.078,.09)
  const g=carving(f,{colour:bed,range:400})
  for(const x of [-.293,0,.293])for(let i=0;i<4;i++)bud(g.child(x,12.033+i*.328,.218,.16))
}

function niches(f){
  repeatRelief(f,circuit(1.576),gallery)
  course(f,pale,[[7.979,1.581],[7.997,1.602],[8.022,1.602],[8.048,1.563]])
  course(f,bed,[[7.72,.646],[11.133,.646],[11.428,.693],[11.905,.864],[13.456,.864]])
  repeatRelief(f,circuit(.646),backing)
  const squares=angles.flatMap(yaw=>Array.from({length:7*11},(_,i)=>{
    const x=((i%7)-3)*.134,r=.864
    return {x:r*sin(yaw)+x*cos(yaw),y:11.997+Math.floor(i/7)*.134,z:r*cos(yaw)-x*sin(yaw),yaw}
  }))
  repeatRelief(f,squares,diaper)
  const columns=angles.flatMap(yaw=>hands.map(k=>({
    x:galleryRadius*sin(yaw)+k*shaftX*cos(yaw),z:galleryRadius*cos(yaw)-k*shaftX*sin(yaw),yaw
  })))
  repeatRelief(f,columns,standard)
  const spans=circuit(galleryRadius)
  for(const parity of [0,1])repeatRelief(f,spans.filter((_,i)=>i%2===parity),g=>hood(g,!parity))
  repeatRelief(facet(f,half),circuit(cos(half)*galleryRadius+shaftX*.5),g=>hood(g,false,true))
}

// Measure the three receding storeys and cross on the St Giles panorama
// mRtca1OtKPs-ojZnuugeRA (Aug 2024), against the height of the statues.
// The projection of the last little flying arches is inferred from the
// west, zaXTpG26k9R9Jsh3nJj5LA (June 2022).
function upperPanel(f){
  const g=carving(f,{colour:stone,range:700})
  const spring=15.748,r=.317
  const head=archPath(0,spring,r,.639,true)
  const field=[[-r,14.176],...head,[r,14.176]]
  g.tint(bed).slab(field,0,.027)
  bead(f,field,.014,.062,.069)
  for(const k of hands){
    const x=k*.149
    const light=[[-.121,14.176],...cuspedHead(0,spring,.121,.201),[.121,14.176]]
    bead(f,light.map(([u,v])=>[x+u,v]),.023,.035,.047)
    g.block(k*.322,14.261,.013,.099,.247,.141,.011)
    bud(g.child(k*.219,13.594,.296,.169))
  }
  const eye=roundel(0,16.101,.144,3)
  bead(f,[...eye,eye[0]],.025,.044,.056)
  gablet(f,0,15.696,.379,1.216,.079,6)
  const panel=[[-.373,15.704],[0,16.921],[.373,15.704],...head.slice().reverse()]
  g.slab(panel,-.007,.096)
  for(let i=-1;i<=1;i++){
    const x=i*.205,border=cuspedHead(x,17.054,.085,.186)
    bead(f,[[x-.085,16.717],...border,[x+.085,16.717]],0,.033,.066)
    const high=roundel(x,17.274,.074,3)
    bead(f,[...high,high[0]],0,.024,.05)
    const p=roundel(i*.205,13.906,.087,3)
    bead(f,[...p,p[0]],.281,.032,.056)
  }
  flower(g.child(0,16.562,.089,.147),5)
}

function upperPier(f){
  course(f,pale,[[14.042,.108],[14.245,.108],[14.303,.091],[15.397,.091],
    [15.427,.119],[15.474,.119],[15.501,.081],[16.037,.081],[16.099,.102]],8)
  const g=carving(f,{colour:stone,range:560})
  for(const k of hands)g.block(k*.053,15.041,.072,.021,1.315,.044,.004)
  gablet(f,0,15.637,.089,.323,.071,3)
  pinnacle(f,0,.023,16.087,.091,.863)
}

function lantern(f){
  const g=carving(f,{colour:stone,range:870})
  // A second much smaller arcade. Leave daylight between the flyer and
  // its detached upright, then return the little gable onto the stem.
  course(f,stone,[[17.786,.058],[17.929,.064],[18.002,.047],[18.484,.047],
    [18.543,.066],[18.594,.056]],8,0,.271)
  pinnacle(f,0,.271,18.579,.057,.426)
  const flyer=carving(placed(f,0,0,PI/2,0),{colour:pale,range:940})
  const soffit=samples(10,t=>[-.24*cos(PI*t/2),18.459+.283*sin(t*PI/2)])
  flyer.slab([...soffit,[.025,18.927],[-.24,18.65]],-.046,.092)
  bead(placed(f,0,0,PI/2,0),[[-.24,18.65],[.012,18.914]],-.048,.028,.096)
  gablet(f,0,19.396,.151,.581,.023,4)
  bead(f,[[-.099,17.887],...cuspedHead(0,19.307,.099,.236),[.099,17.887]],0,.029,.047)
  for(const k of hands)g.block(k*.141,18.715,-.028,.039,1.57,.088,.007)
  const tri=[[-.143,19.414],...archPath(0,19.307,.097,.231,true),[.143,19.414],[0,19.978]]
  g.slab(tri,-.106,.135)
}

function crown(f){
  course(f,stone,[[13.456,.868],[13.525,.923],[13.68,.943],[13.736,.976],
    [13.814,.976],[13.837,.921],[13.982,.921],[14.007,.944],[14.064,.944],
    [14.121,.821],[14.154,.641],[17.315,.641],[17.363,.682],[17.402,.711],
    [17.488,.711],[17.553,.734],[17.67,.734],[17.71,.762],[17.749,.762],[17.811,.709]])
  repeatRelief(f,circuit(.641),upperPanel)
  repeatRelief(facet(f,half),circuit(.764),upperPier)
  const height=72*.3048,centre=height-.394
  course(f,pale,[[17.811,.434],[17.883,.353],[17.957,.278],[19.477,.278],
    [19.537,.302],[19.577,.302],[19.612,.269],[19.989,.151],[20.204,.131],
    [20.268,.144],[20.311,.111],[20.914,.061],[centre-.438,.064],
    [centre-.42,.087],[centre-.395,.087],[centre-.371,.076],[centre-.255,.069]])
  repeatRelief(f,circuit(.278),lantern)
  for(const yaw of angles){
    const g=facet(f,yaw,.717)
    for(const x of [-.261,0,.261])pinnacle(g,x,-.056,17.712,.044,.243)
    for(const x of [-.296,-.098,.098,.296])bud(carving(g,{x,y:17.538,z:.012,size:.143,range:650}))
    pinnacle(g,.147,-.457,19.561,.062,.647)
  }
  // Small trefoils on the four terminals. The cross is edge-on in the
  // view along Magdalen Street.
  const g=carving(f,{y:centre,colour:pale,range:1500})
  for(let i=0;i<4;i++){
    const a=g.child(0,0,0,1,i*PI/2),length=i%2?.514:.394
    const left=[[-.067,0],[-.059,length-.226],[-.117,length-.214],[-.151,length-.175],
      [-.149,length-.125],[-.115,length-.09],[-.077,length-.084],[-.067,length-.093],
      [-.071,length-.048],[-.047,length-.012],[0,length]]
    a.slab([...left,...left.slice(0,-1).reverse().map(([x,y])=>[-x,y])],-.081,.162,.014)
    flower(a.child(0,length-.136,.081,.139),5)
  }
  g.oval(0,0,0,.107,.107,.095)
}

export function martyrsMemorial(s){
  const a=243.62,b=-23.45,f=placed(s.level(a,b),a,b,PI+.17,0)
  const plan=ring(0,radius+.12).map(([x,,z])=>[x,z])
  const model=building(f,{id:'north/martyrs-memorial',period:1908,
    source:'POX0104924, POX0104990, POX0064454. Oxford Illustrated p.48. Street View 2022 and 2024.',
    inferred:'Moulding sections and fence details. Shield colours from restored work.',
    outline:plan.map(p=>f.survey(...p)),width:2*(radius+.12)/cos(half),depth:2*(radius+.12),
    eaves:72*.3048,wall:stone})
  f.footprintPolygon(plan)
  // Three inscribed rectangles cover the hexagon right out to its corners.
  for(let i=0;i<3;i++)f.obstacle(0,0,2*radius*side,2*radius,i*turn)
  foundation(f)
  course(f,stone,[[2.309,1.402],[7.247,1.402],[7.28,1.464],[7.36,1.464],
    [7.592,1.58],[7.627,1.633],[7.686,1.633],[7.72,1.582]])
  armature(f)
  niches(f)
  crown(f)
  for(const [i,yaw] of angles.entries()){
    const g=model.elevation(['front','beaumont','magdalen','church','balliol','north-east'][i],
      facet(f,yaw,1.402),{width:2*side*1.402,base:2.309})
    g.part('arcade',{kind:'tracery',x:0,y:4.81,width:1.51,height:4.94})
    heraldry(g,i)
    if(i%2===0){
      const name=['cranmer','latimer','ridley'][i/2]
      g.part(name,{kind:'statue',x:0,y:8.96+3.5*.3048,width:.846,height:7*.3048})
      martyrSeat(facet(f,yaw,1.19),{name})
    }
  }
}
