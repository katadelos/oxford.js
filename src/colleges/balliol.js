import {oriel,stringRail,guard} from './balliolOriels.js'
import {masonryAssembly} from '../architecture/geometry/assembly.js'
import {block} from '../architecture/geometry/solids.js'
import {profile} from '../architecture/geometry/moulding.js'
import {pediment} from '../architecture/classical/portico.js'
import {gateRoof,collegeRoof,verge,lantern,pipe} from './balliolRoofs.js'
import {drapedStatue} from '../architecture/ornament/figureRelief.js'
import {shield} from '../architecture/ornament/sculpture.js'
import {hallStair,hallFoot,hallFront,doorX} from '../survey/balliolSteps.js'
import {stairs} from '../architecture/circulation/stairs.js'
import {waterhouseOrder,flower,drip,chapelEast,chapelSide,hallEnd,hallWindow,plate} from './balliolWindows.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {roundel} from '../architecture/gothic/tracery.js'
import {ivy} from '../landscape/shoots.js'
import {placed} from '../core/placement.js'
import {stoneWindow} from '../core/sash.js'
import {bed,path as footpath} from '../landscape/cover.js'
import {portals} from '../architecture/portal.js'
import {face,passage as passageVault,sash} from '../architecture/range.js'
import {material,masonry,reliefColour} from '../architecture/materials.js'
import {building} from '../architecture/building.js'
import {tree} from '../landscape/trees.js'
import {facingDepth} from '../core/facade.js'
import {gableFace} from '../architecture/gable.js'

// 25-inch plan on the axis of Broad Street. Ridge and tower heights
// from EA surface minus terrain. Waterhouse frontage after the 1905
// postcard at oxfordhistory.org.uk/broad/buildings/north/balliol_college.html.
export function balliol(s){
  const P=Math.PI,R=P/2,D=[-1,1]
  const ground=face(s,364,46,.216)
  function frame(x,z){
    return face(s.level(...ground.point(x,z)),364,46,.216)
  }
  let p=frame(0,0)
  const ash='#c6af88',warm='#b89c74',light='#e4d2aa',dark='#967858',iron='#444643',slate='#54585a',glass='#344041'
  const limestone=material('ashlar',ash),dressed=material('ashlar',light)
  const quarries=material('glass',glass)
  function range(x,X,z,Z,e,h,ns=false,c=ash){
    const u=(x+X)/2,v=(z+Z)/2,w=X-x,d=Z-z
    const wall=material('ashlar',c)
    p.box(u,e/2-.86,v,w,e+1.72,d,wall)
    p.block(u,v,w,d)
    if(h)collegeRoof(face(p,u,v,ns?R:0),{width:ns?d:w,depth:ns?w:d,y:e,rise:h,wall}).finish()
  }
  // Survey extents in the college frame drive the shell and collision.
  // Apertures and ornaments use each range's own outward-facing frame.
  function principal({id,left,right,front,rear,eaves,rise,cross=false,wall=limestone,ends=0,backId='quad',cores,...record}){
    const width=right-left,depth=front-rear
    const f=face(p,(left+right)/2,front)
    const b=building(f,{id:'balliol/'+id,width,depth,eaves,wall,period:1911,...record,
      roof:{rise,axis:cross?'north-south':'east-west',cover:material('slate',slate)}})
    const u=(left+right)/2,v=(front+rear)/2
    const inset=ends*facingDepth,shift=ends===1?-inset/2:0
    const coreWidth=width-(cross?2*facingDepth:inset),coreDepth=depth-(cross?inset:2*facingDepth)
    if(cores)cores.add(id,f,block(0,-depth/2,coreWidth,coreDepth,-1.72,eaves),wall)
    else p.box(u+(cross?0:shift),eaves/2-.86,v+(cross?shift:0),coreWidth,eaves+1.72,coreDepth,wall)
    p.block(u,v,width,depth)
    const roof=collegeRoof(face(f,0,-depth/2,cross?R:0),{width:cross?depth:width,depth:cross?width:depth,
      y:eaves,rise,ends,wall,cross,crest:id.startsWith('waterhouse/')||id==='butterfield/chapel'})
    roofs.push(roof)
    function gable(id,frame,span){
      const f=b.elevation(id,frame,{width:span,base:-1.72,top:eaves+rise})
      return gableFace(f,{width:span,base:-1.72,eaves,rise,wall})
    }
    function long(id,x,z,yaw){
      return roof.side(b.elevation(id,face(p,x,z,yaw),{width:cross?depth:width,base:-1.72,skin:true}),yaw===0||yaw===R?1:-1)
    }
    if(cross)return {b,gable,roof,front:ends?gable('front',f,width):b.elevation('front',f,{base:-1.72}),
      west:long('west',left,v,-R),east:long('east',right,v,R)}
    return {b,gable,roof,front:long('front',u,front,0),back:long(backId,u,rear,P)}
  }
  const roofs=[]
  const cornice=profile(0,-.216).projection(.079).ovolo(.057,.065).fillet(.037)
    .projection(.109).drip(.054,.021).fillet(.089).cymaRecta(.084,.117).fillet(.046).weather(.327,.058).points
  const order=waterhouseOrder(p)
  const college=gothicOrder(p,{stone:warm,trim:light,edge:dark})
  function string(f,y,around=[]){f.moulding({y,around,profile:drip,colour:light,range:720})}
  function lights(f,id,x,sill,width,height,n,{rise=.23,bar=0,cusps=3,style=order,hood=true}={}){
    const head={rise:Math.min(.52,width/n*.49),cusps}
    const light=bar?{tiers:[{head:bar},head]}:head
    style.window(f,{id,x,sill,width,height,rise,glass,pitch:.25,jamb:.093,mullion:.113,
      design:{lights:Array(n).fill(light)}})
    if(hood)style.label(f,{x,spring:sill+height-rise,width:width+.23,rise:rise+.096,drop:.12})
    f.box(x,sill-.045,.042,width+.29,.11,.257,dressed)
  }
  function opening(f,spec){
    f.opening({trim:dressed,glass:quarries,sill:material('ashlar',warm),bars:0,...spec})
  }
  function window(b,x,y,w,h,n=2,point=false){
    const rise=point?w*.41:0
    stoneWindow(b,x,y+rise/2,w,h+rise,n,light,glass,{
      kind:point?'pointed':'square',rows:h>2.4?6:4,bars:n>1?1:0,sill:warm,rise
    })
  }
  const portal=portals({stone:ash,trim:light})
  // The lower string course returns at each jamb. Keep the boards and
  // the wicket clear across their full height.
  function interruptedBelt(f,w,y,doors,width,tint=light){
    let left=-w/2
    for(const x of [...doors,w/2+width/2]){
      const right=x-width/2
      if(right>left)f.box((left+right)/2,y,.025,right-left,.122,.206,tint)
      left=x+width/2
    }
  }
  function belt(b,w,y,c=light){b.box(0,y,.025,w,.122,.206,c)}
  function turret(x,z,y,h,r,open=false){
    const f=face(p,x,z)
    f.cyl(0,y,0,r,r,h,ash,8)
    for(const v of [y-h/2+.31,y])f.cyl(0,v,0,r+.075,r+.063,.16,light,8)
    lantern(f,y+h/2,r,r*3.28,{open})
  }

  // Brackenbury Buildings and the Master's Lodgings. The arch is
  // traversable under the tower, with no ground-level collision slab.
  const waterhouse={
    source:"Valentine’s 1905 Balliol postcard, Oxford History, Broad Street north, Balliol College. OHC POX0119171, POX0150583, POX0145277, POX0089907. Victorian Web 4f. Street View June 2022. 25-inch OS and EA surface.",
    inferred:'Bay dimensions, inner cusps, leading and obscured court openings.',
    storeys:[.5,4.84,8.41],front:4.27,rear:-5.76,eaves:11.05,rise:5.7
  }
  const westRange=principal({...waterhouse,id:'waterhouse/west-range',left:-23,right:-3.27})
  const eastRange=principal({...waterhouse,id:'waterhouse/east-range',left:3.27,right:15})
  const wing=principal({...waterhouse,id:'waterhouse/east-wing',left:15,right:24.15,rear:-29.1,rise:5.84,cross:true,ends:1})
  const tower=building(face(p,0,4.62),{id:'balliol/waterhouse/gate-tower',period:1911,
    source:waterhouse.source+' Victorian Web, Balliol 1g. S. Cadman, Main Gate, Balliol College (2007), Wikimedia Commons.',
    inferred:'Vault section, heraldry, court face, gate depth, folded leaf profile and scroll dimensions.',
    width:6.54,depth:10.8,eaves:20.8,wall:limestone,storeys:[4.7,9.99,14.12,18.43]})
  // Stepped hood and springing course after the postcard and 1g.
  // Cadman's oblique shows the paired scrolls on the folded leaf.
  const mainGate={id:'gate',width:3.42,height:4.7,depth:10.8,gates:true}
  for(const k of D){
    const a=k*2.49
    p.box(a,1.6,-.78,1.56,6.2,10.8,limestone)
    p.block(a,-.78,1.56,10.8)
  }
  // The pierced parapet stands on the lead deck above the last string.
  p.box(0,12.12,-.78,6.54,14.84,10.8-2*facingDepth,limestone)
  gateRoof(face(p,0,-.78),19.55)
  turret(-2.71,-5.34,17.45,8.23,1.39)
  for(const k of D){
    const b=tower.elevation(k===1?'front':'quad',face(p,0,-.78+k*5.4,k===1?0:P),{base:4.7,top:19.54,skin:true})
    if(k>0)portal(b,mainGate)
    else b.part('gate',{kind:'passage',x:0,y:2.35,...mainGate})
    interruptedBelt(b,6.54,mainGate.height*.61,[0],mainGate.width+.72)
    for(const h of [9.99,14.12,18.43])string(b,h)
    b.moulding({y:19.35,profile:cornice,colour:light})
    for(let i=-5;i<=5;i++){
      b.box(i*.566,18.98,.15,.24,.4,.41,warm)
    }
    lights(b,'upper',0,14.47,2.517,3.641,3,{bar:1.32,rise:.19,hood:false})
    for(const i of D){
      lights(b,i<0?'left-lancet':'right-lancet',i*1.69,10.88,.712,2.45,1,{rise:.35})
      b.beam(i*1.02,13.22,.25,0,14.33,.25,.187,light)
    }
    oriel(b,'oriel',0,'tower')
    b.box(0,11.276,.187,1.071,.182,.666,light)
    order.label(b,{spring:13.036,width:1.108,rise:.807,drop:.113})
    drapedStatue(b,{x:0,y:11.36,z:.312,height:1.598,colour:light,bow:.135,twist:.117})
    b.box(0,5.484,.137,.797,.724,.342,light)
    shield(b,{x:0,y:5.484,z:.316,size:.614,colour:warm})
  }
  for(const k of D){
    const side=face(p,k*3.27,-.78,k*R)
    for(const h of [18.43,19.4])belt(side,10.84,h)
    for(let i=-8;i<=8;i++)side.box(i*.59,18.98,.15,.24,.4,.41,warm)
  }
  // Cadman and Street View (June 2022). The lower rail on the
  // west runs into the spring of each arch. Above it the shallow
  // lifts belong to pairs, never to the single lights beside the gate.
  const westFace=westRange.front,eastFace=eastRange.front
  const flowerAxes=[-7.725,-3.645,.395]
  let start=-westFace.w/2
  for(const x of flowerAxes){
    stringRail(westFace,3.39,start,x-1.241)
    start=x+1.241
  }
  stringRail(westFace,3.39,start,westFace.w/2,[4.495])
  stringRail(westFace,8.26,-westFace.w/2,westFace.w/2,[-7.725,.395,4.495])
  for(const f of [westFace,eastFace,wing.front]){
    string(f,.68)
    if(f===westFace)stringRail(f,5.24,-f.w/2,f.w/2)
    f.moulding({y:9.841,profile:cornice,colour:light,range:760})
    const n=Math.floor(f.w/.44)
    for(let i=0;i<n;i++)f.box(f.w*((i+.5)/n-.5),9.39,.104,.18,.26,.27,warm)
  }
  // Centres measured left-to-right from each range's midpoint. In the
  // 1905 Broad Street view the three pointed bays stop before the gate.
  function frontage(f,bays){
    for(const {id,x,gothic,oriel:projecting,attic=3.44} of bays){
      if(gothic){
        flower(order,f,id+'-ground',x)
        for(const k of D)opening(f,{id:id+'-cellar-'+k,kind:'square',x:x+k*.49,y:.355,
          width:.77,height:.392,lights:1,rows:1})
      }else if(projecting){
        for(const k of D)opening(f,{id:id+'-ground-'+k,kind:'square',x:x+k*1.113,y:2.245,width:.582,height:2.134,lights:1,rows:4})
        oriel(f,id+'-oriel',x,'pierced')
      }else{
        const single=id==='gate'
        opening(f,{id:id+'-ground',kind:'square',x,y:2.14,width:single?.811:1.49,height:2.04,lights:single?1:2,rows:5})
      }
      if(!projecting){
        const pair=attic>3
        opening(f,{id:id+'-upper',kind:'square',x,y:6.667,width:pair?1.64:.855,height:2.316,lights:pair?2:1,rows:2,bars:1})
        if(pair){
          f.cyl(x,6.645,.083,.08,.095,2.171,light,12)
          for(const y of [5.637,7.613])f.cyl(x,y,.083,.139,.138,.132,warm,12)
          if(f===eastFace||id==='west-1')guard(f,x,5.28,1.872)
        }
      }
      f.roofLight(id+'-attic',x,attic,attic>3?2.78:2.194,attic>3?2:1,lights)
    }
  }
  frontage(westRange.front,[
    {id:'west-1',x:-7.725,gothic:true},{id:'west-2',x:-3.645,gothic:true,attic:2.35},
    {id:'west-3',x:.395,gothic:true},{id:'west-4',x:4.495},{id:'gate',x:8.215,attic:2.35}
  ])
  frontage(eastRange.front,[
    {id:'gate',x:-4.215,attic:2.35},{id:'east-2',x:-.715,oriel:true},{id:'east-3',x:3.675}
  ])
  const end=wing.front
  for(const k of D){
    const hand=k<0?'left':'right'
    opening(end,{id:hand+'-ground',kind:'square',x:k*2.98,y:2.14,width:1.57,height:2.02,lights:2,rows:4,bars:1})
    opening(end,{id:hand+'-upper',kind:'square',x:k*2.19,y:6.63,width:1.17,height:2.38,lights:1,rows:6})
    opening(end,{id:hand+'-attic',kind:'pointed',x:k*2.67,y:9.715,width:.9,height:2.067,lights:1,rows:4,rise:.37})
  }
  oriel(end,'oriel',0,'east')
  verge(end,9.15,11.05,5.84)
  order.window(end,{id:'gable',x:0,sill:11.59,width:1.79,height:3.139,rise:1.189,glass,
    design:{tiers:[{head:2.107,arch:.447,lights:[{rise:.392,cusps:3},{rise:.392,cusps:3}]},
      {roundel:{y:2.537,radius:.289,foils:4}}]}})
  order.label(end,{spring:13.54,width:2.04,rise:1.31})
  end.box(0,10.015,.109,.675,.416,.556,light)
  drapedStatue(end,{x:0,y:10.223,z:.184,height:.94,colour:light,bow:.147})
  order.label(end,{spring:11.019,width:.704,rise:.342,drop:.112})
  turret(23.61,3.74,10.1,8.8,.73)
  for(const x of [-18.72,-6.59])westRange.roof.stack(x+13.135,0,19.04)
  eastRange.roof.stack(1.415,0,18.871)
  for(const z of [-6.85,-19])wing.roof.stack(-12.415-z,0,19.17)
  for(const x of [-5.68,-1.62,2.44,6.42])pipe(westRange.front,x,10.92)
  for(const x of [-2.47,1.48])pipe(eastRange.front,x,10.92)
  // The service court is only partly visible behind the hall in
  // POX0145276. Use simpler square casements below its gables.
  const service={source:'25-inch OS. Minn POX0145276, c.1900. Taunt POX0095074.',
    inferred:'Service door positions, attic lights and casement spacing.'}
  function rooms(b,n,door=-1,attic=false,mitres=[0,0]){
    const pitch=b.w/n
    b.moulding({y:3.77,mitres,profile:drip,colour:light})
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5)-b.w/2,w=Math.min(1.83,pitch-.73)
      if(i===door)portal(b,{id:'stair-'+i,x,width:1.43,height:2.757})
      else opening(b,{id:'kitchen-'+i,x,y:2.11,width:w,height:1.907,kind:'square',lights:2,rows:5})
      lights(b,'room-'+i,x,4.569,w,1.963,2,{hood:false})
      if(attic)b.roofLight('attic-'+i,x,Math.min(pitch-.41,2.58),1.92,1,lights)
    }
  }
  // POX0145277 looking towards the paired gables. The first bay
  // next to the chapel is lower than the bedroom windows to its right.
  function chambers(f,axes,doors,gables=[]){
    for(const y of [3.62,7.03])string(f,y)
    f.moulding({y:10.21,profile:cornice,colour:light})
    for(const [i,x] of axes.entries()){
      const id='room-'+(i+1),stair=doors.includes(i),gable=gables.includes(i)
      if(stair)portal(f,{id:'stair-'+i,x,width:1.43,height:2.88})
      else lights(f,id+'-lower',x,.91,1.79,2.13,2,{hood:false})
      for(const j of [1,2]){
        const y=stair?j*3.41+.46:j*3.41+.87
        lights(f,id+'-'+j,x,y,stair?1.31:1.86,2.06,2,{hood:!stair&&j===1})
      }
      if(!stair)f.roofLight(id+'-attic',x,gable?3.76:2.49,gable?3.42:2.02,gable?2:1,lights)
    }
  }
  chambers(wing.west,[-13.48,-9.72,-5.44,-1.67,2.06,6.35],[1,4],[0,2])
  chambers(wing.east,[-14.21,-10.12,-6.03,-1.94,2.15,6.24,10.33,14.42],[],[1,6])
  chambers(westRange.back,[-8,-4.34,-.34,3.87,7.81],[1],[3])
  chambers(eastRange.back,[-3.82,0,3.85],[0],[1])
  // Old Hall, library and Butterfield's chapel
  const medieval={wall:material('ashlar',warm),
    source:'Victorian Web, Front Quadrangle 1 and 2k. OHC POX0089907, POX0090108 (1911).',
    inferred:'Window sections, garden openings and lower lights behind planting.'}
  const library=principal({...medieval,id:'library',left:-23,right:-.4,rear:-35.2,front:-27.2,eaves:8.36,rise:2.79})
  const reading=principal({...medieval,id:'old-library',left:-34,right:-23,rear:-22.8,front:-5.76,
    eaves:8.63,rise:2.68,cross:true})
  const oldHall=principal({...medieval,id:'old-hall',left:-34,right:-23,rear:-38.43,front:-25.8,
    eaves:8.82,rise:2.46,cross:true,ends:2})
  const old=oldHall.gable('garden',face(p,-28.5,-38.43,P),11)
  for(const y of [.46,4.25,8.68])string(old,y)
  for(const x of [-3.7,0,3.7]){
    lights(old,'lower-'+x,x,1.12,1.47,1.91,2,{style:college})
    lights(old,'upper-'+x,x,5.16,1.99,2.39,3,{style:college})
  }
  p.box(-28.5,6.38,-24.3,11,5.24,3,warm)
  portal(face(p,-23,-24.3,R),{width:3,depth:11,height:3.76})
  function parapet(f,y){
    string(f,y-.17)
    college.battlement(f,{from:[-f.w/2,y-.1],to:[f.w/2,y-.1],count:Math.round(f.w/1.18),
      low:.52,high:1.06,depth:.41,trim:light})
  }
  // Four deep pointed bays turn the corner into eleven low heads.
  // Keep the transoms below the spring line through both ranges.
  for(const f of [reading.east,reading.west]){
    const axes=[-6.39,-2.13,2.13,6.39]
    for(const [i,x] of axes.entries()){
      college.window(f,{id:'reading-'+i,x,sill:1.67,width:2.24,height:5.93,rise:1.28,glass,pitch:.24,
        design:{tiers:[{head:2.18,lights:[{},{}]},
          {head:4.86,arch:.46,lights:[{rise:.58,cusps:3},{rise:.58,cusps:3}]},
          {roundel:{y:5.29,radius:.32,foils:4}}]}})
      college.label(f,{x,width:2.52,spring:6.32,rise:1.42,drop:.26})
      f.box(x,1.61,.057,2.62,.14,.34,light)
    }
    college.buttresses(f,{axes:[-4.26,0,4.26],base:-.45,stages:[
      {top:1.67,width:.61,depth:.71},{top:6.38,width:.49,depth:.46},{top:7.66,width:.42,depth:.27}]})
    parapet(f,8.63)
  }
  for(const f of [library.front,library.back]){
    for(let i=-5;i<=5;i++){
      const x=i*2.038
      lights(f,'desk-'+(i+6),x,3.54,1.381,3.78,2,{rise:.218,bar:1.46,cusps:5,style:college,hood:false})
      if(i===5)portal(f,{id:'door',x,width:1.35,height:2.81})
      else if(i%2===0)lights(f,'lower-'+(i+6),x,.99,1.48,1.83,3,{style:college,hood:false})
    }
    string(f,3.31)
    parapet(f,8.36)
  }
  const libDoor=face(library.front,10.19,0)
  for(const k of D)libDoor.beam(k*.992,2.55,.32,0,3.38,.32,.132,light)
  college.pinnacle(libDoor,{y:3.31,z:.32,width:.17,shaft:.17,height:.58,crockets:2,panel:false})
  ivy(library.front,[[-7.5,1.88,.14,3.63,1.46],[-1.71,2.06,.12,3.51,1.28],[5.82,1.76,.125,2.88,1.55],
    [-9.12,.83,.08,.43,1.02],[-3.6,1.07,.09,.57,1.28],[.47,1.03,.08,.32,1.23],[6.84,.83,.08,.55,.96]])
  ivy(reading.east,[[-2.66,2.32,.25,2.29,1.98],[-5.81,2.6,.16,1.68,2.41]])
  const hallWest=oldHall.west
  lights(hallWest,'hall',0,3.61,4.39,5.01,5,{rise:1.64,bar:1.85,cusps:5,style:college})
  for(const x of [-4.46,4.46])for(const y of [2.1,6.08])lights(hallWest,'side-'+x+'-'+y,x,y-1.04,1.52,2.08,2,{style:college})
  parapet(hallWest,8.82)
  // Butterfield's chapel. Balliol College Chapel, Notes on the History
  // and Interpretation of the Stained Glass (2019), pp.1–6,15. The CVMA
  // numbers run east to west. The south wall abuts Waterhouse for the
  // last two bays. Compare G. P. Landow's views 2k and 2, Victorian Web,
  // Oxford/Balliol (2012). Use the stonework only, before the 1912 reset.
  const red='#9e6351',chalk='#e1cfb2'
  const chapel=principal({id:'butterfield/chapel',left:-.4,right:23.5,rear:-39.1,front:-29.1,
    eaves:10.51,rise:7.46,ends:2,backId:'north',wall:material('ashlar',chalk),
    source:'Balliol College Chapel, Stained Glass (2019), pp.1–6,15. Victorian Web, Balliol 2 and 2k, Landow 2012. Taunt, POX0090299 and POX0089907, 1911.',
    inferred:'Bay sizes, north heads and foils. Wailes glass of 1859 represented by tone only.'})
  const butterfield=gothicOrder(chapel.front,{stone:chalk,trim:light,edge:red,style:'earlyEnglish'})
  // Stop each coloured stone course at the reveal. A continuous facing
  // laid over a cut wall would stripe the recessed glass.
  function courses(f,width,count,holes,gable=false){
    for(let i=0;i<count;i++){
      const y=1.1+i*1.086
      const edge=gable?Math.min(width/2,(17.9-y)*.67):width/2
      let from=-edge
      function strip(to){
        if(to>from)f.box((from+to)/2,y,.004,to-from,.294,.046,red)
      }
      for(const o of holes){
        if(Math.abs(o.y-y)>o.height/2+.147)continue
        strip(o.x-o.width/2)
        from=o.x+o.width/2
      }
      strip(edge)
    }
  }
  for(const k of D){
    const south=k>0,b=south?chapel.front:chapel.back
    const windows=south?[['sIV',2],['sIII',3],['sII',3]]:[['nII',2],['nIII',2],['nIV',3],['nV',3],['nVI',2]]
    const pitch=23.9/5
    const holes=windows.map(([id,lights],i)=>({
      id,x:(i-2)*pitch,y:6.18,
      width:lights===2?1.98:3.04,height:6.52,rise:lights===2?1.88:2.34,lights,rows:16
    }))
    courses(b,23.89,9,holes)
    for(const o of holes)chapelSide(butterfield,b,o)
    const axes=Array.from({length:windows.length+1},(_,i)=>(i-2.5)*pitch)
    butterfield.buttresses(b,{axes,base:-.52,stages:[
      {top:1.24,width:.87,depth:1.06},{top:4.49,width:.755,depth:.94},
      {top:7.76,width:.68,depth:.705},{top:10.23,width:.57,depth:.495}]})
    string(b,10.19)
    for(const x of axes){
      for(const [y,w,d] of [[1.1,.89,1.07],[4.32,.78,.96],[7.59,.7,.72]])
        b.box(x,y,d/2,w,.143,d+.028,red)
    }
    if(south)ivy(b,[[-7.17,3.11,1,.64,2.8],[-2.39,3.31,.99,.65,3.18],
      [-9.26,1.31,.16,1.96,1.12],[-4.88,1.72,.16,1.95,1.17],[.016,1.44,.16,1.86,1.28]])
    const end=chapel.gable(k>0?'east':'west',face(p,k>0?23.5:-.4,-34.1,k*R),10)
    const east={x:0,y:8.33,width:5.68,height:9.9}
    const rose={x:0,y:12.28,width:3.34,height:3.34}
    courses(end,10,15,k>0?[east]:[rose],true)
    verge(end,10,10.51,7.46)
    if(k>0){
      chapelEast(butterfield,end)
      butterfield.buttresses(end,{axes:[-4.36,4.36],id:'corner',base:-.46,stages:[
        {top:3.3,width:1.14,depth:1.19},{top:9.26,width:.96,depth:.95},{top:10.74,width:.84,depth:.68}],
        pinnacle:{width:.72,shaft:1.21,height:1.83,sides:8,crockets:3}})
      ivy(end,[[-2.96,1.64,.24,1.57,1.41],[.18,1.54,.18,2.16,1.21],[3.21,1.39,.16,1.27,1.08]])
    }else{
      const holes=[roundel(0,1.52,.354,6)]
      for(let i=0;i<8;i++){
        const a=i*P/4
        holes.push(roundel(.909*Math.sin(a),1.52+.909*Math.cos(a),.302,3,P/2-a))
      }
      plate(butterfield,end,{id:'rose',x:0,sill:10.61,width:3.34,height:3.34,rise:1.29,lights:1,holes})
    }
  }
  butterfield.finish()
  const spire=face(p,.22,-38.91)
  spire.cyl(0,7.79,0,1.21,1.21,16.46,chalk,8)
  for(let i=0;i<14;i++)spire.cyl(0,1.1+i*1.086,0,1.232,1.232,.302,red,8)
  lantern(spire,16.021,1.28,5.614,{open:true})

  // The two fronts of Keene's Fisher Building turn at Magdalen Street.
  // Earth plans and obliques at 319,52 and 291,51. The dormered range
  // east of it stops short of the turret at the Master's Lodgings.
  p=frame(-54,-6)
  const honey='#c9b692',pale='#d4c3a1'
  // POX0092948, POX0095515 and Victorian Web 4e. The garden front
  // has a doorway in the sash rhythm and ivy climbing its piers.
  const georgian={source:'Taunt POX0092948, POX0095515 (1912). Victorian Web 1c, 4e. 25-inch OS.',
    inferred:'Sash spacing, glazing bars, stair doors, roof and cornice sections.'}
  function classical(f,n,h,centre,door=-1,mitres=[0,0]){
    const ends={mitres,returns:mitres.map(m=>m?0:.119)}
    for(const y of [4.13,h-.47])f.moulding({y,profile:drip,colour:light,...ends})
    f.moulding({y:h-.11,profile:cornice,colour:light,range:840,...ends})
    const pitch=f.w/n
    for(let i=0;i<n;i++){
      const x=pitch*(i+.5-n/2)
      for(const [j,[y,H]] of [[2.26,2.03],[6.29,2.36],[h-1.81,1.53]].entries()){
        if(!j&&i===door){
          f.door({id:'garden-stair',x,width:1.42,height:2.88})
          continue
        }
        f.opening({id:'sash-'+i+'-'+j,kind:'sash',x,y,width:1.28,height:H,lights:3,rows:4})
        if(j===1)f.moulding({from:x-.843,to:x+.843,y:y+H/2+.245,colour:light,
          profile:profile(0,-.132).projection(.09).fillet(.113).ovolo(.107,.069).fillet(.056).points})
        if(!j&&door<0)for(let k=-3;k<=3;k++)f.box(x+k*.161,y,-.019,.022,H,.026,iron)
      }
    }
    if(centre){
      const span=pitch*3.15
      pediment(f,{y:h+.044,z:.277,width:span,rise:2.16,colour:light,stonework:pale})
      for(const k of D)f.box(k*(span/2-.18),h/2,.102,.43,h-.29,.258,light)
    }
  }
  const fisherSouth=principal({...georgian,id:'fisher-south',left:-79.65,right:-48.55,rear:-5.29,
    front:4.75,eaves:11.91,rise:2.11,wall:material('ashlar',pale),ends:2})
  classical(fisherSouth.front,11,11.91,true,-1,[1,0])
  classical(fisherSouth.back,11,11.91,false,6,[0,1])
  classical(fisherSouth.gable('west',face(p,-79.65,-.27,-R),10.04),3,11.91,false,-1,[1,1])
  fisherSouth.gable('east',face(p,-48.55,-.27,R),10.04)
  const link=principal({id:'lodgings',left:-48.55,right:-29,rear:-5.29,front:4.75,
    eaves:10.71,rise:4.18,wall:material('ashlar',honey),source:'Taunt POX0150291, 1913. Victorian Web 1d.',
    inferred:'Upper returns, hidden windows and stack sections.'})
  const lodgingCourt=principal({...service,id:'lodgings-court',left:-48.55,right:-34,rear:-12.32,front:-5.29,
    eaves:9.39,rise:3.84})
  range(-29,-23,-5.76,-1.22,8.49,2.91)
  range(-34,-29,-5.76,-5.29,8.49,0)
  rooms(lodgingCourt.back,4,0,true)
  const lodge=link.front
  for(const y of [4.1,7.89,9.136])string(lodge,y)
  lodge.moulding({y:9.29,profile:cornice,colour:light})
  for(const [i,x] of [-7.1,-2.82,1.86,6.94].entries()){
    if(i===1)portal(lodge,{id:'street-door',x,width:1.654,height:3.314})
    else lights(lodge,'lower-'+i,x,1.13,2.17,2.23,3,{hood:false})
    if(i===2)oriel(lodge,'oriel',x,'lodging')
    else lights(lodge,'upper-'+i,x,4.994,2.41,2.29,3,{hood:false})
    lodge.roofLight('attic-'+i,x,i?3.15:4.76,i?2.54:3.15,2,lights)
    if(i)pipe(lodge,x-2.02,9.131)
  }
  for(const x of [-73.7,-67.5,-60.9,-54.5])fisherSouth.roof.stack(x+64.1,0,15.18)
  for(const x of [-47,-38,-31])link.roof.stack(x+38.775,0,16.81)
  range(-29,-23,3.97,4.68,3.45,0)
  p.box(-26,3.49,4.31,6.1,.21,.91,light)
  // Hall, POX0119171. The round turret bears on a stepped cone and
  // has an open stage above the slit lights, immediately below the roof.
  for(let j=0;j<4;j++)p.cyl(-22.75,3.642+j*.172,3.95,.704+j*.137,.563+j*.137,.174,warm,8)
  for(const y of [5.49,8.39,10.88])for(const k of [-1,0,1]){
    const a=k*P/4
    const f=face(p,-22.75+1.084*Math.sin(a),3.95+1.084*Math.cos(a),a)
    window(f,0,y,.295,.926,1,true)
  }
  turret(-22.75,3.95,8.16,7.89,1.087,true)

  // West elevations. Local X runs south down the street. Set each bend
  // out from the 25-inch north plate rather than rotating the whole row.
  const salvinCores=masonryAssembly(p),serviceCores=masonryAssembly(p)
  function west(id,x,z,X,Z,d,h,r,c,evidence=georgian,cores){
    const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    const f=face(frame((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,a)
    const wall=material('ashlar',c)
    const b=building(f,{id:'balliol/'+id,width:w,depth:d,eaves:h,period:1911,wall,...evidence,
      roof:{rise:r,axis:'east-west',cover:material('slate',slate)}})
    if(cores)cores.add(id,f,block(0,-d/2,w,d-2*facingDepth,-1.24,h),wall)
    else f.box(0,h/2-.62,-d/2,w,h+1.24,d-2*facingDepth,wall)
    f.block(0,-d/2,w,d)
    const roof=collegeRoof(face(f,0,-d/2),{width:w,depth:d,y:h,rise:r,wall})
    roofs.push(roof)
    const opts={base:-1.24,skin:true}
    return [roof.side(b.elevation('front',f,opts),1),roof.side(b.elevation('garden',face(f,0,-d,P),opts),-1),roof]
  }
  const [fisher,garden,fisherRoof]=west('fisher-west',-79.15,-47.6,-79.65,-5.25,9.28,11.94,1.83,pale)
  classical(fisher,15,11.94,true)
  classical(garden,15,11.94,false,5)
  for(const x of [-17,-9,-1,7,15])fisherRoof.stack(x,0,15.04)
  const [basevi,rear,bristol]=west('bristol',-82.13,-69.2,-79.15,-47.49,9.56,10.81,2.53,honey)
  classical(basevi,7,10.81,false)
  classical(rear,7,10.81,false,3)
  for(const k of D){
    bristol.stack(k*7.64,0,14.72)
    pediment(rear,{x:k*7.336,y:10.86,z:.234,width:6.87,rise:1.327,colour:pale})
  }
  ivy(rear,[[-1.546,3.02,.103,.78,3.23],[1.85,4.17,.084,1.11,3.87],[.042,3.37,.104,1.47,.58]])
  // Salvin, 1853. Oxford History St Giles east, Salvin Buildings
  // (NHLE 1046768), Balliol Carvings and Inscriptions G.1. The tower
  // is at the cross on the north plate, opposite the end of Beaumont.
  // EA 1 m profile at N206544 gives 15–16 m above pavement.
  function salvin(id,x,z,X,Z,n){
    const [street,quad,roof]=west('salvin/'+id,x,z,X,Z,9.37,8.29,4.16,pale,{
      source:'NHLE 1046768, Victorian Web 1f, Oxford History St Giles east.',
      inferred:'Garden elevation, bay widths, attic openings and gable rise.'},salvinCores)
    const w=street.w
    for(const f of [street,quad]){
      const stairs=[]
      if(f===quad)for(let i=1;i<n;i+=3)stairs.push(w*((i+.5)/n-.5))
      interruptedBelt(f,w,.61,stairs,1.92)
      string(f,4.242)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        if(f===quad&&i%3===1)portal(f,{id:'stair-'+i,x:u,width:1.48,height:2.93})
        else lights(f,'ground-'+i,u,1.243,1.663,1.912,3,{hood:false,style:college})
        lights(f,'first-'+i,u,4.83,2.034,2.318,3,{bar:1.397,hood:false,style:college})
        f.roofLight('gable-'+i,u,3.964,2.95,2,lights)
        if(i%2===1&&f===street)roof.stack(u-w/n*.5,0,13.486)
      }
    }
  }
  salvin('gate-south',-86.02,-107.39,-85.62,-96.62,2)
  salvin('south',-85.62,-96.62,-82.13,-69.19,5)
  salvin('north',-85.86,-119.79,-86.02,-113.61,1)

  salvinCores.finish()
  const gate=face(frame(-81.3,-110.5),-86.02,-110.5,-R)
  const depth=9.55
  const salvinGate=building(gate,{id:'balliol/salvin/gate',period:1911,width:6.22,depth,eaves:14.83,
    wall:material('ashlar',pale),source:'NHLE 1046768, Victorian Web 1f.',inferred:'Oriel returns, support section and court lights.'})
  for(const k of D){
    masonry(gate,k*2.39,1.98,-depth/2,1.44,5.34,depth,pale,0,'ashlar')
    gate.block(k*2.39,-depth/2,1.44,depth)
  }
  gate.box(0,4.435,-depth/2,3.34,.43,depth,pale)
  masonry(gate,0,9.74,-depth/2,6.22,10.18,depth-2*facingDepth,pale,0,'ashlar')
  gate.box(0,14.89,-depth/2,6.34,.21,depth+.08,slate)
  for(const k of D){
    const front=salvinGate.elevation(k===1?'front':'garden',face(gate,0,k===1?0:-depth,k===1?0:P),{base:4.65,skin:true})
    if(k===1)portal(front,{id:'gate',width:3.34,height:4.22,depth,gates:true})
    const side=face(gate,k*3.11,-depth/2,k*R)
    for(const [f,w,n] of [[front,6.22,4],[side,depth,6]]){
      for(const y of [14.28,14.5,15.24])f.box(0,y,0,w+.23,.211,.41,y===14.28?warm:light)
      f.box(0,14.97,-.078,w,.94,.39,pale)
      for(let j=0;j<n;j++)f.box(w*(j/(n-1)-.5)*.89,15.73,-.081,.973,.762,.404,pale)
      if(f===side)window(f,-.39,12.42,1.08,1.72,2)
    }
    lights(front,'upper',0,11.891,1.32,1.69,2,{style:college})
    if(k===1)oriel(front,'oriel',0,'salvin')
    else lights(front,'lower',0,5.12,1.87,2.33,3,{style:college})
    lights(front,'middle',0,8.915,1.87,2.24,3,{style:college})
    for(const y of [.46,2.56,4.31])gate.box(k*2.68,y,.091,.71,.135,.31,light)
    gate.box(k*2.61,3.86,.116,.39,.44,.32,honey)
    gate.ball(k*2.61,3.91,.32,.17,.23,.136,light)
    gate.box(k*1.31,2.12,-5.42,.24,.39,.239,{gas:light})
    gate.box(k*1.46,2.39,-5.42,.49,.112,.418,iron)
  }
  const stair=face(gate,2.52,-9.6)
  stair.cyl(0,7.69,0,1.18,1.18,16.97,pale,8)
  stair.block(0,0,2.17,2.18)
  for(const y of [8.24,14.36,16.15])stair.cyl(0,y,0,1.28,1.31,.26,light,8)
  for(const k of D)for(const t of D)stair.box(k*.741,16.48,t*.741,.68,.61,.68,pale,P/4)
  for(const y of [4,7,10,13])stair.box(0,y,-1.162,.31,1.22,.122,glass)

  // Warren's 1906 yellow Guiting stone elevation, NHLE 1369624.
  // The grilled service arch faces the small court north of the Salvin turret.
  const warren=face(frame(-81,-130),-85.28,-129.45,-R+.061)
  const buff='#c59d66'
  const entry=face(warren,7.51,0)
  entry.w=4.44
  passageVault(entry,9.46,5.16,1.69,2.58,1.67,buff)
  const guiting=material('ashlar',buff)
  serviceCores.add('warren-ground',warren,block(-2.22,-4.73,15.02,9.46,-1.18,5.16),guiting)
  warren.block(-2.22,-4.73,15.02,9.46)
  serviceCores.add('warren-upper',warren,block(0,-4.73,19.46,9.46,5.16,11.62),guiting)
  collegeRoof(face(warren,0,-4.73),{width:19.46,depth:9.46,y:11.62,rise:2.81,wall:buff}).finish()
  warren.box(-2.22,1.02,.081,15.02,.196,.351,light)
  for(const y of [4.59,8.01,11.58])belt(warren,19.54,y)
  for(let i=-5;i<=5;i++){
    const x=i*.277
    entry.box(x,1.72,-.198,.042,3.66,.061,iron)
    entry.cyl(x,3.61,-.198,.008,.083,.164,iron,4)
  }
  for(const y of [.27,2.86,3.37])entry.box(0,y,-.198,3.29,.073,.094,iron)
  entry.obstacle(0,-.198,3.29,.085)
  for(const x of [-8.42,-6.04,-2.9,.18,3.23,7.49]){
    for(const y of [2.68,6.23,9.86]){
      if(x>6&&y<3)continue
      sash(warren,x,y,1.38,2.07)
      if(y===6.23)warren.box(x,y+1.29,.209,1.83,.182,.47,light)
    }
  }
  warren.gable(.18,11.64,0,1.06,2.99,10.36,buff,R)
  for(const k of D){
    warren.beam(.18+k*5.17,11.69,.57,.18,14.69,.57,.25,light)
    warren.box(.18+k*5.03,8.09,.111,.49,7.33,.364,honey)
    warren.box(.18+k*4.42,13.22,-3.41,.89,4.46,1.12,buff)
  }
  warren.cyl(.18,12.76,.58,.69,.69,.136,light,20,0,R)
  warren.cyl(.18,12.76,.679,.496,.496,.086,glass,20,0,R)
  warren.box(.18,4.66,.58,2.69,.19,1.24,light)
  warren.box(.18,5.58,1.14,2.69,.139,.18,light)
  for(let i=-5;i<=5;i++)warren.cyl(.18+i*.246,5.13,1.14,.063,.089,.828,honey,8)
  const bartizan=face(warren,9.61,.24)
  bartizan.cyl(0,8.23,0,.93,.93,8.56,pale,8)
  bartizan.cyl(0,3.61,0,.94,.27,.94,honey,8)
  for(const y of [4.12,8.35,12.42])bartizan.cyl(0,y,0,1.02,1.02,.177,light,8)
  for(const y of [6.31,10.46])bartizan.box(0,y,.91,.322,1.52,.109,glass)
  bartizan.cyl(0,13.52,0,.05,1.02,2.13,slate,8)
  const [house,houseRear]=west('north-house',-83.83,-152.54,-84.69,-139.1,10.07,10.61,2.7,pale,georgian,serviceCores)
  classical(house,4,10.61,false)
  classical(houseRear,4,10.61,false,1)
  // Dining hall, stairs and older service buildings
  p=frame(...hallFoot)
  const kitchens=principal({...service,cores:serviceCores,id:'kitchens',left:-76.3,right:-48.5,rear:-134.7,front:-126.55,
    eaves:9.23,rise:4.03})
  serviceCores.finish()
  const yard=principal({...service,id:'garden-court',left:-76.49,right:-60,rear:-118.64,front:-113.71,
    eaves:8.28,rise:4.19})
  range(-60,-54.16,-146,-134.7,9.66,3.14,true)
  range(-74,-60,-148,-142,7.91,3.27)
  range(-74,-62,-141.99,-134.7,6.51,3.23)
  rooms(yard.front,5,0,true)
  rooms(yard.back,5,2)
  rooms(kitchens.front,7,4,true)
  rooms(kitchens.back,7,1)
  const dining=principal({id:'waterhouse/dining-hall',left:-48.5,right:-12.61,rear:-134.7,front:hallFront,
    backId:'north',eaves:12.71,rise:6.57,ends:2,storeys:[1,4.47],
    source:'Victorian Web, Oxford/Balliol 3f and 3h, Landow. POX0095846, hall steps, 1909.',
    inferred:'Lateral spacing, opposite end, position and rise of stair, undercroft, boarded wicket and foil profiles.'})
  range(-44.2,-15.77,-142,-134.7,7.95,3.56)
  const stairRange=principal({...service,id:'hall-stair',left:-17,right:-11.23,rear:hallFront,front:-106.38,
    eaves:8.81,rise:3.87,cross:true,ends:1})
  const gardenRange=principal({...service,id:'garden-east',left:-11.23,right:-6.29,rear:-112.72,front:-94.35,
    eaves:8.11,rise:3.19,cross:true,ends:1})
  rooms(stairRange.west,3,0,false,[0,1])
  rooms(stairRange.front,2,-1,false,[1,0])
  rooms(gardenRange.west,5,2,false,[0,1])
  rooms(gardenRange.front,2,-1,false,[1,1])
  rooms(gardenRange.east,5,-1,false,[1,0])
  for(const [range,w,y,rise] of [[stairRange,5.77,8.81,3.87],[gardenRange,4.94,8.11,3.19]]){
    verge(range.front,w,y,rise)
    lights(range.front,'attic',0,y-.39,1.43,1.794,2,{rise:.34})
  }
  // The gable above the stair is framed by the paired chimney crowns
  // in Landow 3d and 3e. Leave daylight between its parapet shafts.
  const hallOrder=waterhouseOrder(dining.front)
  const hallBay=10
  dining.front.roofLight('stair-gable',hallBay,4.39,3.15,2,lights,1.59)
  for(const k of D)dining.roof.stack(hallBay+k*2.038,5.65,16.2)
  for(const hall of [dining.front,dining.back]){
    const south=hall===dining.front
    const axes=south?[-17.525,-12.5,-7.5,-2.5,2.5,7.5,12.5]:[-12.5,-7.5,-2.5,2.5,7.5,12.5]
    const piers=order.buttresses(hall,{axes,base:-.62,stages:[
      {top:4.46,width:.84,depth:1.02,weather:.38},{top:10.91,width:.674,depth:.737,weather:.52},
      {top:12.55,width:.578,depth:.282}]})
    hall.moulding({y:4.52,profile:drip,colour:light,around:piers,stopAt:south?[{x:10,width:3.72}]:[]})
    hall.moulding({y:12.534,profile:cornice,colour:light})
    for(let i=-3;i<=(south?2:3);i++){
      const x=i*5
      if(south&&x===hallBay){
        const {width,rise,landing,sections,front}=hallStair
        const landingFrame=face(hall,x,0)
        for(let j=-5;j<=5;j++)landingFrame.cyl(j*.369,12.763,.473,.076,.112,.59,light,8)
        for(const y of [12.44,13.08])landingFrame.box(0,y,.339,4.613,.147,.688,light)
        stairs(landingFrame,{sections,rise,guards:[],foundation:-.54,colour:warm})
        landingFrame.box(0,rise/2-.27,landing/2,width,rise+.54,landing,ash)
        hall.part('portal',{kind:'entrance',x,y:rise+1.443,width:2.39,height:2.886})
        portal(placed(hall,x,0,0,rise),{width:2.39,height:2.886,wicket:{sill:.1,height:1.98}})
        for(const k of D){
          const u=k*width/2
          landingFrame.beam(u,.67,front,u,rise+.67,landing,.23,light)
          landingFrame.obstacle(u,front/2,.24,front)
          for(let j=0;j<sections.length;j++){
            const z=sections[j][0][1],h=rise*j/(sections.length-1)+.64
            landingFrame.box(u,h/2-.21,z,.226,h+.42,.32,ash)
          }
          landingFrame.box(u,.82,landing/2,.235,2.58,landing,ash)
          landingFrame.box(u,.39,front,.44,1.16,.44,warm)
          landingFrame.cyl(u,1.52,front,.049,.078,1.21,iron,8)
          landingFrame.cyl(u,2.33,front,.241,.151,.48,{gas:light},6)
          landingFrame.cyl(u,2.68,front,.04,.291,.232,iron,6)
        }
      }else if(south)lights(hall,'undercroft-'+(i+4),x,1.07,2.19,2.27,3,{hood:false})
      hallWindow(hallOrder,hall,x,'hall-'+(i+4))
      if(!south||x!==hallBay)for(let j=-2;j<=2;j++)hall.box(x+j*.73,12.243,.128,.223,.312,.386,warm)
    }
    if(south)ivy(hall,[[7.49,2.32,1.04,.51,2.07],[8.21,3.94,.24,.8,.89],[-7.46,1.62,1.06,.51,1.23]])
  }
  for(const k of D){
    const f=dining.gable(k>0?'east':'west',face(p,k>0?-12.61:-48.5,-127.005,k*R),15.39)
    hallEnd(hallOrder,f)
    verge(f,15.39,12.71,6.57)
  }
  for(const roof of roofs)roof.finish()
  hallOrder.finish()
  order.finish()
  college.finish()
  turret(-47.8,-120,12.71,6.3,1.34)
  for(const y of [11.62,14.82])p.cyl(-47.8,y,-120,1.43,1.43,.27,light,8)
  for(const k of D){
    for(const y of [10.8,13.59])window(face(p,-47.8,-120+k*1.29,k>0?0:P),0,y,.48,1.33,1,true)
  }
  // Eastern garden boundary turns at the west end of the chapel.
  // NHLE 1046622 records rubble on the Trinity boundary. The short
  // western return and the cut stone copings are inferred.
  const gardenWall=material('rubble',warm),coping=reliefColour(light,'weatheredAshlar')
  function wall(x,z,X,Z){
    const u=(x+X)/2,v=(z+Z)/2,w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x)
    ground.box(u,1.36,v,w,3.2,.48,gardenWall,a)
    ground.box(u,2.97,v,w+.16,.19,.68,coping,a)
    ground.obstacle(u,v,w,.48,a)
  }
  wall(-6.63,-94.4,3.92,-59.8)
  wall(3.92,-59.8,6.43,-39)
  wall(-12.65,-134.6,-10.89,-111.27)
  wall(-76.28,-126.7,-77.35,-119)
  // Dashed gravel paths and lawns on the survey
  function lawn(x,z,w,d){bed(ground,x,z,w,d)}
  function path(w,...points){footpath(points.map(p=>ground.point(...p)),w)}
  lawn(-4,-16.47,38,21.73)
  for(const z of [-8.53,-24.29])path(4,[-22.97,z],[14.9,z])
  for(const x of [-20.51,0,12.93])path(3.7,[x,-25.47],[x,-7.36])
  path(1.74,[-19,-24.44],[0,-8.73],[13,-24.44])
  path(3.4,[0,-9],[0,5])
  path(3.32,[-87.42,-110.5],[-74,-110.5],[-70,-103])
  lawn(-51.6,-60.8,36,94.78)
  lawn(-20,-77.21,28.3,75.84)
  lawn(-38.67,-109.39,41.4,19.6)
  path(3.15,[-23,-24.3],[-38,-24.3],[-44,-29],[-43,-105],[-46,-110],[-46,-119])
  path(3.34,[-66,-8],[-66,-83],[-70,-103],[-52,-110],[-45,-109],[-22,-109],[-11,-98],[-10,-54],[-14,-46],[-43,-46],[-63,-51],[-66,-62],[-10,-62])
  path(3.12,[-22,-109],[doorX,-113],[doorX,hallFront])
  path(2.74,[-66,-81],[-43,-81])
  path(2.53,[-66,-15],[-50,-15],[-44,-29])
  // Planting inferred from the plan and the surviving belts of trees.
  for(const [x,z,h] of [
    [-58,-18,14],[-22,-43,14],[-30,-44,9],[-52,-98,8],[-59,-89,9],
    [-63,-68,8],[-50,-37,6],[-19,-87,10],[-34,-101,7],[-62,-32,9],
    [-58,-27,10],[-63,-24,6],[-55,-29,7],[-53,-76,11],[-68,-101,6],[-37,-41,6]
  ]){
    tree(s,...ground.point(x,z),h)
  }
}
