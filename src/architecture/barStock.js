// Staged stock, c.1910. Plain seals and catalogue wine labels, no
// attribution of a particular bottler or supply contract to a house.
import {placed} from '../core/placement.js'
import {reliefColour} from './materials.js'
import {bottleGlass} from './plateGlass.js'
import {revolve,sweep,samples} from './geometry/surfaces.js'
import {tradePrint} from './tradePrint.js'

const range=56
const glaze=tint=>reliefColour(tint,'glaze')
const pewter=reliefColour('#a7aba2','iron'),nickel=reliefColour('#d0d3ca','iron')
const brass=reliefColour('#c59954','polishedBrass'),wire=reliefColour('#736e61','iron')
const black=glaze('#342920'),edge=glaze('#b3c7c4'),white=glaze('#f6ebd1')
const circle=r=>samples(9,t=>[Math.sin(t*2*Math.PI)*r,Math.cos(t*2*Math.PI)*r],true)
const turn=(p,c,profile,steps=18,caps=false)=>revolve(p,c,profile,{steps,range,caps})

// Aberdeen AAGM 23981, 235 by 68 mm, dipped brown neck. The second
// returnable has a blob lip after London Museum 70839.
function stone(p,k,s){
  const h=k===0?.235:.252,r=k===0?.034:.039
  const turnPart=(c,a)=>turn(p,c,a.map(([v,u])=>[v*h*s,u*r*s]),18,true)
  const dark=glaze(k===0?'#864120':'#b77942')
  turnPart(glaze(k===0?'#eadbb7':'#d3c6aa'),[[0,.91],[.018,.986],[.05,1],[.662,1],[.685,.99]])
  turnPart(dark,[[.685,.99],[.733,.94],[.79,.76],[.824,.55],[.869,.437],
    [.922,.425],[.934,.527],[.962,.554],[.994,.507],[1,.432]])
  turnPart(black,[[1,.33],[1.009,.419],[1.037,.434],[1.047,.371]])
  // Incised oval on the fired body, the surrounding slip left clear.
  const stamp=placed(p,0,r*s,0,.081*s)
  sweep(stamp,dark,samples(22,t=>{
    const x=.017*s*Math.sin(t*2*Math.PI)
    return [x,.024*s*Math.cos(t*2*Math.PI),Math.sqrt((r*s)**2-x*x)-r*s]
  },true),circle(.0013*s),{loop:true,closed:true,smooth:true,up:[0,0,1],range})
}

export function bottle(f,x,y,z,n,kind='wine',scale=1){
  const k=Math.abs(n)%8,beer=kind==='beer'
  const p=placed(f,x,z,[.19,-.08,.07,.43,-.23,.11,-.32,.02][k],y)
  if(beer&&(k===0||k===3))return stone(p,k,scale)
  const h=[.303,.33,.281,.316,.262,.296,.309,.273][k]*scale
  const r=[.041,.037,.045,.038,.046,.043,.04,.048][k]*scale
  const shoulder=beer?.593:[.635,.458,.697,.52,.693,.64,.615,.68][k]
  const scaleTo=path=>path.map(([a,b])=>[a*h,b*r])
  const wall=scaleTo([[0,.886],[.016,.973],[.039,1],[shoulder,1],
    [shoulder+.047,.936],[.806,.429],[.831,.359],[.938,.329],
    [.951,.435],[.987,.431],[1,.367]])
  bottleGlass(p,0,0,0,wall,18)
  const ink=glaze(['#263b20','#637531','#60201d','#50602a','#482217','#475126','#57261c','#385543'][k])
  const inner=wall.slice(1,7).map(([a,b])=>[a,b-.0032])
  turn(p,ink,inner,18,true)
  turn(p,ink,[[0,.89*r],[.006,.988*r],[.011,r]])
  turn(p,glaze('#798268'),scaleTo([[.807,.427],[.832,.365],[.94,.341]]))
  if(beer){
    turn(p,black,scaleTo([[.966,.41],[1,.437],[1.006,.323],[1.037,.4],[1.048,.36]]),16,true)
    turn(p,wire,scaleTo([[.923,.334],[.932,.368],[.94,.337]]))
  }else{
    const wrap=glaze(['#772728','#c39449','#451e2a','#416139'][k%4])
    turn(p,wrap,scaleTo([[.872,.367],[.941,.36],[.952,.455],[.993,.455],[1.005,.379]]),18,true)
    turn(p,brass,scaleTo([[.89,.372],[.902,.374]]))
    const radius=r+.0012,base=h*.157,height=h*(shoulder-.225)
    tradePrint(p,'wine',0,base+height/2,radius,radius*2.31,height,n,{radius})
  }
}

// The cut base and rolled lip catch light separately from the transmitting
// wall. Keep the meniscus below the rim and the beer head out of the glass.
function tumbler(f,x,y,z,h,r,fill,beer){
  const p=placed(f,x,z,0,y)
  const foot=beer?.796*r:.91*r
  bottleGlass(p,0,0,0,[[0,foot-.003],[.004,foot],[.017,foot+.001],[h-.003,r],[h,r-.001]],24)
  turn(p,edge,[[0,foot-.004],[.002,foot],[.005,foot],[.007,foot-.002],[.009,foot-.003]],24,true)
  turn(p,edge,[[h-.002,r],[h-.0006,r+.0003],[h+.0004,r-.001],[h,r-.0025],[h-.002,r-.0027]],24)
  const top=.012+(h-.024)*fill
  if(fill>0){
    const u=foot+(r-foot)*top/h-.0028
    turn(p,glaze(beer?'#a75013':'#ba7026'),[[.01,foot-.003],[top-.001,u],[top,u]],24,true)
    if(beer && fill>.34)turn(p,white,[[top,u],[top+.005,u+.0004],[top+.004,u-.003]],24,true)
  }
  // Short basal flutes stop before the rounded rim.
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5
    revolve(p,edge,[[.007,foot+.0005],[.011,foot+.001],[.024,foot+.0024]],
      {start:a,angle:.069,steps:2,range})
  }
}
export function aleGlass(f,x,y,z,fill=.7){tumbler(f,x,y,z,.135,.0395,fill,true)}
export function whisky(f,x,y,z,fill=.29){tumbler(f,x,y,z,.089,.036,fill,false)}

// Flagstaff Hill Maritime Museum, soda syphon 1900–30s, Victorian
// Collections 5216036119403a17c4b9fe76. Compare the heavy foot, multi-sided
// wall and uptake tube. Local fittings, size and glass colour inferred.
export function syphon(f,x,y,z,yaw=0){
  const p=placed(f,x,z,yaw,y)
  const aqua=glaze('#77a39c')
  bottleGlass(p,0,0,0,[[0,.049],[.009,.054],[.025,.054],[.184,.052],
    [.199,.05],[.216,.04],[.229,.024],[.238,.021],[.258,.021]],12)
  turn(p,aqua,[[0,.047],[.005,.054],[.014,.054],[.018,.051]],12,true)
  turn(p,aqua,[[.014,.006],[.226,.005],[.251,.007]])
  turn(p,edge,[[.17,.051],[.173,.051]],12)
  turn(p,pewter,[[.237,.023],[.241,.026],[.264,.026],[.268,.022],
    [.276,.016],[.294,.016],[.303,.013],[.307,.008]],18,true)
  turn(p,nickel,[[.25,.026],[.252,.027],[.255,.027],[.257,.026]])
  turn(p,brass,[[.267,.023],[.271,.022]])
  sweep(p,nickel,[[0,.281,.013],[0,.28,.033],[0,.274,.055],[0,.27,.061],[0,.26,.065]],
    circle(.006),{up:[1,0,0],closed:true,smooth:true,range})
  sweep(p,pewter,[[0,.291,.013],[0,.314,.009],[0,.324,-.006],[0,.321,-.029],[0,.302,-.061]],
    [[-.009,-.0027],[.009,-.0027],[.009,.0027],[-.009,.0027]],{up:[1,0,0],closed:true,caps:true,range})
  p.cyl(0,.3,.011,.004,.004,.033,materialPin,10,Math.PI/2)
}
const materialPin={role:'brass',tint:'#cfad69',ornament:'#cfad69'}
