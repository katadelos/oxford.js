import {Color} from 'three'
import {site} from '../../core/site.js'
import {face,pi,sides,gradedSill} from '../../architecture/range.js'
import {hip} from '../../architecture/hipped.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {path,parcel,gravel} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {range,entry,light,yard,fieldWall,stone,dress,oak,iron,slab} from './minsterVillage.js'

// Plot 108, south front. Elford, 13 Jan 1905. The three apparently
// similar gables have quite different heads. The two pointed arches
// are relieving arches with solid tympana over square transomed lights.
const source='OS SP3111 plot 108, Elford POX0579386, 87 and 90 (13 Jan 1905)'
function schoolLight(f,id,y,w,h,arch=false){
  f.opening({id,kind:'fixed',x:0,y,width:w,height:h,lights:3,rows:4,trim:dress})
  for(const k of sides){
    f.box(k*w/6,y,.01,.107,h,.185,dress)
    f.box(k*(w/2+.065),y,.006,.13,h+.24,.149,dress)
  }
  for(const dy of [-h/2-.071,.117*h,h/2+.068])f.box(0,y+dy,.027,w+.29,.137,.215,dress)
  if(!arch)return
  const quad=mouldings(f),buff=new Color('#ccba99'),rim=new Color('#ae997b')
  const arc=archPath(0,y+h/2+.08,w/2+.05,w*.528,true)
  section(arc,[[0,0],[.056,.087],[.19,.087],[.244,0]],(...p)=>quad(buff,...p))
  section(arc,[[.216,.04],[.242,.116],[.294,.116],[.31,0]],(...p)=>quad(rim,...p))
  const eye=y+h/2+w*.528+.89
  f.cyl(0,eye,.048,.197,.197,.12,dress,16,0,pi/2)
  f.cyl(0,eye,.112,.148,.148,.018,iron,16,0,pi/2)
  for(const k of [-1,0,1])f.box(.076*k,eye,.126,.026,.24,.033,oak)
}

function belfry(f,y){
  f.box(0,y-.19,0,1.25,.7,1.25,slab)
  for(const k of sides)for(const j of sides)f.box(k*.476,y+.64,j*.476,.132,1.26,.132,oak)
  f.box(0,y+1.23,0,1.31,.134,1.31,oak)
  f.box(0,y+1.084,0,1.11,.118,.155,iron)
  f.cyl(0,y+.875,0,.118,.204,.39,'#796343',12)
  f.cyl(0,y+.602,0,.202,.317,.172,'#85734f',12)
  f.ball(0,y+.47,0,.073,.097,.073,iron)
  hip(f,1.56,1.56,y+1.28,2.18,slab)
  f.cyl(0,y+3.78,0,.026,.066,1.08,iron,8)
  f.ball(0,y+3.9,0,.097,.097,.097,iron)
  f.box(0,y+4.207,0,.76,.038,.046,iron)
  f.gable(.244,y+4.156,0,.039,.182,.259,iron,pi/2)
}

export function schoolhouse(g){
  const plan=site(0,0,-19527.68,-4690.7,-.065)
  // X east along the lane, increasing depth north into the playground.
  function wing(id,x,z,width,length,h,r){
    const f=face(plan,x,-z-length/2,-pi/2)
    f.w=length
    return range('school/'+id,null,width,h,r,source,{frame:f,ends:sides,
      inferred:'Scale from hatch and doorway. Rear yard roofs, colours and vents estimated.'})
  }
  const west=wing('bell',0,0,7.06,10.86,3.85,4.66)
  const hall=west.ends[1]
  schoolLight(hall,'road',3.207,2.48,2.59,true)
  schoolLight(west.ends[-1],'playground',2.96,2.32,2.4)
  light(west.front,'west',-2.56,2.12,1.84,1.83,3,'fixed')
  belfry(face(hall,0,-2.87),8.57)
  for(const [x,z,h] of [[.18,-4.91,10.21],[8.07,-6.72,9.05],[18.26,-8.21,9.36]]){
    plan.box(x,h/2+1.45,z,.94,h-2.9,1.14,stone)
    for(const dy of [-1.18,-.56,-.17])plan.box(x,h+dy,z,1.038,.111,1.23,dress)
    plan.box(x,h+.07,z,.85,.18,1.069,stone)
  }
  const porch=range('school/porch',[...plan.point(-2.91,-.18),...plan.point(0,-.18)],3.72,2.93,1.54,source,{ends:[-1]})
  entry(porch.front,'boys',-.11,1.35,2.37)
  light(porch.ends[-1],'side',0,1.82,.61,1.3,1,'fixed')
  const link=range('school/entry',[...plan.point(7.06,-1.67),...plan.point(9.44,-1.67)],9.19,3.71,1.67,source)
  entry(link.front,'girls',0,1.24,2.29,'boarded',oak,.49)
  entry(link.rear,'yard',0,1.14,2.14)
  const east=wing('classroom',9.44,-1.13,5.79,12.4,3.82,3.81)
  schoolLight(east.ends[1],'front',2.89,2.17,2.3)
  for(const k of sides)east.ends[1].box(k*2.1,1.06,.018,.229,.25,.069,iron)
  for(const x of [-4,-1.06])light(east.rear,'east'+x,x,2.2,1.38,1.92,2,'fixed',4)
  const house=wing('house',17.41,2.74,5.22,11.88,5.35,3.26)
  light(house.ends[1],'parlour',0,1.68,1.93,1.54,3)
  schoolLight(house.ends[1],'upper',4.69,1.77,1.68,true)
  light(house.ends[-1],'back',0,4.4,1.35,1.34)
  entry(house.rear,'house',1.12)
  for(const x of [-3.72,.81,4.22])light(house.rear,'up'+x,x,4.14,1.09,1.23)
  for(const x of [-3.58,4.13])light(house.rear,'down'+x,x,1.54,1.31,1.44)
  const lobby=range('school/passage',[...plan.point(15.23,-5.08),...plan.point(17.41,-5.08)],6.14,3.56,1.47,source)
  entry(lobby.front,'entrance',0,1.12,2.28)
  for(const [x,z,h] of [[3.53,-8.14,8.51],[12.33,-7.24,7.63]]){
    const vent=face(plan,x,z)
    vent.box(0,h+.18,0,.54,.78,.54,oak)
    for(const t of [.39,.54,.69])vent.box(0,h+t,0,.65,.081,.65,iron)
    hip(vent,.61,.61,h+.72,.59,slab)
  }
  yard('school/coal',[-19514.92,-4708.63,-19522.93,-4708.15],3.39,2.29,1.51)
  yard('school/privy',[-19526.3,-4709.5,-19523.8,-4709.6],3.45,2.16,1.18)
  parcel([[-19547,-4708],[-19503,-4714],[-19501,-4686],[-19539,-4684]],gravel)
  fieldWall([[-19548,-4708],[-19539,-4686],[-19523.89,-4686.64]],.93,true)
  fieldWall([[-19522.1,-4686.72],[-19491,-4688],[-19484,-4716]],.93,true)
  const gate=site(0,0,-19523,-4686.68,-.045)
  for(const k of sides){
    const x=.893*k
    gate.box(x,.49,0,.167,1.49,.159,oak)
    gate.obstacle(x,0,.17,.16)
  }
  const leaf=face(gate,-.81,0,pi/2)
  const sill=gradedSill(leaf,.77,1.47,.06)
  for(let j=0;j<10;j++)leaf.box(.087+j*.16,sill+.57,0,.132,1.13,.059,oak)
  for(const y of [.22,.89])leaf.box(.796,sill+y,.06,1.6,.117,.074,oak)
  leaf.beam(.064,sill+.29,.061,1.49,sill+.86,.061,.084,oak)
  gate.obstacle(-.81,-.78,.14,1.6)
  path([[-19523,-4679],[-19523,-4686.68],[-19520,-4689],[-19519.6,-4692.5]],1.49)
  broadleaf(g,-19511.36,-4691.65,10.84)
}
