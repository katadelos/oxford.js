// Chequers gateway and Nos 131–132 High Street, 1911. Taunt
// HT13875 (also POX0102040), Mileways Act frontage widths in Oxford
// History, NHLE 1186736 and 1047261. OA 131 High Street, 18 Oct 2023
// figs 8–9, §§3.1.5–3.1.20 and Oliver 2261/03 (23/00413/LBC).
// The overhanging house on the west carries three windows across
// the shop and passage. The stair of the eastern house reaches over
// the way further in, ending in a pair of staggered rear elevations.
import {placed} from '../../core/placement.js'
import {face,pi,sides,run,brickHead} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {samples,loft} from '../../architecture/geometry/surfaces.js'
import {timber,brace} from '../../architecture/craft/timber.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {bayFrame} from '../../architecture/craft/bayFrame.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {downpipe,gutter} from '../../architecture/roofs/rainwater.js'
import {gasLantern} from '../../architecture/lampStandards.js'
import {payne,drugs} from './chequersShop.js'

const lime=material('render','#ded2b8'),plaster=material('render','#efe5cf')
const black=material('paint','#2d2a26'),cream=material('paint','#e8d9b6'),oak=material('wood','#473024')
const pale=material('ashlar','#c4ad89'),iron=material('iron','#312d28')
const brown=material('brick','#8d4f39'),lead=material('lead','#696b70')
const source='Taunt POX0102040 (HT13875), 1911. Oxford History, High Street, 131, 131A, 132. NHLE 1186736 and 1047261. Oxford Archaeology 131 High Street figs 8–9 (2023).'
const passageW=Math.hypot(1.956,.326),passageH=2.977,jetty=5.272
const crown=profile(-.009).projection(.057).astragal(.01).fillet(.023).ovolo(.046,.053)
  .projection(.012).fillet(.019).cymaRecta(.072,.063).drip(.022,.011).fillet(.049).weather(.183,.029).points
const beam=profile(-.006).projection(.036).ovolo(.022,.021).fillet(.012).astragal(.009)
  .projection(.019).cavetto(.029,.034).fillet(.039).weather(.095,.021).points
function rail(f,w,y,d,colour,section=crown){
  runMoulding(f,{path:[[-w/2,y,d],[w/2,y,d]],section,colour,returns:[d,d]})
}

function sash(f,id,x,y,w,h,dark=false,rows=4){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:3,rows,trim:cream,sill:pale})
  const trim=dark?black:cream
  for(const k of sides){
    f.box(x+k*(w/2+.028),y,.022,.07,h+.131,.08,trim)
    f.box(x+k*(w/2+.045),y,.068,.021,h+.128,.022,cream)
  }
  f.box(x,y+h/2+.044,.019,w+.196,.086,.107,trim)
  f.box(x,y+h/2+.101,.031,w+.212,.028,.142,trim)
  f.box(x,y-h/2-.039,.058,w+.267,.087,.241,pale,0,0,.049)
  f.box(x,y-h/2-.078,.132,w+.246,.022,.079,pale)
}

function pharmacy(model,s,w,{wall,eaves:h,depth:d}){
  const width=w+passageW,x=-passageW/2
  const skin=model.elevation('front',face(s,x,.511),{width,skin:true,base:jetty})
  s.box(0,(jetty+4.41)/2,-d/2,w,jetty-4.41,d,wall)
  // Only the street parapet rises above the hips. The plaster core
  // clears the valley and both short side falls at the stair abutment.
  const seat=h-.304
  s.box(x,(seat+jetty)/2,-3.175,width,seat-jetty,7.062,wall)
  s.box(0,(seat+jetty)/2,-(d+6.706)/2,w,seat-jetty,d-6.706,wall)
  s.box(x,seat+.012,-6.445,width,.048,.532,lead)
  s.box(x,seat+.014,.275,width,.047,.335,lead)
  // Two window sizes, offset relative to the ground-floor shop.
  // Graham POX0411441, July 2026 view from (401,305).
  for(let i=0;i<3;i++){
    const a=.176+(i-1)*2.431
    sash(skin,'upper-'+i,a,7.499,1.187,2.047)
    sash(skin,'loft-'+i,a,10.061,1.114,1.182,false,3)
  }
  rail(skin,width,h-.514,.069,cream)
  skin.box(0,h-.083,-.036,width,.382,.347,wall)
  skin.box(0,h+.132,-.015,width+.037,.067,.455,lead)
  for(const k of sides)skin.box(k*(width/2-.049),8.256,.035,.098,5.979,.082,cream)
  const a=-width/2+2.046
  downpipe(skin,{path:[[a,h-.205,.127],[a,h-.409,.201],[a,h-.68,.098],
    [a,jetty-.066,.098],[a,jetty-.206,-.389],[a,jetty-.259,-.421],[a,jetty-.286,-.557]],head:false,radius:.051})
  s.box(x,jetty-.061,.195,width,.122,.63,plaster)
  for(let j=0;j<17;j++)s.box(x+(j-8)*width/17,jetty-.127,.207,.021,.016,.607,cream)
  s.box(-w/2-.148,4.484,.043,.53,1.434,.196,wall)
  s.box(0,4.046,-.545,w,.786,1.051,oak)
  const shaft=roofStack(s,{x:w/2-.449,z:-3.014,yaw:pi/2,width:1.33,flues:3,depth:.683,
    base:h-.87,shoulder:h-.278,sill:h+.731,top:h+1.555,colour:reliefColour(brown)})
  roofPlanes(s,{wings:[
    {x,z:-3.037,width:width+.153,depth:6.528,y:h-.26,rise:1.643,hip:3.264},
    {z:-7.248,width:w+.132,depth:2.492,y:h-.261,rise:.677,hip:1.246}],
    openings:[shaft],thickness:.096,colour:material('slate','#555458')})
  s.flue(w/2-.449,h+2.494,-3.014)
  drugs(model.elevation('shop',s,{top:jetty}),w)
}

function silversmith(model,s,w,{wall,eaves:h,depth:d}){
  const half=w/2
  const f=model.elevation('front',s,{skin:true,base:3.507})
  const c=3.944,step=1.93
  s.box(0,3.274,-.582,w,.477,1.174,wall)
  s.box(.08,(h+3.507)/2,-(d-step)/2,w-.16,h-3.507,d-step-.32,wall)
  // Ground floor beneath the shorter of the two south rooms.
  s.box(-.073,1.431,-d+.966,w-.174,4.151,1.932,brown)
  s.box(half-.08,3.242,-(d-step)/2,.16,.53,d-step,wall)
  s.box(half-.08,3.242,-d+step/2,.16,.53,step,brown)
  const tail=model.elevation('rear',face(s,0,-d+step,pi),{skin:true,base:3.507})
  // The deeper stair wing continues behind 132. The western edge of
  // this return is held to the existing party wall with the inn.
  const q=face(s,half+passageW/2,-d,pi)
  const stair=model.elevation('rear-stair',q,{width:passageW,skin:true,base:3.066})
  q.box(0,(h+3.066)/2,-(d-6.703+.16)/2,passageW,h-3.066,d-6.703-.16,wall)
  for(let i=0;i<3;i++){
    const y=[5.427,8.544,11.502][i],height=[1.926,1.812,1.559][i]
    sash(tail,'south-'+i,.205,y,1.135,height)
    sash(stair,'return-'+i,0,y-.133,.973,height)
  }
  for(const g of [tail,stair]){
    gutter(g,{path:[[-g.w/2,h-.04,.112],[g.w/2,h-.04,.112]]})
    rail(g,g.w,h-.212,.025,cream,beam)
  }
  const side=model.elevation('east',face(s,-half,-(d-step)/2,-pi/2),
    {width:d-step,base:3.512,skin:true,wall:brown})
  sash(side,'side-light',-.821,11.457,1.102,1.617)
  // Carry the return to Carter's on its own skew. Close the valley
  // at first-floor height and bring the red brick up above it.
  const edge=x=>-half-x*.05339
  const join=t=>[[-half+.014,-.69,-t],[edge(t)-.01,-.69,-t],
    [edge(t)-.01,7.033,-t],[-half+.014,7.033,-t]]
  loft(s,reliefColour(brown),[join(.001),join(d)],{smooth:false,caps:true})
  for(const y of [6.95,10.063])rail(f,w,y,.061,black,beam)
  // OA §§3.1.2–6, 3.2.5. Board the three panels under each
  // tier. Each post returns on the mitre between neighbouring sashes.
  const tiers=[{y:5.555,height:2.194,apron:{base:3.663,wall:cream}},
    {y:8.891,height:2.123,apron:{base:7.228,wall:cream}}]
  f.bay({id:'cant',base:3.639,top:10.171,projection:.643,width:2.965,frontWidth:1.287,
    lights:1,returnLights:1,columns:3,returnColumns:2,rows:4,mullion:.104,
    trim:cream,surround:black,tiers,courses:[7.087],
    compose:bay=>bayFrame(f,bay,{post:.127,trim:black,fillet:cream,apron:cream,lining:wall,
      tiers:tiers.map(t=>({base:t.apron.base,sill:t.y-t.height/2,head:t.y+t.height/2}))})})
  sash(f,'third',0,11.806,1.116,1.677,true)
  f.box(0,h+.312,-.023,w,.701,.295,wall)
  f.box(0,h+.686,-.043,w+.092,.068,.359,lead)
  rail(f,w,h-.169,.101,black)
  for(let i=0;i<21;i++)f.box((i-10)*.211,h+.143,.099,.079,.123,.13,cream)
  // North and south hips, flat stair roof and raised glazed light.
  // OA §§3.1.8, 19–21. Keep the paired roofs on one wall
  // plate. The two stacks are flush to the brickwork. The short
  // shaft belongs to the lead deck, not the neighbouring hip.
  const cuts=[]
  for(const [x,z,n] of [[-half+.323,-3.759,4],[-half+.323,-9.381,5],[half+.39,-11.246,2]]){
    cuts.push(roofStack(s,{x,z,width:n*.399,depth:.646,flues:n,base:h-.763,shoulder:h-.102,
      yaw:pi/2,sill:h+.687,top:h+1.559,colour:reliefColour(brown)}))
    s.flue(x,h+2.493,z)
  }
  const shaft=cuts.pop()
  roofPlanes(s,{wings:[{z:-3.568,y:h,width:6.92,depth:w+.105,rise:.995,yaw:pi/2,hip:2.2},
    {z:-9.327,y:h,width:4.598,depth:w+.089,rise:1.049,yaw:pi/2,hip:2.104}],
    thickness:.096,colour:material('slate','#4d5056'),openings:cuts})
  const centre=half+passageW/2,deck=-d+3.281,at=-d+4.621
  roofPlanes(s,{wings:[{x:centre,z:deck,width:passageW,depth:6.774,y:h+.071,rise:0}],
    thickness:.093,colour:lead,openings:[shaft,{plan:roofFootprint({x:centre,z:at,width:1.265,depth:1.516})}],
    profiles:{origin:[centre+.297,deck],spacing:.594,across:0,clearance:.027}}).rails.forEach(([a,b])=>{
      s.beam(...a,...b,.057,lead)
    })
  // Six lights in two shallow falls, the curb and the capped bars
  // returning onto the lead. Glazing pattern inferred.
  const roof=face(s,centre,at),glass=material('glass','#83949b')
  const slope=Math.atan2(.312,.704),length=Math.hypot(.312,.704)
  for(const k of sides){
    roof.box(k*.661,h+.195,0,.086,.39,1.637,black)
    roof.box(0,h+.195,k*.792,1.24,.39,.079,black)
    roof.gable(0,h+.39,k*.78,.081,.312,1.408,black,pi/2)
    for(let j=-1;j<=1;j++)
      roof.box(k*.352,h+.544,j*.536,length,.03,.531,glass,0,-k*slope)
    for(let j=0;j<=3;j++){
      const z=(j-1.5)*.536
      roof.beam(0,h+.702,z,k*.704,h+.39,z,.055,cream)
      roof.beam(0,h+.732,z,k*.704,h+.42,z,.026,lead)
    }
    roof.box(k*.707,h+.39,0,.043,.071,1.689,lead)
  }
  roof.box(0,h+.717,0,.086,.093,1.688,lead)
  payne(model.elevation('shop',s,{top:c}),w)
}

// Pair of stopped doorways in the west return (NHLE 1186736).
// Newsquest POX0470819, 1999, and ARC drawing 3047/PA02 (2021):
// short plastered nib, timber studs on a stone stool, the shallow
// head under the jetty. Lintel ornament and the divisions beyond
// the first doorway are an interpretation.
function oldFrame(p,x,rose){
  const w=.857,h=2.182,q=face(p,x,0)
  for(const k of sides){
    timber(q,[k*w/2,.148,.033],[k*w/2,h-.091,.033],{width:.145,depth:.109,colour:oak,chamfer:.014,stop:.128})
    q.box(k*(w/2-.061),(h+.182)/2,.087,.023,h-.204,.041,black)
    for(const a of [.272,2.072,2.189])q.cyl(k*w/2,a,.095,.013,.013,.016,black,10,0,pi/2)
  }
  timber(q,[-w/2-.078,h,.027],[w/2+.078,h,.027],{width:.183,depth:.131,colour:oak,chamfer:.014,stop:.123})
  q.box(0,.198,.042,w,.113,.085,oak)
  for(const k of sides){
    brace(q,[k*.379,1.907,.049],[k*.345,2.039,.049],[k*.175,2.103,.049],
      {width:.077,depth:.091,colour:oak})
    if(!rose)continue
    const u=k*.249
    for(let j=0;j<5;j++){
      const a=j*2*pi/5
      q.ball(u+.038*Math.sin(a),h+.039*Math.cos(a),.092,.028,.027,.021,oak)
      q.ball(u+.026*Math.sin(a),h+.026*Math.cos(a),.105,.014,.013,.013,black)
    }
    q.ball(u,h,.114,.018,.018,.014,oak)
  }
  for(const u of [-.287,0,.286])q.box(u,2.582,.009,.089,.654,.083,black)
}

function west(p){
  p.box(0,.038,.017,p.w,.406,.045,material('render','#897458'))
  for(let i=0;i<11;i++){
    const span=p.w/11
    p.box((i-5)*span,.038,.047,span-.007,.404,.022,pale)
  }
  p.box(0,.244,.029,p.w,.048,.062,oak)
  const at=d=>p.w/2-d
  for(const [a,b,n] of [[1.296,1.712,2],[2.721,5.444,9],[6.453,8.48,7]]){
    for(let i=0;i<=n;i++){
      const x=at(a+i*(b-a)/n)
      timber(p,[x,.343,.023],[x,2.807,.023],{width:.108,depth:.083,colour:black,chamfer:.006,stop:.074})
      p.box(x-.048,1.581,.059,.013,2.644,.022,oak)
      for(const h of [.345,2.766])p.cyl(x,h,.071,.012,.012,.013,oak,10,0,pi/2)
    }
  }
  for(const y of [.291,2.865])p.box(at(4.854),y,.042,7.254,.116,.096,oak)
  oldFrame(p,at(2.216),false)
  oldFrame(p,at(5.949),true)
  const a=at(7.692)
  for(const y of [.679,1.419,2.196]){
    p.box(a,y,.062,.357,.028,.103,iron)
    for(const k of sides)p.ball(a+.118*k,y,.122,.009,.011,.012,iron)
  }
  downpipe(p,{head:false,path:[[a,passageH,.127],[a,.14,.127],[a,.076,.145],[a,.036,.207]],
    radius:.043,colour:lead})
}

// The winder stair of No. 131 starts here. Beyond its door the
// short sash in the dark brick return appears in Crawley POX0105563.
function east(p){
  const x=7.931-p.w/2,q=face(p,x,0)
  p.aperture({x,width:1.137,base:-.14,top:2.568,part:'stair-door'})
  p.part('stair-door',{kind:'door',x,y:1.284,width:1.137,height:2.568})
  q.box(0,1.216,-.117,1.136,2.704,.084,black)
  q.box(0,.031,.006,1.161,.183,.277,pale)
  q.box(0,.133,-.008,.973,.022,.178,oak)
  for(const k of sides){
    q.box(.523*k,1.312,-.027,.114,2.478,.264,black)
    q.box(.537*k,1.302,.103,.083,2.463,.033,oak)
    q.box(.467*k,1.304,.086,.023,2.468,.029,oak)
    for(const [y,h] of [[.612,.676],[1.589,1.015]]){
      const a=.211*k
      q.box(a,y,-.058,.369,h,.052,oak)
      for(const j of sides){
        q.box(a+j*.176,y,-.029,.031,h,.026,black)
        q.box(a,y+j*(h/2-.012),-.029,.338,.024,.026,black)
      }
    }
    for(let i=1;i<3;i++)q.cyl(.46*k,.14+i*.691,-.019,.011,.011,.118,iron,10)
  }
  for(const y of [2.183,2.511])q.box(0,y,.022,1.156,.076,.184,black)
  q.box(0,2.353,-.059,.947,.265,.021,material('glass','#4d5150'))
  for(let j=-1;j<=1;j++)q.box(.232*j,2.353,-.029,.019,.262,.047,oak)
  rail(q,1.2,2.55,.051,oak,beam)
  q.box(.328,.977,-.021,.069,.176,.094,iron)
  q.ball(.328,1.022,.046,.042,.043,.052,'#c59a4d')
  p.opening({id:'stair-light',x:11.518-p.w/2,y:1.605,width:.755,height:1.369,kind:'sash',lights:2,rows:4,trim:black})
  brickHead(p,11.518-p.w/2,2.29,.755)
  brickHead(p,x,2.667,1.137)
  bondRun([{f:p,left:1.373-p.w/2}],{pattern:['AB','aBa'],palette:{a:'#8e5842',b:brown},
    mortar:'#826851',beds:Array.from({length:21},(_,i)=>-.304+.152*i)})
  p.box(.644-p.w/2,1.362,.017,1.31,3.097,.043,black)
  for(let i=0;i<10;i++)p.box(.068+i*.129-p.w/2,1.341,.043,.011,3.044,.015,oak)
}

function portal(model,f,w,d){
  const h=passageH
  const front=model.elevation('front',f,{base:h,top:jetty})
  front.part('way',{kind:'passage',x:0,z:-d/2,y:1.227,width:w,height:2.454,clearance:2.367,depth:d})
  f.footprint(0,-d/2,w,d)
  f.box(0,h+.048,-d/2,w+.044,.096,d,plaster)
  f.box(0,(jetty+h)/2,-3.351,w,jetty-h-.011,6.702,lime)
  f.box(0,2.734,-.156,w,.488,.314,black)
  f.box(0,2.482,-.121,w,.064,.271,oak)
  rail(f,w,2.506,.015,black,beam)
  f.box(0,2.992,-.013,w,.099,.074,oak)
  for(const k of sides){
    f.box(k*(w/2-.027),1.243,.013,.061,2.568,.167,black)
    f.box(k*(w/2-.048),.213,.018,.108,.434,.191,oak)
    f.box(k*(w/2-.034),2.396,.018,.134,.121,.233,oak)
  }
  // Triple bressummer, one head to either side of the stairwell.
  for(const t of [1.301,3.97,6.659,6.808,6.957,8.473,10.919,d-.132]){
    const a=face(f,0,-t),rear=t>d-.22
    timber(a,[-w/2-.059,h-.091,0],[w/2+.059,h-.091,0],
      {width:.182,depth:.135,colour:oak,chamfer:.012,stop:.166})
    for(const k of sides){
      const u=face(a,0,0,k>0?0:pi)
      rail(u,w,h-.217,.043,oak,beam)
      if(rear){
        const line=samples(12,t=>[k*(w/2-.508*(1-t)),h-.188-.423*(1-Math.sqrt(1-t*t))])
        const hoop=z=>[...line.map(([x,y])=>[x,y,z]),[k*w/2,h-.102,z],[k*(w/2-.508),h-.103,z]]
        loft(a,reliefColour(oak),[hoop(-.096),hoop(.096)],{smooth:false,caps:true})
      }
      a.box(k*(w/2-.027),h-.194,0,.082,.118,.143,iron)
      for(const j of sides)a.ball(k*(w/2-.033),h-.213,j*.079,.011,.011,.01,iron)
    }
  }
  const r=model.elevation('west',face(f,w/2,-8.49/2,-pi/2),{width:8.49,base:-.64,top:h,skin:true,wall:plaster})
  const l=model.elevation('east',face(f,-w/2,-d/2,pi/2),{width:d,base:-.64,top:h,skin:true,wall:brown})
  west(r)
  east(l)
  for(const [p,x] of [[r,-.846],[l,3.315]]){
    p.box(x,2.148,.092,.117,.292,.036,iron)
    p.box(x,2.205,.201,.029,.041,.274,iron)
    p.beam(x,2.061,.11,x,2.202,.298,.021,iron)
    gasLantern(face(p,x,.299,pi/4),{y:2.49,h:.241,r:.139,base:.092,tint:'#ffe4b7'})
  }
  f.box(0,h+.055,-d+.023,w+.097,.133,.061,oak)
  // Straps return over the two heads flanking the stair wing.
  for(const z of [-6.806,-d+.132]){
    for(const k of sides){
      f.box(k*(w/2-.164),h-.092,z,.048,.202,.151,iron)
      f.box(k*(w/2-.164),h-.167,z+.082,.062,.042,.014,iron)
      f.cyl(k*(w/2-.164),h-.101,z+.078,.014,.014,.026,oak,16,0,pi/2)
    }
  }
}

export function chequersHead(frame,w,plot){
  const s=placed(frame,0,0,0,run(408.11,314.968,406.154,315.294).datum-frame.datum)
  const {shop,depth:d}=plot,way=!shop
  const model=building(s,{...plot,source,width:w,base:way?passageH:-.65,tenant:shop?.name,
    inferred:'Cover length and beam spacing. Colours, advertising lettering and goods. Rear levels approximated to adjoining houses.'})
  if(way)return portal(model,s,w,d)
  const drug=shop.trade==='drugs',k=drug?1:-1,head=drug?4.407:3.507
  const core=drug?d:d-1.932
  s.box(k*.08,(head-.616)/2,-(core+1.195)/2,w-.16,head+.616,core-1.195,plot.wall)
  s.block(0,-(d+1.194)/2,w,d-1.194)
  if(drug)pharmacy(model,s,w,plot)
  else silversmith(model,s,w,plot)
}
