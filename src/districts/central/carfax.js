import {Color,Mesh} from 'three'
import {site} from '../../core/site.js'
import {retain} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material,masonry} from '../../architecture/materials.js'
import {face,sides,pi,lead,gilt,iron,groundLevel} from '../../architecture/range.js'
import {world,angle} from '../../survey/southRoads.js'
import {layFlag} from '../../survey/streetProfile.js'
import {flags,cutPaving,pavingPaint} from '../../survey/flagstones.js'
import {archPath,section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {loft,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {carving} from '../../architecture/ornament/relief.js'
import {inscription,gargoyle,beastHead} from '../../architecture/ornament/sculpture.js'
import {towerSite,towerYaw,towerRadius as r} from '../../activity/carfaxMovement.js'
import {carfaxClock} from './carfaxClock.js'
import {carfaxGateway} from './carfaxGate.js'
import {carfaxLamp} from './carfaxLamp.js'

const wall=material('rubble','#cfbea2'),ashlar=material('ashlar','#d5c5a9')
const pale='#deceb0',stone='#cbb998',weather='#a5947c',soot='#413933',dark='#252328'
const dress=new Color(stone),shadow=new Color(weather),edge=new Color(pale)
const leaf=.71,base=-.81,top=21.16

// Jackson's diagonal lines of alternating ashlar and rubble continue
// along all three projecting faces. The south-west corner has no spur.
function buttress(host,x){
  const f=retain(face(host,x,0),'buttress-'+(x<0?'left':'right'))
  f.obstacle(0,.755,.902,1.511)
  for(const [lo,hi,w,d] of [[base,.963,.894,1.515],[1.177,5.256,.736,1.361],[5.739,9.609,.736,1.052]]){
    masonry(f,0,(lo+hi)/2,d/2,w,hi-lo,d,stone,0,'ashlar')
    for(let j=0;j<Math.floor((hi-lo)/.508);j++){
      const y=lo+.26+.508*j
      masonry(f,0,y,d,.267,.209,.022,'#bdac90')
      for(const k of sides)masonry(f,k*w/2,y,(d-.121)/2,.024,.203,d-.546,'#c2b392')
    }
  }
  function coping(rows){
    const rings=rows.map(([y,w,d])=>[[-w,y,-.009],[-w,y,d],[w,y,d],[w,y,-.009]])
    for(let i=1;i<rings.length;i++)loft(f,shadow,[rings[i-1],rings[i]],{smooth:false})
  }
  coping([[.958,.447,1.515],[1.021,.457,1.531],[1.148,.376,1.381],[1.176,.368,1.361],
    [1.204,.392,1.397],[1.236,.368,1.361]])
  coping([[5.252,.368,1.361],[5.264,.399,1.415],[5.31,.399,1.415],[5.535,.379,1.235],
    [5.55,.376,1.243],[5.746,.368,1.052]])
  coping([[9.603,.368,1.052],[9.617,.399,1.104],[9.673,.399,1.104],[10.68,.379,.012],[10.694,.378,.001]])
  for(let i=1;i<=4;i++){
    f.box(0,9.679+.199*i,1.102-.216*i,.798,.036,.048,weather,0,0,.748)
  }
}

function tie(f,x,y){
  const g=carving(f,{x,y,colour:'#302f30',range:380})
  for(let i=0;i<4;i++){
    const arm=g.child(0,0,0,1,i*pi/2)
    arm.slab([[-.043,.011],[-.039,.096],[-.077,.141],[-.085,.169],[-.062,.198],
      [-.023,.197],[0,.228],[.023,.197],[.062,.198],[.085,.169],[.077,.141],[.039,.096],[.043,.011]],-.008,.048,.008)
  }
  g.block(0,0,.019,.128,.128,.059,.015)
  g.child(0,0,.078,1,pi/4,.82).block(0,0,0,.066,.066,.048,.007)
}

// A single dark setback behind the louvres. Trace each inner branch
// from the Y to its meeting with the enclosing arch. The open spandrel
// above the fork is also visible up Queen Street.
function belfry(host){
  const sill=16.202,head=19.228,spring=18.167
  host.opening({id:'belfry',kind:'tracery',x:0,y:(sill+head)/2,width:2.236,
    height:head-sill,rise:head-spring,lights:2,bars:0,pattern:'y'},()=>{
    const f=retain(host,'belfry',380)
    const cut=(radius,rise)=>openingContour({width:radius*2,sill,head:spring+rise,rise,pointed:true,steps:20})
    const layers=[[0,.951,.971],[.051,.906,.92],[.092,.873,.915],[.133,.869,.912],
      [.155,.81,.842],[.201,.778,.814],[.234,.778,.814],[.316,.753,.797],[.682,.753,.797]]
    wallOpening(f,{width:2.236,base:sill,top:head,depth:leaf,
      layers:layers.map(([depth,r,h])=>({depth,cut:cut(r,h)})),
      front:ashlar,lining:dress,blindColour:new Color('#211f21')})
    const draw=mouldings(f,800)
    section(archPath(0,spring,.996,1.031,true,23),[[-.037,-.01],[-.034,.039],[.006,.092],
      [.046,.097],[.058,.091],[.077,.054],[.093,.042],[.104,-.016]],(...p)=>draw(shadow,...p))
    for(const k of sides){
      f.ball(k*1.019,spring-.011,.061,.071,.056,.051,weather)
      for(let j=0;j<5;j++)f.box(k*1.097,16.34+j*.404,-.01,.186,.234,.026,ashlar)
      for(const v of [16.504,17.165,17.829]){
        f.box(k*.39,v,-.324,.706,.322,.067,'#503f37',0,0,.516)
        f.box(k*.39,v+.135,-.244,.703,.038,.047,'#6a5043')
      }
      const fork=samples(14,t=>[k*(.4*t*t+.008*t),18.063+1.026*t-.217*t*t])
      section(fork,[[-.065,-.327],[-.065,-.191],[-.021,-.122],[.021,-.122],
        [.065,-.191],[.065,-.327]],(...p)=>draw(edge,...p))
    }
    f.box(0,17.151,-.258,.131,1.898,.161,stone)
    f.box(0,17.151,-.141,.103,1.898,.103,pale,pi/4)
    f.box(0,sill+.03,-.101,1.954,.102,.598,ashlar,0,0,.096)
  })
}

function lancet(host){
  const sill=11.152,head=12.867
  host.opening({id:'lancet',kind:'pointed',x:0,y:(sill+head)/2,width:.748,height:head-sill,rise:.39,lights:1,bars:0},()=>{
    const f=retain(host,'lancet')
    wallOpening(f,{width:.748,base:sill,top:head,depth:leaf,front:ashlar,lining:dress,
      layers:[[0,.486,.34],[.06,.428,.296],[.139,.325,.231],[.243,.302,.225]].map(([depth,width,rise])=>({
        depth,cut:openingContour({width,sill:sill+.081,head:12.412+rise,rise,pointed:true})})),
      blindColour:new Color('#556066')})
    const draw=mouldings(f,380)
    section(archPath(0,12.412,.305,.398,true),[[-.036,-.014],[-.028,.051],[.026,.08],[.068,-.009]],(...p)=>draw(dress,...p))
    f.box(0,sill+.018,0,.784,.105,.214,stone)
    for(const k of sides)for(let i=0;i<12;i++){
      const y=sill+.084+i*.124,a=Math.min(.235,y-sill-.082),b=Math.min(.235,12.416-y)
      f.beam(-k*.149*a/.235,y-a,-.226,k*.149*b/.235,y+b,-.226,.009,iron)
    }
    f.box(0,12.118,-.216,.301,.029,.029,iron)
  })
}

// POX0101496 and Frith 71997 both have a pointed outer order. Street
// View Aug 2024 (320.25,325.00) shows the recessed shafts and roll
// mouldings behind it. Timber leaves and their ironwork inferred.
function doorway(host){
  const f=retain(host,'east-door'),spring=2.133,h=3.95,w=3.432
  host.part('east-door',{kind:'door',width:w,height:h,x:0,y:h/2})
  host.aperture({width:w,base:0,top:h,part:'east-door'})
  const layers=[[0,1.639,1.781],[.132,1.427,1.533],[.161,1.41,1.517],[.188,1.351,1.471],
    [.254,1.322,1.424],[.289,1.253,1.362],[.315,1.197,1.305],[.416,1.08,1.185],
    [.468,.961,1.11],[.563,.824,1.019],[.693,.802,1.003]]
  wallOpening(f,{width:w,base:0,top:h,depth:leaf,front:ashlar,lining:dress,
    layers:layers.map(([depth,r,rise])=>({depth,cut:openingContour({sill:0,width:2*r,head:spring+rise,rise,pointed:true,steps:21})})),
    blindColour:new Color('#38271e')})
  const draw=mouldings(f,640)
  for(const [radius,rise,z] of [[1.258,1.368,-.24],[1.118,1.229,-.328],[.977,1.121,-.409],[.86,1.018,-.503]]){
    section(archPath(0,spring,radius,rise,true,24),[[-.069,z-.082],[-.064,z-.021],[-.049,z+.006],
      [-.021,z+.033],[.017,z+.033],[.043,z+.012],[.063,z-.019],[.067,z-.082]],(...p)=>draw(edge,...p))
    for(const k of sides){
      const x=k*radius
      revolve(f,dress,[[.018,.104],[.418,.104],[.469,.111],[.487,.108],[.499,.091],[.532,.072],
        [.566,.071],[.582,.056],[1.946,.056],[1.961,.073],[1.98,.073],[1.996,.062],
        [2.038,.074],[2.073,.101],[2.101,.109],[2.116,.095],[2.146,.117]],
        {x,z:z-.032,steps:14,creases:[1,3,6,7,8,9,11,14],range:380,caps:true})
    }
  }
  const p=carving(f,{colour:'#5a3929',range:380})
  const outline=archPath(0,spring,.79,.994,true,24)
  p.slab([[-.79,.069],...outline,[.79,.069]],-.693,.067)
  const points=outline.slice(24)
  function height(u){
    const j=points.findIndex(([x])=>x>=u)
    const [a,b]=points[j-1],[c,d]=points[j]
    return b+(u-a)*(d-b)/(c-a)
  }
  for(const k of sides){
    f.box(k*1.092,2.128,-.372,.672,.058,.478,pale)
    f.box(k*1.158,.23,-.394,.686,.482,.503,ashlar)
    for(let i=0;i<5;i++){
      const a=.007+i*.156,b=a+.151
      p.tint(i%2?'#674331':'#60402e').slab([[a*k,.082],[a*k,height(a)],[b*k,height(b)],[b*k,.082]],-.627,.038,.006)
    }
    const strap=p.tint('#292526')
    for(const y of [.479,1.755]){
      strap.block(k*.438,y,-.593,.692,.055,.028,.006)
      for(const m of sides)strap.tube([[k*.444,y,-.572],[k*.329,y+.041*m,-.572],
        [k*.247,y+.112*m,-.574],[k*.152,y+.118*m,-.576],[k*.137,y+.082*m,-.576]],.013)
      for(let j=0;j<5;j++)f.ball(k*(.128+.145*j),y,-.558,.014,.014,.012,iron)
    }
    strap.block(k*.115,1.116,-.591,.106,.171,.031,.01)
    strap.tube(samples(18,a=>[k*.115+.057*Math.sin(2*pi*a),1.075+.069*Math.cos(2*pi*a),-.53],true),.01,{loop:true})
    f.ball(k*.115,1.139,-.541,.027,.026,.038,'#947044')
  }
  f.box(0,.006,-.147,1.678,.146,1.212,weather)
}

function bellString(t,y){
  const rings=[[-.11,-.005],[-.058,.058],[-.046,.099],[-.023,.104],
    [-.014,.127],[.051,.127],[.09,-.005]].map(([v,d])=>{
      const x=r+d,h=y+v
      return [[-x,h,x],[x,h,x],[x,h,-x],[-x,h,-x]]
    })
  for(let i=1;i<rings.length;i++)loft(t,i>4?dress:shadow,[rings[i-1],rings[i]],{range:800,smooth:false})
}

function wallFace(t,model,j){
  const a=j*pi/2,plane=face(t,r*Math.sin(a),r*Math.cos(a),a)
  const width=j%2?2*r:2*(r-leaf)
  const f=model.elevation(['south','east','north','west'][j],plane,{width})
  f.cut=facade(f,width,top,base,wall,leaf)
  belfry(f)
  const h=retain(f,'masonry')
  for(const k of sides){
    // An alternating quoin bond widens above Jackson's new buttresses.
    for(let i=0;i<42;i++){
      const v=10.774+i*.247,w=i%2?.22:.411
      h.box(k*(r-w/2),v,.004,w,.241,.026,ashlar)
    }
    for(const [y,x] of [[5.83,2.059],[10.498,2.048],[14.92,1.808],[18.041,1.944]])tie(f,k*x,y)
    if(j===1||j===0&&k>0)buttress(f,k*2.819)
  }
  if(j===1){
    doorway(f)
    carfaxClock(f)
  }else if(j===0){
    lancet(f)
    // The short return of the earlier roof line on the south wall
    // is visible between the lowest two pairs of tie plates.
    h.box(0,6.191,.034,6.394,.128,.162,weather)
    h.box(0,6.255,.039,6.397,.047,.184,stone)
    h.box(.057,7.407,.045,.373,2.357,.184,ashlar)
    h.box(.057,6.901,.115,.431,.319,.201,stone)
    h.box(1.352,8.592,.029,2.963,.143,.176,weather)
  }else if(j===3)lancet(f)
}

// Taunt POX0103553. Continue the beds past the arch and stop under
// the return of East's shop. The three cuts at the front are the back
// of the public flags projected from the Queen Street and Cornmarket
// profiles. The change of direction west of the tower is conspicuous.
function forecourt(t){
  const data=[]
  const route=[t.survey(-4.19,8.292),t.survey(5.283,2.952),t.survey(16.4,-1.355)]
  const joint=(x,z)=>[x,groundLevel(t,x,z)+.09,z]
  function bed(left,right,north,south,count,skew=()=>0){
    const span=(right-left)/count
    for(let i=0;i<count;i++){
      const a=left+i*span,b=a+span,x=(a+b)/2
      const lo=north,low=north,hi=south(a),high=south(b)
      const length=(hi+high-lo-low)/2,rows=Math.max(1,Math.round(length/.843))
      const n=(i%2&&rows>2)?.5:0
      let v=lo,w=low
      for(let j=0;j<rows+n;j++){
        const u=Math.min(1,(j+1-n)/rows)
        const V=lo+(hi-lo)*u,W=low+(high-low)*u
        const l=a+skew(a,v),L=a+skew(a,V),h=b+skew(b,w),H=b+skew(b,W)
        data.push(...joint(l,v),...joint(h,w),...joint(H,W),...joint(L,V),(i*5+j*3)%flags.length)
        const X=(l+L+h+H)/4,z=(v+w+V+W)/4
        layFlag(...world(...t.survey(X,z)),t.yaw-angle,(h+H-l-L)/2,(V+W-v-w)/2,0,route)
        v=V;w=W
      }
    }
  }
  const west=x=>7.588+.537*(1.399-x)
  const middle=x=>5.179+.338*(8.566-x)
  const east=x=>5.179+.228*(8.566-x)
  bed(-4.67,1.399,r,west,6,(x,z)=>x< -4.6?.053*(z-r):0)
  bed(1.399,2.372,r,middle,1)
  bed(2.372,3.27,4.705,middle,1)
  bed(r,4.705,-2.368,()=>2.368,2)
  bed(3.27,4.705,3.27,middle,1)
  // Leave the three spur feet dry. The middle two runs carry on
  // through the arch between the open leaves.
  bed(4.705,5.143,-3.288,middle,1)
  bed(5.143,5.563,-3.84,middle,1)
  bed(5.563,7.726,-5.288,middle,2)
  bed(7.726,8.151,-3.84,middle,1)
  bed(8.151,8.801,-3.288,east,1)
  bed(8.801,9.344,-3.84,east,1)
  bed(9.344,14.6,-3.465,east,5)
  bed(14.6,15.688,-3.214,east,1)
  bed(15.688,17.185,-3.465,east,1,(x,z)=>x>17?.0757*(z-3.147):0)
  const mesh=new Mesh(cutPaving(new Float32Array(data)),pavingPaint)
  mesh.receiveShadow=true
  t.add(mesh)
}

// Five merlons face the High. Give each corner one through stone,
// with an uninterrupted coping over both returns.
function crown(t){
  const deck=retain(t,'lead-roof',380)
  deck.box(0,21.308,0,5.896,.365,5.896,lead)
  for(let j=-4;j<=4;j++)deck.cyl(.603*j,21.494,0,.023,.023,5.783,lead,8,0,pi/2)
  for(let i=0;i<4;i++){
    const a=i*pi/2
    const f=retain(face(t,r*Math.sin(a),r*Math.cos(a),a),'parapet',800)
    const width=2*r-(i%2?0:.904)
    f.box(0,21.486,-.177,width,.658,.454,ashlar)
    f.box(0,21.83,-.176,width+.002,.071,.486,weather)
    f.box(0,21.895,-.176,width+.002,.062,.507,stone)
    for(let j=-2;j<=2;j++){
      const x=j*1.392
      if(i%2&&Math.abs(j)===2)continue
      f.box(x,22.193,-.177,.902,.548,.452,ashlar)
      f.box(x,22.468,-.177,.933,.048,.486,stone)
      f.box(x,22.551,-.177,.954,.129,.502,weather)
      if(Math.abs(j)===2){
        f.box(j*1.506,22.193,-.641,.454,.548,.476,ashlar)
        f.box(j*1.506,22.468,-.651,.486,.048,.475,stone)
        f.box(j*1.506,22.551,-.654,.502,.129,.481,weather)
      }
    }
    for(const x of [-1.475,0,1.475]){
      const g=carving(f,{x,y:20.998,z:.14,size:.416,colour:'#94816a',range:380})
      g.block(0,0,-.42,.658,.67,.524,.067)
      beastHead(g)
    }
    if(i!==1)gargoyle(face(f,r-.046,-.061,pi/4),{y:21.083,size:.489,length:1.136,colour:weather,range:380})
  }
  // POX0101496 shows a cross-tree halfway up the staff and a bare
  // flagstaff on the higher stair. Shape of the gilt vane inferred.
  const f=retain(face(t,0,0,pi/2),'weathercock',800)
  f.box(0,21.568,0,.586,.199,.586,lead)
  f.cyl(0,22.895,0,.029,.077,2.485,iron,12)
  for(const h of [21.701,22.854,23.647,23.852,24.076])f.ball(0,h,0,.071,.074,.071,iron)
  for(const a of [0,pi/2])f.box(0,23.588,0,1.368,.036,.041,iron,a)
  for(const k of sides){
    f.beam(k*.595,21.488,0,0,22.594,0,.036,iron)
    f.beam(0,21.488,k*.595,0,22.594,0,.036,iron)
  }
  const cock=carving(f,{y:24.088,colour:gilt,range:800})
  cock.slab([[-.015,-.018],[-.06,.097],[-.178,.159],[-.216,.254],[-.249,.38],[-.332,.39],
    [-.252,.431],[-.263,.497],[-.212,.474],[-.175,.522],[-.161,.473],[-.103,.485],
    [-.127,.4],[-.098,.29],[.081,.267],[.22,.326],[.17,.152],[.012,.104],[.027,-.018]],-.021,.042,.008)
  cock.oval(.007,.19,.014,.115,.058,.032)
  for(let i=0;i<3;i++)cock.tube([[.102,.18,0],[.164,.354+i*.027,0],[.286,.39+i*.029,0],
    [.369+i*.043,.342,0],[.411+i*.043,.201-i*.055,0]],.022,{scale:t=>1-.798*t})
}

function vice(t,model){
  const s=face(t,1.98,-3.96),flat=1.247,width=2*flat*Math.tan(pi/8)
  const shaft=retain(s,'stair-turret',800)
  shaft.cyl(0,11.497,0,1.193,1.193,24.614,weather,8,0,0,pi/8)
  s.block(0,0,2*flat,2*flat)
  // The east slits are a storey apart in the photographs. Put the
  // unseen northern lights two treads higher round the turn.
  for(let i=0;i<8;i++){
    const a=i*pi/4
    const f=model.elevation('stair-'+i,face(s,flat*Math.sin(a),flat*Math.cos(a),a),
      {width,top:24.088,wall:ashlar})
    f.cut=facade(f,width,24.088,base,ashlar,.186)
    const g=retain(f,'vice')
    if(i===2||i===4){
      for(const [j,h] of [5.275,9.078,12.689,15.782,18.622,21.805].entries()){
        const y=h+(i===4?.423:0)
        f.opening({id:'slit-'+j,x:0,y,width:.191,height:.595,kind:'square',lights:1,bars:0},()=>{
          g.box(0,y,-.161,.191,.596,.047,dark)
          g.box(0,y-.305,.008,.312,.057,.07,stone)
        })
      }
    }
    if(i===4){
      // Oxford History, Peace Stone. Compare peace_carfax.jpg.
      g.box(0,3.267,.021,.705,.619,.063,stone)
      for(const [y,text,height] of [[3.407,'PEACE',.108],[3.32,'WAS PROCLAIMED',.049],
        [3.216,'IN THE CITY OF',.049],[3.098,'OXFORD',.092],[3.017,'1814',.064]])
        inscription(f,{y,z:.052,text,height,colour:'#756551'})
    }
    g.box(0,24.252,-.132,.619,.335,.367,ashlar)
    g.box(0,24.466,-.133,.658,.101,.413,weather)
  }
  for(const h of [16.083,20.983,23.569,24.047]){
    revolve(shaft,dress,[[h-.084,1.345],[h-.013,1.413],[h+.051,1.417],[h+.087,1.349]],
      {steps:8,start:pi/8,faceted:true,creases:[1,2],range:800})
  }
  shaft.cyl(0,24.064,0,1.338,1.338,.069,lead,8,0,0,pi/8)
  shaft.cyl(0,27.104,0,.035,.058,6.086,'#baab8e',12)
  shaft.ball(0,30.166,0,.074,.071,.074,gilt)
  shaft.cyl(.087,27.108,0,.006,.006,6.051,'#766751',6)
  shaft.beam(0,30.117,0,.089,30.117,0,.019,iron)
}

// Post-demolition OS City plate, EA 1 m DSM–DTM 21.4–22.2 m over
// the lead, 24.5 at the stair. Earth L21 at (317,315) W and NNW.
// The later plan and modern survey differ by about a metre here.
export function carfax(){
  const t=site(0,0,...towerSite,-towerYaw)
  const model=building(face(t,r,0,pi/2),{id:'carfax/tower',period:1908,width:2*r,depth:2*r,
    eaves:top,base,wall,source:'OS City, POX0101496, POX0066163, POX0103509, POX0106136. Oxford History, St Martin’s. Street View Aug 2024.',
    inferred:'Rear, roof deck, woodwork, figure colours and moulding sections.'})
  t.box(0,(top+base)/2,0,2*(r-leaf),top-base,2*(r-leaf),wall)
  t.block(0,0,2*r,2*r)
  for(let i=0;i<4;i++)wallFace(t,model,i)
  for(const y of [16.083,20.97])bellString(t,y)
  crown(t)
  vice(t,model)
  carfaxGateway()
  forecourt(t)
  carfaxLamp()
}
