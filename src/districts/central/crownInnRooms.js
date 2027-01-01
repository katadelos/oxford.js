// Two draught screens under a single principal keep the view along
// the old stable through the centre of the house. Everything below the
// chamber floor, including the positions of these screens, is inferred.
import {placed} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {picture} from '../../architecture/sittingRoom.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {panel} from '../../architecture/craft/oak.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {brass,old,ebony,elm,nut,black,pipe,edge,frame} from '../north/lambCabinet.js'
import {shade} from '../north/lambRooms.js'
import {entry,westDoor,bay,span,projection} from '../../survey/crownInn.js'

const oak=material('wood','#65412d'),beam=material('wood','#513322')
const honey=material('wood','#996544'),cream=material('render','#f0dfbb')
const red=material('paint','#8b3c28'),jade=material('paint','#26554b')
const top=2.81,back=-5.43

function floor(f,a){
  const grain=['#876448','#967454','#a07a54','#987352','#87684e'].map(c=>material('floorboard',c))
  function boards(p,width,d,n){
    p.box(0,-.308,-d/2,width,.563,d,ebony)
    for(let j=0;j<n;j++){
      const z=-d*(j+.5)/n
      let l=-width/2
      for(let i=0;l<width/2-.001;i++){
        const r=Math.min(width/2,l+(i?3.264:1.611+.544*(j%3)))
        p.box((l+r)/2,-.013,z,r-l-.002,.026,d/n-.002,grain[(3*i+j)%5])
        for(const x of [l+.022,r-.022]){
          for(const k of sides)p.cyl(x,.0003,z+.043*k,.003,.003,.001,black,7)
        }
        l=r
      }
    }
  }
  boards(face(f,0,-.292),2*a+.027,5.146,32)
  boards(face(f,bay,projection-.215),span-.33,projection+.077,8)
  const tiles=['#b06447','#8e4934','#343a36','#d7b073'].map(c=>material('tile',c))
  for(const x of [entry,westDoor]){
    const p=face(f,x,-.299)
    p.box(0,.001,-.769,1.535,.003,1.54,ebony)
    for(let i=0;i<10;i++)for(let j=0;j<10;j++){
      const border=Math.min(i,9-i,j,9-j)
      const c=border===0?2:border===1?(i+j)%2+2:(i+j)%2
      p.box((i-4.5)*.153,.004,-(j+.5)*.153,.15,.004,.15,tiles[c])
    }
  }
}

function dado(f,a,b,h=.764){
  const w=b-a,n=Math.ceil(w/.517),x=(a+b)/2
  f.box(x,h/2,.011,w,h,.039,beam)
  for(let i=0;i<n;i++){
    const u=a+w*(i+.5)/n
    panel(placed(f,u,.03,0,.089),{width:w/n-.002,height:h-.166,colour:oak})
  }
  f.box(x,.059,.04,w,.118,.086,ebony)
  f.box(x,h-.048,.033,w,.098,.081,nut)
  f.box(x,h+.002,.045,w,.024,.114,honey)
  edge(f,x,h-.091,.066,w,elm)
}

// An eye at the end of each hook keeps the wire out of the felt.
// Let the two tails of the woollen muffler fall at different lengths
// and turn the woven stripe through the crease at the peg.
function pegs(p){
  p.box(0,1.849,.027,2.045,.18,.065,oak)
  for(const y of [1.764,1.903])edge(p,0,y,.058,2.068,elm)
  for(let i=-2;i<=2;i++){
    const x=.42*i
    p.box(x,1.84,.064,.047,.121,.019,old)
    for(const k of sides)p.ball(x,1.84+.045*k,.075,.005,.005,.005,black)
    pipe(p,[[x,1.84,.067],[x,1.791,.118],[x,1.783,.166],[x,1.796,.192],
      [x,1.859,.212]],.01,brass,[1,0,0])
    p.ball(x,1.862,.212,.015,.018,.015,brass)
  }
  const felt=reliefColour('#343033'),band=reliefColour('#231e1d')
  const oval=(a,b,z,curl=0)=>samples(36,t=>{
    const u=Math.cos(2*pi*t),v=Math.sin(2*pi*t)
    return [.42+u*a,1.769+v*b,z+curl*u*u-.035*v]
  },true)
  loft(p,felt,[oval(.087,.11,.143),oval(.142,.166,.144,.034),oval(.142,.166,.151,.034),
    oval(.095,.115,.159),oval(.095,.115,.222),oval(.083,.101,.259),
    oval(.051,.067,.284),oval(.005,.005,.293)],{range:95,caps:true})
  loft(p,band,[oval(.097,.117,.168),oval(.097,.117,.196)],{range:95})
  const path=[[-.468,.967],[-.469,1.138],[-.474,1.492],[-.451,1.776],[-.439,1.803],
    [-.418,1.812],[-.397,1.802],[-.389,1.772],[-.377,1.46],[-.364,1.171],[-.365,1.107]]
  for(const [l,r,c] of [[0,.13,red],[.13,.18,cream],[.18,.82,jade],[.82,.87,cream],[.87,1,red]]){
    loft(p,reliefColour(c),path.map(([x,y])=>samples(10,t=>{
      const u=l+t*(r-l),v=u-.5
      return [x+v*.077,y-.009*v,.156+.058*v+.009*Math.sin(6*pi*u)]
    })),{range:95,closed:false})
  }
}

function walls(f,a){
  const rear=face(f,0,back),front=face(f,0,-.3,pi)
  const end=face(f,a,0,-pi/2),east=face(f,-a,0,pi/2)
  for(const [l,r] of [[-4.317,2.323],[2.437,5.39],[7.03,a]]){
    dado(rear,l,r,.904)
    rear.box((l+r)/2,2.256,.021,r-l,.084,.048,nut)
    edge(rear,(l+r)/2,2.262,.037,r-l,elm)
  }
  for(const [l,r] of [[-a,-westDoor-.72],[-westDoor+.72,-2.38],[-2.38,-entry-.72],
    [-entry+.72,-bay-span/2+.18],[-bay+span/2-.18,a]])dado(front,l,r,.735)
  dado(face(f,bay,.99,pi),-3.15,3.15,.655)
  dado(end,back,-.30,.892)
  dado(east,.30,5.43,.892)
  for(const p of [east,end]){
    const x=p===end?-2.865:2.865
    p.box(x,2.256,.021,5.129,.084,.048,nut)
    edge(p,x,2.262,.037,5.13,elm)
  }
  for(const [x,n,w] of [[-2.964,1,1.016],[.94,3,1.375],[3.94,2,1.11],[9.08,0,1.54]])
    picture(rear,x,1.601,.011,n,w,2.276)
  picture(end,-1.39,1.627,.011,1,1.145,2.276)
  pegs(face(end,-3.214,0))
  picture(east,1.413,1.553,.011,0,1.193,2.276)
}

// A flowing brass line on both faces, clear glass over a low fielded
// panel and a narrow run of diamond panes just below the head.
function screen(f,l,r,n){
  const w=r-l,mid=(l+r)/2,p=face(f,2.38,-mid,pi/2)
  p.obstacle(0,0,w,.127)
  for(const k of sides){
    const x=k*(w/2-.056)
    p.box(x,1.321,0,.112,2.642,.127,beam)
    for(const y of [.113,.933,2.244,2.573]){
      p.box(x,y,0,.143,.102,.163,nut)
      p.box(x,y+.057,0,.149,.013,.173,elm)
      for(const s of sides)p.ball(x,y,s*.083,.009,.009,.006,brass)
    }
  }
  for(const y of [.057,.885,2.227,2.597])p.box(0,y,0,w-.12,.107,.086,oak)
  const d=(w-.188)/n
  for(let i=0;i<n;i++){
    const x=d*(i+.5-n/2)
    if(i)p.box(x-d/2,1.347,0,.049,2.51,.073,nut)
    for(const k of sides){
      const q=face(p,x,k*.016,k<0?pi:0)
      panel(placed(q,0,.001,0,.082),{width:d-.036,height:.762,colour:nut})
      clearPane(face(q,0,.115),0,1.741,d-.046,1.624)
      frame(q,0,1.556,.022,d-.067,1.199,elm,.013)
      for(const j of sides){
        q.box(j*(d/2-.068),1.556,.001,.006,1.109,.004,old)
        q.box(0,1.556+.556*j,.001,d-.131,.006,.004,old)
        for(const y of [1.014,2.098])
          q.box(j*(d/2-.068),y,.006,.041,.041,.009,i%2?red:jade,0,pi/4)
      }
      diamondQuarries(q,[[-d/2+.026,2.274],[-d/2+.026,2.55],[d/2-.026,2.55],[d/2-.026,2.274]],
        {z:.003,gauge:.008,pitch:.177})
    }
  }
  for(const k of sides)edge(face(p,0,.051*k,k<0?pi:0),0,.889,0,w,elm)
}

// One shallow chamfer across the arris leaves a square tenon at each
// wall. The two exposed pegs align with the feet of the braces.
function ceiling(f,a){
  f.box(0,top+.033,-2.865,2*a+.036,.066,5.159,cream)
  f.box(bay,top+.031,.39,span-.324,.062,1.397,cream)
  for(let i=-4;i<=4;i++)f.box(0,top-.021,-2.865+.544*i,2*a,.056,.088,oak)
  for(const x of [-10.052,-6.87,-3.702,-1.331,2.38,4.795,8.012]){
    const length=x< -3.6?6.42:5.13,z=back+length/2
    const p=face(f,x,z)
    p.box(0,2.738,0,.166,.157,length,beam)
    p.box(0,2.651,0,.117,.03,length,beam)
    for(const k of sides){
      p.box(k*.061,2.657,0,.031,.032,length-.792,oak,0,pi/4)
      p.box(0,2.66,k*(length/2-.19),.171,.151,.38,beam)
      p.beam(0,2.36,k*(length/2-.018),0,2.606,k*(length/2-.327),.093,oak)
      for(const s of sides)p.cyl(0,2.679,k*(length/2-.196)+s*.117,.013,.013,.183,honey,10,pi/2)
    }
  }
  // Stop the old wall plate on the two solid piers outside the snug.
  f.box(bay,2.677,-.169,span+.254,.236,.226,oak)
  f.box(bay,2.554,-.169,span+.254,.023,.187,beam)
}

function light(f,x,z,y){
  const p=face(f,x,z)
  p.cyl(0,(y+top)/2,0,.013,.013,top-y,old,12)
  p.ball(0,y,0,.153,.167,.153,{gas:'#ffe5ac',burner:3})
  shade(p,y,top)
}

export function crownRooms(f,a){
  floor(f,a)
  walls(f,a)
  ceiling(f,a)
  screen(f,.3,1.6,2)
  screen(f,3.33,5.43,3)
  for(const [x,z] of [[-6.32,-2.44],[-9.09,-.613],[-6.52,.25],[.94,-4.1],[.94,-1.21],
    [4.02,-4.04],[6.28,-1.3],[9.08,-4.43],[9.36,-1.21]])light(f,x,z,z===-2.44?2.289:2.158)
}
