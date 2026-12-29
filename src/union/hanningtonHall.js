import {placed,retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {face,pi,sides,gradedSill,groundLevel} from '../architecture/range.js'
import {course,profile} from '../architecture/geometry/moulding.js'
import {loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {entablature,sill} from '../architecture/classical/portico.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {mouldings} from '../architecture/nearby.js'
import {clearPane} from '../architecture/plateGlass.js'
import {panel} from '../architecture/craft/oak.js'
import {gutter,downpipe,flashing} from '../architecture/roofs/rainwater.js'
import {gasPendant} from '../architecture/sittingRoom.js'

// Thomas Greenshields, Cramer's Building. HE 1369710 gives four strips,
// two stages of Bath stone and a dentil cornice. Alden's Oxford Guide,
// New Inn Hall Street, describes the hall, gallery and missionary library
// opened in January 1897. No St Peter's dining-room extension in 1909.
//
// June 2022 obliques at 163.49 276.58 and 159.96 266.99 show the two
// end bays framed separately and the door in the SOUTH one. The short
// light in the third central bay sits on a blocked doorway. Read it as
// still openable. Stock, ironwork, western lights and room layout inferred.
const depth=11.44,eaves=10.96,rise=3.21
const buff='#d2bb94',cream='#e2d0ab'
const stone=material('ashlar',buff),light=material('ashlar',cream)
const weather=material('ashlar','#b69f7d'),chalk=material('render','#d8c7a5')
const paint=material('paint','#e4dfc7'),bronze=material('brass','#956538')
const slate=material('slate','#50535a'),lead=material('lead','#66676b')
const dark=material('wood','#34251f'),oak=material('wood','#67432d'),iron=material('iron','#323436')
const bar=[[-.014,-.026],[-.014,.004],[-.009,.011],[-.006,.023],[.006,.023],
  [.009,.011],[.014,.004],[.014,-.026]]
const roll=[[-.025,-.065],[-.013,.026],[.009,.046],[.027,.047],[.056,.031],
  [.072,.048],[.082,.072],[.133,.073],[.138,-.028]]
const string=profile(-.037).projection(.108).fillet(.061).ovolo(.054,.039)
  .fillet(.071).weather(.124,.038).points
const head=profile(-.034).projection(.132).fillet(.059).astragal(.022)
  .cymaRecta(.109,.067).fillet(.086).points
const base=profile(-.036).projection(.187).fillet(.106).weather(.084,.121)
  .fillet(.057).ovolo(.076,.073).fillet(.032).weather(.139,.107).points

function line(f,y,a,b,section=string,colour=stone){
  course(f,colour,[[a,y,0],[b,y,0]],section)
}

function reed(f,mat,path,section=roll,loop=false){
  sweep(f,mat,path.map(([x,y,z=0])=>[x,y,z]),section,
    {up:[0,0,1],loop,closed:true,caps:!loop,range:640})
}

function slab(f,mat,points,out,d){
  const trace=stoneTrace(mouldings(f,640))
  trace.plane(mat,out,points)
  trace.bevel(mat,points,out,points,d)
  trace.plane(mat,d,points)
}

// The cross is fixed to the case. Each quarter opens on its own
// hinges. Two panes across every leaf, three over five on the main
// lights. The little iron catch on the stile moves with the casement.
function casement(f,b,t,w,n,hinge,open=0){
  const p=retain(placed(f,w*hinge/2,-.167,hinge*open,0,w*hinge/2,0),'hinged-light')
  const r=w/2-.042,h=t-b
  clearPane(face(p,0,.13),0,(b+t)/2,r*2,h-.093)
  reed(p,paint,[[-r-.019,b+.022],[-r-.019,t-.022],[r+.019,t-.022],[r+.019,b+.022]],
    [[-.026,-.032],[-.026,.022],[-.018,.032],[.017,.032],[.021,.022],[.021,-.032]],true)
  reed(p,paint,[[0,b+.037],[0,t-.037]],bar)
  for(let i=1;i<n;i++){
    const y=b+.046+(h-.092)*i/n
    for(const k of sides)reed(p,paint,[[k*.008,y],[k*r,y]],bar)
  }
  for(const y of [b+.127,t-.127]){
    p.cyl(hinge*(r+.041),y,.041,.009,.009,.123,iron,8)
    p.box(hinge*(r+.017),y,.037,.048,.052,.011,bronze)
  }
  p.box(-hinge*(r+.021),b+h*.39,-.037,.033,.084,.021,bronze)
  p.beam(-hinge*(r+.021),b+h*.39,-.056,-hinge*(r+.08),b+h*.366,-.076,.015,bronze)
}

function windowCase(f,x,b,t,id,{w=1.376,n=5,m=3,short=false,open=false}={}){
  const height=t-b,r=w/2,y=b+height*(n+.33)/(n+m+.63)
  f.opening({id,x,y:(b+t)/2,width:w,height,kind:'casement',lights:2,rows:n+m},()=>{
    const g=face(f,x,0),p=retain(g,'cross-window')
    p.box(0,b-.041,-.21,w+.135,.082,.437,light)
    for(const k of sides){
      p.box(k*(r-.036),b+height/2,-.233,.078,height,.181,paint)
      p.box(0,k===1?t-.036:b+.036,-.233,w,.072,.177,paint)
      const leaf=face(g,k*(r-.009)/2,0)
      casement(leaf,b+.067,y-.047,r-.125,n,k,open&&k===1?.632:0)
      casement(leaf,y+.047,t-.068,r-.125,m,k)
    }
    // The outer fillets run past the return at each top corner.
    p.box(0,b+height/2,-.217,.129,height-.091,.152,paint)
    p.box(0,y,-.213,w-.074,.106,.163,paint)
    for(const k of sides)reed(g,paint,[[k*.059,b+.062,-.129],[k*.059,t-.063,-.129]],bar)
    reed(g,paint,[[-r+.048,y-.041,-.122],[r-.048,y-.041,-.122]],bar)
    const leg=k=>short?[[k*(r+.124),b],[k*(r+.124),b+.286],
      ...samples(9,v=>[k*(r+.124*(1-Math.sin(v*pi/2))),b+.302+.239*(1-Math.cos(v*pi/2))])]:
      [[k*r,b]]
    const jamb=k=>[...leg(k),[k*r,t-.221],[k*(r+.064),t-.221],[k*(r+.064),t+.031]]
    reed(g,stone,[...jamb(-1),...jamb(1).reverse()])
    sill(g,{y:b,width:w+(short?.582:.278),height:.118,projection:.097,colour:cream})
  })
}

function leaves(g,w,b,t,pair){
  const p=retain(g,'door-leaves'),n=pair?2:1,a=w/n
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*a
    p.box(x,(t+b)/2,-.17,a-.006,t-b,.12,dark)
    for(const [y,h] of [[b+.109,1.168],[b+1.369,t-b-1.471]]){
      const leaf=placed(g,x,-.109,0,y)
      panel(leaf,{width:a-.116,height:h,style:'raised',colour:oak})
      const c=retain(leaf,'boards')
      for(let j=-1;j<=1;j++)c.box(j*(a-.346)/4,h/2,.043,.009,h-.214,.012,dark)
    }
    for(const y of [b+.29,t-.244])p.cyl((i?1:-1)*(w/2-.037),y,-.097,.018,.018,.174,bronze,10)
  }
  const x=pair?-.083:w*.336
  p.box(x,b+1.108,-.091,.082,.34,.043,iron)
  p.cyl(x,b+1.17,-.052,.031,.028,.08,bronze,10,0,pi/2)
  p.beam(x,b+1.172,-.011,x-.148,b+1.152,-.013,.033,bronze)
  p.ball(x,b+1.02,-.064,.014,.027,.012,dark)
  if(pair){
    p.box(.387,b+1.187,-.069,.323,.103,.032,bronze)
    p.box(.387,b+1.198,-.043,.277,.044,.032,dark)
    p.box(.387,b+1.221,-.019,.293,.067,.019,bronze,0,0,-.25)
  }
}

function service(f,x){
  const w=1.161,b=gradedSill(f,x,w,.123),t=2.316
  f.aperture({x,width:w,base:b,top:t,part:'office'})
  f.part('office',{kind:'entrance',x,width:w,y:(b+t)/2,sill:b,height:t-b,leafHeight:t-b})
  const g=face(f,x,0)
  g.box(0,b-.156,.064,w+.451,.312,.746,weather)
  leaves(g,w,b,t,false)
  reed(g,stone,[[-.581,b],[-.581,t],[.581,t],[.581,b]],
    [[-.011,-.153],[-.011,.064],[.012,.118],[.235,.118],[.264,.063],[.264,-.022]])
  line(g,2.523,-.939,.939,head,light)
}

// The two curves of the porch do different jobs. The lower one fits
// the head of the glazed frame. The upper one throws water off the
// coping, with a short horizontal run on either side of its ogee.
function mainEntry(f,x){
  const b=gradedSill(f,x,1.88,.163),t=b+2.144,spring=t+.599,r=.791
  const arch=samples(32,u=>{
    const v=2*u-1
    return [r*v,spring+.356*(1-.53*v*v-.47*Math.abs(v))]
  })
  const g=face(f,x,.272),p=retain(g,'porch')
  const part='south-door'
  f.aperture({part,x,width:2*r,base:b,top:spring+.356})
  f.part(part,{kind:'entrance',x,y:(t+b)/2,sill:b,width:2*r,height:t-b,leafHeight:t-b,paired:true})
  p.box(0,b-.197,-.014,2.112,.394,1.093,weather)
  p.box(0,b-.061,.447,1.926,.117,.363,stone)
  const crest=[[1.453,spring+.623],[1.113,spring+.623],
    ...samples(9,u=>[1.048-u*.633,spring+.677+.42*Math.sin(u*1.102)]),
    [.363,spring+1.107],...samples(8,u=>[.339-.339*u,spring+1.109+.082*Math.sin(pi*u/2)])]
  const edge=[...crest,...crest.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
  const outline=[[-1.453,b],[-r,b],...arch,[r,b],[1.453,b],...edge]
  slab(g,light,outline,0,-.703)
  const whole=[[-r,b],...arch,[r,b]]
  reed(g,stone,whole,[[-.067,-.118],[-.067,-.026],[-.031,.029],[.013,.067],
    [.042,.067],[.102,.014],[.133,.003],[.144,-.152]])
  reed(g,light,edge,[[0,-.371],[0,.081],[.038,.152],[.111,.163],[.156,.139],[.156,-.398]])
  reed(g,lead,edge,[[.153,-.42],[.151,.154],[.18,.159],[.191,-.417]])
  for(const k of sides){
    const plan=(y,w,d)=>[[k*1.238-w,y,-.043],[k*1.238-w,y,d],[k*1.238+w,y,d],[k*1.238+w,y,-.043]]
    loft(g,stone,[plan(t-.021,.126,.036),plan(t+.186,.218,.112),plan(t+.244,.218,.134)],{smooth:false,caps:true})
    p.box(k*1.238,t+.427,.021,.394,.376,.107,light)
  }
  const frame=face(g,0,-.061)
  leaves(frame,2*r-.122,b,t,true)
  reed(frame,oak,whole.map(([a,y])=>[a,y,-.104]),
    [[-.087,-.091],[-.089,.043],[-.06,.068],[-.021,.082],[.011,.057],[.011,-.075]])
  p.box(0,t,-.146,1.471,.089,.138,oak)
  clearPane(face(g,0,-.066),0,(spring+.356+t)/2,1.528,spring+.356-t)
  for(let i=-3;i<=3;i++){
    const x=i*.179,v=x/r
    const y=spring+.356*(1-.53*v*v-.47*Math.abs(v))
    p.box(x,(y+t)/2,-.194,.044,y-t,.079,oak)
  }
  const h=t+.319
  p.box(0,h,-.129,.441,.529,.097,dark)
  const mount=face(g,0,-.059)
  reed(mount,oak,[[-.197,h-.226],[-.197,h+.223],[.197,h+.223],[.197,h-.226]],bar,true)
  reed(mount,oak,[[-.171,h],[0,h+.175],[.171,h],[0,h-.175]],bar,true)
  reed(mount,oak,[[-.264,h+.243],[0,h+.313],[.264,h+.243]],roll.map(([u,v])=>[u*.4,v*.52]))
}

function strip(f,x){
  const g=face(f,x,0),p=retain(g,'pilaster')
  p.box(0,.572,.063,.868,2.32,.229,stone)
  const turn=(w,z,y)=>[[-w,y,-.014],[-w,y,z],[w,y,z],[w,y,-.014]]
  course(g,weather,turn(.439,.112,1.583),string)
  course(g,stone,turn(.346,.066,1.801),base)
  p.box(0,5.833,.026,.638,7.47,.201,stone)
  course(g,stone,turn(.319,.056,9.501),head)
  course(g,light,turn(.401,.09,9.764),string)
}

// Return the cornice over the pair of strips in each outer bay.
// Set the near corner before following the three-bay recess.
function street(f){
  const r=f.w/2
  for(const k of sides)for(const a of [5.45,8.738])strip(f,k*a)
  windowCase(f,-7.094,4.549,9.096,'stair',{n:8,m:4})
  mainEntry(f,-7.094)
  // The stair has a narrow leaded slit where the impost turns into
  // the inner strip. Keep its sill above the weathered plinth.
  const slit=-5.015
  f.opening({id:'slit',kind:'fixed',x:slit,y:2.966,width:.397,height:1.091,rows:6,lights:3},()=>{
    const g=retain(face(f,slit,0),'slit-glass')
    clearPane(g,0,2.966,.397,1.091)
    for(let j=0;j<=3;j++)g.box((j-1.5)*.129,2.966,-.119,.016,1.097,.032,iron)
    for(let j=-3;j<=3;j++)g.box(0,2.966+j*.18,-.119,.41,.016,.031,iron)
  })
  for(const x of [-3.597,0,3.597,7.094]){
    const short=x===3.597
    windowCase(f,x,short?2.846:1.839,4.585,'lower-'+x,short?{short,n:3,m:2}:{open:x===-3.597})
    windowCase(f,x,5.969,9.069,'upper-'+x)
  }
  service(f,3.597)
  for(const [a,b] of [[-5.422,2.741],[4.444,r]]){
    line(f,1.583,a,b)
    line(f,.045,a,b,base,weather)
  }
  line(f,5.725,-5.459,5.459)
  line(f,5.725,5.587,r)
  const wrap=y=>[[-r,y,-.867],[-r,y,.113],[-5.061,y,.113],[-5.061,y,0],
    [5.061,y,0],[5.061,y,.113],[r,y,.113],[r,y,-.867]]
  course(f,light,wrap(9.877),string)
  entablature(retain(f,'dentil-course'),{path:wrap(10.063),height:.827,depth:.226,
    colour:cream,dentils:.147})
  f.box(0,10.969,.084,f.w,.673,.386,stone)
  course(f,stone,wrap(11.171),head,{range:1600})
  gutter(f,{path:[[-r,10.925,-.51],[r,10.925,-.51]],parapet:true})
}

function tracery(f,x,b,w,h,fan=false){
  const r=w/2,spring=b+h-(fan?r:0),g=face(f,x,0)
  f.opening({id:'venetian-'+x,kind:fan?'fan':'fixed',x,y:b+h/2,width:w,height:h,
    lights:fan?3:1,rows:9},()=>{
    const p=retain(g,'iron-casement')
    clearPane(face(g,0,-.158),0,b+h/2,w,h)
    if(fan){
      const arc=samples(32,t=>[-r*Math.cos(pi*t),spring+r*Math.sin(pi*t)])
      for(const k of sides){
        const half=arc.slice(0,17).map(([x,y])=>[-k*x,y])
        slab(g,stone,[...half,[k*r,spring+r]],.005,-.464)
      }
      reed(g,light,[[-r,b],...arc,[r,b]])
      reed(g,iron,arc.map(([x,y])=>[x,y,-.268]),bar)
      for(let j=1;j<8;j++){
        const a=pi*j/8
        p.beam(0,spring,-.26,r*Math.cos(a),spring+r*Math.sin(a),-.26,.023,iron)
      }
      for(const R of [.179,.517])reed(g,bronze,
        arc.map(([x,y])=>[x*R/r,spring+(y-spring)*R/r,-.252]),bar)
    }else reed(g,stone,[[-r,b],[-r,spring],[r,spring],[r,b]])
    const n=fan?6:3
    for(let i=0;i<=n;i++)p.box((i/n-.5)*w,(b+spring)/2,-.27,
      i%2?.019:.041,spring-b,.051,iron)
    for(let j=0;j<=9;j++)p.box(0,b+(spring-b)*j/9,-.278,w,j%3?.014:.046,.033,iron)
  })
}

// The north wall facing St Peter's has a shallow relieving arch over
// all three lights. The sill and springing course return between the
// two smaller square heads. Twin flues flank the open tympanum.
function churchEnd(f){
  const r=depth/2,b=7.084,spring=9.668
  line(f,3.246,-r,r,string,light)
  line(f,6.819,-r,r,head)
  line(f,6.732,-r,r,[[0,0],[.054,0],[.073,.087],[0,.087]])
  tracery(f,0,b,1.688,spring-b+.844,true)
  for(const k of sides){
    tracery(f,k*1.714,b,.942,spring-b)
    line(f,9.695,k<0?-r:2.332,k<0?-2.332:r,head)
    line(f,9.913,k<0?-r:2.332,k<0?-2.332:r)
    const g=face(f,k*1.116,0)
    g.box(0,8.303,.061,.246,2.424,.213,stone)
    line(g,9.483,-.184,.184,string,light)
    const limits=k<0?[-2.314,-.926]:[.926,2.314]
    line(f,9.666,...limits,head)
    const lateral=k*3.581
    const p=placed(f,lateral,.024,0,8.536)
    reed(p,light,[[-.891,-.64],[-.891,.64],[.891,.64],[.891,-.64]],bar,true)
  }
  const path=samples(48,u=>[-2.333*Math.cos(u*pi),9.81+2.021*Math.sin(u*pi)])
  reed(f,stone,path,[[-.061,-.017],[-.061,.044],[-.034,.091],[-.003,.123],
    [.101,.123],[.146,.09],[.157,.059],[.191,.047],[.204,-.028]])
  const q=retain(f,'gable')
  for(const k of sides){
    q.box(k*(r-.244),4.672,.011,.468,10.316,.159,stone)
    const g=face(f,k*(r-.372),0)
    entablature(retain(g,'eaves-return'),{width:.748,y:10.075,height:.818,
      depth:.206,colour:buff,dentils:.147})
  }
  reed(f,stone,[[-r,eaves],[0,eaves+rise],[r,eaves]],
    [[-.044,-.418],[-.047,.076],[.054,.119],[.126,.119],[.154,-.409]])
  for(const x of [-4.491,-3.476,4.198]){
    const top=eaves+rise*(1-Math.abs(x)/r)
    downpipe(retain(f,'north-drains'),{path:[[x,top-.22,.161],[x,9.815,.161],[x,.31,.161],
      [x,.131,.257]],radius:x===-3.476?.041:.063,head:x!==-3.476})
  }
  windowCase(f,-.46,.922,3.086,'yard-light',{w:1.431,n:4})
}

function stacks(m){
  const h=eaves+rise
  const r=m.w/2
  for(const k of sides)for(const j of sides){
    const u=k*(r-.467),v=-depth/2+j*3.147
    const seat=h-Math.abs(v+depth/2)*rise*2/depth
    const g=retain(placed(m,u,v,pi/2,seat),'flue')
    g.box(0,.494,0,1.416,2.127,.827,chalk)
    const rim=[[-.712,1.411,-.422],[-.712,1.411,.422],[.712,1.411,.422],[.712,1.411,-.422]]
    course(g,light,rim,head,{loop:true,caps:false,range:1600})
    for(let i=-1;i<=1;i++){
      const x=.428*i
      g.cyl(x,1.683,0,.134,.144,.163,weather,12)
      g.cyl(x,1.775,0,.111,.107,.056,dark,12)
    }
    for(const sign of sides){
      const wall=face(g,0,sign*.417,sign===1?0:pi)
      flashing(wall,{path:[[-.709,-.399*sign*j,0],[.709,.399*sign*j,0]]})
    }
    m.flue?.(u,seat+1.799,v)
  }
}

function library(m){
  // Furniture is inferred from use, visible through the casements.
  const g=retain(m,'reading-room')
  g.box(0,.066,-5.724,m.w-.884,.182,10.563,oak)
  g.box(0,10.692,-5.724,m.w-.884,.179,10.563,chalk)
  g.box(0,5.143,-2.55,m.w-.91,.242,4.259,oak)
  g.box(-.444,2.62,-4.662,15.907,4.976,.176,chalk)
  for(const x of [-5.522,5.524])g.box(x,2.634,-2.496,.137,4.954,4.215,chalk)
  const cloth=['#75402c','#304238','#6c3731','#776045','#413628','#84533e'].map(c=>material('wood',c))
  for(let j=-1;j<=1;j++){
    const x=3.48*j
    for(const side of sides)g.box(x+1.604*side,1.526,-4.294,.148,2.74,.493,dark)
    for(let i=0;i<=6;i++){
      const y=.276+i*.425
      g.box(x,y,-4.304,3.288,.059,.518,oak)
      if(i===6)break
      for(let n=-14;n<=14;n++){
        const h=.269+.019*((17*n+31*i+24*j+502)%6)
        g.box(x+n*.104,y+.028+h/2,-4.331,.099,h,.368,cloth[(766+n*5+i*7+3*j)%6])
      }
    }
    gasPendant(g,x,-2.162,5.018,3.319)
  }
  for(let j=-2;j<=2;j++){
    gasPendant(g,j*3.38,-6.763,10.581,7.537)
    g.box(j*3.378,5.083,-9.341,3.394,.363,3.32,oak)
    g.box(j*3.378,5.705,-7.69,3.394,.92,.096,dark)
    g.box(j*3.378,6.183,-7.69,3.394,.096,.138,oak)
    for(let i=-2;i<=2;i++)panel(placed(g,j*3.378+i*.653,-7.634,0,5.283),
      {width:.653,height:.827,style:'raised',colour:oak})
  }
}

export function hanningtonHall(s){
  const a=156.855,b=274.55
  const m=placed(s.level(a,b),a,b,Math.atan2(17,-6.51),0)
  m.w=Math.hypot(6.51,17)
  const {front,rear,ends}=streetRange({id:'new-inn-hall/hannington-hall',period:1909,
    source:'Historic England 1369710. Alden’s Oxford Guide, Hannington Hall. OS 25-inch plan. New Inn Hall Street, June 2022.',
    inferred:'South porch in 1909, reopened office door, western openings, chimney pots and internal partitions.',
    depth,eaves,wall:stone,roof:{rise,cover:slate},frontDepth:.451,rearDepth:.451,
    gableEnds:sides,endDepth:{1:.47,'-1':.47},gableWall:chalk,eavesTrim:false,
    workroom:{level:m.datum,ceiling:eaves,openRoof:true}},m)
  m.obstacle(0,-depth/2,m.w,depth)
  street(front)
  churchEnd(ends[1])
  stacks(m)
  library(m)
  for(const x of [-7.084,-3.614,0,3.614,7.084]){
    windowCase(rear,x,1.224,4.311,'lower-'+x,{open:x===3.614})
    windowCase(rear,x,6.316,9.68,'upper-'+x)
  }
  const r=m.w/2
  line(rear,1.014,-r,r)
  line(rear,5.042,-r,r)
  entablature(retain(rear,'western-eaves'),{width:m.w,y:10.125,depth:.176,height:.656,
    colour:buff,dentils:.166})
  gutter(rear,{path:[[-r,10.813,.248],[r,10.813,.248]]})
  for(const k of sides){
    const x=k*(r-.469)
    downpipe(retain(rear,'yard-drains'),{path:[[x,10.561,.226],[x,10.089,.226],
      [x,9.814,.132],[x,.266,.132],[x,.089,.253]]})
    windowCase(ends[-1],k*2.577,7.976,9.477,'service-'+k,{w:.814,n:3,m:2})
  }
}
