import {face,sides,pi,gradedSill} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {pipeSocket} from '../../architecture/roofs/eavesIron.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {rosette,carving} from '../../architecture/ornament/relief.js'
import {shield} from '../../architecture/ornament/sculpture.js'
import {archPath} from '../../architecture/profiles.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {openingContour} from '../../architecture/masonry/deepOpening.js'
import {ash,trim,base,iron,band,string,cornice,dress,architrave,foliage,glazing,crossLights,rect} from './townHallCivicWork.js'

const lead=material('lead','#686964')
// Midlines of each pair, north to south. The end bays have different
// abutments: north against the bank and south against the library turret.
export const oriels=[-17.637,-11.581,11.83,18.452]

function grilles(f,x,id){
  const g=retain(f,'basement-guard')
  for(let j=-1;j<=1;j++){
    const u=x+j*.862
    f.opening({id:id+'-cellar-'+j,x:u,y:.456,width:.463,height:1.032,kind:'fixed',lights:2,rows:3,trim:iron})
    for(const y of [.078,.337,.686,.955]){
      g.box(u,y,.088,.607,.024,.027,iron)
      for(const k of sides){
        const a=u+k*.275
        g.box(a,y,.036,.034,.037,.13,iron)
        g.cyl(a,y,.116,.021,.024,.031,iron,6,0,pi/2)
      }
    }
    for(let i=-1;i<=1;i++){
      const a=u+i*.133
      g.box(a,.517,.109,.018,1.074,.021,iron)
      g.cyl(a,1.065,.109,.005,.023,.071,iron,8)
    }
  }
}

// One hopper in each curved dip. The open back of the cast head
// catches the short lead spout from the gutter behind the parapet.
function pipe(f,x){
  const g=retain(face(f,x,0),'hall-rainwater')
  g.cyl(0,6.661,.153,.053,.053,9.663,lead,18)
  for(let i=0;i<6;i++)pipeSocket(g,0,1.968+1.862*i,.153,.064,iron)
  g.box(0,1.856,.094,.211,.231,.192,iron)
  g.box(0,11.62,.193,.714,.25,.136,iron)
  g.box(0,11.705,.178,.789,.048,.233,iron)
  g.cyl(0,11.442,.15,.231,.071,.196,iron,8)
  g.box(0,11.844,.035,.247,.16,.09,iron)
  for(const k of sides)g.box(k*.32,11.63,.095,.044,.228,.211,iron)
  rosette(g,{x:0,y:11.62,z:.271,size:.147,colour:iron,petals:6})
}

// Three openings between adjacent attic gables. The outside two start
// higher because the lower edge of the parapet is a drooping half-oval.
function dip(f,x,w,n){
  const draw=stoneTrace(mouldings(f,900)),b=12.54,r=w/2
  const sill=t=>b+.104+.638*(1-Math.sqrt(Math.max(0,1-(t/r)**2)))
  const holes=[]
  for(let i=0;i<n;i++){
    const d=w/n,u=(i+.5-n/2)*d
    const opening=openingContour({x:u,width:d-.112,sill:b+.03,head:b+1.027,rise:(d-.112)*.45})
    const m=d/2-.056
    opening[0][1]=sill(u-m)
    opening.at(-1)[1]=sill(u+m)
    holes.push(opening.map(([a,v])=>[x+a,v]))
  }
  const outer=rect(x,b,w,1.128)
  draw.plane(trim,0,outer,holes)
  draw.plane(base,-.243,outer,holes)
  for(const h of holes){
    const inner=insetContour(h,.022)
    draw.bevel(trim,h,0,inner,-.033)
    draw.bevel(ash,inner,-.033,h,-.243)
  }
  const rail=samples(24,t=>[x+r*Math.cos(pi*t),b+.683-.68*Math.sin(pi*t)])
  dress(f,rail,[[0,0],[.01,.049],[.076,.049],[.083,.018],[.106,.015],[.111,0]])
  band(f,x,b+1.139,w,.007)
  f.box(x,b+1.133,-.136,w,.055,.275,trim)
}

function pier(f,x){
  for(const [y,w,d] of [[2.193,.324,.19],[2.46,.275,.142],[3.55,.39,.194],[4.077,.387,.201]]){
    f.box(x,y,d/2,w,.073,d,ash)
  }
  const dress=reliefColour(trim)
  revolve(f,dress,[[2.184,.191],[2.237,.189],[2.334,.159],[3.629,.158],[3.733,.195],
    [3.787,.203],[3.815,.233],[3.831,.24],[3.887,.243],[4.11,.223]],
    {x,steps:16,creases:[1,2,3,6,8],caps:true})
  foliage(f,[{x,y:3.793,z:.233}],.132)
}

function oriel(model,f,x,id){
  const plan=[[-2.206,0],[-2.194,.406],[-1.571,1.032],[1.571,1.032],[2.194,.406],[2.206,0]]
    .map(([u,z])=>[u+x,z])
  const bay=projection(f,plan,2)
  const {leaves}=bay.storey(model,{id,base:6.08,top:11.309,wall:ash})
  f.aperture({x,width:4.1,base:6.33,top:10.906,part:id})
  f.part(id,{kind:'oriel',x,y:8.31,width:4.412,height:6.183,z:.52,depth:1.032})
  // The weight bears on a narrow engaged shaft between the two arches,
  // then spreads in a bell *above* both crowns. Keep a rib at each arris.
  pier(f,x)
  const strips=[[[3.92,.112,.209],[4.174,.095,.221],[4.633,.149,.343],[4.885,.203,.508],
    [5.16,.287,.622],[5.357,.381,.739],[5.493,.489,.781],[5.625,.761,.91],[5.751,.94,.991],
    [5.882,.972,1],[5.956,.973,1]],[[5.98,1,1],[6.08,1,1]]]
  bay.support({colour:ash,strips})
  for(const y of [6.075,6.883,10.951,11.294])
    bay.band(y,trim,y===6.075||y===11.294?cornice:string)
  bay.weather({y:11.394,rise:.312,out:.127,thickness:.064,colour:lead})
  for(const j of [1,2,3]){
    const panel=leaves[j],width=j===2?2.887:.686,count=j===2?4:1
    const lights=[],pitch=(width-.046)/count
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*pitch
      for(const [b,t,a] of [[.057,1.197,0],[1.324,2.518,0],[2.645,3.744,.21]])
        lights.push({x:u,l:pitch-.111,b,t,a})
    }
    const windows=glazing()
    windows.cut(panel,'chamber',0,6.964,width,3.866,lights)
    windows.finish(panel)
    band(panel,0,8.214,width,.006)
    band(panel,0,9.553,width,.006)
    const relief=[]
    for(let i=0;i<count;i++)relief.push({x:(i+.5-count/2)*pitch,y:11.068,z:.008})
    foliage(panel,relief,.128)
    if(j===2){
      for(const k of sides){
        panel.box(1.49*k,8.881,.077,.145,3.789,.166,trim)
        for(const y of [8.212,9.551,10.74])band(panel,1.49*k,y,.182,.126)
      }
      const lower=carving(panel,{y:6.51,z:.019,colour:trim})
      for(let i=-2;i<=2;i++){
        const u=i*.507
        lower.slab([[u-.234,0],[u,.183],[u+.234,0],[u,-.183]],-.028,.064,.013)
        rosette(panel,{x:u,y:6.51,z:.073,size:.19,colour:ash,petals:5})
      }
    }else shield(panel,{y:6.479,z:.024,size:.328,colour:trim})
  }
  const carve=carving(f,{x,y:0,z:0,colour:trim,range:380})
  for(const [a,b] of plan.slice(1,5)){
    carve.tube(strips[0].slice(2).map(([y,d,t])=>[(a-x)*d,y,b*t+.014]),.022)
  }
  for(const k of sides)for(let j=0;j<3;j++){
    const u=k*(.366+j*.453)
    carve.oval(u,5.823,1,.035,.063,.05)
  }
}

// The order above each oriel has three coupled windows below four
// blind lozenges, rather than a further storey of four glazed lights.
function attic(g){
  const ashlar=carving(g,{colour:ash,range:800})
  ashlar.slab(rect(0,13.534,3.478,1.518),-.36,.441,.03)
  const crown=[...archPath(0,15.044,1.744,1.147)]
  ashlar.slab(crown,-.358,.417,.028)
  architrave(g,0,15.044,1.672,1.117,.077,.76)
  const ring=archPath(0,15.111,.374,.407)
  for(let i=1;i<ring.length;i+=2){
    const [x,y]=ring[i],a=i*pi/(ring.length-1)
    ashlar.tube([[x,y,.085],[-1.574*Math.cos(a),15.125+.92*Math.sin(a),.079]],.018)
  }
  ashlar.oval(0,15.174,.102,.262,.242,.104)
  for(let i=-2;i<=2;i++){
    const u=i*.802
    ashlar.block(u,14.258,.051,.093,1.312,.123,.009)
    ashlar.block(u,14.939,.054,.218,.119,.194,.015)
    ashlar.block(u,13.722,.049,.185,.18,.121,.008)
    if(i===2)continue
    const x=u+.401
    ashlar.slab([[x,13.762],[x+.279,14.303],[x,14.837],[x-.279,14.303]],.081,.065,.011)
    for(const k of sides)for(const d of sides)
      ashlar.tube([[x,14.322+d*.622,.083],[x+.332*k,14.322+d*.387,.107],[x+.319*k,14.322,.095]],.032)
  }
  for(const x of [-1.31,0,1.31]){
    const curve=archPath(x,12.926,.523,.46)
    ashlar.slab([...curve],-.051,.116,.006)
    architrave(g,x,12.926,.518,.451,.064,.558)
    rosette(g,{x,y:13.117,z:.073,colour:trim,size:.251,petals:7})
  }
  for(let i=0;i<=3;i++){
    const x=(i-1.5)*1.309
    ashlar.block(x,12.37,0,.176,1.326,.154,.013)
    ashlar.block(x,11.726,0,.26,.156,.22,.017)
    ashlar.block(x,13.512,0,.296,.173,.291,.012)
    ashlar.block(x,13.708,0,.411,.264,.364,.012)
    for(const y of [12.02,12.418,12.839])ashlar.oval(x,y,.167,.084,.141,.066)
    revolve(g,reliefColour(trim),[[12.925,.127],[13.024,.1],[13.395,.082],[13.426,.126],[13.49,.149]],{x,z:.159,steps:12,caps:true})
    if(i===0||i===3)revolve(g,reliefColour(trim),[[13.788,.138],[13.97,.101],[14.19,.039],[14.241,.047],[14.357,.009]],
      {x,z:.116,steps:10,caps:true})
  }
  revolve(g,reliefColour(trim),[[16.156,.115],[16.316,.142],[16.387,.123],[16.497,.082],[16.746,.011]],{steps:12,caps:true})
  for(const [w,y] of [[4.32,13.591],[3.532,15.046]])band(g,0,y,w,.123,cornice)
}

// The 1930–32 connection destroyed the secondary entrance, three small
// first-floor windows and ornate inverted arch (Jessop & Cook, Oxford
// Town Hall Heritage Assessment, May 2024, p.12 §2.2). Hare's fig. 4
// locates this entrance right against the bank. Joinery, fan and arch
// profile inferred from the surviving neighbouring orders.
function offices(f){
  const x=-21.498,sill=gradedSill(f,x,1.64,.146),head=4.356
  const leaf=head-.624-sill
  f.door({id:'offices',x,sill,width:1.638,height:leaf,fanlight:'square',fanHeight:.624,
    kind:'panelled',paired:true,paint:'#523a2a',trim:'#604333'})
  band(f,x,sill-.09,1.893,.043,cornice)
  f.box(x,sill-.282,.083,1.927,.354,.262,base)
  for(const k of sides){
    const a=x+k*.948
    f.box(a,(head+sill)/2,.041,.14,head-sill,.177,trim)
    band(f,a,sill+.44,.236,.101)
    band(f,a,head-.119,.232,.106)
  }
  band(f,x,head+.112,2.097,.041,cornice)
  const shell=carving(f,{x,y:head+.23,colour:ash})
  shell.slab(archPath(0,0,.913,.559),-.049,.123,.014)
  architrave(f,x,head+.23,.901,.557,.081,.64)
  rosette(f,{x,y:head+.437,z:.073,size:.337,colour:trim,petals:7})
  for(let i=-1;i<=1;i++){
    const u=x+i*.614
    f.opening({id:'office-stair-'+i,x:u,y:8.356,width:.484,height:2.282,kind:'segmental',
      rise:.207,lights:1,bars:1,rows:7,trim})
    architrave(f,u,9.305,.249,.22,0,.338)
  }
  band(f,x,7.166,2.042)
  band(f,x,9.696,2.097,0,cornice)
}

export function civicWings(model,f,windows){
  const attics=[]
  offices(f)
  for(const [i,x] of oriels.entries()){
    const id='oriel-'+(i+1)
    for(const k of sides){
      const u=x+k*(x<0?1.455:1.577),name=id+(k<0?'-north':'-south')
      crossLights(f,windows,name,u,x<0?2.417:2.623,3.016,2.382,true)
      // The lower pavement exposes iron-guarded windows only in the
      // library wing. Small ventilation slots continue past the porch.
      if(x>0)grilles(f,u,name)
      for(let j=-1;j<=1;j++)f.opening({id:name+'-air-'+j,x:u+j*.169,
        y:1.58,width:.114,height:.223,kind:'fixed',lights:1,rows:1,trim:base})
      band(f,u,2.294,2.753)
    }
    oriel(model,f,x,id)
    f.box(x,13.051,-.376,4.282,1.022,.422,ash)
    // Continue the cut through eaves height. Heads sit in their own
    // leaf, with the backing of the parapet behind the room lights.
    f.aperture({x,width:4.001,base:11.732,top:12.54,part:id+'-attic'})
    const p=f.elevation(id+'-attic',face(f,x,.04),{width:4.186,base:11.732,top:13.442,wall:ash,skin:true})
    for(let j=-1;j<=1;j++){
      const u=j*1.31
      p.opening({id:'pair-'+j,x:u,y:12.399,width:.981,height:1.068,kind:'square',lights:2,rows:4,bars:1,trim})
      band(p,u,11.831,1.082)
    }
    attics.push({x,z:.04})
  }
  repeatRelief(f,attics,attic)
  for(const k of sides){
    const [a,b]=oriels.filter(x=>x*k>0).map(Math.abs).sort((l,r)=>l-r)
    const middle=(a+b)/2
    dip(f,k*middle,b-a-4.282,3)
    dip(f,k*((8.39+a-2.141)/2),a-2.141-8.39,2)
    const end=k<0?22.646:21.71
    dip(f,k*(b+2.141+end)/2,end-b-2.141,k<0?3:2)
    for(const u of [8.603,middle,k<0?20.426:b+3.206])pipe(f,k*u)
    for(const y of [6.075,6.883]){
      for(const [l,r] of [[8.318,a-2.205],[a+2.205,b-2.205],[b+2.205,end]]){
        band(f,k*(l+r)/2,y,r-l,0,y>6.4?string:cornice)
      }
    }
  }
}
