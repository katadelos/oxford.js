import {site} from '../core/site.js'
import {building} from '../architecture/building.js'
import {material,reliefColour} from '../architecture/materials.js'
import {face,pi,sides} from '../architecture/range.js'
import {archPath} from '../architecture/profiles.js'
import {loft,revolve,samples} from '../architecture/geometry/surfaces.js'
import {gothicOrder} from '../architecture/gothic/orders.js'
import {crocket,rosette} from '../architecture/ornament/relief.js'
import {roofPlanes} from '../architecture/roofs/roofPlanes.js'
import {gutter,downpipe} from '../architecture/roofs/rainwater.js'
import {finial,vane} from '../architecture/roofs/crowns.js'
import {repeatRelief} from '../architecture/nearby.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {pavedApron} from '../survey/pavedApron.js'
import {nave,roseWindow} from './wesleyNave.js'
import {bath,lichen,gibraltar,dark,stoneFace,mould,rake,light,portal,gableCarving,jambs} from './wesleyStone.js'

// Charles Bell's Wesley Memorial Church, opened 1878. The Building News,
// quoted in My Wesleyan Methodists, "Oxford, New Inn Hall Street, Wesley
// Memorial Wesleyan Church: the architectural drawings". Gibraltar stone,
// Bath dressings, tower and stone spire together 130 ft. The surviving
// entrance in Google Sept 2024 at 135.40,191.35 has red shafts and a
// richly diapered gable. Exclude the present glazed north lobby.
const source='Charles Bell 1875, The Building News, Wesley Memorial Church. OS 25-inch SP 511 063. Google Sept 2024 and June 2022.'
const inferred='North flank, stone sections, glazing colours, organ, platform furniture and porch steps approximate. Interior based on Bell and 1968 church photograph.'
const slate=material('slate','#605c58')
const length=30.61,half=8.21,towerX=6.04,towerZ=-1.4,towerHalf=2.705
const aisle=-4.425,axis=(aisle+towerX-towerHalf)/2,span=towerX-towerHalf-aisle
const belt=[[-.025,-.136],[.092,-.136],[.115,-.114],[.146,-.114],[.146,-.054],
  [.199,-.041],[.199,.033],[.05,.127],[-.025,.127]]
const cap=[[-.07,-.148],[.053,-.148],[.067,-.086],[.126,-.086],[.191,-.009],
  [.191,.052],[.103,.101],[.103,.188],[-.027,.188]]

function line(f,y,profile=belt,colour=bath){
  f.moulding({y,profile,colour})
}

// Each lower drip is mitred about the octagonal shafts, but the
// sloping weatherings remain on the cardinal axes of the tower.
function collar(f,y,r,colour){
  const ring=(h,d)=>[[-r-d,y+h,r+d],[r+d,y+h,r+d],[r+d,y+h,-r-d],[-r-d,y+h,-r-d]]
  loft(f,colour,belt.map(([d,h])=>ring(h,d)),{smooth:false,caps:true})
}
function buttresses(order,f,axes,levels,base=-.413){
  order.buttresses(f,{axes,base,stages:levels.map(([top,width,depth,weather])=>({top,width,depth,weather})),
    collision:base<1.7})
}

// Five alternating valleys. Each of the cross gables rises from the
// line of the low slates and ends on the upper pitch. Google June 2022
// at 142.99,218.85 shows two separate lower lancets beneath three lights.
function aisleWalls(s,model,order){
  const front=4.21,step=(length-front)/5,h=7.762,r=3.078
  const wings=[{x:0,y:h,z:-length/2,width:length+.139,depth:2*half+.078,yaw:pi/2,rise:7.898,offset:axis},
    {x:(aisle-half)/2,y:h,z:-1.942,width:4.682,depth:aisle+half+.134,yaw:pi/2,rise:2.493}]
  for(let j=0;j<5;j++){
    const z=-front-step*(j+.5)
    wings.push({z,y:h,width:2*half+.17,depth:step,rise:r})
    for(const k of sides){
      const f=stoneFace(model,(k<0?'south-':'north-')+(j+1),face(s,k*half,z,k*pi/2),step,-.711,h,r)
      for(const t of sides)light(order,f,'ground-'+t,'low',t*.912,.976,.966,2.752,.793)
      light(order,f,'gallery','aisle',0,4.113,2.989,5.047,1.893)
      line(f,.713);line(f,3.947,belt,lichen)
      rake(f,step,h,r,lichen)
      const ends=j<4?[k*step/2]:[k*step/2,-k*step/2]
      buttresses(order,f,ends,[[1.314,.774,.714,.274],[3.94,.657,.562,.229],[7.563,.56,.449,.241],
        [7.964,.395,.273,.229]])
      if(j>0){
        const x=k*(step/2-.412)
        f.box(x,7.641,.076,.209,.202,.336,bath)
        downpipe(f,{path:[[x,7.428,.173],[x,4.319,.173],[x,4.076,.287],[x,3.745,.287],
          [x,3.584,.128],[x,1.029,.128],[x,.791,.299],[x,.142,.299]],radius:.042})
      }
    }
  }
  roofPlanes(s,{wings,thickness:.14,colour:slate,valleyWidth:.231,
    openings:[[[3.345,.21],[8.54,.21],[8.54,-4.095],[3.345,-4.095]]]})
  const apex=h+7.898
  loft(s,lichen,[0,-length].map(z=>[[axis-.182,apex-.136,z],[axis-.134,apex-.062,z],[axis,apex+.074,z],
    [axis+.134,apex-.062,z],[axis+.182,apex-.136,z],[axis,apex-.074,z]]),{smooth:false,caps:true})
  // The end stair has a gable facing the street. Below the gutter its
  // flank has just one high two-light opening between the two corners.
  const side=stoneFace(model,'south-stair-return',face(s,-half,-front/2+.15,-pi/2),front+.3,-.711,h)
  light(order,side,'stair','pair',0,3.901,1.501,2.384,.896)
  line(side,.714)
  gutter(side,{path:[[-2.237,h-.116,.043],[2.237,h-.116,.043]]})
  downpipe(side,{head:false,path:[[1.948,7.64,.154],[1.948,.908,.154],[1.948,.673,.263],[1.948,.137,.263]]})
  // Wesley Memorial gallery 632280. The rose above the reredos is
  // centred under the off-centre pitch. Leave the panelling below blind.
  const rear=stoneFace(model,'west-end',face(s,0,-length,pi),2*half,-.711,h,7.898,.411,-axis)
  roseWindow(rear,-axis)
  mould(rear,[[-half-.075,h-.051],[-axis,apex+.039],[half+.075,h-.051]],cap)
  for(const k of sides)light(order,rear,'rear-'+k,'pair',k*5.964,3.767,1.526,2.494,.862)
  line(rear,.721)
  buttresses(order,rear,[-7.67,-4.386,4.386,7.67],[[1.257,.813,.532,.314],[7.724,.584,.39,.442]])
}

function entranceFront(s,model,order){
  const f=stoneFace(model,'east-nave',face(s,axis,0),span,-.711,10.352,5.28)
  const w=5.221,sill=4.974,height=7.802,rise=3.733
  light(order,f,'six-light','great',0,sill,w,height,rise)
  jambs(f,0,sill,sill+height-rise,w)
  for(const k of sides)light(order,f,'lower-'+k,'low',k*2.664,.977,.998,2.791,.818)
  // Three lobes form the small vent above the wheel. Let the light
  // through each individual hole into the shadowed roofspace.
  for(const i of [-1,0,1])light(order,f,'vent-'+i,'vent',i*.457,13.479,.416,i? .671:.996,.237)
  line(f,4.706,cap,lichen)
  f.moulding({from:-1.557,to:1.557,y:13.256,profile:belt,colour:lichen})
  rake(f,span,10.352,5.28)
  finial(face(f,0,-.021),{y:15.591,height:.834,colour:bath})
  // North spring is supported by the tower. South spring is carried
  // by a single projecting pier shared with the stair gable.
  buttresses(order,f,[-span/2],[[1.139,.916,1.102,.37],[4.917,.739,.846,.291],[9.626,.631,.681,.324],
    [10.919,.504,.426,.381]])
  order.pinnacle(f,{x:-span/2,y:10.919,z:.223,width:.424,shaft:.733,height:1.491,crockets:0,panel:false})

  const porch=stoneFace(model,'central-porch',face(f,0,1.221),4.113,-.483,2.973,2.913,1.232)
  f.pierce(0,0,[[-1.041,.158],[-1.041,2.153],[1.041,2.153],[1.041,.158]])
  s.footprint(axis,.61,4.113,1.22)
  for(const k of sides)s.obstacle(axis+k*1.509,.607,1.11,1.232)
  portal(porch,'chapel',0,3.479,2.173,2.138,.887,3,true)
  for(const k of sides){
    const x=k*1.92
    porch.box(x,.766,.016,.43,2.254,.379,lichen)
    porch.box(x,2.409,.009,.368,1.051,.309,bath)
    porch.box(x,2.844,.079,.496,.241,.485,lichen)
  }
  roofPlanes(porch,{wings:[{z:-.591,y:2.989,width:1.411,depth:4.209,yaw:pi/2,rise:2.947}],
    thickness:.119,colour:slate})
  gableCarving(porch,0,2.973,4.113,2.913,true)
  rosette(porch,{y:5.157,z:.034,size:.46,colour:bath})
  const width=half+aisle,centre=aisle-width/2
  const stair=stoneFace(model,'south-stair',face(s,centre,.321),width,-.711,7.762,2.388)
  s.block(centre,.16,width,.32)
  portal(stair,'stairs',0,2.605,1.998,1.587,.689,2)
  for(const k of sides)light(order,stair,'landing-'+k,'stair',k*.608,4.322,.877,2.934,.692)
  line(stair,4.127)
  rake(stair,width,7.762,2.388)
  light(order,stair,'loft','vent',0,8.294,.564,.974,.427)
  // The lower aisle verge meets the nave at the south buttress.
  const draw=masonryFaces(s,gibraltar)
  draw([aisle,7.762,.321],[aisle,10.352,0],[aisle,7.762,-4.207])
  draw([aisle,10.352,0],[aisle,10.352,-4.207],[aisle,7.762,-4.207])
}

function belfry(model,t,order){
  const r=towerHalf
  for(let j=0;j<4;j++){
    const f=stoneFace(model,'tower-'+j,face(face(t,0,0,j*pi/2),0,r),2*r,-.624,21.406)
    if(j===0){
      // The door is set deeply back within the lower body of the tower.
      // The gable returns to the wall behind the bosses.
      f.pierce(0,0,[[-1.49,.139],...archPath(0,2.327,1.49,1.91,true,20),[1.49,.139]])
      const entry=stoneFace(model,'north-porch',face(f,0,.243),3.212,-.451,3.063,2.884,.255)
      portal(entry,'tower-door',0,2.84,2.327,1.794,.951,3)
      gableCarving(entry,0,3.063,3.212,2.884,true)
    }
    if(j<2){
      for(const k of sides){
        light(order,f,'stair-'+k,'stair',k*.872,5.817,1.135,3.071,.81)
        // Alternate long and short stones bind free edges of the tower.
        for(let n=0;n<22;n++){
          const d=n%2?.297:.431
          f.box(k*(r-.65-d/2),1.315+n*.449,.009,d,.43,.053,bath)
        }
      }
      buttresses(order,f,[-2.169,2.169],[[.924,.986,.684,.184],[2.507,.893,.613,.605],
        [5.896,.728,.483,.551],[10.407,.591,.338,.291],[11.839,.518,.191,.336]])
    }
    for(const k of sides){
      const x=k*1.006
      light(order,f,'bells-'+k,'bell',x,12.785,1.515,5.38,1.447)
      jambs(f,x,12.788,16.718,1.512)
      mould(f,[[x-1.007,17.596],[x,19.327],[x+1.007,17.596]],
        [[-.075,-.025],[-.075,.128],[-.013,.187],[.081,.187],[.101,-.025]],lichen)
      for(const a of sides)for(let n=1;n<=5;n++){
        const u=n/6
        crocket(f,{x:x+a*1.007*(1-u),y:17.596+1.731*u,z:.164,angle:a*.483,size:.134,colour:bath})
      }
      finial(face(f,x,.023),{y:19.311,height:.584,radius:.106,colour:lichen})
    }
    f.box(0,15.265,.097,.27,6.488,.342,bath)
    for(const k of sides)crocket(f,{x:.025*k,y:18.312,z:.247,size:.363,angle:k*.695,colour:bath})
    const xx=r-.205
    revolve(f,bath,[[11.877,.427],[17.41,.412],[17.623,.469],[17.671,.469],[17.701,.387],
      [20.86,.392],[21.106,.466],[21.383,.51],[21.469,.448],[23.695,.034]],
      {x:xx,z:-.209,steps:8,start:pi/8,faceted:true,caps:true,range:1900})
  }
  for(const y of [11.938,12.189,20.655,21.014,21.309])collar(t,y,r,y===12.189?bath:lichen)
  const places=[]
  for(let j=0;j<4;j++)for(let i=-6;i<=6;i++){
    const a=j*pi/2,x=i*.358,z=r+.02
    places.push({x:x*Math.cos(a)+z*Math.sin(a),y:20.413,z:z*Math.cos(a)-x*Math.sin(a),yaw:a})
  }
  repeatRelief(t,places,g=>rosette(g,{size:.262,colour:lichen,petals:4}))
}

// A broach at each corner carries the square head onto eight sloping
// faces. Tall paired lucarnes stand clear of the spire on the four
// cardinal faces. The moving silhouette is especially clear from the lane.
function spire(model,t,order){
  const base=21.373,apex=38.855,rad=2.832
  const ring=(height,r)=>samples(8,i=>[Math.sin(i*2*pi+pi/8)*r,height,Math.cos(i*2*pi+pi/8)*r],true)
  const crown=ring(base+.533,rad),foot=crown.map(([x,y,z])=>[Math.sign(x)*2.707,base,Math.sign(z)*2.707])
  const draw=masonryFaces(t,material('weatheredAshlar','#b5a68c'))
  for(let i=0;i<8;i++){
    const a=crown[i],b=crown[(i+1)%8]
    draw(a,b,[0,apex,0])
    if(i%2===0)draw(foot[i],a,b)
    else draw(foot[i],a,b,foot[(i+1)%8])
    t.beam(...a,0,apex,0,.057,bath)
    if(i%2===0)continue
    const u=face(t,0,0,(i+1)*pi/4)
    const g=stoneFace(model,'lucarne-'+i,face(u,0,2.659),1.626,21.479,23.91,1.726,1.082)
    for(const k of sides){
      light(order,g,'opening-'+k,'vent',k*.314,21.946,.458,1.886,.401)
      g.box(k*.756,22.79,-.043,.193,2.64,.263,bath)
      g.box(k*.756,23.826,-.016,.233,.155,.303,lichen)
    }
    gableCarving(g,0,23.91,1.626,1.726,false)
    roofPlanes(g,{wings:[{y:23.91,z:-.518,width:1.262,depth:1.761,yaw:pi/2,rise:1.821}],
      thickness:.085,colour:lichen})
  }
  const terminal=face(t,0,0,pi*.164)
  vane(terminal,{y:38.649,size:.701,colour:reliefColour('#745934','brass')})
}

export function wesleyMemorial(){
  const s=site(0,0,127.15,203.46,1.171-pi)
  const model={shell:[],...building(s,{id:'st-michaels/wesley',period:1909,source,inferred,width:2*half,
    depth:length,wall:gibraltar,eaves:7.762,roof:{rise:7.898,cover:slate}})}
  s.footprint(0,-length/2,2*half,length)
  const order=gothicOrder(s,{stone:bath,trim:bath,edge:lichen,style:'decorated'})
  const tower=face(s,towerX,towerZ)
  tower.block(0,0,2*towerHalf,2*towerHalf)
  aisleWalls(s,model,order)
  entranceFront(s,model,order)
  belfry(model,tower,order)
  spire(model,tower,order)
  nave(s,{axis,half,length})
  for(const complete of model.shell)complete()
  order.finish()
  pavedApron(s,-4.265,1.471,7.455,.897,9,2,.063,.079)
  pavedApron(s,3.332,1.983,5.264,.469,6,1,.054,.081)
  pavedApron(s,-8.126,.414,3.224,1.692,4,3,.05,.077)
}
