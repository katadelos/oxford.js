import {building} from '../architecture/building.js'
import {face,run,pi,sides} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {cap,loft,sweep} from '../architecture/geometry/surfaces.js'
import {section} from '../architecture/profiles.js'
import {mouldings} from '../architecture/nearby.js'
import {stockLoft} from '../architecture/geometry/stock.js'
import {retain} from '../core/placement.js'

const rubble=material('rubble','#b3a488'),ashlar=material('ashlar','#cbb694')
const dress=reliefColour('#cbb897','ashlar'),stone=reliefColour('#b5a385','weatheredAshlar')
const iron=material('iron','#393730'),depth=.48,base=-.72

// Double weathering. Both throats continue into the cross joint, which
// is pointed a little below the arris. The shorter, heavier stones on the
// old wall follow the 2007 photograph. Sections below the drip are chosen.
function saddle(name,d,h){
  const b=d/2
  const lip=[[b-.058,0],[b-.05,.009],[b-.042,0],[b-.006,0],[b,.006],[b,h*.57],[b-.006,h*.57+.006]]
  const profile=[...lip.slice().reverse().map(([z,y])=>[-z,y]),...lip,[0,h]]
  return stockLoft('manchester-'+name,[-.5,-.492,.492,.5].map(x=>
    profile.map(([z,y])=>[x,y/h-.5-(Math.abs(x)===.5?.036:0),z/d])))(name==='old-cap'?rubble:ashlar)
}
const oldCap=saddle('old-cap',.582,.176),fineCap=saddle('screen-cap',.624,.142)
function coping(f,w,y,z,old=false){
  const n=Math.max(1,Math.round(w/(old?.61:1.03))),d=old?.582:.624,h=old?.176:.142
  f.box(0,y+.031,z,w,.074,d-.122,old?rubble:ashlar)
  for(let i=0;i<n;i++)
    f.box(w*((i+.5)/n-.5),y+h/2,z,w/n-.007,h,d,old?oldCap:fineCap)
}

// The north screen steps up in front of the staircase (Hills & Saunders,
// Oxford Illustrated, IA n72). The low section south of the chapel has
// the same two plinth lines in HMC's pre-1896 Mansfield Road photograph.
function screen(a,b,top,old=false,patch=false){
  const s=run(...a,...b),w=s.w,c=old?rubble:ashlar
  s.box(0,(top+base)/2,0,w,top-base,depth,c)
  s.block(0,0,w,depth)
  if(!old)for(const k of sides)plinth(face(s,0,k*depth/2,k===1?0:pi),-w/2,w/2)
  if(patch){
    // HE 1369658 records brick mending. Return the ends of the lower
    // courses in steps. Their position and extent are conjectural.
    for(const [i,length] of [w*.43,w*.68,w*.81].entries())
      s.box((length-w)/2,top-.191+i*.076,0,length,.076,depth+.024,material('brick','#925e46'))
  }
  coping(s,w,top,0,old)
}

function plinth(f,a,b){
  const rail=(y,profile)=>sweep(f,dress,[[a,y,0],[b,y,0]],profile,{caps:true})
  rail(.44,[[-.008,-.66],[.083,-.66],[.083,-.052],[.098,-.047],[.104,-.041],
    [.104,-.005],[.099,0],[.044,.035],[.044,.269],[.064,.277],[.064,.307],[.006,.337],[-.008,.337]])
}

// Commons, Manchester College, Boundary Wall And Screen ... (1 Dec 2007).
// Low point, narrow chamfer on the straight jambs, recessed second order,
// label stopping on a short horizontal bed. No present-day grille or lock.
// Sample the same head for the wall, stone lining, hood and board ends.
function surround(f,cut,old){
  const draw=mouldings(f,1200),paint=old?stone:dress
  const profile=[[.208,-.01],[.208,.012],[.202,.018],[.079,.018],[.075,.014],[.075,.008],
    [.067,.008],[.067,.013],[.062,.018],[.052,.018],[.048,.014],[.048,-.004],
    [.023,-.031],[.023,-.042],[.018,-.048],[.006,-.048],[0,-.054],
    [0,-.148],[.012,-.16],[.045,-.16],[.045,-.397],[.088,-.44],
    [.088,-.473],[.095,-.48],[.19,-.48],[.196,-.474],[.196,-.46]]
  const mould=(path,trace,c=paint)=>section(path,trace,(...points)=>draw(c,...points),ring=>cap(draw,c,ring))
  mould(cut,profile)
  const head=cut.slice(1,-1),r=head.at(-1)[0],spring=head[0][1]
  // The mortar line turns into the reveal. Radial beds on either side
  // of the apex, then alternate long and short tails in the rubble.
  const joint=reliefColour('#897862','render')
  for(const k of sides){
    for(let i=0;i<6;i++){
      const y=.025+(spring-.025)*i/6
      if(old&&i%2===0)f.box(k*(r+.248),y+.5*(spring-.025)/6,-.056,.09,(spring-.025)/6-.008,.141,ashlar)
      f.box(k*(r+.142),y,.018,.136,.006,.004,joint)
    }
    for(let i=4;i<=20;i+=4){
      const j=24+k*i,[x,y]=head[j]
      const dx=head[j+1][0]-head[j-1][0],dy=head[j+1][1]-head[j-1][1],l=Math.hypot(dx,dy)
      f.beam(x-.078*dy/l,y+.078*dx/l,.017,x-.205*dy/l,y+.205*dx/l,.017,.006,joint)
    }
  }
  if(!old)return
  mould([[-r-.35,spring-.209],[-r,spring-.209],...head,[r,spring-.209],[r+.35,spring-.209]],
    [[.192,.008],[.192,.047],[.201,.057],[.213,.057],[.22,.065],[.22,.091],
      [.224,.097],[.255,.097],[.26,.093],[.281,.003],[.281,-.007]])
}

// The smaller entrance serves the rear of the Holywell plots. A private
// boarded leaf is an interpretation. Keep both ends of every board under
// the intrados and let the ledges carry the two gudgeons on the yard side.
function wicket(f,cut){
  const gate=retain(f,'yard-wicket'),r=cut.at(-1)[0],step=(2*r-.022)/11
  const head=cut.slice(1,-1),oak=material('wood','#604d3a')
  function height(x){
    const j=head.findIndex(p=>p[0]>=x),[a,b]=head[j-1],[u,v]=head[j]
    return b+(v-b)*(x-a)/(u-a)-.015
  }
  for(let i=-5;i<=5;i++){
    const half=step/2-.001
    const board=[[-half,-.283],[-half,-.22],[-half+.005,-.214],[half-.005,-.214],[half,-.22],[half,-.283]]
    const ring=top=>board.map(([u,z])=>[i*step+u,top?height(i*step+u):.074,z])
    loft(gate,oak,[ring(false),ring(true)],{caps:true,smooth:false})
  }
  gate.beam(-r+.093,.425,-.31,r-.093,1.436,-.31,.066,oak)
  for(const y of [.36,1.51]){
    gate.box(0,y,-.318,2*r-.052,.139,.071,oak)
    gate.box(-.121,y,-.208,1.07,.052,.014,iron)
    gate.box(-r+.03,y,-.36,.19,.042,.032,iron)
    gate.cyl(-r+.044,y,-.38,.026,.026,.131,iron,16)
    for(const x of [-.524,-.292,.012,.351])gate.cyl(x,y,-.198,.015,.012,.012,iron,8,0,pi/2)
  }
  gate.box(r-.01,1.073,-.303,.26,.052,.033,iron)
  gate.box(r-.146,1.07,-.207,.068,.136,.014,iron)
  gate.cyl(r-.146,1.07,-.176,.014,.014,.071,iron,12,0,pi/2)
  gate.box(r-.184,1.07,-.139,.115,.019,.024,iron)
  f.obstacle(0,-.24,2*r,.094)
}

function arch(id,start,end,clear,spring,rise,top){
  const old=id!=='chapel-screen',closed=id==='yard-arch'
  const b=run(...start,...end),width=b.w,c=old?rubble:ashlar
  const model=building(b,{id:'manchester/'+id,width,depth,eaves:top,base,wall:c,period:1901,
    source:'HE 1369658, OS north, HMC Shock of the new! pre-1896 front, Commons Boundary Wall and Screen (2007)',
    inferred:'Stations set from obliques and dotted walk. Widths, rear splay and yard leaf estimated.'})
  const f=model.elevation('road',b)
  const cut=openingContour({width:clear,sill:base,head:spring+rise,rise,pointed:true,steps:24})
  const throat=openingContour({width:clear+.258,sill:base,head:spring+rise+.129,rise:rise+.129,pointed:true,steps:24})
  wallOpening(f,{id:'arch',width,base,depth,top,front:c,back:c,lining:dress,
    layers:[{cut:throat,depth:0},{cut:throat,depth}]})
  surround(f,cut,old)
  for(const k of sides){
    f.block(k*(width+clear)/4,-depth/2,(width-clear)/2,depth)
    if(!old)plinth(f,k<0?-width/2:clear/2+.06,k<0?-clear/2-.06:width/2)
  }
  if(!old){
    // The early plate shows a raised saddle above the arch, continued
    // vertically down to the low wall on the chapel side.
    sweep(f,dress,[[-width/2,2.7,0],[width/2,2.7,0]],
      [[0,-.081],[.073,-.037],[.078,-.029],[.078,.006],[.023,.033],[0,.033]],{caps:true})
  }
  coping(f,width,top,-depth/2,old)
  if(closed)wicket(f,cut)
}

export function manchesterGarden(){
  // The new ashlar gateway and older repaired wall are distinct on
  // HMC's early oblique. Keep the two arches of HE 1369658 on the
  // older stretch. Their stations predate the clock tower and are less
  // certain than the low screen, which meets the gable's southern spur.
  // The two bends at the Holywell end bring the gate forward by
  // nearly a foot. Arch anchors refer to the outer face, wall lines
  // to the centre of the coping.
  screen([738.177,-71.04],[738.21,-77.30],1.11)
  arch('chapel-screen',[738.405,-68.8],[738.417,-71.04],1.29,2.085,.328,3.01)
  screen([738.14,-64.11],[738.165,-68.8],2.27)
  screen([738.14,-58.48],[738.14,-64.11],2.83,true,true)
  arch('garden-arch',[738.38,-54.88],[738.38,-58.48],1.56,1.79,.613,2.83)
  screen([738.31,-51.78],[738.14,-54.88],2.83,true)
  arch('yard-arch',[738.68,-48.62],[738.55,-51.78],1.31,1.78,.518,2.83)
  screen([738.23,-45.78],[738.44,-48.62],2.83,true,true)

  const a=[738.2,-115.21],b=[738.095,-120.83],c=[737.88,-132.28]
  screen([737.46,-115.21],a,1.302)
  screen(a,b,1.302)
  screen(b,c,.99)
  screen(c,[735.86,-131.41],.99)
}

export function manchesterBoundary(){
  // The kitchen yard opens between the north wall and its western
  // enclosure. Leave the passage to the garden open round the south gable.
  const points=[[699.67,-91.58],[699.37,-140.76],[707.91,-140.52]]
  const north=[[711.18,-140.42],[727.34,-138.87],[735.67,-137.01],[735.86,-131.41]]
  for(const path of [points,north])for(let i=1;i<path.length;i++)screen(path[i-1],path[i],2.04,true)
  screen([709.1,-53.32],[709.47,-72.77],2.22,true)
}
