import {sculpt,tint} from './figure.js'
import {shin,forearm,bag,parasol,hipOffset} from './rig.js'

const linen=0xf2ebd8,cord=0xc9b892,hide=0x83552f,willow=0xe0b77d
// Sewn cane rolls, buckled calf straps and a separate knee roll. Pad
// and glove dimensions are estimates fitted to the flannels and boots.
function equipment(keeper){
  const {joint,loft,oval,line,finish}=sculpt(0)
  for(let i=0;i<2;i++){
    const side=2*i-1,x=side*hipOffset
    joint(shin+i)
    for(const y of [.188,.356]){
      loft([[y-.011,.082,.095,.018,x],[y+.011,.082,.095,.018,x]],cord,12,null,true)
      oval(hide,x+side*.081,y,.01,.006,.014,.022)
    }
    const h=keeper?.41:.487
    loft([[.105,.049,.024,.096,x],[.137,.077,.042,.078,x],[.34,.082,.045,.069,x],
      [h,.088,.044,.066,x],[h+.039,.068,.035,.066,x],[h+.051,0,0,.066,x]],linen,12,null,true)
    for(let j=-3;j<=3;j++){
      const a=x+j*.022,z=.111-.003*j*j
      line(linen,.013,[[a,.115,z+.006],[a,.243,z],[a,h+.018,z-.004]],.18)
    }
    oval(cord,x,h-.042,.107,.087,.042,.027)
    oval(linen,x,h-.042,.111,.088,.036,.029)
    joint(forearm+i)
    const leather=keeper?hide:linen,palm=side*.22
    oval(leather,palm,.718,.103,.061,.082,.071,18,13)
    for(let j=-1.5;j<=1.5;j++)
      oval(leather,palm,.68,.103+.028*j,.052,keeper?.076:.058,.019)
    oval(leather,palm-side*.039,.72,.145,.028,.048,.024)
    loft([[.745,.059,.064,.091,palm],[.776,.052,.061,.086,palm]],keeper?0x563820:cord,12,null,true)
  }
  if(!keeper){
    joint(bag)
    // The striking face is flat. Give the willow a raised spine on
    // the reverse, a rounded toe and the splice entering at the shoulder.
    loft([[-.856,0,0],[-.852,.039,.021],[-.839,.053,.025],[-.293,.054,.025],
      [-.252,.049,.023],[-.227,.017,.016]],willow,20,(p,t)=>{
      p[2]=p[2]>0?Math.min(.018,2*p[2]):p[2]*(1.7-.9*Math.abs(Math.sin(t)))
    },true)
    for(const x of [-.033,-.012,.011,.032])
      line(tint(willow,.79),.001,[[x,-.838,.019],[x,-.554,.019],[x,-.277,.019]])
    loft([[-.447,0,0,-.039],[-.275,.023,.009,-.035],[-.221,.017,.017],[-.12,.015,.015]],0xbc8950,10,null,true)
    loft([[-.157,.017,.017],[.113,.017,.017],[.12,.021,.021],[.126,0,0]],0x4d3327,10,null,true)
  }
  return finish(()=>{})
}

export function cricketKit(){
  const {joint,oval,loft,finish}=sculpt(0)
  joint(parasol)
  oval(0x951d1b,0,0,0,.037,.037,.037,30,22)
  loft([[-.002,.0375,.0375],[.002,.0375,.0375]],cord,16,null,true)
  return [equipment(false),equipment(true),finish(()=>{})]
}
