// Albion Lodge, 1913. Taunt, POX0137284 (1912), seen along the room
// with the windows on the left. Read that as looking south from near
// the stair. Follow the breaks in the ceiling, lit drops along either
// side of the older gasoliers, swept curtains, dado and paired boards.
// The bay assignments, colours and the unseen stair end are inferred.
import {retain} from '../../core/placement.js'
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {loft,samples} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {picture} from '../../architecture/sittingRoom.js'
import {brass,old,ebony,nut,elm,frame,edge,pipe,turned} from '../north/lambCabinet.js'
import {southEnd} from '../../survey/wheatsheaf.js'
import {meetingRoom} from './wheatsheafMeeting.js'

const half=pi/2,{sin,cos}=Math
const ivory=material('paint','#f0e8d7'),field=material('paint','#d5b88b')
const wood=material('wood','#815238'),stain=material('wood','#56311d')
const silk=reliefColour('#702934'),braid=reliefColour('#c59b52')
const windows=[-9.62,-6.59,-3.52,.17,3.96]
const cornice=profile(-.006).projection(.041).fillet(.018).astragal(.009)
  .fillet(.028).cavetto(.079,.087).projection(.037).fillet(.029)
  .cymaRecta(.034,.036).fillet(.027).points

function lining(p,w,h){
  const n=Math.round(w/.535),pitch=w/n
  p.box(0,h/2,.015,w,h,.03,wood)
  for(let i=0;i<n;i++){
    const x=(i+.5)*pitch-w/2
    p.box(x,h/2+.017,.031,pitch-.076,h-.241,.017,field)
    frame(p,x,h/2+.017,.039,pitch-.081,h-.247,wood,.016)
    p.box(x,h/2+.017,.04,pitch-.136,h-.299,.008,'#e1c79e')
  }
  p.box(0,.056,.036,w,.112,.046,stain)
  p.box(0,h-.03,.042,w,.06,.069,stain)
  edge(p,0,h-.061,.054,w,wood)
  p.box(0,3.409,.025,w,.037,.05,ivory)
  p.box(0,3.433,.029,w,.014,.058,'#cabea6')
  course(p,reliefColour(ivory),[[-w/2,3.751,0],[w/2,3.751,0]],cornice,{range:95})
}

function crossBeam(p,x){
  // The projecting faces of the piers receive both ends of the beam.
  p.box(x,3.839,-2.64,.256,.322,4.52,ivory)
  p.box(x,3.679,-2.64,.274,.024,4.49,'#dfd5c1')
  for(const k of sides){
    const q=face(p,x,-2.64+2.26*k,k>0?pi:0)
    q.box(0,2.422,.055,.283,2.582,.11,ivory)
    for(const [y,w,h,z] of [[3.577,.335,.031,.131],[3.633,.367,.079,.146],[3.686,.424,.029,.177]])
      q.box(0,y,z/2,w,h,z,'#e8dfcd')
    const beam=face(p,x+k*.128,-2.64,k*half)
    course(beam,reliefColour(ivory),[[-2.18,3.751,0],[2.18,3.751,0]],cornice,{range:95})
  }
}

function curtains(p,x,swag){
  const f=face(p,x,-.38,pi)
  f.cyl(0,3.196,.152,.018,.018,2.009,old,12,half)
  for(const k of sides){
    f.ball(k*1.014,3.196,.152,.043,.037,.037,brass)
    f.cyl(k*.936,3.196,.076,.014,.014,.152,brass,10,0,half)
    // Gather the fullness near the sill. The woven edge follows the
    // folds of the cloth, including the change of hand at the far side.
    const side=(v,u)=>{
      const t=k>0?u:1-u
      const fold=sin(t*8*pi-.89*v),gather=Math.sin(v*pi*.87)
      const width=.24+.11*v-.117*gather
      return [k*(.959-width+t*width),.969+2.199*v+.012*fold*(1-v),
        .121+.029*fold+.027*gather]
    }
    const levels=[0,.08,.26,.51,.79,1]
    loft(f,silk,levels.map(v=>samples(32,u=>side(v,u))),{closed:false,range:95})
    loft(f,braid,[.036,.047].map(v=>samples(32,u=>{
      const point=side(v,u)
      point[2]+=.003
      return point
    })),{closed:false,range:95})
    for(let j=0;j<5;j++)f.cyl(k*(.633+.076*j),3.183,.152,.028,.028,.009,brass,10,half)
  }
  if(!swag)return
  const hem=u=>2.772+.384*(2*u-1)**2
  const fringe=(u,v)=>[1.874*(u-.5),hem(u)+(3.217-hem(u))*v,
    .183+.031*sin(7*pi*v)*sin(pi*u)+.033*sin(pi*u)]
  loft(f,silk,samples(28,v=>samples(32,u=>fringe(u,v))),{closed:false,range:95})
  pipe(f,samples(30,u=>fringe(u,0)),.008,old,[0,0,1])
  for(let i=1;i<48;i++){
    const [a,y,z]=fringe(i/48,0)
    f.cyl(a,y-.024,z,.006,.011,.042,'#c49a53',7)
    f.ball(a,y-.047,z,.008,.012,.008,'#c89e59')
  }
}

function drop(p,x,d,y){
  const f=face(p,x,-d)
  turned(f,0,4,0,old,[[-.081,.012],[-.068,.027],[-.022,.048],[0,.078]])
  f.cyl(0,(3.93+y+.13)/2,0,.006,.006,3.93-y-.13,ebony,8)
  turned(f,0,y,0,brass,[[.089,.043],[.11,.041],[.124,.031],[.153,.019],[.176,.018]])
  // A frilled opal skirt over the small visible pear-shaped bulb.
  const ring=(h,r)=>samples(48,t=>{
    const a=2*pi*t,b=r*(1+.037*cos(12*a))
    return [b*sin(a),y+h+.008*sin(12*a)*(.11-h)/.11,b*cos(a)]
  },true)
  loft(f,reliefColour('#f7e5c2','glaze'),
    [[.014,.136],[.003,.128],[.034,.09],[.081,.067],[.101,.041]].map(v=>ring(...v)),{range:95})
  f.ball(0,y-.006,0,.047,.063,.047,{gas:'#fff2d3',burner:3})
}

function gasolier(p,x,green){
  const f=face(p,x,-2.64)
  const y=2.756
  f.cyl(0,(4+y)/2,0,.017,.017,4-y,stain,12)
  turned(f,0,4,0,old,[[-.128,.022],[-.105,.042],[-.076,.028],[-.053,.048],[-.024,.061],[0,.075]])
  turned(f,0,y,0,old,[[-.25,.004],[-.206,.036],[-.157,.019],[-.097,.063],
    [-.055,.082],[.001,.059],[.038,.084],[.064,.041],[.088,.033]])
  for(let i=0;i<6;i++){
    const g=face(f,0,0,i*pi/3+.16)
    pipe(g,[[0,y-.046,.051],[0,y-.076,.155],[0,y+.021,.493],
      [0,y+.018,.552],[0,y+.057,.596],[0,y+.12,.596]],.013,old,[1,0,0])
    turned(g,0,y,.596,brass,[[.086,.016],[.094,.044],[.101,.039],[.119,.019],[.137,.012]],12)
    g.cyl(0,y+.169,.596,.008,.009,.067,ebony,8)
    g.cyl(.016,y+.071,.589,.005,.005,.049,brass,8,half)
  }
  // A dark mass of greenery is tied directly into the nearer fitting
  // in Taunt's view. Leave the jets cold and use the separate drops.
  if(!green)return
  for(let j=0;j<17;j++){
    const q=face(f,0,0,2.4*j)
    const h=y+.046+.172*(j%4)/3,l=.146+.17*(j%5)/4
    q.beam(0,y+.23,0,0,h,l,.006,'#705639')
    for(let i=2;i<=6;i++){
      const u=i/6,b=y+.23+(h-y-.23)*u
      for(const k of sides){
        q.beam(0,b,u*l,k*.051,b-.036,u*l+.016,.003,'#65613e')
        q.ball(k*.051,b-.036,u*l+.016,.026,.053,.012,i%2?'#526038':'#3e512d')
      }
      if(i%3===0)q.ball(0,b-.014,u*l,.01,.011,.01,'#eae0ba')
    }
  }
}

// Only the dark fields, framed edges and runs of gilding can be
// distinguished on the boards. No names or headings are legible.
function roll(p,x,y,w,h){
  const f=face(p,x,0)
  f.box(0,y,.037,w,h,.05,stain)
  frame(f,0,y,.059,w-.042,h-.051,ebony,.029)
  frame(f,0,y,.063,w-.11,h-.115,old,.007)
  for(const k of sides)f.beam(0,3.416,.045,k*w*.376,y+h*.38,.041,.006,ebony)
  for(const k of sides)f.box(k*w*.167,y-.048,.064,.004,h-.264,.003,'#987446')
  for(let n=0;n<12;n++){
    const u=y+.33*h-n*(h-.39)/12
    for(let i=-1;i<=1;i++){
      const a=i*w/3
      f.box(a,u,.064,.175*w,.007,.003,'#bf9555')
      f.box(a,u-.016,.064,.108*w,.004,.003,'#a1824c')
    }
  }
}

// The pale collars and arrangement of the two rows follow POX0072138,
// Taunt's 1912 Provincial Grand Lodge group. The committee, POX0071912,
// sit in ordinary suits with two members on the lawn in front. Both
// subjects are choices for the indistinct pictures in POX0137284.
function group(p,x,y,w,committee=false){
  const q=face(p,x,0),h=(committee?.713:.796)*w
  q.box(0,y,.054,w,h,.036,'#e6d7b4')
  frame(q,0,y,.072,w,h,ebony,.041)
  frame(q,0,y,.073,w-.079,h-.079,old,.008)
  for(const k of sides)q.beam(0,3.419,.033,k*w*.39,y+h*.39,.044,.005,stain)
  const f=face(q,0,.073)
  f.box(0,y,.001,w*.786,w*.559,.002,'#877360')
  const rows=committee?[7,8,2]:[3,6],size=committee?.744*w:w
  for(const [row,n] of rows.entries())for(let i=0;i<n;i++){
    const a=size*(i-(n-1)/2)*(n>4?.115:.151),b=y+size*(.098-row*.164)
    const depth=.004+row*.009
    f.ball(a,b,depth,size*.063,size*.09,.003,committee&&row===1&&i===3?'#c6bba3':'#392e27')
    f.ball(a,b+size*.099,depth,size*.031,size*.04,.003,'#cab599')
    f.ball(a,b+size*.125,depth+.002,size*.028,size*.016,.002,'#5b4937')
    for(const k of sides)f.box(a+k*size*(committee?.009:.022),b+size*(committee?.047:.017),depth+.004,
      size*.011,size*(committee?.028:.097),.001,'#e5d2ac',0,-k*.43)
  }
}

export function lodgeRoom(f){
  const p=retain(f,'albion-lodge')
  const rear=face(p,0,-4.9),end=southEnd+3.96,north=1.66+3.96,head=face(p,end,-2.64,half)
  lining(face(rear,(north+end)/2,0),north-end,1.12)
  lining(head,4.52,1.12)
  lining(face(p,(north+end)/2,-.38,pi),north-end,.89)
  for(const x of [-8.12,-5.14,-1.72,2.04])crossBeam(p,x)
  for(const x of windows)curtains(p,x,x>-8&&x<6)
  for(const x of [-8.91,-5.46,-1.85,1.95,4.35]){
    for(const d of [1.15,4.13])drop(p,x,d,2.93)
  }
  gasolier(p,-5.61,false)
  gasolier(p,.01,true)
  for(const k of sides)roll(head,k*1.358,2.093,1.53,1.762)
  group(head,0,2.384,.919)
  for(const k of sides)picture(head,k*.266,1.615,0,k+1,.38,1.89)
  group(rear,-3.03,2.139,1.027,true)
  picture(rear,-6.29,2.179,0,3,1.281,3.407)
  picture(rear,-.66,1.886,0,1,.871,3.407)
  for(const x of [-1.86,.73])roll(rear,x,2.286,1.034,1.451)
  picture(face(p,north-.067,-3.55,-half),0,2.354,0,3,1.19,3.407)
  meetingRoom(p)
}
