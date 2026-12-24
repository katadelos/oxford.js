import {Color} from 'three'
import {site} from '../core/site.js'
import {face,pi,pitch,run,sides,wall} from '../architecture/range.js'
import {placed} from '../core/placement.js'
import {gableFace} from '../architecture/gable.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {streetRange,stoneLight} from '../architecture/stoneRange.js'
import {mouldings} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {loft,revolve} from '../architecture/geometry/surfaces.js'
import {profile} from '../architecture/geometry/moulding.js'
import {gothicOrder,battlement} from '../architecture/gothic/orders.js'
import {cuspedHead,piercedTracery,roundel} from '../architecture/gothic/tracery.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {openingContour,glassFaces,wallOpening} from '../architecture/masonry/deepOpening.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {carving,rosette} from '../architecture/ornament/relief.js'
import {shield,carvedFace} from '../architecture/ornament/sculpture.js'
import {dome} from '../architecture/roofs/crowns.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {roofStack} from '../architecture/roofs/assembly.js'

const ash=material('ashlar','#cbb695'),dress=material('ashlar','#decaab'),lead=material('lead','#626267')
const glass=material('glass','#46545e'),iron='#34322c',shade='#927d5e'
const stone=new Color(ash.tint),trim=new Color(dress.tint)
const spec=(id,source,inferred)=>({id:'university-college/'+id,period:1900,wall:ash,source,inferred})
const high='89 High, 1842. Oxford History, Shelley Memorial. Street View July 2026 from 688.77/237.89 and 678.46/239.38. Google Earth 3D 694/256, OS 25-inch north edge of Fellows’ Garden.'

// The attic has plain pairs. Lower lights have a separate cusped head in
// each rectangular opening. Fit the iron stay bars behind the arris.
function casement(f,id,x,y,width,height,lights){
  f.opening({id,kind:'square',width,height,x,y,lights,bars:3,glass,trim:dress},()=>{
    const g=face(f,x,0),draw=mouldings(g,720),trace=stoneTrace(draw)
    const pane=stoneTrace(glassFaces(g,730)),w=width/2,b=y-height/2,t=y+height/2
    const step=(width-.076)/lights,r=step/2-.059
    const grille=carving(g,{z:-.096,colour:iron,range:145})
    const holes=Array.from({length:lights},(_,j)=>{
      const u=(j+.5-lights/2)*step
      for(let i=1;i<=3;i++)grille.block(u,b+i*(height-.225)/4,0,r*2,.034,.029)
      grille.block(u,y-.059,0,.019,height-.35,.016)
      return [[u-r,b+.079],...cuspedHead(u,t-.38,r,.285,5),[u+r,b+.079]]
    })
    trace.plane(trim,.018,[[-w,b],[-w,t],[w,t],[w,b]],holes)
    for(const h of holes){
      const q=insetContour(h,.025)
      trace.bevel(stone,h,.018,q,-.044)
      trace.bevel(stone,q,-.044,q,-.121)
      pane.plane(new Color(glass.tint),-.121,q)
    }
    section([[-w,b],[-w,t],[w,t],[w,b]],[[0,.014],[.028,.056],[.068,.056],[.106,-.012]],
      (...p)=>draw(trim,...p))
    g.box(0,b,.041,width+.181,.106,.212,dress)
  })
}

const fields=['#497489','#39709a','#604936','#8f3f31','#99422e','#32668b','#e4d8bd']
function arms(f,x,index){
  // Colours and broad divisions after the exposed shields. Small charges
  // are simplified at this scale.
  const y=4.176,z=.091,gold='#d2ab58'
  shield(f,{x,y,z,size:.462,colour:fields[index]})
  const charge=carving(f,{x,y,z:z+.064,colour:index===2?iron:gold})
  if(index===6){
    for(const k of [-1,0,1])charge.tint(k?'#966024':'#aaa79c').block(k*.13,.026,0,.049,.357,.025)
    charge.tint('#a2382d').block(0,.197,0,.426,.097,.024)
  }else if(index===3||index===4){
    for(const k of sides)for(const j of sides)
      rosette(f,{x:x+k*.103,y:y+j*.101,z:z+.067,size:.158,colour:k===j?gold:'#637e93',petals:4})
  }else{
    charge.block(0,.019,0,.051,.364,.025)
    charge.block(0,.047,0,.364,.05,.025)
    for(const k of sides)for(const j of sides)charge.oval(k*.119,.021+j*.105,.014,.039,.029,.022)
  }
}

const drip=profile(-.014,-.11).projection(.09).ovolo(.081,.062).fillet(.061).weather(.157,.081).points
function oriel(model,f,k){
  const g=face(f,k*4.78,0),plan=[[-1.59,.045],[-1.046,.86],[1.046,.86],[1.59,.045]]
  const bay=facetedBay(model,g,{id:k<0?'east-oriel':'west-oriel',front:2,
    plan:[[-1.59,0],...plan,[1.59,0]],base:3.718,top:11.446,wall:ash})
  const shelves=[[3.17,.31],[3.263,.42],[3.299,.56],[3.397,.65],[3.44,.74],[3.549,.82],[3.676,.98],[3.72,1]]
  loft(g,stone,shelves.map(([y,s])=>plan.map(([x,z])=>[x*(.72+.28*s),y,z*s])),{smooth:false,caps:true})
  for(const y of [3.749,4.624,7.35,7.586,8.427,11.165,11.55])bay.band(y,trim,drip)
  for(const [i,p] of bay.leaves.slice(1,4).entries()){
    const n=i===1?3:1,w=n===3?1.918:.664
    for(const [j,y] of [5.996,9.791].entries())casement(p,'chamber-'+j,0,y,w,2.368,n)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*p.w/n
      arms(p,x,(k<0?[0,0,1,2,3]:[6,4,5,3,2])[i===0?0:i===2?4:j+1])
      for(const s of sides){
        p.box(x+s*.328,8.007,.041,.057,.768,.107,dress)
        for(const v of sides)p.beam(x,8.007+s*.345,.057,x+v*.303,8.007,.057,.051,dress)
      }
      rosette(p,{x,y:8.007,z:.045,size:.414,colour:shade,petals:4})
      p.box(x,11.361,.093,.23,.224,.278,ash)
      p.box(x,11.488,.121,.262,.096,.306,dress)
    }
  }
}

function newBuilding(){
  const s=run(694.41,247.95,678.91,249.61)
  const width=s.w,depth=14.45,eaves=12.06,w=width/2
  // The party line swings 0.49 m east to follow no.90.
  const taper=.49
  const b=building(s,{...spec('shelley',high,'Heraldic devices, rear roof pitch and concealed party wall.'),
    width,depth,eaves,roof:{rise:2.18,cover:lead},
    outline:[[-w,0],[w,0],[w-taper,-depth],[-w,-depth]].map(p=>s.survey(...p))})
  const inset={skin:true,base:-1.21}
  const f=b.elevation('front',s,inset)
  const garden=b.elevation('garden',face(s,-taper/2,-depth,pi),{...inset,width:width-taper})
  const east=b.elevation('east',face(s,-w,-depth/2,-pi/2),{...inset,width:depth-.32})
  s.box(-taper/2+.08,5.425,-depth/2,width-taper-.16,13.27,depth-.32,ash)
  loft(s,stone,[-1.21,eaves].map(y=>[[w-taper-.02,y,-.16],[w,y,-.16],[w-taper,y,-depth+.16]]),
    {caps:true,smooth:false})
  s.block(-taper/2,-depth/2,width-taper,depth)
  for(const p of [f,garden,east]){
    for(const y of [.73,3.792,7.492,11.246,12.058])p.box(0,y,.023,p.w,.115,.201,dress)
    p.box(0,.152,.04,p.w,1.047,.207,ash)
  }
  const order=gothicOrder(s,{stone:ash,trim:dress})
  for(const x of [-4.78,0,4.78]){
    casement(f,'cellar-'+x,x,1.934,1.384,1.914,2)
    order.label(f,{x,spring:3.052,width:1.756,drop:1.855,stops:false})
  }
  for(const [i,y] of [5.932,9.691].entries())casement(f,'pair-'+i,0,y,1.251,2.018,2)
  for(const k of sides){
    oriel(b,f,k)
    const g=face(s,k*4.78,0)
    const attic=b.elevation('attic-'+k,g,{width:5.43,base:eaves,top:13.29,skin:true})
    stoneLight(attic,'window',0,12.651,1.24,1.116,2,0,{trim:dress,glass})
    g.box(0,12.654,-.234,5.43,1.248,.148,ash)
    g.gable(0,13.26,-.141,.292,1.55,3.51,ash,pi/2)
    for(const j of sides){
      g.box(j*2.235,13.282,-.104,1.039,.139,.404,dress)
      g.beam(j*1.814,13.282,-.023,0,14.872,-.023,.167,dress)
    }
    g.ball(0,14.84,-.083,.109,.159,.113,dress)
    s.cyl(k*(w-.265),5.671,.113,.045,.058,11.52,iron,9)
  }
  battlement(f,{from:[-2.07,12.05],to:[2.07,12.05],count:3,low:.25,high:.654,stone:ash,trim:dress})
  for(const [j,y] of [2.034,5.912,9.582].entries()){
    for(const [i,x] of [-5.12,0,5.02].entries())
      stoneLight(garden,'garden-'+i+'-'+j,x,y,i===1?2.414:1.607,2.184,i===1?3:2,1,{trim:dress,glass})
    stoneLight(east,'stair-'+j,-4.721,y,1.054,1.883,2,1,{trim:dress,glass})
  }
  const wings=[{x:-taper/2,z:-depth/2,y:eaves,width:width-taper,depth,rise:2.18}]
  for(const k of sides)wings.push({x:k*4.78,z:-3.05,y:12.022,width:3.626,depth:6.1,rise:2.807,yaw:pi/2})
  const openings=[roofStack(s,{x:-6.414,z:-6.978,base:11.51,shoulder:12.62,sill:14.114,top:15.815,
    width:2.34,depth:1.23,pots:false,flues:4,arcaded:true,colour:stone})]
  roofPlanes(s,{wings,openings,colour:lead,thickness:.113})
  order.finish()
}

// The glass cap was part of Champneys' memorial, unveiled in 1893.
// Oxford History, streets/inscriptions/inside/shelley.html.
function memorial(){
  const f=site(0,0,699.261,251.73,pi-.11)
  const drum=face(f,0,3.51)
  const b=building(drum,{...spec('memorial',high,'Roof seam count and lantern diameter.'),
    width:7.02,depth:7.02,eaves:4.23,roof:{rise:3.31,cover:lead},
    outline:Array.from({length:32},(_,i)=>f.survey(3.51*Math.cos(i*pi/16),3.51*Math.sin(i*pi/16)))})
  const front=b.elevation('front',drum)
  front.part('dome',{kind:'roof',x:0,y:5.88,width:7.02,height:3.31})
  f.cyl(0,1.65,0,3.51,3.51,5.25,ash,40)
  f.block(0,0,6.12,6.12)
  for(const k of sides)f.obstacle(0,k*3.26,2.57,.47)
  revolve(f,trim,[[3.88,3.49],[4.03,3.612],[4.09,3.612],[4.146,3.71],[4.23,3.71],[4.27,3.5]],{steps:48})
  dome(f,{style:'ellipse',y:4.24,radius:3.525,rise:3.31,oculus:.715,seams:22,colour:new Color(lead.tint)})
  f.cyl(0,7.66,0,.723,.87,.146,glass,32)
  const w=wall(704.53,246.665,694.41,247.95,3.54,ash)
  battlement(face(w,0,.193),{from:[-w.w/2,3.51],to:[w.w/2,3.51],count:9,
    low:.586,high:1.089,depth:.399,stone:ash,trim:shade})
  for(let i=-4;i<=4;i++)w.box(i*w.w/9,4.172,.241,.14,.485,.155,dress)
  w.box(0,.732,.228,w.w,.161,.184,dress)
}

const librarySource='HE 1046633. Univ’s Old Library – 160 years young (Univ, Dec 2021), figs 1, 4, 5, 8, 9. OS 25-inch and Earth 3D at 695/308.'
const lancet=(u,b,t,r,h)=>[[u-r,b],...cuspedHead(u,t-h,r,h,3),[u+r,b]]
const bevel=mouth=>({mouth,maxBevel:.032})
function eye(x,y,r,diamond){
  if(!diamond)return roundel(x,y,r,5)
  return roundel(x,y,r,4,pi/2)
}

// Scott's five bays alternate two tracery patterns inside square
// labels (Univ fig.9). The second pair of lights sits on a transom.
function sideWindow(f,x,i){
  const width=2.182,height=5.392,y=5.36
  const holes=[]
  for(const k of sides){
    const a=k*.447
    holes.push(lancet(a,.15,1.73,.385,.438),lancet(a,1.898,3.526,.385,.435))
    holes.push(eye(a,3.991,.397,i%2))
  }
  holes.push(eye(0,4.786,.397,i%2))
  f.opening({id:'gallery-'+i,x,y,width,height,kind:'tracery',lights:2,bars:1,rise:1.432,glass,trim:dress},()=>{
    const g=placed(f,x,0,0,y-height/2)
    piercedTracery(g,{width,height,spring:3.96,rise:1.432,holes:holes.map(bevel)},
      {stone:ash,trim:dress,wall:ash,glass,pitch:.151})
    for(const k of sides){
      const u=k*.447
      shield(g,{x:u,y:2.618,z:-.088,size:.321,colour:i%2?'#753434':'#48617b'})
      g.box(u,2.618,-.039,.188,.035,.043,'#d2ad64')
      g.box(u,2.618,-.039,.035,.202,.043,'#d2ad64')
    }
  })
}

function gallery(f,order){
  const axes=Array.from({length:6},(_,i)=>(i-2.5)*(f.w-.88)/5)
  order.buttresses(f,{axes,base:-.91,stages:[
    {top:1.52,width:1.086,depth:.87,weather:.29},{top:2.598,width:.86,depth:.75},
    {top:5.313,width:.771,depth:.66,weather:.255},{top:8.503,width:.728,depth:.48}]})
  for(const [y,h,d] of [[.57,.135,.42],[1.534,.173,.341],[2.576,.141,.273],[8.665,.115,.35],[9.377,.124,.376]])
    f.box(0,y,.062,f.w,h,d,dress)
  for(const [i,x] of axes.entries()){
    f.gable(x,8.484,.233,.558,1.38,.733,ash,pi/2)
    f.ball(x,9.96,.266,.076,.13,.076,dress)
    for(const k of sides)f.beam(x+k*.418,8.508,.536,x,9.956,.536,.103,dress)
    if(!i)continue
    const u=(axes[i-1]+x)/2
    sideWindow(f,u,i-1)
    order.label(f,{x:u,spring:8.125,width:2.304,drop:5.47,stops:false})
    for(const j of [-1,0,1]){
      const a=u+j*1.246
      f.box(a,9.022,.041,.245,.245,.094,shade,0,pi/4)
      rosette(f,{x:a,y:9.022,z:.093,colour:dress.tint,size:.224,petals:4})
    }
    for(let j=-3;j<=3;j++){
      f.box(u+j*.584,8.515,.081,.209,.199,.244,dress)
      f.box(u+j*.584,8.381,.037,.142,.078,.177,ash)
    }
  }
}

function turret(f){
  const p=face(f,-4.164,.25)
  p.block(0,0,2.358,2.309)
  p.cyl(0,4.704,0,1.322,1.322,11.64,ash,8,0,0,pi/8)
  for(const y of [.527,1.535,2.576,5.51,7.839,10.393])p.cyl(0,y,0,1.408,1.44,.16,dress,8,0,0,pi/8)
  for(let j=-2;j<=2;j++){
    const a=j*pi/4
    const s=face(p,1.225*Math.sin(a),1.225*Math.cos(a),a)
    for(const y of j%2===0?[4.21+j*.463,9.219]:[6.516+j*.422,9.219]){
      const jamb=carving(s,{y,z:.014,colour:dress.tint})
      jamb.tint('#404448').block(0,0,0,.273,.854,.026)
      for(const k of sides){
        jamb.block(k*.159,0,0,.06,.924,.094)
        jamb.block(0,k*.451,0,.392,.073,.122)
      }
      for(let i=-2;i<=2;i++)jamb.tint(iron).block(0,i*.157,.029,.285,.014,.013)
    }
    for(let i=-2;i<=2;i++)s.box(i*.196,10.218,.054,.103,.19,.127,shade)
  }
  revolve(p,new Color('#625853'),[[10.453,1.613],[10.562,1.613],[14.423,.044]],{steps:8,faceted:true,start:pi/8})
  for(let i=0;i<8;i++){
    const a=i*pi/4+pi/8
    p.beam(Math.sin(a)*1.613,10.562,Math.cos(a)*1.613,0,14.53,0,.046,lead)
  }
  p.ball(0,14.613,0,.112,.219,.112,dress)
}

// Fig. 1 and 4. The projecting portal has a trefoil inside the moulded
// point, flanked by clustered shafts, with Eldon's shield in the roundel.
function philipPortal(f){
  const p=face(f,0,.733)
  p.block(0,-.366,3.64,.732)
  p.obstacle(0,.502,3.752,1.022)
  for(let i=0;i<4;i++)p.box(0,.063+i*.129,.51-i*.134,4.26-i*.29,.138,1.142-i*.27,ash)
  const layers=[[0,3.239],[.072,3.154],[.121,3.154],[.18,2.942],[.236,2.942],[.315,2.731],[.363,2.73],[.46,2.491]]
    .map(([depth,width])=>({depth,cut:openingContour({width,sill:.511,head:4.633+width-3.239,rise:width*.59,pointed:true})}))
  wallOpening(p,{width:3.66,top:4.772,base:.511,depth:.731,layers,
    front:stone,lining:trim,blindColour:new Color('#75503a')})
  const trace=stoneTrace(mouldings(p,560))
  const h=lancet(0,.511,3.645,.852,.911)
  trace.plane(stone,-.432,[...layers.at(-1).cut,...h.reverse()])
  for(const k of sides){
    for(let j=0;j<3;j++){
      const x=k*(1.058+.222*j),z=-.316+.172*j
      p.cyl(x,1.609,z,.087,.105,2.02,'#715b51',16)
      for(const y of [.618,.771,2.48,2.588])p.cyl(x,y,z,.146,.15,.097,dress,16)
      rosette(p,{x,y:2.672,z:z+.093,size:.26,colour:shade,petals:6})
    }
    for(let j=0;j<3;j++)p.box(k*(.141+.277*j),1.561,-.4,.221,1.914,.042,'#513527')
    p.box(k*.424,1.381,-.368,.792,.083,.062,iron)
    p.beam(k*1.941,3.632,.102,0,6.21,.102,.152,lead)
  }
  for(const k of sides){
    const g=carving(p,{x:k*1.69,y:2.74,z:.044,size:.304,colour:dress.tint})
    carvedFace(g,{gaze:k*.02})
    for(let j=0;j<6;j++){
      const a=(.14+j*.216)
      rosette(p,{x:k*.969*Math.cos(a),y:2.754+1.13*Math.sin(a),z:-.396,size:.184,petals:5})
    }
  }
  p.gable(0,4.724,-.36,.721,1.423,2.073,ash,pi/2)
  p.cyl(0,5.231,.01,.352,.352,.069,shade,32,0,pi/2)
  shield(p,{x:0,y:5.218,z:.05,size:.433,colour:'#c5ba9f'})
  shield(p,{x:0,y:3.825,z:-.406,size:.277,colour:'#5b7292'})
  f.part('portal',{kind:'entrance',x:0,y:2.084,width:1.704,height:3.134,leafHeight:3.134,leaf:'boarded',depth:-.27})
}

function library(){
  const host=run(709.006,302.846,682.61,304.81)
  const depth=10.546,eaves=9.397,rise=5.387,width=host.w,base=-1.23
  const model=building(host,{...spec('library',librarySource,
    'Stained glass colours and small charges, turret lights, west projection and lost garden screen returns.'),
    width,depth,eaves,roof:{rise,cover:'#79534b'}})
  host.block(0,-depth/2,width,depth)
  host.box(0,(eaves+base)/2,-depth/2,width-.32,eaves-base,depth-.32,ash)
  pitch(host,0,eaves,-depth/2,width-.217,depth,rise,'#79534b',ash,[])
  const front=model.elevation('front',host,{base,skin:true})
  const rear=model.elevation('rear',face(host,0,-depth,pi),{base,skin:true})
  const ends={}
  for(const k of sides){
    const g=face(host,k*width/2,-depth/2,k*pi/2)
    gableFace(g,{width:depth,base,eaves,rise,wall:ash})
    ends[k]=model.elevation(k<0?'left-gable':'right-gable',g,{width:depth,base,top:eaves+rise})
  }
  const order=gothicOrder(front,{stone:ash,trim:dress,style:'earlyEnglish'})
  for(const g of [front,rear])gallery(g,order)
  for(const k of sides){
    const g=ends[k],east=k<0
    const width=3.475,height=5.946,rise=2.396,sill=east?6.132:5.449
    const holes=[-1,0,1].map(i=>lancet(1.034*i,.147,3.315,.456,.683))
    for(const [x,y] of [[-.642,3.948],[.642,3.948],[0,5.034]])holes.push(roundel(x,y,.562,5))
    g.opening({id:'great-window',x:0,y:sill+height/2,width,height,kind:'tracery',rise,lights:3,glass,trim:dress},()=>{
      piercedTracery(placed(g,0,0,0,sill),{width,height,spring:height-rise,rise,holes:holes.map(bevel)},
        {stone:ash,trim:dress,wall:ash,glass,pitch:.155})
    })
    if(east){
      for(const [x,y] of [[-.642,3.948],[.642,3.948],[0,5.034]]){
        const a=carving(g,{x,y:y+sill,z:.024,colour:dress.tint})
        a.tube(Array.from({length:36},(_,j)=>[.594*Math.cos(j*pi/18),.594*Math.sin(j*pi/18),0]),.036,{loop:true})
        shield(g,{x,y:y+sill,z:-.092,size:.312,colour:x?'#6c3630':'#355784'})
      }
      for(const x of [-1.034,0,1.034]){
        for(const y of [.667,1.55,2.433]){
          const a=carving(g,{x,y:sill+y,z:-.091,colour:iron})
          a.tint('#475984').oval(0,0,0,.165,.218,.018)
          a.tint('#b9a478').oval(0,0,.022,.081,.126,.014)
        }
      }
    }
    order.label(g,{spring:sill+height-rise,width:width+.338,rise:rise+.171,drop:.517})
    turret(g)
    for(const j of sides)g.beam(j*5.354,9.429,.017,0,14.968,.017,.225,dress)
    g.ball(0,15.088,0,.13,.236,.13,dress)
    if(east)philipPortal(g)
    else{
      const porch=face(g,0,4.525)
      porch.box(0,1.715,-2.28,4.522,5.258,4.56,ash)
      porch.block(0,-2.28,4.522,4.56)
      porch.box(0,4.395,-2.28,4.733,.154,4.673,lead)
      const door=g.elevation('porch',face(porch,0,.154),{width:4.522,base:-.73,top:4.324,skin:true})
      door.door({id:'west',width:1.517,height:2.657,paired:true})
      order.label(door,{spring:2.882,rise:.928,width:1.923,drop:2.664})
    }
  }
  order.finish()
  screen(model)
}

// The photograph in fig. 5 still shows the arch into the kitchen
// yard. The jamb on the library side abuts the base of the turret.
function screen(model){
  const s=run(709.79,313.36,721.55,312.54)
  const f=model.elevation('kitchen-wall',s,{width:s.w,base:-.67,top:3.57})
  const x=2.52-s.w/2,g=face(f,x,.167)
  for(const [a,b] of [[-s.w/2,x-1.51],[x+1.51,s.w/2]]){
    f.box((a+b)/2,1.05,0,b-a,3.44,.331,ash)
    f.block((a+b)/2,0,b-a,.331)
    f.box((a+b)/2,2.784,0,b-a,.13,.418,dress)
  }
  const layers=[[0,2.314],[.081,2.12],[.25,2.12],[.334,2.314]].map(([depth,width])=>
    ({depth,cut:openingContour({width,sill:-.67,head:2.763+(width-2.12)/2,rise:.638})}))
  wallOpening(g,{width:3.02,base:-.67,top:3.269,depth:.334,layers,front:stone,back:stone,lining:trim})
  for(const k of sides){
    g.block(k*1.285,-.167,.45,.334)
    g.box(k*1.334,2.103,-.167,.428,.147,.546,dress)
  }
  g.box(0,3.31,-.167,3.26,.172,.51,dress)
  f.part('yard-entry',{kind:'passage',x,y:1.381,width:2.12,height:2.763,spring:2.125,rise:.638,depth:.334})
}

function gardenRooms(){
  const survey='OS 25-inch college inset and Earth 3D at 694/256, 695/308.'
  const inferred='Use, door and window schedules, gable heights and materials of minor garden ranges.'
  const {front:walk}=streetRange({...spec('link',survey,inferred),from:[695.228,256.32],
    to:[706.95,255.65],depth:1.55,eaves:3.861,roof:{rise:.659,cover:lead}})
  for(const x of [-2.364,0,2.364])stoneLight(walk,'gallery-'+x,x,2.12,1.815,1.816,3)
  for(const k of sides)walk.door({id:'door-'+k,x:k*4.557,width:1.216,height:2.31,paired:true})
  const {front:stair,ends}=streetRange({...spec('stair',survey,inferred),from:[704.2,285.26],
    to:[704.02,281.97],depth:4.02,eaves:7.67,roof:{rise:2.12,cover:lead},gableEnds:[1]})
  stair.door({id:'stair',width:1.21,height:2.357,kind:'boarded'})
  casement(stair,'landing',0,4.463,1.77,2.691,2)
  stoneLight(ends[1],'upper',0,5.164,1.614,2.3,2)
  const {front,rear,ends:walls}=streetRange({...spec('service',survey,inferred),from:[697.61,316.09],
    to:[680.91,316.86],depth:9.78,wall:material('brick','#955c4b'),eaves:5.62,
    roof:{rise:2.51,cover:'#83594b'},gableEnds:sides})
  for(const f of [front,rear]){
    const entry=f===front?-1:2
    for(let i=-2;i<=2;i++){
      const x=i*3.181
      if(i===entry)f.door({id:'yard',x,width:1.44,height:2.429,paint:'#484336'})
      else stoneLight(f,'lower-'+i,x,1.626,1.662,1.727,2)
      stoneLight(f,'upper-'+i,x,4.113,1.491,1.692,2)
    }
  }
  for(const k of sides){
    const g=walls[k]
    stoneLight(g,'attic',0,6.112,1.482,1.158,2)
    for(const x of [-2.011,2.011])stoneLight(g,'end-'+x,x,4.014,1.556,1.814,2)
    roofStack(front,{x:k*5.486,z:-4.89,base:5.35,shoulder:6.71,sill:7.985,top:9.146,
      width:1.13,depth:.726,flues:3,colour:new Color('#8f5441')})
  }
}

export function universityWest(){
  newBuilding()
  memorial()
  library()
  gardenRooms()
}
