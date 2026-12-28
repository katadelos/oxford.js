// H. A. J. Cummings, The College Stamps of Oxford and Cambridge
// (1904), advertisement for 17 Corn Market opposite the Clarendon
// (archive.org, collegestampsofo00cummrich n130). Sloping watch trays,
// a row of stemware beside a tea service, clocks on the narrower side.
// Precedent for the 1911 shop. No earlier tenant's name or prices.
import {Color} from 'three'
import {retain} from '../core/placement.js'
import {material,reliefColour} from './materials.js'
import {revolve,sweep,samples} from './geometry/surfaces.js'
import {pi,sides} from './range.js'

const metal=reliefColour('#c0beb4','iron'),bright=reliefColour('#e9e3cb','iron')
const gilt=reliefColour('#c49b55','brass'),walnut=material('wood','#563423')
const velvet={ornament:'#492334'},ink={ornament:'#291e19'},dial={ornament:'#f4e6c8'}
const range=65

function turned(f,x,y,z,c,trace,flutes=0){
  revolve(f,c,trace.map(([h,r])=>[y+h,r]),{x,z,steps:flutes?32:16,range,caps:true,
    radius:(r,a,v)=>flutes&&v-y>.019&&v-y<.1?r*(1+.047*Math.cos(8*a)):r})
}

function curve(f,x,y,z,c,r,path){
  const circle=samples(8,t=>[r*Math.cos(t*2*pi),r*Math.sin(t*2*pi)],true)
  sweep(f,c,path.map(([u,v])=>[x+u,y+v,z]),circle,{up:[0,0,1],range,closed:true,caps:true,smooth:true,
    sectionAt:i=>circle.map(p=>p.map(v=>v*(path[i][2]??1)))})
}

function teaSet(f,x,y){
  const z=.288,handle=new Color('#37211b')
  turned(f,x,y,z,metal,[[0,.064],[.008,.07],[.015,.062],[.028,.088],[.058,.107],
    [.081,.107],[.109,.101],[.139,.096],[.148,.1],[.157,.098]],8)
  turned(f,x,y,z,bright,[[.145,.101],[.149,.101],[.153,.094],[.161,.078],
    [.167,.08],[.183,.058],[.192,.029],[.198,.013]])
  turned(f,x,y,z,handle,[[.197,.016],[.21,.023],[.222,.019],[.225,.009]])
  curve(f,x,y,z,metal,.018,[[-.081,.044,1.62],[-.123,.07,1.44],[-.146,.107,1.13],
    [-.161,.149,.8],[-.174,.167,.61],[-.197,.176,.82]])
  curve(f,x,y,z,handle,.012,[[.094,.13],[.136,.15],[.156,.147],[.169,.124],
    [.156,.088],[.13,.047],[.09,.036]])
  for(const k of sides){
    const u=x+k*.116,v=.471
    turned(f,u,y,v,bright,[[0,.038],[.009,.046],[.018,.036],[.037,.055],
      [.058,.065],[.093,.063],[.098,.067],[.103,.067],[.103,.06],[.056,.057],[.022,.028]],8)
    curve(f,u,y,v,metal,.006,[[.06*k,.086],[.084*k,.097],[.092*k,.081],[.086*k,.057],[.055*k,.039]])
  }
}

function cup(f,x,y,z,h,large){
  const r=large?.091:.052
  turned(f,x,y,z,metal,[[0,.82*r],[.006,.87*r],[.012,.87*r],[.023,.46*r],[.029,.21*r],
    [h*.36,.13*r],[h*.39,.31*r],[h*.42,.24*r],[h*.47,.24*r],[h*.5,.61*r],
    [h*.58,.87*r],[h*.73,r],[h-.008,r],[h,1.04*r],[h,.98*r],[h*.64,.88*r],[h*.53,.45*r]])
  turned(f,x,y,z,gilt,[[h-.023,1.01*r],[h-.017,1.01*r]])
  if(large)for(const k of sides)
    curve(f,x,y,z,bright,.007,[[.09*k,h-.034],[.12*k,h-.017],[.143*k,h-.024],
      [.145*k,h-.057],[.136*k,h-.092],[.109*k,h-.125],[.071*k,h*.556]])
}

function stemware(f,x,y){
  for(const k of [-1,0,1])cup(f,x+k*.153,y,.27,k?.231:.276,false)
  for(const k of sides)cup(f,x+k*.079,y,.434,.184,false)
}

// Case and bezel are square to the dial, including watches on the
// inclined velvet. Position each hand from the centre of its pivot.
function enamel(f,x,y,z,r,tilt,colour){
  const c=Math.cos(tilt),s=Math.sin(tilt)
  const p=(u,v,t)=>[x+u,y+c*v+s*t,z-s*v+c*t]
  const disc=(t,R,d,finish)=>f.cyl(...p(0,0,t),R,R,d,finish,20,0,pi/2-tilt)
  disc(.1*r,r,.2*r,colour)
  disc(.203*r,.866*r,.018*r,dial)
  const line=(a,start,end,thick,height)=>{
    const point=d=>p(r*d*Math.sin(a),r*d*Math.cos(a),height*r)
    f.beam(...point(start),...point(end),r*thick,ink)
  }
  if(r>.04)for(let i=0;i<12;i++)line(i*pi/6,i%3?.684:.584,.798,i%3?.041:.072,.22)
  line(-.989,-.074,.43,.064,.234)
  line(1.16,-.085,.624,.045,.236)
}

function timepiece(f,x,y,z,tall){
  const h=tall?.308:.227,w=tall?.196:.161,body=tall?walnut:material('brass','#a77f4d')
  for(const k of sides){
    f.box(x+.36*w*k,y+.012,z,.029,.024,.117,body)
    f.cyl(x+.451*w*k,y+.51*h,z+.051,.008,.008,h-.049,gilt,8)
  }
  f.box(x,y+.5*h,z,.827*w,h-.04,.112,body)
  for(const v of [.029,h-.014])f.box(x,y+v,z,w,.025,.128,body)
  enamel(f,x,y+h*.604,z+.057,w*.382,0,tall?metal:gilt)
  if(tall)curve(f,x,y+h,z,gilt,.006,[[-.054,0],[-.054,.024],[-.038,.039],[.038,.039],[.054,.024],[.054,0]])
}

function watches(f,x,y,n){
  const large=n%3===1,tilt=large?.82:.61,c=Math.cos(tilt),s=Math.sin(tilt),w=.397
  const p=(u,v,t)=>[x+u,y+.015*s+c*v+s*t,.494-s*v+c*t]
  f.box(...p(0,.141,0),w,.282,.029,walnut,0,0,-tilt)
  f.box(...p(0,.141,.016),w-.016,.266,.006,velvet,0,0,-tilt)
  for(const k of sides){
    f.beam(...p(k*.142,.227,-.009),x+k*.142,y,.183,.02,walnut)
    f.box(...p(0,.141+k*.135,.016),w,.009,.009,gilt,0,0,-tilt)
  }
  const rows=large?2:3,cols=large?3:4,r=large?.041:.028
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=((i+.5)/cols-.5)*.371,v=.009+(j+.5)*.254/rows,tint=j===n%3?gilt:bright
    enamel(f,...p(u,v,.019),r,tilt,tint)
    f.cyl(...p(u,v+r+.003,.022),.004,.003,.008,tint,8,0,-tilt)
  }
}

export function silverDisplay(frame,x,y,i,row,name){
  const f=retain(frame,'silver-display')
  if(name==='OXFORD GOLDSMITHS'){
    if(x>0&&row===2)timepiece(f,x,y,.328,true)
    else if(x>0&&row===1){
      for(const k of sides)timepiece(f,x+k*.118,y,.347,k===1)
    }else if(!row||row===1&&i%2===0)watches(f,x,y,i+row)
    else if(row===2&&i===0)teaSet(f,x,y)
    else if(row===2&&i===2)cup(f,x,y,.364,.393,true)
    else stemware(f,x,y)
  }else if(!row&&i%3===1)watches(f,x,y,i)
  else if((i+row)%3===0)teaSet(f,x,y)
  else if((i+row)%3===1)stemware(f,x,y)
  else cup(f,x,y,.348,i%2?.345:.383,true)
}

// Shop at 115 High, Richard Sydenham Rowell, watchmaker and jeweller.
// Bellamy POX0103632 gives no readable inventory. Graduate the cases up
// to the eye and leave display space either side of the tea service.
export function clockDisplay(frame,x,y,i,row,name){
  const f=retain(frame,'clock-display')
  if(!row&&i%3!==2)watches(f,x,y,i)
  else if(name==='R. S. ROWELL'&&i%3===2){
    if(row)teaSet(f,x,y)
    else cup(f,x,y,.352,.342,true)
  }else if((i+row)%2){
    for(const k of sides)timepiece(f,x+.118*k,y,k>0?.292:.417,k>0)
  }else{
    f.box(x,y+.045,.351,.35,.09,.267,walnut)
    f.box(x,y+.09,.351,.364,.012,.279,gilt)
    timepiece(f,x,y+.096,.325,true)
  }
}
