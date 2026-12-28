import {face,run,sides,pi,pitch,stack,pediment,slate,oak,cream,iron,gilt} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {facingDepth} from '../core/facade.js'
import {block,elevation,cased,opening,sash,door} from '../districts/central/cornmarket.js'
import {retain} from '../core/placement.js'
import {flowerBox} from '../districts/central/cornmarketEastJoinery.js'
import {bocardo} from './bocardo.js'

const stone='#d6c4a5',light='#e6d8be',shade='#9b886d',green='#214039'
const paving='#a8997e',leadRoof='#565558'

// The planted ledges on the postcard sit in front of the French
// windows. The long gallery is a deeper iron floor. Collier's 1906
// photograph shows the bracket tails well below its perforated edge.
function clarendonRail(f,x,y,depth,w,full=false){
  const g=retain(face(f,x,0),'clarendon-gallery',380)
  g.box(0,y,depth/2,w,.108,depth+.082,iron)
  const h=full?.851:.414,n=Math.round(w/.202)
  const fronts=[[0,depth,w,0],...sides.map(k=>[k*w/2,depth/2,depth,k*pi/2])]
  for(const [a,z,l,yaw] of fronts){
    const rail=face(g,a,z,yaw),count=Math.round(l/.202)
    for(const level of [.068,h])rail.box(0,y+level,0,l+.032,.038,.053,iron)
    for(let i=0;i<=count;i++){
      const u=l*(i/count-.5),post=i%5===0
      rail.box(u,y+h/2,0,post?.046:.024,h,.035,iron)
      rail.ball(u,y+h+.029,0,.033,.058,.034,iron)
      if(!full||!i)continue
      for(const k of sides)rail.beam(u,y+.435,0,u-l/count/2,y+.435+k*.203,0,.021,iron)
      const v=u-l/count/2
      rail.box(v,y-.068,0,.106,.162,.047,iron)
      rail.cyl(v,y-.16,0,.042,.013,.087,iron,6)
    }
  }
  if(full){
    for(let j=0;j<=n;j+=5){
      const u=w*(j/n-.5)
      g.beam(u,y-.438,.047,u,y-.063,depth-.087,.053,iron)
      g.box(u,y-.24,.053,.076,.452,.106,iron)
    }
    for(let j=0;j<8;j++)flowerBox(f,w*((j+.5)/8-.5),y+.055,depth-.198,w/8-.159)
  }else flowerBox(f,x,y+.055,depth-.191,w-.167)
}

function coachShelter(entry){
  const r=retain(entry,'clarendon-shelter',380)
  for(const k of sides){
    const u=k*2.008,z=2.536
    r.cyl(u,1.707,z,.064,.089,3.754,iron,10)
    r.cyl(u,.355,z,.107,.176,1.071,iron,8)
    entry.obstacle(u,z,.29,.29)
    for(const [y,rad,h] of [[.166,.167,.122],[.521,.151,.072],[.86,.129,.145],[2.791,.116,.121],[2.94,.152,.143],[3.61,.143,.46],[3.834,.179,.074]])
      r.cyl(u,y,z,rad,rad,h,y===.521||y===2.791?gilt:iron,10)
    r.beam(u,2.734,z,u-k*.427,3.119,z,.049,iron)
    r.beam(u,2.734,z,u,3.119,z-.427,.049,iron)
    r.cyl(u,4.112,z,.229,.147,.516,{gas:cream},6)
    for(let j=0;j<6;j++){
      const a=j*pi/3,c=Math.cos(a),s=Math.sin(a)
      r.beam(u+s*.147,3.853,z+c*.147,u+s*.236,4.373,z+c*.236,.026,iron)
    }
    r.cyl(u,4.389,z,.282,.275,.071,iron,6)
    r.cyl(u,4.493,z,.065,.28,.171,iron,6)
    r.ball(u,4.617,z,.062,.093,.062,iron)
    r.box(k*2.121,3.353,1.352,.153,.496,2.743,green)
    entry.sign('CLARENDON HOTEL',k*2.214,3.331,1.366,2.56,.389,green,cream,k*pi/2)
    for(const y of [3.102,3.592])r.box(k*2.122,y,1.325,.211,.054,2.711,iron)
  }
  r.box(0,3.35,2.628,4.356,.521,.213,green)
  entry.sign('CLARENDON HOTEL',0,3.35,2.758,4.239,.422,green,cream)
  pitch(face(entry,0,1.357,pi/2),0,3.609,0,2.68,4.259,.602,leadRoof,green)
  pediment(face(r,0,2.631),0,3.627,4.192,.607,green)
  for(const k of sides){
    r.beam(0,4.179,2.881,k*1.858,3.674,2.881,.041,gilt)
    for(let j=1;j<15;j++)r.box(k*j*.143,4.325-j*.041,2.857,.071,.089,.181,iron)
  }
  for(let j=-3;j<=3;j++){
    const u=j*.547,y=4.135-Math.abs(u)*.284
    r.box(u,y,1.279,.071,.083,2.594,green)
    r.box(u,y+.115,1.334,.048,.037,2.763,iron)
  }
  for(const z of [.223,1.325,2.471]){
    r.box(0,3.618,z,4.097,.072,.084,green)
    r.box(0,3.89,z,.061,.527,.072,green)
    for(const k of sides)r.beam(0,4.141,z,k*1.98,3.618,z,.063,green)
  }
  // Two enamelled diamonds, at the ends of the eaves in Collier's
  // photograph. The fine device inside each frame cannot be read.
  for(const k of sides){
    r.box(k*1.977,3.945,2.91,.518,.518,.083,iron,0,pi/4)
    r.box(k*1.977,3.945,2.956,.441,.441,.023,cream,0,pi/4)
    r.box(k*1.977,3.945,2.974,.366,.366,.021,green,0,pi/4)
    r.cyl(k*1.977,3.945,2.994,.105,.105,.032,gilt,10,0,pi/2)
  }
}

// 1876 plan and c.1905 postcard at Oxford History, Cornmarket 52.
// Derek Collier's 1906 photograph gives the ironwork, pair of lanterns
// and lettered covered approach. The right-hand three bays are narrower.
function clarendon(){
  const f=run(294.43,241.06,282.91,209.84),d=17.95
  // The covered way at the left of the postcard continues into the
  // livery yard (Oxford History, 52 Cornmarket, 1876 plan and Attwood's
  // 1878 notice). Preserve the shop at 53 and carry rooms over the drive.
  const span=2.72,w=f.w-6.44-span,x=-3.22+span/2,wall=material('ashlar',stone)
  const model=building(f,{id:'cornmarket/52',period:1911,width:f.w,depth:d,eaves:10.732,base:-1.04,
    roof:{rise:1.946},wall,source:'Oxford History 52, OS 1876, Clarendon postcard c.1905 and 1906 carriage photograph.',
    inferred:'Rear windows and yard roofs.'})
  const t=facingDepth,body=f.w-span
  f.block(span/2,-d/2,body,d)
  f.box((span-t)/2,4.846,-d/2,body-t,11.772,d-2*t,wall)
  const back=elevation(model,'rear',face(f,span/2,-d,pi),{width:body,skin:true})
  for(let i=-5;i<=5;i++)for(const y of [2.09,5.38,8.62])sash(back,i*2.69,y,1.16,1.74,2)
  const drive=elevation(model,'drive',face(f,(span-f.w)/2,0),{width:span,base:3.54,skin:true})
  model.part('coachway',{kind:'passage',x:(span-f.w)/2,width:span-.32,height:3.37})
  drive.box(0,7.136,-(d+t)/2,span,7.192,d-t,wall)
  drive.footprint(0,-d/2,span,d)
  for(const y of [5.626,8.927])sash(drive,0,y,1.27,2.068)
  for(let j=0;j<8;j++)drive.box(0,3.465,-.21-j*2.49,span,.19,.17,oak)
  for(const k of sides){
    drive.box(k*1.282,1.47,-d/2,.16,4.19,d,shade)
    drive.block(k*1.282,-d/2,.16,d,false)
    const gate=retain(drive,'clarendon-gates')
    gate.box(k*1.193,1.49,-1.46,.106,3.18,2.42,green)
    for(const y of [.47,2.6]){
      gate.box(k*1.128,y,-1.46,.079,.117,2.39,iron)
      gate.box(k*1.208,y,-.259,.217,.117,.061,iron)
      gate.cyl(k*1.136,y,-.252,.043,.043,.192,iron,10)
    }
    for(let i=0;i<10;i++)gate.box(k*1.137,1.558,-.378-i*.238,.034,3.029,.036,green)
    gate.beam(k*.78,3.38,.046,k*1.262,2.78,.046,.153,oak)
    gate.cyl(k*1.15,.254,.08,.116,.18,.732,iron,8)
  }

  for(const z of [-4.5,-13.45])pitch(f,0,10.731,z,f.w,8.98,1.946,slate,stone)
  const main=elevation(model,'front',face(f,x,0),{width:w,skin:true})
  main.course({y:1.436,z:.014,height:4.411,depth:.045,material:shade})
  main.box(0,3.883,.05,w,.18,.278,light)
  for(const y of [3.931,7.24,10.49,10.87,11.22])
    f.box(0,y,y>10?-.052:.112,f.w,.17,y>10?.631:.371,light)
  f.box(0,10.913,-.16,f.w,.717,.242,stone)
  for(const k of [-1,0,1]){
    const u=k*w*.386
    const bay=cased(model,'pavilion-'+k,face(main,u,.352),{width:5.162,top:11.185})
    main.box(u,7.578,.115,5.162,7.215,.349,light)
    main.box(u,1.699,.124,5.162,4.404,.398,shade)
    for(const y of [5.634,8.887]){
      sash(bay,0,y,2.562,2.031,4)
      if(k)clarendonRail(main,u,y-1.132,.827,3.109)
    }
    if(k)opening(bay,0,1.983,2.714,2.28,3,1,cream)
    for(const j of sides){
      for(let i=0;i<8;i++)main.box(u+j*2.406,.273+i*.487,.333,.548,.336,.283,stone)
    }
    main.box(u,11.188,.1,5.38,.264,.731,light)
    stack(main,u+1.178,12.391,-12.913,4,shade)
  }
  for(const k of sides)for(const u of [3.548,5.68]){
    for(const y of [1.989,5.626,8.927])sash(main,k*u,y,1.368,2.068)
  }
  const end=elevation(model,'north',face(f,f.w/2-3.22,0),{width:6.44,skin:true})
  for(const u of [-2.076,0,2.076])for(const y of [1.897,5.574,8.881])sash(end,u,y,1.217,1.95)
  clarendonRail(main,0,4.12,1.014,14.032,true)
  for(const x of [-2.076,0,2.076])for(const y of [4.537,7.842]){
    end.box(x,y-.125,.072,1.751,.137,.37,light)
    flowerBox(end,x,y-.059,.156,1.456)
  }
  for(const k of sides){
    const u=k*w*.386
    for(const y of [5.634,8.887])for(const j of sides)
      main.box(u+j*1.431,y,.394,.14,2.286,.259,light)
    main.box(u,6.792,.462,3.114,.118,.296,light)
  }
  const entry=cased(model,'entrance',face(main,0,.341),{width:5.16,top:3.9})
  door(entry,0,2.359,2.94)
  for(const k of sides){
    opening(entry,k*1.736,1.863,.771,2.269,1,1,oak)
  }
  coachShelter(entry)
  const lane=elevation(model,'court',face(f,f.w/2,-d/2,pi/2),{width:d,skin:true})
  for(const x of [-7.411,-4.435,-1.478,1.478,4.435,7.411]){
    for(const y of [1.959,5.583,8.81])if(x!==7.411||y>3)sash(lane,x,y,1.29,1.814)
  }
  door(lane,7.411)
  // 25-inch OS. The return only spans the gap up to the assembly
  // rooms. Their ridge runs across it, continuing towards Frewin Hall.
  const wing=face(f,-3.96,-d)
  wing.w=12.91
  const rear=block(wing,'cornmarket/52-wing',8.91,4.65,paving,'52, Clarendon, yard return on OS 1876',
    {ends:sides,roof:{rise:1.77}})
  pitch(rear,0,8.91,-2.325,12.91,4.65,1.77,slate,paving)
  for(const side of [rear.left,rear.right]){
    for(const j of sides)for(const y of [1.78,4.716,7.438])sash(side,j*1.07,y,1.184,1.635)
  }
}

export function frewinGate(){
  bocardo()
  clarendon()
}
