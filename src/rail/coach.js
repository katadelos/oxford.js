import {bogieOffset} from './dimensions.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'
import {atLookout,brakeRoom,brakeSide} from './coachBrake.js'
import {coachGlass,mahogany,figuredOak,sycamore,burrWalnut,cushion,morocco,woven,lower,inset,roofSkin,
  antimacassar,curtain} from './coachFinish.js'
import {metalwork} from './metalwork.js'
import {lavatory} from './coachWashroom.js'
import {footboards,doorGear,leafPull,cornice,lightAndPanel,movingJoinery} from './coachJoinery.js'

// Oxford, 1912. Dean diagram C8 as built with offset gangways.
// gwrcoaches.org.uk/Clerestories2.shtml, C8 (1893), gives 52 ft × 8 ft 6,
// 44 ft wheelbase, five compartments, two lavatories and a three-bay saloon.
// The window groups, end connection and clerestory follow No. 2836 at
// Tyseley, July 1947 (HMRS AEL418, warwickshirerailways.com/gwr/gwrt2971.htm).
// Corridor-side openings, bay widths, fittings and this formation are inferred.
export const coachFloor=1.18, aisle=-.81
export const axleOffset=1.295
const half=7.925, pitch=1.75, lav=.925, first=-half+lav+pitch/2
export const bays=Array.from({length:8},(_,i)=>first+i*pitch+(i>=5?lav:0))
export const lavatoryZ=[-half+lav/2,bays[4]+(pitch+lav)/2]

const both=[-1,1],pi=Math.PI
const chocolate='#563229',black='#211c1c',ivory='#f6e6bc',gold='#e8b85c',
  red='#8c402d',oak='#a66237',teak='#763f24',walnut='#442618',iron='#2c2d30',steel='#626367'
export const glass=coachGlass

// R. Spratt, gwrcoaches.org.uk/Clerestories2.shtml, C8, E47 and D28.
// Model a mixed Dean set, with a composite and a guard at the van end.
// These are interpretations: E47's two compartments between saloons but
// only two lavatories, D28's five thirds and lookouts on the 52 ft
// underframe here, rather than its 56 ft, ten-foot-bogie original.
// Retain the offset corridor to the van end, clear of guard and luggage.
export function coachLayout(index,count,local){
  const brake=index===count-1,composite=index===count-2
  const firstClass=composite?bays.slice(2,4):[]
  const seats=brake?bays.slice(0,5):bays
  const doorZ=[bays[0],bays[brake?4:6]]
  const lake=local&&composite,body=lake?'#742734':chocolate
  function free(x,z,open=false,lavOpen=[],side=-1){
    if(brake&&atLookout(x,z))return true
    if(Math.abs(x)>1.045)return open&&x*side>0&&x*side<=1.7&&doorZ.some(door=>Math.abs(z-door)<.22)
    if(x<=-.565)return true
    if(x<=.47&&lavatoryZ.some((door,i)=>lavOpen[i]>.95&&Math.abs(z-door)<.18))return true
    if(brake&&x<=.82&&z>3.48&&z<3.78)return true
    return seats.some(bay=>Math.abs(z-bay)<(firstClass.includes(bay)?.17:.23))
  }
  return {brake,composite,firstClass,doorZ,bays:seats,free,body,
    upper:local?body:ivory,roof:lake?'#dedacf':local?'#a29a8f':'#bbb9b2'}
}
const thirdLayout=coachLayout(0,3,false)
export const coachFree=thirdLayout.free,doorZ=thirdLayout.doorZ

// Keep the fittings in one spatial cell of the scenery workshop. A whole
// coach moves as a unit, so street-scale culling within it isn't necessary.
export function parts(parent,draw,dusk){
  const batch=new T.Group()
  batch.position.set(-2,0,-9)
  parent.add(batch)
  const builder=workshop(batch,true,{compact:false})
  draw(placed(builder,2,9,0,0))
  builder.finish()
  for(const mesh of batch.children){
    if(mesh.material?.coachProfile)mesh.geometry=mesh.material.coachProfile
    // The sunlight depth map is cached in world space between camera moves.
    mesh.castShadow=false
    if(mesh.userData.source==='gas'){
      mesh.material=new T.MeshBasicMaterial({color:'#ffdaa2'})
    }
  }
}

// Didcot Railway Centre, No 1941, Dean third (1901): underfloor gas
// reservoirs, raised lamp housings and early brown and white star moquette.
// Repeating the small pattern on a continuous bench avoids individual tufts.
function textile(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='#4a2723';g.fillRect(0,0,1024,512)
  for(let i=0;i<32;i++)for(let j=0;j<16;j++){
    g.save()
    g.translate(16+32*i,16+32*j)
    for(let k=0;k<8;k++){
      g.fillStyle=(i+j)%2?'#aa7759':'#efd8ad'
      g.fillRect(-1.5,2,3,9)
      g.fillRect(-3.5,6,7,2)
      g.fillStyle='#8d593f'
      g.fillRect(-1,13,2,2)
      g.rotate(pi/4)
    }
    g.restore()
  }
  return woven(canvas)
}
function cloth(canvas){
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {fabric:new T.MeshLambertMaterial({map}),tint:'#ffffff'}
}
export const moquette=textile()

// Hand-tinted views were used in Dean saloon 2511 (Didcot). The motifs
// and captions here are illustrative, not reproductions of particular prints.
function landscape(coast){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=256
  const g=canvas.getContext('2d')
  g.fillStyle='#f2e4c3';g.fillRect(0,0,768,256)
  g.fillStyle='#b0bec2';g.fillRect(17,14,734,183)
  g.fillStyle='#efe2be';g.beginPath();g.arc(543,65,33,0,2*pi);g.fill()
  function bank(offset,colour){
    g.fillStyle=colour
    for(let x=17;x<=750;x++){
      const h=offset+16*Math.sin(.012*x+offset)+4*Math.cos(.056*x)+2*Math.cos(.411*x)
      g.fillRect(x,h,1.1,140-h)
    }
  }
  bank(88,'#758389');bank(111,'#475850')
  g.fillStyle='#92a9ab';g.fillRect(17,136,734,61)
  for(let i=0;i<100;i++){
    g.fillStyle=i%3?'#cfccab':'#677d79'
    g.fillRect(21+i*113%699,140+i*67%54,3+i%22,1.5)
  }
  g.fillStyle='#4a443b'
  if(coast){
    g.fillRect(17,116,233,31)
    g.fillStyle='#f2e6be';g.fillRect(196,48,25,68)
    g.fillStyle='#4a443b';g.fillRect(191,38,35,12)
    for(const x of [367,584]){
      g.fillStyle='#473e36';g.fillRect(x,157,54,6)
      g.fillStyle='#f4e6c6';g.beginPath();g.moveTo(x+3,152);g.lineTo(x+25,91)
      g.lineTo(x+25,152);g.fill()
    }
  }else{
    for(let x=17;x<751;x+=11){
      const h=85+15*Math.sin(x*1.6)
      g.fillRect(x,h,10,137-h)
    }
    g.fillRect(219,39,33,86);g.fillRect(435,56,23,69)
    g.beginPath();g.moveTo(435,56);g.lineTo(446,17);g.lineTo(458,56);g.fill()
    g.beginPath();g.arc(350,76,29,pi,2*pi);g.fill();g.fillRect(321,75,58,42)
    g.fillRect(348,37,4,13)
  }
  g.fillStyle='#4a3629';g.textAlign='center';g.font='bold 24px Georgia'
  g.fillText(coast?'C O R N W A L L':'O X F O R D',384,226)
  g.font='14px Georgia';g.fillText('GREAT WESTERN RAILWAY',384,245)
  return cloth(canvas)
}

function carpet(){
  const canvas=document.createElement('canvas')
  canvas.width=768;canvas.height=384
  const g=canvas.getContext('2d')
  g.scale(3,3)
  g.fillStyle='#32483c';g.fillRect(0,0,256,128)
  for(const x of [17,239]){
    g.fillStyle='#772f28';g.fillRect(x-12,0,24,128)
    g.fillStyle='#dbb16e'
    for(const edge of [-12,10])g.fillRect(x+edge,0,2,128)
  }
  function diamond(x,y,r,tint){
    g.fillStyle=tint;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y)
    g.lineTo(x,y+r);g.lineTo(x-r,y);g.fill()
  }
  for(let i=0;i<4;i++){
    const y=i*32+16
    for(const x of [17,239])diamond(x,y,6,'#e2c27d')
    for(let j=0;j<6;j++){
      const x=48+32*j
      diamond(x,y,14,'#657455')
      diamond(x,y,11,(i+j)%2?'#844435':'#274237')
      diamond(x,y,4,'#d6ae6e')
      diamond(x,y,2,'#6e412b')
      for(const k of both){
        diamond(x+k*7,y,1.4,'#ca935b')
        diamond(x,y+k*7,1.4,'#ca935b')
      }
      for(const a of both)for(const b of both)diamond(x+9*a,y+9*b,2,'#859668')
    }
  }
  const rug=woven(canvas)
  rug.fabric.map.wrapT=T.RepeatWrapping
  rug.fabric.map.repeat.y=44
  return rug
}
export const prints=[landscape(false),landscape(true)]
const runner=carpet()

// Compare the Mansell wheels on Didcot's four-wheel composite 290.
// Infer wood centres, retaining rings and bolt pattern on these bogies.
const wheelRadius=.49
function wheelset(group,z){
  const axle=new T.Group()
  axle.position.set(0,wheelRadius,z)
  group.add(axle)
  parts(axle,f=>{
    f.cyl(0,0,0,.095,.095,1.99,iron,24,pi/2)
    for(const k of both){
      f.cyl(.751*k,0,0,wheelRadius,wheelRadius,.127,steel,24,pi/2)
      f.cyl(.691*k,0,0,.516,.516,.023,iron,24,pi/2)
      f.cyl(.818*k,0,0,.438,.438,.014,black,24,pi/2)
      f.cyl(.827*k,0,0,.389,.389,.013,'#534236',24,pi/2)
      f.cyl(.834*k,0,0,.163,.163,.017,iron,24,pi/2)
      for(let i=0;i<16;i++){
        const a=i*pi/8,y=Math.cos(a),v=Math.sin(a)
        f.box(k*.834,y*.273,v*.273,.004,.218,.008,black,0,0,a)
        f.box(k*.834,y*.407,v*.407,.022,.024,.024,steel,0,0,a)
        if(i%2===0)f.box(k*.849,y*.137,v*.137,.019,.027,.027,steel,0,0,a)
      }
    }
  })
  return axle
}

export function bogie(){
  const group=new T.Group()
  const axles=both.map(j=>wheelset(group,axleOffset*j))
  group.roll=distance=>{
    for(const axle of axles)axle.rotation.x=(distance+axle.position.z)/wheelRadius
  }
  parts(group,f=>{
    for(const j of both){
      const z=axleOffset*j
      for(const k of both){
        f.box(.984*k,.503,z,.223,.31,.286,iron)
        f.box(1.104*k,.525,z,.041,.18,.21,steel)
        f.box(1.129*k,.525,z,.012,.143,.173,iron)
        for(const s of both){
          f.cyl(1.144*k,.521,z+.059*s,.019,.019,.023,steel,8,pi/2)
          f.box(1.074*k,.552,z+s*.17,.072,.417,.05,black)
          // Clasp shoes clear of the tyre with a hanger either side.
          const shoe=z+s*.523
          f.box(k*.752,.475,shoe,.119,.224,.046,iron)
          f.beam(k*.838,.419,shoe,k*.838,.79,shoe-s*.093,.055,black)
          f.cyl(.871*k,.467,shoe,.039,.039,.079,steel,8,pi/2)
          for(let i=0;i<4;i++){
            const d=.168+.04*i
            f.box(.99*k,.718+i*.04,z+s*d,.119,.029,d*2,black,0,0,-s*.134)
          }
          f.box(1.016*k,.861,z+s*.521,.109,.157,.079,iron)
        }
        f.box(1.021*k,.784,z,.119,.205,.095,steel)
      }
      f.box(j*.951,.674,0,.142,.197,3.4,iron)
      for(const z of [-.89,0,.89])f.box(j*.963,.772,z,.19,.357,.081,black)
      f.beam(j*.972,.66,-1.2,j*.972,.44,0,.077,iron)
      f.beam(j*.972,.66,1.2,j*.972,.44,0,.077,iron)
      f.box(j*.828,.416,0,.049,.048,3.648,black)
      for(const z of [-.471,.471]){
        f.cyl(j*.985,.632,z,.104,.104,.312,black,12)
        for(let i=0;i<6;i++)f.cyl(j*.985,.509+i*.047,z,.116,.116,.028,steel,12)
      }
    }
  })
  return group
}
function underframe(f,m,layout){
  f.box(0,1.04,0,2.47,.202,2*half,black)
  footboards(f,m,layout)
  for(const k of both){
    f.box(1.18*k,.993,0,.124,.23,2*half,iron)
    for(const y of [.894,1.086])f.box(1.241*k,y,0,.048,.032,2*half,black)
    for(let i=-7;i<=7;i++){
      const z=i*1.04
      f.box(1.252*k,.991,z,.019,.179,.121,black)
      for(const y of [.95,1.032])f.cyl(1.267*k,y,z,.018,.018,.015,steel,6,pi/2)
    }
    f.cyl(.61*k,.612,0,.233,.233,5.47,iron,12,0,pi/2)
    for(const j of both){
      f.cyl(.61*k,.612,2.19*j,.245,.245,.079,steel,12,0,pi/2)
      f.ball(.61*k,.612,2.729*j,.232,.232,.086,iron)
      f.box(.61*k,.874,2.19*j,.093,.177,.077,steel)
      f.box(.61*k,.378,2.19*j,.097,.042,.097,black)
      f.cyl(.862*k,1.002,8.14*j,.115,.115,.461,iron,12,0,pi/2)
      f.cyl(.862*k,1.002,8.014*j,.146,.146,.127,black,12,0,pi/2)
      f.cyl(.862*k,1.002,8.102*j,.125,.125,.032,steel,12,0,pi/2)
      f.cyl(.862*k,1.002,8.37*j,.162,.162,.063,black,12,0,pi/2)
      f.beam(1.16*k,.935,4.26*j,1.16*k,.445,1.71*j,.048,black)
      f.box(1.16*k,.69,1.71*j,.053,.52,.053,iron)
    }
    f.box(1.16*k,.445,0,.057,.055,3.46,iron)
    f.cyl(1.108*k,.631,0,.023,.023,6.32,black,8,0,pi/2)
    for(let i=-4;i<=4;i++)f.box(1.097*k,.752,i*.695,.044,.278,.039,steel)
    f.box(0,.961,k*7.902,2.505,.232,.092,iron)
    f.box(0,.953,k*8.13,.146,.123,.563,black)
    // Vacuum pipe and steam heat connections loop below the headstock.
    for(const j of both){
      const x=j*.369
      f.cyl(x,.951,k*7.997,.074,.074,.142,iron,12,0,pi/2)
      f.beam(x,.952,k*8.046,x,.581,k*8.191,.075,black)
      f.beam(x,.581,k*8.191,j*.288,.537,k*8.311,.075,black)
      f.cyl(j*.288,.537,k*8.346,.061,.061,.081,steel,12,0,pi/2)
    }
  }
  f.cyl(0,.664,.827,.279,.279,.459,iron,16)
  f.cyl(0,.523,.827,.295,.295,.038,steel,16)
  f.beam(0,.459,.827,0,.311,1.042,.074,black)
  f.cyl(0,.331,0,.03,.03,7.48,iron,8,0,pi/2)
  f.box(0,1.155,0,2.54,.05,2*half,teak)
  f.box(aisle,1.184,0,.704,.01,15.67,runner)
}

// Dean third 1941, Wye Valley Greenway (2021) pp. 2–3. Glazed
// clerestory and timber ventilators under the raised lamp housings.
function clerestory(f,{body,roof}){
  for(const k of both){
    f.box(k*.89,3.443,0,.99,.077,15.99,roofSkin(k,roof))
    f.box(k*.874,3.38,0,.918,.051,15.82,roofSkin(k,ivory,true))
    f.box(k*1.343,3.318,0,.057,.064,15.99,walnut)
    f.cyl(k*1.365,3.309,0,.016,.016,15.988,body,12,0,pi/2)
    for(let i=0;i<8;i++){
      const u=(i-3.5)/8
      const y=3.349-.157*u-.088*u*u
      f.box(k*(.874+u*.918),y,0,.007,.013,15.75,'#b9a284')
      f.box(k*(.879+u*.918),y,0,.005,.015,15.75,'#ffefce')
    }
    for(const y of [3.503,3.713])f.box(k*.477,y,0,.061,.076,15.79,body)
    for(let i=-8;i<=8;i++){
      const z=i*.927
      f.box(k*.477,3.606,z,.019,.145,.733,glass)
      for(const j of both){
        f.box(k*.477,3.606,z+j*.417,.063,.193,.095,body)
        f.box(k*.508,3.606,z+j*.376,.023,.158,.016,gold)
        f.box(k*.508,3.606+j*.072,z,.023,.015,.766,oak)
      }
      if(i%3===0){
        for(let j=-2;j<=2;j++)f.box(k*.438,3.606+j*.03,z,.061,.016,.743,oak,0,k*.43)
      }
    }
    f.box(k*.532,3.72,0,.077,.031,15.93,body)
    f.cyl(k*.55,3.709,0,.013,.013,15.925,black,12,0,pi/2)
    f.box(0,3.601,k*7.881,.927,.293,.083,body)
    f.box(.949*k,3.477,0,.031,.039,15.954,roof)
    f.cyl(1.371*k,3.354,0,.027,.027,15.961,iron,12,0,pi/2)
    for(let i=-7;i<=7;i++)f.cyl(1.371*k,3.354,i,.032,.032,.037,steel,12,0,pi/2)
    for(const j of both){
      f.cyl(1.268*k,2.337,7.965*j,.023,.023,2.021,iron,8)
      f.beam(1.268*k,3.345,7.965*j,1.375*k,3.365,7.965*j,.044,iron)
      for(const y of [1.453,2.172,2.984])f.box(1.25*k,y,7.965*j,.103,.029,.073,steel)
    }
  }
  f.box(0,3.813,0,1.148,.077,15.94,roofSkin(0,roof))
  f.box(0,3.751,0,.984,.051,15.778,roofSkin(0,ivory,true))
  for(let i=-3;i<=3;i++)f.box(i*.117,3.721-.083*(i*.117/.492)**2,0,.009,.011,15.75,oak)
  f.cyl(-.118,3.87,0,.014,.014,15.82,iron,8,0,pi/2)
  for(const z of bays){
    f.cyl(.033,3.871,z,.014,.014,.317,iron,8,pi/2)
    f.cyl(.11,3.85,z,.165,.165,.039,steel,24)
    f.cyl(.11,3.893,z,.099,.099,.113,iron,24)
    for(const y of [3.88,3.905,3.93])f.cyl(.11,y,z,.114,.114,.011,steel,24)
    f.cyl(.11,3.953,z,.152,.152,.027,black,24)
    f.ball(.11,3.964,z,.147,.019,.147,steel)
    f.cyl(.11,3.717,z,.201,.201,.027,walnut,24)
    f.cyl(.11,3.681,z,.178,.178,.045,oak,12)
    for(let j=0;j<12;j++){
      const a=j*pi/6
      f.cyl(.11+Math.cos(a)*.127,3.655,z+Math.sin(a)*.127,.014,.014,.012,walnut,8)
    }
    f.cyl(.11,3.627,z,.069,.069,.265,walnut,12)
    f.cyl(.11,3.478,z,.137,.178,.066,gold,12)
    f.ball(.11,3.397,z,.149,.117,.149,{gas:'#ffe6ae'})
  }
}

// The Locomotive vol. 1 no. 3 (March 1896), cited in
// gwr.org.uk/liveriescoach1880.html. Assume a pre-1906 repaint retaining
// the entwined initials on the three-coach set. On the local mix the
// 1908 brown repaint (R. Spratt, gwrcoaches.org.uk/Liveries.shtml,
// S3 at Swindon) with a composite freshly out in 1912 crimson lake
// (gwr.org.uk/liveriescoach1912.html). Garter and shields abbreviated.
function lettering(label,colour){
  const canvas=document.createElement('canvas')
  const monogram=!label
  canvas.width=256;canvas.height=monogram?208:64
  const g=canvas.getContext('2d')
  g.fillStyle=colour;g.fillRect(0,0,256,canvas.height)
  g.fillStyle=gold;g.textAlign='center'
  if(monogram){
    g.font='bold 116px Georgia'
    g.fillText('G',93,105);g.fillText('W',128,146);g.fillText('R',167,184)
  }else{
    g.font='bold 40px Georgia'
    g.fillText(label,128,47)
  }
  return cloth(canvas)
}
const crest=lettering('',chocolate),titles=new Map()
function panel(f,k,z,w,{body,upper},title='',opaque=false,m){
  const x=k*1.245,light=upper===body?body:red
  if(m)lightAndPanel(m,k,z,w,!!title)
  lower(f,k,1.245,1.58,z,.095,.84,w,body)
  f.box(x,3.139,z,.095,.342,w,upper)
  for(const y of [1.225,1.779,1.963,3.023,3.265]){
    f.box(k*(1.298-inset(y)),y,z,.024,.037,w,black)
    if(y<2||upper===body)f.box(k*(1.313-inset(y)),y,z,.009,.012,w,gold)
  }
  f.box(k*1.189,1.602,z,.042,.842,w,mahogany)
  f.box(k*1.189,3.13,z,.042,.339,w,figuredOak)
  // The bolection rounds back onto the panel. Carry the waist moulding
  // over the long blank of the saloon and up the door stiles.
  for(const y of [1.256,1.749]){
    f.box(k*(1.298-inset(y)),y,z,.028,.027,w-.061,body,0,(y<1.5?1:-1)*k*.55)
    f.box(k*1.156,y,z,.045,.047,w,teak)
  }
  for(const j of both){
    const post=z+j*(w/2-.045)
    f.box(x,2.48,post,.098,.991,.09,upper)
    f.box(k*1.246,2.48,post-j*.046,.112,.984,.037,light)
    f.box(k*1.185,2.48,post,.038,.985,.093,mahogany)
    f.box(k*1.183,2.479,post-j*.061,.054,.898,.022,oak,j*k*.38)
    f.box(k*1.221,2.479,post-j*.073,.019,.898,.011,walnut)
    f.box(k*1.299,2.534,z+j*(w/2-.011),.022,1.512,.022,black)
    f.box(k*1.313,1.87,z+j*(w/2-.024),.009,.183,.011,gold)
    if(title||w>1){
      lower(f,k,1.301,1.501,z+j*(w/2-.017),.021,.555,.034,black)
      lower(f,k,1.313,1.501,z+j*(w/2-.024),.009,.555,.011,gold)
    }
    if(upper===body)f.box(k*1.313,2.532,z+j*(w/2-.024),.009,1.493,.011,gold)
    f.box(k*1.15,1.572,z+j*(w/2-.037),.042,.759,.047,oak)
  }
  for(const y of [2.01,2.948])f.box(x,y,z,.113,.05,w-.157,light)
  f.box(k*1.174,1.998,z,.087,.057,w,oak)
  f.box(x,2.473,z,.008,.91,w-.176,opaque?'#e3decd':glass)
  if(!title){
    if(w>1){
      f.box(x,2.791,z,.122,.037,w-.155,light)
      for(const j of both)f.box(x,2.853,z+j*.266,.122,.148,.036,light)
    }
    return
  }
  const key=body+title
  if(!titles.has(key))titles.set(key,lettering(title,body))
  f.box(k*1.301,1.87,z,.013,.112,.367,titles.get(key))
  // Shallow louvred bonnet, cast hinges, punched leather window lift.
  f.box(k*1.303,3.141,z,.041,.159,w-.133,walnut)
  f.box(k*1.333,3.223,z,.097,.024,w-.103,body,0,-.19*k)
  for(let j=-2;j<=2;j++)f.box(k*1.333,3.141+j*.029,z,.057,.012,w-.176,upper,0,-.44*k)
  for(const y of [1.39,1.951,2.953]){
    f.box(k*(1.32-inset(y)/2),y,z-w/2+.02,.044+inset(y),.067,.109,iron)
    f.cyl(k*1.35,y,z-w/2,.019,.019,.081,steel,8)
  }
  f.box(k*1.252,2.86,z,.12,.036,w-.13,light)
  if(m)doorGear(m,k,z)
  else movingJoinery(f,k,z,w)
  f.box(k*1.143,1.636,z,.039,.627,.042,walnut)
  for(let j=0;j<6;j++)f.cyl(k*1.121,1.428+j*.079,z,.009,.009,.01,black,8,pi/2)
  f.cyl(k*1.107,1.349,z,.016,.016,.044,gold,8,pi/2)
}
const third='T H I R D'
function sides(f,layout,m){
  const {body,upper,brake,composite,firstClass,doorZ}=layout
  for(const k of both){
    for(const z of lavatoryZ)panel(f,k,z,lav,layout,'',true,m)
    for(const z of layout.bays){
      const hinged=doorZ.includes(z)
      const luxury=firstClass.includes(z)
      if(hinged||k>0&&(!composite||luxury)){
        for(const j of both)panel(f,k,z+j*.6375,.475,layout,'',false,m)
        if(!hinged)panel(f,k,z,.8,layout,luxury?'F I R S T':third,false,m)
      }else if(composite){
        panel(f,k,z,pitch,layout,'',false,m)
      }else{
        for(const j of both)panel(f,k,z+j*.4375,.875,layout,'',false,m)
      }
    }
    if(brake){
      panel(f,k,3.96875,.9125,layout,'G U A R D',false,m)
      brakeSide(f,k,layout,glass)
    }
    const yaw=k*pi/2
    if(upper===body){
      const z=bays[1]+(k<0&&!composite?.438:0)
      // Keep the company initials clear of the door class lettering.
      if(composite)f.sign('G W R',k*1.324,1.875,z,.659,.146,body,gold,yaw)
      else for(const v of [lavatoryZ[0],lavatoryZ[1]])
        f.sign('G W R',k*1.324,1.875,v,.603,.141,body,gold,yaw)
      f.cyl(k*1.283,1.512,z,.171,.171,.025,gold,24,pi/2-k*.085)
      f.cyl(k*1.302,1.512,z,.146,.146,.018,body,24,pi/2-k*.085)
      f.cyl(k*1.321,1.512,z,.108,.108,.021,'#a07e48',24,pi/2-k*.085)
      for(const j of both)f.ball(k*1.284,1.516,z+j*.207,.031,.118,.051,gold)
      continue
    }
    for(const i of brake?[1,3]:[1,5]){
      const z=bays[i]+(k<0&&!composite?.438:0)
      // Only assign the example number to the actual C8.
      if(!brake&&!composite)f.sign('2836',k*1.313,3.146,bays[i]+(k<0?.438:.638),.324,.115,ivory,walnut,yaw)
      lower(f,k,1.297,1.514,z,.013,.21,.26,crest)
    }
  }
}

function end(f,k,through,{body,brake}){
  f.box(.443,2.247,k*7.878,1.693,2.21,.092,body)
  f.box(-1.253,2.247,k*7.878,.08,2.21,.092,body)
  f.box(0,3.247,k*7.881,2.568,.181,.086,body)
  for(const j of both)f.box(j*.64,3.364,k*7.881,1.31,.152,.086,body,0,-j*.157)
  f.box(0,3.407,k*7.881,.968,.171,.086,body)
  for(const x of [-1.208,-.41,.025,.615,1.233])f.box(x,2.213,k*7.938,.049,2.14,.039,black)
  f.cyl(.414,3.218,k*7.998,.024,.024,1.587,iron,8,pi/2)
  for(const x of [-.299,.654,1.161])f.box(x,3.222,k*7.974,.049,.119,.123,black)
  f.beam(.655,3.218,k*7.999,.825,3.07,k*7.999,.032,red)
  f.box(.825,3.07,k*7.999,.093,.061,.034,red)
  f.beam(1.024,3.219,k*7.995,1.024,3.046,k*8.015,.03,gold)
  f.cyl(1.024,2.029,k*7.998,.023,.023,2.061,iron,8)
  for(const y of [1.492,2.619,3.014])f.box(1.024,y,k*7.968,.086,.039,.127,black)
  for(const x of [.31,.692]){
    f.box(x,3.043,k*7.983,.052,.203,.121,black)
    for(let i=0;i<4;i++)f.box(x,2.812-i*.341,k*8.007,.032,.077,.147,black)
  }
  for(let i=0;i<4;i++)f.box(.501,2.812-i*.341,k*8.073,.414,.041,.043,steel)
  if(k>0&&!brake){
    f.box(.419,2.72,7.811,1.173,.493,.056,walnut)
    f.box(.419,2.72,7.777,1.094,.437,.024,gold)
    f.box(.419,2.72,7.758,1.05,.398,.021,prints[1])
  }
  if(!through)return
  // Two overlapping bellows and bridge plates allow for buffer travel
  // on the curves. No end wall across the side corridor.
  f.box(aisle,1.14,k*8.245,.912,.085,.72,iron)
  f.box(aisle,3.244,k*8.245,.971,.104,.72,black)
  for(const j of both){
    f.box(aisle+j*.431,2.211,k*8.245,.07,2.12,.723,black)
    for(let i=0;i<6;i++)f.box(aisle+j*.447,2.208,k*(7.998+i*.094),.142,2.139,.039,'#47423f')
  }
}

// Mike Peart, Friends of the National Railway Museum, 'Are You Sitting
// Comfortably?': blue morocco, sycamore and walnut on the 1900 GWR
// boat train. Adapt that finish here. The two-place seat, loose linen
// covers, curtain falls and marquetry are conjectural.
const leather='#29475b',piping='#627784'
function firstSeats(f,z,k){
  for(const j of both){
    const x=.386+j*.368
    f.box(x,1.567,z+k*.569,.683,.157,.516,cushion(.683,.157,.516,morocco))
    f.cyl(x,1.567,z+k*.31,.006,.006,.559,piping,8,pi/2)
    f.box(x,1.979,z+k*.714,.683,.753,.164,cushion(.683,.753,.164,morocco,true),0,0,k*.087)
    for(let n=-2;n<=2;n++)for(let m=-2;m<=2;m++)if((m+n)%2===0)
      f.ball(x+n*.122,1.979+m*.116,z+k*(.65+.01*m),.012,.012,.012,'#172732')
    f.cyl(x,2.271,z+k*.649,.098,.098,.633,morocco,20,pi/2)
    for(const s of both)f.ball(x+s*.313,2.271,z+k*.649,.031,.096,.096,leather)
    f.box(x,2.251,z+k*.602,.373,.246,.195,antimacassar(),k<0?0:pi)
    f.box(x,1.347,z+k*.392,.665,.192,.022,teak)
    f.box(x,1.347,z+k*.372,.571,.134,.021,sycamore)
    f.box(x,1.347,z+k*.358,.545,.111,.016,walnut)
    f.box(x,1.279,z+k*.314,.484,.039,.116,oak,0,0,k*.23)
  }
  for(const x of [-.329,.386,1.101]){
    f.box(x,1.801,z+k*.561,.081,.078,.459,walnut)
    f.box(x,1.859,z+k*.563,.087,.064,.442,cushion(.087,.064,.442,morocco))
    f.cyl(x,1.669,z+k*.373,.026,.026,.212,walnut,12)
    f.cyl(x,1.746,z+k*.373,.037,.037,.023,gold,12)
    f.ball(x,1.825,z+k*.333,.048,.064,.054,leather)
  }
  // A gathered curtain hangs over each quarter-light.
  const top=z+k*.617
  f.box(1.095,2.519,top,.091,.982,.371,curtain(k))
  for(let i=-3;i<=3;i++){
    const a=top+i*.051
    f.box(1.098,3.031,a,.016,.081,.012,gold)
    f.ball(1.099,2.999,a,.016,.013,.017,'#54727d')
  }
  f.cyl(1.064,2.466,top+k*.067,.014,.014,.217,gold,8,0,pi/2)
  f.beam(1.063,2.466,top+k*.067,1.056,2.362,top+k*.021,.012,gold)
  f.cyl(1.056,2.32,top+k*.021,.008,.025,.086,'#c69345',12)
  f.ball(1.056,2.364,top+k*.021,.018,.017,.018,gold)
  f.box(1.11,3.103,top,.079,.057,.456,walnut)
  f.box(1.061,3.107,top,.014,.012,.446,sycamore)
  f.box(-.449,1.621,z+k*.611,.021,.599,.338,sycamore)
  f.box(-.463,1.621,z+k*.611,.016,.568,.307,burrWalnut)
  f.box(-.475,1.621,z+k*.611,.012,.13,.13,sycamore,0,0,pi/4)
  f.box(-.482,1.621,z+k*.611,.009,.099,.099,teak,0,0,pi/4)
}

function compartment(f,z,saloon,luggage,{firstClass,doorZ}){
  const luxury=firstClass.includes(z)
  if(luxury){
    f.sign('FIRST',-.485,3.228,z,.519,.128,walnut,gold,-pi/2)
    f.box(.39,1.192,z,1.495,.019,.608,'#8b4636')
    for(const k of both){
      f.box(.39,1.203,z+k*.21,1.494,.006,.049,sycamore)
      f.box(.39,1.208,z+k*.21,1.491,.006,.022,'#562321')
    }
  }
  for(const k of both){
    // Glazed partitions, with the sliding doors drawn back.
    if(!saloon){
      const jamb=z+k*.357,panel=z+k*.61
      f.box(-.39,1.628,panel,.063,.897,.53,mahogany)
      f.box(-.43,1.611,panel,.026,.653,.389,figuredOak)
      f.box(-.39,2.535,panel,.02,.92,.5,glass)
      for(const j of both){
        f.box(-.411,2.543,panel+j*.2,.036,.908,.023,oak,j*.44)
        f.box(-.414,2.552+j*.447,panel,.046,.032,.414,teak,0,j*.43)
      }
      f.box(-.393,2.24,jamb,.083,2.12,.051,burrWalnut)
      f.box(-.435,2.24,jamb,.018,2.12,.015,oak)
      f.box(-.393,2.071,panel,.095,.05,.53,oak)
      f.box(-.393,2.24,z+k*.844,.093,2.12,.068,teak)
      leafPull(f,k,jamb)
    }
    const back=z+k*.838
    f.box(.391,saloon?1.82:2.267,back,1.54,saloon?1.28:2.18,.073,luxury?sycamore:figuredOak)
    f.box(.386,1.351,z+k*.617,1.492,.329,.414,walnut)
    if(luxury)firstSeats(f,z,k)
    else{
      f.box(.386,1.578,z+k*.598,1.49,.153,.467,cushion(1.49,.153,.467,moquette))
      f.box(.386,1.99,z+k*.7,1.49,.734,.115,cushion(1.49,.734,.115,moquette,true),0,0,k*.115)
      f.cyl(.386,1.603,z+k*.365,.007,.007,1.39,'#b09169',8,pi/2)
      f.box(.386,1.347,z+k*.396,1.399,.176,.032,teak)
      for(const j of both){
        f.box(.386+j*.458,1.331,z+k*.367,.053,.303,.081,oak)
        f.box(.386+j*.458,1.219,z+k*.367,.071,.071,.095,gold)
      }
    }
    f.box(.386,2.38,z+k*.727,1.516,.062,.165,walnut)
    f.box(.386,2.387,z+k*.638,1.507,.013,.016,gold)
    for(const dx of [-.368,1.14]){
      f.box(dx,1.835,z+k*.692,.042,1.023,.167,teak)
      if(!luxury)f.box(dx,1.731,z+k*.582,.053,.071,.409,oak)
    }
    if(saloon)continue
    // Brass-edged racks and leather cases above the benches.
    const lip=z+k*.485
    for(const h of [2.952,3.04])f.cyl(.398,h,lip,.011,.011,1.445,gold,10,pi/2)
    for(let i=0;i<13;i++)f.box(-.31+i*.116,2.95,z+k*.649,.013,.014,.323,walnut)
    for(const x of [-.293,.388,1.07]){
      f.cyl(x,2.996,lip,.008,.008,.088,gold,8)
      for(const y of [2.952,3.04])f.cyl(x,y,lip,.014,.014,.024,'#bc8944',10,pi/2)
    }
    for(const x of [-.293,1.07]){
      f.beam(x,2.953,lip,x,3.196,z+k*.799,.016,gold)
      f.cyl(x,3.196,z+k*.795,.033,.033,.013,'#bc8944',12,0,pi/2)
    }
    if(luggage===k){
      const face=z+k*.499
      f.box(.351,3.05,z+k*.649,.592,.18,.28,k>0?'#72482d':'#925035')
      f.box(.351,3.083,z+k*.649,.598,.012,.286,walnut)
      for(const j of both){
        const x=.351+j*.192
        f.box(x,3.05,z+k*.649,.031,.189,.291,walnut)
        f.box(x,3.064,face,.044,.035,.007,gold)
        f.box(x,3.064,face-k*.005,.03,.023,.006,teak)
        f.cyl(.351+j*.066,3.068,face,.017,.017,.026,gold,10,0,pi/2)
      }
      f.cyl(.351,3.068,face-k*.014,.011,.011,.135,walnut,10,pi/2)
    }
    f.box(.389,2.66,z+k*.784,.977,.384,.039,walnut)
    f.box(.389,2.66,z+k*.759,.91,.333,.018,gold)
    f.box(.389,2.66,z+k*.745,.874,.296,.021,prints[+(k>0)])
  }
  if(!saloon){
    f.box(-.39,3.205,z,.08,.401,pitch,teak)
    for(const k of both){
      f.box(.389,3.239,z+k*.766,1.507,.092,.067,walnut)
      f.box(.389,3.211,z+k*.728,1.504,.016,.017,gold)
    }
  }
  // Leave the working platform doors unencumbered.
  if(doorZ.includes(z))return
  // Roller blind, cord and coat hooks over each compartment droplight.
  f.cyl(1.111,3.004,z,.048,.048,.73,'#c4965c',12,0,pi/2)
  f.box(1.102,2.947,z,.015,.118,.691,'#b3824d')
  f.box(1.092,2.893,z,.026,.022,.704,walnut)
  f.box(1.082,2.84,z,.016,.103,.009,ivory)
  f.ball(1.082,2.784,z,.019,.023,.017,gold)
  for(const k of both){
    f.box(1.109,2.984,z+k*.42,.094,.102,.041,gold)
    f.box(1.112,2.975,z+k*.42,.037,.176,.034,gold,0,.72)
  }
}

// All hinges are vertical. Lavatory leaves open into the cubicle, leaving
// the narrow corridor clear. End leaves swing out towards the bunker.
export function passageDoor(group,z,end,dusk){
  const hinge=new T.Group(),width=end?.76:.632
  group.add(hinge)
  if(end)hinge.position.set(aisle-width/2,0,z)
  else hinge.position.set(-.394,0,z-width/2)
  parts(hinge,b=>{
    const leaf=placed(b,end?width/2:0,end?0:width/2,end?0:-pi/2,0)
    const w=width-.121
    leaf.box(0,1.681,0,width,.985,.067,mahogany)
    leaf.box(0,3.103,0,width,.13,.067,teak)
    leaf.box(0,2.604,0,w,.889,.016,end?glass:'#d2c894')
    for(const k of both){
      leaf.box(k*(width-.061)/2,2.594,0,.066,.90,.071,teak)
      leaf.box(0,1.647,k*.039,w-.041,.738,.021,figuredOak)
      for(const y of [1.257,2.039,2.185,3.024])leaf.box(0,y,.036*k,w,.028,.022,walnut)
      const spindle=width/2-.094
      leaf.cyl(spindle,2.11,k*.041,.038,.038,.015,'#b5823c',16,0,pi/2)
      leaf.cyl(spindle,2.11,k*.066,.015,.015,.051,gold,12,0,pi/2)
      leaf.ball(spindle,2.11,k*.091,.021,.021,.021,gold)
      leaf.cyl(spindle-.056,2.11,k*.091,.013,.011,.114,gold,12,pi/2)
      leaf.ball(spindle-.114,2.11,k*.091,.017,.016,.016,gold)
    }
    if(!end){
      leaf.sign('LAVATORY',0,2.566,.016,.456,.106,walnut,ivory)
      leaf.box(0,2.566,-.016,.454,.106,.017,walnut)
      leaf.box(width/2-.093,2.204,-.043,.154,.039,.012,'#ac7837')
      leaf.cyl(width/2-.089,2.204,-.061,.011,.011,.149,gold,10,pi/2)
      for(const x of [.048,.135])leaf.box(width/2-x,2.204,-.061,.021,.032,.033,gold)
      leaf.ball(width/2-.091,2.204,-.084,.015,.015,.026,walnut)
    }
  },dusk)
  return t=>{hinge.rotation.y=(end?-Math.sign(z):1)*pi*.5*t}
}

function interior(f,index,layout){
  const {composite,brake,doorZ}=layout
  // Interior communication cord running to the brake release shaft on
  // each end. Assume a post-1900 refit, cf. GWR Magazine, October 1906.
  f.cyl(1.024,3.21,0,.009,.009,15.993,red,8,0,pi/2)
  for(const [i,z] of layout.bays.entries()){
    const saloon=i>=5||composite&&(i<2||i===4)
    compartment(f,z,saloon,(index+i)%3-1,layout)
    f.box(1.102,3.213,z+.773,.181,.046,.043,gold)
    for(const j of both)f.beam(1.024,3.21,z+j*.132,1.024,3.079,z,.013,red)
    f.box(1.024,3.074,z,.024,.024,.143,red)
  }
  if(brake)brakeRoom(f,layout.body===layout.upper)
  for(const z of lavatoryZ)lavatory(f,z)
  f.box(-.412,3.23,0,.116,.164,15.76,walnut)
  f.box(-.474,3.162,0,.021,.029,15.76,gold)
  f.sign(brake?'GUARD':'SMOKING',-.481,3.237,bays[brake?5:6],.676,.135,teak,ivory,-pi/2)
  // Timber ribs and shallow gas shades under the sloping corridor roof.
  for(const z of bays){
    f.cyl(aisle,3.323,z,.171,.178,.033,teak,12,.157)
    f.cyl(aisle,3.309,z,.142,.14,.021,gold,12)
    f.cyl(aisle,3.304,z,.111,.105,.108,teak,12)
    f.cyl(aisle,3.247,z,.131,.131,.027,gold,12)
    f.ball(aisle,3.238,z,.114,.066,.114,{gas:'#ffe3ad'})
  }
  // A handrail below the corridor windows, broken at the platform doors.
  let start=-7.8
  for(const stop of [...doorZ,brake?3.117:8.27]){
    const length=stop-.47-start
    f.cyl(-1.105,2.108,start+length/2,.014,.014,length,gold,12,0,pi/2)
    const n=Math.ceil(length/.88)
    for(let i=0;i<=n;i++){
      const z=start+.025+i*(length-.05)/n
      f.cyl(-1.105,2.108,z,.02,.02,.022,'#bc8944',12,0,pi/2)
      f.cyl(-1.156,2.108,z,.012,.012,.107,gold,10,pi/2)
      f.cyl(-1.193,2.108,z,.029,.029,.019,'#bc8944',12,pi/2)
    }
    start=stop+.47
  }
}

// Limit the opening so the near jamb stays clear of anyone stepping
// through. Positive X doors open out from the compartment side.
function platformDoors(group,dusk,layout){
  const leaves=[]
  for(const k of both)for(const z of layout.doorZ){
    const hinge=new T.Group()
    hinge.position.set(k*1.309,0,z-.4)
    group.add(hinge)
    parts(hinge,f=>panel(placed(f,-k*1.309,0,0,0),k,.4,.792,layout,third),dusk)
    leaves.push({hinge,k})
  }
  return (open,side)=>{
    for(const {hinge,k} of leaves)hinge.rotation.y=side===k?k*1.83*open:0
  }
}

export function coach(index,count,dusk,local){
  const layout=coachLayout(index,count,local)
  const group=new T.Group()
  parts(group,f=>{
    const m=metalwork(f)
    underframe(f,m,layout)
    sides(f,layout,m)
    end(f,-1,index>0,layout)
    end(f,1,index<count-1,layout)
    clerestory(f,layout)
    cornice(f,m,bays)
    interior(f,index,layout)
    m.finish()
  },dusk)
  const bogies=both.map(k=>{
    const wheels=bogie()
    wheels.position.z=k*bogieOffset
    group.add(wheels)
    return wheels
  })
  const doors=platformDoors(group,dusk,layout)
  const lavatories=lavatoryZ.map(z=>passageDoor(group,z,false,dusk))
  const endDoor=index===0||index===count-1?passageDoor(group,index?7.878:-7.878,true,dusk):null
  return {...layout,group,bogies,doors,lavatories,endDoor}
}
