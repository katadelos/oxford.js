import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {hippedRange} from '../../architecture/hipped.js'
import {tree} from '../../landscape/trees.js'
import {material} from '../../architecture/materials.js'
import {face,stack} from '../../architecture/range.js'

const stone='#b6a589',trim='#decbab',iron='#353633',slate='#514f50',brick='#96563e'

// 1910 valuation plate POX0081074 and the earlier OS in Curthoys p.162.
// Keep the island before the garage redevelopments. Stations in metres
// east of the Railway Hotel corner, measured along the north building line.
export function parkEnd(s){
  const render=material('render','#cfc4ae'),red=material('brick',brick)
  // The kerb bends away at the garden. Set the shop walls behind the
  // full north flag widths in thomasSurvey, including the display cases.
  const line=[[-328.3,238.6],[-307.8,237.4],[-301.56,237.2],[-246.3,232.04],[-213.8,229.64],[-174,226.27]]
  function point(u){
    const a=u-328.3,i=line.findIndex(([x])=>a<x),[x,z]=line[i-1],[X,Z]=line[i]
    return [a,z+(a-x)*(Z-z)/(X-x)]
  }
  function plot(a,b){
    const [x,z]=point(a),[X,Z]=point(b),u=(x+X)/2,v=(z+Z)/2
    const f=face(s.level(u,v),u,v,-Math.atan2(Z-z,X-x))
    f.w=Math.hypot(X-x,Z-z)
    return f
  }
  const source='POX0081074, Minn POX0106398 (1909), POX0106399 (1913), Taunt POX0105901 (1919), POX0105971 (1920)'
  function range(f,id,depth,eaves,rise,wall,hipped=false){
    return (hipped?hippedRange:streetRange)({id:'park-end/'+id,period:1910,source,
      inferred:'Plot divisions, heights, back lights, colours and shop fittings. Later views used for surviving fabric.',
      depth,eaves,wall,gableEnds:[-1],roof:{kind:hipped?'hipped':'pitched',rise,cover:slate}},f)
  }
  function light(f,id,x,y,width=1.13,height=1.62){
    f.opening({kind:'sash',id,x,y,width,height,lights:3,rows:4})
  }
  // Taunt, Curthoys fig.7. Two different ridge heights on Rewley Road.
  // The drip mould turns down clear of the outer mullions on the lower lights.
  function hotelBay(f,x,id,door=false){
    for(const y of [1.99,5.08]){
      if(door&&y<3)continue
      const h=y<3?1.91:1.54
      f.opening({kind:'square',id:id+'-'+y,x,y,width:2.46,height:h,lights:3,bars:0,rows:2})
      if(y<3){
        f.box(x,3.12,.097,2.92,.135,.24,stone)
        for(const k of [-1,1])f.box(x+k*1.4,2.99,.097,.12,.32,.24,stone)
      }
    }
  }
  const main=plot(0,19.6),hotel=range(main,'railway-hotel',8,6.71,2.86,render)
  const wing=face(main,-6.39,-8)
  wing.w=6.82
  const back=range(wing,'railway-wing',7.38,6.29,2.41,render)
  for(const [f,h,name] of [[hotel.ends[-1],6.71,'HOTEL'],[back.ends[-1],6.29,'RAILWAY']]){
    hotelBay(f,0,'end')
    f.opening({id:'attic',x:0,y:h+1.26,width:.45,height:.74,kind:'fixed',lights:1,rows:2})
    f.sign(name,0,h+.12,.13,name==='HOTEL'?4.1:5.54,.62,'#cfc4ae',iron)
    f.course({y:.92,z:.012,height:1.84,depth:.036,material:material('render','#998473')})
  }
  const inn=hotel.front
  for(const x of [-6.9,-2,2.2,6.6])hotelBay(inn,x,'room-'+x,x===-2)
  inn.course({y:.92,z:.012,height:1.84,depth:.036,material:material('render','#998473')})
  inn.door({id:'entrance',x:-2,width:1.73,height:2.42,paired:true,paint:'#324139',fanHeight:.46,fanlight:'square'})
  // Projecting iron sign cradle, visible edge-on down the street.
  for(const x of [-3.28,-.72]){
    inn.beam(x,3.5,.04,x,3.5,1.21,.057,iron)
    inn.beam(x,3.91,.04,x,3.5,1.16,.042,iron)
  }
  inn.sign('RAILWAY HOTEL',-2,3.34,1.19,2.68,.36,iron,trim)
  for(const [x,w,r] of [[-2,4.54,2.88],[6.6,4.14,2.54]]){
    const gable=crossGable(inn,'gable-'+x,{x,width:w,eaves:6.71,rise:r,depth:4,wall:render,cover:slate,coping:iron})
    if(x>0)gable.opening({id:'loft',x:0,y:7.62,width:.78,height:1.11,kind:'fixed',lights:2,rows:2})
  }
  for(let i=0;i<49;i++){
    const x=-9.6+i*.4
    if(Math.abs(x+2)>2.32&&Math.abs(x-6.6)>2.14)inn.box(x,6.43,.097,.127,.21,.24,stone)
  }
  stack(inn,-4.86,9.42,-4,4,red)
  stack(back.front,1.68,8.63,-3.69,3,red)
  // The much taller, two-bay brick house in fig.7 stands between the
  // inn and the Hythe Bridge group. Its rear depth and trade are uncertain.
  const returnFront=face(wing,-wing.w/2,-9.55,-Math.PI/2)
  returnFront.w=4.34
  const house=range(returnFront,'rewley-house',8.13,11.73,2.16,material('brick','#794534'))
  for(const x of [-1.04,1.04]){
    for(const [i,y] of [4.52,7.49,10.36].entries()){
      light(house.front,'sash-'+i+'-'+x,x,y,1.09,i===2?1.34:1.8)
      house.front.box(x,y+(i===2?.78:1.01),.05,1.37,.19,.17,stone)
      light(house.rear,'back-'+i+'-'+x,x,y,.92,1.37)
    }
  }
  house.front.opening({kind:'fixed',id:'display',x:-1.04,y:1.62,width:1.66,height:2.19,lights:3,rows:3})
  house.front.door({id:'entry',x:.98,width:1.12,height:2.18,fanHeight:.56,fanlight:'square',paint:'#392f28'})
  for(const y of [3.07,9.37,11.68])house.front.box(0,y,.09,4.38,.16,.26,stone)
  stack(house.front,1.12,13.86,-4,4,red)
  const tap=range(plot(19.6,26.74),'railway-tap',11.6,6.36,2.46,render)
  for(const x of [-1.84,1.84]){
    light(tap.front,'upper-'+x,x,4.87)
    light(tap.front,'bar-'+x,x,1.76,1.38,1.94)
  }
  tap.front.door({id:'tap',width:1.12,height:2.24,paint:'#57342a',fanHeight:.39,fanlight:'square'})
  stack(tap.front,2.61,8.59,-5.8,3,red)

  // Minn 7/33. Bill boards on a low brick footing, a break and a
  // timber gate beside the two-storey public house. No inferred text.
  const garden=plot(26.74,82)
  garden.box(0,.035,-9,garden.w,.062,18,'#83845a')
  for(const [left,right] of [[-garden.w/2,-4.5],[-1.5,24.4]]){
    const u=(left+right)/2,w=right-left,n=Math.ceil(w/3.7)
    garden.box(u,.11,-.33,w,1.31,.43,red)
    garden.block(u,-.33,w,.43)
    garden.box(u,1.83,-.32,w,2.19,.16,'#533f30')
    for(let j=0;j<n;j++){
      const x=left+w*(j+.5)/n
      garden.box(x,1.84,-.216,w/n-.13,1.97,.054,'#867a66')
      garden.box(x,2.98,-.32,w/n,.12,.32,iron)
    }
  }
  garden.box(26,.8,-.32,3.2,2.08,.16,'#554839')
  garden.block(26,-.32,3.2,.16)
  for(const [u,v,h] of [[-21,-8,9],[-9,-12,13],[1,-9,8],[16,-8,11],[24,-13,9]])
    tree(s,...garden.survey(u,v),h,1897)

  // Preserve the alley between the two short ranges. The three sashes
  // above the bridge shop and its bare hipped return show in Minn 1913.
  // Figures are frontage stations, not street numbers. Trades indicative
  // of the pre-redevelopment row in Curthoys fig.16, not tenant attributions.
  const fronts=[
    [82,88.7,10.4,6.47,render,1,'pub'],
    [88.7,94.1,8.3,8.98,red,2,'rooms'],
    [94.1,99.3,9.2,9.31,red,2,'rooms'],
    [99.3,104,10,6.85,render,2,'antiques'],
    [104,109.6,10.1,9.26,red,2,'rooms'],
    [109.6,114.5,11.2,6.7,red,2,'boots'],
    [116.8,122.5,9,6.36,red,2,'fish'],
    [122.5,127.2,9.4,6.4,red,2,'rooms'],
    [127.2,133,10.2,7.34,red,2,'confectioner'],
    [133,138.2,11,7.24,material('brick','#a56144'),2,'beer'],
    [138.2,143,8.2,6.32,red,2,'confectioner'],
    [143,153.4,9.1,6.85,render,3,'bridge']
  ]
  for(const [a,b,d,h,wall,n,use] of fronts){
    const f=plot(a,b),bridge=use==='bridge',w=f.w
    const {front,rear}=range(f,'north-'+a,d,h,d*.247,wall,bridge)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      light(front,'upper-'+j,x,h-1.49,1.12,bridge?2.04:1.63)
      light(rear,'yard-'+j,-x,h-1.53,.94,1.41)
      if(h>8){
        light(front,'first-'+j,x,h-4.17,1.21,1.78)
        light(rear,'back-'+j,-x,h-4.17)
      }
    }
    rear.door({id:'service',x:1.14,width:.96,height:2.03,kind:'boarded',paint:'#554637'})
    light(rear,'kitchen',-1.04,1.65,1.26,1.49)
    if(use==='rooms'){
      front.door({id:'lodgings',x:1.29,width:1.06,height:2.24,fanHeight:.44,fanlight:'square',paint:'#383e37'})
      light(front,'parlour',-.91,1.83,1.47,1.96)
    }else{
      const tint=use==='pub'?'#493128':bridge?'#35413b':a===109.6?'#403a32':'#4c3831'
      front.shop({id:'case',tint,entry:bridge?.26:a===82?1:-1,
        trade:bridge?'cigars':use,return:bridge?'square':'splay',
        awning:[109.6,127.2,138.2].includes(a),awningTint:'#b4a680'})
    }
    const x=w/2-.28
    front.cyl(x,h/2,.12,.051,.068,h,iron,7)
    front.box(0,h,.13,w,.134,.22,iron)
    const flue=bridge?1.81:w/2-.88
    stack(front,flue,h+d*.247-.16,-d/2,bridge?2:h>8?4:3,red)
  }
}
