import {villaHost,villaLight,villaDoor,villaPeak,villaBay,rain} from './norhamVillas.js'
import {face,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {placed} from '../../core/placement.js'
import {tree} from '../../landscape/trees.js'

// Park side, 1898. OS 25-inch. The survey stops showing detail at the edge of
// the north sheet, so continue on the Cherwell plate. Heights from EA
// 1 m DSM minus DTM. Oxfordshire Buildings Index, Norham Gardens entries,
// and Wright & Wright heritage statement pp.12,27 for building phases.
// No. 1 lacks the 1903 bay, 11 its 1899 extension,
// 13 the Osler wing, 19 the 1909 music room.
// Bay groups except at Gunfield, rear lights and garden planting inferred.
export const norhamSouthViews=[
  ['Norham Gardens',231,-888,64,1.7,6],
  ['Parkside villas',335,-931,92,1.7,7],
  ['Gunfield',515,-1066,158,1.7,16],
  ['Norham villas from above',354,-818,338,97,-46]
]
const brick='#a55a40',russet='#955039',buff='#b99a73',cream='#e0d0b4',stone='#c7ae8a',
  slate='#515357',tile='#874536',pane='#3b4a4b',oak='#513630',pi=Math.PI

// Each ridge has its own centre and bearing. Façade coordinates increase
// westwards when viewed from Norham Gardens.
function roof(p,y,w,d,r,col,cover){
  p.gable(0,y,0,w,r,d,col)
  const slope=Math.atan2(r,d/2)
  for(const k of [-1,1]){
    p.box(0,y+r/2,k*d/4,w+.43,.18,Math.hypot(d/2,r)+.42,cover,0,0,k*slope)
    p.box(0,y-.11,k*d/2,w+.39,.22,.41,oak)
  }
  p.box(0,y+r,0,w+.47,.21,.23,cover)
}
function lights(f,x,y,n,h=1.97,pointed=false){
  const step=n===1?1.18:.91
  const w=step*n
  f.box(x,y,.074,w+.21,h+.24,.21,stone)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)/2)*step
    f.box(u,y,.193,step-.14,h,.045,cream)
    f.box(u,y,.221,step-.24,h-.11,.035,pane)
    f.box(u,y+.11,.25,step-.15,.067,.068,cream)
    if(pointed){
      f.gable(u,y+h/2,.11,.29,.58,step,stone,pi/2)
      f.gable(u,y+h/2,.26,.05,.42,step-.26,pane,pi/2)
    }
  }
  f.box(x,y-h/2-.15,.14,w+.39,.15,.39,stone)
  if(!pointed)f.box(x,y+h/2+.15,.11,w+.33,.18,.29,cream)
}
function gable(f,x,w,y,r,col,cover,n){
  const p=placed(f,x,-1.87,pi/2,0)
  roof(p,y,4.5,w,r,col,cover)
  for(const k of [-1,1])f.beam(x,y+r,.62,x+k*w/2,y,.62,.16,cream)
  lights(placed(f,x,.39,0,0),0,y+.9,n,1.26)
}
function door(f,x){
  f.box(x,1.6,.13,1.98,3.23,.36,stone)
  f.box(x,1.56,.34,1.54,2.83,.09,oak)
  for(const k of [-1,1]){
    for(const y of [.92,2.02])f.box(x+k*.346,y,.40,.55,.91,.047,'#704b35')
    f.box(x+k*1.21,1.59,1.51,.21,3.32,.21,stone)
  }
  f.box(x,.11,.9,2.81,.26,2.11,stone)
  roof(placed(f,x,.92,pi/2,0),3.19,1.94,2.81,1.05,brick,slate)
}
function stack(p,x,z,y,w){
  p.box(x,y-2.63,z,w,5.26,.82,russet)
  for(const v of [.18,.52])p.box(x,y-v,z,w+.22,.19,1.06,brick)
  p.flue(x,y+.62,z)
  for(let u=.23;u<w;u+=.46)p.cyl(x-w/2+u,y+.31,z,.135,.164,.62,tile)
}

// Wright & Wright p.27, street photographs. The small central spire
// divides the two pointed gables. The single-storey side lodge is later.
function gunfield(f){
  for(const x of [-5.24,5.24]){
    gable(f,x,6.4,9.01,4.65,brick,slate,2)
    lights(f,x,2.67,3,2.46,true)
    lights(f,x,6.58,3,1.91,true)
  }
  f.box(0,5.02,.66,3.16,11.14,1.51,brick)
  f.block(0,.66,3.16,1.51)
  f.cyl(0,12.89,.66,.07,2.13,4.69,slate,4,0,0,pi/4)
  f.cyl(0,15.42,.66,.023,.06,.9,oak)
  const t=placed(f,0,1.42,0,0)
  door(t,0)
  lights(t,0,6.14,2,2.68,true)
  lights(t,0,9.29,1,1.12,true)
}

// OS ridge, eaves, pitch rise, principal door and risalits.
const houses=[
  [1,215.6,-845,.687,14.5,11.7,8.61,5.12,buff,slate,-1.2,[[-4.9,4.2,1],[3.95,6.4,2]]],
  [3,230.6,-860.3,.451,15.8,12.7,8.48,4.64,brick,tile,3.84,[[-4.61,6.34,2],[.88,3.41,1]]],
  [5,252.3,-874.1,.412,13.6,10.5,7.91,4.22,stone,slate,-3.85,[[2.72,6.2,2]]],
  [7,282.4,-888.4,.342,21.6,11.62,8.34,4.79,buff,slate,1.15,[[-7.78,5.4,2],[-2.89,3,1],[6.76,6.91,3]]],
  [9,314.4,-897.64,.315,18.31,12.73,9.12,4.73,russet,tile,-.64,[[-5.74,6.55,2],[5.66,6.73,2]]],
  [11,355.6,-917.8,.483,19.86,14.4,8.73,4.64,buff,slate,4.73,[[-6.94,5.33,2],[.11,4.65,1]]],
  [13,397.8,-944.54,.598,22.4,14.21,8.67,4.63,brick,tile,9.2,[[-7.66,6.3,2],[3.53,6.85,2]]],
  [15,457.51,-985.83,.642,23.62,13.6,10.62,4.6,buff,slate,1.91,[[-8,7.36,2],[-2,3.18,1],[7.86,6.9,2]]],
  [19,526,-1040,.641,17.18,13.22,9.01,4.67,brick,slate,0,[]]
]
function villa(s,[id,x,z,a,w,d,y,r,col,cover,entry,peaks]){
  const p=placed(s.level(x,z),x,z,a,0)
  const {front:street,rear:garden,ends}=villaHost(face(p,0,-d/2,pi),{id:'norham-gardens/'+id,
    w,d,h:y,r,col,cover,source:'OS 25-inch, Cherwell sheet. Wright & Wright pp.12,27.',
    inferred:'Bay divisions, garden front, roof joinery and porch depth.'})
  for(const f of [street,garden]){
    for(const h of [.57,4.32,y-.46])f.course({y:h,height:.164,z:.025,depth:.21,
      material:material(col===brick?'ashlar':'brick',col===brick?stone:brick)})
    rain(f,y)
  }
  if(id===19)gunfield(street)
  else{
    for(const [u,width,n] of peaks){
      const name='front-'+u
      villaPeak(street,name,width/2+Math.abs(u)>w/2?Math.sign(u)*(w-width)/2:u,width,y,
        Math.min(r,width*.8),d/2,col,cover,n)
      if(id===9)street.opening({id:'chamber-'+u,kind:'pointed',x:u,y:6.486,width:2.613,
        height:2.444,rise:.638,lights:3,rows:4})
      else villaLight(street,'chamber-'+u,u,6.31,.912*(n+1),1.97,n+1)
      if(width>6.1&&id!==13&&id!==1) villaBay(street,'bay-'+u,u,{w:3.97,front:3.97,d:1.66,
        lights:3,y:2.42,h:2.19,plinth:col,roof:true})
      else villaLight(street,'room-'+u,u,2.43,Math.max(1.108,n*.921),2.24,n)
    }
    if(id!==13)villaDoor(street,'hall',entry,{paint:oak,sill:.532,fan:id===5?'round':'square'})
    villaLight(street,'stair',entry,6.34)
  }
  for(const k of [-1,1]){
    const side=ends[-k]
    if(id===15&&k===1){
      side.bay({id:'east-bay',width:3.97,projection:1.66,base:-.52,top:11.952,surround:stone,
        lights:3,aperture:.947,returnAperture:1.071,courses:[.57,4.32,8.053],
        tiers:[2.42,6.31,10.2].map(y=>({y,height:2.19}))})
      side.block(0,.83,3.97,1.66)
    }else{
      for(const u of [-d*.28,d*.28])for(const h of [2.24,6.33])villaLight(side,'side'+u+'-'+h,u,h,1.106,1.781,1,false)
      if(id===13&&k===-1)villaDoor(side,'hall',0,{paint:oak,sill:.537})
    }
    stack(p,k*(w/2-.96),k*1.36,y+r+(id===19?2.21:1.01),id===19?1.84:1.43)
    const u=k*(w/2-3.44)
    if(id===13||id===9||k===1)villaPeak(garden,'gable'+k,u,6.38,y,r-.41,d/2,col,cover,2)
    villaLight(garden,'chamber'+k,u,6.34,2.713,1.974,3)
    if(k===1||id===13)villaBay(garden,'bay'+k,u,{w:3.97,front:3.97,d:1.66,lights:3,y:2.42,h:2.19,plinth:col})
    else villaLight(garden,'room'+k,u,2.41,2.717,2.18,3)
  }
  villaLight(garden,'centre',0,2.51,1.811,1.87,2)
  villaLight(garden,'above',0,6.51,1.811,1.87,2)
  if(w>18)stack(p,-1.51,-1.46,y+r+1.35,1.57)
  return id===13?p.point(-w/2-1.86,0):p.point(-entry,-d/2-2.1)
}

function segment(s,[x,z],[X,Z],width,h,color){
  const a=Math.atan2(z-Z,X-x),d=Math.hypot(X-x,Z-z)
  s.box((x+X)/2,h ? .4*h : .034,(z+Z)/2,d+.09,h?1.22*h:.083,width,color,a)
  if(h)s.obstacle((x+X)/2,(z+Z)/2,d,width,a)
}
const plots=[
  [203,-851,220,-869,233,-831],[220,-869,238,-885,253,-842],
  [238,-885,258,-894,274,-855],[258,-894,296,-906,312,-871],
  [296,-906,333,-920,346,-883],[333,-920,373.4,-942,394,-904],
  [373.4,-942,425.4,-977.8,453,-941],[425.4,-977.8,460.2,-1004.1,487,-969],
  [502.2,-1035.1,539.3,-1062.2,564,-1027]
]
// Detached outbuildings and the short back ranges nearest the Parks.
// Small black rectangles on the survey give outlines but not their use.
function outbuildings(s){
  for(const [x,z,a,w,d,h,col] of [
    [229,-838,.67,3.12,3.41,2.54,buff],
    [240,-864,.45,4.35,5.21,3.1,brick],
    [261,-877,.41,3.08,5.41,3.2,stone],
    [305.61,-888.67,.32,3.68,3.99,3.07,russet],
    [374,-932,.51,5.04,5.96,2.94,brick],
    [417,-960,.61,6.72,7.97,3.54,brick],
    [407.65,-957.6,.61,8.24,5.62,5.69,brick],
    [441,-973,.64,6.83,6.2,3.64,buff],
    [514,-1031,.64,7.41,4.8,3.67,brick]
  ]){
    const f=placed(s.level(x,z),x,z,a,0)
    const {front:g,rear}=villaHost(face(f,0,-d/2,pi),{id:'norham-gardens/outbuilding-'+x,
      w,d,h,r:d*.36,col,source:'OS 25-inch, Cherwell sheet. Uses uncertain.'})
    g.door({id:'yard',width:1.926,height:2.215,sill:gradedSill(g,0,1.926),paint:oak,kind:'boarded',paired:true})
    if(w>6)for(const u of [-w*.32,w*.32])villaLight(g,'side-'+u,u,1.71,.956,1.21,1,false)
    if(h>5)villaLight(g,'above',0,4.2,1.764,1.56,2)
    rear.opening({id:'rear',kind:'fixed',x:0,y:1.61,width:.94,height:1.163,lights:2,rows:3})
    rain(g,h)
  }
}
export function norhamSouth(s){
  outbuildings(s)
  for(const [i,house] of houses.entries()){
    const dest=villa(s,house)
    const [x,z,X,Z,U,V]=plots[i]
    const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)
    const f=placed(s,x,z,a,0)
    const gate=Math.max(3,Math.min(w-3,(dest[0]-x)*Math.cos(a)-(dest[1]-z)*Math.sin(a)))
    for(const [u,v] of [[0,gate-1.72],[gate+1.72,w]]){
      f.box((u+v)/2,.33,0,v-u,.96,.39,house[8])
      f.box((u+v)/2,.84,0,v-u,.134,.51,stone)
      f.obstacle((u+v)/2,0,v-u,.39)
      if([1,5,9,11,13].includes(house[0]))f.box((u+v)/2,.79,.61,v-u,1.42,.93,'#515b37')
      else{
        for(let j=u+.2;j<v;j+=.232)f.box(j,1.17,0,.037,.86,.036,'#343631')
        f.box((u+v)/2,1.44,0,v-u,.06,.069,'#343631')
      }
    }
    for(const u of [gate-1.72,gate+1.72]){
      f.box(u,.76,0,.63,2.04,.63,house[8])
      f.box(u,1.83,0,.79,.19,.79,stone)
      f.ball(u,2.08,0,.21,.23,.21,stone)
    }
    const gravel='#bda68a'
    segment(s,f.point(gate,-2.61),f.point(gate,.22),2.73,0,gravel)
    if(house[0]===13){
      const end=f.point(gate,10)
      segment(s,f.point(gate,0),end,2.73,0,gravel)
      segment(s,end,dest,2.64,0,gravel)
    }else segment(s,f.point(gate,0),dest,2.67,0,gravel)
    if(i!==7&&i!==8)segment(s,[X,Z],[U,V],.74,1.45,'#47512c')
    for(const u of [3.41,w-3.56])if(Math.abs(gate-u)>5.35)tree(s,...f.point(u,3.25),7+2*Math.cos(u))
    if(i>2)tree(s,U-3,V-3.16,10.34)
  }
}
