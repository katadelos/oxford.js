import {frontage,lobby,ledge,fillet,iron,old,putty} from './streetFabric.js'
import {retain} from '../core/placement.js'
import {face,pi,sides,groundLevel} from '../architecture/range.js'
import {material} from '../architecture/materials.js'
import {streetRange} from '../architecture/stoneRange.js'
import {sill} from '../architecture/classical/portico.js'
import {stoneBed} from '../architecture/masonry/jointedStone.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {eavesGutter,fallPipe} from '../architecture/roofs/eavesIron.js'
import {clearPane} from '../architecture/plateGlass.js'
import {pavedApron} from '../survey/pavedApron.js'

// W K Shirley, Linton Memorial Schools. The school behind Hannington
// Hall was lost before the later OS survey. Read the broad western
// gable, two pairs of lights and the lower shoulder beside it against
// the first-floor room dimensions. The stone is probably Clipsham.
// Ground floor room order, stair position, eaves and glazing inferred.
const source='OS 1:2500, 1900. Jackson’s Oxford Journal, 16 Oct 1896, 8d, via Oxfordshire Buildings Index p.77. Alden’s Oxford Guide. 1920 aerial, St Peter’s College Heritage Impact Assessment p.5.'
const red=material('brick','#975344'),tile=material('tile','#784434')
const ash=material('ashlar','#ddc9a6'),plaster=material('render','#d6cbb5')
const oak=material('wood','#68472f'),slate=material('slate','#444743')
const bronze=material('brass','#917044')
const halfRound=stockSection('linton-glazing-bar',[[-.5,-.5],[.21,-.5],[.46,-.31],[.5,.06],[.412,.361],[.079,.5],[-.5,.5]])(putty)
const label=[[-.011,-.033],[.065,-.033],[.063,0],[.125,.013],[.125,.047],[.091,.082],[.022,.109],[-.011,.109]]
const ft=.3048
const depth=22*ft+.8128,eaves=8.427
const mixed=26*ft,first=24.5*ft,second=18*ft
const leaf=.4064,partition=.1524
const width=2*leaf+mixed+first+second+2*partition

// Two small bottom-hung hoppers throw inward behind a deep transom.
// Set the pivot above the rail, with the brass quadrant screwed to
// the inner lining. The lower frame stays plumb.
function frame(f,x,b,w,h,rows,open){
  const g=retain(face(f,x,-.147),'school-sash')
  const at=y=>[b+y*Math.cos(open),-y*Math.sin(open)]
  const [top,z]=at(h)
  const mid=(b+top)/2
  clearPane(face(g,0,.13+z/2),0,mid,w-.072,h-.071,-open)
  for(const k of sides){
    g.box(k*(w/2-.019),mid,z/2,.038,h,.061,putty,0,0,open)
    g.box(k*(w/2-.042),mid,z/2+.026,.009,h,.014,putty,0,0,open)
  }
  for(let j=0;j<=rows;j++){
    const rim=!j||j===rows
    const [y,v]=at(j===rows?h-.027:j?h*j/rows:.027)
    g.box(0,y,v,w-.074,rim?.054:.021,rim?.061:.041,rim?putty:halfRound,0,0,open)
  }
  g.box(0,mid,z/2,.019,h-.097,.037,halfRound,0,pi/2,open)
  if(!open)return
  for(const k of sides){
    const u=k*(w/2-.034)
    g.beam(u,b+.283,-.032,u,top-.061,z,.016,bronze)
    g.ball(u,top-.061,z,.018,.023,.022,bronze)
    g.box(u,b-.032,.028,.048,.068,.009,iron)
    for(const a of [-.011,.011])g.ball(u+a,b-.033,.035,.005,.005,.003,bronze)
  }
}

function schoolLight(f,id,x,b,w,h,count=2,opened=-1){
  const t=b+h,m=t-.656
  f.opening({id,x,y:b+h/2,width:w,height:h,kind:'casement',lights:count,rows:6},()=>{
    const step=(w-.076)/count
    const g=retain(face(f,x,0),'school-light')
    for(let j=0;j<=count;j++){
      const u=step*(j-count/2)
      g.box(u,b+h/2,-.193,.076,h,.173,putty)
      g.box(u,b+h/2,-.099,.044,h+.014,.027,putty)
      if(j<count){
        const a=u+step/2
        frame(g,a,b+.051,step-.076,m-b-.111,4,0)
        frame(g,a,m+.063,step-.076,t-m-.111,2,j===opened?.254:0)
      }
    }
    g.box(0,m,-.186,w,.123,.19,putty)
    g.box(0,m-.042,-.091,w,.033,.056,putty)
    for(const y of [b+.025,t-.025])g.box(0,y,-.196,w,.051,.177,putty)
    for(const k of sides)g.box(k*(w/2-.023),b+h/2,-.331,.051,h,.141,oak)
    g.box(0,b-.029,-.261,w+.069,.058,.374,ash)
    sill(f,{x,y:b,width:w+.282,style:'victorian',colour:ash.tint,height:.142})
    const bed=stoneBed(g,{arris:.006,joint:.007})
    for(const k of sides)for(let j=0;j<6;j++){
      const x=k*w/2,u=x+k*(j%2?.222:.141),a=b+j*h/6
      bed.stone([[x,a],[u,a],[u,a+h/6],[x,a+h/6]],.038,.108,ash)
    }
    const a=w/2+.238
    bed.stone([[-a,t],[a,t],[a,t+.193],[-a,t+.193]],.047,.148,ash)
    ledge(g,0,t+.175,w+.551,label,0,ash,.086)
  })
}

function gable(f,west){
  // A pierced clay louvre in the cheek of each loft. The west pair
  // have a full jointed stone jamb between them at both levels.
  for(const k of sides)for(const y of [1.119,5.286]){
    const x=k*(west?.917:1.048)
    schoolLight(f,'end-'+k+'-'+y,x,y,1.308,2.376,2,y<2&&k>0?1:-1)
  }
  const y=9.391
  f.opening({id:'gable-vent',x:0,y,width:.759,height:.873,kind:'casement'},()=>{
    f.box(0,y,-.229,.758,.872,.035,slate)
    for(let j=-3;j<=3;j++)f.box(0,y+j*.111,-.052,.743,.051,.145,oak,0,0,.532)
    for(const k of sides){
      f.box(k*.416,y,.003,.086,1.061,.143,ash)
      f.box(0,y+k*.485,.011,1.014,.099,.172,ash)
    }
  })
  for(const k of sides){
    const x=k*(depth/2-.263)
    f.box(x,3.936,.023,.346,8.864,.19,red)
    for(const y of [.491,3.923,7.988])ledge(f,x,y,.424,fillet,.098,ash,.184)
  }
}

function classrooms(m){
  const g=retain(m,'linton-rooms'),inside=width-2*leaf
  const z=-depth/2
  for(const [y,h] of [[.083,.209],[4.191,.273],[8.283,.266]])
    g.box(0,y,z,inside+.047,h,depth-2*leaf+.036,y>8?plaster:oak)
  // 40' and 17' downstairs. The remaining width is the service
  // stair. Above it the three classrooms share the entire 68'6".
  for(const [base,rooms] of [[.187,[40*ft,17*ft]],[4.327,[mixed,first,second]]]){
    let a=-inside/2
    for(const [j,d] of rooms.entries()){
      const x=a+d
      if(x<inside/2-.01)g.box(x+partition/2,base+1.964,z,partition,3.937,depth-2*leaf,plaster)
      g.box(a+.017,base+1.436,z,.033,1.416,3.38,oak)
      g.box(a+.046,base+1.438,z,.034,1.303,3.23,slate)
      g.box(a+.096,base+.733,z,.139,.039,3.331,oak)
      for(let i=0;i<Math.floor((d-.98)/1.17);i++)for(const k of [-1,0,1]){
        const u=a+1.291+i*1.17,v=z+1.734*k
        g.box(u,base+.697,v,.446,.04,1.296,oak,0,-.101)
        g.box(u+.453,base+.381,v,.241,.036,1.225,oak)
        for(const q of sides){
          const b=v+q*.512
          g.beam(u-.097,base,b,u+.139,base+.682,b,.043,iron)
          g.beam(u+.464,base,b,u+.441,base+.366,b,.047,iron)
          g.box(u+.217,base+.21,b,.536,.053,.052,iron)
        }
      }
      a=x+partition
    }
  }
  for(let i=0;i<12;i++)for(const k of sides){
    const a=width/2-2.084
    g.box(a+.643*k,.187+(i+(k>0?12:0))*4.14/24,z+k*(1.335-.251*i),1.183,.161,.27,oak)
  }
  g.box(width/2-2.084,2.182,z+2.157,2.512,.161,1.322,oak)
}

export function lintonSchool(s){
  // Align to the two boundaries of the old garden. The west gable
  // stands off the curve of the lane to keep a narrow children’s yard.
  const theta=.3838,x=117.31,z=284.42
  const m=frontage(s,[x+width*Math.cos(theta),z-width*Math.sin(theta)],[x,z])
  const {front,rear,ends}=streetRange({id:'new-inn-hall/linton-school',period:1909,
    source,inferred:'Registration relative to the church, room order, stair and window divisions.',
    wall:red,eaves,depth,roof:{rise:3.271,cover:tile},gableEnds:sides,endDepth:{1:leaf,'-1':leaf},
    frontDepth:leaf,rearDepth:leaf,workroom:{level:m.datum,ceiling:eaves,openRoof:true}},m)
  m.obstacle(0,-depth/2,width,depth)
  for(const k of sides)gable(ends[k],k>0)
  for(const [f,k] of [[front,1],[rear,-1]]){
    const left=-width/2+leaf
    // The storey below the two eastern classrooms takes the longer
    // run of windows. At the stair the last light drops with the landing.
    let a=left
    for(const [j,len] of [mixed,first,second].entries()){
      for(const q of sides)
        schoolLight(f,'upper-'+j+'-'+q,k*(a+len*(.5+q*.239)),5.286,
          len<6?1.405:2.012,2.376,len<6?2:3,j===1&&q===k?1:-1)
      a+=len+partition
    }
    for(const [i,u] of [-8.52,-5.627,-2.73,.163,3.102,5.754].entries())
      schoolLight(f,'infant-'+i,k*u,1.119,1.853,2.376,3,i===2?1:-1)
    const door=k*8.761
    const spring=lobby(f,door,1.354,2.278,{step:.162,paint:'#48362a',fan:.436,paired:true,wall:red})
    ledge(f,door,spring+.461,1.926,label,.051,ash,.172)
    pavedApron(f,door-1.046,.047,2.092,.976,3,2,.095,.071)
    for(const u of [-10.621,10.621]){
      f.box(u,4.037,.022,.37,8.973,.197,red)
      ledge(f,u,7.921,.418,fillet,.097,ash,.181)
    }
    for(const q of sides){
      const u=door+q*.864,end=q*(width/2+.066)
      ledge(f,(u+end)/2,.529,Math.abs(u-end),fillet,.065,old,.149)
    }
    for(const y of [3.948,7.977])ledge(f,0,y,width+.132,fillet,.065,ash,.149)
    eavesGutter(f,width,eaves-.11)
    for(const u of [-10.218,10.218])fallPipe(f,u,eaves-.123,groundLevel(f,u))
  }
  classrooms(m)
}
