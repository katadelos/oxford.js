import {gradedSill,groundLevel,face,sides,iron} from '../../architecture/range.js'
import {dressHead,doorstep,airBrick} from '../../architecture/terraceDetails.js'
import {fallPipe} from '../../architecture/roofs/eavesIron.js'
import {retain} from '../../core/placement.js'
import {weatheredSill} from '../../architecture/masonry/terraceMasonry.js'
import {material} from '../../architecture/materials.js'

// Street View, Woodbine Place looking west, March 2026. Two sashes
// meet at a thin post under one lintel. Across the block on Hollybush
// Row (July 2026) the centre light is twice its neighbours' width.
// Osney Lane (July 2023) has a band running across the entrance heads.
// Dimensions, original colours and the depth behind shadow are inferred.
export const leases={
  'osney-row':{recess:.79,head:2.59,lights:[.55,1.13,.55],upper:1.55,
    source:'Hollybush Row, Street View July 2026.'},
  'woodbine-return':{recess:.371,head:2.51,lights:[.947,.947],upper:1.47,
    source:'Woodbine Place, Street View March 2026.'},
  'lane-row':{recess:.433,head:2.57,lights:[1.017,1.017],upper:1.54,dentils:true,
    source:'Osney Lane, Street View July 2023.'}
}
const limestone=material('ashlar','#decfb2')
const paints=['#31453f','#603d36','#37474e','#504432']
function lobby(f,p,sill,top,recess,paint){
  const {door:x,id}=p,w=recess>.6?1.259:1.138,base=sill-.143
  f.aperture({x,width:w,base,top,part:id+'-lobby'})
  const g=f.elevation(id+'-lobby',face(f,x,-recess),{width:w,base,top,skin:true})
  g.door({id:'door',width:.91,height:top-sill-.397,sill,paint,fanlight:'square',fanHeight:.314})
  const j=retain(f,'tiled-recess'),d=recess+.117,y=sill-.048
  j.box(x,y-.084,(.117-recess)/2,w,.148,d,'#978572')
  const n=Math.round(d/.118)
  for(let i=0;i<n;i++)for(let k=-4;k<=4;k++)
    j.box(x+k*w/9,y-.005,.117-(i+.5)*d/n,w/9-.004,.012,d/n-.004,(k+i)%2?'#954935':'#413e3a')
  j.box(x,y-.056,.164,w+.143,.112,.094,limestone)
  for(const k of sides){
    const u=x+k*(w/2-.009)
    j.box(u,(top+y)/2,-recess/2,.021,top-y,recess,'#d6c8b2')
    j.box(u-k*.007,y+.115,-recess/2,.027,.224,recess,'#55483e')
    j.box(u-k*.015,y+.231,-recess/2,.021,.012,recess,iron)
  }
}
function lintel(f,x,y,w){
  f.box(x,y+.102,.018,w+.253,.201,.123,limestone)
  f.box(x,y+.017,.082,w+.246,.027,.015,'#bfaf93')
}

export function rowFront(f,street,p,eaves){
  const {id,door:x,window:u,width,hand,index}=p,lease=leases[street]
  const paint=paints[(index+Math.floor(index/4))%paints.length]
  const open=(name,x,top,width,height,lights=2,rows=2,sill=limestone)=>f.opening({kind:'sash',id:id+'-'+name,sill,
    x,y:top-height/2,width,height,lights,rows})
  const sill=gradedSill(f,x,1.17,.181)
  if(lease){
    const {recess,head,lights,upper,dentils}=lease
    lobby(f,p,sill,head,recess,paint)
    const post=.069,w=lights.reduce((a,b)=>a+b)+(lights.length-1)*post
    let left=u-w/2
    for(const [i,a] of lights.entries()){
      open('parlour-'+i,left+a/2,head,a,1.748,lights.length===3?1:2,2,false)
      left+=a+post
      if(i<lights.length-1){
        f.box(left-post/2,head-.874,.012,.092,1.748,.102,'#d7cbb5')
        f.box(left-post/2,head-.874,.069,.043,1.748,.016,'#ebdfc9')
      }
    }
    weatheredSill(f,u,head-1.748,w,limestone)
    if(!index)lintel(f,0,head,f.w-.253)
    for(const [a,name,b] of [[x,'stair',.923],[u,'room',1.132]]){
      open(name,a,eaves-.552,b,upper)
      lintel(f,a,eaves-.552,b)
    }
    if(dentils){
      const n=Math.round(width/.227)
      for(let i=0;i<n;i++)f.box(p.x+((i+.5)/n-.5)*width,eaves-.292,.046,.114,.129,.112,'#b1684e')
    }
  }else{
    // Earlier court cottages have a single six-over-six upper light.
    // The taller Hollybush pair has room for a separate landing sash.
    const tall=street==='hollybush-pair',court=street.includes('court')
    const top=court?2.302:2.451,w=court?.998:Math.min(1.414,width*.325)
    f.door({id:id+'-entry',x,sill,width:.91,height:top-sill-.278,fanlight:'square',fanHeight:.278,paint})
    doorstep(f,x,sill,.91,-hand,true)
    open('parlour',u,top,w,top-.797,3,4)
    open('room',u,eaves-.628,w,tall?1.72:1.356,3,4)
    if(tall)open('landing',x,eaves-.628,.836,1.72)
    const arch={body:court?'#8b513b':'#ad6246',ring:.193,rise:court?.036:.072,n:9,joint:.006}
    for(const [a,b] of [[x,.91],[u,w]])dressHead(f,a,top,b,arch)
    dressHead(f,u,eaves-.628,w,arch)
    if(tall)dressHead(f,x,eaves-.628,.836,arch)
  }
  airBrick(f,u,groundLevel(f,u)+.318,.077)
}

// At each valley a lead tongue empties into a shouldered iron hopper.
// The socket turns back to a plumb line close to the brickwork.
export function valleyHead(f,x,eaves){
  const j=retain(f,'valley-hopper')
  j.box(x,eaves+.012,.078,.161,.036,.282,'#696867')
  for(const k of sides)j.box(x+k*.078,eaves+.056,.078,.007,.064,.282,'#696867')
  j.cyl(x,eaves-.089,.171,.202,.065,.169,iron,4,Math.PI/4)
  for(const [dy,w,h] of [[-.019,.293,.035],[-.043,.301,.009],[-.151,.152,.016]])
    j.box(x,eaves+dy,.171,w,h,w,iron)
  fallPipe(f,x,eaves-.086,groundLevel(f,x),.171)
}

// The bar turns onto Hollybush Row. Continue the moulded rail below
// the glass round each upright, above three separate fielded panels.
export function barBack(f,x,width,paint){
  const d=retain(f,'bar-stallboard'),bead='#6c7454'
  d.box(x,.477,.033,width,.687,.124,paint)
  for(const k of sides){
    const a=x+k*(width/2+.074)
    d.box(a,1.429,.06,.143,2.66,.194,paint)
    d.box(a,1.56,.157,.082,2.15,.025,'#20322b')
    for(const u of [-.049,.049])d.box(a+u,1.56,.167,.008,2.15,.012,bead)
    for(const y of [.336,2.651])d.box(a,y,.095,.191,.091,.242,paint)
  }
  for(const y of [.191,.774,.816])d.box(x,y,.116,width,.039,.117,paint)
  for(let i=-1;i<=1;i++){
    const a=x+i*width/3,w=width/3-.088
    d.box(a,.481,.101,w,.45,.03,'#20322b')
    for(const k of sides){
      d.box(a+k*w/2,.481,.119,.017,.478,.027,paint)
      d.box(a,.481+k*.231,.119,w,.016,.027,paint)
      d.box(a,.481+k*.217,.124,w-.015,.006,.009,bead)
    }
  }
}
