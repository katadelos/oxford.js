import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {barnyard} from './hardwickBarns.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,run,sides,pi,groundLevel,gradedSill} from '../../architecture/range.js'
import {gableFace} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofFootprint,roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {loft,revolve} from '../../architecture/geometry/surfaces.js'
import {path,parcel,gravel} from '../../landscape/cover.js'

// 1913. OS 25-inch SP3706, Hardwick Mill (Corn), closes 48–51.
// Take the inlet as origin. The east bank and the tail are distinct
// here, with a narrow way past the mill to the footbridge.
const source='NLS OS SP3706. NHLE 1368276. SMR 844, POX0419508 (1987–89).'
const stone=material('rubble','#b8a689'),dress=material('weatheredAshlar','#c9b697')
const brick=material('brick','#90573f'),cream='#ded4bc',wood='#67503a',oak='#504031'
const iron='#363333',slates='#71695e',base=-1.18
const packed={colour:'#958369',height:0,priority:22}

// These rooms have open ground floors. The wall faces own the reveals
// and only the solid intervals below the lintels impede a walker.
function barrier(f,doors=[]){
  let left=-f.w/2
  for(const [x,w] of [...doors,[f.w/2,0]]){
    const right=x-w/2
    if(right>left)f.obstacle((left+right)/2,-.08,right-left,.16)
    left=x+w/2
  }
}

function casement(f,id,x,y,w=1.09,h=1.13){
  f.opening({id,kind:'casement',x,y,width:w,height:h,lights:2,rows:3,trim:material('paint',cream)})
  f.box(x,y+h/2+.076,-.038,w+.39,.152,.199,wood)
}

function entry(f,id,x,front=false){
  const width=front?1.17:1.1,height=front?2.08:1.96,sill=gradedSill(f,x,width,.057)
  const fanHeight=front?.32:0
  // NHLE 1368276 describes six panels. The working leaf has four.
  f.door({id,x,width,height,sill,
    kind:front?'panelled':'boarded',walkThrough:front?'left':'right',paint:front?cream:wood,trim:front?cream:oak})
  if(front){
    f.opening({id:'overlight',kind:'fixed',x,y:sill+height+fanHeight/2,width,height:fanHeight,
      lights:4,rows:1,trim:material('paint',cream),sill:false})
  }
  f.box(x,sill+height+fanHeight+.081,-.064,width+.4,.162,.236,oak)
  f.box(x,sill-.132,.05,width+.18,.264,.54,dress)
  barrier(f,[[x,width]])
  return sill+height
}

// The small two-leaf dormers have square panes and timber cheeks.
// The long roof dies into the back of the bargeboards at the same
// pitch as the two valleys, leaving a pentagonal opening in the slates.
function attic(f,model,id,x,pitch){
  const z=-.658,y=5.21+(.141-z)*pitch,top=y+1.025,rise=.474
  const a=.509,run=(top-y)/pitch,end=run+rise/pitch,p=face(f,x,z)
  const g=model.elevation(id,p,{width:2*a,base:y,top,skin:true,wall:material('wood',wood)})
  g.opening({id:'pair',x:0,y:y+.516,width:.879,height:.864,kind:'casement',lights:4,rows:3})
  const trim=retain(g,'hardwick-dormer')
  trim.box(0,y+.521,.016,.055,.892,.09,cream)
  const draw=mouldings(p,1600),timber=new Color('#75604a'),roofs=[]
  draw(timber,[-a,top,0],[a,top,0],[0,top+rise,0])
  for(const u of [-a,a]){
    draw(timber,[u,y,0],[u,top,0],[u,top,-run])
    roofs.push([[u,top,.128],[u,top,-run],[0,top+rise,-end],[0,top+rise,.128]])
    trim.beam(u,top-.041,.086,0,top+rise-.041,.086,.086,cream)
    trim.box(u*.91,y+.515,.022,.061,1.029,.083,cream)
  }
  roofPlanes(p,{faces:roofs,colour:slates,thickness:.069})
  return {plan:[[-a,0],[a,0],[a,-run],[0,-end],[-a,-run]].map(([u,v])=>[x+u,z+v]),upstand:.056,apron:.086}
}

function flue(f,x,z,h){
  f.box(x,h-2.112,z,.629,1.88,.724,stone)
  f.box(x,h-1.171,z,.691,.115,.788,dress)
  f.box(x,h-.566,z,.598,1.132,.679,brick)
  f.box(x,h-.1,z,.655,.108,.746,brick)
  f.box(x,h+.004,z,.47,.017,.561,iron)
  f.flue(x,h,z)
  return {plan:roofFootprint({x,z,width:.638,depth:.734}),upstand:.12,apron:.081}
}

// NHLE: C18 front, earlier framed rear arm. The small-paned sashes in
// POX0419508 and Google May 2025 (E437890 N206041, E437900 N206044)
// have six panes in EACH leaf. The dormers are further apart than the
// outer sashes. EA 1 m DSM section E437892 gives an 8.03 m crest and
// pitches of 41.5° / 44.6°. Keep the back off the modern concrete tiles.
function house(axis,id){
  const w=10.36,d=5.52,h=5.21,r=2.82
  const f=face(axis,.64,27.74),wall=material('weatheredAshlar','#c5b493')
  const model=building(f,{id,period:1913,width:w,depth:d,eaves:h,base,wall,source,
    roof:{rise:r,cover:slates},inferred:'Eaves, front width within OS and DSM limits, rear passage and room fittings.'})
  f.footprint(0,-d/2,w,d)
  const front=model.elevation('front',f,{width:w-.32,skin:true})
  for(const [i,x] of [-2.29,.28,2.51].entries()){
    for(const y of i===1?[4.18]:[1.519,4.18]){
      front.opening({id:(y>2?'upper-':'lower-')+i,kind:'sash',x,y,width:.893,height:1.51,
        lights:3,rows:4,trim:material('paint',cream)})
      front.box(x,y+.82,-.054,1.274,.13,.173,wood)
    }
  }
  entry(front,'panelled-door',.28,true)
  const rear=model.elevation('rear',face(f,0,-d,pi),{width:w-.32,skin:true,wall:stone})
  for(const y of [1.54,4.07])casement(rear,'west-'+y,2.68,y)
  rear.aperture({x:-1.31,width:1.4,base,top:2.26,part:'passage'})
  barrier(rear,[[-1.31,1.4]])
  for(const k of sides){
    const end=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(end,{width:d,base,eaves:h,rise:r,wall:stone})
    const g=model.elevation(k<0?'west':'east',end,{width:d,top:h+r,wall:stone})
    barrier(g)
  }
  f.box(0,2.792,-d/2,w-.29,.201,d-.28,wood)
  f.box(0,h-.068,-d/2,w,.128,d,wood)
  f.box(0,h-.045,.098,w+.067,.09,.122,iron)
  // The open fireplace with its timber bressumer is on the left.
  f.box(-4.98,1.229,-2.79,.127,2.55,1.93,'#3f3731')
  for(const k of sides)f.box(-4.64,.536,-2.79+k*.944,.761,2.21,.34,stone)
  f.box(-4.587,1.781,-2.79,.891,.287,2.398,oak)
  f.box(-4.644,2.325,-2.79,.716,.811,2.221,stone)
  f.obstacle(-4.549,-2.79,1.116,2.338)
  roomFittings(f)
  const pitch=r/(d/2+.141)
  const openings=[attic(f,model,'west-dormer',-2.835,pitch),attic(f,model,'east-dormer',2.751,pitch)]
  for(const k of sides)openings.push(flue(f,k*4.799,-d/2,9.18))
  openings.push(flue(f,1.967,-9.866,8.84))
  // The long roof belongs to the early wing and mill together. One
  // envelope cuts both valleys at its meeting with the taller house.
  const end=27.74+2.94+.092
  roofPlanes(f,{colour:slates,thickness:.122,openings,wings:[
    {width:w+.16,depth:d+.282,y:h,rise:r,z:-d/2},
    {width:end-d/2,depth:axis.w+.286,y:4.78,rise:2.61,x:axis.w/2-.64,z:-(end+d/2)/2,yaw:pi/2}
  ]})
  parcel([[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(p=>f.survey(...p)),packed)
  path([[-13112,442],[-13110.3,436],f.survey(.28,.16)],1.11,gravel)
}

// Hearth furniture and the table by the light are conjectural. Keep
// both the leaf's swing and the turn towards the service door free.
function roomFittings(f){
  const grate=retain(f,'hardwick-grate')
  const y=Math.max(groundLevel(f,-3.66,-2.79),groundLevel(f,-2.14,-1.16),groundLevel(f,-2.36,-4.54))+.027
  // The stone-flagged hearth bay stops short of the door swing.
  f.box(-2.944,y-.121,-2.76,4.216,.242,5.222,stone)
  f.box(-4.255,y+.019,-2.79,1.505,.104,2.287,dress)
  for(const k of sides){
    grate.box(-4.566,y+.208,-2.79+k*.456,.478,.066,.067,iron)
    for(const x of [-4.771,-4.37])grate.box(x,y+.15,-2.79+k*.456,.063,.203,.066,iron)
  }
  for(let j=-3;j<=3;j++)grate.box(-4.564+j*.064,y+.266,-2.79,.037,.064,1.069,iron)
  const t=face(f,-2.143,-1.163),h=y+.766
  for(let j=-1;j<=1;j++)t.box(0,h,j*.254,1.737,.057,.249,'#95704d')
  for(const k of sides){
    t.box(0,h-.102,k*.266,1.493,.162,.067,wood)
    t.box(k*.706,h-.103,0,.071,.161,.586,wood)
    for(const l of sides)t.box(k*.71,h-.507,l*.271,.086,.966,.093,oak)
  }
  t.obstacle(0,0,1.744,.75)
  const settle=face(f,-2.364,-4.541),seat=y+.443
  settle.box(0,seat,0,1.91,.072,.521,'#825c3c')
  for(const k of sides){
    settle.box(k*.88,seat-.143,0,.079,.811,.526,wood)
    settle.box(k*.88,seat+.173,-.233,.095,.85,.083,oak)
  }
  for(const y of [.298,.519])settle.box(0,seat+y,-.215,1.74,.184,.051,wood)
  settle.obstacle(0,0,1.91,.546)
}

// NHLE describes the bracketed cover and plank door, stone lintels,
// chamfered beams and plate of the earlier framed range. The casements
// were replaced in the C20. Keep the three bays, infer simple lights.
function wing(f,id){
  const d=f.w,w=22.22-9.3,mid=9.3+w/2,h=4.78
  const west=face(f,0,mid,-pi/2)
  const model=building(west,{id,period:1913,width:w,depth:d,eaves:h,wall:stone,base,
    source,roof:{rise:2.61,cover:slates},inferred:'Yard door position, pre-replacement windows, hearth, link to front range.'})
  west.footprint(0,-d/2,w,d)
  const yard=model.elevation('yard',west,{skin:true})
  const river=model.elevation('water',face(f,d,mid,pi/2),{skin:true})
  const x=-3.84,head=entry(yard,'service',x)
  yard.box(x,head+.303,.381,1.72,.11,.799,'#73706c',0,0,.044)
  for(const k of sides){
    const u=x+k*.673
    yard.box(u,head+.139,.331,.121,.155,.751,wood)
    yard.beam(u,head-.431,.044,u,head+.109,.593,.111,wood)
    yard.box(u,head-.171,.033,.127,.721,.139,wood)
  }
  for(const [i,u] of [-3.84,.14,4.11].entries()){
    casement(yard,'upper-'+i,u,3.828,1.221,1.17)
    casement(river,'bank-'+i,-u,1.477,1.119,1.217)
    if(i!==1)casement(river,'chamber-'+i,-u,3.777,1.041,1.163)
  }
  barrier(river)
  west.box(0,2.632,-d/2,w,.123,d-.32,wood)
  for(const u of [-5.61,-1.99,2.22,5.51]){
    west.box(u,2.48,-d/2,.207,.218,d-.32,oak)
    for(const k of sides)west.box(u,2.371,-d/2+k*(d/2-.44),.206,.16,.602,oak)
  }
  for(const z of [-.256,.256-d])west.box(0,2.509,z,w,.232,.175,oak)
  // Stone hearth deep enough to see the two lintel leaves on stepping in.
  for(const k of sides)west.box(3.78+k*1.02,.571,-.604,.3,2.16,.924,stone)
  west.box(3.78,.587,-.179,1.744,2.237,.065,'#403932')
  for(const z of [-.443,-.916])west.box(3.78,1.82,z,2.49,.356,.461,dress)
  west.box(3.78,2.226,-.65,2.28,.466,.87,stone)
  west.obstacle(3.78,-.625,2.38,1.18)
  parcel([[0,9.3],[d,9.3],[d,22.22],[0,22.22]].map(p=>f.survey(...p)),packed)
}

// The medieval opening survives in a later corn mill. Cut through
// the stone, including the return beyond the chamfer. Oak leaf shown
// folded back inside the mill, clear of the grain route.
function millDoor(f,x,width){
  const sill=gradedSill(f,x,1.28,.041),head=sill+2.461,top=head+.26
  const frame=retain(face(f,x,0),'hardwick-stone-door')
  f.aperture({part:'grain-door',x,width,base:sill,top})
  f.part('grain-door',{kind:'entrance',x,width:1.24,y:(sill+head)/2,height:head-sill,sill,depth:-.39})
  const cut=d=>openingContour({width:1.24+2*d,sill,head:head+d,rise:.732+d,pointed:true,steps:9})
  wallOpening(frame,{width,base:sill,top,depth:.39,front:new Color('#cfbea0'),back:new Color(stone.tint),
    layers:[{cut:cut(.066),depth:0},{cut:cut(0),depth:.081},{cut:cut(0),depth:.271},{cut:cut(.092),depth:.39}]})
  // The joints through the simple chamfer terminate at the arris.
  // Division into three courses and three voussoirs per side is inferred.
  const draw=mouldings(frame,185),joint=new Color('#988566'),throat=cut(0),outer=cut(.066)
  const project=(u,v,t)=>u.map((a,i)=>a+(v[i]-a)*t)
  for(const i of [4,7,10,13,16]){
    const a=outer[i],b=throat[i],c=project(b,a,3.31)
    const l=project(a,outer[i-1],.036),r=project(a,outer[i+1],.036)
    draw(joint,[...l,.004],[...r,.004],[...c,.004])
  }
  for(const k of sides)for(const n of [1,2,3]){
    const y=sill+1.729*n/3
    draw(joint,[k*.688,y,.005],[k*.904,y,.005],[k*.904,y+.009,.005],[k*.688,y+.009,.005])
  }
  frame.box(0,sill-.153,-.119,1.572,.306,.859,dress)
  const leaf=retain(face(frame,-.651,-.415,pi/2),'hardwick-folded-door')
  const outline=cut(.04).map(([x,y])=>[x+.66,y+.008])
  loft(leaf,new Color(wood),[0,-.069].map(z=>outline.map(p=>[...p,z])),{smooth:false,caps:true,range:380})
  const board=mouldings(leaf,185),seam=new Color(oak)
  for(let i=1;i<8;i++){
    const u=i*.165
    board(seam,[u,sill+.01,.004],[u+.01,sill+.01,.004],[u+.01,sill+1.793,.004],[u,sill+1.793,.004])
  }
  for(const h of [.326,1.527]){
    leaf.box(.577,sill+h,.012,1.145,.061,.036,iron)
    leaf.cyl(0,sill+h,.012,.038,.038,.243,iron,8)
  }
  leaf.obstacle(.666,-.036,1.33,.112)
}

// J.F. Carter, Witney Watermills, Oct 1969 pp.2–3: same southern
// river branch. Church Mill, Standlake provides the analogy for the
// internal 8 ft 4 in undershot wheel, cast frame and wooden floats.
// No claim that this shaft layout or the 1913 state of use is known.
function wheel(f){
  const y=groundLevel(f,f.w/2,0)+.035,axis=y+.995,x=f.w/2
  const wheel=retain(face(f,x,0),'hardwick-wheel'),radius=1.198
  wheel.cyl(0,axis,0,.121,.121,3.973,iron,12,0,pi/2)
  for(const k of sides){
    wheel.box(0,axis-.912,k*1.693,.79,1.593,.37,stone)
    wheel.box(0,axis-.105,k*1.693,.936,.181,.42,wood)
    wheel.cyl(0,axis,k*.943,.262,.262,.215,iron,12,0,pi/2)
    for(let n=0;n<8;n++){
      const t=n*pi/4
      wheel.beam(0,axis,k*.943,Math.cos(t)*radius,axis+Math.sin(t)*radius,k*.943,.1,iron)
    }
  }
  for(let n=0;n<20;n++){
    const t=n*pi/10,u=Math.cos(t),v=Math.sin(t)
    wheel.box(radius*u,axis+radius*v,0,.166,.088,2.168,n%2?wood:oak,0,t+.149)
    for(const k of sides)wheel.box(1.106*u,axis+1.106*v,k*.943,.149,.358,.073,iron,0,t)
  }
  wheel.obstacle(0,0,2.58,3.038)
  const rack=face(f,0,0,-pi/2)
  for(const k of sides){
    rack.box(k*1.599,y+.531,.258,.238,2.134,.277,oak)
    rack.box(0,y+.96+k*.39,.227,3.338,.111,.106,iron)
  }
  for(let i=-8;i<=8;i++)rack.box(.174*i,y+.572,.264,.039,1.614,.045,iron)
  rack.obstacle(0,.188,3.51,.349)
}

// Two C18 hoppers on barrels and turned supports survive (NHLE).
// Seat the throat over the barrel centre. Their position along the
// rear of the room and the turner's section are conjectural.
function hopper(f,x,z){
  const p=face(f,x,z),timber=new Color('#865d36'),stave=new Color(wood)
  revolve(p,stave,[[-.29,.484],[.244,.518],[.78,.478],[.879,.443]],{steps:16,faceted:true})
  for(const [y,r] of [[.179,.528],[.709,.5],[.835,.476]])p.cyl(0,y,0,r,r,.058,iron,16)
  p.cyl(0,.903,0,.577,.577,.096,oak,16)
  const ring=(y,w)=>[[-w,y,w],[w,y,w],[w,y,-w],[-w,y,-w]]
  loft(p,timber,[ring(.924,.126),ring(1.183,.129),ring(1.77,.566),ring(1.868,.566),
    ring(1.868,.527),ring(1.778,.527),ring(1.19,.087)],{smooth:false})
  for(const k of sides)for(const j of sides)revolve(p,stave,
    [[.946,.061],[1.052,.061],[1.093,.033],[1.267,.049],[1.35,.032],[1.46,.065],[1.64,.066]],
    {x:k*.358,z:j*.358,steps:8,range:185})
  p.obstacle(0,0,1.139,1.139)
}

function mill(f,id){
  const d=f.w,w=12.24,h=4.78,mid=3.18
  const east=face(f,d,mid,pi/2)
  const model=building(east,{id,width:w,depth:d,eaves:h,wall:stone,base,period:1913,
    source,roof:{rise:2.61,cover:slates},
    inferred:'Race head, wheel type after Carter (1969) p.3, door station, height and lights. Two hoppers after NHLE.'})
  east.footprint(0,-d/2,w,d)
  for(const k of sides){
    const a=model.elevation(k>0?'tail':'head',k>0?east:face(f,0,mid,-pi/2),{skin:true})
    const x=k*mid
    a.aperture({part:'race',x,width:3.02,top:2.483})
    a.part('race',{kind:'passage',x,width:3.02,y:1.24,height:2.48})
    a.box(x,2.612,-.023,3.541,.258,.344,oak)
    for(const j of sides){
      const u=x+j*1.637
      a.box(u,.412,.14,.254,3.012,.646,stone)
      a.box(u,2.247,.064,.321,.174,.551,dress)
    }
    casement(a,'wheel-light',x,3.673,.839,.983)
    if(k>0){
      // The brickwork dies into the jamb. Keep a single arris along
      // the full height of the joint, including the short spandrel.
      const door=mid-6.08,stoneWidth=1.81,left=door+stoneWidth/2,right=1.029
      const width=right-left,u=(right+left)/2
      a.aperture({part:'infill',x:u,width,top:h})
      const panel=model.elevation('infill',face(a,u,-.046),{skin:true,width,wall:brick})
      casement(panel,'loft-light',0,3.708,.891,.967)
      millDoor(a,door,stoneWidth)
      barrier(a,[[door,1.24]])
    }else{
      a.door({id:'rear-door',kind:'boarded',x:3.037,sill:gradedSill(a,3.037,1.09),height:2.013,
        width:1.09,walkThrough:'right',paint:oak,trim:wood})
      barrier(a,[[3.037,1.09]])
    }
  }
  const end=face(f,d/2,-2.94,pi)
  gableFace(end,{width:d-.32,base,eaves:h,rise:2.61,wall:stone})
  const north=model.elevation('north',end,{width:d-.32,top:h+2.61})
  casement(north,'loft',0,4.04,.784,1.026)
  barrier(north)
  f.box(d/2,1.8,9.22,d-.32,5.96,.16,stone)
  f.obstacle(d/2,9.22,d-.32,.16)
  f.box(d/2,2.681,mid,d-.32,.213,w-.32,wood)
  for(const z of [1.749,5.461,8.808])f.box(d/2,2.46,z,d-.32,.224,.237,oak)
  for(const k of sides){
    const z=k*1.708
    f.box(d/2,.261,z,d-.32,1.973,.354,stone)
    f.obstacle(d/2,z,d,.36)
    f.box(d/2,1.38,z,d-.29,.148,.332,wood)
  }
  wheel(f)
  for(const z of [3.557,7.96])hopper(f,1.141,z)
  parcel([[0,1.773],[d,1.773],[d,9.3],[0,9.3]].map(p=>f.survey(...p)),packed)
}

export const hardwickFarm=(s)=>{
  const race=run(-13103.25,399.5,-13098.1,400.62)
  const axis=face(race,-race.w/2,0)
  axis.w=race.w
  house(axis,'hardwick/mill-house')
  wing(axis,'hardwick/mill-wing')
  mill(axis,'hardwick/corn-mill')
  barnyard(s,axis)
}
