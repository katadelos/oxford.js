import {gardenBay,hallBay,pavilionBay,pavilionArms} from './houseOriel.js'
import {glazed} from './houseGlass.js'
import {statue} from '../activity/people/statue.js'
import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {face,sides,pi,pitch} from '../architecture/range.js'
import {building} from '../architecture/building.js'
import {facade} from '../core/facade.js'
import {site} from '../core/site.js'
import {hoodMould} from '../architecture/hood.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {range,plate,leaf,ash,trim,weather,buff,light,surround,vault} from './houseStone.js'
import {tomAngle} from '../survey/tomSurvey.js'
import {streetLeaf} from './tomStreet.js'

const ink=new Color("#34302c"),R=pi/2,slate='#68696b',lead='#54524b'
const pivot=()=>site(0,0,464,508,-tomAngle)
const evidence='Dearmer, The Cathedral Church of Oxford (1899), pp.44–45. OHC POX0118351 (1902), POX0064518 (1900–10), POX0071922 (1904).'
const inferred='Moulding sections, glazing, chambers hidden behind the arcades and rear details'

// North wall of the Hall in POX0118351 and POX0064518. The first
// western opening drops through the lower string. The other seven
// stand above the panelled apron. Individual cusps are interpretive.
function hallLight(f,id,x,tall){
  if(costs)f=costs.part(f,id)
  const b=tall?6.44:8.97,t=14.75,m=tall?9.67:11.43,holes=[]
  for(const i of [-3,-1,1,3]){
    const u=i*.411,r=.364
    const top=Math.abs(i)===3?13.76:14.26
    const half=k=>[[r,-.44],[.322,-.297],[.196,-.254],[.206,-.137],[.145,-.061]]
      .map(([dx,dy])=>[u+k*dx,top+dy])
    holes.push([[u-r,b+.19],[u-r,m-.072],[u+r,m-.072],[u+r,b+.19]])
    holes.push([[u-r,m+.072],...half(-1),[u,top],...half(1).reverse(),[u+r,m+.072]])
  }
  for(const k of sides)holes.push([[.896,13.77],[.99,13.96],[1.14,14.01],[.917,14.21]].map(([u,y])=>[k*u,y]))
  holes.push([[-.173,14.374],[0,14.258],[.173,14.374],[0,14.511]])
  plate(f,id,x,b,3.68,t-b,1.14,4,holes,'hall')
  const draw=mouldings(f)
  for(const i of [-3,-1,1,3]){
    const u=x+i*.411
    const iron=(a,y,c,d)=>draw(ink,[a,y,-.337],[c,y,-.337],[c,d,-.337],[a,d,-.337])
    iron(u-.014,b+.19,u+.014,Math.abs(i)===3?13.72:14.21)
    for(let y=b+.74;y<13.47;y+=.57)iron(u-.34,y,u+.34,y+.028)
  }
}
function hallShell(s){
  return glazed(range(face(s,13,49.5,pi),'great-hall',43,15,16.13,evidence,{rise:3.3,base:-2.9,inferred}))
}
export function hallWindow(part){
  const hall=hallShell(pivot())
  const tall=part==='great-1'
  hallLight(hall.front,part,tall?18.75:13.39,tall)
  return leaf
}

function crest(f,h,n){
  const bay=f.w/n
  f.box(0,h-.31,0,f.w,.61,.52,ash)
  for(const y of [h-.562,h])f.box(0,y,.047,f.w,.138,.645,trim)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*bay
    f.box(x,h+.27,.02,bay*.525,.545,.46,ash)
    f.box(x,h+.557,.02,bay*.625,.122,.571,trim)
    if(i%3===1)f.box(x,h-.32,.289,.294,.331,.179,weather)
  }
}
function pinnacle(f,x,y,z,k=1){
  const tower=(dy,r,R,h,col)=>f.cyl(x,y+dy*k,z,r*k,R*k,h*k,col,8,0,0,pi/8)
  tower(.45,.263,.263,.946,trim)
  for(const a of [.115,.77,.94])tower(a,.346,.354,.106,weather)
  tower(1.64,.018,.312,1.312,trim)
  for(let i=0;i<5;i++)tower(1.07+i*.225,.31-i*.055,.37-i*.055,.114,trim)
  tower(2.32,.025,.124,.289,trim)
}
function flat(f,id,x,y,n,h,w=.67*n+.196,bars=0){
  f.opening({id,x,y,width:w,height:h,kind:'square',lights:n,bars,rows:Math.max(2,Math.round(h/.429)),trim,sill:weather})
  hoodMould(f,{x,spring:y+h/2+.081,radius:w/2+.097,drop:.288,thickness:.104})
}
function stair(f,i,x,sill=.84){
  f.door({id:'stair-'+i,x,width:1.433,height:2.39,sill,kind:'boarded',paint:'#4f3728',trim})
  f.box(x,sill-.047,.219,1.86,.132,.618,weather)
  flat(f,'overdoor-'+i,x,sill+3.05,3,.748,1.426)
}
function arcade(f,x,bay){
  const u=x-bay/2
  surround(f,x,3.56,3.56,bay/2-.105,1.794,true,.01,.171)
  surround(f,x,3.56,3.56,bay/2-.159,1.729,true,.148,.111)
  f.box(u,2.14,.087,.23,2.98,.38,trim)
  for(const k of sides)f.cyl(u+k*.11,2.214,.208,.068,.075,2.687,weather,8)
  for(const y of [.934,1.212,3.541,3.686])f.box(u,y,.149,.43,.158,.543,trim)
}
function downpipe(f,x,h){
  f.cyl(x,h/2,.228,.06,.06,h,lead,8)
  f.box(x,h-.071,.177,.314,.332,.327,lead)
  for(let y=h-.69;y>0;y-=2.34)f.box(x,y,.153,.216,.106,.318,lead)
}
function rooms(f,n,doors,west=false,skip=[]){
  const step=f.w/n
  for(const y of [5.944,6.087])f.box(0,y,.03,f.w,.151,y>6?.251:.386,trim)
  if(west)rail(f,10.91,n)
  else crest(f,10.81,n*3)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*step
    if(i%2===0)flat(f,'upper-'+i,x,7.83,2,2.68,1.624,1)
    else for(const k of sides)flat(f,'short-'+i+'-'+k,x+k*.863,7.216,1,1.415,.819)
    if(i%3===1&&!skip.includes(i)&&!skip.includes(i-1))downpipe(f,x-step/2,10.02)
    if(!west&&!skip.includes(i))arcade(f,x,step)
    if(skip.includes(i))continue
    if(doors.includes(i))stair(f,i,x)
    else if(i%4===0)for(const k of sides)flat(f,'pair-'+i+'-'+k,x+k*1.01,3.142,2,1.71,1.33)
    else flat(f,'room-'+i,x+(i%3-1)*.53,3.12,i%3===1?1:2,1.65)
  }
}

// The old masonry arcade is shallow and blind. Its shafts sit on the
// terrace, behind the free-standing plinths. Plate on p.44 predates
// the battlements and matching west arcade in POX0071922.
function rail(f,h,n){
  const step=f.w/n,bars=Math.round(step/.394)
  f.box(0,h-.32,0,f.w,.65,.45,ash)
  for(const y of [h-.52,h,h+.847])f.box(0,y,.041,f.w,.143,.51,trim)
  const draw=mouldings(f)
  for(let i=0;i<n;i++){
    const x=(i-n/2)*step
    f.box(x,h+.427,0,.294,.85,.375,ash)
    for(let j=1;j<bars;j++){
      const u=x+j*step/bars
      let a=.108,b=.059
      for(const [r,y] of [[.053,.3],[.126,.427],[.057,.555],[.11,.79]]){
        for(const k of sides){
          draw(light,[u-a,h+b,k*a],[u+a,h+b,k*a],[u+r,h+y,k*r],[u-r,h+y,k*r])
          draw(buff,[u+k*a,h+b,-a],[u+k*a,h+b,a],[u+k*r,h+y,r],[u+k*r,h+y,-r])
        }
        a=r;b=y
      }
    }
  }
}
function stack(f,x,h,z){
  f.box(x,h+1.58,z,1.55,3.78,.911,weather)
  for(const y of [h+2.864,h+3.37])f.box(x,y,z,1.79,.184,1.145,trim)
  for(const k of [-1,0,1]){
    f.cyl(x+k*.489,h+3.79,z,.144,.18,.722,weather,8)
    f.cyl(x+k*.489,h+4.09,z,.19,.19,.114,trim,8)
  }
}

// Full-height pairs in the east house, then two storeys over the
// loggia. 1893 drainage plan, Earth 464,455 heading 177° and 186°.
// The adjacent house has an oriel on a stepped stone bracket.
function garden(f){
  for(const y of [1.14,4.48,9.87])f.box(0,y,.062,f.w,.19,.35,trim)
  for(const [i,x] of [-30.74,-26.74,-23.61,-19.77,-15.24,-12.41].entries()){
    flat(f,'house-'+i,x-3.15,7.05,2,3.07,1.62,1)
    flat(f,'ground-'+i,x-3.15,2.96,2,2.63,1.62,1)
  }
  f.door({id:'garden',x:-20.76,width:1.31,height:2.67,sill:.976,kind:'boarded'})
  for(const [i,u] of [-10.17,-8.16,-3.05,2.47,6.39,10.73,23.93,26.5,29.46,33.37,36.52,39.5].entries()){
    const n=i===0?1:i===1||i===3?3:2,x=u-3.15
    flat(f,'garret-'+i,x,8.89,n,1.17,.57*n+.136)
    if(i!==8&&i!==9){
      flat(f,'upper-'+i,x,6.12,n,1.72)
      if(u<33)flat(f,'lower-'+i,x,2.96,n,2.31,.68*n+.134,1)
    }
    if(i===2||i===5||i===6)downpipe(f,x+1.35,9.88)
    if(u>33){
      f.opening({id:'loggia-'+i,x,y:2.75,width:2.39,height:3.16,kind:'segmental',rise:1.018,lights:1,rows:1,bars:0,blind:true})
      f.box(x,2.75,-.404,2.39,3.16,.093,weather)
      surround(f,x,1.17,3.312,1.195,1.018,false)
    }
  }
  gardenBay(face(f,24.59,0),f)

}
function northAndSouth(s){
  const north=range(face(s,-3.15,-46.5),'tom-quad/north',76.7,11,10.07,evidence,{rise:1.34,base:-2.9,inferred})
  rooms(north.front,16,[2,6,10,14])
  garden(north.rear)
  for(const u of [-32,-14,4,23,32])stack(north.front,u+3.15,10.07,-5.5)
  const south=range(face(s,-25,48.1,pi),'tom-quad/buttery',33,12.2,10.3,evidence,{rise:1.34,base:-2.9,inferred})
  rooms(south.front,7,[2,5])
  for(const x of [-35,-21,-14])stack(south.rear,x+25,10.3,-6.1)
  const f=south.rear
  for(let j=-3;j<=3;j++){
    flat(f,'upper-'+j,j*4.51,7.37,2,2.33,1.53,1)
    if(j===1)stair(f,j,j*4.51,.39)
    else flat(f,'lower-'+j,j*4.51,2.66,2,1.82)
  }
  for(const y of [.62,5.23,10.18])f.box(0,y,.08,33,.21,.46,trim)
}

// The court starts inside each corner. Keep the solid returns and
// roof over the full depth. tomStreet supplies the outer facing.
function west(s,name,z,d,h,centre,w,n,doors,stacks){
  const plane=face(s,-41.5,centre,R)
  const model=building(plane,{id:'christ-church/tom-quad/'+name,period:1899,source:evidence,
    inferred,width:w,depth:11,base:-2.9,eaves:h,wall:ash})
  const f=model.elevation('front',plane)
  f.cut=facade(f,w,h,-2.9,ash,leaf)
  f.box(centre-z,(h-2.9)/2,-(11+leaf-streetLeaf)/2,d,h+2.9,11-leaf-streetLeaf,ash)
  for(const k of sides){
    const gap=(d-w)/2+k*(centre-z)
    if(gap>.001)f.box(k*(w+gap)/2,(h-2.9)/2,-leaf/2,gap,h+2.9,leaf,ash)
  }
  f.block(centre-z,-5.5,d,11)
  pitch(f,centre-z,h,-(11-streetLeaf)/2,d,11-streetLeaf,1.05,slate,ash)
  rooms(f,n,doors,true)
  for(const u of stacks)stack(f,centre-u,h,-5.5)
}
function east(s){
  const plane=face(s,42.5,-.25,-R)
  const model=building(plane,{id:'christ-church/tom-quad/east',period:1899,source:evidence,inferred,
    width:81.5,depth:11,base:-2.9,eaves:10.2,wall:ash})
  const f=model.elevation('front',plane),g=model.elevation('rear',face(plane,0,-11,pi))
  for(const side of [f,g]){
    side.cut=facade(side,81.5,10.2,-2.9,ash,leaf)
    for(const [z,w,top] of [[17.6,4.9,5.4],[37.75,5.5,5.94]]){
      const x=(z+.25)*(side===f?1:-1)
      side.cut(x,(top-2)/2,w,top+2)
      side.part(z===17.6?'cathedral':'cloister',{x,y:top/2,width:w,height:top,kind:'passage'})
    }
  }
  for(const [z,d] of [[-12.925,56.15],[27.525,14.95]]){
    f.box(z+.25,3.65,-5.5,d,13.1,11-leaf*2,ash)
    f.block(z+.25,-5.5,d,11)
    pitch(f,z+.25,10.2,-5.5,d,11,1.05,slate,ash)
  }
  for(const [z,d,base,h] of [[17.6,4.9,5.4,10.2],[37.75,5.5,5.94,12.74]]){
    f.box(z+.25,(10.2+base)/2,-5.5,d,10.2-base,11-leaf*2,ash)
    if(h>10.2)f.box(z+.25,(h+10.2)/2,-5.5,d,h-10.2,11,ash)
    pitch(f,z+.25,h,-5.5,d,11,1.05,slate,ash)
  }
  rooms(f,17,[2,6,9,13],false,[11,12,15,16])
  portals(f)
  for(const k of sides)flat(f,'portal-side-'+k,k>0?20.927:14.41,3.25,1,1.43,.8)
  for(const z of [-34,-18,-8,8])stack(f,z+.25,10.2,-5.5)
  for(const y of [1.04,4.36,9.95])g.box(12.925,y,.055,55.65,.17,.31,trim)
  for(let j=-6;j<=6;j++){
    const x=15.75+3.92*j
    flat(g,'upper-'+j,x,7.12,j%4===1?3:2,2.79,undefined,1)
    if(j===1||j===6)stair(g,j,x)
    else flat(g,'lower-'+j,x,2.84,2,1.97)
  }
}
export function buildChambers(s){
  west(s,'north-west',-25.95,44.1,10.67,-22.45,37.1,8,[2,6],[-37,-23,-11])
  west(s,'south-west',31.7,44.6,10.86,25.7,32.6,7,[1,5],[14.7,24,36.8,45])
  northAndSouth(s)
  east(s)
}
export function quadChambers(){buildChambers(pivot())}

// The two portals to the cathedral each have their own shaft and
// soffit. The wider passage at the southern end is for the cloister.
function portals(f){
  f.box(17.85,3.65,-5.5,.88,13.1,11,ash)
  f.block(17.85,-5.5,.88,11)
  for(const [x,r,y,rise,top] of [[16.405,1.005,3.7,1.07,5.4],[19.295,1.005,3.7,1.07,5.4],[38,2.75,3.6,1.75,5.94]]){
    vault(f,x,y,r,rise,top,11,true)
    for(const k of sides){
      const f2=k>0?face(f,x,0):face(f,x,-11,pi)
      surround(f2,0,.11,y,r+.155,rise+.155,true,.022,.16)
      if(k<0)surround(f2,0,y,y,r,rise)
      for(const j of sides)f2.box(j*(r+.137),y,.089,.365,.183,.412,trim)
    }
    for(const z of [-2.13,-4.31,-6.62,-8.78])surround(f, x,y,y,r-.066,rise-.064,true,z,.083)
  }
}
export function buildHall(s){
  const hall=hallShell(s)
  for(const f of [hall.front,hall.rear]){
    const north=f===hall.front
    for(const y of [1.06,5.98,8.31,15.77])f.course({y,z:.04,height:.181,depth:.394,material:trim})
    crest(f,16.51,25)
    for(let j=0;j<8;j++){
      const x=(north?1:-1)*(18.75-j*5.36)
      if(north)arcade(f,x,5.36)
      if(!north&&(j===1||j===2))continue
      if(j===3&&north)stair(f,j,x)
      else flat(f,'low-'+j,x,3.09,3,1.47,1.689)
      hallLight(f,'great-'+(j+1),x,j===0&&north)
      if(north&&j>0)for(let i=-2;i<=2;i++){
        const u=x+i*.764
        f.box(u,7.512,.041,.691,1.46,.114,weather)
        f.box(u,7.473,.096,.559,1.254,.071,ash)
        surround(f,u,7.77,7.77,.232,.231,true,.112,.052)
      }
    }
    for(let i=-4;i<=4;i++){
      const x=i*5.36
      if(!north&&i===-2)continue
      f.box(x,11.21,.18,.58,10.24,.73,ash)
      for(const y of [8.17,14.5,16.31])f.box(x,y,.34,.77,.2,.92,trim)
      pinnacle(f,x,16.45,.356,1.14)
    }
  }
  for(const f of [hall.right,hall.left]){
    f.opening({id:'gable',x:0,y:12.91,width:5.96,height:5.83,kind:'tracery',lights:6,bars:1,rows:10,rise:1.68,pattern:'panel'})
    surround(f,0,14.145,14.145,3.042,1.766)
    for(const k of sides)f.beam(0,19.57,.073,k*7.49,16.19,.073,.214,trim)
  }
  hallBay(face(s,1,57),hall.model)
  const link=range(face(s,36.5,49,pi),'hall-link',4,14,12.11,evidence,{rise:.94,base:-2.9,inferred})
  for(const f of [link.front,link.rear]){
    flat(f,'upper',0,8.29,3,3.17,2.15,1)
    flat(f,'lower',0,3,2,1.59,1.52)
    crest(f,12.32,3)
    if(f===link.front)arcade(f,0,4)
  }
}
export function greatHall(){buildHall(pivot())}

export function buildKillcanon(s){
  const g=range(face(s,37.9,-46.5),'killcanon',9.08,11.5,14.67,evidence,{base:6.63,block:false,inferred})
  s.box(47.05,4.05,-46.5,12.9,13.9,11,ash)
  s.block(47.05,-46.5,12.9,11)
  vault(face(s,37.9,-41),0,4.12,2.7,1.92,6.63,11,true)
  for(const f of [g.front,g.rear]){
    crest(f,14.55,6)
    surround(f,0,.78,4.12,2.72,1.97,true,0,.214)
    surround(f,0,.78,4.12,2.961,2.18,true,.076,.224)
    for(const k of sides){
      f.box(k*3.84,7.26,.32,.84,14.5,.86,ash)
      for(const y of [4.16,7.2,11.88,14.38])f.box(k*3.84,y,.43,1.06,.24,1.14,trim)
      pinnacle(f,k*3.84,14.55,.318)
      flat(f,'flank-'+k,k*2.42,9.8,1,2.4,.82,1)
    }
    f.box(0,7.74,.5,2.35,.26,1.31,trim)
    surround(f,0,7.86,11.42,1,1.36,true,.07,.211)
    if(f===g.front){
      f.box(0,9.681,.041,1.963,3.62,.155,weather)
      statue(f,'fell',0,7.87,.66,3.44)
    }else flat(f,'rear',0,9.72,3,3.42,1.828,1)
  }
}
export function killcanon(){buildKillcanon(pivot())}

// Bodley and Garner's unfinished bell tower, Dearmer pp.43–45.
// The long faces have two louvred openings, the return has one.
export function buildBodley(s){
  const g=range(face(s,46,49),'bodley-tower',15,17,19,evidence,{base:7.56,block:false,inferred})
  for(const k of sides){
    s.box(46+5.5*k,2.33,49,4,10.46,17,ash)
    s.block(46+5.5*k,49,4,17)
  }
  vault(g.front,0,4.28,3.5,2.68,7.56,17,true)
  surround(g.rear,0,4.28,4.28,3.5,2.68)
  g.front.box(0,19,-8.5,15,.243,17,slate)
  for(const f of [g.front,g.rear,g.left,g.right]){
    const end=f===g.front||f===g.rear
    for(const y of [8.26,12.64,18.65])f.box(0,y,.05,f.w,.31,.623,trim)
    crest(f,19.74,10)
    if(end)surround(f,0,.42,4.28,3.68,2.86,true,.146,.206)
    else{
      f.box(0,15.53,.41,.9,6.75,.95,ash)
      pinnacle(f,0,18.68,.6,1.425)
    }
    for(let j=-8;j<=8;j++){
      f.box(j*.79,19.06,.312,.56,.52,.088,weather)
      surround(f,j*.79,18.93,18.93,.236,.262,true,.355,.058)
    }
    for(const k of end?[0]:sides){
      const x=k*3.34
      f.opening({id:'belfry-'+k,x,y:15.47,width:2.94,height:4.88,kind:'tracery',lights:3,rows:9,bars:0,rise:1.81,pattern:'panel'})
      surround(f,x,13.03,16.1,1.48,1.83,true,.004,.167)
      for(let j=0;j<9;j++)for(const i of [-1,0,1])
        f.box(x+i*.98,13.27+j*.313,-.084,.867,.148,.101,'#534839',0,0,.426)
      const width=end?5.97:4.62
      f.opening({id:'gallery-'+k,x:k*3.78,y:10.55,width,height:3.24,kind:'tracery',
        lights:end?7:5,rows:6,bars:1,rise:.66,pattern:'panel'})
    }
  }
  for(const e of sides)for(const r of sides){
    const x=46+r*6.45,z=49+e*7.37
    s.cyl(x,11.28,z,1.65,1.65,23.14,ash,8,0,0,pi/8)
    for(const y of [8.34,12.61,18.77,22.42,23.07])s.cyl(x,y,z,1.79,1.79,.23,trim,8,0,0,pi/8)
    for(let i=0;i<8;i++){
      const a=i*pi/4,f=face(s,x+1.53*Math.sin(a),z+1.53*Math.cos(a),a)
      f.box(0,23.53,0,.69,.81,.37,ash)
      f.box(0,23.98,0,.78,.13,.46,trim)
      f.box(0,21.39,.031,.52,1.74,.137,'#493e30')
      surround(f,0,20.49,22.17,.27,.471)
      for(const k of sides)f.box(.42*k,21.1,.1,.13,2.76,.26,trim)
      f.box(0,17.69,.06,.41,2.73,.12,weather)
    }
  }
  for(let j=0;j<6;j++){
    const f=face(s,46,42.13+j*2.73)
    surround(f,0,3.13,4.26,3.33,2.58,true,0,.175)
    for(const k of sides)for(const d of sides)f.beam(3.31*k,4.28,0,0,6.83,1.31*d,.147,trim)
    f.cyl(0,6.771,0,.243,.166,.262,weather,8)
  }
}
export function bodleyTower(){buildBodley(pivot())}

// OHC POX0144770 (c.1900) and Street View T4PnnlutwHwYWztnBwCEsw.
// The four-light oriel stands clear of the north stair turrets.
function pavilion(s,north){
  const [x,z,h]=north?[-55.4,-47.15,10.19]:[-54.46,53.39,12.57]
  const name=north?'north-pavilion':'south-pavilion'
  const g=range(face(s,x,z,-R),'st-aldate/'+name,9.6,6.8,h,
    'OHC POX0144770 (c.1900), Street View T4PnnlutwHwYWztnBwCEsw and KFN-tD0otT_8JGkOlJiMcg.',{base:-2.9,inferred})
  const f=g.front
  rail(f,h,3)
  for(const y of [1.25,5.51])f.box(0,y,.036,9.6,.17,.49,weather)
  if(north){
    flat(f,'lower',0,3.25,2,2.57,1.552,1)
    pavilionBay(f)
    pavilionArms(f)
  }else for(const u of [-1.48,1.48])for(const y of [3.34,8.03])flat(f,'room-'+u+'-'+y,u,y,2,2.75,1.526,1)
  for(const k of sides){
    const centre=face(f,k*4.06,-1.12)
    // The St Aldate's flags run into the splays of the two turrets.
    // Opposite pairs of faces also give the four collision rectangles.
    const apothem=1.78,radius=apothem/Math.cos(pi/8)
    centre.footprintPolygon(Array.from({length:8},(_,i)=>{
      const a=(i+.5)*pi/4
      return [radius*Math.sin(a),radius*Math.cos(a)]
    }))
    for(let i=0;i<4;i++)centre.obstacle(0,0,2*radius*Math.sin(pi/8),2*apothem,i*pi/4)
    centre.cyl(0,(h-2.9)/2,0,1.427,1.427,h+2.9,ash,8,0,0,pi/8)
    for(let i=-4;i<4;i++){
      const a=i*pi/4
      const wall=g.model.elevation('turret-'+k+'-'+i,face(centre,apothem*Math.sin(a),apothem*Math.cos(a),a),{width:1.48})
      wall.cut=facade(wall,1.48,h,-2.9,ash,leaf)
      if(Math.abs(i)>2)continue
      rail(wall,h,1)
      for(const y of [1.25,5.51])wall.box(0,y,.023,1.59,.17,.243,weather)
      if(i===0){
        flat(wall,'upper',0,7.73,1,1.68,.69)
        if(north)flat(wall,'lower',0,3.23,1,1.74,.69)
      }
    }
  }
  const side=north?g.left:g.right
  for(const y of [3.32,7.99])flat(side,'side-'+y,0,y,2,2.53,1.535,1)
  rail(side,h,2)
}
export function buildPavilions(s){
  pavilion(s,true)
  pavilion(s,false)
  const g=range(face(s,-46.37,55.57),'st-aldate/south-return',9.46,5.24,12.24,evidence,{base:-2.9,inferred})
  rail(g.front,12.24,3)
  for(const x of [-3.04,0,3.04])for(const y of [4.07,9.01])flat(g.front,'room-'+x+'-'+y,x,y,2,2.67,1.515,1)
}
export function tomPavilions(){buildPavilions(pivot())}
