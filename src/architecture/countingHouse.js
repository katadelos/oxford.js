// Witney Mills, c.1904. The addresses of the desks and their clerks
// share the works plan. Files, samples and equipment are inferred.
// No firm records or labels have been reconstructed.
import {placed} from '../core/placement.js'
import {millHalls} from '../survey/millLayout.js'
import {millRooms} from '../survey/witneyMill.js'
import {chair} from './furnishings.js'
import {material,reliefColour} from './materials.js'
import {samples as stations,sweep} from './geometry/surfaces.js'
import {groundLevel} from './range.js'
import {blanketBale} from './freight.js'
import {tradePrint} from './tradePrint.js'

const fitting=(role,tint)=>({...material(role,tint),ornament:tint})
const walnut=fitting('wood','#603920'),oak=fitting('wood','#99683b'),ebony=fitting('wood','#392921')
const brass=fitting('brass','#bf9259'),ink=fitting('iron','#333d42'),iron=fitting('iron','#565049')
const paper={ornament:'#eadbc0'},white={ornament:'#f5ead2'},binding={ornament:'#843d2e'}
const sides=[-1,1],range=95,half=Math.PI/2
const accounts=['#293b51','#692e24','#52372c','#435443','#995131']
const shades=['#ccbc9b','#e4d8bb','#286179','#aa3d34','#e6ddc6']

function pull(f,x,y,z){
  f.box(x,y,z,.103,.041,.008,brass)
  f.box(x,y,z+.004,.086,.029,.003,paper)
  sweep(f,reliefColour(brass),[[-.031,-.018,.005],[-.031,-.032,.019],
    [-.025,-.044,.025],[.025,-.044,.025],[.031,-.032,.019],[.031,-.018,.005]]
    .map(([u,h,v])=>[x+u,y+h,z+v]),
    [[-.004,-.004],[.004,-.004],[.004,.004],[-.004,.004]],{range,closed:true,up:[1,0,0]})
}

function pedestal(f,x,z,w,d,rows){
  f.box(x,.035,z,w+.026,.07,d+.023,ebony)
  f.box(x,.407,z,w,.675,d-.033,walnut)
  const h=.659/rows
  for(let i=0;i<rows;i++){
    const y=.082+h*(i+.5),b=z+d/2
    f.box(x,y,b-.009,w-.036,h-.011,.027,oak)
    f.box(x,y,b+.002,w-.072,h-.049,.018,walnut)
    pull(f,x,y+.012,b+.015)
  }
}

// Science Museum Group A652232. Oak, leather, hexagonal cut glass and
// brass. Keep the 224 × 229 × 134 mm outside size, infer nib and hinge.
function inkstand(f){
  f.box(0,.013,0,.224,.026,.229,walnut)
  f.box(0,.03,0,.205,.012,.211,oak)
  f.box(0,.037,.066,.176,.003,.059,binding)
  for(const k of sides){
    f.box(k*.061,.043,.068,.017,.017,.054,walnut)
    f.cyl(k*.061,.052,.068,.008,.008,.017,brass,8)
  }
  f.cyl(.009,.058,.074,.005,.004,.16,oak,8,half)
  f.cyl(-.081,.058,.074,.001,.005,.023,iron,8,half)
  f.cyl(0,.075,-.039,.045,.054,.078,ink,6)
  f.cyl(0,.111,-.039,.032,.045,.018,iron,6)
  f.cyl(0,.122,-.039,.033,.033,.012,brass,12)
  f.cyl(0,.131,-.039,.034,.036,.006,brass,12)
  f.cyl(-.035,.128,-.039,.007,.007,.023,brass,8,0,half)
}

function ledger(f){
  for(const k of sides){
    f.box(k*.175,.004,0,.35,.008,.5,binding)
    f.box(k*.173,.023,0,.338,.03,.48,paper)
    for(const h of [.015,.027,.033])f.box(k*.173,h,0,.34,.002,.482,white)
    f.box(k*.174,.039,0,.334,.003,.478,white)
    tradePrint(f,'ledger',k*.174,.0415,0,.331,.476,k===1?1:0,{pitch:-half})
    f.box(k*.005,.038,0,.004,.005,.475,paper,0,-k*.38)
  }
  f.box(0,.018,0,.009,.02,.496,binding)
  f.box(.048,.004,.277,.012,.003,.067,binding)
}

function packet(f,x,y,z,w,h,d,n){
  f.box(x,y+h/2,z,w,h,d,paper)
  for(const k of sides){
    f.box(x+k*w*.24,y+h/2,z,.008,h+.002,d+.002,binding)
    f.box(x,y+h/2,z+k*d*.19,w+.002,h+.003,.006,ebony)
  }
  tradePrint(f,'stationery',x,y+h+.002,z,.412*w,.332*d,n,{pitch:-half})
}

function ledgerShelf(f,x,y,n){
  let left=x-.418
  const flat=n===1||n===3
  for(let j=0;j<(flat?7:14);j++){
    const set=(n+Math.floor(j/5))%5
    const w=.047+.005*(set%4),h=.271+.017*(set%3),z=-.318-.009*(j%3)
    const u=left+w/2,c={ornament:accounts[set]}
    f.box(u,y+h/2,z-.137,w-.007,h-.009,.249,paper)
    for(const k of sides)f.box(u+k*(w/2-.002),y+h/2,z-.133,.004,h,.263,c)
    f.box(u,y+h/2,z-.006,w,h,.016,c)
    f.box(u,y+h*.686,z+.003,w-.009,.044,.003,paper)
    for(const v of [.09,.81,.906])f.box(u,y+h*v,z+.003,w,.004,.004,brass)
    left+=w+.001
  }
  if(flat)for(let j=0;j<3;j++)packet(f,x+.219,y+j*.076,-.482,.312,.076,.257,j)
}

function samples(f,x,y,n){
  // Folded colour cards step down the bay. Leave a clear table beside
  // them for inspecting yarn before putting the books away.
  for(const k of sides){
    let level=y
    for(let j=0;j<(k<0?5:3);j++){
      const u=x+k*.209+.012*(j%2),z=-.511+.006*(j%3)
      f.box(u,level+.023,z,.354,.046,.298,{ornament:shades[(n+j)%5]})
      f.cyl(u,level+.023,z+.148,.023,.023,.354,{ornament:shades[(n+j)%5]},10,half)
      for(const t of [-.131,-.119])f.cyl(u+t,level+.023,z+.148,.024,.024,.006,binding,10,half)
      level+=.046
    }
  }
}

function cabinet(f,x,upper,post){
  f.box(x,.038,-.515,.975,.076,.536,ebony)
  f.box(x,.995,-.746,.896,1.856,.032,walnut)
  for(const k of sides)f.box(x+k*.444,.995,-.516,.045,1.854,.462,oak)
  f.box(x,1.931,-.515,.976,.052,.527,walnut)
  f.box(x,1.972,-.515,.996,.03,.541,oak)
  const bays=post?7:5,pitch=1.829/bays
  for(let i=0;i<bays;i++){
    const y=.11+i*pitch
    f.box(x,y,-.507,.847,.031,.447,oak)
    if(post){
      for(let j=-1;j<=1;j++){
        const u=x+j*.281
        if(i<3){
          f.box(u,y+pitch/2,-.51,.266,pitch-.049,.431,walnut)
          pull(f,u,y+pitch/2+.013,-.29)
        }else{
          if(j<1)f.box(u+.14,y+pitch/2,-.509,.011,pitch-.029,.432,oak)
          if(i+j!==5)packet(f,u,y+.0155,-.486,.235,.043+(i+j)%3*.029,.295,j+i)
        }
      }
    }else if(upper&&i<3)samples(f,x,y+.0155,i)
    else ledgerShelf(f,x,y+.0155,i)
  }
}

function desk(f,upper){
  for(const k of sides)pedestal(f,k*.816,.261,.496,.949,k===1?3:4)
  f.box(0,.68,.265,1.15,.111,.924,walnut)
  f.box(0,.761,.282,2.201,.047,1.15,walnut)
  f.box(0,.789,.282,2.236,.025,1.173,oak)
  f.box(0,.805,.282,2.153,.007,1.091,{ornament:upper?'#72402e':'#354e3d'})
  const top=.8085
  for(const k of sides){
    f.box(k*1.053,top,.282,.003,.003,1.059,brass)
    f.box(0,top,.282+k*.524,2.1,.003,.003,brass)
  }
  ledger(placed(f,0,.506,upper?.061:-.022,top))
  inkstand(placed(f,.51,.512,0,top))
  packet(f,-.775,top,.574,.368,.053,.286,upper?1:0)
  const letters=placed(f,-.539,.12,.23,top)
  letters.box(0,.007,0,.304,.014,.221,white)
  tradePrint(letters,'card',0,.015,0,.301,.218,0,{pitch:-half})
  if(upper)samples(placed(f,0,.674,0,0),.624,top,2)
  else{
    // A two-tier correspondence tray. The open ends face the clerk.
    const tray=placed(f,.718,.061,-.045,top)
    for(const k of sides)tray.box(k*.202,.103,0,.019,.206,.357,oak)
    tray.box(0,.103,-.171,.402,.206,.015,walnut)
    for(const v of [.009,.114]){
      tray.box(0,v,0,.392,.018,.35,walnut)
      packet(tray,0,v+.009,.013,.341,v>.1?.046:.07,.272,1)
    }
  }
  chair(placed(f,.084,-.824,.138,0),0,0,upper?1:0,'Witney Mills')
}

export function countingHouse(floor){
  const office=millHalls.find(hall=>hall.room===millRooms.office)
  for(const {n,layout,floor:y} of office.floors){
    const {x,z,yaw}=layout[0]
    const f=placed(floor,x,z,yaw,y-office.room.floor)
    desk(f,n)
    // Turn the files against the return. The taller ledger press sits
    // behind the chair in the gap between the two low sash windows.
    cabinet(placed(f,0,-.472,0,0),n?.33:-.28,n,false)
    if(!n)cabinet(placed(f,1.688,-.468,-half,0),0,false,true)
    else{
      pedestal(f,1.858,-.349,.891,.775,4)
      f.box(1.858,.76,-.349,.942,.049,.809,oak)
      samples(f,1.858,.7845,0)
    }
  }
}

// A bale left for collection at the stores. The packing bench and
// rope are inferred. Keep this bay between piers and off the ramps.
export function dispatchBench(floor){
  const f=placed(floor,0,.87,0,0)
  const level=groundLevel(f,0,0)+.69
  for(const k of sides){
    const x=k*1.071
    for(const j of sides){
      const z=j*.471,base=groundLevel(f,x,z)-.085
      f.box(x,(level-.15+base)/2,z,.101,level-.15-base,.109,walnut)
      f.beam(x,level-.491,z,x-k*.448,level-.16,z,.068,oak)
      f.cyl(x,level-.117,j*.535,.017,.017,.029,iron,6,0,half)
    }
    f.box(x,level-.151,0,.132,.202,1.089,oak)
    f.box(0,level-.102,k*.474,2.56,.104,.119,walnut)
  }
  for(let i=-3;i<=3;i++){
    f.box(0,level-.025,i*.171,2.64,.05,.168,i%3?oak:walnut)
    for(const k of sides)f.cyl(k*1.071,level,i*.171,.006,.003,.006,iron,8)
  }
  f.obstacle(0,0,2.64,1.2)
  blanketBale(f,-.559,level+.015,.013,.056)
  // One coil of laid cord with the free end falling over the edge.
  const round=stations(7,t=>[.014*Math.cos(2*Math.PI*t),.014*Math.sin(2*Math.PI*t)],true)
  const line=stations(192,t=>{
    const a=t*16*Math.PI,r=.085+.028*(4-4*Math.abs(t*2-1))
    return [.653+r*1.42*Math.cos(a),level+.014+.027*Math.max(0,Math.min(1,(t-.48)*25)),r*Math.sin(a)]
  })
  line.push([.75,level+.048,.082],[.727,level+.073,.163],[.65,level+.014,.283],[.529,level+.014,.476],
    [.581,level+.012,.595],[.591,level-.015,.611],[.617,level-.353,.621])
  sweep(f,reliefColour('#d5ad76','wood'),line,round,{range,smooth:true,caps:true,closed:true})
}
