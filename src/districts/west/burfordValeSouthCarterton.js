import {site} from '../../core/site.js'
import {face,run,door,opening,stack,trim,iron,cream,shell as pitchedShell,pi,sides,slate} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'
import {path,parcel,lawn,clay} from '../../landscape/cover.js'
import {house,outbuilding,shell,brick,buff,stone,sash,tile,green} from '../east/oldHeadingtonFabric.js'

// Carterton in 1913. OS SP2706–2806 shows the roads and Rock Farm
// before subdivision. W. Carter's account (1906) puts two stores
// opposite each other. Carterton Town Council, History of Carterton,
// identifies the 1911 Emporium at the later Golden Eagle and the
// mission church. Oxon Recorder 67 p.6 describes the valuation plan
// DV/VIII/340. Its smallholdings are indicative here, not a tracing.
// Conjectural plots and elevations. Leave the old farm drives open.
const galvanised=material('iron','#737a79'),paint=material('paint','#d8cfae')
const frame='#cfc8ad',light='#879a98',boards='#68614f'

function rockFarm(plant){
  // NHLE 1053521, flanking stone stacks, dormers and triple keys.
  // The two barns still face the cart turn in the 25-inch. Recover
  // the west one's opposing entries before its 1922 conversion
  // (1053520), keep the smaller L beyond the house (1199417).
  const f=run(-23333.3,-407.1,-23318.9,-409.2)
  const rear=shell(f,10.01,5.69,3.78)
  for(const g of [f,rear]){
    door(g,0,1.24,2.53,green)
    for(const x of [-4.91,0,4.91])for(const y of [1.58,4.29]){
      if(!x&&y<2)continue
      const w=x?1.64:1.053
      sash(g,x,y,w,1.572,x?3:2)
      for(const j of [-1,0,1])g.box(x+j*.205,y+.934,.117,.197,j?.233:.314,.134,buff)
    }
  }
  for(const k of sides)stack(f,k*6.57,9.16,-5,3,stone)
  for(const x of [-4.93,0,4.93]){
    const d=face(f,x,-.521)
    d.box(0,6.32,-.931,1.75,1.39,1.86,stone)
    opening(d,0,6.36,1.29,1.003,2)
    d.gable(0,7.011,-.957,1.92,.693,1.75,stone,pi/2)
    for(const k of sides)d.box(k*.475,7.382,-1.102,1.202,.087,2.47,tile,0,-k*.667)
  }
  for(const [a,b,A,B] of [[-23344,-373,-23346.9,-390],[-23299.9,-399,-23296.8,-381]]){
    const barn=run(a,b,A,B),back=shell(barn,7.42,4.33,3.66)
    for(const g of [barn,back]){
      door(g,0,3.302,3.49,'#654d36')
      g.box(0,3.63,.119,4.16,.283,.398,boards)
      for(const x of [-6.7,-4.1,4.1,6.7]){
        g.box(x,2.31,.021,.129,1.23,.063,iron)
        g.box(x,2.97,.051,.35,.11,.19,buff)
      }
    }
  }
  outbuilding(-23382,-404,-23347,-410,4.46,3.09)
  outbuilding(-23346,-391,-23379,-385,3.04,2.38)
  outbuilding(-23379,-386,-23377,-371,4.21)
  outbuilding(-23316,-416,-23303,-418,5.32)
  outbuilding(-23303,-418,-23301,-405,4.23,3.42)
  outbuilding(-23299,-400,-23314,-397,4.29)
  outbuilding(-23290,-396,-23287,-378,4)
  house(-23329,-79,-23318,-85,5.87,4.48,2.58)
  house(-23062,-501,-23050,-504,7.16,4.73,2.63)
  house(-23011,-517,-23002,-520,8.14,4.86,2.75)
  outbuilding(-23018,-534,-23010,-536,4.06)
  path([[-23320,-390],[-23335,-395],[-23342,-397],[-23357,-395]],3.67)
  path([[-23320,-390],[-23303,-393]],3.17)
  for(const a of [-23355,-23335,-23315])for(const b of [-466,-454,-441])plant(a,b,5.29,'orchard')
}

// Purlins lie below the panes. Glazing bars go over the joint and
// all the way down to the low brick knee, leaving a narrow drip.
function vinery(f,bays){
  const w=bays*.793,z=2.18,h=1.43,r=1.311,t=Math.atan2(r,z),length=Math.hypot(z,r)
  f.box(0,-.32,0,w,1.55,2*z,brick)
  f.block(0,0,w,z*2)
  for(const k of sides){
    f.box(0,.933,k*z,w,.974,.047,light)
    f.box(0,h+r/2,k*z/2,w,.056,length,light,0,0,k*t)
    f.box(0,h-.023,k*z,w,.099,.107,green)
    const end=face(f,k*w/2,0,k*pi/2)
    end.gable(0,h,0,.072,r,2*z,light,pi/2)
    end.box(0,.939,0,2*z,.989,.061,light)
    for(let i=-3;i<=3;i++){
      const y=h+r-Math.abs(i)*.681*r/z
      end.box(.681*i,y/2,.064,.076,y,.056,frame)
    }
    for(let j=0;j<=bays;j++){
      const x=.793*j-w/2
      f.box(x,.914,k*z,.071,1.18,.105,frame)
      f.beam(x,h,k*(z+.047),x,h+r+.068,0,.061,frame)
    }
    for(const x of [-.53,.53])end.box(x,1.03,.111,.087,2.09,.079,green)
    end.box(0,2.011,.11,1.16,.103,.078,green)
    end.box(0,.612,.099,.99,1.201,.082,boards)
  }
  f.box(0,h+r+.062,0,w+.21,.11,.156,frame)
}

function bungalow(f,w,depth,hue){
  f.w=w
  const roof=1.526,h=2.67,d=depth/2
  const side=material('iron',hue)
  const back=pitchedShell(f,depth,h,roof,side,galvanised)
  for(const g of [f,back]){
    const u=w*.301
    for(const k of sides)opening(g,u*k,1.452,1.516,1.391,3,2,cream)
    door(g,0,.917,2.118,green)
    for(const k of sides){
      g.box(k*(w/2-.046),1.24,.037,.129,h+.163,.114,paint)
      for(const x of [.949,u-1.162,u+1.162])g.box(x*k,1.284,.024,.032,h-.103,.053,side)
    }
    g.box(0,.032,.057,w,.27,.148,brick)
    g.box(0,h-.088,.046,w+.12,.161,.154,green)
  }
  for(const k of sides){
    const g=face(f,k*w/2,-d,k*pi/2)
    opening(g,.149,1.434,1.176,1.269,2,2,cream)
    for(const j of sides)g.beam(j*(d+.143),h-.034,.115,0,h+roof+.168,.115,.128,paint)
    f.box(k*1.091,.978,.958,.096,2.439,.096,green)
    f.beam(k*1.091,1.772,.958,k*.632,2.194,.958,.064,green)
    f.obstacle(k*1.091,.958,.099,.099)
  }
  f.box(0,2.21,.958,2.493,.153,.156,green)
  f.box(0,2.416,.582,2.53,.077,1.286,galvanised,0,0,.268)
  stack(f,-1.32,h+roof-.47,-d,2,brick)
}

// Stations along the two old roads. Work from the road inwards so
// the well, path, fruit rows and glass stay on the same holding.
// The tighter plots by the crossroads have much shallower gardens.
function plots(g,sites,plant){
  for(const [station,k,setback,width,type] of sites){
    const h=face(g,station,k*setback,k===1?pi:0)
    bungalow(h,width,type===2?6.37:5.74,['#938e79','#a5a38e','#849185'][type])
    const point=(x,z)=>h.survey(x,z)
    path([point(0,.14),point(0,setback-1.1)],1.37,clay)
    path([point(-width/2-1.84,setback-1.09),point(-width/2-1.84,-14.3),point(-1,-15.71)],2.39,clay)
    const depth=type===2?61:44
    parcel([point(-15,5),point(15,5),point(15,-depth),point(-15,-depth)],lawn)
    gardenHedge([point(15,4),point(15,-depth),point(-15,-depth)],1.129,.831)
    if(type!==1)vinery(face(h,4.6,-14.9,pi/2),type===2?17:12)
    for(let i=0;i<(type===2?5:3);i++)for(let j=0;j<5;j++){
      const [a,b]=point(-11.74+j*5.73,-24.65-i*5.81)
      plant(a,b,3.64+.31*(j%2),'orchard')
    }
  }
}

function shops(g){
  // A two-storey range at the Black Bourton Road turn, with a hall
  // above the display windows. Both stores are deliberately unsigned.
  const f=face(g,23,-13)
  f.w=15.96
  const {front,rear,ends}=streetRange({id:'carterton/emporium',period:1913,
    source:'Carterton Town Council, History of Carterton, 1911 Emporium',
    inferred:'Width, materials, case divisions, return and back stair',
    wall:material('brick','#98533e'),depth:9.62,eaves:6.86,gableEnds:sides,roof:{rise:2.916,cover:slate}},f)
  for(const k of sides){
    for(const x of [2.27,5.94]){
      front.opening({id:'hall-'+k+'-'+x,x:x*k,y:4.987,width:1.811,height:2.26,kind:'sash',lights:3,rows:4})
      front.opening({id:'case-'+k+'-'+x,x:x*k,y:1.49,width:2.91,height:2.201,kind:'fixed',lights:3,rows:2})
      rear.opening({id:'rear-'+k+'-'+x,x:x*k,y:4.987,width:1.311,height:1.776,kind:'sash',lights:2,rows:4})
    }
    for(const x of [-2.37,0,2.37])
      ends[k].opening({id:'side-'+x,x,y:4.872,width:1.172,height:1.948,kind:'sash',lights:2,rows:4})
    stack(f,k*6.84,9.18,-4.81,3,brick)
  }
  front.door({id:'shop',x:0,width:1.272,height:2.38,sill:.094,kind:'glazed',paint:green})
  rear.door({id:'yard',x:0,width:1.39,height:2.36,sill:.11,paint:green})
  front.box(0,2.979,.135,16.14,.561,.255,green)
  front.box(0,3.307,.14,16.36,.126,.482,cream)
  for(const x of [-7.68,-4.08,-.77,.77,4.08,7.68])front.box(x,1.368,.129,.202,2.726,.252,green)
  path([f.survey(0,0),f.survey(0,12)],2.86)
  const shop=face(g,24,12,pi)
  shop.w=11.3
  shell(shop,6.92,3.53,1.86,brick,slate)
  door(shop,.24,1.22,2.46,green)
  for(const k of sides)opening(shop,k*3.04,1.528,3.68,1.744,5,1,cream)
  shop.box(0,2.811,.117,11.53,.559,.284,green)
  stack(shop,-4.72,4.95,-3.46,2,brick)
  path([shop.survey(.24,0),shop.survey(.24,11)],1.84)
}

function mission(g){
  const f=face(g,-74,-19,pi)
  f.w=15.34
  const rear=pitchedShell(f,6.55,3.22,2.19,paint,galvanised)
  for(const side of [f,rear]){
    for(const x of [-5.74,-2.87,0,2.87,5.74])opening(side,x,1.98,1.17,1.82,2,3,green)
    for(let i=-2;i<=2;i++)for(const k of sides)side.box(i*2.87+k*.82,1.51,.022,.063,3.27,.089,green)
  }
  const gable=face(f,7.67,-3.275,pi/2)
  door(gable,0,1.5,2.266,green)
  for(const k of sides)gable.beam(k*3.427,3.197,.124,0,5.548,.124,.147,green)
  gable.box(0,5.844,0,.087,1.084,.106,trim)
  gable.box(0,6.084,0,.591,.086,.106,trim)
  path([gable.survey(0,.17),gable.survey(0,4),f.survey(12.4,-18)],1.718)
}

export function carterton(plant){
  rockFarm(plant)
  const through=site(0,0,-22911,-303,1.253)
  const cross=site(0,0,-22911,-303,-.527)
  shops(through)
  mission(through)
  plots(through,[[-517,1,26,9.06,1],[-384,-1,23,9.79,2],[-296,1,25,8.944,0],
    [-160,-1,24,11.31,1],[-147,1,18,8.88,0],[124,1,24,10.04,1],
    [195,-1,22,9.38,2],[307,1,28,10.14,0],[474,-1,29,10.64,1],[538,1,31,9.16,2]],plant)
  plots(cross,[[-368,-1,24,9.82,1],[-303,1,29,10.06,2],[-212,-1,21,8.897,0],
    [-139,1,22,9.18,1],[-88,-1,18,10.53,1],[97,1,22,9.16,0],
    [137,-1,23,10.07,1],[186,1,27,9.18,2],[251,-1,24,11.34,2],
    [338,1,21,8.84,0],[420,-1,31,9.38,1]],plant)
}
