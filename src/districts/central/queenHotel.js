import {coat,parcels} from '../../architecture/drapery.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {facade} from '../../core/facade.js'
import {retain} from '../../core/placement.js'
import {face,run,pitch,stack,gradedSill,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {prism} from '../../architecture/geometry/solids.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {throughPassage} from '../../architecture/passage.js'
import {streetDormer} from '../../architecture/roofs/streetDormer.js'
import {gutter} from '../../architecture/roofs/rainwater.js'
import {gasStandard} from '../../architecture/lampStandards.js'
import {plot,range,waters,shoulders} from './queenFabric.js'
import {bath,buff,metal,slate,red,oak,blue,pine,cream,brass,crown,drip,shop,sash,service,band,doorstep} from './queenJoinery.js'
import {coachDoors} from './queenCups.js'

const portland=material('ashlar','#dbc9a9'),mansfield=material('ashlar','#b48668')
const shadow=material('ashlar','#a38b6e'),glass=reliefColour('#445153','glass')
const quirk=[[0,-.123],[0,-.041],[.026,-.013],[.036,-.013],[.036,-.006],[.043,0],
  [.055,0],[.055,.009],[.06,.013],[.07,.013],[.078,.005],[.101,.005],[.118,-.018]]

// Wilberforce, POX0105750 (Taunt, August 1907) and surviving work,
// Google Aug 2024 from (236.09,354.77) and (247.35,353.03).
// Each lower plate under the paired heads takes a single sheet.
// At the oriel there is no vertical division below the transom.
function hotelLight(f,id,x,sill,w,h,{lights=2,heads=0,oriel=false,transom=.564}={}){
  const r=w/2,head=sill+h,rail=head-transom
  f.opening({id,x,width:w,y:sill+h/2,height:h,kind:'square',lights,bars:1,rows:2,trim:bath},()=>{
    const g=face(f,x,0),draw=mouldings(g,800),trace=stoneTrace(draw),glaze=stoneTrace(glassFaces(g,800))
    const outer=[[-r,sill],[-r,head],[r,head],[r,sill]]
    const holes=[]
    function light(u,y,a,b,rise,foils){
      const top=rise?cuspedHead(u,b-rise,a,rise,foils):[[u-a,b],[u+a,b]]
      holes.push([[u-a,y],...top,[u+a,y]])
    }
    const step=(w-.049)/lights
    for(let i=0;i<lights;i++){
      const u=step*(i+.5-lights/2),a=(step-.109)/2
      light(u,sill+.084,a,rail-.067,oriel?.219:0,5)
      const n=heads||1,p=(2*a+.055)/n
      for(let j=0;j<n;j++)light(u+p*(j+.5-n/2),rail+.054,(p-.055)/2,head-.084,heads?.178:0,3)
    }
    trace.plane(bath,.025,outer,holes)
    for(const cut of holes){
      const seat=insetContour(cut,.013)
      trace.bevel(portland,cut,.025,seat,-.013)
      trace.bevel(bath,seat,-.013,seat,-.101)
      const rebate=insetContour(cut,.019)
      trace.bevel(shadow,seat,-.101,rebate,-.105)
      trace.bevel(shadow,rebate,-.105,rebate,-.122)
      glaze.plane(glass,-.122,rebate)
    }
    if(!oriel){
      section(outer,quirk,(...v)=>draw(bath,...v))
      for(const k of sides){
        for(let j=0;j<7;j++){
          const span=j%2?.148:.256
          g.box(k*(r+span/2+.028),sill+h*(j+.5)/7,-.011,span,h/7-.004,.051,bath)
        }
      }
    }
    band(g,sill-.086,portland,drip,w+(oriel?.054:.352))
    band(g,rail-.056,bath,[[.016,0],[.041,0],[.047,.006],[.047,.022],[.025,.03]],w-.081)
  })
}

function rosette(f,x,y,z,r){
  const g=retain(f,'stone-flower')
  g.cyl(x,y,z,r,r,.037,shadow,28,0,pi/2)
  const ring=samples(32,t=>[x+r*Math.cos(2*pi*t),y+r*Math.sin(2*pi*t),z+.018],true)
  sweep(f,bath,ring,samples(9,t=>[.017*Math.cos(t*2*pi),.017*Math.sin(t*2*pi)],true),
    {closed:true,loop:true,smooth:true,up:[0,0,1]})
  for(let i=0;i<8;i++)g.ball(x+r*.601*Math.cos(i*pi/4),y+r*.601*Math.sin(i*pi/4),z+.023,
    r*.232,r*.232,r*.201,bath)
  g.ball(x,y,z+.037,r*.298,r*.298,r*.279,portland)
}

function hotelBay(f,model){
  const bay=projection(f,[[-1.505,0],[-.741,.948],[.741,.948],[1.505,0]])
  bay.support({colour:bath,strips:[[[3.881,.714,.124],[3.971,.827,.516],[4.062,.853,.584]],
    [[4.089,.862,.586],[4.136,.89,.691],[4.181,.92,.706]],
    [[4.2,.928,.756],[4.289,.969,.912],[4.419,1,1]]]})
  const lower=bay.storey(model,{id:'drawing-room',wall:bath,base:4.419,top:7.124})
  const upper=bay.storey(model,{id:'oriel',wall:bath,base:7.694,top:10.071})
  bay.storey(model,{id:'apron',wall:red,base:7.124,top:7.694})
  for(const [i,g] of lower.leaves.entries())
    hotelLight(g,'plate',0,4.616,g.w-.085,2.386,{lights:1,heads:i===1?3:2,oriel:true,transom:.75})
  for(const [i,g] of upper.leaves.entries())
    hotelLight(g,'plate',0,7.791,g.w-.105,2.169,{lights:1,heads:i===1?3:2,oriel:true,transom:.605})
  for(const y of [4.411,7.082,7.614,9.991])bay.band(y,buff,drip)
  bay.weather({y:10.137,rise:.085,out:.082,thickness:.085,colour:buff})
  bay.deck(10.219,bath)
  const g=face(f,0,.932)
  shoulders(g,0,10.049,.773,.694,10.817,.013,.974,bath)
  g.box(0,10.389,-.462,1.55,.722,.952,shadow)
  archBand(g,0,10.051,.072,.794,.713,.128,bath)
  archBand(g,0,10.051,.103,.688,.612,.05,portland)
  rosette(g,0,10.514,.039,.138)
  g.sign('1888',0,10.212,.067,.978,.294,'#b49c7b','#755e44')
  for(const k of sides)rosette(g,k*.316,10.447,.035,.082)
}

// Paired private lamp posts in Taunt and Oxfordshire Buildings Index
// p.93 (JOJ 13 Oct 1888, 6d). Retain the single broad stone arch behind
// the front columns. The recessed doors and tile setting are inferred.
function porch(f){
  const top=3.947,width=3.784
  f.aperture({part:'lobby',width,base:-1.42,top})
  f.part('lobby',{kind:'porch',x:0,y:top/2,width,height:top,projection:.934})
  const b=face(f,0,-1.073),paint='#433026'
  b.cut=facade(b,width,top,-1.42,oak,.197)
  const back=f.elevation('vestibule',b,{width,base:-1.42,top})
  const sill=gradedSill(f,0,width,.113,.748)
  back.door({id:'hotel',kind:'glazed',paint,trim:paint,paired:true,width:1.817,height:2.448,sill,fanlight:'square',fanHeight:.49})
  for(const k of sides){
    sash(back,'sidelight-'+k,k*1.349,1.69,.616,1.902,1,2,{kind:'fixed',trim:paint})
    f.box(k*1.834,1.575,-.503,.119,4.182,1.126,bath)
    const x=k*1.74
    const shaft=material('ashlar','#8c5744')
    for(const z of [-.319,.207]){
      f.box(x,.088,z,.376,.799,.382,buff)
      revolve(f,shaft,[[.461,.189],[.553,.19],[.572,.138],[2.387,.126],[2.418,.178]],{x,z,steps:24,caps:true})
      for(const y of [.456,2.325])revolve(f,bath,[[0,.151],[.031,.179],[.053,.184],[.068,.179],
        [.075,.166],[.089,.166],[.098,.179],[.124,.184],[.165,.154]].map(([a,r])=>[y+a,r]),{x,z,steps:24})
      f.box(x,2.518,z,.451,.134,.455,bath)
      f.obstacle(x,z,.385,.385)
    }
    const lamp=face(f,k*2.043,.563)
    gasStandard(lamp,{rest:false,y:3.177,h:.484,r:.226,base:.157})
    lamp.obstacle(0,0,.371,.371)
    rosette(f,k*1.553,3.272,.906,.164)
    rosette(f,k*1.716,3.702,.905,.121)
  }
  f.box(0,.5*sill-.365,-.104,width,sill+.723,1.981,buff)
  doorstep(f,0,width-.16,-1.063,sill,.918)
  for(let i=-6;i<=6;i++)for(let j=0;j<7;j++)
    f.box(i*.264,sill+.005,.653-j*.241,.26,.013,.236,(i+j)%2?buff:shadow)
  shoulders(f,0,2.566,1.598,.861,3.639,.875,1.961,bath)
  for(const z of [.097,.887])for(const [a,d] of [[.062,.107],[.147,.047],[.218,.08]])
    archBand(f,0,2.566,z,1.598+a,.861+a,d,portland)
  f.box(0,3.786,-.068,3.448,.337,1.934,bath)
  band(f,3.824,buff,drip,width,0,.866)
  f.sign('WILBERFORCE   HOTEL',0,3.729,.908,2.908,.224,'#72563a',cream)
}

function garret(f,{width,height,sill,spring,rise}){
  hotelLight(f,'bedroom',0,sill,width-.467,height,{transom:.383})
  f.gable(0,spring,-.089,.214,rise,width,bath,pi/2)
  band(f,spring-.052,buff,drip)
  for(const k of sides){
    f.box(k*(width/2-.083),spring+.09,.035,.144,.441,.218,bath)
    f.beam(k*width/2,spring+.088,.073,0,spring+rise+.096,.073,.165,buff)
  }
  rosette(f,0,spring+.285,.061,.168)
}

export function wilberforce(){
  const spec=plot('wilberforce',[231.95,351.8],[248.4,347.93],20.81,13.748,4.301,red,
    'Oxford History 33–35, 1888. POX0105750 and POX0106166, central oriel, lamps and two shops. Google Aug 2024, gables and rooms.',
    {square:true,frontDepth:1.27,gableEnds:[-1],storeys:5})
  spec.roof.parapet=true
  const axes=[-5.185,0,5.185]
  const dormers=axes.map(x=>streetDormer(x,spec,{width:2.711,maxHeight:1.471,
    z:-.182,maxRise:1.234,frontage:garret}))
  spec.roof.crossings=dormers.map(p=>p.wing)
  const {front:f,model,ends}=range(spec,{rooms:6,serviceDoor:2,flues:4})
  dormers.forEach((p,i)=>p.build(model,f,i))
  const a=f.w/2,w=a-2.197
  shop(f,{id:'radbone',x:-a+w/2,width:w,tint:pine,name:'RADBONE & SON',trade:'tea',top:3.797,
    style:'brass',stall:.671,entry:-1,lights:3,depth:.678,blind:[2.431,1.813]})
  shop(f,{id:'kingerlee',x:a-w/2,width:w,tint:blue,name:'T. H. KINGERLEE & SONS',trade:'iron',
    depth:.621,entry:0,return:'bow',lights:1,arched:true,awning:true})
  porch(f)
  hotelBay(f,model)
  const beds=[[4.427,2.532],[7.724,2.238],[10.956,2.006]]
  for(const k of sides){
    for(const [i,x] of [3.574,6.662].entries())for(const [j,[sill,h]] of beds.entries())
      hotelLight(f,'suite-'+k+'-'+i+'-'+j,k*x,sill,2.146,h,{heads:j?0:2,transom:[.756,.623,.498][j]})
    for(const y of [3.937,7.087,10.187]){
      band(f,y,shadow,crown,a-1.492,k*(a+1.492)/2)
      f.box(k*(a+1.511)/2,y+.327,.009,a-1.511,.071,.042,buff)
    }
    for(const y of [5.544,8.732,11.991])
      f.course({y,height:.101,depth:.046,z:-.009,material:bath,from:k<0?-a:1.505,to:k<0?-1.505:a})
  }
  hotelLight(f,'upper-centre',0,11.156,2.574,1.809,{lights:3,transom:.463})
  band(f,13.371,buff,crown)
  pierced(f,f.w,14.029,.086,32,.243,true)
  for(const x of axes)f.box(x,14.012,-.078,2.714,.742,.196,bath)
  // Stop the lead at each crossing. The garret cheeks carry their own aprons.
  for(const [i,x] of [-a,...axes].entries()){
    const l=i?x+1.361:x,r=i===3?a:axes[i]-1.361
    gutter(f,{path:[[l,13.997,-.481],[r,13.997,-.481]],parapet:true})
  }
  // The ends of the hotel follow the old wall lines. Close the thin
  // triangular cheeks against the turns to the warehouse and Morris.
  const facework=masonryFaces(f,red)
  const turn=Math.atan2(-3.87,16.45)
  for(const [k,adjacent,d] of [[-1,Math.atan2(-2.92,11.3),11.2],[1,Math.atan2(-2.47,11),12]]){
    const delta=adjacent-turn
    for(const {row} of prism([[k*a,0],[k*a,-d*Math.cos(delta)],[k*a+d*Math.sin(delta),-d*Math.cos(delta)]],-1.42,13.748))
      facework(...row.map(p=>p.toArray()))
  }
  const left=ends[-1]
  service(left,-7.617,'kitchen')
  for(const x of [-8.834,-5.223,-2.821]){
    for(const [j,[sill,h]] of beds.entries())sash(left,'return-'+x+'-'+j,x,sill+.97,1.17,h-.442,2,4)
    if(x!==-8.834)sash(left,'scullery-'+x,x,1.746,1.139,1.693,2,3)
  }
  stack(f,-a+.997,17.812,-10.405,4,red)
}

// A stone gallery in front of the plate, continuing along each end
// to the wall. OHC POX0106178 and POX0106164 show the pierced course
// and paired corbels. The small circular cuts are clearer than the
// panels between them. Take their quatrefoils from Codd's drawing.
function pierced(f,w,y,z,n,depth,foil){
  const pitch=w/n,r=Math.min(.179,pitch*.357),h=.5*pitch
  const draw=mouldings(f,800),trace=stoneTrace(draw)
  const a=[[-w/2,y-h],[w/2,y-h],[w/2,y+h],[-w/2,y+h]]
  const holes=Array.from({length:n},(_,i)=>roundel((i+.5-n/2)*pitch,y,r,foil?4:0,pi/4))
  trace.plane(bath,z,a,holes)
  trace.plane(bath,z-depth,a,holes)
  trace.bevel(bath,a,z,a,z-depth)
  for(const hole of holes){
    const mouth=insetContour(hole,.017)
    trace.bevel(portland,hole,z,mouth,z-.023)
    trace.bevel(buff,mouth,z-.023,mouth,z-depth+.02)
    trace.bevel(portland,mouth,z-depth+.02,hole,z-depth)
  }
  for(const k of sides)f.box(0,y+k*(h+.041),z-depth/2,w,.088,depth+.058,bath)
  band(f,y+h+.079,bath,drip,w,0,z-.029)
}

function balcony(f,y,span,out,n,id){
  const g=retain(f,id),width=f.w-.122
  f.part(id,{kind:'balcony',x:0,y:y-.116,width,height:1.846,projection:out})
  g.box(0,y-.126,out/2-.025,width,.254,out+.052,buff)
  band(f,y-.27,bath,crown,width,0,out-.152)
  pierced(f,width,y+.403,out-.024,n,.175,true)
  for(const k of sides){
    const side=face(g,k*(width/2-.09),out/2-.081,k*pi/2)
    side.box(0,y+.395,0,out-.149,.791,.164,bath)
    band(side,y+.734,bath,drip,out-.138,0,.062)
  }
  for(let j=-2.5;j<=2.5;j++)for(const k of sides){
    const u=j*span+k*.116
    const corbel=[[0,-.934],[.215,-.934],[.236,-.874],[.321,-.852],[.321,-.771],[.311,-.76],
      [.38,-.725],[.824,-.446],[.824,-.414],[.852,-.408],[.865,-.354],[.892,-.341],[.892,-.232],[0,-.232]]
    const rings=corbel.map(([z,h])=>[z*out,h+y])
    const p=face(g,u,0,pi/2)
    const cut=stoneTrace(mouldings(p,800)),line=rings.map(([z,h])=>[-z,h])
    cut.plane(bath,.084,line)
    cut.plane(bath,-.084,line)
    cut.bevel(bath,line,.084,line,-.084)
    g.box(u,y-.787,.204,.203,.069,.418,portland)
  }
}

// The basement light sits under a high stall. Split the loading opening
// from the raised public entrance (western steps visible POX0106178).
function tailoring(f,span,passage){
  const g=retain(f,'atelier'),paint='#433025'
  // The fourth pier moves west under the transfer beam to clear the
  // wagon jamb. Divide the remaining run between the three cases.
  const start=-f.w/2+.337,edge=passage.x-passage.width/2
  const pier=edge-.221,unit=(pier+1.5*span)/3
  const width=span-.447
  const u=-2*span
  f.aperture({part:'steps',x:u,width,base:-1.42,top:3.514})
  const plane=face(f,u,-1.513)
  plane.cut=facade(plane,width,3.514,-1.42,oak,.287)
  const door=f.elevation('west-stairs',plane,{width,base:-1.42,top:3.514})
  const rise=(gradedSill(f,u,width,.12)+.735)/5
  door.door({id:'outfitters',width:width-.304,height:2.204,kind:'glazed',paint,trim:paint,
    paired:true,sill:5*rise,fanlight:'square',fanHeight:.367})
  doorstep(f,u,width,-1.517,5*rise,-1.343)
  for(let i=0;i<5;i++){
    const z=.078-.291*i
    f.box(u,(i+1)*rise-.46,z-.172,width,.918,.344,buff)
    f.box(u,(i+1)*rise-.031,z-.119,width,.064,.298,bath)
    f.box(u,(i+1)*rise-.048,z+.031,width-.033,.009,.008,shadow)
    f.box(u,(i+1)*rise+.002,z-.036,width-.157,.006,.021,brass)
  }
  for(const k of sides)f.box(u+k*(width/2+.039),1.263,-.737,.086,4.814,1.532,buff)
  const board=face(f,0,-.702)
  for(let j=-1;j<=1;j++){
    const x=(j+1.5)*unit-1.5*span,w=unit-.439
    f.aperture({part:'show-window-'+j,x,width:w,base:-1.42,top:3.531})
    f.part('show-window-'+j,{kind:'display',x,width:w,y:2.411,height:2.183,projection:.08})
    f.box(x,1.473,-1.213,w,4.462,1.17,oak)
    f.box(x,.146,-.124,w,1.628,.432,mansfield)
    f.box(x,.461,.099,w-.08,.762,.018,{inset:'#262222'})
    const grill=retain(f,'basement-grille')
    for(let i=0;i<12;i++){
      const a=x+(i-5.5)*(w-.183)/11
      grill.cyl(a,.515,.138,.012,.014,.975,metal,8)
      grill.cyl(a,.965,.138,.001,.034,.105,metal,6)
    }
    for(const y of [.166,.827])grill.box(x,y,.149,w,.029,.034,metal)
    g.box(x,1.209,-.291,w,.544,.791,buff)
    band(f,1.413,bath,drip,w,x,.036)
    f.box(x,2.437,-.632,w,1.971,.047,{inset:'#282222'})
    for(const k of sides){
      f.box(x+k*(w/2-.028),2.471,-.294,.061,2.02,.707,oak)
      f.box(x+k*(w/2-.046),2.471,.062,.009,2.02,.01,brass)
    }
    for(const y of [1.531,3.236,3.487]){
      g.box(x,y,.013,w,.075,.099,oak)
      f.box(x,y,.068,w,.011,.012,brass)
    }
    f.box(x,3.372,-.031,w,.204,.086,{inset:'#837565'})
    for(let k=-2;k<=2;k++)g.box(x+k*w/5,3.34,.014,.022,.278,.079,oak)
    clearPane(face(f,0,.01),x,2.385,w-.078,1.635)
    board.box(x,1.498,.366,w,.071,.694,oak)
    for(let k=-1;k<=1;k++){
      const a=x+k*(w/2-.306)
      if(j===0||!k){
        const n=3*j+k+5
        coat(board,a,1.534,n)
        // Button shanks through the sloping waist of the display coat.
        for(let b=0;b<3;b++)board.cyl(a+.01,2.287-.079*(n%3+b),.447,.003,.003,.059,oak,6,0,pi/2)
      }
      else parcels(board,a,1.534,7+j+k)
    }
  }
  for(const x of [-2.5*span,-1.5*span,-1.5*span+unit,-1.5*span+unit*2,pier]){
    g.box(x,1.656,.01,.438,4.141,.37,buff)
    for(const y of [.074,1.422,3.281])band(f,y,bath,drip,.503,x,.139)
  }
  const xt=(start+edge)/2
  f.box(xt,3.705,.144,edge-start,.429,.327,oak)
  f.sign('THOMAS HYDE & CO.',xt,3.703,.312,edge-start-.17,.35,paint,cream)
}

function arcade(f,span){
  // The broad middle arch is semicircular, the flanking storeys have
  // flat segmental heads. Longer hinged lights lead onto both balconies.
  for(let i=-2;i<=2;i++){
    const x=i*span
    for(const [floor,sill,level,rise] of [[1,5.168,7.733,.284],[2,8.742,11.134,.762],[3,13.048,14.742,.281]]){
      const door=floor!==2&&Math.abs(i)===2
      const bottom=door?sill-.421:sill,h=level+rise-bottom,w=1.399
      f.opening({id:'stage-'+floor+'-'+i,kind:'segmental',lights:1,rows:2,bars:1,
        x,y:bottom+h/2,width:w,height:h,rise,trim:buff,sill:door?false:bath})
      const draw=mouldings(f,800)
      section([[x-w/2,bottom],...archPath(x,level,w/2,rise,false),[x+w/2,bottom]],
        quirk,(...v)=>draw(bath,...v))
      archBand(f,x,level,.098,w/2+.143,rise+.143,.098,portland)
      archBand(f,x,level,.076,w/2+.241,rise+.202,.047,shadow)
      for(const k of sides){
        const u=x+k*(w/2+.161)
        f.box(u,(bottom+level)/2,.011,.129,level-bottom,.138,bath)
        if(door){
          const u=x+k*.039
          f.box(u,(bottom+level)/2,-.044,.045,level-bottom,.144,oak)
          f.box(u,bottom+.997,.032,.035,.273,.009,brass)
          for(const y of [.901,1.093])f.cyl(u,bottom+y,.057,.009,.009,.053,brass,10,0,pi/2)
          f.cyl(u,bottom+.997,.079,.012,.012,.217,brass,10)
        }
      }
      if(door)f.box(x,(bottom+level)/2,-.012,.047,level-bottom,.102,oak)
    }
  }
  for(let j=-2.5;j<=2.5;j++){
    const x=j*span
    for(const [lo,hi] of [[4.658,7.748],[8.416,11.124],[12.545,14.739]]){
      const width=Math.abs(j)===2.5?.531:.473
      f.box(x,(lo+hi)/2,.021,width,hi-lo,.174,mansfield)
      band(f,hi-.194,bath,drip,width+.137,x,.103)
      band(f,hi-.095,buff,drip,width+.175,x,.097)
      if(hi===11.124){
        f.cyl(x,(lo+hi)/2,.139,.091,.114,hi-lo,shadow,18)
        for(const y of [lo,hi-.226])f.box(x,y+.101,.139,.289,.201,.283,bath)
      }
    }
  }
  band(f,8.254,bath,crown)
  band(f,15.459,bath,crown)
  balcony(f,4.682,span,1.026,18,'first-gallery')
  balcony(f,12.561,span,.892,18,'upper-gallery')
  for(let i=-8;i<=8;i++)f.box(i*.638,15.962,.067,.179,.464,.26,bath)
  band(f,16.212,buff,crown)
  f.box(0,16.651,-.137,f.w,.372,.311,mansfield)
  pierced(f,f.w,17.072,.101,17,.273,false)
  gutter(f,{path:[[-f.w/2,16.857,-.561],[f.w/2,16.857,-.561]],parapet:true})
}

// Frederick Codd's 1877 warehouse. Woolley, Oxoniensia 2010 pp.89–90
// fig.18, OHC POX0106178, POX0105663, POX0106164 and POX0105684.
// OBI p.94 (JOJ 12 Oct 1878) gives 85 ft from the foundations and the
// east wagon entrance. The works beyond are in cornmarketYards. Leave
// a turn into the passage down the mill's east flank.
export function hyde(){
  const spec=plot('hyde',[220.65,354.72],[231.95,351.8],11.2,16.471,3.743,mansfield,
    'Woolley fig.18, OBI p.94, POX0106178, POX0106164. Two galleries, western stairs and east cart entrance.',
    {frontDepth:1.8,storeys:4})
  const s=run(...spec.from,...spec.to),x=4.14,width=2.642,d=spec.depth,h=spec.eaves
  const {front:f,rear,section:passage}=throughPassage(s,spec,{id:'cartway',x,width,height:3.781,clearance:2.924,
    cheekWall:red,reveals:[{side:-1,id:'warehouse',doors:[{id:'goods',at:6.414,width:1.678,height:2.371,
      kind:'boarded',paired:true,paint:'#442e22'}]}]})
  coachDoors(f,passage)
  f.box(x,3.82,.087,width+.148,.281,.226,buff)
  const span=(s.w-.748)/5
  arcade(f,span)
  tailoring(f,span,passage)
  pitch(s,0,h,-d/2,s.w,d,spec.roof.rise,slate,red)
  stack(s,-4.626,h+3.578,-d/2,4,red)
  service(rear,.316,'receiving')
  for(let i=-2;i<=2;i++){
    for(const [j,y] of [2.151,5.997,10.023,13.915].entries()){
      if(j===0&&(i< -1||i===0))continue
      const u=!j&&i===-1?-1.752:i*span
      sash(rear,'works-'+j+'-'+i,u,y,1.554,2.318,3,4,{kind:'fixed',trim:'#4b3b31'})
    }
  }
  waters(rear,h,1)
}
