import * as T from 'three'
import {face,run,sides,pi,pitch,arch,stack,pediment,slate,oak,cream,iron,gilt} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings} from '../architecture/nearby.js'
import {facingDepth} from '../core/facade.js'
import {block,elevation,cased,opening,sash,door} from '../districts/central/cornmarket.js'
import {gables,balcony} from '../districts/central/cornmarketWest.js'

const white='#d0bf9e',stone='#d6c4a5',light='#e6d8be',shade='#9b886d',green='#214039'
const wine='#642e28',paving='#a8997e',leadRoof='#565558'

// Oxford History 47–51. Compare the c.1900 view north past Long's
// Registry with the c.2010 oblique and 2024 photograph across the road.
// The stacks differ at each address. Follow the surviving upper masonry
// but keep both turrets described in Jackson's Oxford Journal, 23 Oct 1880.
const woodward={id:'woodward',width:3.09,frontWidth:1.994,projection:.662,lights:2}
const boswell={id:'boswell',width:3.198,frontWidth:2.97,projection:.49,lights:3,returnLights:0}
const lillingston={id:'lillingston',width:3.284,frontWidth:1.989,projection:.697,lights:2}

// Only the face and soffit stand proud of the brickwork. Batch the
// alternating headers and the ironwork with the oriels beneath them.
const header=new T.Color(light),soffit=new T.Color(shade),crest=new T.Color(iron)
function dentil(quad,x,y){
  const l=x-.061,r=x+.061,a=y-.052,b=y+.052
  quad(header,[l,a,.123],[r,a,.123],[r,b,.123],[l,b,.123])
  quad(soffit,[l,a,.077],[r,a,.077],[r,a,.123],[l,a,.123])
}

// Carry the two-tone brick band and stone course around each stack.
// A delicate iron crest sits just above the lead cap.
function band(faces,y,top){
  for(const s of faces){
    const w=s.w,n=Math.round(w/.244),quad=mouldings(s)
    s.box(0,y,.038,w+.057,.112,.165,stone)
    s.box(0,y-.113,.019,w+.039,.114,.12,'#955941')
    if(top)s.box(0,y+.188,.048,w+.046,.027,.036,{ornament:iron})
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      dentil(quad,x,y-.109)
      if(top)quad(crest,[x-.012,y+.047,.048],[x+.012,y+.047,.048],
        [x+.012,y+.242,.048],[x-.012,y+.242,.048])
    }
  }
}

// Recess individual one-over-one sashes between the ashlar mullions.
function lights(f,x,y,width,height,n){
  const pitch=width/n
  for(let i=0;i<n;i++){
    const u=x+pitch*(i+.5-n/2)
    f.opening({id:f.key('sash'),x:u,y,width:pitch-.149,height,kind:'sash',lights:1,rows:2,sill:false})
    if(i)f.box(u-pitch/2,y,.018,.149,height,.108,stone)
  }
  for(const k of sides)f.box(x+k*width/2,y,.014,.149,height,.116,stone)
  f.box(x,y+height/2+.078,.014,width+.214,.156,.132,stone)
  f.box(x,y-height/2-.064,.019,width+.252,.128,.221,light)
}

function bocardo(){
  const d=15.43
  const f=block(run(281.89,207.16,274.941,185.442),'cornmarket/47-51',13.13,d,white,
    '47–51, Jackson’s Oxford Journal 23 Oct 1880, c.1900 postcard, 1911 directory, surviving upper floors c.2010 and 2024',
    {role:'brick',ends:[-1],roof:{rise:3.58},
      inferred:'Projections, sash colour, sign lettering and rear divisions. EA DSM and L20 east elevation for heights.'})
  const w=f.w/4
  const attic=cased(f.model,'gables',face(f,0,.109),{base:13.13,top:16.71})
  gables(f,13.13,d,4,3.58,material('brick',white),'#594d46')
  const south=-1.5*w+.276,left=-w/2-.877,right=w/2+.612,north=1.5*w-.154
  const lower={y:5.068,height:2.414},upper={y:8.438,height:2.294}
  const single=f.bay({...woodward,x:south,...lower,surround:stone,trim:cream})
  band(single,6.474,true)
  for(const [x,spec] of [[left,boswell],[right,lillingston]]){
    const faces=f.bay({...spec,x,tiers:[lower,upper],surround:stone,trim:light})
    band(faces,6.858,false)
    band(faces,9.785,true)
  }
  // No.51 has only one oriel. Nos.49 and 47 have flat upper fronts.
  lights(f,south,upper.y,2.982,upper.height,3)
  for(const {y,height} of [lower,upper]){
    lights(f,-.218,y,2.224,height,2)
    opening(f,north,y,3.785,height,4,1,oak)
  }
  for(const [x,width,n] of [[south,2.236,2],[left,2.917,3],[-.476,1.092,1],[right,2.829,3],[north,2.198,2]])
    lights(f,x,11.595,width,1.997,n)
  const quad=mouldings(f)
  for(const y of [6.858,9.995]){
    f.box(0,y,.022,f.w,.119,.173,stone)
    f.box(0,y-.121,.016,f.w,.133,.128,'#945943')
    f.box(0,y-.269,.015,f.w,.076,.168,shade)
    for(let i=-43;i<=43;i++){
      const x=i*.248
      if(y<7&&(Math.abs(x-left)<1.59||Math.abs(x-right)<1.64))continue
      dentil(quad,x,y-.12)
    }
  }
  f.box(0,13.13,.054,f.w,.134,.194,stone)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*w
    const outer=i===0||i===3
    lights(attic,x,14.184,i===1?1.84:1.114,1.39,i===1?2:1)
    if(outer)arch(f,x,14.924,.667,.571,.229,.133)
    f.box(x,16.74,.071,.226,.289,.28,stone)
    f.ball(x,16.98,.05,.136,.157,.139,stone)
    if(i<3){
      const a=i===1?1.329:x+w/2
      f.cyl(a,8.281,.237,.075,.086,9.53,iron,8)
      f.cyl(a,13.33,.194,.294,.169,.497,shade,6)
      stack(f,a,15.052,-4.67,3,white)
    }
  }
  for(const k of sides){
    const r=k<0?.914:.654,x=k*(f.w/2-.202)
    f.cyl(x,7.95,0,r,r,7.25,stone,8,0,0,pi/8)
    f.cyl(x,3.983,0,r,.14,.71,shade,8,0,0,pi/8)
    f.cyl(x,12.917,0,.048,r+.15,2.8,slate,8,0,0,pi/8)
    f.cyl(x,14.57,0,.035,.06,.638,iron,7)
    for(const y of [4.279,6.842,9.648,11.452])
      f.cyl(x,y,0,r+.094,r+.112,.175,light,8,0,0,pi/8)
    for(const j of [-1,0,1,2]){
      const a=k*j*pi/4
      const side=face(f,x+r*.947*Math.sin(a),r*.947*Math.cos(a),a)
      const facet=cased(f.model,'turret-'+k+'-'+j,side,{width:r*.76,base:4.32,top:11.55})
      for(const y of [5.54,8.231,10.561])opening(facet,0,y,r*.597,y>9?1.146:1.832,1,1,stone)
    }
  }
  f.shop({id:f.key('shop'),x:-1.5*w,width:w,name:'WOODWARD',number:'51',font:'grotesque',trade:'cloth',tint:green,entry:-1,style:'oak',return:'bow'})
  f.shop({id:f.key('shop'),x:-w/2-.579,width:w-1.158,name:'HENRY BOSWELL',font:'roman',trade:'trunks',tint:wine,entry:-1,style:'oak',return:'bow'})
  f.shop({id:f.key('shop'),x:w/2+.579,width:w-1.158,name:'LILLINGSTON',font:'egyptian',trade:'boots',tint:oak,entry:1,style:'oak',return:'bow'})
  f.shop({id:f.key('shop'),x:1.5*w,width:w,name:'FOORT & SON',trade:'iron',tint:'#263440',entry:1,awning:true,style:'oak',return:'bow'})
  // Both lines were confined to one light in the northward postcard.
  const sign=right-lillingston.frontWidth/4,z=lillingston.projection+.065
  f.box(sign,5.646,z,.836,.457,.034,green)
  f.sign('LONG’S\nREGISTRY',sign,5.646,z+.019,.802,.419,green,cream)
  // Office entrance at 49 within the two central bays. The public
  // through route lies south of Woodward's, not through the office.
  f.door({id:'office',x:0,width:1.68,height:2.51,sill:.1,paint:oak,trim:stone,
    paired:true,kind:'panelled',fanlight:'round',fanHeight:.84})
  arch(f,0,2.617,.947,.911,.34,.234)
  f.sign('BOCARDO CHAMBERS',0,3.805,.459,2.429,.318,oak,gilt)
  for(const k of sides){
    f.cyl(k*.986,1.213,.356,.146,.192,2.867,stone,8)
  }
  const lane=f.left
  for(let j=-2;j<=2;j++)for(const y of [5.26,8.49,11.687])sash(lane,j*2.76,y,1.36,1.86)
  lane.shop({id:lane.key('shop'),x:-2.529,width:10.244,name:'GAMMON, WICKS & CO.',trade:'beer',tint:oak,entry:1})
  for(const x of [3.728,5.873])sash(lane,x,1.739,1.287,1.87)
  lane.sign('FREWIN COURT',5.95,3.29,.128,2.476,.411,iron,cream)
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
    drive.box(k*1.193,1.49,-1.46,.106,3.18,2.42,green)
    for(const y of [.47,2.6])drive.box(k*1.118,y,-1.46,.074,.117,2.39,iron)
    drive.beam(k*.78,3.38,.046,k*1.262,2.78,.046,.153,oak)
    drive.cyl(k*1.15,.254,.08,.116,.18,.732,iron,8)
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
      if(k)balcony(main,u,y-1.132,.827,3.109)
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
  balcony(main,0,4.12,1.014,14.032)
  const entry=cased(model,'entrance',face(main,0,.341),{width:5.16,top:3.9})
  door(entry,0,2.359,2.94)
  for(const k of sides){
    opening(entry,k*1.736,1.863,.771,2.269,1,1,oak)
    entry.cyl(k*2.008,1.707,2.536,.064,.089,3.754,iron,10)
    entry.cyl(k*2.008,.355,2.536,.107,.176,1.071,iron,8)
    entry.obstacle(k*2.008,2.536,.235,.235)
    entry.cyl(k*2.008,4.072,2.536,.236,.149,.436,{gas:cream},6)
    entry.cyl(k*2.008,4.411,2.536,.057,.302,.231,iron,6)
    entry.sign('CLARENDON HOTEL',k*2.214,3.331,1.366,2.56,.389,green,cream,k*pi/2)
    entry.box(k*2.121,3.353,1.352,.153,.468,2.743,green)
  }
  entry.box(0,3.35,2.628,4.356,.521,.213,green)
  entry.sign('CLARENDON HOTEL',0,3.35,2.758,4.239,.422,green,cream)
  pitch(face(entry,0,1.357,pi/2),0,3.609,0,2.68,4.259,.602,leadRoof,green)
  pediment(face(entry,0,2.631),0,3.627,4.192,.607,green)
  entry.box(0,4.258,2.9,.592,.592,.115,iron,0,pi/4)
  entry.sign('C',0,4.258,2.974,.456,.413,iron,gilt)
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
