import {shopCase,shoulder} from '../../architecture/shopCase.js'
import {castEaves,drip,pastedBill,strapPair,shopPier} from '../../architecture/industrialCourt.js'
import {timber,brace} from '../../architecture/craft/timber.js'
import {groundLevel,brickHead} from '../../architecture/range.js'
import {pipeSocket,pipeShoe} from '../../architecture/roofs/eavesIron.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {building} from '../../architecture/building.js'
import {facingDepth} from '../../core/facade.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {gableFace} from '../../architecture/gable.js'
import {rangeRoof} from '../../architecture/hipped.js'
import {tree} from '../../landscape/trees.js'
import {material} from '../../architecture/materials.js'
import {face,stack,gradedSill,pi,wall as boundary} from '../../architecture/range.js'
import {cartTrack} from './parkEndEagle.js'
import {retain} from '../../core/placement.js'
import {inscription} from '../../architecture/ornament/sculpture.js'

const stone='#b6a589',trim='#decbab',iron='#353633',slate='#514f50',brick='#96563e'

// POX0106399 and POX0105971. Count from the bridge: three lights
// on the near side of the set-in doorway, three under the striped
// blind, a shallow stop and then the neighbouring bay. The diagonal
// stay meets the angle of the blind. Backdate the 1920 plate to the
// fabric visible in 1913, without taking the later tenant's lettering.
function bridgeCase(front,w){
  const tint='#4b4133',a=w/2-.18
  const {f,pier,entry,head,light,blind}=shopCase(front,'case',0,w,
    {top:3.586,rail:2.939,tint,depth:.668,lining:'#594c36'})
  for(const x of [-w/2+.093,w/2-.093])pier(x,.181)
  head(-w/2,w/2,'','#544637')
  entry(-.297,1.108,{height:2.349})
  light(1.108,a,[2.537,3.873],{left:.121,trade:'cigars',shelves:[.705,1.274],
    sill:.651,bar:.079,transom:2.334,steps:1,frame:'#907358'})
  light(-a,-.297,[-3.481,-1.937],{right:.217,trade:'tea',shelves:[.692,1.254,1.862],
    sill:.651,bar:.06,transom:2.334,steps:1,frame:'#907358'})
  blind(-a,-.383,'#9f7859',true,2.417)
  f.beam(-.517,5.623,.041,-.517,2.557,2.418,.037,iron)
  for(const y of [5.553,5.721])f.box(-.517,y,.051,.148,.061,.109,iron)
  for(const k of [-1,1]){
    const x=.407+k*.671
    f.box(x,1.574,.199,.073,2.931,.128,tint)
    f.box(x,2.867,.441,.124,.107,.612,tint)
    for(let i=0;i<3;i++)f.cyl(x,2.755-i*.029,.251,.052,.041,.026,tint,12)
  }
}

// Widths of canvas and case divisions from the two westward obliques.
// Shallow windows on either side of the alley, then the two different
// blinds. Exact joinery, stock and handing behind the canvas inferred.
function parkCases(front,w,station){
  if(station===143)return bridgeCase(front,w)
  const tint=new Map([[99.3,'#674436'],[109.6,'#413932'],[116.8,'#39443c'],
    [127.2,'#683530'],[133,'#394534'],[138.2,'#705234']]).get(station)
  const a=w/2-.219
  const {f,plane,light,head,entry,pier,blind}=shopCase(front,'case',0,w,
    {tint,top:station===116.8?3.311:3.539,rail:station===116.8?2.784:2.936})
  head(-w/2,w/2,'')
  for(const k of [-1,1])pier(k*(w/2-.113),.214)
  switch(station){
    case 99.3:
      light(-a,.879,[-1.119,-.165],{transom:2.214,steps:3,trade:'antiques',shelves:[.682],spacing:.902})
      entry(.879,a,{fan:'diagonal'})
      break
    case 109.6:
      entry(-a,-1.069,{height:2.241})
      light(-1.069,a,[.584],{transom:2.47,left:.195,trade:'boots',shelves:[.697,1.089,1.521]})
      blind(-1.084,a,'#bead86',false,2.36)
      break
    case 116.8:
      light(-a,-.582,[-1.586],{bar:.092,sill:.521,trade:'fish',shelves:[.549],spacing:.654})
      entry(-.582,.582,{height:2.218})
      light(.582,a,[1.642],{bar:.092,sill:.521,trade:'fish',shelves:[.549],spacing:.654})
      break
    case 127.2:
      entry(-a,-1.382,{fan:'festoon',height:2.228})
      light(-1.382,a,[.239,1.469],{transom:2.53,steps:4,left:.214,bar:.047,
        trade:'confectioner',shelves:[.707,1.257,1.837]})
      blind(-1.357,a,'#835449',false,2.16)
      break
    case 133:
      entry(-.847,.399,{fan:'festoon',height:2.154})
      light(-a,-.847,[],{right:.174,trade:'beer',shelves:[.683,1.223]})
      light(.399,a,[],{left:.174,trade:'beer',shelves:[.683,1.223]})
      shoulder(f,-a,-1.021,2.772,.663,stone,.463,.383)
      shoulder(f,.573,a,2.772,.663,stone,.463,.671)
      for(const k of [-1,1])shopPier(plane,k*(w/2-.115),tint)
      break
    case 138.2:
      light(-a,.901,[-1.103,-.117],{sill:.697,transom:2.434,steps:2,
        trade:'confectioner',shelves:[.722,1.329]})
      entry(.901,a,{fan:'square',height:2.246})
      blind(-a,.842,'#ae9a77',false,1.946)
  }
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
  const source='POX0081074, POX0105912 (1907), Minn POX0106398 (1909), POX0106399 (1913), Taunt POX0105901 (1919), POX0105971 (1920)'
  function range(f,id,depth,eaves,rise,wall,hipped=false){
    return streetRange({id:'park-end/'+id,period:1907,source,
      inferred:'Plot divisions, heights, back lights, colours and shop fittings. Later views used for surviving fabric.',
      depth,eaves,wall,gableEnds:[-1],roof:rangeRoof(rise,slate,hipped)},f)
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
        drip(f,x,3.174,.197,2.873,stone)
        for(const k of [-1,1]){
          f.box(x+k*1.4,2.99,.097,.12,.32,.24,stone)
          f.box(x+k*1.4,2.83,.133,.159,.064,.228,stone)
        }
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
    cradle.box(x,3.674,.039,.179,.618,.078,iron)
    for(const y of [3.429,3.889])for(const k of [-1,1])
      cradle.cyl(x+.055*k,y,.087,.012,.015,.038,stone,6,0,pi/2)
    for(let j=0;j<4;j++){
      const z=.184+j*.221,r=.14-j*.029
      for(let i=0;i<18;i++){
        const a=i*pi/9,b=a+pi/9
        cradle.beam(x,3.523+r+r*Math.cos(a),z+r*Math.sin(a),
          x,3.523+r+r*Math.cos(b),z+r*Math.sin(b),.013,iron)
      }
    }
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
    const verge=retain(gable,'barge',380)
    for(const k of [-1,1]){
      timber(gable,[k*w/2,6.683,.094],[0,6.789+r,.094],
        {width:.179,depth:.066,chamfer:.009,stop:.053,colour:material('wood','#514134')})
      verge.beam(k*w/2,6.766,.097,0,6.873+r,.097,.041,trim)
      for(let j=1;j<9;j++){
        const t=j/9
        verge.cyl(k*w*(1-t)/2,6.683+(r+.106)*t,.132,.009,.011,.016,iron,8,0,pi/2)
      }
    }
    verge.box(0,6.798+r,.098,.094,.446,.096,iron)
    verge.cyl(0,7.076+r,.098,.019,.078,.182,stone,10)
    verge.ball(0,7.199+r,.098,.041,.062,.041,stone)
    wings.push({x,z:-1.944,y:6.71,yaw:pi/2,width:4.112,depth:w+.076,rise:r})
    if(x>0)gable.opening({id:'loft',x:0,y:7.62,width:.78,height:1.11,kind:'fixed',lights:2,rows:2})
    else{
      gable.opening({id:'landing',x:0,y:5.57,width:2.61,height:3.016,kind:'square',lights:3,rows:4,bars:1})
      drip(gable,0,7.186,.095,2.878,stone)
      for(const t of [-1,1])gable.box(t*1.422,7.058,.095,.109,.255,.128,stone)
    }
  }
  roofPlanes(main,{wings,colour:slate,thickness:.103})
  for(const [a,b] of [[-w/2,-4.27],[.27,4.53],[8.67,w/2]]){
    inn.box((a+b)/2,6.587,.076,b-a,.178,.295,stone)
    drip(inn,(a+b)/2,6.61,.194,b-a-.154,stone)
  }
  rear.box(0,6.576,.072,w,.211,.306,stone)
  for(let i=0;i<49;i++){
    const x=-9.6+i*.4
    if(Math.abs(x+2)>2.32&&Math.abs(x-6.6)>2.14)inn.box(x,6.43,.097,.127,.21,.24,stone)
  }
  const bracket=retain(inn,'railway-lamp')
  for(const x of [-4.17,.197]){
    const foot=groundLevel(inn,x)+.212
    bracket.cyl(x,(foot+6.412)/2,.123,.047,.047,6.412-foot,iron,18)
    for(let i=0;i<5;i++)pipeSocket(bracket,x,foot+i*(6.324-foot)/4,.123,.047,iron)
    pipeShoe(bracket,x,foot,.123,.047,iron)
    bracket.cyl(x,6.396,.123,.143,.047,.161,iron,4,0,0,pi/4)
    for(const y of [6.47,6.557])bracket.box(x,y,.123,.264,.027,.239,iron)
    bracket.box(x,6.51,.123,.216,.084,.218,iron)
  }
  bracket.beam(-.015,3.967,-.101,-.015,3.967,1.323,.074,iron)
  bracket.beam(-.015,4.378,-.101,-.015,3.967,1.18,.066,iron)
  bracket.cyl(-.015,3.61,1.237,.229,.152,.496,{gas:'#ecc483'},4)
  bracket.cyl(-.015,3.933,1.237,.054,.299,.154,iron,4)
  bracket.cyl(-.015,3.338,1.237,.171,.087,.081,iron,4)
  for(let i=0;i<4;i++){
    const a=i*pi/2
    bracket.beam(-.015+.151*Math.cos(a),3.361,1.237+.151*Math.sin(a),
      -.015+.233*Math.cos(a),3.866,1.237+.233*Math.sin(a),.023,iron)
  }
  bracket.cyl(-.015,3.876,1.237,.25,.25,.036,iron,4)
  bracket.cyl(-.015,4.038,1.237,.065,.051,.139,iron,12)
  castEaves(rear,-9.391,6.684,w,groundLevel(rear,-9.391),0,.268)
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
  castEaves(stalls.front,.041,3.23)
  castEaves(shed.front,-2.461,3.134)
  castEaves(tap.front,3.211,6.319)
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
    const lip=u>10?4.022:3.411
    castEaves(building.front,4.117,lip)
    castEaves(building.rear,-4.117,lip)
    // A sloping hood for the seller's wagon doors. Slot each
    // bearer into the hanging post clear of the double leaf.
    for(const k of [-1,1]){
      const x=k*1.392
      timber(gable,[x,2.21,.083],[x,3.123,.083],{width:.122,depth:.113,chamfer:.011})
      timber(gable,[x,3.073,.035],[x,2.934,.942],{width:.128,depth:.119,chamfer:.01})
      brace(gable,[x,2.372,.084],[x,2.741,.188],[x,2.949,.704],{width:.088,depth:.087})
    }
    const hood=retain(gable,'wagon-hood')
    for(let i=-8;i<=8;i++)hood.box(i*.187,3.089,.492,.184,.049,1.059,'#744d38',0,0,.152)
    hood.box(0,3.142,.492,3.237,.053,1.069,slate,0,0,.152)
    hood.box(0,3.193,.029,3.292,.131,.089,iron)
    hood.box(0,3.036,1.007,3.261,.075,.047,iron)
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
      const board=retain(garden,'bill-board')
      const laths=Math.ceil((bay-.053)/.217),step=(bay-.053)/laths
      for(let m=0;m<laths;m++)
        board.box(x+step*(m+.5-laths/2),1.863,-.227,step-.004,1.985,.041,'#89765e')
      board.box(x,2.98,-.32,bay,.12,.32,iron)
      board.box(x,2.924,-.184,bay,.047,.112,stone)
      for(const u of [x-bay/2,x+bay/2]){
        if(u>x&&j<n-1)continue
        board.box(u,1.838,-.274,.118,2.22,.321,'#544130')
        for(const h of [1.016,2.81]){
          board.box(u,h,-.101,.109,.142,.016,iron)
          for(const m of [-1,1])board.cyl(u,h+m*.046,-.088,.009,.011,.014,stone,6,0,pi/2)
        }
      }
      for(const h of [1.115,2.714])
        board.box(x,h,-.453,bay,.132,.128,'#68523e')
      timber(garden,[x-bay/2+.067,1.181,-.443],[x+bay/2-.067,2.648,-.443],
        {width:.128,depth:.094,chamfer:.005})
      const sheets=j%3===1?2:3,slot=(bay-.199)/sheets
      for(let i=0;i<sheets;i++){
        const h=[1.723,1.24,.922,1.41][(j+i)%4]
        const t=x+slot*(i+.5-sheets/2)
        pastedBill(garden,t,2.782-h/2,-.207,slot-.037,h,(j*2+i)%5)
        if(h<1)pastedBill(garden,t,1.397,-.207,slot-.114,.798,(j+1)%5)
      }
    }
  }
  strapPair(garden,half-1.596,1.064,-.098,3.165,1.901)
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
      // Taunt 1920: three tall six-over-six lights on the bridge
      // house and shallower boxed sashes beyond. The 2026-03 panorama
      // at -215.35/237.87 shows a later continuous brick range instead.
      const u=use==='pub'?x+.714:x
      const height=bridge?2.04:use==='pub'?1.777:h>8?1.418:1.623
      const width=use==='pub'?1.258:bridge?1.17:h>8?1.029:1.12
      const lights=[82,94.1,109.6,133].includes(a)?2:3
      const y=h-(h>8?1.252:1.49)
      front.opening({kind:'sash',id:'upper-'+j,x:u,y,width,height,
        lights,rows:lights===2?2:4,trim:use==='pub'?'#574a36':trim})
      if(wall.role==='brick')brickHead(front,u,y+height/2,width,'#854932')
      else if(a!==82)drip(front,u,y+height/2+.051,.027,width+.184,stone)
      light(rear,'yard-'+j,-x,h-1.53,.94,1.41)
      if(h>8){
        front.opening({kind:'sash',id:'first-'+j,x,y:h-4.17,width:1.21,height:1.78,
          lights:a===104?3:2,rows:a===104?4:2})
        brickHead(front,x,h-3.28,1.21,'#793d2e')
        light(rear,'back-'+j,-x,h-4.17)
      }
    }
    rear.door({id:'service',x:1.14,width:.96,sill:gradedSill(rear,1.14,.96),height:2.03,kind:'boarded',paint:'#554637'})
    const length=backs.get(a)
    if(length){
      const width=w*.434,plane=face(f,w/2-width,-d-length/2,-pi/2)
      plane.w=length
      const kitchen=range(plane,'north-yard-'+a,width,3.041,width*.439,red)
      const x=length>4?length*.22:0
      kitchen.front.door({id:'kitchen',x,width:.903,sill:gradedSill(kitchen.front,x,.903),height:2.011,kind:'boarded',paint:'#46372d'})
      if(x)light(kitchen.front,'work',-x,1.67,1.028,1.311)
      kitchen.ends[-1].opening({id:'end',x:0,y:1.758,width:1.171,height:1.342,kind:'casement',lights:2,rows:3})
      castEaves(kitchen.front,-length/2+.147,3.016)
      castEaves(kitchen.rear,length/2-.147,3.016)
      if(length>5)stack(kitchen.front,-length/2+.683,3.873,-width/2,2,red)
      boundary(...f.survey(-w/2+.154,-d),...f.survey(-w/2+.154,-d-length+.11),1.617,red)
    }else light(rear,'kitchen',-1.04,1.65,1.26,1.49)
    if(use==='rooms'){
      const hand=a===94.1||a===122.5?-1:1
      const x=hand*1.29
      const paint=a===88.7?'#32483a':a===94.1?'#44302b':a===104?'#42424a':'#533527'
      const sill=gradedSill(front,x,1.06)
      front.door({id:'lodgings',x,width:1.06,height:2.24,sill,fanHeight:.44,fanlight:'square',paint})
      brickHead(front,x,sill+2.68,1.06,red)
      const parlour=-hand*.91
      if(a===104){
        front.bay({id:'parlour',x:parlour,width:2.356,frontWidth:1.48,projection:.608,
          y:1.829,height:1.912,lights:2,surround:paint,trim,columns:1,rows:2,base:.118,top:3.083})
        front.block(parlour,.266,2.037,.618,false)
      }else{
        light(front,'parlour',parlour,1.83,1.47,1.96)
        brickHead(front,parlour,2.81,1.47,'#803f2c')
      }
      if(a===88.7||a===94.1){
        for(const k of [-1,1]){
          const u=x+k*.653
          front.box(u,1.419,.078,.158,2.928,.191,stone)
          for(const y of [.28,2.351,2.829])front.box(u,y,.111,.217,.111,.222,trim)
        }
        front.box(x,2.927,.086,1.629,.118,.204,stone)
        drip(front,x,3.018,.184,1.603,trim)
      }
    }else if(use==='pub'){
      // POX0106398: one sash over the canted bar window, entrance to
      // its left. The dark panelling stops at the first floor.
      const bar=material('wood','#513327')
      front.course({y:1.581,z:.008,height:3.219,depth:.056,material:bar})
      front.door({id:'case-door',x:-1.649,sill:gradedSill(front,-1.649,1.171),
        width:1.171,height:2.338,paint:bar,trim:bar,kind:'glazed',fanlight:'square',fanHeight:.478})
      front.bay({id:'bar',x:.714,width:2.911,frontWidth:1.634,projection:.628,
        y:1.834,height:1.646,lights:2,columns:1,rows:2,base:.12,top:3.172,surround:bar,trim:'#896442'})
      front.block(.714,.277,2.615,.65,false)
      for(const k of [-1,1]){
        const x=-1.649+k*.733
        front.box(x,1.581,.123,.143,3.093,.201,bar)
        front.box(x,.235,.119,.224,.634,.241,bar)
      }
      front.box(0,3.203,.091,w,.112,.251,bar)
      drip(front,0,3.279,.213,w-.151,iron)
    }else{
      parkCases(front,w,a)
    }
    castEaves(front,bridge?-w/2+.189:w/2-.192,h-.032,w,
      use==='rooms'||use==='pub'?groundLevel(front,w/2-.192):(bridge?3.572:a===116.8?3.306:3.534))
    castEaves(rear,w/2-.219,h-.032,w)
    const flue=bridge?1.81:w/2-.88
    stack(front,flue,h+d*.247-.16,-d/2,bridge?2:h>8?4:3,red)
  }
}
