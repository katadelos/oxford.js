import {bogieOffset} from './dimensions.js'
import * as T from 'three'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'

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
export const doorZ=[bays[0],bays[6]]

export function coachFree(x,z,open=false,lavOpen=[],side=-1){
  if(Math.abs(x)>1.045)return open&&x*side>0&&x*side<=1.7&&doorZ.some(door=>Math.abs(z-door)<.22)
  if(x<=-.565)return true
  if(x<=.47&&lavatoryZ.some((door,i)=>lavOpen[i]>.95&&Math.abs(z-door)<.18))return true
  return bays.some(bay=>Math.abs(z-bay)<.23)
}

const both=[-1,1],pi=Math.PI
const chocolate='#563229',black='#211c1c',ivory='#f6e6bc',gold='#e8b85c',roof='#bbb9b2',
  red='#8c402d',oak='#a66237',teak='#763f24',walnut='#442618',iron='#2c2d30',steel='#626367'
export const glass={fabric:new T.MeshBasicMaterial({transparent:true,opacity:.085,depthWrite:false}),tint:'#aacbd4'}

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
    // The sunlight depth map is cached in world space between camera moves.
    mesh.castShadow=false
    if(!mesh.isInstancedMesh||mesh.material.transparent||!dusk)continue
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.dusk=dusk
      shader.vertexShader='varying vec3 carriage;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`
          carriage=(instanceMatrix*vec4(transformed,1.)).xyz-vec3(2.,0.,9.);
          #include <project_vertex>`)
      shader.fragmentShader='varying vec3 carriage; uniform float dusk;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          // Soft pools from the gas pendants, evaluated in carriage space.
          float bay=mod(carriage.z+${-first}+.875-step(${lavatoryZ[1]},carriage.z)*${lav},1.75)-.875;
          float wash=min(abs(carriage.z-(${lavatoryZ[0]})),abs(carriage.z-${lavatoryZ[1]}));
          if(wash<.46)bay=wash;
          vec3 r=vec3(carriage.x-.12,carriage.y-3.32,bay);
          float inside=1.-smoothstep(1.18,1.29,abs(carriage.x));
          float ceiling=3.50-.16*abs(carriage.x)+.23*(1.-step(.44,abs(carriage.x)));
          inside*=smoothstep(1.,1.16,carriage.y)*(1.-smoothstep(ceiling-.06,ceiling,carriage.y));
          vec3 path=vec3(carriage.x+.81,carriage.y-3.17,bay);
          float lamp=.054+.36/(.37+dot(r,r))+.043/(.12+dot(path,path));
          float corner=smoothstep(.0,.34,min(carriage.y-1.14,1.22-abs(carriage.x)));
          float shade=(.61+.39*corner)*(.69+.31*cos(3.45*bay));
          outgoingLight*=mix(1.,.52+.38*shade,inside);
          outgoingLight+=diffuseColor.rgb*vec3(1.,.53,.19)*(.1+.9*dusk)*(inside*lamp*shade+.046);
          #include <opaque_fragment>`)
    }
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
  canvas.width=512;canvas.height=192
  const g=canvas.getContext('2d')
  g.fillStyle='#633b31';g.fillRect(0,0,512,192)
  for(let i=0;i<32;i++)for(let j=0;j<12;j++){
    const x=16*i+8,y=16*j+8
    g.fillStyle=(i+j)%2?'#b18461':'#ecdbbb'
    g.fillRect(x-1,y-4,2,8);g.fillRect(x-4,y-1,8,2)
  }
  return cloth(canvas)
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
  canvas.width=256;canvas.height=128
  const g=canvas.getContext('2d')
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
    }
  }
  const rug=cloth(canvas)
  rug.fabric.map.wrapT=T.RepeatWrapping
  rug.fabric.map.repeat.y=44
  return rug
}
const prints=[landscape(false),landscape(true)],runner=carpet()


export function bogie(){
  const group=new T.Group()
  parts(group,f=>{
    for(const j of both){
      const z=axleOffset*j
      f.cyl(0,.49,z,.095,.095,1.99,iron,12,pi/2)
      for(const k of both){
        f.cyl(.751*k,.49,z,.49,.49,.127,steel,24,pi/2)
        f.cyl(.826*k,.49,z,.431,.431,.04,black,24,pi/2)
        f.box(.984*k,.503,z,.223,.31,.286,iron)
        f.box(1.104*k,.525,z,.041,.18,.21,steel)
        for(let i=0;i<4;i++)f.box(.99*k,.707+i*.043,z,.12,.032,.67+i*.121,black)
      }
      f.box(j*.951,.674,0,.142,.197,3.4,iron)
      for(const z of [-.89,0,.89])f.box(j*.963,.772,z,.19,.357,.081,black)
      f.beam(j*.972,.66,-1.2,j*.972,.44,0,.077,iron)
      f.beam(j*.972,.66,1.2,j*.972,.44,0,.077,iron)
    }
  })
  return group
}
function underframe(f){
  f.box(0,1.04,0,2.47,.202,2*half,black)
  for(const k of both){
    f.box(1.18*k,.993,0,.124,.23,2*half,iron)
    f.box(1.401*k,.821,0,.308,.068,2*half,'#56473d')
    f.box(1.53*k,.814,0,.047,.068,2*half,iron)
    for(let i=-7;i<=7;i++)f.box(1.29*k,.788,i,.32,.045,.068,black)
    f.cyl(.61*k,.612,0,.233,.233,5.47,iron,12,0,pi/2)
    for(const j of both){
      f.cyl(.61*k,.612,2.19*j,.245,.245,.079,steel,12,0,pi/2)
      f.cyl(.862*k,1.002,8.14*j,.115,.115,.461,iron,12,0,pi/2)
      f.cyl(.862*k,1.002,8.37*j,.162,.162,.063,black,12,0,pi/2)
      f.beam(1.16*k,.935,4.26*j,1.16*k,.445,1.71*j,.048,black)
      f.box(1.16*k,.69,1.71*j,.053,.52,.053,iron)
    }
    f.box(1.16*k,.445,0,.057,.055,3.46,iron)
    f.box(0,.953,k*8.13,.146,.123,.563,black)
  }
  f.box(0,1.155,0,2.54,.05,2*half,teak)
  f.box(aisle,1.184,0,.704,.01,15.67,runner)
}

function clerestory(f){
  for(const k of both){
    f.box(k*.89,3.421,0,.99,.084,15.99,roof,0,-k*.157)
    f.box(k*.874,3.357,0,.918,.051,15.82,ivory,0,-k*.157)
    f.box(k*1.343,3.341,0,.057,.064,15.99,walnut)
    f.box(k*.477,3.618,0,.055,.268,15.79,chocolate)
    for(let i=-7;i<=7;i++){
      f.box(k*.48,3.62,i,.067,.163,.576,walnut)
      f.box(k*.48,3.62,i,.072,.127,.523,'#b8bdac')
    }
    f.box(k*.233,3.777,0,.692,.068,15.94,roof,0,-k*.142)
    f.box(k*.224,3.721,0,.504,.053,15.778,ivory,0,-k*.142)
    f.box(0,3.601,k*7.881,.927,.293,.083,chocolate)
  }
  for(const z of bays){
    f.cyl(.11,3.824,z,.101,.101,.181,iron,12)
    f.cyl(.11,3.933,z,.152,.152,.047,steel,12)
    f.cyl(.11,3.627,z,.069,.069,.265,walnut,12)
    f.cyl(.11,3.478,z,.137,.178,.066,gold,12)
    f.ball(.11,3.397,z,.149,.117,.149,{gas:'#ffe6ae'})
  }
}

// The Locomotive vol. 1 no. 3 (March 1896), cited in
// gwr.org.uk/liveriescoach1880.html. Assume a pre-1906 repaint retaining
// the entwined initials on the three-coach set. The shorter local has
// the 1908 brown repaint (R. Spratt, gwrcoaches.org.uk/Liveries.shtml,
// S3 at Swindon). Garter and supporters abbreviated at this scale.
function lettering(monogram){
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=monogram?208:64
  const g=canvas.getContext('2d')
  g.fillStyle=chocolate;g.fillRect(0,0,256,canvas.height)
  g.fillStyle=gold;g.textAlign='center'
  if(monogram){
    g.font='bold 116px Georgia'
    g.fillText('G',93,105);g.fillText('W',128,146);g.fillText('R',167,184)
  }else{
    g.font='bold 40px Georgia'
    g.fillText('T H I R D',128,47)
  }
  return cloth(canvas)
}
const crest=lettering(true),third=lettering(false)
function panel(f,k,z,w,brown,door=false,opaque=false){
  const x=k*1.245,upper=brown?chocolate:ivory,light=brown?chocolate:red
  f.box(x,1.58,z,.095,.84,w,chocolate)
  f.box(x,3.139,z,.095,.342,w,upper)
  for(const y of [1.225,1.779,1.963,3.023,3.265]){
    f.box(k*1.298,y,z,.024,.037,w,black)
    if(y<2||brown)f.box(k*1.313,y,z,.009,.012,w,gold)
  }
  f.box(k*1.189,1.602,z,.042,.842,w,teak)
  f.box(k*1.189,3.13,z,.042,.339,w,oak)
  for(const j of both){
    const post=z+j*(w/2-.045)
    f.box(x,2.48,post,.098,.991,.09,upper)
    f.box(k*1.246,2.48,post-j*.046,.112,.984,.037,light)
    f.box(k*1.185,2.48,post,.038,.985,.093,teak)
    f.box(k*1.299,2.534,z+j*(w/2-.011),.022,1.512,.022,black)
    f.box(k*1.313,1.87,z+j*(w/2-.024),.009,.183,.011,gold)
    if(door)f.box(k*1.313,1.501,z+j*(w/2-.024),.009,.555,.011,gold)
  }
  for(const y of [2.01,2.948])f.box(x,y,z,.113,.05,w-.157,light)
  f.box(k*1.174,1.998,z,.087,.057,w,oak)
  f.box(x,2.473,z,.008,.91,w-.176,opaque?'#e3decd':glass)
  if(!door)return
  f.box(k*1.301,1.87,z,.013,.118,.43,third)
  f.box(k*1.252,2.86,z,.12,.036,w-.13,light)
  f.box(k*1.337,1.899,z+.262,.092,.036,.049,gold)
  f.box(k*1.388,1.899,z+.216,.035,.036,.151,gold)
  f.box(k*1.137,1.92,z+.216,.055,.036,.145,gold)
  f.box(k*1.143,1.636,z,.039,.627,.042,walnut)
  for(const j of both)f.box(k*1.344,1.903+j*.077,z-.259,.051,.102,.031,gold)
  f.box(k*1.376,1.903,z-.259,.025,.237,.025,gold)
}
function sides(f,index,brown){
  for(const k of both){
    for(const z of lavatoryZ)panel(f,k,z,lav,brown,false,true)
    for(const z of bays){
      const hinged=doorZ.includes(z)
      if(k>0||hinged){
        for(const j of both)panel(f,k,z+j*.6375,.475,brown)
        if(!hinged)panel(f,k,z,.8,brown,true)
      }else{
        for(const j of both)panel(f,k,z+j*.4375,.875,brown)
      }
    }
    const yaw=k*pi/2
    if(brown){
      // Avoid duplicating the survivor numbers on these C8-derived cars.
      const z=bays[3]+(k<0?.438:0)
      f.sign('G W R',k*1.324,1.875,z,.659,.146,chocolate,gold,yaw)
      f.cyl(k*1.311,1.512,z,.171,.171,.025,gold,24,pi/2)
      f.cyl(k*1.33,1.512,z,.146,.146,.018,chocolate,24,pi/2)
      f.cyl(k*1.349,1.512,z,.108,.108,.021,'#a07e48',24,pi/2)
      for(const j of both)f.ball(k*1.311,1.516,z+j*.207,.031,.118,.051,gold)
      continue
    }
    for(const i of [1,5]){
      f.sign(String(2836+index),k*1.313,3.146,bays[i]+(k<0?.438:0),.45,.147,ivory,walnut,yaw)
      f.box(k*1.301,1.514,bays[i]+(k<0?.438:0),.013,.21,.26,crest)
    }
  }
}

function end(f,k,through){
  f.box(.443,2.247,k*7.878,1.693,2.21,.092,chocolate)
  f.box(-1.253,2.247,k*7.878,.08,2.21,.092,chocolate)
  f.box(0,3.247,k*7.881,2.568,.181,.086,chocolate)
  for(const j of both)f.box(j*.64,3.364,k*7.881,1.31,.152,.086,chocolate,0,-j*.157)
  f.box(0,3.407,k*7.881,.968,.171,.086,chocolate)
  for(const x of [-1.208,-.41,.025,.615,1.233])f.box(x,2.213,k*7.938,.049,2.14,.039,black)
  if(k>0){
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

function compartment(f,z,saloon,luggage){
  for(const k of both){
    // Glazed partitions, with the sliding doors drawn back.
    if(!saloon){
      const jamb=z+k*.357,panel=z+k*.61
      f.box(-.39,1.628,panel,.063,.897,.53,teak)
      f.box(-.43,1.611,panel,.026,.653,.389,oak)
      f.box(-.39,2.535,panel,.02,.92,.5,glass)
      f.box(-.393,2.24,jamb,.083,2.12,.051,walnut)
      f.box(-.435,2.24,jamb,.018,2.12,.015,oak)
      f.box(-.393,2.071,panel,.095,.05,.53,oak)
      f.box(-.393,2.24,z+k*.844,.093,2.12,.068,teak)
      f.box(-.45,2.091,jamb+.071*k,.044,.153,.022,gold)
    }
    const back=z+k*.838
    f.box(.391,saloon?1.82:2.267,back,1.54,saloon?1.28:2.18,.073,oak)
    f.box(.386,1.351,z+k*.617,1.492,.329,.414,walnut)
    f.box(.386,1.578,z+k*.598,1.49,.153,.467,moquette)
    f.box(.386,1.99,z+k*.7,1.49,.734,.115,moquette,0,0,k*.115)
    f.box(.386,2.38,z+k*.727,1.516,.062,.165,walnut)
    f.box(.386,2.387,z+k*.638,1.507,.013,.016,gold)
    f.box(.386,1.617,z+k*.362,1.476,.021,.017,'#b09169')
    f.box(.386,1.347,z+k*.396,1.399,.176,.032,teak)
    for(const j of both){
      f.box(.386+j*.458,1.331,z+k*.367,.053,.303,.081,oak)
      f.box(.386+j*.458,1.219,z+k*.367,.071,.071,.095,gold)
    }
    for(const dx of [-.368,1.14]){
      f.box(dx,1.835,z+k*.692,.042,1.023,.167,teak)
      f.box(dx,1.731,z+k*.582,.053,.071,.409,oak)
    }
    if(saloon)continue
    // Brass-edged racks and leather cases above the benches.
    for(const h of [2.952,3.04])f.box(.398,h,z+k*.485,1.445,.023,.023,gold)
    for(let i=0;i<13;i++)f.box(-.31+i*.116,2.95,z+k*.649,.013,.014,.323,walnut)
    for(const x of [-.293,1.07])f.beam(x,2.96,z+k*.481,x,3.227,z+k*.81,.022,gold)
    if(luggage===k){
      f.box(.351,3.05,z+k*.649,.592,.18,.28,k>0?'#72482d':'#925035')
      for(const j of both)f.box(.351+j*.192,3.05,z+k*.649,.031,.189,.291,walnut)
      f.box(.351,3.057,z+k*.495,.131,.024,.036,gold)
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
// The exact C8 sanitary fittings are lost. Compare Didcot's Dean family
// saloon 2511 and Wye Valley Greenway, Coaches and Passenger Traffic
// (2021), pp. 5–6. The brassware, porcelain pattern and cabinet are inferred.
const china='#f7f2dc',blue='#416479'
function lavatory(f,z){
  const p=placed(f,0,z,0,0)
  for(const k of both){
    p.box(.378,2.265,k*.435,1.568,2.18,.073,oak)
    p.box(.389,2.663,k*.386,1.486,1.206,.032,ivory)
    p.box(.389,2.062,k*.368,1.508,.067,.053,walnut)
    p.box(.389,2.087,k*.336,1.508,.011,.013,gold)
    p.box(.389,1.248,k*.367,1.508,.14,.046,walnut)
    p.box(-.392,2.196,k*.39,.102,2.05,.129,walnut)
    p.box(-.448,2.196,k*.371,.018,2.05,.067,oak)
  }
  p.box(-.393,3.24,0,.096,.18,.913,teak)
  p.box(.391,3.321,0,1.58,.091,.867,ivory)
  p.box(.372,1.189,0,1.56,.018,.802,'#4b5651')
  p.cyl(.185,3.246,0,.104,.142,.085,gold,12)
  p.ball(.185,3.193,0,.123,.067,.123,{gas:'#ffe3ad'})

  // Pedestal with mahogany seat and raised lid, brass flush pull.
  p.cyl(.881,1.34,-.024,.123,.16,.302,china,24)
  p.cyl(.881,1.23,-.024,.165,.176,.052,china,24)
  p.cyl(.881,1.47,-.024,.208,.118,.214,china,24)
  p.cyl(.881,1.54,-.024,.208,.205,.018,blue,24)
  p.cyl(.881,1.597,-.024,.213,.216,.046,walnut,24)
  p.cyl(.881,1.624,-.024,.149,.149,.013,china,24)
  p.cyl(.881,1.633,-.024,.118,.118,.007,'#546361',24)
  p.cyl(1.106,1.81,-.024,.212,.212,.041,walnut,24,pi/2)
  p.cyl(1.081,1.81,-.024,.182,.182,.016,teak,24,pi/2)
  p.box(1.102,1.57,.217,.077,.735,.065,gold)
  p.box(1.029,1.88,.217,.206,.031,.039,gold)
  p.ball(.931,1.879,.217,.041,.028,.031,walnut)
  // Porcelain hand basin below an oval looking glass.
  p.box(.167,1.566,.287,.54,.747,.192,teak)
  p.box(.167,1.586,.176,.449,.567,.042,oak)
  p.ball(.167,1.786,.134,.034,.034,.033,gold)
  p.box(.167,1.944,.256,.598,.047,.242,ivory)
  p.ball(.167,1.933,.235,.236,.138,.149,china)
  p.ball(.167,2.028,.235,.171,.052,.088,blue)
  p.ball(.167,2.044,.235,.163,.041,.08,'#aec0b8')
  for(const x of [.02,.314]){
    p.cyl(x,2.08,.324,.019,.022,.203,gold,12)
    p.box(x,2.134,.275,.033,.034,.123,gold)
    p.box(x,2.186,.324,.084,.017,.024,china)
  }
  for(const [depth,w,h,tint] of [[.348,.244,.339,teak],[.322,.224,.315,gold],[.309,.207,.293,'#a9b8ae']])
    p.ball(.167,2.608,depth,w,h,.027,tint)
  p.box(.167,2.269,.287,.564,.031,.161,teak)
  p.box(.359,2.308,.28,.091,.041,.063,china)
  p.box(.601,2.58,.324,.344,.031,.032,gold)
  p.box(.601,2.366,.295,.246,.482,.046,china)
  for(const y of [2.156,2.18])p.box(.601,y,.268,.243,.016,.011,blue)
  p.cyl(.654,1.818,-.287,.068,.068,.138,china,12,pi/2)
  for(const k of both)p.box(.654+.089*k,1.816,-.338,.031,.081,.153,gold)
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
    leaf.box(0,1.681,0,width,.985,.067,teak)
    leaf.box(0,3.103,0,width,.13,.067,teak)
    leaf.box(0,2.604,0,w,.889,.016,end?glass:'#d2c894')
    for(const k of both){
      leaf.box(k*(width-.061)/2,2.594,0,.066,.90,.071,teak)
      leaf.box(0,1.647,k*.039,w-.041,.738,.021,oak)
      for(const y of [1.257,2.039,2.185,3.024])leaf.box(0,y,.036*k,w,.028,.022,walnut)
      leaf.box(width/2-.094,2.11,k*.057,.044,.081,.068,gold)
      leaf.box(width/2-.14,2.111,k*.097,.151,.033,.033,gold)
    }
    if(!end){
      leaf.sign('LAVATORY',0,2.566,.016,.456,.106,walnut,ivory)
      leaf.box(0,2.566,-.016,.454,.106,.017,walnut)
      leaf.box(-.162,2.204,-.061,.147,.044,.052,gold)
    }
  },dusk)
  return t=>{hinge.rotation.y=(end?-Math.sign(z):1)*pi*.5*t}
}

function interior(f,index){
  for(let i=0;i<bays.length;i++)compartment(f,bays[i],i>=5,(index+i)%3-1)
  for(const z of lavatoryZ)lavatory(f,z)
  f.box(-.412,3.23,0,.116,.164,15.76,walnut)
  f.box(-.474,3.162,0,.021,.029,15.76,gold)
  f.sign('SMOKING',-.481,3.237,bays[6],.676,.135,teak,ivory,-pi/2)
  // Timber ribs and shallow gas shades under the sloping corridor roof.
  for(const z of bays){
    f.box(aisle,3.311,z+.827,.744,.045,.061,oak,0,.157)
    f.box(aisle,3.287,z+.827,.748,.016,.028,teak,0,.157)
    f.cyl(aisle,3.323,z,.171,.178,.033,teak,12,.157)
    f.cyl(aisle,3.309,z,.142,.14,.021,gold,12)
    f.cyl(aisle,3.304,z,.111,.105,.108,teak,12)
    f.cyl(aisle,3.247,z,.131,.131,.027,gold,12)
    f.ball(aisle,3.238,z,.114,.066,.114,{gas:'#ffe3ad'})
  }
  // A handrail below the corridor windows, broken at the platform doors.
  let start=-7.8
  for(const stop of [...doorZ,8.27]){
    const length=stop-.47-start
    f.box(-1.105,2.108,start+length/2,.027,.027,length,gold)
    for(let z=start+.03;z<start+length;z+=.88)f.box(-1.156,2.108,z,.107,.026,.026,gold)
    start=stop+.47
  }
}

// Limit the opening so the near jamb stays clear of anyone stepping
// through. Positive X doors open out from the compartment side.
function platformDoors(group,dusk,brown){
  const leaves=[]
  for(const k of both)for(const z of doorZ){
    const hinge=new T.Group()
    hinge.position.set(k*1.309,0,z-.4)
    group.add(hinge)
    parts(hinge,f=>panel(placed(f,-k*1.309,0,0,0),k,.4,.792,brown,true),dusk)
    leaves.push({hinge,k})
  }
  return (open,side)=>{
    for(const {hinge,k} of leaves)hinge.rotation.y=side===k?k*1.83*open:0
  }
}

export function coach(index,count,dusk,brown){
  const group=new T.Group()
  parts(group,f=>{
    underframe(f)
    sides(f,index,brown)
    end(f,-1,index>0)
    end(f,1,index<count-1)
    clerestory(f)
    interior(f,index)
  },dusk)
  const bogies=both.map(k=>{
    const wheels=bogie()
    wheels.position.z=k*bogieOffset
    group.add(wheels)
    return wheels
  })
  const doors=platformDoors(group,dusk,brown)
  const lavatories=lavatoryZ.map(z=>passageDoor(group,z,false,dusk))
  const endDoor=index===0||index===count-1?passageDoor(group,index?7.878:-7.878,true,dusk):null
  return {group,bogies,doors,lavatories,endDoor}
}
