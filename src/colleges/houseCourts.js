import {site} from '../core/site.js'
import {face,pi,sides} from '../architecture/range.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {section} from '../architecture/profiles.js'
import {column} from '../architecture/classical/orders.js'
import {entablature,pediment as libraryPediment} from '../architecture/classical/portico.js'
import {building} from '../architecture/building.js'
import {range,light,ash,trim,weather,surround,vault} from './houseStone.js'

const turn=.126
const evidence='Peckwater, OHC POX0118474 (Taunt, 1890), POX0118463 (1907). OS XXXIII.15.23, EA DSM'
function sash(f,id,x,y,width,height,lights=3,rows=4){
  f.opening({id,x,y,width,height,lights,rows,kind:'sash'})
}
function band(f,y,height=.19,depth=.39){
  f.course({y,height,depth,z:depth*.34,material:trim})
}
function pediment(f,x,y,w,h,z,round=false){
  const r=w/2
  f.box(x,y,z,w+.17,.146,.39,trim)
  if(round)surround(f,x,y,y,r,h,false,z,.112)
  else{
    f.gable(x,y,z,.29,h,w,ash,pi/2)
    const quad=mouldings(f)
    section([[x-r,y],[x,y+h],[x+r,y]],[[0,z-.13],[0,z+.254],[.074,z+.254],[.142,z+.146],[.142,z-.13]],
      (...p)=>quad(light,...p))
  }
}
function order(f,x,z,b,h,r){
  const crown=b+h
  f.box(x,b+.09,z,r*2.87,.18,r*2.87,trim)
  f.cyl(x,b+h/2,z,r*.79,r,h-.46,ash,16)
  for(const [y,k,l] of [[b+.22,1.25,1.31],[b+.34,1.08,1.19],[crown-.63,.96,.92],[crown-.34,1.26,.93]])
    f.cyl(x,y,z,k*r,l*r,.22,trim,16)
  const quad=mouldings(f)
  for(let i=-4;i<=4;i++){
    const point=(a,k,y)=>[x+r*k*Math.sin(a),crown-y,z+r*k*Math.cos(a)]
    const t=i*pi/8,tip=point(t,1.396,.252),root=point(t,.89,.742)
    for(const k of sides){
      const edge=point(t+k*.189,1.039,.401)
      quad(light,root,edge,tip,point(t,1.31,.439))
    }
  }
  f.box(x,crown-.09,z,r*2.84,.18,r*2.84,trim)
}
function rail(f,x,y,w,n,h){
  for(const v of [0,h])f.box(x,y+v,.17,w,.145,.471,trim)
  const quad=mouldings(f)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    let last
    for(const [t,r] of [[0,.118],[.13,.119],[.26,.079],[.46,.126],[.81,.062],[.91,.117],[1,.117]]){
      const ring=Array.from({length:6},(_,i)=>[u+r*Math.cos(i*pi/3),y+t*h,.17+r*Math.sin(i*pi/3)])
      if(last)for(let j=0;j<6;j++)quad(light,last[j],last[(j+1)%6],ring[(j+1)%6],ring[j])
      last=ring
    }
  }
}

// Three inward-facing ranges. The attic is below the cornice. Only the
// stacks and central pediment break the parapet in Taunt's court views.
function peck(s,name,w){
  const g=range(s,'peckwater/'+name,w,9.2,10.97,evidence,{rise:2.8,roof:'#525962'})
  const f=g.front,bay=w/15
  for(let j=-1;j<=1;j++){
    const u=j*5*bay
    s.box(u,13.45,0,1.04,3.67,5.3,weather)
    for(const h of [14.69,15.21])s.box(u,h,0,1.27,.22,5.55,trim)
    for(let i=-3;i<=3;i++)s.cyl(u,15.6,i*.72,.17,.21,.74,weather,8)
  }
  for(let i=0;i<8;i++)f.course({y:.22+i*.416,height:.383,depth:.119,z:.047,material:ash})
  for(const y of [.42,3.42,10.08,10.5,10.92])band(f,y,.21,.63)
  function principal(p,x,j){
    sash(p,'principal-'+j,x,5.76,1.33,2.42,3,5)
    pediment(p,x,7.205,2.02,.489,.19,j%2!==0)
    sash(p,'attic-'+j,x,8.96,1.3,1.12,3,2)
  }
  for(let j=-7;j<=7;j++){
    const x=j*bay
    if(j%5===0){
      f.door({id:'stair-'+j,x,width:1.68,height:2.71,paired:true,sill:.18})
      f.box(x,3.014,.168,2.22,.236,.637,trim)
    }else sash(f,'ground-'+j,x,1.87,1.29,1.79)
    principal(f,x,j)
    if(Math.abs(j)>2)rail(f,x,11.06,bay,6,.81)
    // Bear Lane, Street View 2vzgOA6a-ReqzwBtKwshtQ, June 2022.
    sash(g.rear,'cellar-'+j,x,1.91,1.31,1.72)
    sash(g.rear,'chamber-'+j,x,5.64,1.34,2.47,3,5)
    if(j%2===0)sash(g.rear,'attic-'+j,x,9.01,1.31,1.49,3,3)
  }
  for(const y of [.48,3.57,10.71])band(g.rear,y)
  for(let i=0;i<=15;i++){
    const x=(i-7.5)*bay
    if(Math.abs(i-7.5)<=2.5)order(f,x,.32,3.57,6.55,.398)
    else{
      f.box(x,6.9,.09,.59,6.8,.4,ash)
      for(const y of [3.67,9.9,10.18])f.box(x,y,.163,.93,.21,.63,trim)
    }
    f.box(x,11.47,.16,.534,.99,.56,trim)
  }
  for(const y of [3.42,10.59,10.97])f.box(0,y,.46,bay*5+.96,.26,1.12,trim)
  pediment(f,0,11.18,5*bay+1.13,3.17,.65)
  const wreath=Array.from({length:21},(_,i)=>[.65*Math.cos(i*pi/10),12.44+.65*Math.sin(i*pi/10)])
  const relief=mouldings(f)
  section(wreath,[[-.14,.78],[-.078,.96],[.081,.96],[.14,.78]],(...p)=>relief(light,...p))
  if(name!=='north')for(const end of [g.left,g.right]){
    for(const y of [.51,3.58,10.28,10.91])band(end,y)
    for(const j of [-1,0,1]){
      sash(end,'lower-'+j,j*2.68,1.96,1.29,1.94)
      principal(end,j*2.68,j)
    }
    for(const j of [-1.5,-.5,.5,1.5])end.box(j*2.68,6.92,.17,.52,6.42,.49,trim)
  }
}

export function buildPeckwater(s){
  peck(face(s,523.24,365.98,turn),'north',47.17)
  peck(face(s,498.19,391.5,pi/2+turn),'west',51.35)
  peck(face(s,552.15,384.69,-pi/2+turn),'east',51.35)
}

// The lower grille follows the semicircle. Radial bars terminate inside
// the glazing rebate and leave the upper timber sash independent.
function grille(f,id,x,b,w,h){
  const r=w/2,y=b+h-r
  f.opening({id,x,y:b+h/2,width:w,height:h,kind:'segmental',lights:1,rows:6,rise:r,bars:0})
  surround(f,x,b,y,r,r,false,.06,.22)
  const quad=mouldings(f)
  for(let i=-4;i<=4;i++){
    const a=pi*i/10,u=x+.967*r*Math.sin(a),v=y+.967*r*Math.cos(a)
    const dx=.022*Math.cos(a),dy=-.022*Math.sin(a)
    quad(light,[x-dx,y-dy,-.03],[x+dx,y+dy,-.03],[u+dx,v+dy,-.03],[u-dx,v-dy,-.03])
  }
  for(let i=-2;i<=2;i++){
    const u=x+i*w/6
    quad(light,[u-.023,b,-.03],[u+.023,b,-.03],[u+.023,y,-.03],[u-.023,y,-.03])
  }
  f.box(x,y,.01,w,.097,.118,trim)
  f.box(x,b+h,.118,.367,.436,.352,trim)
}

// POX0118463, 1907. Smooth giant order, square dies and continuous
// entablature above the reading room. Leaf carving and bed profiles inferred.
const giant={z:.84,y:1.41,height:13.53,radius:.64,order:'corinthian',colour:ash,trim}
function pedestals(f,x){
  f.box(x,.726,.84,1.85,1.368,1.86,weather)
  f.box(x,17.04,.27,1.01,1.76,.96,trim)
}

function libraryBeam(f,width){
  entablature(f,{width,y:14.94,height:1.33,depth:1.66,colour:trim})
}

// Keep the isolated order in its survey frame. Use the same level for
// the capital and bed in the full range and in the section through one bay.
export function libraryDetail(part){
  const s=face(site(0,0,530,424.7,-turn-pi),0,6.8)
  const model=building(s,{id:'christ-church/library',source:evidence,period:1899,
    width:5.94,depth:1.8,eaves:18,wall:ash})
  const f=model.elevation('front',s)
  const [y,width,height]={order:[8.2,3.1,16.4],capital:[14.79,2.4,3.52],
    base:[1.335,2.23,2.67],cornice:[15.61,4.6,2.8]}[part]
  f.part(part,{x:0,y,z:.84,width,height,kind:'order'})
  if(part!=='cornice'){pedestals(f,0);column(f,giant)}
  if(part!=='base')libraryBeam(f,5.94)
}

export function buildLibrary(s){
  const g=range(s,'library',46,13.6,16.27,evidence,{rise:3.27,roof:'#6b6768'})
  const f=g.front
  for(const y of [.48,6.91,7.47])band(f,y,.29,.794)
  libraryBeam(f,46.43)
  f.box(0,17.9,.53,46.43,.31,1,trim)
  for(let i=0;i<12;i++)f.course({y:.28+i*.55,height:.51,z:.024,depth:.108,material:ash})
  for(let j=-3;j<=3;j++){
    const x=j*5.94
    if(j)grille(f,'arcade-'+j,x,1.37,2.35,4.08)
    else{
      f.door({id:'entrance',width:2.78,height:3.68,sill:.34,paired:true})
      f.opening({id:'fan',kind:'segmental',rise:1.39,bars:0,x:0,y:4.781,width:2.78,height:1.452,lights:5,rows:1})
      surround(f,0,.17,4.12,1.4,1.4,false,.129,.29)
      for(let i=0;i<3;i++)f.box(0,.104*i,.98-i*.34,3.68+.24*(2-i),.148,1.48,trim)
    }
    sash(f,'reading-'+j,x,10.84,2.034,4.06,5,8)
    libraryPediment(f,{x,y:13.08,width:3.09,rise:.74,z:.31,round:j%2===0,colour:trim})
    rail(f,x,16.34,5.94,10,1.47)
  }
  const centres=Array.from({length:8},(_,i)=>({x:(i-3.5)*5.94}))
  repeatRelief(f,centres,g=>column(g,giant),g=>column(g,{...giant,distant:true}))
  for(const [i,{x}] of centres.entries()){
    pedestals(f,x)
    f.part('capital-'+i,{x,y:14.79,z:.84,width:2.4,height:3.52,kind:'capital'})
  }
  for(const end of [g.left,g.right]){
    for(const j of [-1,0,1]){
      grille(end,'base-'+j,j*3.36,1.07,2.11,4.16)
      grille(end,'gallery-'+j,j*3.36,8.01,2.36,j?5:6.29)
    }
    for(const u of [-5.72,-1.72,1.72,5.72])end.box(u,8.32,.31,.86,15.7,.69,trim)
    for(const y of [7,15.66,16.25,17.9])end.box(0,y,.24,14,.3,1.12,trim)
    end.box(0,17.04,.2,13.62,1.7,.49,ash)
  }
  for(const k of sides){
    const x=18.55*k
    grille(g.rear,'return-'+k,x,.82,2.63,4.57)
    for(const j of sides)g.rear.box(x+j*3.22,8,.16,1.07,16,.74,trim)
    for(const y of [.51,6.9,7.33,14.9,16.18])g.rear.box(x,y,.32,8.93,.24,.89,trim)
  }
}

// Canterbury Quad, NHLE 1369651. June 2022 Street View
// g8wuoQSgLiyiGM4FxKvH3Q gives the gateway order and attic.
const canterburySource='NHLE 1369651, Street View g8wuoQSgLiyiGM4FxKvH3Q, OS 25-inch'
function wing(s,name,w,n,d){
  const g=range(s,'canterbury/'+name,w,d,10.74,canterburySource,{rise:1.65,roof:'#777b7b'})
  function rooms(f,count,step){
    for(let i=0;i<count;i++){
      // The court side of the gate wing stops against the north range.
      if(name==='gate-north'&&f===g.rear&&i<3)continue
      const u=(i-(count-1)/2)*step
      if(f===g.front&&i===Math.floor(count/2)){
        f.door({id:'entry',x:u,width:1.39,height:2.59,paired:true})
        pediment(f,u,2.947,2.12,.53,.21)
      }else sash(f,'ground-'+i,u,2,1.27,1.95)
      sash(f,'upper-'+i,u,5.58,1.4,2.32,3,5)
      sash(f,'attic-'+i,u,8.83,1.36,1.72,3,3)
    }
    for(const y of [.4,3.59,10.23,10.71])band(f,y,.249,.563)
    for(const k of sides)f.box(k*(f.w/2-.233),6.91,.083,.41,6.37,.26,ash)
  }
  rooms(g.front,n,w/n)
  rooms(g.rear,n,w/n)
  if(name==='south')rooms(g.right,3,3.14)
}
export function buildCanterbury(place){
  // Keep the gate cheeks at ±5.09. The north-east return continues
  // through the corner, while the south range carries the outer gable.
  const at=(x,z,a)=>place(578.31+x*Math.cos(turn)+z*Math.sin(turn),
    416.78-x*Math.sin(turn)+z*Math.cos(turn),turn+a)
  wing(at(-10.1,-16.32,0),'north',14.44,7,10.84)
  wing(at(-12.63,20.03,pi),'south',27.76,9,10.67)
  wing(at(0,-13.415,pi/2),'gate-north',16.65,5,5.76)
  wing(at(0,9.8925,pi/2),'gate-south',9.605,4,5.28)
  const s=place(578.31,416.78,turn+pi/2)
  const g=range(s,'canterbury/gate',10.18,6.4,11.37,canterburySource,{base:8.66,block:false})
  for(const k of sides){
    s.box(k*3.92,3.33,0,2.34,10.66,6.4,ash)
    s.block(k*3.92,0,2.34,6.4)
  }
  vault(g.front,0,5.15,2.75,2.75,8.66,6.4)
  surround(g.rear,0,5.15,5.15,2.75,2.75,false)
  for(const f of [g.front,g.rear]){
    f.part('passage',{kind:'arch',x:0,y:3.95,width:5.5,height:7.9})
    for(const y of [8.82,9.25,11.33])f.box(0,y,.21,10.87,.29,1.32,trim)
    for(const k of sides){
      for(const y of [.69,5.16])f.box(k*3.93,y,.24,2.34,.32,1.24,trim)
      order(f,4.16*k,.57,.73,7.91,.512)
      f.box(4.16*k,10.24,.132,1.52,1.77,.56,ash)
    }
    surround(f,0,5.15,5.15,2.951,2.951,false,.096,.32)
    f.box(0,8.14,.292,.79,1,.51,trim)
    for(let i=-14;i<=14;i++)f.box(i*.354,8.614,.389,.181,.217,.32,trim)
  }
}

export function peckwater(){buildPeckwater(site(527,396,527,396))}
export function libraryCourt(){buildLibrary(site(0,0,530,424.7,-turn-pi))}
export function canterburyCourt(){buildCanterbury((x,z,a)=>site(0,0,x,z,-a))}
