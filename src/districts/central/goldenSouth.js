// Golden Cross, 1907. Minn POX0105591 and Taunt POX0103672,
// POX0103683 retain the plaster before the framing in Pantin pl IVb.
// Project the ground floor beyond the two upper stages. Follow the
// widening passage from right to left as seen from the north range.
import {placed} from '../../core/placement.js'
import {site} from '../../core/site.js'
import {facade} from '../../core/facade.js'
import {face,pi,sides} from '../../architecture/range.js'
import {building} from '../../architecture/building.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,sweep} from '../../architecture/geometry/surfaces.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {roofStack} from '../../architecture/roofs/assembly.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {floors,westStair,eastStair,rooms,stackFoot} from '../../survey/goldenSouth.js'
import {oriel,southSash,paint,plaster} from './goldenSouthLights.js'
import {southStair} from './goldenSouthStairs.js'
import {southRooms} from './goldenSouthRooms.js'

const oak=material('wood','#45392f'),lead=material('lead','#736f66'),stone=material('ashlar','#a2937d')
const tile=material('tile','#89513b'),brick=material('brick','#915541')
const outline=[[14.1,1.55],[18.08,1.55],[18.08,1.19],[19.61,1.19],[19.61,1.78],
  [23.43,1.78],[23.43,2.04],[24.33,1.22],[25.71,1.22],[26.61,2.04],[26.61,2.51],
  [31.5,2.51],[31.5,6.8],[14.1,6.8]]

function screen(model,f,id,width,base,top){
  f.cut=facade(f,width,top,base,plaster,.205)
  return model.elevation(id,f,{base,top,width})
}
function sash(f,id,x,y,w,h,n,panes=3,rows=2){
  f.opening({id,x,y,width:w,height:h,kind:'sash',lights:n*panes,rows:rows*2,trim:paint},
    ()=>southSash(placed(f,x,0,0,y),w,h,n,panes,rows))
}
function courtyard(yard,model){
  // 27A and B have dissimilar boxes. The projected doorway and the
  // right-angle returns are visible beside the lamp on Pantin pl IVa.
  for(let i=0;i<outline.length-3;i++){
    const [x,z]=outline[i],[u,v]=outline[i+1],dx=u-x,dz=v-z
    const w=Math.hypot(dx,dz)
    const f=screen(model,face(yard,(x+u)/2,(z+v)/2,pi-Math.atan2(dz,dx)),'ground-'+i,w,-.19,2.94)
    const door=i===2||i===10
    if(door){
      const centre=(x+u)/2-(i===2?18.88:27.47),span=i===2?1.205:1.163
      f.door({id:i===2?'western-stair':'eastern-stair',x:centre,width:span,height:2.128,
        sill:.15,kind:'clear',paint,trim:paint,paired:i===10,walkThrough:i===2?'left':'both'})
      f.box(centre,.074,.036,span+.061,.152,.314,stone)
      f.box(centre,.158,-.052,span,.012,.07,oak)
      for(let j=-2;j<=2;j++)f.cyl(centre+.183*j,.166,-.052,.005,.004,.003,lead,10)
      if(i===10)for(const k of sides)f.obstacle(centre+k*span/2,-.316,.068,.549)
      for(const k of sides){
        const l=w/2+k*centre-span/2,r=centre-k*(l+span)/2
        f.obstacle(r,-.103,l,.205)
        f.box(r,.168,.013,l,.322,.043,stone)
      }
      f.box(centre,2.375,-.016,span+.229,.125,.187,paint)
      f.box(centre,2.452,.038,span+.29,.039,.312,lead)
      for(const k of sides){
        f.box(centre+k*(span/2+.013),1.24,.014,.115,2.265,.063,paint)
        f.box(centre+k*(span/2+.037),1.24,.052,.013,2.265,.016,oak)
      }
      if(i===10)sash(f,'east',-1.54,1.717,1.216,1.494,1,3)
    }else{
      f.obstacle(0,-.103,w,.205)
      f.box(0,.168,.013,w,.322,.047,stone)
      if(i===0)sash(f,'triple',-.02,1.766,2.05,1.967,3,2,3)
      if(i===4)sash(f,'double',-.226,1.647,2.27,1.762,2)
      if(i>=6&&i<=8){
        sash(f,'bay',0,1.708,w-.107,1.823,1,i===7?4:3)
        f.box(0,.359,.023,w,.073,.062,paint)
        for(const k of sides)f.box(k*(w/2-.034),1.585,.019,.069,2.439,.083,paint)
      }
    }
    f.box(0,2.821,.039,w,.124,.129,paint)
    f.box(0,2.907,.077,w+.032,.052,.218,lead)
  }
  // The lean-to dies against the apron of each projecting light.
  // Carry a continuous lining under the lead over the bay splays.
  for(const [a,b,z,back] of [[14.1,18.08,1.55,2.37],[18.08,19.61,1.19,2.37],
    [19.61,23.43,1.78,2.37],[23.43,24.33,2.04,2.87],[24.33,25.71,1.22,2.87],
    [25.71,26.61,1.22,2.87],[26.61,31.5,2.51,2.87]]){
    const l=a===25.71?2.04:a===23.43?1.22:z
    const edge=(x,d)=>[[x,2.929,d-.163],[x,2.929,back+.14],[x,3.223,back+.14],[x,2.986,d-.163]]
    loft(yard,reliefColour(lead),[edge(a,z),edge(b,l)],{smooth:false,caps:true})
    yard.box((a+b)/2,3.246,back-.023,b-a,.181,.049,lead)
    if(z===l){
      const p=face(yard,(a+b)/2,z,pi)
      eavesGutter(p,b-a,2.948,.196)
      if(a===14.1||a===19.61||a===26.61)fallPipe(p,-(b-a)/2+.135,2.948,.067,.196)
    }
  }
}

// Taunt POX0103683. The board propped against 27C exposes the two
// battens, with narrow vertical boards running behind. No legible text.
// Bear on the flags at .084 and lean the top edge against the bay.
function leaningBoard(yard){
  const f=face(yard,25.02,1.13,pi)
  const angle=.356,c=Math.cos(angle),s=Math.sin(angle)
  const board=material('wood','#80715c'),pale=material('wood','#9b886d')
  const point=(h,d)=>[.084+s*.023+h*c+d*s,.261-h*s+d*c]
  const piece=(x,h,d,w,l,t,colour)=>f.box(x,...point(h,d),w,l,t,colour,0,0,-angle)
  for(let i=-5;i<=5;i++)piece(i*.112,.609,0,.11,1.218,.046,i%3?board:pale)
  for(const h of [.183,1.055]){
    piece(0,h,.046,1.216,.097,.046,oak)
    piece(0,h+.046,.068,1.215,.008,.009,board)
    for(let i=-5;i<=5;i++){
      for(const k of sides)f.cyl(i*.112+.027*k,...point(h+.023*k,.071),.005,.006,.007,lead,10,0,pi/2-angle)
    }
  }
  f.obstacle(0,.057,1.236,.427)
}

// Pantin figs 15 and 16 give no openings to the land behind No. 3.
// Keep the back blind. Exposed plinth, tie bars through the cross
// walls and a second discharge at the rear of each valley inferred.
function rear(yard){
  const f=face(yard,14.1,6.8)
  const length=17.4,iron=material('iron','#453f36')
  const plinth=material('rubble','#948470')
  f.box(length/2,.284,.026,length,.747,.062,plinth)
  const n=28
  for(let j=0;j<n;j++){
    const path=[[length*j/n+.002,.631,0],[length*(j+1)/n-.002,.631,0]]
    sweep(f,reliefColour(stone),path,[[-.019,-.032],[.075,-.032],[.076,.049],[.059,.06],[-.012,.068]],
      {closed:true,caps:true})
  }
  for(const y of [3.216,5.887,8.476]){
    for(const x of [14.579,17.966,23.119,26.532,28.698,31.13]){
      const u=x-14.1
      f.box(u,y,.011,.061,.473,.023,iron)
      f.box(u,y,.025,.105,.103,.016,iron)
      f.cyl(u,y,.041,.033,.033,.029,iron,6,0,pi/2)
      f.cyl(u,y,.058,.017,.017,.026,iron,12,0,pi/2)
      for(const k of sides){
        f.box(u,y+k*.214,.014,.097,.056,.031,iron)
        f.cyl(u,y+k*.213,.033,.011,.011,.014,iron,8,0,pi/2)
      }
    }
  }
  for(const a of [19.96,23.43,28.419]){
    const q=face(yard,a,6.8)
    q.box(0,8.873,.16,.172,.027,.217,lead)
    const rim=(y,w,d)=>[[-w,y,.038],[w,y,.038],[w,y,d],[-w,y,d]]
    loft(q,reliefColour(iron),[rim(8.542,.062,.206),rim(8.597,.118,.255),rim(8.718,.122,.259),
      rim(8.734,.133,.271),rim(8.759,.133,.271),rim(8.759,.12,.254),rim(8.612,.109,.239)],
      {smooth:false,caps:true})
    fallPipe(q,0,8.624,.082,.152,.116)
    for(const k of sides)q.cyl(k*.079,8.661,.262,.014,.015,.015,iron,8,0,pi/2)
    q.obstacle(0,.087,.116,.171)
  }
}

function chambers(yard,model){
  for(const [a,b,z] of [[14.1,23.43,2.37],[23.43,31.5,2.87]]){
    const west=a===14.1
    const f=screen(model,face(yard,(a+b)/2,z,pi),west?'western':'eastern',b-a,3.119,8.72)
    for(const j of [1,2]){
      for(const {light,id} of rooms){
        if(light<a||light>b)continue
        const x=(a+b)/2-light
        if(id==='F'){
          sash(f,id+j,x,floors[j]+1.259,1.183,j===1?1.681:1.483,1)
          continue
        }
        const w=id==='D'?2.014:2.069,h=j===1?1.744:1.614,y=floors[j]+.482+h/2
        f.opening({id:id+j,kind:'casement',lights:3,rows:2,x,y,width:w,height:h,trim:paint},
          ()=>oriel(placed(f,x,0,0,y),w,h,.541,false,j===1&&id!=='D'?.76:0,j===1?.795:.844))
      }
      if(west){
        const x=(a+b)/2-westStair.x,y=floors[j]+1.289
        f.opening({id:'stair-'+j,kind:'casement',x,y,width:1.185,height:1.414,lights:2,rows:2,trim:paint},
          ()=>oriel(placed(f,x,0,0,y),1.185,1.414,.459,true,0))
      }
    }
  }
  yard.box(23.43,5.92,2.724,.176,5.62,.714,plaster)
}

const ridges=[
  [[14.1,8.72],[16.12,10.92],[18.338,11.962],[19.96,8.72]],
  [[19.96,8.72],[21.69,10.72],[23.43,8.72]],
  [[23.43,8.72],[25.52,11.23],[28.419,8.72]],
  [[28.419,8.72],[29.96,10.13],[31.5,8.72]]
]
// 1209/07. The west roof changes pitch above the paired attic sash.
// Stop each panel precisely on the rake. A solid triangle here would
// block both sash boxes as seen from the landing.
function roof(yard,model){
  const faces=[],openings=[]
  // Close the shallow wedge under the west lining and leave a raised
  // timber kerb on the low side of the attic floor.
  yard.box(14.302,8.74,4.56,.094,.317,4.15,plaster)
  yard.box(14.373,8.706,4.56,.074,.198,4.15,oak)
  for(const [j,rake] of ridges.entries()){
    const z=j<2?2.37:2.87,a=rake[0][0],b=rake.at(-1)[0]
    const west=!j,attic=[[15.60,16.78],[17.53,18.045]]
    for(let i=1;i<rake.length;i++){
      const [left,h]=rake[i-1],[right,H]=rake[i]
      const pitch=(H-h)/(right-left),line=x=>h+(x-left)*pitch
      const cuts=[left,...(west?attic.flat().filter(x=>x>left&&x<right):[]),right]
      for(let n=1;n<cuts.length;n++){
        const x=cuts[n-1],u=cuts[n]
        const gap=west&&attic.some(([p,q])=>x>=p&&u<=q)
        for(const [d,base] of [[z,gap?10.066:8.716],[6.595,8.716]]){
          const cross=v=>[[v,base,d],[v,line(v)+.036,d],[v,line(v)+.036,d+.205],[v,base,d+.205]]
          loft(yard,reliefColour(plaster),[cross(x),cross(u)],{smooth:false,caps:true})
        }
        if(gap){
          yard.box((x+u)/2,8.838,z+.103,u-x,.236,.206,plaster)
          const leaf=model.elevation('attic-'+x,face(yard,(x+u)/2,z,pi),{base:8.72,top:10.07,width:u-x})
          sash(leaf,'sash',0,9.511,u-x,1.11,u-x>.8?2:1,3,2)
        }
      }
      faces.push([[left,h+.152,z-.17],[right,H+.152,z-.17],[right,H+.152,6.97],[left,h+.152,6.97]])
      if(west){
        const lining=x=>[[x,line(x)-.067,z+.2],[x,line(x),z+.2],[x,line(x),6.6],[x,line(x)-.067,6.6]]
        loft(yard,reliefColour(plaster),[lining(left),lining(right)],{smooth:false,caps:true})
      }
      for(const d of [z-.101,6.901]){
        const k=d<5?-1:1
        const path=[[left,h,d],[right,H,d]]
        sweep(yard,reliefColour(oak),path,[[-.034,-.123],[.034,-.123],[.034,.1],[-.034,.1]],{closed:true,caps:true})
        for(const y of [-.08,.047])yard.beam(left,h+y,d+k*.037,right,H+y,d+k*.037,.021,paint)
        const count=Math.ceil((right-left)/.5)
        for(let l=0;l<count;l++){
          const x=left+(l+.5)*(right-left)/count
          yard.cyl(x,line(x)-.021,d+k*.041,.009,.009,.013,lead,10,0,pi/2)
        }
      }
      if(H>h&&i===rake.length-2){
        yard.box(right,H-.118,z-.121,.072,.421,.086,oak)
        yard.ball(right,H-.348,z-.121,.05,.061,.05,paint)
      }
    }
    if(j){
      const end=j===2?2.37:z
      // The narrow offset at E leaves the last half metre of the
      // western valley projecting past the adjoining gable.
      if(j===2)yard.box(a,8.892,2.455,.197,.031,.519,lead)
      if(j===2)yard.box(a,8.677,2.618,.135,.331,.52,plaster)
      const p=face(yard,a,end,pi)
      p.box(0,8.879,.132,.161,.033,.217,lead)
      p.box(0,8.728,.142,.265,.232,.248,lead)
      for(const y of [8.652,8.798])p.box(0,y,.146,.283,.023,.258,oak)
      for(const k of sides)p.cyl(k*.082,8.723,.273,.012,.012,.017,lead,8,0,pi/2)
      fallPipe(p,0,8.688,3.122,.193)
    }
    for(const x of j?[b]:[a,b])yard.box(x,8.644,(z+6.8)/2,.094,.153,6.8-z,oak)
  }
  for(const room of rooms){
    const base=stackFoot(room),top=room.top
    openings.push(roofStack(yard,{...base,sill:top-.71,top,colour:reliefColour(brick)}))
    yard.flue(base.x,top+.91,base.z)
  }
  roofPlanes(yard,{faces,openings,colour:tile,valleyWidth:.246,thickness:.152})
}

export function goldenSouth(yard=site(0,0,327,278.5,-.3)){
  const model=building(face(yard,22.8,1.55,pi),{id:'golden-cross/south',period:1907,
    width:17.4,depth:5.25,eaves:8.72,wall:plaster,roof:{rise:3.242,cover:tile},
    outline:outline.map(p=>yard.survey(...p)),
    source:'Taunt POX0103672, POX0103683 (1907), Minn POX0105591 (1904). Pantin 1955 figs 15–16 and pls III–IV. OXGOX19 figs 3–6, Oxford 18/03185/LBC drawings 1209/05A, 06, 07.',
    inferred:'1907 room uses, upper partitions above first, fitted work, colouring, flashings, levels and stack sections.'})
  yard.footprintPolygon(outline)
  courtyard(yard,model)
  leaningBoard(yard)
  chambers(yard,model)
  for(const [x,z,w,d] of [[22.8,6.692,17.4,.216],[14.21,4.676,.22,4.248],[31.39,4.892,.22,3.816]]){
    yard.box(x,4.22,z,w,9,d,plaster)
    yard.obstacle(x,z,w,d)
  }
  for(const [x,z,w] of [[14.21,2.051,1.003],[31.39,2.752,.482]]){
    yard.box(x,1.389,z,.22,3.138,w,plaster)
    yard.obstacle(x,z,.22,w)
  }
  roof(yard,model)
  rear(yard)
  for(const s of [westStair,eastStair])southStair(yard,s)
  southRooms(yard)
}
