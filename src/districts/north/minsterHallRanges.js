import {tracery,quatrefoil} from './minsterHallCarving.js'
import {building} from '../../architecture/building.js'
import {retain} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {face,pi,sides} from '../../architecture/range.js'
import {masonry} from '../../architecture/materials.js'
import {rubble,grey,ashlar,pale,pier,wall,measured,broken,tornEnd,returnWall,order,plaster} from './minsterHallStone.js'

// NHLE 1053431 and 1015321, English Heritage SW meadow and SE court
// photographs. Emery III pp.119–120 for the window seats, lobby, privy
// apartments and the surviving side of the garderobe tower. Profiles are
// interpolated between the EA first returns, particularly below trees.
function string(f,x,y,w,z){
  f.box(x,y,z,w,.132,.186,ashlar)
  f.box(x,y+.114,z,w+.056,.101,.234,pale)
  f.box(x,y-.112,z,w,.107,.136,grey)
}

function headStop(f,x,y,z){
  f.box(x,y,z,.24,.198,.236,ashlar)
  f.ball(x,y-.113,z+.08,.108,.128,.119,pale)
  f.ball(x,y-.12,z+.177,.032,.041,.029,ashlar)
  for(const k of sides)f.ball(x+k*.106,y-.088,z+.066,.041,.068,.049,grey)
}

function chamber(s){
  // End of the great chamber range. The south wall has fallen, exposing
  // the former parlour. Its lintel and stops sit in a deepened breast.
  const p=returnWall(s,-7.431,0)
  wall(p,1.753,8.842,3.058,1.126,[[3.72,1.36,-1.56,1.984,.537]])
  broken(p,1.753,8.842,3.058,u=>6.44-.911*Math.abs(u-5.134)+.337*Math.cos(u*7.41),1.126)
  tornEnd(p,8.842,3.172,1.126,1)
  for(const k of sides){
    masonry(p,6.763+k*.898,1.158,-.71,.341,2.692,.553,grey)
    p.box(6.763+k*.773,.803,-.973,.151,1.944,.128,ashlar)
    quatrefoil(p,6.763+k*.657,1.857,-1.031,.107)
    p.box(6.763+k*.881,1.821,-.996,.219,.157,.16,pale)
  }
  p.box(6.763,.871,-.568,1.476,1.79,.084,'#453e36')
  masonry(p,6.763,2.401,-.689,1.495,1.04,.575,rubble)
  p.box(6.763,1.868,-.899,1.649,.314,.177,ashlar)
  string(p,6.763,2.075,2.28,-.934)
  string(p,5.55,3.024,5.923,-.564)
  for(const j of [2.34,3.951,5.627,7.384])p.box(j,2.819,-.577,.18,.19,.039,'#534537')
  // Fragmentary side walls. Leave the angled route past the stair open.
  const north=face(s,0,1.502)
  wall(north,-7.952,-5.784,1.771,.929,[[-6.717,.245,.582,1.511,0]])
  broken(north,-5.784,-.51,-.69,x=>.483-.126*x+.199*Math.cos(3*x),.929)
  const stair=returnWall(s,-3.251,0)
  broken(stair,9.483,13.52,-1.528,z=>.12+.21*Math.sin(z*2.15),.806)
  for(let j=0;j<6;j++){
    const z=13.106-.401*j,y=-.762+.156*j
    stair.box(z,y-.319,-1.043,.411,.602,1.351,grey)
    stair.box(z,y-.035,-1.043,.43,.084,1.40,j%2?ashlar:rubble)
  }
  stair.obstacle(11.996,-1.043,2.479,1.391)
  const lip=face(s,0,13.537)
  broken(lip,-3.655,-.602,-1.625,x=>-.323+.108*Math.cos(x*4.17),.79)
}

function privy(s){
  // North-west apartments. A tall transomed two-light window survives,
  // with open cusps, opposed window seats and a free arch behind it.
  const w=returnWall(s,-24.236,0),x=6.18
  const model=building(face(w,6.131,.572),{id:'minster-lovell/hall/west',width:6.836,
    depth:6.37,eaves:8.811,rise:1.979,period:1905,wall:rubble,
    source:'OS SP3211, NHLE 1053431, UK Southwest northwest-wall, 14 Feb 2020',
    inferred:'Outer mouldings, height of rebuilt cottage hearth and broken return.'})
  measured(model,'hearth',w,2.713,9.549,4.088,1.143,[
    ['splay',6.269,.492,2.566,3.074,0,true]
  ],-1)
  const high=model.elevation('chamber',face(w,x,.572),{width:3.734,base:4.088,top:8.811})
  high.opening({id:'transom',x:0,y:6.279,width:2.118,height:4.076,kind:'tracery',rise:0,
    lights:2,bars:1},item=>wallHighLight(w,x,item))
  // The wide rectangular recess under the chamber window is blocked.
  // Its short return belongs to the cottage, on the former north wall.
  for(const k of sides){
    w.box(7.871+.973*k,1.585,-.609,.268,1.767,.268,ashlar)
    w.box(7.871+.998*k,1.557,-.716,.098,1.735,.121,grey)
  }
  w.box(7.871,2.445,-.664,2.448,.211,.396,grey)
  w.box(7.871,.654,-.635,2.203,.17,.297,grey)
  const north=face(s,0,3.004)
  wall(north,-23.67,-20.276,3.462,.857,[[-21.993,1.894,.814,2.321,0,true]])
  north.box(-21.993,2.431,.092,2.376,.226,1.106,'#695640')
  broken(north,-23.67,-20.276,3.462,u=>3.874-1.65*(u+20.276),.857)
  broken(north,-20.276,-17.931,-1.22,u=>3.803-1.27*(u+20.276),.857)
  tornEnd(north,-17.931,.884,.857,1)
  plaster(w,4.36,5.712,-.594,1.151,3.327,'#bb975d')
  plaster(w,8.432,5.062,-.594,1.212,2.831,'#bd9b62')
  plaster(w,5.311,1.699,-.594,1.428,1.552,'#b79973')
  broken(w,2.713,4.315,4.088,z=>5.212+1.511*(z-2.713),1.143)
  broken(w,8.053,9.549,4.088,z=>5.921+1.191*(9.549-z),1.143)
  tornEnd(w,2.713,5.126,1.143,-1)
  tornEnd(w,9.549,5.653,1.143,1)
  for(const k of sides){
    string(w,6.132,3.562,6.853,.561*k)
    for(const y of [3.144,5.694,7.961])w.box(4.51+.043*k,y,k*.592,.141,.154,.059,'#524735')
  }
  // Low return towards the court. It breaks away just west of what was
  // the cross-wall separating the two low ground-floor chambers.
  const r=face(s,0,9.895)
  broken(r,-24.794,-18.463,-1.2,a=>Math.max(.031,1.318-.21*(a+24)+.221*Math.sin(2.724*a)),.99)
  broken(r,-15.781,-7.212,-1.2,a=>.206+.278*Math.cos(a*1.681),.99)
  const corner=face(s,-23.502,8.953,-pi/4)
  masonry(corner,0,.706,0,1.493,1.944,.527,grey)
  corner.box(0,.633,-.274,.817,1.492,.064,'#635648')
  corner.box(0,1.423,-.317,1.201,.121,.194,ashlar)
}
function wallHighLight(w,x,item){
  const u=item.width/2
  for(const k of sides){
    const a=x+k*u,b=x+k*1.867
    pier(w,Math.min(a,b),Math.max(a,b),8.811,1.143,4.088)
    w.box(a+k*.104,6.276,.579,.208,3.913,.135,ashlar)
    w.cyl(a+k*.038,6.246,.632,.057,.057,3.98,pale,9)
    w.box(a+k*.184,8.17,.598,.111,.613,.263,ashlar)
    headStop(w,a+k*.184,7.842,.657)
    w.box(a+k*.069,6.131,-.561,.171,3.744,.13,pale)
    w.box(x+k*.863,4.297,-.597,.421,.502,.583,grey)
    w.box(x+k*.863,4.581,-.628,.46,.115,.647,ashlar)
  }
  pier(w,x-u,x+u,4.241,1.143,4.088)
  pier(w,x-u,x+u,8.811,1.143,8.317)
  tracery(w,x,item.y-item.height/2,item.width,item.height,.189,true)
  w.box(x,4.161,.571,2.625,.161,.194,pale)
  string(w,x,8.446,2.65,.697)
  order(w,x,7.934,1.071,.342,-.659,.189,ashlar)
  broken(w,4.313,8.047,8.811,z=>10.654-1.047*Math.abs(z-6.249)+.189*Math.sin(4.5*z),1.143)
}

// The western wall of the later four-storey tower is the highest
// survivor. The former wing joins across it from the west. Its other
// end and almost all the eastern return are gone.
function tower(s){
  const west=returnWall(s,-17.962,0)
  // Taunt POX0115993 (1888) looks into the ripped-open eastern
  // angle. Three passages climb in one line, with an unbroken wall
  // visible from the other side of the ford in POX0115992.
  const model=building(face(s,-18.344,47.638),{id:'minster-lovell/hall/tower',width:11.23,
    depth:7.431,eaves:11.561,rise:2.573,period:1905,wall:rubble,
    source:'SP3211, POX0115992, POX0115993, POX0071287 and POX0119133',
    inferred:'Torn stair cheeks, fragmentary parapet and depth of steps.'})
  const landings=[[4.996,6.612],[7.137,9.27],[10.263,11.746]]
  const inner=measured(model,'stair',west,40.207,47.638,12.247,1.196,[
    ['drain',46.212,.423,-1.56,1.159,.217,true],
    ['slit',45.19,.318,4.561,5.267,.156,true],
    ...landings.map(([sill,y],j)=>['landing-'+j,41.633,.814,sill,y,.296,true])
  ],-1)
  inner.part('turret',{kind:'stair',x:2.289,y:9.05,width:1.886,height:9.203})
  const cheeks=retain(west,'tower-newel')
  plaster(west,43.427,8.929,-.618,1.446,2.755,'#bda888')
  plaster(west,45.51,3.006,-.619,1.459,1.547,'#b89970')
  plaster(west,44.211,10.961,-.62,1.938,1.716,'#b39974')
  for(const [sill,y] of landings){
    order(west,41.633,y,.451,.322,-.61,.123,ashlar)
    for(const k of sides){
      cheeks.box(41.633+k*.461,(y+sill)/2,-.604,.098,y-sill,.169,ashlar)
      cheeks.box(41.633+k*.531,(y+sill)/2,-.596,.044,y-sill,.243,pale)
    }
    west.box(41.633,sill-.064,-.639,1.2,.143,.199,grey)
  }
  for(const k of sides){
    const split=face(west,41.633+k*.627,-.67)
    pier(split,-.122,.122,k>0?9.467:11.979,.377,4.836,grey)
    tornEnd(split,k*.118,k>0?4.56:7.024,.312,k,4.801)
  }
  broken(west,40.207,47.638,12.247,z=>12.301+.043*(z-40)+.096*Math.sin(z*3.811),1.196)
  string(west,43.92,6.594,7.521,.627)
  for(const y of [2.748,6.116,8.633]){
    for(let i=0;i<6;i++){
      const u=42.821+i*.793
      west.box(u,y,-.609,.156,.184,.042,'#534b3e')
      if(i%3===1)west.box(u,y-.153,-.665,.232,.127,.204,ashlar)
    }
  }
  // Worn plaster across the sheltered face, above the damp at its base.
  for(let j=3;j<15;j++){
    const x=41.556+.36*j,t=1.243+.247*Math.cos(7.078*j)
    if(x<44.812||x>45.531)west.box(x,(6.471+t)/2,.601,.359,6.471-t,.018,'#baa889')
    west.box(x,8.943,.601,.359,4.442+.166*Math.sin(5.77*j),.019,'#bfb299')
  }
  const end=face(s,0,40.754)
  // UK Southwest, 'Southwest tower', February 2020. The gable is
  // the end of the former lodgings. A stair doorway flanks its light.
  measured(model,'lodgings',end,-23.961,-18.56,6.434,1.091,[
    ['stripped-light',-21.954,1.353,3.723,5.604,.289],
    ['lodging-stair',-19.727,.787,3.432,5.556,.323]
  ],-1)
  for(const k of sides){
    const x=-21.954+k*.822
    end.box(x,4.687,-.596,.202,2.174,.204,ashlar)
    end.box(x,5.759,-.613,.257,.131,.249,grey)
  }
  string(end,-21.954,6.324,3.453,-.566)
  plaster(end,-22.073,2.054,-.571,3.142,2.956)
  broken(end,-23.961,-18.56,6.434,x=>Math.max(8.446-1.271*Math.abs(x+21.823),7.23+.351*Math.sin(x*4.02)+1.69*(x+20.771)),1.091)
  for(const k of sides)end.beam(-21.824,8.611,-.536,-21.824+k*2.166,5.704,-.536,.126,ashlar)
  tornEnd(end,-23.961,5.866,1.091,-1)
  broken(end,-17.364,-15.675,-1.032,x=>9.039-2.482*(x+17.364)+.22*Math.sin(x*10),1.091)
  tornEnd(end,-15.675,4.793,1.091,1)

  const river=face(s,0,47.114)
  wall(river,-17.364,-14.466,5.953,1.043,[[-15.459,.738,4.139,5.149,.273]])
  broken(river,-14.466,-12.74,-1.183,x=>3.815-.823*(x+14.466)+.19*Math.sin(7.13*x),1.043)
  pier(river,-17.364,-16.01,11.521,1.043,5.953)
  broken(river,-17.364,-16.01,11.521,x=>11.832-.481*(x+17.364),1.043)
  broken(river,-16.01,-14.466,5.953,x=>7.862-1.263*(x+16.01),1.043)
  tornEnd(river,-16.013,3.491,1.043,1,7.944)
  // The outer jamb and stopped hood of the lost prospect-room oriel.
  river.box(-15.959,9.829,.596,.251,2.413,.343,ashlar)
  river.box(-15.721,8.656,.617,.716,.236,.54,pale)
  river.box(-15.746,11.057,.616,.722,.156,.367,ashlar)
  headStop(river,-16.197,10.932,.687)
  for(let i=0;i<4;i++)river.box(-15.908,8.553-i*.125,.664-i*.051,.696-.092*i,.124,.571-.082*i,ashlar)
  // The angled internal face of the lost east return still bears its
  // floor chase. Exterior jamb and drip turn round the broken corner.
  for(const y of [3.03,6.53,9.265]){
    west.box(44.474,y,-.61,4.213,.105,.178,grey)
    west.box(44.474,y+.117,-.609,4.21,.133,.079,'#776851')
  }
  newel(s,-18.861,41.633,landings)
}

function newel(s,x,z,landings){
  // Corbelled newel projects from the angle only above first floor.
  const shaft=(y,r,R,h,c)=>s.cyl(x,y,z,r,R,h,c,8,0,0,pi/8)
  shaft(4.436,.611,.105,.87,grey)
  shaft(4.986,.918,.614,.336,ashlar)
  shaft(5.189,.913,.954,.178,pale)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    const f=face(s,x+.682*Math.sin(a),z+.682*Math.cos(a),a)
    const light=i===0?6.482:i===6?8.158:i===7?10.136:null
    if(i===2){
      for(const [a,b] of [[6.908,7.137],[9.566,10.263],[12.042,13.456]])
        masonry(f,0,(a+b)/2,0,.699,b-a,.286,ashlar,0,'ashlar')
    }else if(light){
      for(const k of sides)masonry(f,k*.224,9.362,0,.261,8.197,.286,ashlar,0,'ashlar')
      for(const [base,top] of [[5.261,light],[light+.88,13.456]])
        masonry(f,0,(base+top)/2,0,.197,top-base,.286,ashlar,0,'ashlar')
      f.box(0,light+.423,-.188,.279,1.01,.071,'#5e5445')
    }else masonry(f,0,9.363,0,.699,8.194,.286,ashlar,0,'ashlar')
    if(i%2===0){
      f.box(0,13.313,.149,.18,.141,.296,grey)
      // F.J. Hall POX0119133: short surviving merlons break the rim.
      f.box(0,13.862,.04,.567,.384,.308,ashlar)
      f.box(0,14.091,.04,.598,.103,.361,grey)
    }
  }
  shaft(13.389,.953,.892,.184,grey)
  shaft(13.594,.974,.949,.297,ashlar)
  shaft(13.791,.916,.992,.108,pale)
  for(const [sill] of landings){
    for(let j=0;j<4;j++){
      const a=.36*j
      s.box(x+.365*Math.cos(a),sill+.158*j,z-.365*Math.sin(a),.783,.154,.28,grey,a)
    }
  }
  shaft(8.827,.119,.148,7.675,grey)
  for(const y of [11.713,12.399])s.box(x+.259,y,z+.806,.268,.193,.547,grey)
}

export function ranges(s,bearing){
  const level=(x,z)=>site(x,z,...s.point(x,z),bearing)
  chamber(level(-5,6))
  privy(level(-23,6))
  tower(level(-17.8,44))
}
