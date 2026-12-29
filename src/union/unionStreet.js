import {retain,placed} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {run,face,sides,pi,gradedSill,stack,pitch,brickHead} from '../architecture/range.js'
import {streetRange} from '../architecture/stoneRange.js'
import {mitredRange} from '../architecture/mitredRange.js'
import {throughPassage} from '../architecture/passage.js'
import {recessedShop} from '../architecture/shopfront.js'
import {mouldings} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {hinge,bracket} from '../architecture/craft/wrought.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {pavedApron} from '../survey/pavedApron.js'
import {pendant} from '../districts/central/pavement.js'
import {particulars,tailors,cycles as cycleDisplay} from './michaelDisplays.js'
import {string,cornice,canopy,hopper} from '../districts/central/cornmarketWestDetail.js'
import {boxSash,cantedRooms,porch,fittedDoor} from './michaelJoinery.js'
import {unionScreen} from './unionScreen.js'
import {offices,officesSource,buff} from './coddOffices.js'

// The Society garden in 1909, before the 1910 wing. Keep the numbering
// AFTER the change of street name. Oxford History, St Michael's Street:
// number changes, south side table (Kelly 1899 and census 1901).
// Shop names drawn from the earlier directory. No assumption that the
// two professions at 13–17 still had the same signboards in 1909.
const source='OS 25-inch SP 512 063. Oxford History, St Michael’s Street: number changes, 1899–1901. Google June 2022.'
const inferred='Rear elevations, lost frontages, colours and shop displays. Trades from 1899, continuity to 1909 uncertain.'
const brick=material('brick','#974e3c'),clinker=material('brick','#805144')
const stock=material('brick','#b4956e'),cream=material('render','#dfd1ba')
const stone=material('ashlar','#c6b291'),bath=material('ashlar','#e4ceaa')
const iron='#2d3736',lead='#686664',wine='#632f31',spruce='#244137',white='#edddbe'
const wood=material('wood','#62432f'),oak='#61402c',slate='#51505a',tile='#784535',gilt='#e9c486'
const auction=[136.53,196.36],lodging=[142.14,194.04],office=[147.38,191.88]
const surgery=[157.84,187.56],stable=[163.4,185.26],yard=[167.32,183.63]
const westGate=[176.75,179.85],eastGate=[218.22,164.53],cycles=[227.76,161.38]
const codd=[234.37,159.36],tailor=[245.44,155.91],plough=[251.46,154.08]

function plot(id,from,to,depth,eaves,rise,wall,options={}){
  return {id:'st-michaels/south/'+id,period:1909,source,inferred,from,to,depth,eaves,wall,
    frontDepth:.846,rearDepth:.479,endDepth:{1:.498,[-1]:.498},roof:{rise,cover:slate},...options}
}

function sash(f,x,y,width,height,lights=3,rows=4,head=null,options={}){
  boxSash(f,x,y,width,height,lights,rows,options)
  const top=y+height/2
  if(head==='brick')brickHead(f,x,top,width,'#ae664a')
  if(head==='stone'){
    f.box(x,top+.121,.034,width+.227,.222,.217,bath)
    const draw=mouldings(f)
    section([[x-width/2-.149,top+.229],[x+width/2+.149,top+.229]],[[0,-.017],[0,.15],[.042,.168],
      [.065,.199],[.119,.199],[.149,-.039]],(...p)=>draw(stone,...p))
  }
}

function privateDoor(f,x,width,paint,fanlight='square'){
  return porch(f,x,width,gradedSill(f,x,width,.139),paint,fanlight)
}

// Service windows respect the rear wings. Keep stacks on the party
// lines and resolve each lead apron against that roof's own pitch.
function back(range,{depth,eaves,roof},xs,stacks){
  const {front:f,rear:r}=range
  for(const x of xs)for(let y=eaves-1.582;y>1.12;y-=2.885)sash(r,x,y,1.072,1.376,2,4,null,{room:'yard',paint:'#b1a081',lift:y>4&&x<0?.149:0})
  for(const [x,n,z=depth/2] of stacks)stack(f,x,eaves+roof.rise*(1-Math.abs(1-2*z/depth)),-z,n,brick)
  gutter(r,{path:[[-r.w/2,eaves-.132,.055],[r.w/2,eaves-.132,.055]]})
  const u=r.w/2-.218
  downpipe(r,{path:[[u,eaves-.138,.164],[u,.247,.164],[u,.08,.314]],head:false})
  return range
}

function drain(f,x,y,z=.173){
  hopper(f,x,.231,y-.18,iron,z)
  downpipe(f,{head:false,path:[[x,.241,z],[x,.192,z],[x,.129,z+.131]]})
}

// The 2022 corner has dark courses in a yellow brick field. Two lights
// each side of the entry on the return. Cut the side case short of the
// street one and continue the projecting stones round the shared corner.
function auctionRooms(){
  const p=plot(21,lodging,auction,12.401,10.97,3.26,stock,{rightReturn:true,
    rightBoundary:[141.43,207.76],previous:office,endDepth:{1:.87},endIds:{1:'new-inn-hall'}})
  const {front:f,ends}=back(mitredRange(p),p,[-1.38,1.38],[[1.919,4]])
  const west=ends[1],turn=Math.tan((west.yaw-f.yaw)/2)
  const main=recessedShop(f,{id:'sale-room',setback:.609,shop:{name:'WALTER GRAY',trade:'agent',
    entry:1,tint:spruce,number:'21',lights:3,style:'oak',shelves:0,font:'roman'}})
  const listings=recessedShop(west,{id:'listings',x:.613,width:5.478,setback:.609,shop:{name:'AUCTIONEER',
    trade:'agent',entry:-1,tint:spruce,style:'oak',return:'square',shelves:0}})
  particulars(main,1,spruce)
  particulars(listings,-1,spruce)
  for(const x of [-4.258,4.488])sash(west,x,1.88,1.758,2.121,3,4,'stone',{room:'office',rail:true})
  for(const t of [f,west]){
    const mitres=t===f?[0,turn]:[turn,0]
    for(const x of t===f?[-1.531,1.531]:[-4.361,-1.507,1.507,4.361]){
      for(const [y,h] of [[5.294,2.185],[8.576,1.961]]){
        sash(t,x,y,1.391,h,2,2,'brick',{room:'office',paint:'#ceb99b'})
        t.box(x,y+h/2+.114,.064,.24,.252,.205,bath)
        for(const k of sides)t.box(x+k*.798,y,.015,.122,h,.082,stock)
      }
    }
    for(const y of [3.917,7.039,10.129])t.moulding({y,profile:string,colour:stone,mitres})
    for(const y of [4.224,6.474,7.603,9.633,10.407])t.course({y,height:.073,z:.006,depth:.037,material:clinker})
    t.moulding({y:10.697,profile:cornice,colour:bath,mitres})
    for(let k=0,n=Math.floor(t.w/.352);k<n;k++)t.box(t.w*((k+.5)/n-.5),10.491,.074,.131,.194,.19,bath)
    t.box(0,11.157,-.133,t.w,.541,.345,stock)
    t.box(0,11.481,-.125,t.w,.13,.437,stone)
  }
  const g=placed(f,f.w/2-.32,.049,-pi/2,4.483)
  bracket(g,{width:.819,height:.46,colour:iron})
  pendant(g,.817,.46,0)
  f.box(1.613,4.124,.115,2.526,.31,.103,iron)
  f.sign('ST MICHAEL’S STREET',1.613,4.124,.172,2.481,.263,iron,white)
  drain(west,west.w/2-.223,10.348)
}

// The surviving white range, 149.17,187.63 and 158.08,184.06. The
// fanlight sits beside the run of four windows, not on their centreline.
function lodgings(){
  const p=plot(19,office,lodging,10.08,9.14,2.51,cream,{next:auction,previous:surgery})
  const {front:f}=back(mitredRange(p),p,[-1.345,1.317],[[-1.856,3]])
  privateDoor(f,-1.468,1.092,wine)
  sash(f,.917,1.838,2.145,2.153,4,4,'stone',{rail:true})
  for(const k of sides){
    sash(f,k*1.279,4.843,1.228,1.943)
    sash(f,k*1.279,7.527,1.227,1.454)
  }
  for(const y of [.599,3.369])f.moulding({y,profile:string,colour:stone})
  f.moulding({y:8.856,profile:cornice,colour:bath})
  drain(f,-f.w/2+.219,8.594)
  const q=plot(17,surgery,office,9.7,9.63,2.62,cream,{next:lodging})
  const {front:t}=back(mitredRange(q),q,[-3.47,2.33],[[4.744,4],[-4.621,2,6.219]])
  const top=privateDoor(t,4.583,1.17,spruce,'round')
  t.moulding({from:3.391,to:t.w/2,y:top+.187,profile:string,colour:bath})
  for(const x of [-4.35,-1.861,.735,2.697]){
    sash(t,x,1.851,1.298,1.864,3,4,null,{rail:true,room:'office'})
    sash(t,x,5.099,1.31,2.126,3,4,'stone',{lift:x===.735?.238:0})
    sash(t,x,8.021,1.272,1.549)
    t.aperture({part:'cellar-'+x,x,width:.686,base:.208,top:.479})
    const vent=retain(t,'cellar-guards',380)
    vent.box(x,.343,-.293,.686,.271,.058,material('wood','#322f27'))
    for(const k of sides)vent.box(x,.344+k*.123,-.038,.724,.027,.042,iron)
    for(let j=-4;j<=4;j++)vent.box(x+j*.074,.344,-.034,.021,.244,.023,iron)
  }
  for(const y of [.581,3.313])t.moulding({y,profile:string,colour:bath})
  t.moulding({y:9.365,profile:cornice,colour:bath})
  for(const k of sides)drain(t,k*(t.w/2-.192),9.137)
}

function carriageway(){
  // 13–15. Retain the old plot opening rather than projecting the later
  // Brasenose buildings back into the coaching yard. Gates turn inwards.
  const s=run(...yard,...stable),w=s.w,h=6.107,d=9.32,opening=w-1
  const p=plot('13-way',yard,stable,d,h,2.256,stock,{frontDepth:.28})
  const {front:f,rear:r}=throughPassage(s,p,{id:'entry',width:opening,height:3.453,clearance:3.022,
    soffit:{material:oak,thickness:.129},cheekWall:brick})
  pitch(f,0,h,-d/2,w,d,p.roof.rise,slate,stock)
  for(const g of [f,r]){
    sash(g,0,4.729,1.45,1.458,3,4,'brick')
    const draw=mouldings(g),arc=archPath(0,3.043,opening/2,.411,false,16)
    section(arc,[[0,-.226],[0,.101],[.021,.141],[.12,.141],[.135,.108],[.249,.108],[.259,-.183]],(...q)=>draw(stone,...q))
    for(let i=0;i<arc.length-1;i++){
      const [a,b]=arc.slice(i,i+2)
      draw(brick,[...a,0],[...b,0],[b[0],3.571,0],[a[0],3.571,0])
      draw(wood,[...a,-.226],[...b,-.226],[b[0],3.456,-.226],[a[0],3.456,-.226])
    }
    for(const k of sides){
      const x=k*(opening/2+.119)
      g.box(x,1.533,.011,.237,3.022,.221,brick)
      for(const y of [.318,2.956])g.box(x,y,.058,.348,.19,.302,bath)
    }
    g.moulding({y:5.883,profile:string,colour:bath})
  }
  for(let j=0;j<=6;j++)f.box(0,3.322,-.378-j*(d-.756)/6,opening,.27,.139,oak)
  for(const k of sides){
    const x=k*(opening/2-.104),width=opening/2-.077
    const leaf=face(f,x,-.275,-k*pi/2)
    for(let j=0;j<10;j++){
      const u=-k*width*(j+.5)/10
      leaf.box(u,1.512,0,width/10-.005,2.774,.063,wood)
    }
    const panel=face(f,x,-.275-width,-k*pi/2)
    leaf.beam(-k*.027,.518,.053,-k*(width-.027),2.508,.053,.098,oak)
    for(const y of [.455,2.579]){
      leaf.box(-k*width/2,y,0,width,.158,.141,oak)
      hinge(face(k<0?leaf:panel,0,.091),{length:width*.838,y,colour:iron})
    }
    f.obstacle(x,-.275-width/2,.178,width)
    for(let j=0;j<=6;j++)f.box(k*opening*.474,3.031,-.378-(d-.756)*j/6,.158,.381,.184,oak)
    for(const z of [-.099,-d+.099])f.cyl(x,.298,z,.094,.161,.53,iron,10)
  }
  pavedApron(f,-opening/2+.314,-d-.143,opening-.628,d+.617,4,16,.03,.083)
  for(const x of [-.763,.763])for(let j=0;j<10;j++){
    const z=-d*(j+.5)/10
    f.box(x,gradedSill(f,x,.21,.04-.054*z/d,z)-.078,z,.28,.154,d/10-.013,stone)
  }
}

function westHouses(){
  const p=plot(15,stable,surgery,10.46,8.596,2.423,brick)
  const {front:f}=back(streetRange(p),p,[-1.234,1.427],[[1.99,2]])
  const top=privateDoor(f,1.542,1.063,iron,'diagonal')
  canopy(f,1.542,top+.223,1.61,.302,bath)
  sash(f,-.873,1.812,2.145,2.031,4,4,'brick',{room:'surgery',paint:'#c8baa2'})
  for(const k of sides){
    sash(f,k*1.286,4.573,1.281,1.823,2,4,'brick')
    sash(f,k*1.286,7.168,1.226,1.382,2,4,'brick')
  }
  f.moulding({y:3.262,profile:string,colour:stone})
  f.box(-.761,3.18,.161,2.795,.452,.122,iron)
  f.sign('VETERINARY SURGEON',-.761,3.182,.227,2.621,.312,iron,gilt)
  drain(f,2.747,8.283)
  carriageway()
  const q=plot(11,westGate,yard,10.45,9.591,2.719,cream,{gableEnds:[-1]})
  const {front:g,ends}=back(streetRange(q),q,[-3.183,0,3.269],[[-4.233,3],[3.841,4]])
  for(const k of sides){
    const x=2.891*k
    cantedRooms(g,x,k)
    sash(g,x,7.851,1.391,1.786)
  }
  const door=privateDoor(g,0,1.319,oak,'festoon')
  canopy(g,0,door+.231,2.13,.393,bath)
  for(const y of [4.842,7.851])sash(g,0,y,1.283,1.761)
  g.moulding({y:9.249,profile:cornice,colour:bath})
  const end=ends[-1]
  for(const y of [4.747,7.849])for(const x of [-2.735,1.924])sash(end,x,y,1.184,1.777)
  // The upper rooms look over the garden. Leave the street end of
  // the ground floor blind alongside the open gate leaf.
  for(const x of [-2.735,.066])sash(end,x,1.933,1.181,1.541,2,4,null,{rail:true,room:'office'})
  end.moulding({y:3.352,profile:string,colour:stone})
  drain(end,3.994,9.179)
}

function eastShops(){
  // The 1910 Union block conceals the earlier 5 and 5a. Lodgings have
  // their own door on the right of the bowed plate. Two roadsters share
  // the high window, rather than being applied to its outside.
  const p=plot(5,cycles,eastGate,11.62,9.74,2.65,brick,{gableEnds:[1]})
  const {front:f,ends}=back(streetRange(p),p,[-3.37,-1.093,1.383,3.373],[[3.961,3],[-3.67,3,6.724]])
  privateDoor(f,3.823,1.079,oak,'round')
  const shop=recessedShop(f,{id:'cycles',x:-.984,width:f.w-2.493,setback:.552,
    shop:{name:'OXFORD CYCLE CO.',trade:'cycles',entry:0,lights:1,tint:iron,return:'bow',font:'roman'}})
  cycleDisplay(shop,iron)
  for(const x of [-3.664,-1.19,1.19,3.664]){
    sash(f,x,5.386,1.383,2.079,2,2,'brick',{room:'office',paint:'#cbbd9d'})
    sash(f,x,8.127,1.284,1.639,2,2,'brick')
  }
  for(const y of [4.143,6.923])f.moulding({y,profile:string,colour:stone,mitres:y<5?[0,1]:[0,0]})
  for(let i=0;i<28;i++)f.box((i-13.5)*.347,9.344,.053,.191,.211,.227,clinker)
  f.moulding({y:9.504,profile:string,colour:brick})
  const side=ends[1]
  for(const x of [-3.806,-.765,2.394]){
    for(const y of [5.316,8.034])sash(side,x,y,1.193,1.843,2,2,'brick')
    sash(side,x,1.933,1.203,2.021,3,4,'stone')
  }
  side.moulding({y:4.143,profile:string,colour:stone,mitres:[1,0]})
  drain(side,4.554,9.26)
  // A small attic light faces across the open garden.
  boxSash(side,0,10.319,1.263,1.024,2,2,{id:'attic',room:'yard'})
  for(const k of sides){
    const x=3.692*k
    side.beam(x,9.472,.08,0,11.302,.08,.09,brick)
  }
  const span=Math.hypot(codd[0]-cycles[0],codd[1]-cycles[1])/4
  const business=plot(3,codd,cycles,10.5,11.35,3.211,buff,{source:officesSource,
    inferred:'Stair pitch, basement and upper floor levels.',frontDepth:1.45,gableWall:clinker,
    roof:{rise:3.211,cover:slate,crossings:sides.map(k=>({x:k*span,z:-2.382,
      yaw:pi/2,width:4.785,depth:2.837,y:13.016,rise:.951}))}})
  offices(back(streetRange(business),business,[-1.71,1.71],[[2.451,3,7.221]]))

  // West of the pre-1925 Plough. Retain the long fascia and break the
  // return in chalky red brick, as in Google August 2024 at 241.02,155.01.
  const q=plot(1,tailor,codd,7.57,8.984,2.513,brick,{previous:plough})
  const {front:g}=back(mitredRange(q),q,[-4.19,-1.32,1.373,4.285],[[4.821,4],[-4.883,2]])
  const outfitter=recessedShop(g,{id:'tailor',width:g.w-.503,setback:.608,shop:{name:'J. J. CHENNELL    •    TAILOR',
    number:'1',trade:'tailor',entry:0,tint:wine,lights:3,style:'oak',return:'splay',arched:true,shelves:0,font:'egyptian'}})
  tailors(outfitter,wine)
  for(const x of [-4.181,-2.214,0,2.214,4.181]){
    sash(g,x,5.184,1.30,1.946,2,2,'brick',{room:'office',paint:'#c0ac8b'})
    sash(g,x,7.697,1.229,1.417,2,2,'brick')
  }
  for(const y of [6.597,8.812])g.moulding({y,profile:string,colour:stone})
  for(const k of sides)drain(g,k*5.514,8.735)
}

function cartHouse(){
  const p=plot('cart',plough,tailor,7.58,6.526,1.796,clinker,{next:codd,roof:{rise:1.796,cover:tile}})
  const {front:f}=back(mitredRange(p),p,[0],[])
  const width=3.181
  fittedDoor(f,{id:'cart',width,height:3.051,boards:true,pair:true,paint:oak,trim:iron,sill:.094,setback:.218})
  for(const k of sides){
    const x=1.499*k
    sash(f,x,4.877,1.31,1.678,2,4,'brick',{room:'yard',paint:'#af9169',lift:x>0?.19:0})
    f.box(k*(width/2+.164),1.461,.057,.283,3.422,.246,stone)
    f.box(k*1.773,.372,.131,.437,.707,.419,stone)
  }
  f.box(0,3.302,-.087,width+.696,.307,.559,oak)
  const crane=retain(f,'hoist')
  crane.box(0,4.214,.612,.166,.214,1.494,oak)
  crane.beam(0,3.561,.038,0,4.177,.95,.137,oak)
  crane.cyl(0,4.002,1.237,.141,.141,.079,iron,16,pi/2)
  crane.beam(0,4.071,1.362,0,3.388,1.362,.026,iron)
  for(const k of sides)crane.box(k*.054,4.074,1.237,.024,.267,.078,iron)
  const draw=mouldings(f)
  section([[.084,3.394],...archPath(0,3.326,.084,.085,false).map(([x,y])=>[-x,6.652-y])],
    [[-.017,1.344],[.017,1.344],[.017,1.38],[-.017,1.38],[-.017,1.344]],(...q)=>draw(material('iron',iron),...q))
}

export function unionStreet(){
  auctionRooms()
  lodgings()
  westHouses()
  unionScreen(westGate,eastGate)
  eastShops()
  cartHouse()
}
