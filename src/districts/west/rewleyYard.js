import {Color} from 'three'
import {mouldings} from '../../architecture/nearby.js'
import {face,run,pi,sides,stack,gradedSill} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {gableFace} from '../../architecture/gable.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {glazing} from '../../architecture/glasshouse.js'
import {placed,retain} from '../../core/placement.js'

const iron='#323e3a',wood='#584132',buff='#c2ac85',cream='#dfd1af',paint='#365449'
const red=material('brick','#90513f'),blue=material('brick','#634e42'),slate='#535256'
const evidence={period:1907,source:'OS 25-inch Jericho inset, compared with 1876 OS in From Studium to Station fig 36, and figs 39, 40.',
  inferred:'Height, roof light section, distribution of loading doors, brick bond and plant. Coal stocks illustrative.'}

function window(f,id,x,y,width,height,lights=3,rows=3){
  f.opening({id,kind:'fixed',x,y,width,height,lights,rows,trim:material('paint',paint)})
  f.box(x,y+height/2+.073,.044,width+.29,.139,.234,buff)
}
function depot(id,f,d,h,r,openings,wall=red){
  const range=streetRange({...evidence,id:'rewley/'+id,depth:d,eaves:h,wall,roof:{kind:'pitched',rise:r,cover:slate},gableEnds:sides},f)
  for(const [i,[x,w,y=1.86,height=1.79]] of openings.entries()){
    if(w>0)window(range.front,'light-'+i,x,y,w,height,w>1.93?4:2)
    else range.front.door({id:'door-'+i,x,width:-w,height:w< -2?2.85:2.29,sill:gradedSill(f,x,-w),paint,paired:w< -1.7})
  }
  for(const k of sides){
    window(range.ends[k],'gable',0,h-.63,Math.min(d*.42,2.51),.86,3,2)
    f.cyl(k*(f.w/2-.19),h/2,.167,.064,.064,h,iron,7)
  }
  f.box(0,h,.188,f.w+.12,.117,.151,iron)
  return range
}

// Keep a rail opening between the loading banks and both inspection
// roads clear at Sheepwash. The latter is labelled Engine Shed.
function shed(f,{id,depth:d,n,eaves:h,rise:r,engine=false}){
  const w=f.w,bay=w/n,width=engine?3.68:4.52,centres=engine?[-d/4,d/4]:[0]
  const model=building(f,{...evidence,id:'rewley/'+id,width:w,depth:d,eaves:h,
    wall:red,roof:{kind:'pitched',rise:r,cover:slate}})
  f.footprint(0,-d/2,w,d)
  for(const k of sides){
    const g=face(f,k*w/2,-d/2,k*pi/2)
    gableFace(g,{width:d,base:-1,eaves:h,rise:r,wall:red})
    const end=model.elevation(k<0?'north':'south',g,{width:d,base:-1,top:h+r})
    for(const x of centres){
      if(engine&&k<0){
        window(end,'end-'+x,x,3.44,2.51,2.65,4,4)
        continue
      }
      end.aperture({x,width,base:-1,top:4.87})
      end.part('rail-door-'+x,{kind:'passage',x,y:2.435,width,height:4.87})
      end.box(x,5,.086,width+.84,.27,.38,buff)
      for(const j of sides){
        end.box(x+j*(width/2+.13),2.31,-.07,.26,5.2,.49,blue)
        end.box(x+j*(width/2+.13),4.729,.024,.42,.23,.45,buff)
      }
    }
    if(engine&&k<0)end.obstacle(0,0,d,.32)
    if(engine){
      if(k>0)for(const u of [-1,0,1])end.obstacle(u*d*.48,0,.77,.49)
    }else for(const j of k>0?[1]:sides)window(end,'lower-'+j,j*5.35,3.17,2.24,2.4,4,4)
    window(end,'attic',0,h+r*.28,d*.33,r*.39,6,3)
    for(const j of sides)end.beam(0,h+r+.13,.067,j*d/2,h+.09,.067,.149,buff)
    const p=face(f,0,k>0?0:-d,k>0?0:pi)
    const side=model.elevation(k>0?'front':'rear',p,{skin:true,base:-1})
    if(engine)side.obstacle(0,0,w,.24)
    else{
      const ledge=(d-width)/2
      side.box(0,.174,-ledge/2-.08,w-.32,1.59,ledge-.16,blue)
      side.box(0,1.002,-ledge/2-.08,w-.32,.138,ledge-.16,'#9c8d78')
      side.box(0,1.062,-ledge,w-.32,.172,.33,buff)
      side.obstacle(0,-ledge/2,w,ledge)
    }
    for(let j=0;j<=n;j++){
      const x=bay*(j-n/2)
      side.box(x,h/2-.35,-.06,.504,h+.7,.49,red)
      side.box(x,h-.288,0,.641,.224,.62,buff)
      if(!engine){
        side.beam(x,3.67,.16,x,5.07,2.183,.139,iron)
        side.box(x,5.06,1.21,.173,.132,2.53,iron)
      }
      if(j===n)break
      const u=x+bay/2
      if(engine)window(side,'high-'+j,u,h-1.68,2.78,1.93,5,4)
      else{
        const clear=bay-1.84
        if((j===2||j===5)&&k<0||j===1&&k>0){
          side.aperture({x:u,width:clear,base:1.07,top:4.79})
          side.part('open-'+j,{kind:'loading',x:u,y:2.93,width:clear,height:3.72})
          for(let m=0;m<3;m++){
            const a=u+(m-1)*1.073
            side.box(a,1.565,-2.751,1.061,.994,1.18,wood)
            side.beam(a-.48,1.145,-2.139,a+.48,2.055,-2.139,.084,buff)
          }
        }else if(k<0||j!==2&&j!==5){
          side.aperture({x:u,width:clear,base:1.07,top:4.79})
          side.part('loading-'+j,{kind:'loading',x:u,y:2.93,width:clear,height:3.72})
          side.box(u,4.86,.038,clear+.527,.152,.252,buff)
          for(const hand of sides){
            const x=u+hand*clear/4
            side.box(x,2.93,-.07,clear/2-.011,3.72,.087,wood)
            for(const y of [1.357,4.522])side.box(x,y,-.016,clear/2-.058,.124,.077,iron)
            side.beam(u+hand*(clear/2-.084),1.366,.015,u+hand*.088,4.505,.015,.121,'#836048')
            for(let m=-2;m<=2;m++)side.box(x+m*.388,2.93,-.025,.026,3.72,.017,'#392b24')
          }
          side.box(u,2.413,.009,.446,.046,.112,iron)
        }
        window(side,'fan-'+j,u,5.927,bay-2.11,.89,6,2)
      }
    }
    if(!engine){
      side.box(0,5.257,1.23,w,.132,2.719,slate,0,0,.077)
      side.box(0,5.167,2.57,w,.211,.162,paint)
    }
  }
  // Light reaches the track through the ridge, between queen posts.
  const centre=face(f,0,-d/2),windowWidth=engine?2.13:3.51
  const inset=(d-windowWidth)/2,angle=Math.atan2(r*2,d)
  const pane=glazing(centre,{pitch:.68,bay:3.18,paint:iron})
  for(const k of sides){
    const z=k*windowWidth/2,y=h+inset*Math.tan(angle)
    centre.box(0,(h+y)/2,k*(d/2+windowWidth/2)/2,w+.31,.162,inset/Math.cos(angle)+.119,slate,0,0,k*angle)
    pane.light([-w/2,y,z],[w/2,y,z],[w/2,h+r,0],[-w/2,h+r,0])
    centre.box(0,h,k*d/2,w+.35,.224,.38,wood)
  }
  pane.finish()
  centre.box(0,h+r,0,w+.318,.131,.153,iron)
  for(let j=1;j<n;j++){
    const x=bay*(j-n/2)
    centre.box(x,h-.078,0,.22,.225,d,wood)
    for(const k of sides){
      centre.beam(x,h-.07,k*d/2,x,h+r-.07,0,.195,wood)
      centre.box(x,h+r/3-.1,k*d/6,.161,2*r/3,.184,wood)
      centre.beam(x,h-.07,k*d*.373,x,h+r*.633,k*d/6,.14,wood)
    }
  }
  return centre
}

function crane(f){
  const m=retain(f,'rewley/yard-crane')
  f.obstacle(0,0,1.45,1.45)
  m.cyl(0,.206,0,.798,.85,.51,blue.tint,12)
  m.cyl(0,.518,0,.65,.71,.121,iron,12)
  m.cyl(0,2.736,0,.149,.263,4.37,iron,10)
  for(const k of sides){
    m.beam(.126,1.045,.21*k,5.43,5.21,.088*k,.18,paint)
    m.beam(0,4.767,.14*k,5.43,5.21,.09*k,.063,iron)
    m.beam(-.839,1.19,.236*k,.012,4.77,.15*k,.083,iron)
    m.box(-.68,1.33,.25*k,1.15,1.36,.073,paint)
  }
  m.cyl(-.57,1.593,0,.349,.349,.761,wood,10,0,pi/2)
  m.cyl(5.44,5.219,0,.16,.16,.3,iron,10,0,pi/2)
  m.cyl(5.531,4.38,0,.019,.019,1.71,iron,6)
  m.cyl(5.531,3.49,0,.104,.047,.18,iron,6)
}
function stop(f,x,z){
  for(const k of sides){
    f.box(x+k*.746,.67,z,.22,1.64,.225,iron)
    f.beam(x+k*.746,.198,z-.826,x+k*.746,1.174,z,.155,iron)
  }
  f.box(x,1.276,z,2.879,.34,.21,wood)
  f.obstacle(x,z,2.89,.24)
}
export function goodsYard(s,tracks){
  const f=run(-463.43,182.35,-434.47,222.83)
  const g=shed(f,{id:'goods',depth:16.17,n:8,eaves:6.78,rise:3.19})
  const track=face(g,0,0,pi/2)
  const ends=[g.survey(-f.w/2-6,0),g.survey(f.w/2-1.51,0)]
  tracks(s,[[-487,68],[-478,115],...ends])
  const [a,b]=ends[1]
  stop(placed(track,0,0,0,s.level(a,b).datum-f.datum),0,f.w/2-1.51)
  // Two low projections on the west side. The office extends the
  // south gable without closing the wagon opening.
  const annex=face(f,f.w/2+5.69,-2.681,pi/2)
  annex.w=4.91
  const office=depot('goods-office',annex,5.69,4.47,1.54,[[-1.1,-1.08],[.848,1.57]])
  stack(office.front,.96,5.75,-2.736,2,red.tint)
  for(const [i,x] of [-1.5*f.w/8,1.5*f.w/8].entries()){
    const g=face(f,x,3.15)
    g.w=i?5.87:3.84
    depot('goods-bay-'+i,g,3.15,3.23,.756,i?[[-1.29,-1.45],[1.02,1.74]]:[[0,2.63]],material('wood','#986649'))
  }
  for(const [x,z] of [[-444.1,146.6],[-431.1,180.72]])crane(placed(s.level(x,z),x,z,.565,0))
  const engine=run(-591.53,-252.91,-578.11,-198.77)
  const shedFrame=shed(engine,{id:'engine',depth:9.37,n:9,eaves:5.74,rise:2.26,engine:true})
  for(const k of sides)tracks(s,[[-563,-116],[-571,-162],shedFrame.survey(engine.w/2+2,k*2.34),shedFrame.survey(-engine.w/2+2,k*2.34)])
  const hut=run(-567.12,-187.8,-555.78,-190.59)
  depot('engine-store',hut,7.89,3.98,1.69,[[-3.61,1.59],[-1.12,-1.89],[2.43,2.44]])
  stack(hut,3.25,5.2,-3.91,2,red.tint)
}

// Taunt POX0000485 catches the lodge beyond the east wing, a single
// end gable with an open collar and king post, a pale picket line and
// a very narrow dark side door. The paired plots north follow the later
// OS divisions. Their openings and use in 1907 are uncertain.
export function roadBuildings(){
  const line=run(-358.09,206.77,-359.18,195.82)
  const lodge=streetRange({...evidence,source:evidence.source+' Taunt POX0000485 (1914), right edge.',
    id:'rewley/lodge',depth:8.64,eaves:5.77,wall:red,roof:{kind:'pitched',rise:2.66,cover:slate},gableEnds:sides},line)
  const g=lodge.ends[-1]
  for(const k of sides){
    g.beam(0,8.54,.155,k*4.37,5.815,.155,.193,cream)
    g.beam(k*1.73,7.326,.126,0,6.55,.126,.119,cream)
    window(lodge.front,'floor-'+k,k*3.41,4.36,1.23,1.72,2,3)
    window(lodge.rear,'rear-'+k,k*2.97,4.38,1.39,1.67)
  }
  g.box(0,6.527,.123,6.23,.16,.173,cream)
  g.box(0,7.42,.133,.153,1.82,.178,cream)
  g.opening({id:'upper',x:0,y:4.61,kind:'sash',width:1.54,height:1.94,lights:2,rows:2})
  window(g,'lower',-.86,1.68,2.69,1.74,3,2)
  g.door({id:'entry',x:2.71,width:1.12,height:2.28,paint})
  g.box(2.71,2.71,.48,2.59,.13,1.39,slate,0,0,.271)
  for(const k of sides)g.beam(2.71+k*.87,2.1,.052,2.71+k*.87,2.58,.89,.095,wood)
  window(lodge.front,'office',-3.41,1.73,1.59,1.91)
  lodge.front.door({id:'side',x:1.59,width:1.05,height:2.39,paint:wood})
  lodge.rear.door({id:'road',x:1.72,width:1.03,height:2.37})
  window(lodge.rear,'parlour',-2.97,1.82,1.74,1.94)
  stack(line,-2.71,7.56,-4.38,3,red.tint)
  stack(line,4.48,7.53,-4.38,2,red.tint)
  const row=run(-346.61,195.68,-351.83,175.57)
  const terrace=streetRange({...evidence,id:'rewley/road',depth:7.54,eaves:5.98,wall:material('brick','#9a5842'),
    roof:{kind:'pitched',cover:slate,rise:2.26},gableEnds:sides},row)
  for(let i=0;i<4;i++){
    const x=row.w*(i-1.5)/4,k=i%2?-1:1
    terrace.front.door({id:'door-'+i,x:x+k*1.41,width:.977,height:2.13,fanHeight:.37,fanlight:'square',
      paint:i<2?paint:wood,sill:gradedSill(row,x+k*1.41,.977)})
    for(const j of [0,1])terrace.front.opening({id:'sash-'+i+'-'+j,x:x-k*.631,y:1.69+j*2.883,
      kind:'sash',width:j?1.239:1.54,height:1.754,lights:2,rows:3})
    terrace.rear.opening({id:'back-'+i,x:-x+k*.63,y:4.48,kind:'sash',width:1.17,height:1.56,lights:2,rows:2})
    terrace.rear.door({id:'service-'+i,x:-x-k*1.36,width:.91,height:2.09,paint:wood})
    if(k===1)stack(row,x+row.w/8,7.77,-3.74,4,red.tint)
  }
  for(const k of sides)window(terrace.ends[k],'loft',0,6.36,.85,.87,2,2)
  const yard=run(-364.75,181.46,-361.4,190.94)
  depot('rear-shop',yard,4.59,3.23,1.27,[[-2.18,-2.09],[1.841,2.31]],blue)
  const pair=run(-360.55,167.52,-352.95,164.01)
  depot('gatehouse',pair,4.55,3.38,1.48,[[-2.87,1.27],[-1.08,-1.06],[1.04,-1.04],[2.88,1.29]])
  stack(pair,0,4.66,-2.24,2,blue.tint)
}

// Tip against the rear boards. The low, hewn-off face is the side a
// merchant can reach with a shovel, with a few chips on the empty floor.
const coalColours=['#332e2e','#3e3734','#242323','#292828','#464142'].map(c=>new Color(c))
function heap(pen,bay,i,n){
  if(!n)return
  const draw=mouldings(pen,380),grid=[]
  const w=bay*(.36+.182*n),offset=(w-bay)/2
  for(let j=0;j<=5;j++){
    const row=[]
    for(let k=0;k<=6;k++){
      const rake=[-.24,.98,1.2,.78,.4,-.28][j]
      const y=(k===0||k===6)?-.45:rake*(.83+n*.319)-((k*7+j+i)%5)*.071
      row.push([offset+w*(k/6-.5),y,-6.26+j*(.74+.157*n)])
      if(!j||!k)continue
      const a=grid[j-1]
      draw(coalColours[(i+3*j+k)%5],a[k-1],row[k-1],a[k])
      draw(coalColours[(i+j+2*k)%5],row[k-1],row[k],a[k])
    }
    grid.push(row)
  }
  for(let m=-2;m<=2;m++)pen.box(offset+m*w*.155,.052,-.67-.45*((m+i)%2),.31,.17,.28,'#363233',m*.76,.16)
  pen.obstacle(offset,-3.64,w*.93,4.99)
}

// The weigh platform sits alongside the little hut, clear of the
// diagonal public coal lane. The dry bank turns in behind the tanks.
// The outside water and towpath are kept free all the way to the elbow.
export function coalRoad(){
  const weigh=run(-350.94,148.02,-345.72,146.32)
  depot('weigh',weigh,5.71,3.17,1.49,[[-1.27,-1.12],[.794,2.124,1.71,1.264]])
  const table=run(-355.11,143,-353.09,150.87)
  table.box(0,.028,0,table.w,.139,2.92,iron)
  for(let i=-8;i<=8;i++)table.box(i*.465,.114,0,.416,.042,2.77,'#78736b')
  stack(weigh,1.64,4.13,-2.84,1,red.tint)
  const coal=run(-409.3,100.25,-326.22,135.09),bay=coal.w/11
  for(let i=0;i<11;i++){
    const x=bay*(i-5),n=[3,2,2,1,0,3,3,2,0,2,1][i]
    const pen=run(...coal.survey(x-bay/2,0),...coal.survey(x+bay/2,0))
    for(let j=0;j<5;j++)pen.box(0,.131+.293*j,-6.17,bay,.27,.18,wood)
    pen.box(-bay/2,.55,-3.11,.195,1.78,6.35,wood)
    for(const z of [-6.16,-3.11,0])pen.box(-bay/2,.799,z,.26,1.92,.288,iron)
    pen.obstacle(-bay/2,-3.11,.2,6.35)
    pen.obstacle(0,-6.17,bay,.18)
    heap(pen,bay,i,n)
    if(i===10){
      pen.box(bay/2,.55,-3.11,.195,1.78,6.35,wood)
      pen.obstacle(bay/2,-3.11,.2,6.35)
    }
  }
  // Yard and 1876 scattered merchant huts, supplemented by the larger
  // north sheds on the later 25-inch survey. Keep their stepped lengths.
  for(const [id,x,z,X,Z,d,h,r,openings] of [
    ['west-store',-410.69,43.4,-399.94,52.36,8.07,4.21,1.72,[[-4.5,1.71],[-.61,-3.17],[3.94,2.16]]],
    ['coal-office',-390.44,58.55,-384.71,61.84,5.48,3.42,1.36,[[-1.84,-1.17],[.92,2.27]]],
    ['warehouse',-379.34,65.67,-370.71,69.59,8.02,4.03,2.39,[[-2.38,-2.92],[1.77,2.64]]],
    ['stores',-341.71,82.66,-329.16,87.98,7.23,3.74,1.76,[[-4.56,-2.43],[-.44,1.83],[3.67,-2.71]]],
    ['wharf',-317.53,101.15,-298.29,108.03,7.65,4.53,2.15,[[-7.15,1.64],[-3.51,-3.71],[1.64,2.6],[6.33,-3.12]]],
    ['east-store',-291.02,115.39,-280.73,119.86,7.7,3.89,1.97,[[-3.24,-2.84],[1.07,1.91],[3.57,1.58]]],
    ['fuel',-279.55,127.45,-268.03,131.01,10.16,4.62,1.62,[[-2.47,-3.27],[2.562,-3.21]]]
  ]){
    const f=run(x,z,X,Z)
    const {rear}=depot(id,f,d,h,r,openings)
    if(id==='coal-office')stack(f,1.72,h+r-.45,-d/2,1,red.tint)
    else for(const k of sides)window(rear,'light-'+k,k*f.w*.27,h-.84,1.894,.94,3,2)
  }
  const tanks=run(-316.13,85.68,-307.94,88.56)
  tanks.block(0,-4.13,8.76,8.82)
  tanks.box(0,.63,-4.13,8.76,2.21,8.82,blue)
  for(let i=0;i<3;i++){
    const z=-1.21-i*2.88
    tanks.box(0,2.977,z,8.43,2.49,2.74,iron)
    for(const k of sides){
      const side=face(tanks,k*4.213,z,k*pi/2)
      side.box(0,2.966,.03,2.63,2.32,.089,paint)
      for(const j of sides)side.beam(-1.31,2.967+j*1.14,.093,1.31,2.967-j*1.14,.093,.086,iron)
    }
  }
  for(let i=-2;i<=2;i++)tanks.box(i*1.64,2.973,.201,.116,2.46,.159,paint)
}

export function gateOffices(){
  const gate=run(-446,229.26,-438.41,231.37)
  depot('west-gate',gate,4.17,3.518,1.63,[[-2.27,-1.191],[.998,2.49,1.71,1.48]])
  stack(gate,2.48,4.712,-2.1,2,red.tint)
  // Fig 40: the small office east of the goods lines has a detached
  // weigh deck at the corner. Leave a lane through to the waiting room.
  const clerk=run(-402.17,226.94,-396.89,223.5)
  depot('yard-clerk',clerk,4.04,3.24,1.19,[[-1.228,-1.074],[.965,1.96,1.734,1.329]],material('wood','#d2c3a8'))
  const table=run(-406.42,225.33,-402.34,222.79)
  table.box(0,.039,-1.18,table.w,.156,2.362,iron)
  for(let i=-6;i<=6;i++)table.box(i*.34,.117,-1.18,.294,.053,2.296,'#897d6e')
}
