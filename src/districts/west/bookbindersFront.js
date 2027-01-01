// POX0105523. Follow the exposed brickwork round the corner. On
// Canal, two tall lights on a single sill, divided by a brick pier.
// On Victor there is only a small low window and the secondary door.
// The glass divisions, painted boards and ironmongery are inferred.
import {face,pi,sides,brickHead} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {openLeaf} from '../../architecture/doorLeaf.js'
import {brass,old,black,nut,edge,frame,pipe} from '../north/lambCabinet.js'
import {depth,rise,door,stoneWidth,step} from '../../survey/bookbinders.js'

const holly=material('paint','#23483d'),sage=material('paint','#486557')
const cream=material('paint','#e5d7b7'),dark=material('wood','#412a20')
const stone=material('weatheredAshlar','#bbab91'),gold='#f5da92'
const wash=material('render','#cdbc9f'),bed=material('render','#9d8470')
const clay=['#934e37','#784437','#804738','#8c503a','#6e4338'].map(c=>material('tile',c))
const bullnose=stockSection('bookbinders-brick',[
  [-.5,-.5],[.434,-.5],[.5,-.459],[.5,.407],[.475,.468],[.376,.5],[-.5,.5]
])

// A header course ties the plinth to the wall below the lime wash.
// Close the course into a jamb with a cut brick, not a running joint.
function brickwork(f,left,right,first,last){
  const w=right-left,h=.076*(last-first)
  f.box((left+right)/2,.076*first+h/2,.003,w,h,.021,bed)
  for(let i=first;i<last;i++){
    const header=i%2===0,pitch=header?.114:.228
    let x=left-(header?.057:0)
    for(let j=0;x<right;j++,x+=pitch){
      const a=Math.max(left,x),b=Math.min(x+pitch,right)
      if(b-a<.014)continue
      const colour=clay[(3*j+i+Math.floor(j/3))%clay.length]
      f.box((a+b)/2,(i+.5)*.076,.012,b-a-.009,.067,.026,bullnose(colour))
    }
  }
}
function screw(f,x,y,z,r=.005){
  f.cyl(x,y,z+.001,r*.94,r,.003,old,12,0,pi/2)
  f.box(x,y,z+.0027,1.62*r,.0011,.0006,black,0,.53)
}

// The lower half slides behind the upper. Carry the staff bead to
// the inside board, and the parting bead only to the sloping sill.
function sash(f,id,x,y,width,height,main){
  f.opening({id,x,y,width,height,kind:'sash',lights:main?2:1,rows:2,trim:holly},()=>{
    const p=face(f,x,0),b=y-height/2,top=b+height
    const w=width-.126,stile=.044
    for(const k of sides){
      const a=k*(width/2-.03)
      p.box(a,y,-.143,.065,height,.167,holly)
      p.box(a-k*.031,y,-.143,.01,height,.053,sage)
      p.box(a-k*.036,y,-.212,.014,height,.021,nut)
      p.box(a,y,-.26,.069,height,.081,dark)
      p.box(k*(width/2+.017),y,-.31,.104,height+.092,.041,nut)
      p.cyl(k*(width/2-.025),y,-.332,.006,.006,height+.047,dark,10)
      for(const v of [b+.103,top-.104])screw(p,a,v,-.059)
    }
    p.box(0,top-.028,-.144,width,.056,.179,holly)
    p.box(0,top+.018,-.291,width+.16,.094,.084,nut)
    p.box(0,b+.026,-.137,width,.053,.193,holly,0,0,.087)
    p.box(0,b-.012,-.253,width+.119,.047,.244,nut)
    p.cyl(0,b-.014,-.375,.019,.019,width+.131,nut,12,pi/2)
    p.box(0,b-.062,-.319,width+.102,.062,.047,dark)
    for(const k of sides){
      const z=k>0?-.109:-.173,lo=k>0?y-.017:b+.047,hi=k>0?top-.05:y+.021
      const bottom=k>0?.038:.077,head=k>0?.047:.04
      const mid=(hi+lo+bottom-head)/2,h=hi-lo-bottom-head
      const pane=w-2*stile
      for(const j of sides){
        p.box(j*(w-stile)/2,(hi+lo)/2,z,stile,hi-lo,.049,holly)
        clearPane(face(p,0,z+j*.13,j<0?pi:0),0,mid,pane+.005,h+.005)
      }
      p.box(0,hi-head/2,z,w,head,.05,holly)
      p.box(0,lo+bottom/2,z,w,bottom,.05,holly)
      // Mitred bedding putty on the outer face. The inside fillet
      // lies behind the plate, clear of the other sash at the meeting.
      for(const t of sides){
        const q=face(p,0,z+t*.008,t>0?0:pi)
        const light=main?(pane-.022)/2:pane
        for(const u of main?[-(light+.022)/2,(light+.022)/2]:[0])
          frame(q,u,mid,0,light-.013,h-.013,t>0?sage:nut,.008)
      }
      if(main){
        p.box(0,mid,z,.022,h,.037,holly)
        p.box(0,mid,z+.019,.009,h,.004,sage)
        if(k<0)for(const j of sides){
          const a=j*pane/4
          for(const side of sides){
            p.box(a+side*(pane/4-.042),mid,z+.005,.004,h-.081,.002,cream)
            p.box(a,mid+side*(h/2-.042),z+.005,pane/2-.084,.004,.002,cream)
          }
        }
      }
    }
    if(!main)return
    // A sweep fastener carries across the two meeting rails.
    p.box(0,y+.027,-.173,.104,.012,.043,old)
    p.cyl(0,y+.04,-.17,.017,.019,.021,brass,14)
    p.beam(0,y+.047,-.17,.044,y+.05,-.114,.013,brass)
    p.box(.045,y+.037,-.111,.056,.028,.025,old)
    for(const k of sides){
      const q=face(p,k*w*.28,-.199,pi)
      q.box(0,b+.087,0,.132,.032,.005,old)
      pipe(q,[[-.045,b+.087,0],[-.045,b+.093,.021],[-.036,b+.098,.029],
        [.036,b+.098,.029],[.045,b+.093,.021],[.045,b+.087,0]],.006,brass)
      for(const j of sides)screw(q,j*.055,b+.085,.003,.004)
    }
  })
}

function sill(f,x,b,w){
  course(f,stone,[[x-w/2,b,0],[x+w/2,b,0]],
    [[-.172,-.086],[.039,-.086],[.044,-.08],[.05,-.08],[.056,-.086],[.075,-.086],
      [.079,-.082],[.079,-.025],[.075,-.021],[-.071,.001],[-.172,.001]],{range:380})
}

function chamber(f,id,x,width,y=4.388,height=1.464){
  f.opening({id,x,y,width,height,kind:'sash',lights:width<.7?1:2,rows:2,trim:cream,sill:stone})
  brickHead(f,x,y+height/2,width,wash)
}

function entry(f,x,publicDoor){
  const width=publicDoor?1.10:.90,h=2.093,fan=publicDoor?.331:.246
  const g=face(f,x,0),paint=publicDoor?holly:cream
  // Recess the Canal box nearly the full 105 mm moulding depth.
  // With the brick nibs, a projecting case crowds this narrow walk.
  const z=publicDoor?-.097:-.046
  f.door({id:publicDoor?'public':'private',x,z,width,height:h,sill:rise,paint:paint.tint,
    trim:holly.tint,fanlight:'square',fanHeight:fan,kind:publicDoor?'clear':'panelled',
    walkThrough:publicDoor?'left':false})
  const top=rise+h+fan
  for(const k of sides){
    const a=k*(width/2+.046)
    brickwork(g,a+k*.138-.093,a+k*.138+.093,2,publicDoor?34:33)
    g.box(a,(rise+top)/2,-.224,.089,top-rise,.16,dark)
    g.box(a,(rise+top)/2,-.313,.114,top-rise,.047,nut)
    g.cyl(a-k*.041,(rise+top)/2,-.337,.008,.008,top-rise,dark,10)
    g.box(a,.268,z+.093,.104,.216,.039,holly)
    for(const y of [.192,.341])screw(g,a,y,z+.113)
  }
  const d=publicDoor?step:.194
  g.box(0,rise-.157,(d-.3)/2,publicDoor?stoneWidth:width+.249,.314,d+.3,stone)
  g.box(0,top+.048,-.239,width+.211,.096,.196,nut)
  g.box(0,top+.051,.021,width+.574,.114,.137,holly)
  edge(g,0,top+.064,.092,width+.596,holly)
  // The transom continues through the depth of the reveal. Inside,
  // two planted beads divide the fixed light to match the street.
  g.box(0,rise+h+.037,-.186,width,.074,.232,nut)
  for(const k of sides)g.box(k*width/6,rise+h+fan/2+.038,z-.035,.014,fan-.076,.019,nut)
  if(!publicDoor){
    const p=face(g,0,-.076,pi)
    for(const k of sides)for(const y of [.674,1.661])frame(p,k*.207,y,0,.319,.745,nut,.022)
    p.ball(-.31,1.121,.059,.033,.033,.047,brass)
    p.cyl(-.31,1.121,.021,.019,.019,.058,old,12,0,pi/2)
    return
  }
  const leaf=openLeaf(0,z,0,1,width,false)
  g.obstacle(leaf.x,leaf.z,.063,width-.012)
  const a=-width/2+.006
  for(const y of [.401,1.239,2.043]){
    g.box(a-.014,y,z-.005,.023,.106,.037,black)
    for(let i=-2;i<=2;i++)g.cyl(a+.012,y+.022*i,z-.006,.009,.009,.021,i%2?black:old,12)
    for(const k of sides)g.ball(a+.012,y+.058*k,z-.006,.01,.009,.01,old)
  }
  const strike=face(g,width/2,z-.027,-pi/2)
  strike.box(0,1.092,.001,.077,.145,.003,old)
  strike.box(0,1.092,.003,.023,.052,.002,black)
  for(const k of sides)screw(strike,0,1.092+k*.057,.003)
  g.box(0,rise+.002,.118,width,.005,.085,old)
  for(let i=-4;i<=4;i++){
    g.cyl(i*.122,rise+.005,.118,.005,.005,.002,brass,10)
    g.box(i*.122,rise+.006,.118,.008,.001,.0013,black,.68)
  }
}

// A hook projects from the corner in Crawley's plate. Interpret it
// as a lamp iron. The wall plate sits clear of both the lintel and
// the sign cap. Hang the light high enough to walk under the cage.
function lamp(p){
  p.box(0,3.124,.018,.128,.453,.036,black)
  p.box(0,3.307,.395,.032,.037,.776,black)
  for(const y of [2.952,3.293])for(const k of sides){
    p.cyl(k*.043,y,.039,.011,.012,.009,black,6,0,pi/2)
    screw(p,k*.043,y,.044,.006)
  }
  const q=face(p,0,0,pi/2)
  const curl=Array.from({length:36},(_,j)=>{
    const a=j*pi/15,r=.138-.0034*j
    return [-.424+r*Math.sin(a),3.151+r*Math.cos(a),0]
  })
  pipe(q,curl,.011,black,[0,0,1])
  q.ball(...curl.at(-1),.017,.017,.017,old)
  pipe(q,[[-.033,2.953,0],[-.182,2.964,0],[-.393,2.998,0],[-.527,3.057,0],
    [-.626,3.166,0],[-.691,3.303,0]],.014,black,[0,0,1])
  const g=face(p,0,.714,pi/4)
  g.cyl(0,3.253,0,.013,.014,.146,black,10)
  g.cyl(0,3.199,0,.048,.055,.057,old,12)
  g.cyl(0,3.119,0,.051,.214,.126,black,4)
  g.cyl(0,3.052,0,.228,.227,.018,old,4)
  g.cyl(0,2.877,0,.182,.129,.338,{gas:'#ffd18c',burner:3},4)
  for(let i=0;i<4;i++){
    const side=face(g,0,0,i*pi/2)
    side.beam(0,2.704,.131,0,3.047,.184,.016,black)
    side.box(0,3.061,.205,.035,.019,.024,black,pi/4)
  }
  g.cyl(0,2.702,0,.151,.149,.024,black,4)
  g.cyl(0,2.669,0,.13,.043,.058,old,4)
  g.ball(0,2.633,0,.027,.041,.027,black)
}

// Horizontal edge boards cover the end grain. Keep the cap just
// proud of the face and tuck a folded lead strip into the render.
function board(f,x,y,w,h,lines){
  const p=face(f,x,0)
  p.box(0,y,.026,w,h,.061,holly)
  frame(p,0,y,.055,w-.074,h-.074,sage,.027)
  const section=profile(-.009,0).projection(.074).ovolo(.021,.017)
    .fillet(.006).cymaRecta(.019,.026).fillet(.009).weather(.117,.017)
  course(p,holly,[[-w/2-.037,y+h/2,0],[w/2+.037,y+h/2,0]],section.points,{range:380})
  p.box(0,y+h/2+.071,.054,w+.098,.009,.139,material('lead','#716e64'),0,0,.134)
  for(const k of sides){
    p.box(0,y+k*(h/2-.069),.059,w-.125,.007,.004,old)
    for(const j of sides)screw(p,k*(w/2-.05),y+j*(h/2-.049),.06,.009)
  }
  for(const [text,v,width,height] of lines)
    p.sign(text,0,y+v,.062,width,height,'#17372c',gold,0,{style:'paint',font:'egyptian'})
}

export function onVictor(f){
  for(const [left,right] of [[-f.w/2,-3.067],[-1.613,f.w/2+.025]])brickwork(f,left,right,-1,7)
  entry(f,-2.34,false)
  sash(f,'small',-3.8,rise+1.511,.648,.782,false)
  sill(f,-3.8,rise+1.12,.795)
  chamber(f,'outshot',-3.47,.926,4.214,1.29)
  chamber(f,'stair',-1.403,.488,4.42,1.567)
  chamber(f,'corner',3.137,1.081)
  board(f,.674,3.83,2.612,1.643,[['THE',.468,.836,.312],['BOOKBINDERS',0,2.386,.503],
    ['ARMS',-.467,1.319,.353]])
}

export function onCanal(f){
  const left=-depth/2,x=left+door,u=5.15+left,w=1.227
  for(const [a,b] of [[left,x-.827],[x+.827,-left]])brickwork(f,a,b,-1,7)
  entry(f,x,true)
  lamp(face(f,x-.628,0))
  for(const k of sides){
    const a=u+k*(1.35-w/2)
    sash(f,k>0?'bar-right':'bar-left',a,rise+1.601,w,1.622,true)
    brickwork(f,a-w/2-.123,a-w/2,12,34)
    brickwork(f,a+w/2,a+w/2+.123,12,34)
    brickHead(f,a,rise+2.412,w)
  }
  sill(f,u,rise+.79,2.954)
  chamber(f,'chamber-1',-1.786,1.155)
  chamber(f,'chamber-2',1.338,1.155)
  board(f,.108,3.135,6.097,.605,[['BOOKBINDERS  ARMS',0,5.72,.421]])
}
