import * as T from 'three'
import {face,sides,pi,pane,oak,gilt} from './range.js'
import {doorway} from './door.js'

const brass={ornament:'#a38657'}
const glazing={glass:pane}
const glass=new T.MeshPhongMaterial({color:'#a2b6ca',specular:'#fff4ea',opacity:.18,shininess:53,transparent:true,depthWrite:false})
const panel=new T.PlaneGeometry()

function fascia(f,w,tint,name,number){
  f.sign(name,0,3.276,.749,w-(number?2.86:.474),.504,tint,gilt)
  for(const [y,z,h,d,c] of [[2.955,.738,.1,.09,tint],[3.005,.754,.024,.048,gilt],
    [3.54,.776,.026,.058,gilt],[3.571,.82,.044,.146,tint],[3.733,.894,.066,.125,tint],[3.771,.928,.022,.137,'#55534c']])
    f.box(0,y,z,w+.016,h,d,c)
  for(const k of sides){
    const u=k*(w/2-.119)
    if(number)f.sign(number,k*(w/2-.83),3.276,.749,1.157,.504,tint,gilt)
    f.box(u,3.204,.747,.23,.595,.102,tint)
    for(let i=-1;i<=1;i++)f.box(u+i*.054,1.487,.68,.023,2.589,.036,brass)
    f.cyl(u,3.26,.812,.073,.073,.045,{ornament:gilt},16,0,pi/2)
    f.cyl(u,3.26,.842,.055,.055,.031,{ornament:tint},16,0,pi/2)
  }
}

// All arched heads on one display share a single extrusion and draw.
function archedLights(f,x,w,n,tint){
  const width=w/n,r=width/2,heads=[]
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5),shape=new T.Shape()
    shape.moveTo(u-r,0)
    shape.quadraticCurveTo(u-r*.81,.39,u,.56)
    shape.quadraticCurveTo(u+r*.81,.39,u+r,0)
    shape.lineTo(u+r,.682)
    shape.lineTo(u-r,.682)
    shape.closePath()
    heads.push(shape)
    f.box(x+u,2.622,.562,width-.052,.571,.033,'#d0c29d')
    f.box(x+u,2.318,.626,width,.074,.095,tint)
    f.box(x+u,2.34,.68,width,.021,.023,brass)
  }
  const geometry=new T.ExtrudeGeometry(heads,{depth:.064,bevelThickness:.013,bevelSize:.015,bevelSegments:2,curveSegments:6})
  const hood=new T.Mesh(geometry,new T.MeshLambertMaterial({color:tint}))
  hood.position.set(x,2.31,.613)
  f.add(hood)
}

// Show cases have a dark rear lining and a single sheet of glass inside
// the posts. The shelves and their contents lie between the two planes.
function glazedCase(f,x,w,tint,n,arched){
  const glassFront=new T.Mesh(panel,glass)
  glassFront.position.set(x,1.755,.609)
  glassFront.scale.set(w-.08,2.247,1)
  f.add(glassFront)
  const width=w/n
  for(const k of sides){
    const u=x+k*(w/2-.044)
    f.box(u,1.755,.452,.071,2.247,.3,tint)
    f.cyl(u,1.69,.639,.038,.051,2.228,tint,12)
    for(const y of [.606,2.55,2.624])f.cyl(u,y,.639,.063,.074,.052,brass,12)
  }
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    f.box(u,.312,.624,width-.132,.387,.054,tint)
    for(const k of sides){
      f.box(u,.312+k*.142,.66,width-.209,.019,.022,brass)
      f.box(u+k*(width-.21)/2,.312,.662,.018,.29,.024,brass)
    }
    f.box(u,.628,.68,width,.023,.038,brass)
    if(!arched){
      for(let j=1;j<5;j++)f.box(u+width*(j/5-.5),2.753,.605,.02,.32,.043,brass)
      f.box(u,2.575,.68,width,.023,.038,brass)
    }
  }
  if(arched)archedLights(f,x,w,n,tint)
}

function display(f,x,w,{tint,glazed,arched,lights,spacing=.371},stock){
  f.box(x,1.389,.145,w,3.551,.34,tint)
  f.box(x,1.683,.33,w-.21,2.354,.076,glazing)
  f.box(x,.562,.453,w-.065,.144,.562,tint)
  const n=lights??Math.ceil(w/1.422)
  if(glazed)glazedCase(f,x,w,tint,n,arched)

  const count=Math.max(2,Math.floor((w-.287)/spacing))
  for(let j=0;j<2;j++){
    const y=.653+j*.684
    if(glazed){
      f.box(x,y,.451,w-.195,.043,.249,oak)
      f.box(x,y,.583,w-.172,.019,.028,gilt)
    }else f.box(x,y,.469,w-.195,.075,.22,oak)
    if(stock)for(let i=0;i<count;i++)
      stock(f,x+(w-.331)*((i+.5)/count-.5),glazed?y+.022:y,i+(glazed&&x>=0?4:0),j)
  }
  for(let i=0;i<=n;i++)f.box(x+w*(i/n-.5),1.318,.614,.097,3.453,.122,tint)
  if(arched)return
  f.box(x,2.564,.617,w,.071,.116,tint)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    for(const k of sides)f.beam(u+k*w/(n*2),2.297,.619,u+k*w/(n*4),2.559,.619,.079,tint)
  }
}

// x is the centre of the complete shop within an elevation. The door,
// sign, cases and pavement obstacle all follow that same local frame.
// A stock callback receives (frame, x, shelf height, item, shelf).
export function shopfront(s,spec,stock){
  const {id='shop',x:offset=0,width:w=s.w,name,tint,entry=0,glazed,number}=spec
  const f=offset?face(s,offset,0):s
  const gap=1.184,x=entry*(w-gap-.37)/2
  s.part?.(id,{...spec,kind:'shopfront',x:offset,y:1.887,width:w,height:3.774})
  // Leave the entire aperture clear through the shop lining. The door
  // cuts the masonry in the parent elevation, including offset returns.
  const width=.963,height=2.29,sill=.1,fanHeight=.47,head=sill+height+fanHeight
  for(const k of sides){
    const span=(w-width)/2-k*x
    f.box(k*(w-span)/2,1.533,.038,span,3.678,.181,tint)
  }
  f.box(x,(3.372+head)/2,.038,width,3.372-head,.181,tint)
  doorway(s,{id:id+'-door',x:offset+x,z:.15,width,height,sill,
    kind:'glazed',paint:tint,trim:tint,fanlight:'square',fanHeight})
  if(!entry)for(const k of sides)display(f,k*(w+gap)/4,(w-gap)/2-.176,spec,stock)
  else display(f,-entry*gap/2,w-gap-.281,spec,stock)
  for(const k of sides){
    f.box(k*(w/2-.138),1.353,.356,.264,3.894,.624,tint)
    f.box(k*(w/2-.138),2.923,.44,.334,.174,.703,gilt)
  }
  f.box(0,3.277,.345,w,.607,.798,tint)
  f.box(0,3.629,.389,w+.139,.147,.966,tint)
  if(glazed)fascia(f,w,tint,name,number)
  else if(name)f.sign(name,0,3.276,.749,w-.244,.533,tint,gilt)
  f.obstacle(0,.336,w,.607)
}
