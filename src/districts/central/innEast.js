import {house,frontage,ledge,light,lobby,architrave,fillet,cornice,
  stone,dress,green,red,grey,tiles,putty,oak} from '../../union/streetFabric.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {brickHead,gradedSill,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'

const rubble=material('rubble','#c6ae8a'),lime=material('render','#d9c9b1')
const source='OS 25-inch, between the St Mary’s College gate and Shoe Lane. EA roof levels.'
const inferred='Workshop joinery, unrecorded yard elevations, finishes and stacks.'

// The long garden walls step back in pairs. Hold the returns as well as
// the street line so the oblique passage outside Frewin stays open.
export function innEast(s){
  function wall(x,z,X,Z,h,wall){
    const f=frontage(s,[x,z],[X,Z])
    f.box(0,h/2-.38,0,f.w,h+.76,.39,wall)
    f.block(0,0,f.w,.4)
    ledge(f,0,h-.033,f.w+.073,fillet,.169,stone,.419)
  }
  function range(id,from,to,depth,eaves,rise,wall,cover=grey,pots=[],ends=[]){
    return house(s,{id:'new-inn-hall/'+id,source,inferred,from,to,depth,eaves,rise,
      wall,cover,pots,ends,setback:.413})
  }
  function shopLight(f,x,y,w,h,paint=putty){
    light(f,'workroom-'+x+'-'+y,x,y,w,h,w>1.2?4:2,'casement',h>2?5:3,paint)
    if(paint===green)brickHead(f,x,y+h/2,w,red)
    else ledge(f,x,y+h/2,w+.236,fillet,.01,stone)
  }
  function door(f,x,paint=oak,w=1.194,h=2.351){
    const sill=gradedSill(f,x,w,.128)
    historicDoor(f,{id:'yard',x,width:w,height:h,sill,head:'segmental',hardware:'strap',
      boards:w>1.5?5:9,paired:w>1.5,paint,trim:stone,z:-.208})
    f.box(x,sill-.123,-.021,w+.211,.245,.477,stone)
  }

  const stable=range('frewin-yard',[167.81,251.34],[181.2,246.88],3.62,5.95,1.56,rubble,tiles,[[5.81,2]])
  for(const x of [-5.4,-2.72,0,2.72,5.4]){
    shopLight(stable.front,x,4.61,.876,1.12)
    if(!x)door(stable.front,x,oak,1.756,2.62)
    else shopLight(stable.front,x,1.74,.93,1.32)
  }
  wall(159.06,250.49,167.74,247.59,2.27,rubble)
  wall(160.29,254.62,182.16,247.55,2.23,red)
  wall(170.9,261.1,183.56,257.42,1.97,rubble)
  const shed=range('tool-shed',[169.82,258.06],[174.63,256.63],2.23,2.88,.93,red)
  door(shed.front,1.21)
  shopLight(shed.front,-1.12,1.54,.87,1.06,green)

  const shop=range('workroom',[184.38,263.5],[171.03,267.61],4.61,4.31,1.63,red,tiles,[[-5.68,2]])
  for(const x of [-5.31,-2.73,0,2.73,5.31]){
    if(!x)door(shop.front,0,green,1.76,2.78)
    else shopLight(shop.front,x,2.38,1.58,2.17,green)
    shopLight(shop.rear,x,2.41,1.39,1.96)
  }
  wall(165.18,269.79,171.47,267.69,1.71,red)
  wall(167.26,273.31,183.86,268.16,1.98,rubble)
  const store=range('stone-store',[185.94,268.02],[173.26,271.64],5.14,4.82,1.88,rubble)
  for(const x of [-4.75,-1.56,1.56,4.75]){
    if(x===1.56)door(store.front,x)
    else shopLight(store.front,x,2.32,1.34,2.23)
    shopLight(store.rear,x,2.83,.89,1.47)
  }
  wall(176.1,276.45,187.48,273.36,1.94,red)
  wall(178.93,285.72,189.42,283.38,2.19,rubble)
  // Terminate at the angled rear of No.20. Keep all four stations.
  const back=range('east-row',[179.17,283.57],[188.69,280.98],4.42,5.67,1.91,red)
  for(const x of [-3.71,-1.239,1.239,3.71]){
    light(back.front,'upper-'+x,x,4.17,1.08,1.64,3)
    brickHead(back.front,x,4.99,1.08)
    if(x===-1.239)door(back.front,x)
    else shopLight(back.front,x,1.5,.97,1.24,green)
  }

  // HE 1322814, RCHM 127. One sash over a stucco front, Welsh slate.
  // Shutters and lower lights inferred before the later shop fitting.
  const {front:f}=range('20',[169.33,281.63],[171.76,287.87],8.41,6.25,2.43,lime,grey,[[2.39,3]])
  light(f,'ground',1.6,1.94,2.18,1.91,6,'sash',4,putty,{drape:'#785844'})
  architrave(f,1.6,1.94,2.18,1.91)
  const spring=lobby(f,-1.48,1.127,2.183,{round:true,fan:.547,setback:.398,wall:lime})
  architrave(f,-1.48,(spring+.547+.17)/2,1.369,spring+.547-.17)
  light(f,'upper',0,4.69,1.41,1.81,3,'sash',4,putty,{blind:.274})
  const shutter=retain(f,'shutters')
  for(const k of sides){
    const x=k*1.113
    for(const j of sides){
      shutter.box(x+j*.283,4.69,.093,.075,1.985,.095,green)
      shutter.box(x,4.69+j*.927,.096,.605,.133,.086,green)
      shutter.cyl(x-.329*k,4.69+j*.66,.112,.024,.024,.223,'#383433',8)
    }
    for(let i=-7;i<=7;i++)shutter.box(x,4.69+i*.114,.087,.522,.119,.032,'#435645',0,0,.53)
  }
  ledge(f,0,3.061,f.w,cornice,0,dress,.226)

  const corner=range('shoe-corner',[171.76,287.87],[175.83,298.34],4.91,7.23,1.82,red,grey,[[-4.35,2]],[1])
  for(const x of [-4.16,-1.39,1.39,4.16]){
    light(corner.front,'upper-'+x,x,5.32,1.17,2.04,3,'sash',6,putty,{drape:'#785544'})
    brickHead(corner.front,x,6.34,1.17)
    if(x===1.39){
      const top=lobby(corner.front,x,1.156,2.293,{paint:'#643633',fan:.369,setback:.37})
      ledge(corner.front,x,top+.402,1.921,fillet,.227,dress,.281)
    }else{
      light(corner.front,'lower-'+x,x,1.98,1.45,2.11,3,'sash',4,putty,{blind:x<0?.263:.486})
      brickHead(corner.front,x,3.035,1.45)
    }
    light(corner.rear,'rear-'+x,x,5.34,1.09,1.67)
  }
  for(const y of [1.94,5.27]){
    light(corner.returns[1],'return-'+y,0,y,1.71,1.83,3,'sash')
    brickHead(corner.returns[1],0,y+.915,1.71)
  }
  const lane=range('shoe-yard',[180.41,296.85],[190.78,293.51],4.71,5.69,1.89,rubble,grey,[[4.28,2]])
  for(const x of [-3.77,-1.24,1.24,3.77]){
    light(lane.front,'loft-'+x,x,4.36,1.02,1.36,2)
    if(x===-1.24)door(lane.front,x)
    else shopLight(lane.front,x,1.66,1.08,1.49)
  }
  // The north wing runs up to the rear wall of the lane range.
  const wing=range('shoe-wing',[188.83,285.54],[182.94,287.23],3.46,6.38,2.15,red)
  for(const x of [-1.44,1.44])shopLight(wing.front,x,4.52,1.08,1.64,green)
}
