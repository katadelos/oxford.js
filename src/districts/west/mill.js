import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {hippedRange} from '../../architecture/hipped.js'
import {placed} from '../../core/placement.js'
import {narrowboat,moor} from '../../water/narrowboat.js'
import {basin,berth,canalLevel} from '../../water/valley.js'
import {site} from '../../core/site.js'
import {tree} from '../../landscape/trees.js'
import {masonry,material} from '../../architecture/materials.js'
import {face,sash,pitch,stack} from '../../architecture/range.js'
const stone='#b6a589',trim='#decbab',iron='#353633',slate='#514f50',brick='#96563e',glass='#324042'
// Coordinates in a frontage frame, +v into the plot.
function frontage(s,x,z,bearing){
  const c=Math.cos(bearing),t=Math.sin(bearing)
  const point=(u,v)=>[x+u*c-v*t,z+u*t+v*c]
  const box=(u,y,v,w,h,d,col,a=0,rz=0,rx=0)=>{
    const [X,Z]=point(u,v)
    s.box(X,y,Z,w,h,d,col,a-bearing,rz,rx)
  }
  function body(u,v,w,h,d,col,style='ashlar'){
    const [X,Z]=point(u,v)
    masonry(s,X,h/2-.42,Z,w,h+.84,d,col,-bearing,style)
    s.footprint(X,Z,w,d,-bearing)
    s.obstacle(X,Z,w,d,-bearing)
  }
  function cylinder(u,y,v,...args){
    const [X,Z]=point(u,v)
    s.cyl(X,y,Z,...args)
  }
  function prism(u,y,v,w,h,d,col,angle=0){
    const [X,Z]=point(u,v)
    s.gable(X,y,Z,w,h,d,col,angle-bearing)
  }
  return {builder:s,bearing,point,box,body,cylinder,prism}
}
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

// Oxford Archaeology, Worcester Street Car Park (2008), figs 8–10 and
// 21–22. The 1900 OS retains the Goods Wharf basin missing on later maps.
// All points in this section are BNG metres relative to E451000 N206500.
export function wharf(s){
  const timber='#604a36',coping='#c4bba8',coal='#343334'
  const {box,cyl,block}=s
  function span(x,z,X,Z){
    const length=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x)
    return {...frontage(s,(x+X)/2,(z+Z)/2,a),length}
  }
  function bank(points,h){
    for(let i=1;i<points.length;i++){
      const f=span(...points[i-1],...points[i])
      f.box(0,h/2,0,f.length+.18,h,.51,h>1?'#988871':'#857967')
      f.box(0,h+.065,0,f.length+.2,.13,.63,coping)
      const n=Math.ceil(f.length/1.6)
      for(let j=0;j<n;j++){
        const u=f.length*((j+.5)/n-.5)
        f.box(u,h+.14,0,f.length/n-.034,.056,.61,j%3?stone:trim)
        if(h>1)block(...f.point(u,0),f.length/n,.54)
      }
    }
  }
  // Berths widened at the Y junction north of Worcester Street bridge.
  function channel(points,width){
    for(let i=1;i<points.length;i++){
      const f=span(...points[i-1],...points[i])
      s.footprints.push([f.point(-f.length/2,-width/2),f.point(f.length/2,-width/2),
        f.point(f.length/2,width/2),f.point(-f.length/2,width/2)])
      for(let j=1;j<f.length;j+=2){
        const u=j-f.length/2
        // Leave a clear path over the canal at Bridge 245.
        const [x,z]=f.point(u,0)
        if(Math.abs(x+103+.74*(z-206))<7&&Math.abs(z-206)<12)continue
        for(let v=1-width/2;v<width/2;v+=2)block(...f.point(u,v),2,2,false)
      }
    }
  }
  channel(basin,10)
  channel(berth,8)
  bank([[-149,162],[-139,181],[-106,210],[-90,220],[-61,231],[-30,238],[4.5,250],[7.5,240],[-28,228],[-59,221],[-86,210],[-100,202],[-124,182],[-117,182],[-102,179]],.37)
  bank([[-102,171],[-119,174],[-131,174],[-140,158]],.37)
  // New Road boundary wall, the merchant yards and rear of George Street Mews.
  bank([[-100,225],[-79,231],[-50,242],[-12,260],[24,279],[38,287]],2.15)
  bank([[-51,203],[-11,209],[18,218],[40,230]],2.48)
  bank([[50,247],[62,256],[69,267],[74,282],[81,304]],2.25)
  bank([[56,298],[70,306]],1.84)

  // Canal-side warehouses. Loading doors occupy both floors. The post-1900
  // warehouse adjoining the north side of Bridge 245 is absent.
  function store(x,z,w,d,a,h,bays){
    const f=frontage(s.level(x,z),x,z,a)
    f.body(0,0,w,h,d,'#aa7857','brick')
    // Goods Wharf. The western gable stands on the end wall of the berth.
    if(x===-92)f.box(-w/2+2.5,-1.42,0,5,1.56,d+.08,'#776959')
    for(const k of [-1,1]){
      f.prism(k*(w/2-.14),h,0,.28,d*.258,d,brick)
      f.box(0,h+d*.129,k*d/4,w+.49,.21,d*.58,slate,0,0,k*.477)
      f.box(0,h,k*d/2,w+.42,.22,.36,iron)
      for(let j=0;j<bays;j++){
        const u=((j+.5)/bays-.5)*w,v=k*d/2
        for(let l=0;l<2;l++){
          const y=(l+.5)*h/2
          if(j===1||j===bays-2){
            f.box(u,y,v,2.33,h*.49,.24,'#48392d')
            for(let p=-4;p<=4;p++)f.box(u+p*.24,y,v+k*.17,.22,h*.47,.09,timber)
            for(const t of [-1,1])f.box(u,y+t*h*.16,v+k*.23,2.18,.1,.072,iron)
          }else{
            f.box(u,y,v,1.36,1.64,.18,glass)
            for(let p=-1;p<=1;p++)f.box(u+p*.35,y,v+k*.12,.053,1.65,.07,iron)
            for(const t of [-1,1])f.box(u,y+t*.31,v+k*.12,1.36,.059,.07,iron)
            f.box(u,y-.86,v,1.56,.16,.44,trim)
          }
        }
      }
    }
    f.box(0,h+.258*d,0,w+.42,.2,.31,'#75655d')
  }
  // Warehouses west of Tidmarsh Lane. Leave the crossing clear at both ends.
  store(-125.8,257,27,11,1.11,9.4,8)
  store(-101.8,310,47,14,1.14,8.8,13)
  store(-121.1,278,24,8,-.39,6.1,6)
  store(-77,207.7,18,7.4,.389,7.3,6)
  store(-92,174,24,12,-.19,8.1,7)
  store(-120,158.8,29,7,-.17,6.82,8)
  store(-151.8,177,20,7,1.29,7.3,5)
  store(-143.7,201,26,7,1.24,7.1,7)
  store(-129.4,217,16,7,.29,6.33,5)
  // Terraced houses bounding the wharf on the north, with garden divisions.
  for(let i=0;i<10;i++){
    const x=-46+i*5.75,z=195.4+i*.93,h=5.9+i%3*.46
    const f=frontage(s.level(x,z),x,z,.16)
    f.body(0,0,5.73,h,8.4,i%3?'#ab6747':'#b99168','brick')
    for(const k of [-1,1]){
      f.box(0,h+1.09,k*2.1,5.76,.2,4.92,slate,0,0,k*.477)
      for(const u of [-1.3,1.3])for(const y of [1.69,4.47]){
        if(u<0&&y<2){
          f.box(u,1.22,k*4.2,1.35,2.44,.29,timber)
          f.box(u,2.15,k*4.36,1.13,.36,.09,glass)
        }else{
          f.box(u,y,k*4.2,1.27,1.58,.29,stone)
          f.box(u,y,k*4.35,1.08,1.42,.08,glass)
          f.box(u,y,k*4.41,.05,1.42,.055,trim)
          f.box(u,y,k*4.41,1.08,.07,.055,trim)
        }
      }
    }
    f.box(2.34,h+2,0,.89,2.43,1.08,brick)
    f.box(2.8,.68,5.77,.14,1.36,3.14,timber)
  }
  // Coal staithes and stacks of timber face onto the open cart way.
  for(const [x,z,a,n] of [[-62,214,.32,2],[-32,217,.19,4],[2,227,.25,4],[25,245,.42,3],[-22,249,.42,2]]){
    const f=frontage(s,x,z,a)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*4.2
      f.box(u,.86,-1.98,4.24,1.72,.24,timber)
      for(const k of [-1,1]){
        f.box(u+k*2.06,.85,0,.13,1.7,4.1,timber)
        f.box(u+k*2.06,1.01,1.93,.23,2.02,.23,iron)
      }
      block(...f.point(u,0),4.1,4)
      f.box(u,.47,0,3.95,.92,3.82,coal)
      for(let j=0;j<36;j++){
        const du=(j%6-2.5)*.58,dv=(Math.floor(j/6)-2.5)*.6
        const y=1.85-.42*Math.hypot(du,dv)+((j*7+i)%11)*.029
        f.box(u+du,y,dv,.82,.76,.85,['#343435','#373436','#292828'][j%3],j*.74,j*.42,j*.67)
      }
    }
  }
  for(let j=0;j<9;j++)box(38,.21+j*.19,260,10-j*.12,.17,2.24,j%2?'#916847':'#b88858',-.43)
  block(38,260,10,4)
  // Weighbridge and small brick office beside the New Road entrance.
  const scales=frontage(s.level(48,281),48,281,.48)
  scales.body(-5,0,4.4,3.43,4.1,brick,'brick')
  for(const k of [-1,1])scales.box(-5,3.96,k,4.85,.19,2.53,slate,0,0,.48*k)
  scales.box(-5,2,2.09,2.94,1.42,.16,glass)
  for(let i=-2;i<=2;i++)scales.box(-5+i*.53,2,2.2,.07,1.42,.07,trim)
  scales.box(0,.1,0,3.1,.18,6.5,iron)
  for(let i=-8;i<=8;i++)scales.box(0,.21,i*.36,2.89,.065,.32,'#63584a')
  for(const x of [41,54]){
    const z=288+(x-41)*.55
    box(x,1.47,z,.95,2.94,.95,stone)
    box(x,3,z,1.21,.24,1.21,trim)
    block(x,z,.95,.95)
  }
  // Moor against the north bank as in the 1901 photograph (fig. 21).
  const base=s.level(-6.89,236.96),boat=placed(base,-6.89,236.96,-.3303,canalLevel-base.height)
  narrowboat(boat,'#854438',true)
  moor(boat,-1.58)
  for(const [x,z] of [[-90,210],[-51,222],[-28,227],[-8,234],[6,238]]){
    cyl(x,.69,z,.15,.21,.82,iron)
    cyl(x,1.09,z,.28,.28,.12,iron)
  }
}
