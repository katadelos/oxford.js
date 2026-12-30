import {Color} from 'three'
import {run,face,pi,sides,gradedSill,groundLevel,oak,iron,arch} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {facade} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {mouldings} from '../../architecture/nearby.js'
import {material} from '../../architecture/materials.js'
import {roofPlanes,roofWing} from '../../architecture/roofs/roofPlanes.js'
import {dryWall} from './duckWalls.js'
import {apron,stone,dress,slab,slate,board,chimney,openRange,cottage,entry,light,store,well} from './curbridgeRanges.js'
import {parcel,path,lawn,pasture,gravel,clay,bed} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'

function wallEitherSide(f,x,width,t=.401){
  for(const k of sides){
    const a=x+k*width/2,b=k*f.w/2
    f.obstacle((a+b)/2,-t/2,Math.abs(b-a),t)
  }
}

// NHLE 1052451 records panelled doors and the marble fireplace with
// iron grate in the room to the right. The hall and four-room division
// are inferred from the two flues, opposing entries and end windows.
function groundRooms(s,model,d,level){
  const w=s.w,top=2.969,mid=-d/2,plaster=material('render','#d2c8b3')
  const surface=mouldings(s,185)
  for(const [y,tint] of [[level,'#89765d'],[top,plaster.tint]]){
    const u=w/2-.391,a=-.391,b=-d+.391,c=new Color(tint)
    surface(c,[-u,y,a],[u,y,a],[u,y,b],[-u,y,b])
    surface(c,[-u,y,mid+.494],[-w/2-3.041,y,mid+.494],[-w/2-3.041,y,mid-4.142],[-u,y,mid-4.142])
  }
  for(const k of sides){
    const q=face(s,k*1.075,mid,-k*pi/2),length=d-.798
    q.cut=facade(q,length,top,level,plaster,.178)
    const a=model.elevation(k<0?'hall-left':'hall-right',q,{width:length,base:level,top,wall:plaster})
    a.course({y:level+.092,height:.184,depth:.057,material:board})
    a.course({y:top-.057,height:.115,depth:.114,material:dress})
    let start=-length/2
    for(const x of [-2.819,2.819]){
      a.door({id:'room-'+x,x,sill:level,width:1.022,height:2.123,kind:'panelled',paint:'#877259',walkThrough:x>0?'right':'left'})
      a.obstacle((start+x-.511)/2,-.089,x-.511-start,.178)
      start=x+.511
    }
    a.obstacle((start+length/2)/2,-.089,length/2-start,.178)
    const width=w/2-1.65,x=k*(1.25+width/2),z=mid+(k<0?.751:0)
    s.box(x,(level+top)/2,z,width,top-level,.213,plaster)
    s.obstacle(x,z,width,.213)
  }
  const fire=face(s,2.217,mid+.099),marble='#857d75'
  fire.box(0,(level+top)/2,.227,1.909,top-level,.46,plaster)
  fire.obstacle(0,.258,1.911,.54)
  fire.box(0,level+.039,.522,1.784,.077,.944,marble)
  fire.box(0,level+.554,.467,1.321,1.05,.04,material('iron','#181613'))
  const grate=retain(fire,'parlour-grate'),metal=material('iron','#575147')
  for(const k of sides){
    fire.box(k*.681,level+.566,.511,.217,1.11,.177,marble)
    grate.box(k*.415,level+.43,.564,.072,.766,.128,metal)
  }
  for(let i=0;i<5;i++)grate.box(0,level+.155+i*.067,.621,.868,.037,.042,metal)
  arch(grate,0,level+.79,.418,.213,.523,.072,metal)
  fire.box(0,level+1.166,.515,1.577,.179,.214,marble)
  fire.box(0,level+1.298,.57,1.711,.092,.317,marble)
}

// 1910, OS 25-inch SP3208/36. NHLE 1052451 (1836–7) identifies the
// hipped Welsh slate, ashlar ridge stacks, trellis, three sash axes and
// mid-C19 two-storey addition at left. The 1 m EA composite confirms
// a broad 8.5 m hip and short lower projection on the west return.
// Retain the rear entrance in the arrangement before blocking.
// The date of the blocking and the back window sizes are uncertain.
function farmhouse(id){
  const s=run(-18084.314,-1528.769,-18072.333,-1524.846)
  const d=10.437,h=6.095,r=2.492,w=s.w,ashlar=material('ashlar','#c6b699')
  const model=building(s,{id,period:1910,source:'OS SP3208/36, NHLE 1052451, EA 1 m composite',
    inferred:'Bay lights and roof, porch pitch and lattice, rear arrangement',width:w,depth:d,eaves:h,
    wall:ashlar,roof:{kind:'hip',rise:r,cover:slate}})
  const faceAt=(id,f,width)=>{
    f.cut=facade(f,width,h,-.694,ashlar,.401)
    return model.elevation(id,f,{width,base:-.694})
  }
  const front=faceAt('front',s,w),rear=faceAt('rear',face(s,0,-d,pi),w)
  const ends={}
  s.footprint(0,-d/2,w,d)
  wallEitherSide(front,0,1.244)
  wallEitherSide(rear,-.36,1.099)
  for(const k of sides){
    ends[k]=faceAt(k<0?'west':'east',face(s,k*w/2,-d/2,k*pi/2),d)
    for(const j of [0,-d])for(let i=0;i<18;i++){
      const a=i%2?.366:.531,b=i%2?.517:.383
      s.box(k*(w/2-a/2+.025),.166+i*.331,j+(j?1:-1)*(b/2-.025),a,.321,b,dress)
    }
  }
  for(const f of [front,rear,...Object.values(ends)]){
    f.moulding({y:.155,colour:stone,mitres:[1,1],profile:[[0,-.2],[.061,-.2],[.061,.137],[0,.196]]})
    f.box(0,h-.133,.037,f.w+.219,.198,.241,dress)
    f.box(0,h-.043,.157,f.w+.311,.098,.116,iron)
  }
  const openings=sides.map(k=>chimney(s,k*1.681,-d/2,h+r,true,1.211,.773))
  roofPlanes(s,{wings:[{y:h,z:-d/2,width:w+.383,depth:d+.383,hip:4.538,rise:r}],
    openings,colour:slate,thickness:.091})
  for(const [i,x] of [-4.114,0,4.114].entries()){
    for(const [tier,y,height] of [['ground',1.677,1.724],['upper',4.628,1.665]]){
      if(x===0&&tier==='ground')continue
      light(front,tier+'-'+i,x,y,1.181,height,3,2,'sash',dress)
      for(const k of sides)front.box(x+k*.658,y,.013,.142,height+.135,.178,dress)
    }
    light(rear,'chamber-'+i,x,4.49,1.11,1.498,3,2,'sash',dress)
    if(x)light(rear,'lower-'+i,x,1.646,1.156,1.446,3,2,'sash',dress)
  }
  const sill=Math.max(gradedSill(front,0,1.244),gradedSill(rear,-.36,1.099),
    ...sides.flatMap(k=>[-.44,-d+.44].map(z=>groundLevel(s,k*(w/2-.44),z)+.031)))
  entry(rear,'service',-.36,1.099,2.129,board,'boarded',sill,'right')
  ends[1].obstacle(0,-.2,d,.401)
  for(const x of [-2.917,2.91]){
    light(ends[1],'side-'+x,x,1.644,1.138,1.562,3,2,'sash',dress)
    light(ends[1],'landing-'+x,x,4.564,1.137,1.562,3,2,'sash',dress)
  }
  const west=ends[-1]
  west.bay({id:'west-bay',x:-1.824,width:4.636,projection:3.041,frontWidth:4.636,
    lights:2,columns:3,returnColumns:3,rows:2,aperture:1.162,returnAperture:1.113,mullion:.637,
    base:-.42,top:5.667,tiers:[{y:1.678,height:1.673},{y:4.46,height:1.478}],
    surround:dress,courses:[.278,2.959,5.667]})
  west.aperture({x:-1.824,width:3.366,base:sill-.016,top:2.682})
  wallEitherSide(west,-1.824,3.366)
  west.obstacle(-1.824,2.953,4.636,.176)
  for(const k of sides)west.obstacle(-1.824+k*2.233,1.521,.17,3.042)
  west.footprint(-1.824,1.521,4.636,3.042)
  entry(front,'hall',0,1.244,2.278,'#354437','glazed',sill,'left')
  groundRooms(s,model,d,sill)
  const y=sill+2.619
  for(const k of sides){
    for(const z of [.099,1.388])front.box(k*.932,sill+1.308,z,.12,2.624,.122,dress)
    front.obstacle(k*.932,.75,.124,1.412)
    front.box(k*.932,y-.063,.741,.151,.146,1.533,dress)
    // Opposite diagonals share their end rails, clipped at the stiles.
    for(const j of sides)for(let i=-3;i<7;i++){
      const a=Math.max(0,-i*.332),b=Math.min(1.169,2.328-i*.332)
      if(a>=b)continue
      const pt=t=>[k*.932+j*.012,sill+.127+t+i*.332,.744+j*(t-.5845)]
      front.beam(...pt(a),...pt(b),.033,'#e3d4b5')
    }
    for(const h of [.127,2.455])front.box(k*.932,sill+h,.742,.073,.094,1.218,dress)
  }
  front.box(0,sill-.14,.731,2.159,.277,1.637,dress)
  front.box(0,y-.087,.763,2.094,.169,1.582,dress)
  roofPlanes(front,{wings:[{x:0,z:.772,width:1.683,depth:2.252,y,rise:.588,hip:[.731,0],yaw:pi/2}],
    colour:slate,thickness:.064})
  bed(s,0,7.885,19.551,15.744,lawn)
  path([s.survey(0,1.476),s.survey(0,9.14),[-18091.49,-1517.3]],1.537,apron)
  path([rear.survey(-.36,.11),rear.survey(-.36,3.448),[-18082.37,-1546.49]],1.434,apron)
}

// NHLE 1284187. The two medieval frames rise from the wall below
// the plate. Their curved blades and arched braces frame the central
// floor. The outboard C17 trusses meet straight collars instead.
// Section, bearings, dimensions and through-purlin heights inferred.
function truss(f,x,d,h,r,cruck){
  const middle=-d/2,point=(k,z,y)=>[x,y,middle+k*z]
  const half=d/2-.28
  for(const k of sides){
    const beam=(a,b,w)=>f.beam(...point(k,...a),...point(k,...b),w,oak)
    if(cruck){
      const blade=[[half,2.03],[half-.08,3.318],[half-.422,h+.105],[half-1.182,h+1.028],[.12,h+r-.455]]
      for(let i=1;i<blade.length;i++)beam(blade[i-1],blade[i],.328-i*.021)
      const brace=[[half-.102,3.743],[half-.56,4.631],[half-1.127,5.244],[1.63,5.69],[.413,5.956]]
      for(let i=1;i<brace.length;i++)beam(brace[i-1],brace[i],.176)
      f.box(x,2.029,middle+k*half,.413,.367,.477,dress)
    }else beam([half,h-.131],[.012,h+r-.339],.214)
  }
  f.box(x,6.137,middle,.224,.264,4.536,board)
  if(cruck)f.box(x,h+r-.464,middle,.267,.204,.681,oak)
}

function threshingFloor(f,d,h,r,crucks){
  const width=crucks?3.704:4.118
  for(const side of [f.front,f.rear]){
    const low=Math.min(...sides.map(k=>groundLevel(side,k*width/2,0)))-.052
    const top=h-.545
    side.aperture({width,base:low,top,through:true})
    side.part('threshing-floor',{kind:'passage',x:0,y:(low+top)/2,height:top-low,width})
    side.box(0,top+.137,-.081,width+.837,.274,.456,oak)
    for(const k of sides){
      side.box(k*(width/2+.081),top/2-.194,-.18,.162,top+.388,.469,board)
      if(crucks&&side===f.rear){
        // The stop is square for the last handbreadth over each jamb.
        side.beam(k*(width/2-.142),top+.043,.164,k*(width/2-.286),top+.076,.164,.073,board)
        side.box(k*1.083,top+.074,.164,1.675,.073,.059,board)
        for(const [i,[y,depth]] of [[.285,.897],[1.467,.749],[2.645,.553],[3.611,.369]].entries()){
          const base=i?[.768,2.02,3.2][i-1]:-.397
          side.box(k*(width/2+.476),y,depth/2,.698,2*(y-base),depth,stone)
          side.box(k*(width/2+.476),2*y-base+.011,depth/2,.742,.118,depth+.076,dress,0,0,.153)
        }
        side.obstacle(k*(width/2+.476),.448,.719,.896)
      }else{
        // Fold the wagon leaves back against the inside faces.
        const u=k*width*.754
        side.box(u,top/2,-.494,width*.493,top-.09,.123,board)
        for(const t of [.17,.53,.88])side.box(u,top*t,-.561,width*.487,.098,.041,oak)
        side.beam(u-.807,top*.191,-.582,u+.807,top*.51,-.582,.093,oak)
      }
    }
  }
  for(const k of sides){
    const g=f.ends[k]
    for(const [i,[x,y]] of [[-1.01,2.713],[1.01,2.713],[0,4.311]].entries()){
      g.aperture({x,width:.173,base:y-.412,top:y+.412})
      g.part('slit-'+i,{kind:'vent',x,y,width:.173,height:.824})
      g.box(x,y+.473,.008,.441,.122,.143,dress)
    }
    for(const t of [.321,.617]){
      f.front.box(0,h+t*r-.329,-d/2+k*(1-t)*d/2,f.front.w,.188,.192,board)
    }
  }
  f.front.box(0,h+r-.255,-d/2,f.front.w,.152,.151,oak)
  const count=crucks?5:7
  for(let i=1;i<count;i++)truss(f.front,(i/count-.5)*f.front.w,d,h,r,crucks&&(i===2||i===3))
  bed(f.front,0,-d/2,f.front.w,d,{...clay,colour:'#94836c'})
  path([f.front.survey(0,5.911),f.front.survey(0,-d-4.436)],width,apron)
  f.finish()
}

function barn(id){
  const f=run(-18088.42,-1498.94,-18083.81,-1478.143),d=8.794,h=4.613,r=3.843
  const extent=3.581,porch=5.152
  const host=openRange(f,id,d,h,r,'NHLE 1284187, OS SP3207/36, EA 1 m composite',
    'Slope coverings follow 1988 description but date of corrugated iron uncertain. Truss sections estimated.',
    s=>{
      const faces=roofWing({width:s.w+.25,depth:d+.326,z:-d/2,y:h,rise:r})
        .map((points,i)=>({points,colour:i?slate:'#726b61'}))
      roofPlanes(s,{faces,wings:[{width:6.26,depth:porch+.271,yaw:pi/2,z:extent-2.984,y:h-.106,
        rise:1.919,hip:[2.083,0]}],colour:slate,thickness:.117})
    },0,slate)
  for(const k of sides){
    f.box(k*(porch/2-.204),(h-1.1)/2,extent/2,.408,h+.898,extent,stone)
    f.box(k*(porch/2-.204),h-.157,extent/2,.503,.172,extent+.167,dress)
    f.obstacle(k*(porch/2-.204),extent/2,.408,extent)
    f.box(k*2.169,1.734,extent-.177,.806,5.455,.368,stone)
    f.obstacle(k*2.169,extent-.177,.806,.368)
    f.box(k*1.853,2.014,extent+.023,.167,4.046,.136,oak)
  }
  f.box(0,4.221,extent-.083,3.938,.528,.189,board)
  f.footprint(0,extent/2,porch,extent)
  threshingFloor(host,d,h,r,true)
  return f
}

// Stable returns across the south of the fold. The shelf leads to
// the upper granary door and bridges the lower entry. A short half hip
// closes the exposed end, with the ragged iron sheet edge set proud.
function granary(barn){
  const d=5.942,h=4.742,r=2.311
  const a=barn.survey(barn.w/2+5.244,-8.794),b=barn.survey(barn.w/2+5.244,-22.589)
  const s=run(...a,...b),w=s.w
  const model=building(s,{id:'curbridge/dutton/granary',period:1910,width:w,depth:d,eaves:h,wall:stone,
    source:'NHLE 1284187, OS SP3207/36, EA 1 m composite',roof:{kind:'half hip',rise:r,cover:'#6d6962'},
    inferred:'Iron roof date, end hip, treads and window schedule'})
  const f=model.elevation('front',s,{skin:true,base:-.91})
  const rear=model.elevation('rear',face(s,0,-d,pi),{skin:true,base:-.91})
  s.block(0,-d/2,w,d)
  s.box(0,(h-.91)/2,-d/2,w,h+.91,d-.32,stone)
  // Clip the top of each gable instead of carrying the full triangle
  // through the hip. The two pitches share their cut-off elevations.
  const half=w/2+.149,halfDepth=d/2+.129,mid=-d/2,t=.517
  const roof=[],cut=h+r*t,top=h+r,draw=mouldings(s,1600),colour=new Color(stone.tint)
  for(const k of sides){
    const e=k*half,ridge=k*(half-1.51)
    const l=[e,h,mid-halfDepth],u=[e,h,mid+halfDepth],L=[e,cut,mid-halfDepth*(1-t)],U=[e,cut,mid+halfDepth*(1-t)]
    draw(colour,l,u,U,L)
    roof.push([L,U,[ridge,top,mid]])
    roof.push([l,L,[ridge,top,mid]],[u,U,[ridge,top,mid]])
  }
  for(const k of sides)roof.push([[-half,h,mid+k*halfDepth],[half,h,mid+k*halfDepth],[half-1.51,top,mid],[-half+1.51,top,mid]])
  roofPlanes(f,{faces:roof,colour:'#716c62',thickness:.103})
  for(const x of [-5.703,4.79]){
    f.opening({id:'stall-'+x,x,y:1.592,kind:'segmental',width:1.313,height:1.114,rise:.163,lights:3,rows:3})
    arch(f,x,1.997,.74,.246,.019,.159,dress)
    light(rear,'rear-'+x,-x,1.642,1.141,.753)
  }
  const sill=gradedSill(f,0,1.424)
  entry(f,'stall',0,1.378,2.002,board,'boarded',sill)
  arch(f,0,sill+2.078,.781,.177,.071,.17,dress)
  entry(f,'hayloft',0,1.331,1.791,board,'boarded',2.694)
  for(const k of sides){
    f.box(k*1.069,1.092,1.81,.298,2.929,.311,stone)
    f.obstacle(k*1.069,1.81,.298,.311)
  }
  f.box(0,2.562,1.252,2.605,.255,2.554,dress)
  for(let i=0;i<14;i++){
    const y=2.69*(i+1)/15
    f.box(-1.3-(13.5-i)*.308,(y-.477)/2,1.815,.308,y+.477,1.261,stone)
    f.box(-1.309-(13.5-i)*.308,y-.048,1.815,.333,.113,1.31,dress)
  }
  f.obstacle(-3.461,1.815,4.346,1.304)
  return s
}

// The open sides of the fold courts are a reading of their positions
// on the plan. Keep the long feeding face open, with a dark wall and
// trough behind it, rather than filling the yard with detached objects.
function shelter(id,ends,d,h,n){
  const s=run(...ends),w=s.w,t=.346,r=d*.327
  const model=building(s,{id:'curbridge/'+id,period:1910,source:'OS 25-inch Curbridge plots 36, 76 and 14',
    inferred:'Open side, roof, stalls and use as shelter',width:w,depth:d,eaves:h,wall:stone,roof:{kind:'lean-to',rise:r,cover:slab}})
  const front=model.elevation('front',s)
  s.footprint(0,-d/2,w,d)
  s.box(0,(h+r-.877)/2,-d+t/2,w,h+r+.877,t,stone)
  s.obstacle(0,-d+t/2,w,t)
  const draw=mouldings(s,1600),colour=new Color(stone.tint)
  for(const k of sides){
    const x=k*(w-t)/2
    s.box(x,(h-.93)/2,-d/2,t,h+.93,d-.016,stone)
    s.obstacle(x,-d/2,t,d)
    for(const j of sides){
      const u=x+j*t/2
      draw(colour,[u,h,-d],[u,h,-.045],[u,h+r,-d])
    }
  }
  s.box(0,h+r/2,-d/2,w+.244,.147,Math.hypot(r,d)+.393,slab,0,0,Math.atan2(r,d))
  s.box(0,h-.119,-.112,w,.243,.231,oak)
  const bay=(w-t)/n
  for(let i=0;i<=n;i++){
    const x=-w/2+t/2+i*bay
    if(i&&i<n){
      const base=groundLevel(s,x,-.103)+.296
      s.box(x,(h+base)/2-.104,-.11,.19,h-base-.208,.211,board)
      s.box(x,base-.292,-.116,.357,.584,.363,dress)
      s.obstacle(x,-.116,.358,.362)
      for(const k of sides)s.beam(x,h-.888,-.105,x+k*.831,h-.205,-.105,.136,board)
      s.beam(x,h-.582,-.121,x,h+r-.546,-d+.375,.108,board)
    }
    if(i<n)front.part('bay-'+i,{kind:'passage',x:x+bay/2,y:(h-.24)/2,height:h-.24,width:bay-.34})
  }
  s.box(0,.287,-d+.917,w-.67,.227,.166,board)
  s.box(0,.193,-d+.606,w-.67,.119,.686,oak)
  s.obstacle(0,-d+.612,w-.67,.69)
  bed(s,0,-d/2+.523,w,d+1.286,{...gravel,colour:'#a19377'})
}

function pump(a,b){
  const s=run(a-.6,b,a+.6,b)
  s.box(0,.018,0,.916,.148,.864,dress)
  s.cyl(0,.749,0,.104,.133,1.421,iron,8)
  s.cyl(0,1.455,0,.063,.147,.174,iron,8)
  s.beam(0,1.077,0,0,1.021,.314,.084,iron)
  s.beam(0,1.021,.314,0,.897,.324,.084,iron)
  s.beam(0,1.283,0,.266,1.393,0,.043,iron)
  s.beam(.266,1.393,0,.336,.862,0,.045,iron)
  s.obstacle(0,0,.34,.35)
  path([[a,b],[a,b+1.14]],1.62,apron)
}

// Three grain directions: the pulled-back house follows its garden,
// not the lane, then the southern folds turn to follow the main road.
// The pumps correspond to P on the registered 25-inch, fittings inferred.
function upperFarm(){
  const range=cottage('well-lane/farmhouse',[-18003.67,-1782.774,-17985.269,-1780.193],6.118,4.677,2.751,
    [-8.428,.845,8.441],[[-7.201,3],[-4.242,0],[-1.417,2],[2.218,3],[6.684,3]],
    [-7.072,-1.417,2.218,6.684],[-4.242,5.922])
  light(range.g[-1],'side',.677,1.49,1.38,1.165)
  store('well-lane/washhouse',[...range.f.survey(range.f.w/2,-1.662),...range.f.survey(range.f.w/2+4.581,-1.662)],3.443,2.557,1.19,[[.412,.974]])
  parcel([[-18003.671,-1782.771],[-17985.182,-1780.24],[-17985.647,-1766.774],[-18003.906,-1759.748]],lawn)
  path([range.f.survey(-4.242,.11),[-17998.98,-1776.77],[-18003.57,-1760.338]],1.436,apron)
  dryWall([[-17985.05,-1780.136],[-17985.437,-1766.127]],.913)
  pump(-17996.13,-1779.94)

  parcel([[-18003,-1791],[-17990,-1839],[-17939,-1826],[-17943,-1787],[-17981,-1773],[-17984,-1787]],clay)
  const old=store('well-lane/barn',[-17975.189,-1827.4,-17982.728,-1805.137],8.414,4.117,3.268,
    [[-6.941,1.631],[2.917,3.739]],[7.908])
  for(const k of sides)light(old.g[k],'vent',.138,4.638,.41,1.002,1,2,'fixed')
  store('well-lane/fold',[...old.f.survey(-6.523,-8.414),...old.f.survey(-6.523,-21.74)],4.761,3.068,1.761,
    [[-3.624,1.328],[3.89,1.374]],[.034])
  const box=store('well-lane/south-loosebox',[-17970.258,-1787.757,-17962.695,-1792.658],5.268,3.22,1.813,
    [[1.589,1.633]],[-2.251])
  shelter('well-lane/stock',[-17949.88,-1836.419,-17936.122,-1832.522],4.324,2.675,4)
  shelter('well-lane/hovel',[-17964.419,-1779.18,-17976.78,-1774.437],3.474,2.543,3)
  shelter('well-lane/drive',[...box.f.survey(-box.f.w/2-9.347,-2.795),...box.f.survey(-box.f.w/2,-2.795)],2.362,2.525,2)
  store('well-lane/east-stable',[-17955.232,-1794.932,-17946.721,-1799.066],5.153,3.002,1.934,
    [[-2.078,1.215],[2.443,1.496]],[.278])
  store('well-lane/lodge',[-17945.341,-1797.186,-17944.311,-1786.932],3.297,2.445,1.216,
    [[-.047,1.849]],[-3.214],slate)
  store('well-lane/yard-shed',[-17996.226,-1833.421,-17993.511,-1838.637],3.491,2.392,1.369,[[.437,1.161]])
  store('well-lane/pen',[-17998.314,-1806.919,-17994.812,-1806.151],3.24,2.17,1.125,[[.04,1.146]])
  dryWall([[-17994.11,-1837.911],[-17976.623,-1832.551],[-17975.113,-1827.448]])
  dryWall([[-17969.191,-1819.632],[-17958.226,-1815.761],[-17961.179,-1806.534],[-17969.047,-1809.071]])
  dryWall([[-17967.168,-1795.586],[-17965.172,-1795.765],[-17957.817,-1781.953]])
  dryWall([[-17982.391,-1804.829],[-17995.113,-1808.607]])
  path([[-18003,-1791],[-17978,-1798],[-17966.82,-1803.67],[-17958.61,-1803.14],[-17952.67,-1807.7],[-17952.1,-1829.23],[-17945.09,-1833.61]],3.35,apron)
  path([[-17979.18,-1765.08],[-17979.62,-1779],[-17972.92,-1784.1],[-17968.68,-1785.74]],2.74,apron)
  path([[-17994,-1831],[-17982.58,-1827.27]],2.673,apron)
  pump(-17986.92,-1828.03)
  pump(-17949.41,-1826.356)
}

function duttonYards(ground,stable){
  // Tight feeding court north of the house. Open strips between ranges
  // carry the gate at the western edge, and the well at the far corner.
  parcel([[-18076,-1588],[-18031,-1579],[-18041,-1534],[-18086,-1547]],clay)
  store('dutton/north-store',[-18057.721,-1582.18,-18044.62,-1578.43],4.291,2.702,1.516,
    [[-4.199,1.127],[1.487,2.754]],[4.647])
  store('dutton/feed-store',[-18059.385,-1576.721,-18062.676,-1566.471],4.306,2.836,1.375,
    [[-.612,1.321]],[-3.167,2.533])
  shelter('dutton/north-lodge',[-18075.938,-1567.362,-18067.364,-1564.332],4.17,2.612,2)
  shelter('dutton/cattle',[-18062.38,-1557.596,-18041.334,-1551.146],4.96,2.827,5)
  const dairy=store('dutton/dairy',[-18076.178,-1546.79,-18054.997,-1539.146],5.68,3.447,2.375,
    [[-7.373,1.455],[-.523,1.078],[7.033,1.396]],[-3.868,3.085])
  light(dairy.g[1],'loft',.089,3.662,.778,.931)
  store('dutton/west-fold',[...dairy.f.survey(-7.915,-16.428),...dairy.f.survey(-7.915,-5.68)],3.974,2.912,1.649,
    [[-2.673,1.23],[2.683,1.343]])
  dryWall([[-18060.079,-1586.358],[-18031.345,-1579.139],[-18031.213,-1556.25],[-18041.213,-1558.251]])
  dryWall([[-18040.82,-1551.322],[-18042.584,-1541.677],[-18053.862,-1545.471]])
  dryWall([[-18053.714,-1536.485],[-18044.797,-1533.168],[-18044.793,-1510.68],[-18050.87,-1508.561]])
  dryWall([[-18066.494,-1511.331],[-18087.224,-1517.967]],.86)
  dryWall([[-18080.114,-1547.386],[-18076.283,-1546.579]],.89)
  well(-18034.821,-1560.279,.329)
  pump(-18061.41,-1531.452)
  path([[-18071,-1589],[-18068.33,-1580.546],[-18067.21,-1576.881],[-18067.96,-1573.982]],3.381,apron)
  path([[-18083,-1547],[-18076,-1555.64],[-18074.82,-1563.487]],3.443,apron)
  path([[-18080,-1543.34],[-18071.114,-1541.916],[-18057,-1535.281],[-18053.068,-1538.61]],2.773,apron)
  path([[-18073.113,-1552.211],[-18062.79,-1553.831],[-18044.199,-1547.926]],2.123,apron)

  // Keep the mapped footpath clear between the eastern shed and
  // the lower stable. Plot 37 has mixed tree symbols, not a solid copse.
  shelter('dutton/lower-fold',[...stable.survey(stable.w/2,-5.942),...stable.survey(stable.w/2,-20.7)],4.396,2.698,4)
  shelter('dutton/east-fold',[-18050.97,-1497.218,-18052.796,-1476.342],4.019,2.503,5)
  parcel([[-18081,-1499],[-18048.25,-1498.233],[-18053.45,-1474.1],[-18074,-1472.169]],gravel)
  parcel([[-18024.37,-1542.585],[-18008.367,-1539.125],[-18016.436,-1494.57],[-18038.214,-1497.185]],pasture)
  dryWall([[-18037.876,-1497.19],[-18016.241,-1494.581],[-18008.675,-1539.364],[-18023.857,-1542.511],[-18035.816,-1502.764]],.882)
  for(const [x,z,h] of [[-18024,-1537,6.2],[-18016,-1533,5.43],[-18024,-1522,7.54],[-18019,-1513,5.17],[-18028,-1504,5.36]])
    broadleaf(ground,x,z,h,true)
}

// OS 25-inch SP3207, plot 34 beside the footpath, Parsonage Barn
// enclosed on the east by 14. Its opposing wagon doors and plain
// collar roof are deductions from its width, drawing on Dutton's.
function parsonage(id){
  cottage('parsonage/cottage',[-18058.937,-1361.828,-18050.771,-1362.251],5.391,4.532,2.391,
    [3.46],[[-2.466,2],[.244,0],[2.527,2]],[-2.466,2.527],[.467])
  dryWall([[-18064.597,-1382.521],[-18042.613,-1383.63],[-18044.73,-1357.618],[-18061.731,-1355.789]],.873)
  path([[-18054.63,-1361.54],[-18056.44,-1359.268],[-18063.434,-1357.237]],1.264,apron)
  const s=run(-18037.556,-1243.474,-18032.163,-1211.678)
  const d=8.22,h=4.546,r=3.648
  const range=openRange(s,id,d,h,r,'OS SP3207 plot 14',
    'Door positions, pitch, stone slate and roof structure by analogy',f=>{
      roofPlanes(f,{wings:[{width:s.w+.211,depth:d+.26,z:-d/2,y:h,rise:r}],colour:slab,thickness:.128})
    })
  threshingFloor(range,d,h,r,false)
  store('parsonage/store',[...s.survey(-s.w/2,-6.922),...s.survey(-s.w/2,-17.38)],5.23,3.08,1.672,
    [[-2.283,1.634],[2.36,1.131]],[.116])
  shelter('parsonage/shed',[-18039.361,-1254.123,-18022.437,-1257.51],4.737,2.781,4)
  parcel([[-18039.88,-1254.81],[-18022.512,-1258.724],[-18020.27,-1247.317],[-18037.911,-1243.516]],gravel)
  dryWall([[-18019.883,-1245.947],[-17986.83,-1248.472],[-17984.986,-1220.577],[-18022.266,-1215.671]])
  path([[-18048,-1232],[-18040.996,-1235.475],[-18038.327,-1248.991],[-18027.198,-1251.511]],3.294,apron)
}

export function curbridgeFarms(ground){
  upperFarm()
  farmhouse('curbridge/dutton/house')
  const stable=granary(barn('curbridge/dutton/barn'))
  duttonYards(ground,stable)
  parsonage('curbridge/parsonage/barn')
}
