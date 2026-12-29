import * as T from 'three'
import {exhaust} from './exhaust.js'
import {workshop} from '../core/scene.js'
import {placed} from '../core/placement.js'
import {drawgear,wheels,bunkerCoal,brake} from './runningGear.js'
import {metalwork} from './metalwork.js'
import {grab,injector,plate,rivets,saddle,safety,smokebox} from './boilerShop.js'
export {drawgear,wheels} from './runningGear.js'
import {crew} from './crew.js'
import {spectacle} from './cabFittings.js'
import {footplate} from './footplate.js'

// Churchward small Prairie, Wolverhampton lot N3, as built before the
// December 1912 renumbering. GWR.org.uk/no-small-prairies.html, 44/45 dimension
// diagram and original broadside of 2161. For the lining, tank plates and
// lack of insignia see 2164 (1906 works portrait) and 2171 c.1910 in
// /liveriesloco1906.html. Omit the works-grey accents on wheel bosses.
// The Oxford working, crew, shades and detail inside the cab are inferred.
const pi=Math.PI,sides=[-1,1]
const black='#222325',iron='#414143',tyre='#767573',steel='#b5b3a8',
  green='#234632',lining='#dd872f',brass='#d6aa52',red='#b72b1d'
export const cabFloor=1.5
export function cabFree(x,z){
  if(Math.abs(x)>1.03||z< -3.87||z> -2.4)return false
  if(Math.abs(x)>.49&&z< -3.61)return false // open gate leaves
  if(x<-.47&&z> -3.29)return false // driver
  return x>.794||z< -2.94 // regulator and firebox
}
const drivers=[-1.9812,-.1524,1.524],r=.70485,pony=.4826
export const prairieAxles=[-4.1148,...drivers,4.064]
export const exhaustStride=pi*r/2 // four beats per driving wheel revolution

// Keep each moving part within one spatial cell of the workshop.
export function part(parent,build){
  const pivot=new T.Group(),body=new T.Group()
  parent.add(pivot)
  pivot.add(body)
  body.position.set(-6,0,-6)
  const s=workshop(body,true,{compact:false})
  build(placed(s,6,6,0,0))
  s.finish()
  return pivot
}

function frames(f,m){
  f.box(0,1.43,-.525,2.52,.11,8.55,black)
  f.box(0,1.32,4.27,2.62,.11,1.06,black)
  f.box(0,1.38,3.75,2.62,.19,.07,black)
  for(const k of sides){
    f.box(.57*k,.97,0,.09,.86,9.28,black)
    f.box(k*1.24,1.37,-1.35,.047,.16,6.9,iron)
    f.box(k*1.29,1.37,2.91,.047,.16,1.76,iron)
    rivets(m,iron,Array.from({length:55},(_,i)=>[k*1.264,1.336,-4.61+.122*i]),'x',.012,k)
    for(const z of drivers){
      brake(f,m,k,z,r)
      f.box(k*.57,r,z,.177,.361,.281,iron)
      f.box(k*.568,.516,z,.115,.181,.083,black)
      for(const j of sides){
        for(let i=0;i<4;i++){
          const d=.399-.059*i
          f.beam(k*.568,.447-i*.029,z,k*.568,.447-i*.029+.219*d,z+j*d,.027,iron)
        }
        f.cyl(k*.568,.603,z+.413*j,.021,.021,.231,steel,8)
        f.cyl(k*.568,.511,z+.413*j,.032,.032,.057,iron,6)
      }
    }
    f.box(k*.631,.271,.593,.043,.061,4.074,iron)
    for(const z of [prairieAxles[0],prairieAxles[4]]){
      // Outside axleboxes and yokes on the two trucks. The springs
      // carry down into the links at the corners of each horn guide.
      const x=k*.941
      f.box(x,.541,z,.137,.315,.267,black)
      f.box(k*1.021,.562,z,.043,.196,.217,iron)
      f.cyl(k*1.051,.557,z,.061,.061,.014,steel,12,pi/2)
      for(const j of sides){
        f.box(x,.795,z+.174*j,.09,.574,.065,iron,0,0,j*.061)
        f.beam(x,.422,z+.166*j,x,1.047,z+.431*j,.066,iron)
        for(let i=0;i<5;i++){
          const d=.43-.048*i
          f.beam(x,.806-i*.022,z,x,.806-i*.022+.227*d,z+j*d,.029,black)
        }
        f.cyl(x,1.021,z+j*.432,.024,.024,.335,tyre,10)
      }
      f.box(x,.748,z,.134,.149,.071,iron)
    }
    injector(f,m,k,1.912,1.487,1.239)
    m.pipe([[k*1.139,1.047,1.795],[k*1.15,.967,1.907],
      [k*1.154,.925,2.048],[k*1.173,.803,2.382],[k*1.183,.806,2.652]],.022,'#9f5e3a')
    f.cyl(k*1.177,.804,2.594,.033,.033,.051,brass,6,0,pi/2)
    // Outside cylinders, slide bars and the motion bracket.
    const x=k*1.036
    f.cyl(x,.768,3.048,.293,.293,.87,iron,24,0,pi/2)
    f.box(x,1.08,3.048,.563,.433,.87,iron)
    // Brass drain fittings under the steam chest, operated from a
    // common spindle. The pipes fall behind the leading pony wheel.
    m.pipe([[k*1.269,.536,2.668],[k*1.292,.474,2.633],[k*1.284,.404,2.63],
      [k*1.197,.39,2.652],[k*1.123,.391,2.707]],.016,'#995831')
    m.pipe([[k*.916,.456,2.717],[k*.927,.381,2.801],[k*.934,.371,3.277],
      [k*.911,.426,3.407],[k*.899,.527,3.418]],.019,iron)
    m.pipe([[k*.925,.362,2.699],[k*.923,.367,2.299],[k*.84,.356,2.185],
      [k*.582,.351,2.169],[k*.431,.34,1.949]],.013,steel)
    m.pipe([[k*.772,1.177,4.371],[k*.773,.951,4.305],[k*.769,.681,3.573],
      [k*.759,.481,3.371],[k*.755,.082,3.242]],.017,iron)
    for(const z of [2.719,3.383]){
      m.turn(k*1.015,.467,z,[[.018,-.111],[.031,-.094],[.031,-.043],[.043,-.032],
        [.043,-.012],[.029,.03]],brass)
      m.turn(k*1.015,.386,z,[[.013,-.121],[.014,.044]],iron,'x',12)
    }
    rivets(m,iron,Array.from({length:10},(_,i)=>[k*1.319,1.214,2.672+i*.083]),'x',.015,k)
    for(const z of [2.632,3.46])for(let j=0;j<=8;j++){
      const a=j*pi/8
      f.ball(x+.296*Math.cos(a),.768-.293*Math.sin(a),z,.012,.012,.014,black)
    }
    for(const j of sides){
      f.cyl(x,.768,3.048+j*.438,.273,.273,.055,black,24,0,pi/2)
      f.cyl(x,.768,3.048+j*.477,.113,.113,.047,tyre,16,0,pi/2)
      for(let i=0;i<12;i++){
        const a=pi*i/6
        f.cyl(x+.232*Math.cos(a),.768+.232*Math.sin(a),3.048+j*.475,.021,.021,.028,tyre,6,0,pi/2)
      }
      f.box(x,.768+j*.157,2.035,.133,.042,1.23,tyre)
    }
    f.beam(k*.93,1.39,2.14,k*1.01,.963,2.16,.086,black)
    f.box(k*1.32,.89,2.16,.038,.77,.065,black)
    f.box(k*1.17,1.03,-4.13,.24,.53,.52,black)
    for(const y of [.38,.8,1.22]){
      f.box(1.19*k,y,-3.55,.25,.049,.4,tyre)
      f.box(1.09*k,y+.187,-3.55,.038,.373,.4,iron)
      for(let i=0;i<5;i++)f.box(k*(1.114+.041*i),y+.027,-3.55,.009,.011,.396,iron)
      for(const j of sides){
        f.cyl(k*1.119,y+.096,-3.55+j*.135,.019,.019,.031,steel,6,pi/2)
        f.box(k*1.187,y+.041,-3.55+j*.193,.251,.056,.019,iron)
      }
    }
    const end=placed(f,0,k*4.8,k>0?0:pi,0)
    end.box(0,1.054,-.06,2.64,.43,.12,red)
    for(const j of sides){
      end.box(j*.87,1.401,-.07,.041,.232,.041,iron)
      end.box(j*.87,1.24,.12,.26,.037,.23,black)
      end.box(j*.744,.61,-.32,.092,.91,.098,iron,0,0,-.15)
    }
    drawgear(end,.534,red)
  }
}

function boiler(f,m){
  const h=2.362
  f.cyl(0,h,.27,.614,.716,4.6,green,32,0,pi/2)
  f.box(0,2.33,-1.29,1.51,1.48,1.68,green)
  f.cyl(0,h,3.025,.628,.628,1.01,black,32,0,pi/2)
  f.box(0,1.71,3,1.04,.48,.91,black)
  for(const z of [-.4,1.08,2.25]){
    const radius=.681-.022*z
    f.cyl(0,h,z,radius,radius,.052,black,32,0,pi/2)
    for(const k of sides)f.cyl(0,h,z+.026*k,radius+.003,radius+.003,.009,lining,32,0,pi/2)
  }
  // The tank does not reach the short smokebox. Two supports tie the
  // handrail to the cladding before it turns over the door.
  smokebox(f,m,3.53,h,.628,1)
  for(const k of sides){
    f.cyl(k*.725,2.576,2.629,.017,.017,1.614,steel,12,0,pi/2)
    for(const z of [2.32,2.71,3.354]){
      f.cyl(k*.648,2.576,z,.017,.017,.169,iron,10,pi/2)
      f.ball(k*.725,2.576,z,.029,.029,.029,steel)
    }
    f.box(k*.521,1.632,3.051,.091,.114,.948,black)
    rivets(m,iron,Array.from({length:10},(_,i)=>[k*.566,1.632,2.66+i*.087]),'x',.016,k)
  }
  saddle(m,2.97,h,.628,[[.331,-.014,.51],[.337,.012,.75],[.312,.021],
    [.272,.031],[.222,.047],[.194,.069],[.17,.132],[.167,.22],[.197,.552],
    [.202,.601],[.222,.629],[.273,.659],[.274,.686],[.219,.693],[.211,.715],
    [.173,.715],[.169,.624,.4]],black)
  f.cyl(0,3.61,2.97,.176,.176,.013,'#101010',24)
  f.box(0,3.058,3.491,.043,.249,.043,iron)
  safety(m,.108,h,.662)
  for(const k of sides){
    f.cyl(.087*k,3.284,-1.96,.023,.023,.509,brass,10)
    f.cyl(.087*k,3.52,-1.96,.052,.052,.116+.05*k,brass,10)
  }
}

// 2164 in works grey, 1906, and the 2161 broadside. Each painted
// return has two chrome-orange lines, ⅛ in, with a ½ in ground and an
// inch of black between. Keep the lower line just inside the seam.
function liningPanel(m,x,y,z,w,h,r=.071){
  for(const [offset,thick,tone] of [[0,.0254,black],[-.027,.0032,lining],[.027,.0032,lining]]){
    m.surface(32,2,tone,(i,j)=>{
      const corner=Math.floor(i%32/8),a=(corner+(i%8)/7)*pi/2
      const radius=r+offset+thick*(j/2-.5)
      return [x,y+(corner<2?1:-1)*(h/2-r)+radius*Math.sin(a),
        z+(corner===0||corner===3?1:-1)*(w/2-r)+radius*Math.cos(a)]
    })
  }
}

function cab(f,number,m){
  f.box(0,2.085,-4.45,2.489,1.21,.67,green)
  f.box(0,2.716,-4.45,2.55,.065,.71,black)
  bunkerCoal(f,0,2.751,-4.452,2.306,.553,.182)
  for(const k of sides){
    // Flat-topped water tanks with rows of rivets, filler lids and cast plates.
    const side=placed(f,k*1.243,-.686,k*pi/2,0)
    side.box(-k*.592,2.087,-.269,3.976,1.206,.538,green)
    side.box(k*1.988,2.087,-.047,1.184,1.206,.094,green)
    side.box(-k*.59,2.702,-.262,4.064,.043,.571,black)
    side.box(k*2.032,2.702,-.047,1.18,.043,.129,black)
    side.cyl(-k*2.21,2.77,-.27,.173,.173,.112,iron,16)
    plate(placed(side,0,0,0,2.108),number,.631,.289)
    liningPanel(m,k*1.249,2.087,-.686,4.979,1.013)
    liningPanel(m,k*1.249,2.087,-4.455,.494,1.018)
    liningPanel(m,k*1.249,3.102,-2.435,.449,.46)
    const seams=[]
    for(const y of [1.528,2.644]){
      side.box(0,y,.004,5.152,.037,.01,green)
      for(let i=0;i<92;i++)seams.push([k*1.252,y,-3.214+i*.0556])
    }
    for(const j of sides){
      for(const z of [1.319,2.523])for(let i=0;i<12;i++)seams.push([k*1.244,1.603+i*.089,j*z-.686])
    }
    rivets(m,'#385742',seams,'x',.012,k)
    m.turn(k*.974,2.829,1.524,[[.197,-.032],[.194,-.006],[.183,.006],[.147,.014],[0,.017]],iron)
    m.pipe([[k*.967,2.842,1.493],[k*.967,2.889,1.501],[k*.967,2.889,1.613],[k*.967,2.843,1.621]],.011,steel)
    for(const y of [1.423,1.452])f.box(k*1.265,y,-1.298,.012,.007,6.894,lining)
    m.pipe([[k*1.141,2.741,-1.941],[k*1.157,2.748,-1.717],[k*1.157,2.752,.957],
      [k*1.127,2.756,1.178],[k*.966,2.756,1.238],[k*.768,2.721,1.244]],.014,iron)
    // Open cab entrance. Low bunker with rounded corner up to the eaves.
    const sheet=new T.Shape()
    sheet.moveTo(-4.79,2.67)
    sheet.lineTo(-4.79,2.75)
    sheet.quadraticCurveTo(-4.14,2.72,-4.14,2.98)
    sheet.lineTo(-4.14,3.57)
    sheet.lineTo(-2.1,3.57)
    sheet.lineTo(-2.1,2.67)
    sheet.lineTo(-2.88,2.67)
    sheet.lineTo(-2.76,2.84)
    sheet.lineTo(-2.76,3.23)
    sheet.quadraticCurveTo(-2.76,3.49,-3.04,3.49)
    sheet.lineTo(-3.55,3.49)
    sheet.quadraticCurveTo(-3.81,3.49,-3.81,3.2)
    sheet.lineTo(-3.81,1.46)
    sheet.lineTo(-4.14,1.46)
    sheet.lineTo(-4.14,2.67)
    const panel=new T.Mesh(new T.ExtrudeGeometry(sheet,{depth:.043,bevelEnabled:false}),
      new T.MeshLambertMaterial({color:green}))
    panel.rotation.y=-pi/2
    panel.position.x=k*1.222+.022
    panel.castShadow=panel.receiveShadow=true
    f.add(panel)
    for(const z of [-3.238,-3.846])grab(f,m,k,1.242,z,1.541,2.615)
    for(const y of [1.502,2.599])f.box(k*1.218,y,-3.832,.098,.071,.109,iron)
    // Bead around the driver's cutout. Follow the two corner radii.
    m.pipe([[k*1.257,2.682,-2.851],[k*1.257,2.847,-2.773],[k*1.257,3.233,-2.776],
      [k*1.257,3.411,-2.851],[k*1.257,3.488,-3.04],[k*1.257,3.488,-3.55],
      [k*1.257,3.412,-3.736],[k*1.257,3.21,-3.8],[k*1.257,1.483,-3.8]],.014,black)
    spectacles(f,m,k)
  }
  // Arched wooden roof, transverse shutter and footplate crew.
  for(let i=-6;i<=6;i++){
    const x=i*.2,y=3.834-.188*x*x
    f.box(x,y,-3.106,.215+.014*x*x,.073,2.154,black,0,-Math.atan(.376*x))
    f.box(x,y-.041,-3.108,.196+.014*x*x,.021,1.957,'#99795b',0,-Math.atan(.376*x))
    for(const z of [-4.048,-3.445,-2.767,-2.179]){
      f.box(x,y-.067,z,.204+.014*x*x,.031,.038,green,0,-Math.atan(.376*x))
      f.cyl(x,y-.088,z,.008,.008,.012,steel,6)
    }
    if(Math.abs(i)<4)f.box(x,y+.059,-3.106,.215,.057,.677,iron,0,-Math.atan(.376*x))
    for(const z of [-4.115,-2.101])f.box(x,(3.51+y)/2,z,.201,y-3.49,.06,green)
  }
  // Driver at the right hand position. Leave the fireman's side free.
  crew(f,'prairie',-.923,cabFloor,-2.835)
}

function spectacles(f,m,k){
  const z=-3.112+1.01*k,face=new T.Shape()
  face.moveTo(-1.225,2.67)
  face.lineTo(1.225,2.67)
  face.lineTo(1.225,3.52)
  face.lineTo(-1.225,3.52)
  face.closePath()
  for(const j of sides){
    const x=.899*j
    const hole=new T.Path()
    hole.absarc(x,3.18,.235,0,2*pi,true)
    face.holes.push(hole)
    spectacle(f,m,x,3.18,z-.031*k,.235,k)
  }
  const panel=new T.Mesh(new T.ExtrudeGeometry(face,{depth:.059,bevelEnabled:false,curveSegments:18}),
    new T.MeshLambertMaterial({color:k>0?green:black}))
  panel.position.z=z-.03
  f.add(panel)
}

function cabGates(group){
  const leaves=sides.map(k=>{
    const leaf=part(group,f=>{
      f.box(0,2.023,.251,.04,.977,.501,green)
      for(const y of [1.66,2.408]){
        f.box(0,y,.242,.055,.049,.477,black)
        f.cyl(0,y,0,.032,.032,.104,iron)
      }
      f.cyl(0,2.515,.25,.026,.026,.506,steel,16,0,pi/2)
      f.box(0,2.42,.456,.108,.065,.084,brass)
      f.box(-.065*k,2.42,.41,.035,.028,.15,brass)
    })
    leaf.position.set(k*1.178,0,-3.787)
    return leaf
  })
  return t=>{
    for(let i=0;i<2;i++){
      leaves[i].rotation.y=-sides[i]*t*pi/2
    }
  }
}

function motion(group){
  const axles=prairieAxles.map(z=>{
    const radius=drivers.includes(z)?r:pony
    const axle=part(group,f=>wheels(f,radius,radius===r?.3048:0))
    axle.position.set(0,radius,z)
    return axle
  })
  const length=2.12
  const rods=sides.map(k=>{
    const coupling=part(group,f=>{
      f.box(k*.918,0,-.2286,.066,.088,3.5052,steel)
      for(const z of [-.37,...drivers]){
        f.cyl(k*.907,0,z,.108,.108,.159,tyre,16,pi/2)
        f.cyl(k*.982,0,z,.066,.066,.064,iron,16,pi/2)
        f.cyl(k*1.024,0,z,.031,.031,.021,steel,6,pi/2)
        f.box(k*.907,.11,z,.091,.061,.091,tyre)
        f.cyl(k*.907,.153,z,.019,.019,.024,brass,8)
        f.box(k*.907,.052,z,.104,.091,.114,iron)
      }
    })
    const rod=part(group,f=>{
      f.box(k*1.045,0,length/2,.092,.117,length,steel)
      f.box(k*1.094,0,length/2,.011,.055,length-.331,tyre)
      f.cyl(k*1.046,0,0,.133,.133,.127,steel,16,pi/2)
      f.cyl(k*1.14,0,0,.074,.074,.066,iron,16,pi/2)
      f.cyl(k*1.177,0,0,.041,.041,.024,steel,6,pi/2)
      f.cyl(k*1.194,0,0,.017,.017,.011,iron,8,pi/2)
      f.box(k*1.043,.116,0,.11,.052,.091,iron)
      f.cyl(k*1.043,.151,0,.025,.025,.034,brass,8)
    })
    const slide=part(group,f=>{
      f.box(k*1.045,0,0,.174,.263,.242,tyre)
      f.cyl(k*1.156,0,0,.067,.067,.072,brass,16,pi/2)
      f.cyl(k*1.196,0,0,.041,.041,.02,iron,6,pi/2)
      f.cyl(k*1.211,0,0,.024,.024,.016,steel,12,pi/2)
      for(const j of sides){
        f.box(k*1.116,j*.104,0,.064,.039,.321,steel)
        for(const z of [-.089,.089])f.cyl(k*1.15,j*.104,z,.014,.014,.02,iron,6,pi/2)
      }
      f.cyl(k*1.036,0,.532,.042,.042,1.064,steel,16,0,pi/2)
    })
    return distance=>{
      const angle=distance/r+(k>0?0:pi/2)
      const y=r+.3048*Math.cos(angle),z=.3048*Math.sin(angle)
      coupling.position.set(0,y,z)
      // The crosshead runs horizontally at cylinder height. The 24 in
      // stroke follows from the crank radius and fixed rod length.
      const dy=.768-y,pin=drivers[1]+z
      rod.position.set(0,y,pin)
      rod.rotation.x=-Math.asin(dy/length)
      slide.position.set(0,.768,pin+Math.sqrt(length*length-dy*dy))
    }
  })
  return distance=>{
    for(const axle of axles)axle.rotation.x=distance/axle.position.y
    for(const crank of rods)crank(distance)
  }
}

// GWR Rules 125–128 (1905), warwickshirerailways.com/misc/headcodes.htm.
// Black case per the pre-1915 livery notes. Bracket choice for this
// illustrative working is inferred. Change irons on reversal.
export function lamp(group,colour){
  const lens=new T.MeshBasicMaterial({color:colour})
  lens.railGlobe=true
  const oil=part(group,f=>{
    const m=metalwork(f)
    f.box(0,.123,0,.189,.239,.146,black)
    f.cyl(0,.269,0,.057,.057,.091,iron)
    f.cyl(0,.319,0,.081,.081,.029,black)
    f.cyl(0,.121,.087,.089,.089,.068,brass,16,0,pi/2)
    f.cyl(0,.121,.126,.073,.073,.019,{fabric:lens,tint:'#ffffff'},16,0,pi/2)
    m.turn(0,.121,0,[[.094,.071],[.096,.106],[.092,.121],[.097,.13],
      [.09,.139],[.071,.139],[.069,.126]],iron,'z',28)
    m.pipe([[-.092,.191,0],[-.104,.261,0],[-.095,.346,0],[-.056,.366,0],
      [.056,.366,0],[.095,.346,0],[.104,.261,0],[.092,.191,0]],.009,steel)
    for(const k of sides)f.cyl(k*.101,.194,0,.017,.017,.018,brass,8,pi/2)
    m.finish()
  })
  return oil
}

export function engine(number='2161'){
  const group=new T.Group()
  const gate=cabGates(group)
  let fire
  part(group,f=>{
    const m=metalwork(f)
    frames(f,m)
    boiler(f,m)
    cab(f,number,m)
    m.finish()
    fire=footplate(f)
  })
  const roll=motion(group),steam=exhaust(group),signal=lamp(group,'#ffe9ac')
  function update(distance,speed,dt,leading){
    roll(distance)
    steam(distance,speed,dt)
    fire.update(dt)
    if(leading)signal.position.set(0,2.99,3.464)
    else signal.position.set(0,2.702,-4.833)
    signal.rotation.y=leading?0:pi
  }
  return {group,update,gate,axles:prairieAxles}
}
