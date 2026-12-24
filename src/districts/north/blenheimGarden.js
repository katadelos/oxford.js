import {settingOut} from '../../architecture/geometry/settingOut.js'
import {elevationGrid} from '../../architecture/elevationGrid.js'
import {classicalOrder} from '../../architecture/classical/completeOrder.js'
import {breakfront} from '../../architecture/classical/breakfront.js'
import {plinthRadius} from '../../architecture/classical/orders.js'
import {material} from '../../architecture/materials.js'
import {face,pi,sides} from '../../architecture/range.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {Color} from 'three'
import {palaceWindow,palaceOculus} from './blenheimWindows.js'
import {portico,ledge} from './blenheimOrder.js'

// Garden elevation c.1912. WGA blenhei4 and blenhei41 and Commons south
// facade (October 2016): three round heads either side of the portico,
// projected paired shafts, tiny cross lights in the frieze. Projection
// depths, the vent reveals and the lip of the raised parapet are inferred.
const wall=material('ashlar','#c9b28a'),trim='#ddc9a6'
const levels=settingOut({
  base:2.65,doorHead:['base',4.32],belt:9.02,bearing:15.62,top:17.93,
  vent:['bearing',.98],attic:['top',1.48],shaft:.617,pitch:3.94,
  width:g=>g('pitch')+3.06*g('shaft'),projection:2.16
})

function vent(f,x,id){
  f.opening({id,x,y:levels.vent,width:.67,height:.536,kind:'square',lights:2,bars:1,sill:false,trim})
}

function entrance(f){
  const {base,doorHead}=levels,r=1.166
  f.door({id:'entrance',sill:base,width:2*r,height:doorHead-base,paired:true,kind:'glazed',
    fanlight:'round',fanHeight:r,paint:'#432a21',trim:'#4d3729'})
  const draw=mouldings(f,380),stone=new Color(trim)
  const hood=[[-r,base],...archPath(0,doorHead,r,r,false,10),[r,base]]
  section(hood,[[0,-.013],[0,.105],[.098,.105],[.12,.164],[.193,.164],[.253,.21],[.253,0]],
    (...p)=>draw(stone,...p))
  for(const side of sides)f.box(side*(r+.14),doorHead,.108,.41,.135,.319,trim)
  f.box(0,doorHead+r+.245,.122,.355,.507,.369,trim)
}

export function gardenFront(f,stair,wallZ){
  const {base,belt,bearing,top,attic,shaft,pitch,width,projection}=levels
  const light=(f,{x,id,row})=>{
    const lower=row==='lower'
    palaceWindow(f,x,lower?5.045:11.981,1.534,lower?3.861:3.36,true,id)
  }
  // Set outwards from the broad Saloon light. The flanking bays
  // sit between the column axes. Keep the inner vents clear of the stair.
  const axes=elevationGrid(f,{widths:[4.72,3.38,4.5,5.8,3.2,5.8,4.5,3.38,4.72],rows:{
    basement:(f,{id,x})=>{if(Math.abs(x)>9)palaceOculus(f,x,1.147,.36,id)},
    lower:light,upper:light
  },overrides:{'lower-5':entrance,'upper-5':(f,{id})=>palaceWindow(f,0,12.004,2.31,3.035,true,id)}})
  const columns=[],ends=[],beams=[]
  const respond=.492,margin=.025,r=plinthRadius(respond)+margin,offset=.101,depth=offset+r
  for(const k of sides){
    const bay=k<0?1:7,x=axes[bay].centre,id=k<0?'west-order':'east-order'
    const {front,beam,place}=breakfront(f,{id,x,width,projection,spacing:pitch,
      radius:shaft,margin,bearing,top,wall})
    columns.push(place)
    beams.push(beam)
    vent(front,0,'vent')
    vent(f,axes[bay-k].centre,id+'-inner')
    vent(f,axes[bay+k].centre,id+'-outer')
    ends.push({id:id+'-respond',x:k*(f.w/2-r),z:offset})
    // Return the two string courses into the inset garden wing. Above
    // its roof the architrave stops square at the same building line.
    const inset=wallZ-42.33
    const side=f.elevation(id+'-return',face(f,k*f.w/2,-inset/2,k*pi/2),{width:inset})
    const turn=k>0?[1,-1]:[-1,1]
    ledge(side,base-.31,{mitres:turn,...(k>0?{from:-inset/2-depth}:{to:inset/2+depth})})
    ledge(side,belt,{mitres:turn})
    ledge(side,bearing,{mitres:k>0?[1,0]:[0,1]})
    f.box(x,(attic+top)/2,.171,width-.54,attic-top,projection*2-.22,wall)
    f.box(x,attic,.166,width-.32,.233,projection*2+.081,trim)
    f.box(k*14.44,18.468,-.873,11.12,1.198,1.74,wall)
    f.box(k*14.44,19.121,-.873,11.18,.171,1.88,trim)
    for(let j=-3;j<=3;j++)
      f.box(x+j*.788,17.25,projection+.126,.326,.38,.384,trim)
  }
  const {pedestals}=classicalOrder(f,{id:'garden',ground:-.46,base,bearing,order:'corinthian',
    colour:'#cab48d',trim,flutes:24,entasis:0,pedestal:{back:0,margin,colour:wall},
    rows:[{places:columns,radius:shaft},{places:ends,radius:respond,pilaster:true,engaged:.41}]})
  const mitres=[1,1]
  ledge(f,base-.31,{around:pedestals,stopAt:[{x:0,width:stair.w}],mitres})
  ledge(f,belt,{mitres})
  ledge(f,bearing,{around:beams,mitres})
  for(let i=-24;i<=24;i++){
    const x=i*.803
    if(beams.every(p=>Math.abs(p.x-x)>p.width/2+.21))
      f.box(x,17.25,.126,.326,.38,.384,trim)
  }
  portico(f,false,stair,wallZ)
  return {beams}
}
