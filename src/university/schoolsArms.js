// High Street central tablet, July 2026 Street View, above the arch.
// Page divisions, three crowns, curling corners and the radial leaves
// follow the close-up. Back projection and the unseen returns inferred.
import {Color} from 'three'
import {placed} from '../core/placement.js'
import {pi,sides,face,trim} from '../architecture/range.js'
import {samples,revolve,sweep} from '../architecture/geometry/surfaces.js'
import {entablature,pediment} from '../architecture/classical/portico.js'
import {ionicPilaster} from '../architecture/classical/pilaster.js'
import {carving,blade} from '../architecture/ornament/relief.js'
import {inscription} from '../architecture/ornament/sculpture.js'
import {repeatRelief} from '../architecture/nearby.js'

const light=new Color('#dcc49e'),y=6.89
function crown(g){
  g.slab([[-.436,-.13],[.436,-.13],[.538,.276],[.266,.096],[0,.302],[-.266,.096],[-.538,.276]],0,.116,.029)
  g.tube([[-.45,-.093,.12],[0,-.043,.13],[.45,-.093,.12]],.055,{steps:5})
  for(let i=-2;i<=2;i++)g.oval(.25*i,i%2?.134:.293,.104,.07,.07,.067,5)
}

function device(f){
  const g=carving(f,{y,z:.192,range:640,colour:'#e8d6b4'})
  const right=[[0,.495],[.201,.457],[.336,.486],[.397,.433],[.357,.306],[.355,.069],
    [.389,-.187],[.399,-.366],[.361,-.417],[.192,-.426],[.076,-.456],[0,-.529]]
  const path=[...right,...right.slice(1,-1).reverse().map(([x,v])=>[-x,v])]
  g.slab(path,0,.153,.021)
  const fine=carving(f,{y,z:.345,range:90,colour:'#ac8d64'})
  fine.tube(path.map(([x,v])=>[x,v,-.009]),.013,{loop:true,steps:4})
  crown(fine.child(0,-.337,0,.236))
  for(const k of sides){
    crown(fine.child(k*.167,.281,0,.212,-k*.082))
    const book=fine.child(0,0,.002)
    book.slab([[0,-.183],[k*.312,-.205],[k*.312,.18],[0,.208]],0,.042,.011)
    book.child(0,0,0,1,0,1.86).slab([[0,-.145],[k*.095,-.129],[k*.253,-.162],[k*.253,.152],
      [k*.107,.189],[0,.166]],.042,.047,.008)
    for(let i=-3;i<=3;i++)book.block(k*.288,i*.046,.042,.063,.024,.037,.006)
    const page=k<0?['DOMI','NUS','ILLU']:['MINA','TIO','MEA']
    for(const [j,text] of page.entries())inscription(f,{x:k*.126,y:y+.087-j*.089,z:.439,height:.061,
      advance:.92,text,colour:'#80633f',range:55})
  }
}

// Bifurcating scrolls rooted in the shell below the shield.
function foliage(f){
  const g=carving(f,{y,z:.193,range:110,colour:'#caae81'})
  for(const k of sides){
    const stem=[[0,-.815],[.155,-.638],[.414,-.535],[.5,-.349],[.462,-.108],
      [.46,.21],[.528,.49],[.448,.706],[.227,.752]]
    g.tube(stem.map(([x,v])=>[k*x,v,.038]),.034,{steps:5})
    for(const [x,v,length,angle] of [[.041,-.81,.368,-.24],[.164,-.69,.291,.143],[.35,-.586,.379,-1.666],
      [.389,-.532,.336,-1.238],[.473,-.376,.274,-.646],[.481,-.157,.372,-.732],
      [.455,-.054,.283,-.247],[.463,.127,.358,-.683],[.501,.364,.333,-.626],
      [.518,.495,.274,-.191],[.479,.629,.267,.982],[.46,.572,.284,1.713],[.2,.541,.326,.489]]){
      blade(g.child(k*x,v,.053,length,k*angle,.89+.26*Math.sin(angle*7)),{width:.498,curl:.196,lobes:2,veins:false})
    }
    for(const [x,v,r,turn] of [[.638,-.725,.102,1],[.624,-.304,.102,-1],[.62,.303,.1,-1],
      [.136,.649,.136,1],[.658,.697,.092,1]]){
      g.tube(samples(19,t=>{
        const a=turn*t*2.61*pi,d=r*(1-.913*t)
        return [k*(x-d*Math.cos(a)),v+d*Math.sin(a),.044+.035*t]
      }),.027,{scale:t=>1-.55*t,steps:5})
    }
  }
}

function urn(f){
  revolve(f,light,[[0,.139],[.052,.141],[.076,.105],[.322,.087],[.342,.115],[.373,.115],
    [.409,.087],[.463,.136],[.556,.112],[.609,.048],[.651,.064],[.706,.013]],{steps:12,caps:true})
  for(let j=0;j<6;j++)blade(carving(face(f,0,0,j*pi/3),{y:.423,z:.105,size:.206,range:100}),
    {width:.59,veins:false,lobes:2,curl:.116})
}

export function schoolsArms(p){
  p.box(0,7.106,-.104,2.934,2.404,.572,'#c4aa85')
  p.box(0,y,.186,1.601,1.777,.012,'#8c7456')
  for(const k of sides){
    const j=carving(p,{y,z:.193,range:100,colour:'#b39870'})
    for(const [v,a] of [[-.76,-1.14],[-.69,-1.46],[.58,-.176],[.569,-.89]]){
      blade(j.child(k*.271,v,.02,.229,k*a),{width:.434,veins:false})
    }
    j.tube([[k*.193,.594,.024],[k*.36,.774,.02],[k*.563,.735,.022]],.017,{steps:4})
  }
  const frame=[[-.79,6.005,.184],[-.79,7.775,.184],[.79,7.775,.184],[.79,6.005,.184]]
  sweep(p,light,frame,[[0,0],[0,.038],[-.028,.067],[-.052,.067],[-.064,.115],[-.1,.118],[-.1,0]],
    {up:[0,0,1],loop:true,closed:true})
  const placements=[]
  for(const k of sides)for(const x of [1.017,1.326])placements.push({x:k*x,y:5.918,z:.175})
  repeatRelief(p,placements,g=>ionicPilaster(g,{height:1.967,width:.272,depth:.179}))
  foliage(p)
  device(p)
  entablature(face(p,0,.119),{width:2.972,y:7.882,height:.425,depth:.239,dentils:.075})
  pediment(p,{y:8.366,z:.386,width:3.226,rise:.781,depth:.76})
  const apex=carving(p,{y:9.144,z:.363,range:125})
  apex.slab([[-.116,-.765],[.116,-.765],[.086,-.236],[.166,.028],[-.166,.028],[-.086,-.236]],0,.093,.024)
  for(const k of sides){
    for(let i=0;i<3;i++)blade(apex.child(0,-.234,.09,.354-i*.053,k*(.386+i*.501)),{veins:false,lobes:2})
    for(let i=0;i<16;i++){
      const x=.188+i*.083
      p.box(k*x,9.119-.484*x,.383,.042,.072,.054,trim,0,-k*.451)
    }
    urn(placed(p,k*1.323,.151,0,8.626))
  }
  urn(placed(p,0,.189,0,9.239))
}
