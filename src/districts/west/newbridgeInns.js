import {rose,bush,northDoor,tapDoor,barDoor} from './newbridgeLevels.js'
import {Color,Vector3} from 'three'
import {placed,retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,run,sides,pi} from '../../architecture/range.js'
import {gableFace,wallInfill} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {bottle,china} from '../../architecture/shopVessels.js'
import {tankard,beerEngine,goblet} from '../../architecture/innFittings.js'
import {kettle,coffeePot} from '../../architecture/copperware.js'
import {bread} from '../../architecture/foodDisplay.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../../architecture/roofs/rainwater.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {willow,broadleaf,shrub} from '../../landscape/trees.js'

// 1900. OS SP4001, plots 130 and 2. POX0071339 (June 1903) shows
// THE ROSE INN on the actual wall, despite Rose & Crown on the plan.
// POX0063971 (Aug 1898), POX0202252 (1911) show the raised northern
// roof, box light and two lower dormers. Omit the later long upper
// course of windows in the 2001 comparison POX0250310.
const stone=material('rubble','#bdaf93'),slab=material('ashlar','#cebea1')
const lime=material('render','#d2c7ae'),red=material('brick','#884e38')
const milk=material('paint','#e1d9c8'),oak='#65422b',coal='#342d25',board='#996d48'
const slate='#797264',paint='#434934'
function frame(p){
  const g=run(p.a,p.b,p.A,p.B)
  return placed(g,-p.w/2,0,0,p.y-g.datum)
}

function stack(f,x,z,y,width=.84,pots=0){
  f.box(x,y-.26,z,width,3.31,.67,red)
  for(const h of [1.12,1.34])f.box(x,y+h,z,width+.13,.106,.787,red)
  for(let i=0;i<pots;i++){
    const u=x+(i-(pots-1)/2)*.35
    f.cyl(u,y+1.704,z,.12,.145,.655,'#ae6846',10)
    f.cyl(u,y+2.03,z,.147,.147,.062,'#955c3f',10)
    f.cyl(u,y+2.064,z,.109,.109,.015,coal,10)
  }
  f.flue(x,y+1.42+(pots?.65:0),z)
}

// Leave light through the rooms right up to the deep stone sills.
// The meeting rails are heavier than the horizontal glazing bars.
function light(f,id,x,y,w,h,n=3,kind='casement',rows=3){
  const spec={id,x,y,width:w,height:h,kind,rows,lights:n,trim:milk,sill:slab}
  if(y>2.7)return f.opening(spec)
  f.opening(spec,()=>{
    clearPane(f,x,y,w-.056,h-.074)
    const base=y-h/2
    f.box(x,base-.044,-.036,w+.167,.087,.332,slab)
    f.box(x,y+h/2+.085,-.029,w+.36,.17,.212,oak)
    for(const k of sides)f.box(x,y+k*(h/2-.031),-.127,w,.062,.091,milk)
    for(let i=0;i<=n;i++){
      const u=x+w*(i/n-.5)
      f.box(u,y,-.097,i===0||i===n?.082:.052,h,.093,milk)
    }
    for(let i=1;i<rows;i++){
      const sash=kind==='sash'&&i===rows/2
      f.box(x,base+i*h/rows,sash?-.078:-.109,w-.045,sash?.062:.024,sash?.112:.042,milk)
    }
  })
}
function entry(f,id,x,canopy,rise){
  f.door({id,x,width:1.136,height:2.085,sill:.021,paint,trim:milk,kind:'panelled',walkThrough:'left'})
  for(let i=0;i<2;i++)f.box(x,-.146-(1+i)*rise,.19+i*.355,1.61+.18*i,.292,.37,slab)
  if(!canopy)return
  const g=retain(face(f,x,0),'porch-timber')
  for(const k of sides){
    g.box(k*.726,2.083,.363,.106,.123,.78,milk)
    g.beam(k*.726,1.657,.044,k*.726,2.05,.62,.079,milk)
    g.beam(k*.817,2.164,.806,0,2.708,.806,.085,milk)
  }
  g.gable(0,2.165,.387,.758,.488,1.56,lime,pi/2)
  roofPlanes(g,{wings:[{z:.422,width:.925,depth:1.72,y:2.15,rise:.58,yaw:pi/2}],thickness:.091,colour:slate})
}

function attic(model,f,id,x,eave,pitch,width,h,z=-.51){
  const start=eave-z*pitch,top=start+h,d=h/pitch,rise=width*.415,t=(h+rise)/pitch
  const g=face(f,x,z),a=width/2,faces=[],draw=mouldings(g,1600)
  gableFace(g,{width,base:start,eaves:top,rise,wall:lime})
  const end=model.elevation(id,g,{width,base:start,top:top+rise,wall:lime})
  light(end,'light',0,start+h*.5,width-.214,h-.093,2,'casement',2)
  for(const k of sides){
    const u=k*a
    draw(new Color('#8f836c'),[u,start,0],[u,top,0],[u,top,-d])
    g.beam(u,top,.097,0,top+rise,.097,.092,milk)
    faces.push([[u,top,.144],[u,top,-d],[0,top+rise,-t],[0,top+rise,.144]])
  }
  roofPlanes(g,{faces,thickness:.086,colour:slate})
  return {plan:[[-a,0],[a,0],[a,-d],[0,-t],[-a,-d]].map(([u,v])=>[u+x,v+z]),apron:.08,upstand:.055}
}

function room(f,w,d,doors,ceiling){
  f.footprint(0,-d/2,w,d)
  f.box(0,-.089,-d/2,w-.183,.178,d-.18,board)
  f.box(0,ceiling+.063,-d/2,w-.19,.126,d-.22,lime)
  for(let x=-w/2+1.48;x<w/2-.39;x+=1.74)f.box(x,ceiling-.095,-d/2,.138,.197,d-.24,oak)
  let left=-w/2
  for(const x of [...doors,w/2+.575]){
    const end=x-.575
    f.obstacle((left+end)/2,-.098,end-left,.196)
    f.box((left+end)/2,.086,-.171,end-left,.172,.056,oak)
    left=x+.575
  }
  f.obstacle(0,.097-d,w,.194)
}

// Both rooms are interpretations. Leave the threshold and aisle free.
function settle(f,x,z,length,setting){
  const g=face(f,x,z)
  g.box(0,.507,0,length,1.012,.098,oak)
  g.box(0,.438,.24,length,.085,.47,board)
  g.box(0,1.035,0,length+.064,.071,.135,board)
  for(const k of sides){
    g.box(k*(length/2-.09),.34,.222,.085,.68,.514,oak)
    for(const j of sides)g.box(k*(length/2-.252),.378,1.12+j*.31,.092,.76,.084,oak)
  }
  g.box(0,.761,1.12,length-.176,.087,.846,board)
  g.obstacle(0,.71,length,1.62)
  const top=.8045
  if(setting==='meal'){
    bread(face(g,0,.724),-.296,top,0)
    coffeePot(g,.356,top,1.097,.311,-.13)
    for(const k of sides)goblet(g,k*.795,top,1.237)
  }else if(setting==='drinks'){
    tankard(g,.32,top,1.28,true,.77)
    tankard(g,-.58,top,.95,true,pi+.24)
  }else if(setting==='jug'){
    china(g,-.222,top,.998,2,.932)
    tankard(g,-.494,top,1.231,false,-.53)
  }
}

// The counter front stays within the overhang of the oak top. Sit
// the boards in a bottom rail high enough to clear the damp skirting.
function barFront(f,width,z,h,paint){
  const g=retain(f,'counter-boards'),n=Math.ceil(width/.137)
  const dark=material('wood','#603923')
  for(let i=0;i<n;i++)g.box(width*((i+.5)/n-.5),h/2,z+.006,width/n-.004,h-.031,.016,paint)
  g.box(0,.071,z+.017,width,.142,.039,dark)
  g.box(0,h-.065,z+.017,width,.121,.038,dark)
  g.box(0,.143,z+.032,width,.018,.014,paint)
  for(let i=-2;i<=2;i++)g.box(i*(width-.064)/4,(h+.019)/2,z+.021,.064,h-.258,.032,dark)
}

function hearth(f){
  const g=retain(f,'inn-hearth')
  g.box(0,.027,.413,1.94,.062,.986,slab)
  for(const k of sides)g.box(k*.673,.579,.278,.314,1.158,.56,red)
  g.box(0,1.917,.249,1.66,1.534,.51,lime)
  g.box(0,1.174,.357,1.857,.169,.683,oak)
  g.box(0,.475,.067,1.089,.92,.15,coal)
  for(let i=-3;i<=3;i++)g.box(i*.141,.251,.546,.04,.447,.048,coal)
  g.box(0,.396,.546,1.001,.046,.049,coal)
  // Ash pan behind the upright fire bars, with a grate on bearers.
  g.box(0,.098,.343,.998,.078,.383,coal)
  for(const k of sides)g.box(k*.434,.187,.335,.047,.136,.388,coal)
  for(let i=-5;i<=5;i++)g.box(i*.085,.253,.331,.037,.034,.391,coal)
  for(let j=0;j<2;j++)for(let i=-3;i<=3;i++){
    const r=.055+.014*Math.cos(1.7*i+j)
    g.ball(.128*i+.035*j,.27+r,.241+j*.152,r+.014,r,r,'#352f29')
  }
  kettle(f,-.471,1.2585,.394,26,-.36)
  g.obstacle(0,.32,1.76,.62)
}

// Two pitches share a dividing gable. The small ledge over the left
// window returns into the masonry, independent of the door porch.
function roseInn(s){
  const origin=frame(rose),d=rose.d,split=7.43
  for(const north of [true,false]){
    const w=north?split:rose.w-split,centre=north?w/2:split+w/2
    const f=face(origin,centre,0),eaves=north?5.05:3.52,rise=north?4.26:4.08
    const model=building(f,{id:north?'newbridge/rose-north':'newbridge/rose-river',period:1900,
      width:w,depth:d,wall:stone,base:-1.44,eaves,roof:{rise,cover:slate},
      source:'OS SP4001 130. POX0063971, POX0071339 and POX0202252.',
      inferred:'Rear, chamber heights, interior and colours.'})
    const front=model.elevation('front',f,{skin:true})
    const back=model.elevation('yard',face(f,0,-d,pi),{skin:true})
    const door=north?northDoor:tapDoor,x=door.x-centre
    room(f,w,d,[x],2.74)
    entry(front,'door',x,true,door.rise)
    const openings=[],pitch=2*rise/d
    if(north){
      // Three lights under a short pentice on the deep front reveal.
      const bay=face(f,-1.27,.459)
      front.aperture({x:-1.27,width:2.45,base:.72,top:2.33,part:'box'})
      front.part('box',{kind:'bay',x:-1.27,y:1.525,width:2.45,height:1.61})
      const window=model.elevation('box',bay,{width:2.46,base:.7,top:2.37,skin:true})
      light(window,'light',0,1.525,2.234,1.538,4,'casement',3)
      for(const k of sides)bay.box(1.18*k,1.522,-.247,.131,1.658,.51,milk)
      bay.box(0,.603,-.263,2.54,.226,.66,slab)
      bay.box(0,2.566,-.229,2.734,.094,.863,slate,0,0,.573)
      light(front,'upper-north',-1.24,3.866,1.94,1.485,3,'sash',4)
      light(front,'upper-door',1.66,3.84,1.11,1.39,2,'sash',4)
      openings.push(attic(model,f,'attic',-1.25,eaves+.104,pitch,1.57,1.16,-1.12))
      f.box(3.066,3.773,.069,1.058,1.426,.138,coal)
      for(const [i,label] of ['THE','ROSE','INN'].entries())
        f.sign(label,3.066,4.163-i*.39,.143,.974,.365,coal,'#ebdfb7',0,{font:'roman'})
    }else{
      for(const [i,u] of [-2.316,2.355].entries()){
        light(front,'public-'+i,u,1.43,1.705,1.142,3,'casement',2)
        openings.push(attic(model,f,'dormer-'+i,u,eaves+.104,pitch,1.51,1.181))
      }
    }
    for(const k of sides){
      light(back,'yard-'+k,k*w*.242,1.417,1.321,1.18)
      if(north)light(back,'upper-'+k,k*1.96,3.802,1.23,1.39,3,'sash',4)
      if(!north&&k<0)continue
      const end=face(f,k*w/2,-d/2,k*pi/2)
      gableFace(end,{width:d,base:-1.44,eaves,rise,wall:stone})
      const g=model.elevation(k<0?'north':'south',end,{width:d,top:eaves+rise})
      if(k<0||!north){
        light(g,'return',-2.473,1.375,1.173,1.295,2)
        if(north)light(g,'upper',-2.473,3.91,1.086,1.199,2)
      }
      end.obstacle(0,-.08,d,.16)
    }
    roofPlanes(f,{wings:[{width:w+.164,depth:d+.375,z:-d/2,y:eaves+.104-.1875*pitch,
      rise:rise+.1875*pitch}],openings,thickness:.113,colour:slate})
    stack(f,(north?-1:1)*(w/2-.57),-d/2,eaves+rise,north?1.16:.82)
    gutter(f,{path:[[-w/2,eaves-.12,.081],[w/2,eaves-.157,.081]]})
    downpipe(f,{path:[[-w/2+.23,eaves-.187,.151],[-w/2+.23,.345,.151],[-w/2+.23,.123,.312]],head:false})
    settle(f,0,.31-d,3.12,north?'meal':'drinks')
    hearth(face(f,(north?-1:1)*(w/2-.154),-d/2,(north?1:-1)*pi/2))
    if(!north){
      const counter=face(f,-1.776,-6.111)
      counter.box(0,.51,0,4.135,1.012,.738,oak)
      counter.box(0,1.046,0,4.24,.092,.851,board)
      barFront(counter,4.135,.369,1.003,material('wood','#905f3f'))
      counter.obstacle(0,0,4.24,.826)
      beerEngine(counter,0,1.092,-.111,3)
      tankard(counter,.761,1.092,.278,true,.12)
      for(const i of [0,1,2])bottle(counter,-1.573+i*.14,1.092,-.213,i,'beer')
      china(counter,-1.239,1.092,.156,2,.86)
    }
  }
  parcel([[-10644,5062],[-10626,5059],[-10621.5,5078],[-10631,5078],[-10633,5071]],gravel)
  path([[-10645,5062],[-10629,5064],[-10626,5070],[-10632,5075]],4.2)
  for(const p of [[-10604,5076,11],[-10612,5054,10],[-10625,5047,12]])broadleaf(s,...p,true)
  willow(s,-10614,5081,6.3)
  for(const p of [[-10621.31,5078,1.46],[-10626.31,5076.9,1.42],[-10626,5065,1.03]])shrub(s,...p)
}

// POX0071338, June 1903, looking south. The pair of sashes and the
// three-light garret window lie under the narrow front of the gable.
// Continue its right-hand pitch over the lower riverside rooms. The
// brick flue emerges through the foot of that slope. The unseen road
// face and the split between bays are inferred.
function mayBush(s){
  const {w,d}=bush,eaves=3.826,ridge=2.41,height=6.097,slope=.803
  const rear=height-slope*(d-ridge),endHeight=height-ridge*slope
  const f=face(frame(bush),w/2,0)
  const model=building(f,{id:'newbridge/may-bush',period:1900,width:w,depth:d,wall:lime,
    eaves,base:-2.59,roof:{rise:height-eaves,cover:slate},
    source:'OS SP4001 May Bush PH. POX0071338, June 1903. Kelly, Berkshire, Kingston Bagpuize p107.',
    inferred:'Side elevations, room division, slope and length of rear outshut.'})
  const front=model.elevation('road',f,{skin:true,wall:stone})
  const back=model.elevation('meadow',face(f,0,-d,pi),{skin:true,top:rear,wall:stone})
  const middle=barDoor.x-w/2
  room(f,w,d,[middle],2.41)
  entry(front,'bar',middle,false,barDoor.rise)
  for(const [i,x] of [-7.19,-4.04,1.74,4.766,7.375].entries()){
    light(front,'parlour-'+i,x,1.395,i===4?1.11:1.412,1.3,3,'sash',4)
    if(i!==2)light(back,'field-'+i,-x,1.237,1.141,1.055,2)
  }
  const faces=[],pitch=(height-eaves)/ridge
  for(const [v,h] of [[.197,eaves-.197*pitch],[-d-.215,rear-.215*slope]]){
    const a=w/2+.144
    faces.push([[-a,h+.098,v],[a,h+.098,v],[a,height+.098,-ridge],[-a,height+.098,-ridge]])
  }
  roofPlanes(f,{faces,thickness:.125,colour:slate})
  for(const k of sides){
    const end=face(f,k*w/2,-ridge,k*pi/2),tail=d-ridge*2
    // Back the little difference between the pitches with a stone
    // triangular strip. Only the lower part carries the windows.
    gableFace(end,{width:ridge*2,base:-2.59,eaves,rise:height-eaves,wall:stone})
    const g=model.elevation(k>0?'river':'south',end,{width:ridge*2,top:height,wall:stone})
    const h=face(end,k*(ridge+tail/2),0)
    h.box(0,(rear-2.59)/2,-.08,tail,rear+2.59,.16,stone)
    const {vertices,pose}=wallInfill(end,stone)
    const v=new Vector3()
    const cheek=[[ridge,eaves],[0,height],[ridge,endHeight],[ridge,rear],[ridge,endHeight],[d-ridge,rear]]
    if(k>0)cheek.reverse()
    for(const [u,y] of cheek)v.set(k*u,y,0).applyMatrix4(pose).toArray(vertices,vertices.length)
    end.obstacle(k*(d/2-ridge),-.092,d,.184)
    if(k>0){
      for(const j of sides)light(g,'sash-'+j,.102+j*.885,1.351,.908,1.375,3,'sash',4)
      light(g,'attic',-.081,3.83,1.579,1.132,3,'casement',4)
    }else{
      light(g,'south',-.265,1.285,1.57,1.22)
      light(g,'bed',.232,3.76,1.116,1.054,2)
    }
  }
  stack(f,w/2-.88,-ridge,height,.894,1)
  stack(f,w/2-5.32,-ridge,height,.762)
  stack(f,-5.849,-ridge,height,.898,2)
  stack(f,w/2-1.82,1.084-d,rear+1.02,.686,1)
  gutter(f,{path:[[-w/2,eaves-.153,.099],[w/2,eaves-.172,.099]]})
  for(const [x,use] of [[-6.25,''],[1.69,'jug'],[6.103,'drinks']])settle(f,x,.357-d,2.665,use)
  hearth(face(f,-w/2+.16,-ridge,pi/2))
  hearth(face(f,w/2-1.88,.159-d))
  // A low screen at the bar, leaving both routes behind the door.
  f.box(-4.82,.489,-3.244,4.03,.991,.585,oak)
  f.box(-4.82,1.017,-3.244,4.176,.112,.73,board)
  barFront(face(f,-4.82,-3.244),4.03,.2925,.961,material('paint','#526049'))
  f.obstacle(-4.82,-3.244,4.176,.73)
  beerEngine(f,-5.726,1.073,-3.333,2)
  for(let i=0;i<4;i++)tankard(f,-4.605+i*.156,1.073,-3.388,false,-.31)
  tankard(f,-3.383,1.073,-3.161,true,2.47)
  parcel([[-10644,5127],[-10641,5137],[-10643,5144],[-10648,5145]],gravel)
  parcel([[-10653,5126],[-10657,5148],[-10694,5146],[-10696,5135]],lawn)
  for(const p of [[-10663,5132,7],[-10673,5137,10],[-10655,5145,7]])willow(s,...p)
  broadleaf(s,-10620,5129,10)
}
export function inns(s){
  roseInn(s)
  mayBush(s)
}
