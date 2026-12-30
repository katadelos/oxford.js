import {figures} from './figures.js'
import * as T from 'three'
import {world} from '../survey/southRoads.js'
import {cameraCentre} from '../survey/radcliffeSurvey.js'
import {centre as theatre} from '../university/sheldonianPlan.js'
import {bridge} from '../survey/botanicSurvey.js'

// Circa 1905. The visits and exact stations are imagined. Oxfordshire
// History Centre, Henry Taunt collection (glass negatives at Historic England).
// The supplied studio portrait informs the hair, beard, ribbon and medallion.
// Science Museum Group co15740, Sanderson half-plate stand camera, c.1900,
// is a period analogue. The shutter and fittings are conjectural.
export const stations=[
  [[583,201.5],cameraCentre,.19],
  [[504.8,40.05],theatre,.24],
  [bridge(62,-8),[1081.62,341.69],.15]
]
export function taunt(batches,elevation,air){
  const stops=stations.map(([point,subject,pitch])=>{
    const [x,z]=world(...point),[a,b]=world(...subject)
    const yaw=Math.atan2(a-x,b-z),sin=Math.sin(yaw),cos=Math.cos(yaw)
    // Both the operator and the spread tripod occupy the pavement.
    const space=[0,.68].map(d=>({id:-1,baseX:x+d*sin,baseZ:z+d*cos,x:x+d*sin,z:z+d*cos,sin,cos}))
    return {x,z,yaw,pitch,space}
  })
  let index=Math.floor(Math.random()*stops.length),next=90,exposureTime=0
  const rig=cameraRig(batches)
  let visible
  function step(time,dt,eye,near){
    visible=null
    if(air.wetness.value)return
    // Hold the bulb down for a longer exposure in the dark.
    const holding=exposureTime>=17.1&&exposureTime<17.55
    exposureTime=(exposureTime+dt*(holding&&air.night.value?.025:1))%29
    let stop=stops[index]
    if(time>=next&&(eye.x-stop.x)**2+(eye.z-stop.z)**2>90**2){
      index=(index+1)%stops.length
      stop=stops[index]
      next=time+90
    }
    const {x,z,space}=stop
    if((eye.x-x)**2+(eye.z-z)**2>90**2)return
    const y=elevation(x,z)
    if((eye.x-x)**2+(eye.y-y-.92)**2+(eye.z-z)**2>90**2)return
    for(const p of space){p.y=y;near.push(p)}
    visible=stop
  }
  function render(view,shade){
    if(!visible)return
    const {x,z,yaw,pitch,space}=visible
    rig(view,shade,x,space[0].y,z,yaw,pitch,exposureTime)
  }
  return {step,render}
}

export function cameraRig(batches){
  const bounds=new T.Sphere(new T.Vector3(),1.55)
  const root=new T.Matrix4(),body=new T.Matrix4(),camera=new T.Matrix4()
  const {local,scale,instance,part,rod}=figures(batches,root)
  const wood=0x834126,brass=0xd9a554,black=0x211e20,coat=0x302e33,skin=0xc78e6c
  const hair=0xdad3c3,beard=0xf0e9d9
  const {smoothstep}=T.MathUtils
  function draw(t,pitch,walk){
    // Extend the bed, inspect the screen, seat the plate holder, pull
    // the dark slide, squeeze the pneumatic release and cover the plate.
    const motion=(a,b,c,d)=>smoothstep(t,a,b)-smoothstep(t,c,d)
    const extend=motion(1,4,24,27),focus=motion(4,6,10,12)
    const load=motion(12,14,21,23),slide=motion(14,15.5,19,20.5)
    const squeeze=motion(16.8,17.1,17.55,17.95)
    const lean=.14*extend+.34*focus+.012*Math.sin(2*t)
    body.makeRotationX(lean).setPosition(0,.91*(1-Math.cos(lean)),-.91*Math.sin(lean)).premultiply(root)
    for(const s of [-1,1]){
      const shift=walk?.25*s*Math.sin(walk.step):0
      const foot=.073+(walk?.093*Math.max(0,s*Math.cos(walk.step)):0)
      if(walk)rod(0x423d3b,s*.104,.91,0,s*.104,foot,shift,.085)
      else part(root,1,0x423d3b,s*.104,.49,0,.085,.84,.085)
      part(root,0,black,s*.104,foot,shift+.06,.086,.068,.156)
      part(body,0,hair,s*.095,1.666,-.024,.031,.07,.097)
      part(body,0,hair,s*.099,1.562,.06,.018,.063,.038)
      part(body,0,hair,s*.049,1.716,.042,.051,.039,.062,-s*.35)
      part(body,0,skin,s*.115,1.588,.014,.019,.033,.02)
      part(body,0,black,s*.045,1.618,.131,.009,.007,.006)
      part(body,0,0x928675,s*.048,1.64,.125,.033,.008,.009,s*.12)
      part(body,0,beard,s*.048,1.548,.159,.064,.021,.026,-s*.38)
      part(body,3,0x957548,s*.081,1.298,.159,.045,.26,.016,-s*.65)
    }
    part(body,0,coat,0,1.17,0,.229,.365,.16)
    part(body,0,coat,0,1.342,0,.253,.136,.145)
    part(root,1,coat,0,.926,0,.213,.29,.155)
    part(body,1,0xf3e7ce,0,1.458,0,.097,.09,.097)
    part(body,0,skin,0,1.595,.019,.114,.154,.12)
    part(body,0,hair,0,1.66,-.029,.118,.104,.114)
    part(body,0,skin,0,1.586,.139,.021,.033,.027)
    part(body,0,hair,0,1.486,.092,.111,.099,.082)
    part(body,0,beard,0,1.431,.148,.13,.126,.077)
    part(body,0,brass,0,1.157,.168,.044,.052,.012)
    part(body,0,0xe5dcca,0,1.157,.18,.03,.039,.006)
    for(const y of [.96,1.035,1.11])part(body,0,black,0,y,.151,.013,.013,.012)

    if(walk){
      // On his rounds the folded tripod rides over one shoulder.
      for(const k of [-1,0,1])rod(wood,-.254+.051*k,1.62,-.82,-.254+.051*k,1.218,.527,.022)
      for(const k of [-1,1]){
        rod(coat,k*.201,1.34,0,k*.298,1.02,.14,.079)
        const h=k<0?1.27:.738
        rod(coat,k*.298,1.02,.14,k*.285,h,.286,.066)
        part(root,0,skin,k*.285,h,.286,.052,.066,.052)
      }
      part(root,3,0x643f2d,.29,.545,.292,.224,.312,.376)
      part(root,3,brass,.402,.594,.292,.019,.074,.072)
      return
    }
    const bed=.12+.134*extend+.006*focus*Math.sin(t*3)
    camera.makeRotationX(-pitch).setPosition(0,1.455,.68).premultiply(root)
    for(const s of [-1,1]){
      rod(wood,s*.47,0,.39,s*.059,1.279,.64,.025)
      rod(brass,s*.47,0,.39,s*.434,.11,.411,.028)
    }
    rod(wood,0,0,1.21,0,1.28,.74,.026)
    part(root,1,brass,0,1.276,.68,.118,.088,.118)
    part(camera,3,wood,0,-.129,0,.248,.038,.393)
    part(camera,3,wood,0,0,-.156,.264,.225,.049)
    part(camera,3,0x889496,0,0,-.183,.219,.174,.009)
    for(let i=0;i<12;i++){
      const u=(i+.5)/12
      part(camera,3,i%2?0x52232a:0x32191f,0,0,-.134+u*bed,
        .235-.063*u+(i%2)*.01,.188-.038*u+(i%2)*.01,bed/12+.001)
    }
    const front=bed-.134
    part(camera,3,wood,0,0,front,.197,.197,.029)
    for(const s of [-1,1])part(camera,3,brass,s*.099,-.016,front,.012,.2,.038)
    // Lens cylinders have their axis along the optical axis (+z).
    for(const [z,r,c] of [[.04,.056,brass],[.078,.062,black],[.091,.049,brass],[.096,.039,squeeze>.5?0x091116:0x355264]]){
      local.makeRotationX(Math.PI/2).scale(scale.set(r,z===.04?.07:.014,r)).setPosition(0,0,front+z)
      instance(camera,1,c)
    }
    const plateY=-.34*(1-load),plateX=.29*(1-load)
    part(camera,3,wood,plateX,plateY,-.201,.25,.202,.026)
    part(camera,3,black,plateX+slide*.213,plateY,-.219,.242,.184,.011)
    part(camera,3,brass,plateX+slide*.213+.123,plateY,-.22,.013,.19,.019)
    // Articulated sleeves follow the focusing screw and the slide handle.
    for(const s of [-1,1]){
      const reach=extend
      const x=s>0?plateX+slide*.213+.126:-.25+.115*reach
      const y=s>0?1.455+plateY*Math.cos(pitch)-.22*Math.sin(pitch):.93+.32*reach-.035*squeeze
      const z=s>0?.68-.22*Math.cos(pitch)-plateY*Math.sin(pitch):.29+.27*reach
      const elbow=s*(.285+.084*focus),height=1.045+.12*load+.09*focus
      const ahead=.13+.2*lean
      rod(coat,s*.207,.91+.43*Math.cos(lean),.43*Math.sin(lean),elbow,height,ahead,.078)
      part(root,0,coat,elbow,height,ahead,.078,.078,.078)
      rod(coat,elbow,height,ahead,x,y,z,.063)
      part(root,0,skin,x,y,z,.051,.058,.056)
    }
    part(root,0,black,-.138,1.213-.035*squeeze,.582,.037,.059-.018*squeeze,.032)
    rod(black,-.138,1.215,.582,-.15,1.19,.8,.006)
    rod(black,-.15,1.19,.8,-.04,1.46,.73+front,.006)
  }
  return function render(view,shade,x,y,z,yaw,pitch,exposureTime,walk){
    bounds.center.set(x,y+.92,z)
    if(!view.intersectsSphere(bounds))return
    root.makeRotationY(yaw).setPosition(x,y,z)
    shade(x,y,z,.52,.59,yaw)
    if(!walk)shade(x+.68*Math.sin(yaw),y,z+.68*Math.cos(yaw),.61,.61,yaw)
    draw(exposureTime,pitch,walk)
  }
}
