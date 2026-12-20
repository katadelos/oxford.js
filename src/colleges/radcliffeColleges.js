import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {face,run as frontage} from '../architecture/range.js'
import {gateTower,projection,stoneLight,streetRange} from '../architecture/stoneRange.js'
import {highBrasenose} from '../districts/central/highBrasenose.js'
import {bed,surround} from '../landscape/cover.js'
import {marysEntry} from '../districts/radcliffe/marysPassage.js'
import {site} from '../core/site.js'
import {world,angle} from '../survey/southRoads.js'

// Exterior wall lines on the NLS 25-inch sheet. Each range runs left to right
// as seen from the street or court, with the building behind it at negative z.
// Ridge and parapet levels estimated from the EA 1 m DSM minus DTM. Slender
// pinnacles, oriel projections and the carving are proportioned from views.
const ash='#bfa986',trim='#d1bf9d',light='#dfcead',warm='#c9ad82',grey='#ae9e83'
const pane='#3d484c',oak='#513524',lead='#686665',iron='#332f29',gold='#b48a42'
const both=[-1,1],pi=Math.PI
const ashlar=material('ashlar',ash),cover=material('slate',lead)
function highRange(id){
  return {id,period:1901,wall:ashlar,
    source:'OS 25-inch. Oxford History, The High, 24–31 before 1908 and All Souls College. EA DSM.',
    inferred:'Oriel sections, lead divisions, carved ornament and rear lights.'}
}
function highGate(id,s,depth,eaves,radius,spring,rise){
  const model=building(s,{...highRange(id),width:s.w,depth,eaves})
  const [front]=gateTower(model,s,{depth,eaves,radius,spring,rise,wall:ashlar})
  return {model,front}
}
function highOriel(model,id,s,x,y,width,height,depth){
  const bay=projection(model,id,face(s,x,depth),
    {base:y-height/2-.165,top:y+height/2+.165,width,depth,wall:ashlar})
  stoneLight(bay,'light',0,y,width-.19,height,4)
  orielTrim(s,x,y,width,height,depth)
}
function run(a,b,A,B){
  const w=Math.hypot(A-a,B-b)
  const s=site(w/2,0,(a+A)/2,(b+B)/2,Math.atan2(B-b,A-a))
  return {...s,w}
}
function shell(s,d,h,rise,color=ash){
  const {box,w}=s
  box(w/2,h/2-.6,-d/2,w,h+1.2,d,color)
  s.block(w/2,-d/2,w,d)
  for(const k of both){
    box(w/2,h+rise/2,(k-2)*d/4,w+.08,.16,Math.hypot(d/2,rise)+.14,lead,0,0,k*Math.atan2(rise,d/2))
    s.gable(w/2+k*(w/2-.1),h,-d/2,.2,rise,d,color)
  }
}
function battlements(s,x,z,w,h,count){
  s.box(x,h-.44,z,w,.62,.36,ash)
  s.box(x,h-.13,z,w,.29,.52,trim)
  s.box(x,h+.22,z,w,.52,.37,ash)
  const bay=w/(count-.54)
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*bay
    s.box(u,h+.73,z,bay*.46,.53,.39,trim)
    s.box(u,h+1.01,z,bay*.46+.07,.078,.48,light)
  }
}
function lightwell(s,x,y,w,h,n,z=0,side=1){
  const b=(Y,f,W,H,D,c)=>s.box(x,Y,z+side*f,W,H,D,c)
  b(y,.043,w+.24,h+.24,.13,trim)
  b(y,.119,w,h,.064,pane)
  for(let i=1;i<n;i++)s.box(x+w*(i/n-.5),y,z+side*.19,.092,h,.116,light)
  if(h>1.57)b(y+.18*h,.18,w,.09,.1,trim)
  b(y-h/2-.094,.105,w+.32,.111,.29,light)
  if(h>1.4)b(y+h/2+.14,.124,w+.37,.099,.31,trim)
}
function oriel(s,x,y,w,h,n,depth){
  s.box(x,y,depth*.5,w,h+.33,depth,ash)
  lightwell(s,x,y,w-.19,h,n,depth)
  orielTrim(s,x,y,w,h,depth)
}
function orielTrim(s,x,y,w,h,depth){
  const bottom=y-h/2
  for(const k of both){
    s.box(x+k*w*.5,y,depth*.47,.15,h+.26,depth,trim)
    s.box(x+k*(w*.5+.082),y,depth*.46,.055,h-.21,depth*.59,pane)
  }
  for(let i=0;i<3;i++)
    s.box(x,bottom-.21-i*.14,depth*(.5-i*.07),w+.27-i*.35,.16,depth*(1.22-i*.25),trim)
  s.box(x,y+h/2+.31,depth/2,w+.11,.21,depth+.12,grey)
  s.box(x,y+h/2+.49,depth/2,w-.25,.18,depth+.08,lead)
}
function pinnacle(s,x,y,z,r,h){
  s.box(x,y+h*.21,z,r*1.6,h*.43,r*1.6,trim)
  s.box(x,y+h*.415,z,r*1.98,.16,r*1.98,light)
  s.cyl(x,y+h*.68,z,.035,r,h*.54,trim,6)
  s.ball(x,y+h*.963,z,r*.4,.134,r*.4,light)
}
// Pointed heads and progressively smaller lights sit in front of the reveal.
function pointed(s,x,bottom,w,top,n,z=0){
  const h=Math.min(w*.36,(top-bottom)*.35),y=top-h
  s.box(x,(y+bottom)/2,z+.065,w,y-bottom,.14,pane)
  s.gable(x,y,z+.065,.14,h,w,pane,pi/2)
  s.box(x,bottom-.09,z+.14,w+.44,.21,.37,trim)
  for(const k of both){
    const u=x+k*(w/2+.08)
    s.box(u,(bottom+y)/2,z+.173,.174,y-bottom+.2,.25,trim)
    s.beam(u,y,z+.18,x+k*w*.36,y+h*.54,z+.18,.2,light)
    s.beam(x+k*w*.36,y+h*.54,z+.18,x,top+.03,z+.18,.21,light)
  }
  for(let i=1;i<n;i++){
    const f=i/n-.5,H=top-2*Math.abs(f)*h
    s.box(x+f*w,(bottom+H)/2,z+.171,.107,H-bottom,.097,trim)
  }
  if(top-bottom>3.5){
    s.box(x,bottom+(y-bottom)*.44,z+.184,w,.095,.094,trim)
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5)
      for(const k of both)s.beam(u+k*w/(2*n),y-.73,z+.177,u,y-.39,z+.177,.084,trim)
    }
  }
}
function passage(s,x,w,d,h,r,spring,rise){
  const crown=spring+rise
  s.box(x,(h+crown)/2,-d/2,w,h-crown,d,ash)
  for(const k of both){
    const shoulder=w/2-r,u=x+k*(r+shoulder/2)
    s.box(u,crown/2-.6,-d/2,shoulder,crown+1.2,d,ash)
    s.block(u,-d/2,shoulder,d)
    for(const z of [0,-d]){
      s.box(x+k*r,spring/2-.23,z,.24,spring+.46,.41,light)
      s.box(x+k*r,spring,z,.36,.22,.51,trim)
    }
    // Segmental soffit across the full depth, with mouldings on both faces.
    for(let i=0;i<8;i++){
      const t=pi*i/16,T=t+pi/16
      const a=x+k*r*Math.cos(t),b=x+k*r*Math.cos(T)
      const y=spring+rise*Math.sin(t),Y=spring+rise*Math.sin(T)
      s.box((a+b)/2,(crown+(y+Y)/2)/2,-d/2,Math.abs(a-b)+.006,crown-(y+Y)/2+.01,d,ash)
      for(const z of [0,-d])s.beam(a,y,z,b,Y,z,.26,light)
    }
  }
}
function rooms(s,d,h,rise,n,color=ash){
  shell(s,d,h,rise,color)
  for(const side of both){
    const z=side===1?0:-d
    for(const y of [.58,h-.2])s.box(s.w/2,y,z,s.w,.19,.42,trim)
    for(let i=0;i<n;i++){
      const x=s.w*(i+.5)/n,w=Math.min(2.06,s.w/n*.51)
      for(let j=0;j<3;j++)lightwell(s,x,h*(.19+.313*j),w,j===2?1.25:1.66,3,z,side)
    }
  }
  for(let i=1;i<n;i+=2){
    const x=s.w*i/n,y=h+rise
    s.box(x,y+.12,-d/2,.76,2.68,1.26,grey)
    s.box(x,y+1.49,-d/2,.89,.21,1.38,trim)
  }
}
function court(a,b,w,d,bearing){
  const frame=site(0,0,a,b,bearing)
  bed(frame,0,0,w,d,surround)
  bed(frame,0,0,w-5,d-5)
}

function brasenose(ground){
  // Brasenose east elevation and return down Brasenose Lane. Window groups
  // and asymmetrical bays after the two exterior views on the Victorian Web.
  const s=run(568.4,185.6,557.1,144.54),g=19.18
  const depth=7.73
  for(const [a,b] of [[0,g-2.45],[g+2.45,s.w]]){
    const w=b-a,x=(a+b)/2
    s.box(x,3.97,-depth/2,w,10.26,depth,ash)
    s.block(x,-depth/2,w,depth)
    for(const k of both){
      s.box(x,9.58,(k-2)*depth/4,w,.16,Math.hypot(depth/2,.95),lead,0,0,k*.241)
      battlements(s,x,k>0?-.12:.12-depth,w,9.68,Math.round(w/1.38)+1)
    }
    for(const y of [.66,7.07,8.03])s.box(x,y,.04,w,.159,.29,trim)
    for(let j=0;j<4;j++){
      const u=a+w*(j+.5)/4
      for(const y of [2,5.35])lightwell(s,u,y,1.56,1.79,3,-depth,-1)
      s.gable(u,9,-depth,.58,1.87,3.43,trim,pi/2)
      lightwell(s,u,9.03,1.87,1.23,3,-depth-.29,-1)
      for(const k of both)s.beam(u+k*1.76,9,-depth-.32,u,10.93,-depth-.32,.151,lead)
    }
    for(let u=a+3;u<b-1;u+=6){
      s.box(u,10.96,-3.5,.74,3.87,1.41,grey)
      s.box(u,12.93,-3.5,.88,.24,1.54,trim)
    }
  }
  for(const [x,n] of [[1.5,3],[4.1,2],[7.39,2],[9.47,2],[13.1,2],[15.52,1],[24.3,2],[30.3,1],[32.4,1],[34.66,1],[38.1,2]])
    lightwell(s,x,2.23,n*.46,1.8,n)
  for(const [x,n] of [[4.1,2],[8.02,2],[15.52,1],[27.23,1],[30.3,1],[33,1]])
    lightwell(s,x,5.35,n*.49,1.76,n)
  for(const [x,n] of [[1.45,2],[3.63,2],[5.37,2],[7.46,2],[9.08,2],[12.8,2],[15.26,2],[22.71,3],[26.03,2],[27.98,3],[31.33,3],[33.58,2],[35.66,2],[39.15,4]])
    lightwell(s,x,8.86,.425*n,1.074,n)
  for(const x of [1.5,11.46,24.3,36.23])oriel(s,x,5.22,x===36.23?1.51:1.92,2.38,x===36.23?2:4,.68)
  oriel(s,1.5,2.22,1.92,1.99,3,.64)

  passage(s,g,4.9,depth,14.44,1.62,3.24,.92)
  for(const side of both){
    const z=side>0?0:-depth
    battlements(s,g,z,4.98,14.46,4)
    for(const y of [4.61,5.99,9.2,10.29,14.41])
      s.box(g,y,z,4.98,.18,.59,light)
    for(const k of both){
      s.box(g+2.28*k,8.37,z,.27,9.52,.52,trim)
      pinnacle(s,g+2.28*k,12.84,z,.206,1.55)
    }
    for(let i=-4;i<=4;i++){
      const x=g+i*.448
      s.box(x,7.62,z+.23*side,.34,2.94,.132,Math.abs(i)<3?pane:grey)
      s.box(x,7.54,z+.31*side,.42,.11,.097,light)
      for(const y of [5.34,9.77])s.box(x,y,z+.224*side,.27,.68,.128,grey)
      s.box(x-.22,7.47,z+.324*side,.105,5.56,.182,trim)
    }
    lightwell(s,g,11.78,2.14,2.17,4,z,side)
    lightwell(s,g,13.79,1.35,.79,3,z,side)
  }
  for(const k of both){
    s.box(g+2.26*k,14.79,-depth/2,.4,.76,depth,trim)
    s.box(g+k*1.52,1.69,-1.58,.145,3.38,2.94,oak)
  }
  oriel(s,g,11.71,2.35,1.97,4,.53)
  for(const [u,y] of [[-1.61,11.77],[1.61,11.77],[0,13.75]]){
    s.box(g+u,y,.29,.65,1.56,.29,grey)
    s.box(g+u,y-.16,.52,.39,1.06,.32,light)
    s.ball(g+u,y+.49,.53,.186,.23,.18,light)
    s.box(g+u,y+.83,.45,.73,.16,.69,trim)
    pinnacle(s,g+u,y+.87,.41,.162,.73)
  }
  s.ball(g,5.26,.48,.241,.318,.32,'#96723e')
  s.ball(g,5.1,.68,.164,.114,.14,gold)
  const lane=run(550.9,145.26,509.01,150.67)
  rooms(lane,8.03,9.25,.9,12)
  battlements(lane,lane.w/2,-.13,lane.w,9.69,32)
  rooms(run(510,157.8,516.55,187.75),7.61,9.25,.91,8)
  rooms(run(516.45,194.75,558.53,187.6),8.64,8.5,2.11,9)
  rooms(run(529.92,194.55,533.13,209.2),9.85,6.73,2.76,3,grey)
  court(537.9,169.87,36.22,25.04,-.168)

  // Deer Park, the former open cloister (enclosed by 1807), and the chapel.
  const library=run(572.79,208.5,568.44,185.53)
  shell(library,6.88,10.79,2.04,warm)
  for(let i=0;i<7;i++){
    const x=library.w*(i+.5)/7
    for(const z of [0,-6.88]){
      lightwell(library,x,2.43,1.78,2.18,2,z,z===0?1:-1)
      lightwell(library,x,7.56,2.17,3.84,3,z,z===0?1:-1)
    }
  }
  for(let y of [.52,4.62,10.59])library.box(library.w/2,y,.06,library.w,.25,.38,trim)
  const chapel=run(551.25,223.85,574.93,220.36)
  shell(chapel,11.93,10.43,4.55,grey)
  for(let i=0;i<5;i++)pointed(chapel,(i+.5)*chapel.w/5,2.52,2.91,9.92,3)
  const end=run(574.93,220.36,573.13,208.54)
  pointed(end,6,2.85,6.35,11.29,5,.09)
  for(const k of both){
    const x=6+k*5.38
    end.box(x,5.26,.19,.86,10.59,.72,trim)
    end.beam(x+k*.66,10.57,.19,6,15.23,.19,.34,trim)
    pinnacle(end,x,10.47,.18,.39,3.62)
  }
  pinnacle(end,6,15.1,.18,.34,2.1)
  court(554.51,199.87,17.41,20.75,-.213)
  newQuad(ground)
}

function dormer(s,x,y,w,r,z=0){
  s.box(x,y+.42,z-.45,w,1.07,1.18,ash)
  s.gable(x,y+.94,z-.45,1.18,r,w,ash,pi/2)
  lightwell(s,x,y+.77,w*.54,1.01,2,z+.14)
  for(const k of both)s.beam(x+k*(w/2+.08),y+.89,z+.17,x,y+.97+r,z+.17,.17,light)
}
function newQuad(ground){
  // Jackson's west range and the first four bays east of the High Street
  // tower. Brasenose archive dates the remaining High Street wing to 1909–11.
  const west=run(532.94,248.19,523.39,201.63)
  rooms(west,10.24,11.26,4.09,9)
  for(let j=0;j<9;j++){
    const x=west.w*(j+.5)/9
    dormer(west,x,11.15,4.85,2.86)
    if(j%2===1){
      west.cyl(x,5.51,.17,1.56,1.56,11.8,trim,8)
      west.cyl(x,12.39,.17,.06,1.78,2.13,lead,8)
      for(const y of [2,5.4,8.95])lightwell(west,x,y,1.34,1.79,2,1.67)
    }
  }
  rooms(run(564.58,245.88,560.41,227.49),8.11,10.23,3.01,4)
  // Stamford House, let in 1895, and the adjoining St Mary's Entry.
  const house=run(576.3,233.07,574.99,222.98)
  rooms(house,10.91,9.24,2.42,3,grey)
  oriel(house,5.07,5.1,2.26,2.34,3,.37)
  const entry=run(579.46,254.08,576.25,233.02)
  shell(entry,6.79,8.98,3.48,trim)
  for(const x of [2.02,5.95]){
    for(const y of [1.9,4.68,7.5])lightwell(entry,x,y,2.22,1.65,3)
  }
  for(const x of [9.67,13.08,16.53,19.8]){
    entry.gable(x,8.94,-1.38,3.68,2.64,3.4,trim,pi/2)
    lightwell(entry,x,9.65,1.26,1.08,2,.46)
    for(const k of both)entry.beam(x+k*1.74,8.96,.505,x,11.65,.505,.141,light)
  }
  for(const x of [8.45,17.66]){
    entry.box(x,12.01,-3.28,.86,2.9,1.33,'#92523d')
    entry.box(x,13.37,-3.28,1.01,.22,1.48,grey)
    for(const k of both)entry.cyl(x,13.76,-3.28+k*.34,.15,.19,.61,'#ab6344')
  }
  marysEntry(entry)
  // The east range and tower are the portion standing before the 1908
  // clearance. The three superimposed bays project over the open passage.
  const gate=frontage(550.56,260.86,556.98,259.36)
  const tower=highGate('brasenose/high-gate',gate,10.65,17.45,1.51,2.88,1.08)
  for(const [i,y] of [6.69,10.9,14.83].entries())highOriel(tower.model,'oriel-'+i,gate,0,y,3.76,2.38,.65)
  for(const z of [0,-10.5])battlements(gate,0,z,gate.w,17.46,5)
  for(const k of both){
    gate.box(3*k,17.89,-5.28,.42,.94,10.55,trim)
    gate.box(3*k,16.79,-.1,.59,4.35,.63,light)
  }
  const {model,front}=streetRange({...highRange('brasenose/high-east'),from:[556.98,259.36],to:[579.46,254.08],
    depth:8.11,eaves:9.95,roof:{kind:'pitched',rise:3.89,cover}})
  for(let i=0;i<4;i++){
    const w=front.w/4,x=(i-1.5)*w
    front.gable(x,9.9,-1.87,4.01,4.14,w,ashlar,pi/2)
    highOriel(model,'oriel-'+i,front,x,6.96,2.74,3.41,.79)
    const attic=projection(model,'gable-'+i,face(front,x,.334),
      {base:10.16,top:11.94,width:2.37,depth:.208,wall:ashlar})
    stoneLight(attic,'attic',0,11.04,2.11,1.48,3,0)
    for(const k of both){
      stoneLight(front,'lower-'+i+(k<0?'-left':'-right'),x+k*1.16,2.19,1.07,1.21,2,0)
      front.beam(x+k*w/2,9.9,.23,x,14.12,.23,.2,light)
    }
    pinnacle(front,x,14,.24,.19,1)
  }
  for(const y of [.56,4.13,9.67]){
    front.box(0,y,.096,front.w,.22,.41,trim)
    if(y>1)gate.box(0,y,.096,gate.w,.22,.41,trim)
  }
  highBrasenose()
  court(542.98,230.79,21.13,39.15,-.19)
}

function towers(){
  const s=run(663.66,118.22,677.59,168.66)
  shell(s,7.76,12.86,1.48)
  const c=25.5
  // Hawksmoor's pavilions. The EA returns at the octagonal lanterns reach
  // 31.2 m. The arms between the paired upper lights are simplified relief.
  for(const k of both){
    const x=c+k*5.91
    s.box(x,10.14,-.28,5.23,21.92,8.49,trim)
    s.block(x,1.96,5.23,4.12)
    for(const t of both){
      const u=x+t*2.07
      for(const [y,h,w] of [[2.16,5.39,.89],[7.84,6.25,.71],[13.81,5.94,.58]]){
        s.box(u,y,4.15,w,h,.73,ash)
        s.gable(u,y+h/2,4.14,.74,.53,w,trim,pi/2)
      }
      pointed(s,x+t*.91,11.76,.65,15.63,1,3.99)
      lightwell(s,x+t*.95,18.92,.5,1.61,1,3.99)
      s.box(u,21.78,3.5,.86,1.75,.91,trim)
      pinnacle(s,u,22.47,3.52,.41,2.89)
      pinnacle(s,u,21.36,-2.33,.44,3.76)
    }
    for(const y of [.48,4.27,10.97,16.87,20.51,21.17]){
      s.box(x,y,-.24,5.44,.18,8.66,grey)
      s.box(x,y+.16,-.24,5.59,.17,8.81,light)
    }
    for(let j=-5;j<=5;j++)s.box(x+j*.472,20.32,4.08,.27,.42,.39,trim,0,pi/4)
    for(const y of [.4,4.99,8.1])pointed(s,x,y,1.44,y+(y<1?3.36:2.33),1,3.99)
    s.box(x,1.56,4.18,1.42,2.34,.15,oak)
    s.ball(x,18.93,4.16,.47,.74,.23,k===1?'#745347':'#526070')
    s.box(x,18.99,4.41,.19,1.21,.1,light,0,k*.54)
    for(let j=-3;j<=3;j++)s.box(x+j*.37,21.94,3.68,.11,.78,.19,trim)
    s.box(x,22.32,3.69,2.91,.14,.29,light)
    for(const [y,h,r] of [[21.22,5.19,1.82],[26.41,2.48,1.31]]){
      s.cyl(x,y+h/2,1.71,r,r,h,trim,8,0,0,pi/8)
      s.cyl(x,y+h,1.71,r+.14,r+.14,.23,light,8,0,0,pi/8)
      for(let j=0;j<8;j++){
        const a=j*pi/4,u=x+Math.sin(a)*r*.934,z=1.71+Math.cos(a)*r*.934
        s.box(u,y+h*.5,z,r*.31,h*.71,.1,pane,a)
        s.box(u,y+h*.5,z,r*.04,h*.76,.16,light,a)
        const X=x+Math.sin(a+pi/8)*r,Z=1.71+Math.cos(a+pi/8)*r
        s.box(X,y+h*.5,Z,.19,h,.19,trim,a)
        if(j%2===0)pinnacle(s,X,y+h-.21,Z,.224,1.92)
      }
    }
  }
  s.box(c,14.32,-2.86,6.79,3.74,7.24,trim)
  for(const y of [4.19,10.46,13.69,15.43,16.24])
    s.box(c,y,.72,6.79,.21,.32,light)
  for(let j=-1;j<=1;j++)
    for(const y of [.71,6.79,10.92])pointed(s,c+j*1.92,y,1.41,y+(y<1?3.96:2.69),1,.78)
  for(let j=-5;j<=5;j++)s.box(c+j*.53,15.93,.89,.22,.59,.15,grey)
  pinnacle(s,c,16.32,.68,.58,4.5)
  // Return wings, six windows and seven spires to either side.
  for(const k of both){
    const m=c+k*8.48,w=k>0?s.w-m:m
    battlements(s,m+k*w/2,-.15,w,12.96,13)
    for(let j=0;j<6;j++){
      const x=m+k*w*(j+.5)/6
      for(let y of [.98,4.85,8.33])pointed(s,x,y,1.29,y+2.42,1)
      const u=m+k*w*(j+1)/6
      s.box(u,6.71,.22,.47,13.78,.6,trim)
      pinnacle(s,u,13.41,.22,.31,3.91)
    }
  }
}

// Catte Street side of the great quadrangle. The closed iron gate is open
// to the eye. The covered walk inside the screen continues past each pier.
function screen(){
  const s=run(614.77,137.62,625.68,177.72),x=20.16
  const half=3.27,d=4.52
  for(const [a,b] of [[0,x-half],[x+half,s.w]]){
    const w=b-a,u=(a+b)/2
    s.box(u,2.56,-.28,w,6.98,.63,ash)
    s.block(u,-.28,w,.63)
    s.box(u,5.78,-2.24,w,.34,4.76,lead)
    for(const y of [.57,4.84,6.17])s.box(u,y,.057,w,.151,.34,trim)
    for(let j=0;j<=4;j++){
      const v=a+w*j/4
      s.box(v,2.66,.034,.27,4.25,.22,grey)
      s.box(v,2.19,-d,.63,5.58,.67,trim)
      s.obstacle(v,-d,.63,.65)
      s.box(v,4.71,-d,.86,.33,.84,light)
      if(j!==4){
        const R=w/8
        for(let k=0;k<10;k++){
          const t=k*pi/10,T=t+pi/10
          s.beam(v+R+R*Math.cos(t),4.02+1.54*Math.sin(t),-d,
            v+R+R*Math.cos(T),4.02+1.54*Math.sin(T),-d,.33,trim)
        }
      }
    }
    battlements(s,u,-.11,w,5.85,14)
    battlements(s,u,-d,w,5.75,14)
  }
  passage(s,x,2*half,d,7.61,1.43,3.78,1.43)
  for(const z of [0,-d]){
    for(const y of [6.63,7.56])s.box(x,y,z,6.74,.24,.62,trim)
    for(const k of both){
      const u=x+k*2.65
      s.box(x+k*2.39,3.71,z,1.96,.24,.62,trim)
      s.box(u,3.5,z,.96,8.22,.92,trim)
      s.box(u,9.06,z,.75,2.96,.75,ash)
      s.gable(u,10.42,z,.88,.54,.86,light,pi/2)
      s.box(u,11.25,z,.51,1.38,.51,trim)
      s.box(u,11.82,z,.66,.18,.66,grey)
      s.cyl(u,12.3,z,0,.37,.89,lead,4,0,0,pi/4)
    }
    for(let j=-4;j<=4;j++)s.box(x+j*.34,5.95-.03*j*j,z,.24,1.08+.054*j*j,.24,trim)
  }
  s.cyl(x,8.68,-d/2,2.26,2.26,2.34,trim,8,0,0,pi/8)
  for(let j=0;j<8;j++){
    const a=j*pi/4,u=x+Math.sin(a)*2.11,z=-d/2+Math.cos(a)*2.11
    s.box(u,9.02,z,.79,.88,.13,grey,a)
    s.box(u,9.02,z,.57,.62,.17,iron,a)
    s.box(u,9.52,z,1.03,.13,.29,light,a)
  }
  const cup=[[9.73,2.51],[10.13,2.35],[10.6,2.26],[11.1,1.86],[11.85,.66],[12.4,.44],[12.58,.69],[12.86,.26]]
  for(let i=1;i<cup.length;i++){
    const [y,r]=cup[i-1],[Y,R]=cup[i]
    s.cyl(x,(y+Y)/2,-d/2,R,r,Y-y,lead,8,0,0,pi/8)
  }
  s.ball(x,13.29,-d/2,.26,.49,.26,grey)
  s.obstacle(x,-.5,2.84,.16)
  for(let j=-8;j<=8;j++){
    const u=x+j*.162,h=3.68+Math.sqrt(1.39**2-(u-x)**2)
    s.box(u,h/2-.09,-.5,j%4===0?.056:.032,h+.18,.076,iron)
    s.cyl(u,h-.14,-.5,0,.089,.27,gold,5)
    if(j%2===0)for(const y of [1.04,2.93,3.88]){
      for(const k of both)s.box(u,y,-.5,.041,.35,.052,gold,0,k*.69)
      s.ball(u,y,-.5,.075,.076,.068,gold)
    }
  }
  for(const y of [.28,1.31,2.48,3.65])s.box(x,y,-.5,2.89,.082,.094,iron)
  s.ball(x,4.26,-.52,.29,.36,.083,gold)
}

function collegeEnd(s,chapel){
  // The Codrington end is nearly level. The chapel has a raised central
  // gable between the lower outside bays, and a stair turret on the north.
  const {w,box}=s,m=w/2
  shell(s,8.93,12.61,1.34)
  for(const y of [.55,1.12,4.08,12.42])box(m,y,.06,w,.21,.33,trim)
  for(const k of both){
    const u=m+k*(m-3.38)
    pointed(s,u,4.51,chapel?2.51:2.94,10.72,chapel?3:1)
    for(const x of [m+k*(m-.43),m+k*4.12]){
      box(x,7.74,.17,.57,9.55,.59,trim)
      for(const y of [4.12,8.61,12.88])box(x,y,.27,.74,.19,.87,light)
      pinnacle(s,x,12.71,.26,.44,4.21)
    }
    battlements(s,u,-.03,m-3.91,12.58,5)
  }
  pointed(s,m,4.58,chapel?5.28:4.52,chapel?12.27:11.72,chapel?7:3)
  if(chapel){
    s.gable(m,12.5,-4.48,9.32,2.78,8.23,ash,pi/2)
    for(const k of both){
      s.beam(m+k*4.15,12.97,.22,m,15.58,.22,.32,light)
      for(let i=0;i<4;i++)box(m+k*(i+.46),15.6-i*.63,.16,.69,.62,.33,trim,0,-k*.56)
    }
    pinnacle(s,m,15.42,.12,.35,2.99)
    s.cyl(1.11,13.32,-.13,.94,.94,4.89,ash,8)
    s.cyl(1.11,17.03,-.13,.03,1.19,2.76,trim,8)
    box(1.11,14.44,.78,.14,.92,.091,pane)
  }else battlements(s,m,0,8.29,12.58,7)
}
function northQuad(ground){
  collegeEnd(run(606.8,117.24,613.75,137.95),false)
  collegeEnd(run(624.48,177.55,629.18,198.98),true)
  screen()
  towers()
  // The eleven high windows of the Codrington library, sundial and door.
  const lib=run(621.37,130.94,664.01,118.04)
  shell(lib,12.45,12.56,1.58)
  battlements(lib,lib.w/2,-.09,lib.w,12.32,24)
  for(let i=0;i<=11;i++){
    const x=i*lib.w/11
    lib.box(x,6.08,.18,.52,13.41,.57,trim)
    for(let y of [1.06,4.18,7.53,10.88])lib.box(x,y,.29,.71,.17,.91,light)
    pinnacle(lib,x,12.42,.21,.35,4.23)
    if(i<11){
      const u=x+lib.w/22
      pointed(lib,u,4.67,2.85,11.27,1)
      for(let j=-2;j<=2;j++)lib.box(u+j*.47,7.51,.18,.034,5.58,.041,'#756f62')
    }
  }
  const m=lib.w/2
  pointed(lib,m,.21,2.31,4.16,1)
  lib.box(m,1.68,.23,2.25,3.12,.18,oak)
  lib.cyl(m,13.21,.45,1.81,1.81,.57,grey,36,0,pi/2)
  lib.cyl(m,13.21,.75,1.47,1.47,.063,light,36,0,pi/2)
  for(let j=-6;j<=6;j++)lib.beam(m,14.27,.8,m+1.31*Math.sin(j*.38),13.21-1.31*Math.cos(j*.38),.8,.031,gold)
  lib.beam(m,14.27,.79,m,13.39,1.55,.08,iron)
  const chapel=run(677.87,168.63,635.43,181.12)
  shell(chapel,10.36,12.69,2.02,grey)
  battlements(chapel,chapel.w/2,-.15,chapel.w,12.62,24)
  for(let i=0;i<10;i++){
    const x=chapel.w*(i+.5)/10
    pointed(chapel,x,4.16,2.66,11.76,3)
    chapel.box(x-2.06,6.62,.24,.47,12.92,.77,trim)
    pinnacle(chapel,x-2.06,12.75,.24,.31,3.7)
  }
  // A broad grass oval with the corners left clear of the cloister walk.
  const [x,z]=world(648.72,149.32)
  ground.box(x,.021,z,44,.08,51,'#b7a585',.052)
  ground.cyl(x,.077,z,21.03,21.03,.074,'#788446',52)
}

function southQuad(ground){
  const catte=run(629.21,198.76,642.89,236.47)
  shell(catte,6.53,8.61,2.91,grey)
  for(let i=0;i<11;i++){
    const x=catte.w*(i+.5)/11
    for(const side of both){
      const z=side===1?0:-6.53
      lightwell(catte,x,2.13,1.32,1.63,2,z,side)
      lightwell(catte,x,6.14,1.72,2.01,2,z,side)
      for(const y of [.67,4.25,8.48])if(i===0)catte.box(catte.w/2,y,z,catte.w,.21,.37,trim)
    }
    dormer(catte,x,8.51,2.68,1.45)
    if(i%2===0)catte.box(x,11.57,-3.21,.82,2.71,1.17,grey)
  }
  rooms(run(674.68,218.79,664.86,182.21),8.59,8.85,2.99,10)
  const high=run(642.89,236.46,690.57,225.95)
  const x=14.76,r=3.33,depth=8.28
  const gate=face(high,x,0)
  gate.w=2*r
  const tower=highGate('all-souls/high-gate',gate,depth,15.46,1.57,2.96,1.12)
  battlements(high,x,0,6.8,15.47,6)
  for(const k of both){
    high.box(x+k*3.03,7.41,.19,.62,16.42,.83,trim)
    pinnacle(high,x+k*3.03,15.72,.19,.29,1.97)
    pointed(high,x+k*1.51,5.49,1.15,8.78,1)
    high.box(x+k*1.51,6.71,.32,.56,2.14,.49,trim)
    high.ball(x+k*1.51,8.01,.37,.28,.35,.29,light)
    high.box(x+k*1.51,5.38,.31,1.41,.31,.89,light)
  }
  stoneLight(tower.front,'upper',0,12.16,2.77,2.54,4)
  for(const [a,b,A,B,n] of [[642.89,236.46,654.05,234,3],[660.51,232.58,690.57,225.95,8]]){
    const {front,rear}=streetRange({...highRange('all-souls/high-'+(n===3?'west':'east')),
      from:[a,b],to:[A,B],depth,eaves:9.22,roof:{kind:'pitched',rise:3.42,cover}})
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*front.w/n
      for(const f of [front,rear]){
        stoneLight(f,'lower-'+i,u,2.32,1.51,1.62,2,0)
        stoneLight(f,'upper-'+i,u,6.46,1.65,1.91,2)
      }
      if(i%2===1)dormer(front,u,9.11,2.71,1.57)
    }
    for(const y of [.66,4.19,9.06])front.box(0,y,.09,front.w,.21,.39,trim)
  }
  court(653.97,205.12,22.64,36.33,-.281)
}
export function radcliffeColleges(ground){
  brasenose(ground)
  northQuad(ground)
  southQuad(ground)
}
