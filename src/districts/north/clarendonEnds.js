import {gardenGate} from './alfredGardens.js'
import {light,lobby} from '../../union/streetFabric.js'
import {ivy} from '../../landscape/shoots.js'
import {parcel,gravel} from '../../landscape/cover.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {carving} from '../../architecture/ornament/relief.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {material} from '../../architecture/materials.js'
import {crossGable} from '../../architecture/gable.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {slate,stack,iron,trim,oak} from '../../architecture/range.js'

const red=material('brick','#98503c'),stock=material('brick','#a58963')
const stone=material('ashlar','#d1b994')
const source='Kelly’s Oxfordshire 1911 pp.243, 260, OS 25-inch north inset'

function sash(f,id,x,y,width,height,dressed=false){
  if(f.cut?.leaf>.34)light(f,id,x,y,width,height,1,'sash',2,trim,{blind:x===0?.386:.154})
  else f.opening({id,x,y,width,height,kind:'sash',lights:1,rows:2,trim,sill:stone})
  if(!dressed)return
  const top=y+height/2
  f.box(x,top+.122,.021,width+.39,.245,.141,stone)
  for(const k of [-1,1]){
    f.box(x+k*(width/2+.082),y,.021,.164,height,.137,stone)
    for(const drop of [.21,height-.32])f.box(x+k*(width/2+.206),top-drop,.019,.09,.212,.132,stone)
  }
}

// The two small gables and the long blind interval precede the last
// single light on the return. The paired sashes on Woodstock Road sit
// over a triplet. Modern shop cladding omitted. POX0104492 (1968)
// retains the separate west door and a narrow yard gate beside it.
export function woodstockCorner(){
  const corner=[98.58,-444.82],party=[96.93,-450.96],end=[83.71,-433.95]
  const width=Math.hypot(corner[0]-party[0],corner[1]-party[1])
  const depth=((end[0]-corner[0])*(party[1]-corner[1])-(end[1]-corner[1])*(party[0]-corner[0]))/width
  const h=9.66
  const {front,ends}=mitredRange({id:'woodstock-road/1',from:corner,to:party,
    leftBoundary:end,leftReturn:true,depth,eaves:h,wall:red,roof:{rise:2.4,cover:slate},
    period:1911,source:source+', Google Mar 2026 PXhohScmFRyJmPU9_pMZfA, sFeRRlG3clAReVZelvcVHQ, xNkfc0NI3l0CcJ828G418A, POX0104492',
    inferred:'Skinner’s shop case, colour and stock, ridge and rear division with the post office'})
  const side=ends[-1]
  front.shop({name:'T. SKINNER',trade:'cloth',tint:'#303b36',entry:-1,return:'splay',lights:3})
  for(const [f,axes,upper] of [[front,[-1.19,0,1.19],[-1.03,1.03]],
    [side,[2.02,3.31,6.74,9.08,side.w-1.27].map(x=>x-side.w/2)]]){
    for(const [i,x] of axes.entries())sash(f,'first-'+i,x,5.04,1.01,1.81,true)
    for(const [i,x] of (upper??axes).entries())sash(f,'upper-'+i,x,8.14,.99,1.63,true)
  }
  const belt=perimeter([side,front],{closed:false})
  for(const y of [6.19,6.81,9.43])belt.moulding({y,colour:red,
    profile:[[-.01,0],[.052,0],[.052,.066],[.097,.066],[.097,.138],[.04,.172],[-.01,.172]]})
  for(const [f,x,w,r,d] of [[side,2.665-side.w/2,4.13,1.87,4.6],
    [side,9.08-side.w/2,2.65,1.3,3.1],[front,0,width,2.68,6.1]]){
    const gable=crossGable(f,'peak-'+x,{x,width:w,eaves:h,rise:r,depth:d,wall:red,cover:slate,coping:'#68594b'})
    if(f===front)sash(gable,'loft',0,10.57,.8,1.17,true)
  }
  side.door({id:'house',x:2.68-side.w/2,width:1.05,height:2.28,fanHeight:.52,fanlight:'square',paint:'#313c3c'})
  side.course({y:1.75,z:.023,height:3.94,depth:.085,material:material('render','#bead91')})
  side.sign('LITTLE CLARENDON STREET',side.w/2-1.98,3.34,.115,3.25,.34,iron,trim)
  front.sign('WOODSTOCK ROAD',-width/2+1.23,3.97,.125,2.32,.3,iron,trim)
  for(const x of [5.48,11.06])side.cyl(x-side.w/2,4.78,.15,.053,.053,9.53,iron,8)
  stack(side,1.04-side.w/2,11.22,-2.02,3,red)
  stack(side,11.72-side.w/2,11.07,-2.17,3,red)

  // The labelled P.O. occupies the adjoining plot on the inset.
  const post=mitredRange({id:'woodstock-road/3',from:party,to:[95.36,-456.79],
    depth:12.7,eaves:9.38,wall:stock,roof:{rise:2.74,cover:slate},period:1911,source,
    inferred:'Extent of grocery and postal counter, dormers, first-floor bay and rear windows'})
  post.front.shop({name:'F. R. ALDEN',trade:'post',tint:'#563931',entry:1,return:'square'})
  post.front.bay({id:'oriel',x:0,width:3.46,frontWidth:2.18,projection:.75,
    y:5.26,height:2.12,lights:2,returnLights:1,brackets:true})
  for(const x of [-1.33,1.33]){
    sash(post.front,'room-'+x,x,8.02,1.04,1.62)
    sash(post.rear,'rear-'+x,x,5.12,1.11,1.65)
  }
}

// Interpretive display. Hang instruments above the sheet music,
// setting the scrolls on one rail and keeping the cases clear.
function strings(f,x,size,colour){
  const body=carving(f,{x,y:2.35,z:.31,size,colour,range:42})
  const ebony=body.tint('#271f1d')
  const edge=[[0,-.23],[.06,-.24],[.083,-.268],[.079,-.321],[.054,-.347],
    [.052,-.391],[.097,-.423],[.106,-.479],[.083,-.531],[.041,-.55],[0,-.554]]
  body.slab([...edge,...edge.slice(1,-1).reverse().map(([x,y])=>[-x,y])],0,.059,.006)
  body.block(0,-.147,.014,.029,.22,.025)
  body.oval(0,-.029,.024,.023,.031,.026)
  ebony.block(0,-.197,.056,.031,.29,.018)
  ebony.block(0,-.507,.06,.028,.078,.019)
  body.block(0,-.398,.06,.069,.008,.031)
  for(const k of [-1,1]){
    ebony.tube([[.043*k,-.363,.064],[.031*k,-.39,.064],[.046*k,-.423,.064]],.004)
    ebony.block(.02*k,-.066-k*.015,.025,.021,.012,.014)
  }
}

export function instrumentShop(){
  // POX0202688, August 1971: two storeys of stock brick over the
  // case, flat heads, multi-pane transom, tall boarded gate beside
  // the villas. Assignment to Acutt by directory sequence only.
  const {front:f,rear,ends}=mitredRange({id:'little-clarendon/acutt',
    from:[-51.18,-339.38],to:[-57.92,-335.82],rightBoundary:[-56.76,-327.8],
    frontDepth:.793,rearDepth:.381,endDepth:{'-1':.487},depth:7.94,eaves:9.46,wall:stock,period:1911,roof:{rise:2.51,cover:slate},
    source:'Kelly’s Oxfordshire 1911 p.243, POX0202688, OS 25-inch north inset',
    inferred:'Width at Walton party wall, rear, roof and association with the instrument makers and window stock'})
  const shop=recessedShop(f,{id:'music',setback:.392,shop:{name:'ACUTT, HARRIS & CO.',trade:'music',
    shelves:1,entry:1,style:'paint',tint:'#283735',return:'square',lights:4}})
  shop.box(-.59,2.34,.287,5.93,.043,.054,oak)
  for(const x of [-2.82,1.63])strings(shop,x,1,'#ae5725')
  for(const x of [-1.36,.16])strings(shop,x,1.91,'#8c411e')
  for(const x of [-2.41,0,2.41]){
    for(const [j,y] of [5.17,8.18].entries()){
      sash(f,'room-'+j+'-'+x,x,y,1.08,1.78)
      f.box(x,y+1.026,.027,1.45,.264,.092,stone)
    }
    sash(rear,'back-'+x,x,5.14,1,1.65)
  }
  f.box(0,9.39,0,f.w,.164,.228,iron)
  stack(f,2.94,11.53,-3.94,4,stock)
  gardenGate(-49.19,-340.56,-51.18,-339.38,-1,2.739,1.563)
  // The oblique wall from Wellington Square pinches this alley to
  // nothing. Infer a side door before the pinch and a stair light above.
  const side=ends[-1]
  lobby(side,.941,.928,2.107,{id:'side-door',paint:'#35433e',step:.138,setback:.261,fan:.233})
  light(side,'stair',.192,4.476,.977,1.833,2)
  pavedApron(side,.284,0,1.314,.452,2,1,.083,.042)
  parcel([[-49.19,-340.56],[-51.18,-339.38],[-48.173,-333.687],[-47.391,-333.331],[-48.32,-338.88]],gravel)
  ivy(side,[[-1.48,1.543,.034,.335,1.605],[-1.124,2.661,.037,.681,.599],
    [-1.713,3.527,.042,.427,1.142],[-.752,1.469,.037,.641,.584]])
}

// Kelly 1911 p.258: Robinson beside Bedford House, then the grocer,
// tailor and greengrocer before Solloway Major at the corner. The
// southern party line is the back of the bookshop, not a right angle.
export function waltonReturn(){
  const {front:f,rear}=mitredRange({id:'walton-street/123-126',
    from:[-73.16,-364.21],to:[-71.611,-347.324],rightBoundary:[-58.94,-353.724],
    depth:9.46,eaves:9.16,wall:red,roof:{rise:2.89,cover:slate},period:1911,
    source:'OS north inset, Kelly’s Oxfordshire 1911 p.258',
    inferred:'Plot widths, heights, individual entrances, shop fittings and stock'})
  f.door({id:'school-house',x:-7.57,width:1.07,height:2.24,fanlight:'square',fanHeight:.48})
  sash(f,'parlour',-5.55,1.79,1.43,1.82)
  let left=-4.32
  for(const [number,end,name,trade,entry,tint] of [
    [124,.35,'F. W. HADLAND','tea',1,'#314432'],
    [125,4.22,'G. C. BURCHELL','tailor',-1,oak],
    [126,f.w/2,'T. W. COUSINS','jars',1,'#4e352d']]){
    f.shop({id:'case-'+number,x:(left+end)/2,width:end-left,number,name,trade,entry,tint})
    left=end
  }
  for(const x of [-6.47,-2.02,2.29,6.33]){
    sash(f,'room-'+x,x,5.05,1.23,1.83)
    sash(f,'attic-'+x,x,7.97,1.11,1.5)
    f.box(x,6.08,.042,1.57,.21,.173,stone)
  }
  for(const x of [-4,0,4])sash(rear,'back-'+x,x,4.73,1.12,1.68)
  for(const x of [-4.31,3.88])stack(f,x,11.64,-4.73,3,red)
}
