import {face,pi,sides,pitch} from '../../architecture/range.js'
import {casing,ledge,crest} from './highDressings.js'
import {dormer} from '../../architecture/roofs/assembly.js'

const dark='#382f26',ochre='#b8996c',cream='#e2d9c7',slate='#545357',green='#585f4b'
const sash={kind:'sash',lights:3,rows:4}

export function crossRoofs(f,{depth,eaves,wall,gables,rise}){
  for(let i=0;i<gables;i++){
    const w=f.w/gables,x=w*(i-(gables-1)/2)
    pitch(face(f,x,-depth/2,pi/2),0,eaves,0,depth,w,rise,slate,wall)
  }
}

function timber(f,x,y,w,rise,c){
  for(const k of sides){
    f.beam(x+k*w/2,y,.122,x,y+rise,.122,.167,c)
    f.beam(x+k*w/2,y+.098,.173,x,y+rise+.098,.173,.066,c)
  }
  f.box(x,y,.096,w,.176,.241,c)
}

// Jackson's Oxford Journal 16 October 1897. Street View July 2026 from
// (422,300) and (433,297). Stone up to the timber gables. The flat
// transomed case, shallow second-floor bay and jettied attic all differ.
function pairedHouse(f,h,w,rise){
  timber(f,0,h,w,rise,dark)
  for(const y of [3.868,6.95])ledge(f,0,y,w,ochre)
  const wide=Math.min(3.62,w-.884)
  f.opening({id:'floor-1-bay-1',kind:'casement',x:0,y:5.46,width:wide,height:2.477,
    trim:dark,lights:4,rows:1})
  f.box(0,5.977,.065,wide,.139,.196,dark)
  for(let i=0;i<4;i++)f.box(wide*(i-1.5)/4,5.413,.021,.072,2.54,.092,dark)
  ledge(f,0,6.715,wide+.28,dark)
  f.bay({id:'oriel',x:0,y:8.535,height:1.989,width:wide-.211,projection:.398,
    frontWidth:wide-.794,joinery:'casement',lights:4,rows:2,trim:dark,surround:dark,brackets:true})
  for(const k of sides){
    const x=k*(w/2-.145)
    f.box(x,6.879,.02,.216,6.065,.154,ochre)
    for(const y of [4.018,6.834,9.848])f.box(x,y,.046,.31,.136,.197,ochre)
    f.beam(k*w*.366,h,.082,k*w*.199,h+rise*.58,.082,.12,dark)
    f.box(k*w*.164,h+rise*.305,.081,.106,rise*.61,.121,dark)
  }
  f.box(0,h+rise*.45,.081,.11,rise*.92,.125,dark)
  f.bay({id:'attic',x:0,y:h+.831,width:2.227,height:1.21,projection:.652,lights:4,
    joinery:'casement',rows:2,trim:dark,surround:dark,brackets:true})
  for(let j=-2;j<=2;j++){
    const x=j*.451
    f.beam(x,h-.435,.04,x,h+.033,.624,.098,dark)
  }
}

// No.126. Late seventeenth-century front, Oxford History. Its central
// two-storey cant is flanked by windows in the wall, all under a much
// smaller triangular pediment. July 2026 view from (433,297).
function dairy(b,f,h,w,wall){
  const span=w*.506
  for(const y of [3.818,6.977,h-.319])ledge(f,0,y,w,green,true)
  for(const k of sides)for(const [j,y] of [5.687,8.59].entries()){
    const x=k*w*.381,width=w*.193,height=j?2.062:2.19
    f.opening({id:'flank-'+k+'-'+j,kind:'casement',x,y,width,height,lights:2,rows:4,trim:green})
    casing(f,x,y,width,height,{colour:green})
  }
  f.bay({id:'oriel',width:span,frontWidth:span-.892,projection:.612,lights:2,
    columns:3,rows:5,returnColumns:2,trim:green,surround:'#d5c9aa',base:3.862,top:h-.072,
    tiers:[{y:5.687,height:2.19},{y:8.59,height:2.062}],courses:[4.364,6.977,9.863]})
  const g=face(f,0,.623)
  g.gable(0,h-.061,-1.643,3.291,1.942,span+.478,wall,pi/2)
  timber(g,0,h-.061,span+.528,1.95,green)
  const attic=b.elevation('pediment',face(g,0,.201),{width:1.687,base:h-.055,top:h+1.217,wall,skin:true})
  attic.box(0,h+.582,-.221,1.687,1.27,.12,wall)
  attic.opening({id:'lunette',x:0,y:h+.562,kind:'fan',width:1.331,height:1.093,lights:3,rows:2,trim:green})
  for(const k of sides){
    g.box(k*(span+.478)/4,h+.913,-1.768,Math.hypot((span+.478)/2,1.942),.103,3.803,slate,
      0,-k*Math.atan2(1.942,(span+.478)/2))
    g.box(k*span*.403,h-.235,-.147,.161,.61,.459,green)
  }
}

// Bellamy POX0103632 (1900) for 116–119. Compare the pediments at 119
// with the plain sashes at 118, before the modern round heads. Street View
// July 2026 from (443,295) for the groups at 124–125.
export function southFloors(b,f,plot){
  const {id,wall,eaves:h,rise,bays,levels}=plot,w=f.w
  if(plot.paired)return pairedHouse(f,h,w,rise)
  if(id==='high-street/126')return dairy(b,f,h,w,wall)
  if(id==='high-street/130'){
    for(const k of sides){
      timber(f,k*w/4,h,w/2,rise,dark)
      for(const m of sides)f.opening({...sash,id:'pair-'+k+'-'+m,x:k*w/4+m*.572,y:5.384,
        width:1.044,height:1.842,trim:dark})
    }
    return
  }
  const acott=id==='high-street/124',chronicle=id==='high-street/119'
  ledge(f,0,h-.324,w,cream,true)
  f.box(0,h+.214,-.052,w,.562,.339,wall)
  ledge(f,0,h+.463,w,'#b2a597')
  if(chronicle)dormer(f,{y:h+.268,pitch:.264,z:-1.016,opening:1.584,lift:1.279,rise:.684})
  if(acott||id==='high-street/125'){
    f.box(0,h+.907,.015,w,.051,.046,dark)
    for(let i=0;i<6;i++)f.box((i-2.5)*w/6,h+.723,.015,.033,.376,.033,dark)
  }
  if(id==='high-street/117')crest(f,w-.294,0,-.083)
  for(let i=0;i<bays;i++){
    const x=w*((i+.5)/bays-.5)
    for(let j=0;j<levels;j++){
      const y=[5.611,8.578,11.426][j],height=j===0?2.198:j===1?1.735:1.476
      const label='floor-'+(j+1)+'-bay-'+(i+1)
      if(acott){
        for(const k of [-1,0,1])f.opening({...sash,id:k?label+'-'+k:label,x:x+k*.797,y,
          width:k?.371:1.023,height,lights:k?1:3})
        casing(f,x,y,1.977,height,{hood:!j})
      }else{
        const width=Math.min(1.288,w/bays-.634)
        f.opening({...sash,id:label,x,y,width,height})
        casing(f,x,y,width,height,{hood:!j,gable:!j&&chronicle})
      }
    }
  }
  const u=w/2-.103
  f.cyl(u,(h+3.692)/2,.125,.044,.044,h-3.692,'#756e5e',8)
  f.cyl(u,h-.416,.125,.139,.048,.212,'#756e5e',8)
  if(plot.hangingSign){
    f.box(-w*.32,4.718,.936,.064,.077,1.962,dark)
    for(const k of sides){
      f.box(-w*.32,4.474,1.335+k*.338,.041,.482,.041,dark)
      f.sign(plot.hangingSign,-w*.32+k*.048,3.962,1.335,1.052,.716,plot.shop.tint,'#e2c688',k*pi/2)
    }
  }
}

export function passageHead(f){
  for(const y of [3.868,6.95,9.867])ledge(f,0,y,2.901,ochre)
  for(const [j,y] of [5.527,8.55].entries()){
    f.opening({id:j?'second':'first',kind:'fan',x:0,y,width:1.022,height:2.104,lights:1,rows:2,trim:dark})
    ledge(f,0,y+1.046,1.327,dark)
  }
  for(const k of sides){
    const u=k*1.265
    f.box(u,6.911,.026,.169,6.213,.13,ochre)
    f.box(u,3.731,.093,.285,.696,.288,cream)
    f.box(u,4.103,.122,.332,.127,.365,ochre)
  }
  f.sign('WHEATSHEAF',0,3.538,.224,2.374,.495,'#30352c','#e6ca86')
  f.box(0,4.219,.949,.065,.077,1.974,dark)
  for(const k of sides){
    f.box(0,3.987,1.317+k*.325,.04,.459,.038,dark)
    f.sign('WHEATSHEAF',k*.052,3.497,1.317,1.051,.611,'#30352c','#e6ca86',k*pi/2)
  }
}
