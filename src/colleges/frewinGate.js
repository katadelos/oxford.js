import {face,run,sides,pi,sash,opening,door,pitch,arch,stack,pediment,slate,oak,cream,iron,gilt,pane} from '../districts/central/highSouthStone.js'
import {bay,shop,range,gables,balcony} from '../districts/central/cornmarketWest.js'

const white='#d0bf9e',stone='#d6c4a5',light='#e6d8be',shade='#9b886d',green='#214039'
const wine='#642e28',paving='#a8997e',leadRoof='#565558'

// Cornmarket 47–51. Jackson's Oxford Journal 23 Oct 1880 quoted by
// Oxford History. c.1900 postcard, Taunt HT13856 (1910, caption) and
// surviving four gables. The two corner turrets are unequal. Heights
// from EA DSM and the L20 east elevation. Rear division conjectural.
function bocardo(){
  const f=run(281.89,207.16,274.941,185.442),d=15.43,w=f.w/4
  range(f,13.13,d,white,'brick')
  gables(f,13.13,d,4,3.58,stone,'#594d46')
  for(const y of [3.68,6.87,10.058,13.13]){
    f.box(0,y,.081,f.w,.182,.402,stone)
    for(let i=-26;i<=26;i++)f.box(i*.422,y-.19,.152,.15,.213,.233,shade)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*w
    const outer=i===0||i===3
    const u=x+(outer?(i===0?.39:-.39):(i===1?-.86:.86))
    const span=outer?3.42:3.16
    for(const y of [5.233,8.49]){
      if(i===1||i===2||i===0)bay(f,u,y,span,2.29,stone,cream,3,.647)
      else opening(f,u,y,span,2.29,3,1,oak)
    }
    opening(f,u,11.589,span-.31,1.944,3,1,stone)
    opening(f,x,14.184,outer?1.177:1.84,1.39,2,1,stone)
    if(outer)arch(f,x,14.924,.667,.571,.229,.133)
    f.box(x,16.74,.071,.226,.289,.28,stone)
    f.ball(x,16.98,.05,.136,.157,.139,stone)
    if(i<3){
      const a=x+w/2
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
      for(const y of [5.54,8.231,10.561])
        f.box(x+r*.928*Math.sin(a),y,r*.928*Math.cos(a),r*.597,y>9?1.146:1.832,.071,pane,a)
    }
    opening(f,k*.922,11.645,.769,1.883,1)
  }
  shop(f,-1.5*w,w,'51    WOODWARD    51','cloth',green,-1.132)
  shop(f,-w/2-.579,w-1.158,'HENRY BOSWELL','trunks',wine,-1.225)
  shop(f,w/2+.579,w-1.158,'LILLINGSTON','boots',oak,1.256)
  shop(f,1.5*w,w,'FOORT & SON','hardware','#263440',1.42,true)
  f.sign('LONG’S REGISTRY',w/2+.86,5.366,1.004,2.255,.501,green,cream)
  // Office entrance at 49 within the two central bays. The public
  // through route lies south of Woodward's, not through the office.
  door(face(f,0,.194),0,1.68,2.707)
  f.cyl(0,2.632,.119,.846,.846,.118,pane,24,0,pi/2)
  arch(f,0,2.617,.947,.911,.34,.234)
  f.sign('BOCARDO CHAMBERS',0,3.805,.459,2.429,.318,oak,gilt)
  for(const k of sides){
    f.cyl(k*.986,1.213,.356,.146,.192,2.867,stone,8)
    for(const y of [5.259,8.446])sash(f,k*.839,y,.923,1.986,2)
  }
  const lane=face(f,-f.w/2,-d/2,-pi/2)
  for(let j=-2;j<=2;j++)for(const y of [5.26,8.49,11.687])sash(lane,j*2.76,y,1.36,1.86)
  shop(lane,-2.529,10.244,'GAMMON, WICKS & CO.','wine',oak,2.49)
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
  const span=2.72,body=face(f,span/2,0),w=f.w-6.44-span,x=-3.22+span/2
  body.w=f.w-span
  range(body,10.732,d,stone)
  const drive=face(f,(span-f.w)/2,0)
  drive.box(0,7.136,-d/2,span,7.192,d,stone)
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
  const main=face(f,x,0)
  main.box(0,1.598,-.07,w,4.556,.183,shade)
  main.box(0,3.883,.05,w,.18,.278,light)
  for(const y of [3.931,7.24,10.49,10.87,11.22])
    f.box(0,y,y>10?-.052:.112,f.w,.17,y>10?.631:.371,light)
  f.box(0,10.913,-.16,f.w,.717,.242,stone)
  for(const k of [-1,0,1]){
    const u=k*w*.386
    main.box(u,7.578,.115,5.162,7.215,.349,light)
    main.box(u,1.699,.124,5.162,4.404,.398,shade)
    for(const y of [5.634,8.887]){
      sash(face(main,u,.302),0,y,2.562,2.031,4)
      if(k)balcony(main,u,y-1.132,.827,3.109)
    }
    if(k)opening(face(main,u,.331),0,1.983,2.714,2.28,3,1,cream)
    for(const j of sides){
      for(let i=0;i<8;i++)main.box(u+j*2.406,.273+i*.487,.333,.548,.336,.283,stone)
    }
    main.box(u,11.188,.1,5.38,.264,.731,light)
    stack(main,u+1.178,12.391,-12.913,4,shade)
  }
  for(const k of sides)for(const u of [3.548,5.68]){
    for(const y of [1.989,5.626,8.927])sash(main,k*u,y,1.368,2.068)
  }
  const end=face(f,f.w/2-3.22,0)
  for(const u of [-2.076,0,2.076])for(const y of [1.897,5.574,8.881])sash(end,u,y,1.217,1.95)
  balcony(main,0,4.12,1.014,14.032)
  const entry=face(main,0,.341)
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
  const lane=face(f,f.w/2,-d/2,pi/2)
  for(const x of [-7.411,-4.435,-1.478,1.478,4.435,7.411]){
    for(const y of [1.959,5.583,8.81])if(x!==7.411||y>3)sash(lane,x,y,1.29,1.814)
  }
  door(lane,7.411)
  // 25-inch OS. The return only spans the gap up to the assembly
  // rooms. Their ridge runs across it, continuing towards Frewin Hall.
  const rear=face(f,-3.96,-d)
  rear.w=12.91
  range(rear,8.91,4.65,paving)
  pitch(rear,0,8.91,-2.325,12.91,4.65,1.77,slate,paving)
  for(const k of sides){
    const side=face(rear,k*rear.w/2,-2.325,k*pi/2)
    for(const j of sides)for(const y of [1.78,4.716,7.438])sash(side,j*1.07,y,1.184,1.635)
  }
}

export function frewinGate(){
  bocardo()
  clarendon()
}
