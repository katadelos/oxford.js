import {retain} from '../core/placement.js'
import {sides,gradedSill} from '../architecture/range.js'
import {material,reliefColour} from '../architecture/materials.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {registerWindow} from '../architecture/windows/registers.js'
import {course} from '../architecture/geometry/moulding.js'
import {archPath} from '../architecture/profiles.js'
import {loft} from '../architecture/geometry/surfaces.js'

export const clipsham=material('ashlar','#c8b48f'),rag=material('rubble','#b7a17f')
export const trim='#dcc7a2',shade='#aa9472',iron='#423f39',tile='#874e3b',slate='#645f58'
export const drip=[[-.03,-.07],[.086,-.07],[.123,-.048],[.126,-.024],[.142,-.024],
  [.147,-.017],[.158,-.017],[.164,-.024],[.185,-.024],[.19,-.018],[.19,.055],[.184,.062],[-.03,.125]]
const stone=reliefColour(trim,'ashlar')

// The flat label on the Rector's pairs is a single stone across the
// intermediate block. Keep a throat behind the moulded nose at both ends.
export function hood(f,x,y,w){
  const a=w/2
  course(f,stone,[[x-a,y,-.04],[x-a,y,.02],[x+a,y,.02],[x+a,y,-.04]],drip)
}

// Sections chosen from the contrasting construction visible in POX0104366
// (rubble, square dressings) and POX0423121 (arched heads over transoms).
// The quirk is 4 mm wide and the putty falls back to the glass at -119 mm.
// Use the same stopped mullion through both registers.
const plain=[[-.098,-.09],[-.098,-.033],[-.09,-.027],[-.037,-.027],[-.028,-.011],[-.012,-.011],[-.012,0]]
const dressed=[[-.132,-.079],[-.132,.009],[-.121,.023],[-.085,.023],[-.081,.017],[-.077,.017],
  [-.073,.023],[-.055,.023],[-.044,.013],[-.044,.004],[-.026,.004],[-.012,.017],[-.012,0]]
const rebate=[[.024,.056,'pale'],[.024,.024,'bed'],[.028,.024,'deep'],[.028,.018,'bed'],
  [.034,.018,'pale'],[.034,-.054,'bed'],[.04,-.064,'deep'],[.04,-.095,'deep'],[.049,-.109,'putty']]
const mullion=[[-.034,0],[-.034,.011],[-.019,.031],[-.014,.031],[-.014,.027],
  [-.01,.027],[-.01,.031],[.01,.031],[.01,.027],[.014,.027],[.014,.031],[.019,.031],[.034,.011],[.034,0]]
const transom=[[0,-.055],[.02,-.055],[.026,-.037],[.031,-.037],[.036,-.03],[.044,-.03],
  [.05,-.037],[.066,-.037],[.068,-.031],[.068,.024],[.063,.028],[.008,.055],[0,.055]]
const grid=(n,split)=>({columns:split?[.5]:[],rows:Array.from({length:n-1},(_,i)=>(i+1)/n),gauge:.012})

export function light(f,id,x,y,n,h=1.78,w=n*.61+.08,{grove=false,bars=h>1.5,split=!grove,rise=0}={}){
  const base=y-h/2,top=y+h/2,head=base+h*(grove?.666:.605)
  const upper={head:top,rise:grove?.116:rise,grid:grid(bars?2:Math.max(2,Math.round(h/.31)),split)}
  const rows=bars?[{head,grid:grid(grove?3:4,split)},upper]:[upper]
  registerWindow(f,{id,x,width:w,base,groups:[n],rows,rail:grove?.097:.086,bar:grove?.099:w<.45?.056:.079,
    glass:grove?'#637273':'#516062',
    colours:{pale:grove?'#d4bd99':'#c9b28f',bed:'#ae987a',deep:'#776952',putty:'#b6ad95'},
    profiles:{surround:grove?dressed:plain,rebate,mullion,transom,
      sill:{style:'plain',width:w+(grove?.32:.186),height:grove?.138:.106,projection:grove?.236:.181,colour:shade}}})
  if(grove&&n>1){
    for(const k of sides){
      const u=x+k*(w/2-.052)
      course(f,stone,[[u-.059,base-.352,0],[u+.059,base-.352,0]],
        [[-.015,0],[.065,0],[.065,.036],[.088,.048],[.096,.101],[.151,.169],[.186,.178],[.186,.215],[-.015,.215]])
    }
  }
}

// Bed joints radiate out from the actual flattened point of the wicket.
// The plain stone roll dies back into the reveal behind the ring.
export function entry(f,id,x,width=1.24,head='segmental',height=2.45,ring=false){
  const sill=gradedSill(f,x,width,.079),rise=head==='pointed'?width*.294:width*.19
  historicDoor(f,{id,x,width,height,head,rise,sill,paint:'#553827',trim,paired:width>1.45,hardware:'strap',
    profile:[[-.017,-.121],[-.017,-.068],[-.012,-.063],[-.012,-.039],[.036,.024],[.052,.024],
      [.056,.018],[.06,.018],[.064,.024],[.087,.024],[.096,.011],[.114,.011],[.114,-.01]]})
  const g=retain(f,id)
  course(g,stone,[[x-width/2-.088,sill,0],[x+width/2+.088,sill,0]],
    [[-.14,-.219],[.19,-.219],[.19,-.024],[.183,-.017],[.021,0],[-.14,0]])
  if(!ring)return
  const spring=sill+height-rise,r=width/2,at=d=>archPath(x,spring,r+d,rise+d,true,20)
  const inner=at(.087),outer=at(.285)
  const mix=([a,b],[c,d])=>[a*.98+c*.02,b*.98+d*.02]
  for(let i=0;i<40;i+=4){
    const cut=p=>[mix(p[i],p[i+4]),...p.slice(i+1,i+4),mix(p[i+4],p[i])]
    const outline=[...cut(inner),...cut(outer).reverse()]
    loft(g,stone,[-.009,.022].map(z=>outline.map(([a,b])=>[a,b,z])),{smooth:false,caps:true})
  }
}

export function grille(f,id,x,y,width,height,columns=2){
  light(f,id,x,y,1,height,width,{bars:false,split:false})
  guard(f,id,x,y,width,height,columns)
}

export function guard(f,id,x,y,width,height,columns){
  const g=retain(f,'bars-'+id),depth=-.011
  const spacing=(width-.151)/(columns+1),count=Math.max(2,Math.round(height/.39))
  for(let i=1;i<=columns;i++){
    const u=x+spacing*(i-(columns+1)/2)
    g.box(u,y,depth,.019,height-.091,.018,iron)
    for(const k of sides)g.box(u,y+k*(height/2-.086),depth,.036,.024,.033,iron)
  }
  for(let i=0;i<count;i++){
    const v=y+(height-.332)*(i/(count-1)-.5)
    g.box(x,v,depth+.017,width-.096,.017,.016,iron)
    for(let j=1;j<=columns;j++){
      const u=x+spacing*(j-(columns+1)/2)
      g.box(u,v,depth+.022,.031,.028,.017,iron)
      g.ball(u,v,depth+.031,.008,.008,.005,iron)
    }
  }
}
