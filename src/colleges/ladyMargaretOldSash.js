import {material,reliefColour} from '../architecture/materials.js'
import {stockSection} from '../architecture/geometry/stock.js'
import {mouldings} from '../architecture/nearby.js'
import {masonryFaces} from '../architecture/mitredRange.js'
import {section} from '../architecture/profiles.js'
import {gaugedHead} from '../architecture/masonry/gaugedHead.js'

export const gault=material('brick','#c5b597'),paint=material('paint','#e5ddc7')
const stone=material('ashlar','#d7c39e'),frame=reliefColour(paint)
const rubbed=material('brick','#b09b80'),roll=reliefColour('#beaa8d','brick')
const sill=stockSection('lmh/villa/sill',[
  [-.5,-.5],[.245,-.5],[.264,-.426],[.287,-.426],[.302,-.5],[.48,-.5],
  [.5,-.436],[.5,.224],[.48,.279],[.016,.5],[-.5,.5]
])(stone)

// POX0025206. The edge of the sash box is square under a shallow
// segment. The pale fillet below the arch is taller at the crown. Cut
// right up through the brick leaf and fit that fillet behind the roll.
// The moulded jamb and the 4 mm quirk follow the same edge past the
// spring. Depth of the lining and number of rubbers are deductions.
const jamb=[[0,-.037],[0,-.008],[.004,.003],[.009,.006],[.012,.006],
  [.012,.012],[.016,.019],[.024,.024],[.034,.025],[.042,.022],[.048,.016],
  [.05,.009],[.054,.009],[.054,.016],[.063,.016],[.073,.005],[.073,-.011]]
const heads=new Map()
function arch(width,rise,angle,radius){
  if(!heads.has(width)){
    const w=width+.22,h=rise+.113
    const count=2*Math.round(width/.156)+1
    const shape=gaugedHead('lmh/villa/head/'+width,count,t=>{
      // Shift the outer edge towards the normal at each spring.
      const at=d=>[(radius+d)*Math.sin(angle*t)/w,
        (rise-radius+(radius+d)*Math.cos(angle*t))/h-.5]
      return [at(.038),at(.113)]
    })
    heads.set(width,{w,h,head:shape(rubbed)})
  }
  return heads.get(width)
}

export function sash(f,id,x,sillY,height,width=1.01,{station=f.survey(x,0),
    shift=0,turn=0,use=sillY<0?'kitchen':sillY>8?'chamber':'college'}={}){
  const r=width/2,rise=.074*width,spring=sillY+height
  const radius=(r*r+rise*rise)/(2*rise),angle=Math.asin(r/radius)
  const cut=height+rise+.012
  f.opening({id,x,y:sillY+cut/2,width,height:cut,kind:'sash',lights:1,rows:2,
    trim:paint,sill:stone,camber:rise,chamber:{station,use,shift,turn}},o=>{
    f.box(x,sillY+height/2,-.018,width,height,.06,{window:{...o,record:f.describe&&o,height,sill:false}})
  })
  const draw=mouldings(f),wall=masonryFaces(f,gault),arc=[]
  for(let i=-10;i<=10;i++){
    const a=angle*i/10,u=x+radius*Math.sin(a),v=spring+rise-radius*(1-Math.cos(a))
    if(arc.length){
      const [l,b]=arc.at(-1),top=sillY+cut
      wall([l,b,0],[u,v,0],[u,top,0],[l,top,0])
      draw(frame,[l,spring-.003,-.036],[u,spring-.003,-.036],[u,v+.005,-.036],[l,b+.005,-.036])
    }
    arc.push([u,v])
  }
  const {head,w,h}=arch(width,rise,angle,radius)
  f.box(x,spring+h/2,-.019,w,h,.058,head)
  section([[x-r,sillY],...arc,[x+r,sillY]],jamb,(...q)=>draw(roll,...q))
  // The check on the sill rises under the lining. Its projecting end
  // takes the entire stop of the jamb and sheds beyond the throat.
  f.box(x,sillY-.051,-.033,width+.18,.11,.282,sill)
}
