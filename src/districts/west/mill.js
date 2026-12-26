import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {hippedRange} from '../../architecture/hipped.js'
import {tree} from '../../landscape/trees.js'
import {material} from '../../architecture/materials.js'
import {face,stack,gradedSill,pi,wall as boundary} from '../../architecture/range.js'
import {cartTrack} from './parkEndEagle.js'
import {retain} from '../../core/placement.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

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
  const source='POX0081074, POX0105912 (1907), Minn POX0106398 (1909), POX0106399 (1913), Taunt POX0105901 (1919), POX0105971 (1920)'
  function range(f,id,depth,eaves,rise,wall,hipped=false){
    return (hipped?hippedRange:streetRange)({id:'park-end/'+id,period:1907,source,
      inferred:'Plot divisions, heights, back lights, colours and shop fittings. Later views used for surviving fabric.',
      depth,eaves,wall,gableEnds:[-1],roof:{kind:hipped?'hipped':'pitched',rise,cover:slate}},f)
  }
  function light(f,id,x,y,width=1.13,height=1.62){
    f.opening({kind:'sash',id,x,y,width,height,lights:3,rows:4})
  }
  // Taunt, Curthoys fig.7. Two different ridge heights on Rewley Road.
  // The drip mould turns down clear of the outer mullions on the lower lights.
  function hotelBay(f,x,id){
    for(const y of [1.99,5.08]){
      const h=y<3?1.91:1.54
      f.opening({kind:'square',id:id+'-'+y,x,y,width:2.46,height:h,lights:3,bars:0,rows:2})
      if(y<3){
        f.box(x,3.12,.097,2.92,.135,.24,stone)
        for(const k of [-1,1])f.box(x+k*1.4,2.99,.097,.12,.32,.24,stone)
      }
    }
  }
  const main=plot(0,19.6),w=main.w
  const model=building(main,{id:'park-end/railway-hotel',period:1907,source,
    inferred:'Gable returns measured from the Rewley corner, lamp fitting, temporary sign and yard rooms estimated.',
    width:w,depth:8,eaves:6.71,base:-1.42,wall:render,roof:{kind:'pitched',rise:2.86,cover:slate}})
  main.box(facingDepth/2,(6.71-1.42)/2,-4,w-facingDepth,6.71+1.42,8-2*facingDepth,render)
  main.block(0,-4,w,8)
  main.gable(w/2-.094,6.71,-4,.193,2.86,8,render)
  const wings=[{width:w+.176,depth:8.162,z:-4,y:6.71,rise:2.86}]
  const end=face(main,-w/2,-4,-pi/2)
  gableFace(end,{width:8,base:-1.42,eaves:6.71,rise:2.86,wall:render})
  const inn=model.elevation('front',main,{skin:true})
  const rear=model.elevation('rear',face(main,0,-8,pi),{skin:true})
  const corner=model.elevation('left-gable',end,{width:8,top:9.57})
  const wing=face(main,-6.39,-8)
  wing.w=6.82
  const back=range(wing,'railway-wing',7.38,6.29,2.41,render)
  for(const [f,h,name] of [[corner,6.71,'HOTEL'],[back.ends[-1],6.29,'RAILWAY']]){
    hotelBay(f,0,'end')
    f.opening({id:'attic',x:0,y:h+1.26,width:.45,height:.74,kind:'fixed',lights:1,rows:2})
    inscription(f,{text:name,x:0,y:h-.031,z:.037,height:.527,advance:1.19,range:185,colour:'#9e8769'})
    f.course({y:.92,z:.012,height:1.84,depth:.036,material:material('render','#998473')})
  }
  for(const x of [-6.9,2.2,6.6])hotelBay(inn,x,'room-'+x)
  inn.course({y:.92,z:.012,height:1.84,depth:.036,material:material('render','#998473')})
  inn.door({id:'entrance',x:-2,width:1.73,height:2.42,paired:true,paint:'#324139',fanHeight:.46,fanlight:'square'})
  // Projecting iron sign cradle, visible edge-on down the street.
  const cradle=retain(inn,'inn-sign')
  for(const x of [-3.28,-.72]){
    cradle.beam(x,3.5,-.082,x,3.5,1.21,.057,iron)
    cradle.beam(x,3.91,-.082,x,3.5,1.16,.042,iron)
  }
  cradle.box(-2,3.316,1.21,2.707,.397,.112,iron)
  for(const y of [3.111,3.522])cradle.box(-2,y,1.21,2.778,.055,.172,iron)
  inn.sign('RAILWAY HOTEL',-2,3.316,1.271,2.664,.356,iron,trim)
  // The tall mullions above the entrance break the eaves. The
  // opposite gable has a separate, narrow two-light attic instead.
  inn.aperture({x:-2,width:4.54,base:3.72,top:6.71,part:'entrance-gable'})
  for(const [x,w,r] of [[-2,4.54,2.88],[6.6,4.14,2.54]]){
    const plane=face(main,x,0),base=x<0?3.72:6.71
    gableFace(plane,{width:w,base,eaves:6.71,rise:r,wall:render})
    const gable=model.elevation(x<0?'entrance-gable':'room-gable',plane,{width:w,base,top:6.71+r})
    for(const k of [-1,1])gable.beam(k*w/2,6.71,.083,0,6.82+r,.083,.128,iron)
    wings.push({x,z:-1.944,y:6.71,yaw:pi/2,width:4.112,depth:w+.076,rise:r})
    if(x>0)gable.opening({id:'loft',x:0,y:7.62,width:.78,height:1.11,kind:'fixed',lights:2,rows:2})
    else{
      gable.opening({id:'landing',x:0,y:5.57,width:2.61,height:3.016,kind:'square',lights:3,rows:4,bars:1})
      gable.box(0,3.895,.073,2.988,.132,.324,stone)
    }
  }
  roofPlanes(main,{wings,colour:slate,thickness:.103})
  for(const [a,b] of [[-w/2,-4.27],[.27,4.53],[8.67,w/2]]){
    inn.box((a+b)/2,6.587,.076,b-a,.178,.295,stone)
  }
  rear.box(0,6.576,.072,w,.211,.306,stone)
  for(let i=0;i<49;i++){
    const x=-9.6+i*.4
    if(Math.abs(x+2)>2.32&&Math.abs(x-6.6)>2.14)inn.box(x,6.43,.097,.127,.21,.24,stone)
  }
  const bracket=retain(inn,'railway-lamp')
  for(const x of [-4.17,.197]){
    bracket.box(x,3.217,.104,.097,6.52,.183,iron)
    bracket.box(x,6.461,.123,.215,.244,.235,iron)
  }
  bracket.beam(-.015,3.967,-.101,-.015,3.967,1.323,.074,iron)
  bracket.beam(-.015,4.378,-.101,-.015,3.967,1.18,.066,iron)
  bracket.cyl(-.015,3.61,1.237,.229,.152,.496,{gas:'#ecc483'},4)
  bracket.cyl(-.015,3.933,1.237,.054,.299,.154,iron,4)
  bracket.cyl(-.015,3.338,1.237,.171,.087,.081,iron,4)
  for(const x of [-7.43,-4.38,-1.26,1.97]){
    light(rear,'room-'+x,x,4.823)
    if(x===-4.38)rear.door({id:'yard',x,width:1.103,sill:gradedSill(rear,x,1.103),height:2.143,kind:'boarded',paint:'#504035'})
    else light(rear,'bar-'+x,x,1.72,1.23,1.669)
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
  for(const k of [-1,1]){
    light(tap.rear,'bed-'+k,k*1.829,4.829)
    if(k<0)light(tap.rear,'scullery',-1.829,1.693,1.177,1.337)
    else tap.rear.door({id:'yard',x:1.829,sill:gradedSill(tap.rear,1.829,1.06),width:1.06,height:2.022,paint:'#473c31'})
  }
  stack(tap.front,2.61,8.59,-5.8,3,red)

  // Minn POX0106398 looking west and Taunt in Curthoys fig.7.
  // A low gable abuts the tap, two more rise beyond the hoarding.
  // The interior of the long plot is still open before the garage.
  const low=plot(26.74,32.17)
  const shed=range(low,'railway-annexe',7.72,3.14,1.756,render)
  shed.front.door({id:'yard-door',x:.868,width:1.177,sill:gradedSill(shed.front,.868,1.177),
    height:2.171,kind:'boarded',paint:'#564234'})
  light(shed.front,'window',-1.286,1.686,1.174,1.374)
  shed.rear.opening({id:'fan',x:0,y:2.196,width:1.96,height:.886,kind:'fixed',lights:4,rows:2})
  const office=plot(32.17,38.83)
  const coach=face(office,0,-9.55)
  coach.w=office.w
  const stalls=range(coach,'railway-stalls',5.348,3.249,1.711,red)
  for(const x of [-1.601,1.601]){
    stalls.front.door({id:'stall-'+x,x,width:2.472,height:2.427,sill:gradedSill(stalls.front,x,2.472),
      paired:true,kind:'boarded',paint:'#564438'})
    stalls.front.box(x,2.816,.048,1.339,.272,.136,iron)
    for(const y of [2.76,2.871])stalls.front.box(x,y,.129,1.369,.062,.072,'#80553d')
  }
  const garden=plot(32.17,82),half=garden.w/2
  const way=-5.668
  cartTrack(garden,way,-.146,16.24,3.244)
  for(const [u,w] of [[-14.27,6.881],[3.74,7.52],[13.56,5.427]]){
    const end=face(garden,u+w/2,-11.2,pi/2)
    end.w=8.722
    const building=streetRange({id:'park-end/railway-yard-'+u,period:1907,source,
      inferred:'Gable positions and heights interpolated from the view over the billboards, service doors estimated.',
      depth:w,eaves:u>10?4.061:3.44,wall:u<0?red:render,gableEnds:[-1],roof:{kind:'pitched',rise:2.114,cover:slate}},end)
    const gable=building.ends[-1]
    gable.door({id:'wagon',x:0,width:2.491,sill:gradedSill(gable,0,2.491),height:2.618,paired:true,kind:'boarded',paint:'#42362c'})
    gable.opening({id:'vent',x:0,y:3.766,width:.883,height:.846,kind:'fixed',lights:2,rows:2})
    for(const k of [-1,0,1])
      building.front.opening({id:'stall-'+k,x:k*2.58,y:2.196,width:1.325,height:.966,kind:'fixed',lights:3,rows:2})
  }
  // Successive sheets are pasted only over part of the timber frame.
  // No tenant names or legible advertising can be read in the plate.
  for(const [left,right] of [[-half,way-1.683],[way+1.683,half-3.196]]){
    const u=(left+right)/2,w=right-left,n=Math.ceil(w/3.641)
    garden.box(u,.11,-.33,w,1.31,.43,red)
    garden.block(u,-.33,w,.43)
    garden.box(u,1.83,-.32,w,2.19,.16,'#533f30')
    garden.box(u,.789,-.282,w,.157,.383,stone)
    for(let j=0;j<n;j++){
      const x=left+w*(j+.5)/n,bay=w/n
      garden.box(x,1.84,-.216,bay-.13,1.97,.054,'#867a66')
      garden.box(x,2.98,-.32,bay,.12,.32,iron)
      garden.box(x-bay/2,1.808,-.176,.092,2.278,.133,'#4b3d30')
      const sheets=j%3===1?2:3
      for(let i=0;i<sheets;i++){
        const h=[1.723,1.24,.922,1.41][(j+i)%4]
        const t=x+(i+.5-sheets/2)*(bay-.192)/sheets
        garden.box(t,2.782-h/2,-.179,(bay-.27)/sheets,h,.034,['#ad9471','#8b6548','#b5a586','#675a47'][(j+2*i)%4])
      }
    }
  }
  for(const k of [-1,1]){
    const x=half-1.596+k*.794
    garden.box(x,.91,-.323,1.581,2.282,.145,'#554839')
    garden.block(x,-.323,1.581,.145)
    for(let j=-3;j<=3;j++)garden.box(x+j*.219,.966,-.241,.202,2.112,.06,'#685340')
    for(const y of [.362,1.767])garden.box(x,y,-.166,1.562,.118,.126,'#513f2e')
    garden.beam(x-k*.685,1.742,-.172,x+k*.677,.364,-.172,.115,'#513f2e')
  }
  for(const [u,v,h] of [[-8.84,-12,9],[21,-12,7]])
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
  // The valuation plate leaves a transverse service lane at the
  // short north returns. No subsequent garage roof across this lane.
  const backs=new Map([[82,4.22],[88.7,6.11],[94.1,5.11],[104,6.34],
    [109.6,3.17],[116.8,6.17],[127.2,4.916],[133,4.813],[138.2,2.44]])
  cartTrack(plot(114.5,116.8),0,-.327,18.34,2.212)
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
    const length=backs.get(a)
    if(length){
      const width=w*.434,plane=face(f,w/2-width,-d-length/2,-pi/2)
      plane.w=length
      const kitchen=range(plane,'north-yard-'+a,width,3.041,width*.439,red)
      const x=length>4?length*.22:0
      kitchen.front.door({id:'kitchen',x,width:.903,sill:gradedSill(kitchen.front,x,.903),height:2.011,kind:'boarded',paint:'#46372d'})
      if(x)light(kitchen.front,'work',-x,1.67,1.028,1.311)
      kitchen.ends[-1].opening({id:'end',x:0,y:1.758,width:1.171,height:1.342,kind:'casement',lights:2,rows:3})
      kitchen.front.box(0,3.02,.117,length,.136,.216,iron)
      if(length>5)stack(kitchen.front,-length/2+.683,3.873,-width/2,2,red)
      boundary(...f.survey(-w/2+.154,-d),...f.survey(-w/2+.154,-d-length+.11),1.617,red)
    }else light(rear,'kitchen',-1.04,1.65,1.26,1.49)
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
