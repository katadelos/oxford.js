import {material,reliefColour} from '../../architecture/materials.js'
import {mouldings} from '../../architecture/nearby.js'
import {insetContour,stoneTrace} from '../../architecture/stoneTrace.js'
import {cuspedHead,roundel} from '../../architecture/gothic/tracery.js'
import {section,archPath} from '../../architecture/profiles.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {brickFace} from '../../architecture/masonry/brickwork.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {face,sides} from '../../architecture/range.js'
import {scroll} from '../../architecture/craft/wrought.js'

export const stone=material('ashlar','#d0bd96'),clay=material('brick','#ab674e')
const paint=material('paint','#e4dbbf'),iron=material('iron','#332e2b')
const pale=reliefColour('#d9c699','ashlar'),glass=reliefColour('#4b5859')
const sill=stockSection('marcons-sill',[[-.5,-.5],[.176,-.5],[.195,-.407],[.253,-.407],
  [.281,-.5],[.457,-.5],[.5,-.394],[.5,.126],[-.31,.5],[-.5,.5]])(stone)
const bead=[[-.032,-.006],[-.032,.037],[-.024,.05],[-.017,.05],[-.017,.063],[-.012,.07],
  [.003,.074],[.016,.071],[.028,.062],[.032,.046],[.038,.041],[.038,-.004]]
const block=(x,w,b,h)=>[[x-w/2,b],[x-w/2,h],[x+w/2,h],[x+w/2,b]]

// Buckeridge: two trefoil-headed upper lights sit on a stone transom
// downstairs. Upstairs the white check rail passes behind the mullion.
// The throat and painted glass rebate share the cut in the outer stone.
function cutLights(f,outline,holes){
  const cut=stoneTrace(mouldings(f,1200)),glaze=stoneTrace(glassFaces(f,1200))
  cut.plane(stone,.019,outline,holes)
  cut.bevel(stone,outline,.019,outline,-.008)
  for(const mouth of holes){
    // The flat heads of the oriel have broad, shallow cusps. Set out
    // the bevel in the bounding rectangle to keep the tips distinct.
    const xs=mouth.map(p=>p[0]),ys=mouth.map(p=>p[1])
    const left=Math.min(...xs),right=Math.max(...xs),low=Math.min(...ys),top=Math.max(...ys)
    let p=mouth,z=.019
    for(const [d,v,c] of [[.004,.015,pale],[.04,-.037,stone],[.042,-.046,pale],
      [.042,-.105,stone],[.065,-.108,paint],[.071,-.111,paint],[.074,-.127,paint]]){
      const next=mouth.map(([x,y])=>[x+d*(1-2*(x-left)/(right-left)),y+d*(1-2*(y-low)/(top-low))])
      cut.bevel(c,p,z,next,v)
      p=next
      z=v
    }
    glaze.plane(glass,z,p)
  }
}

// Lay two 3:1 stretchers at right angles on the diagonal gauge. The
// next pair starts six widths across. Rub the ends to the soffit.
function diaper(draw,arc,y){
  const field=stoneTrace(draw)
  const a=arc.filter(([x,v])=>v>y)
  if(!a.length)return
  const i=arc.indexOf(a[0]),[x,b]=arc[i-1],[u,v]=a[0],r=-(x+(u-x)*(y-b)/(v-b))
  const outline=[[-r,y],...a,[r,y]]
  field.plane(reliefColour('#956852','render'),.004,outline)
  const brick=reliefColour('#ab6148','brick'),half=.076/Math.SQRT2
  const pair=[[[0,0],[3,0],[3,1],[0,1]],[[-1,0],[0,0],[0,3],[-1,3]]]
  const last=Math.ceil(r/(6*half)),high=(arc[(arc.length-1)/2][1]-y)/half
  for(let j=-last;j<=last;j++){
    for(let l=-4;l<high+1;l+=2)for(const corners of pair){
      let tile=corners.map(([u,v])=>[(6*j+u-v)*half,y+(l+u+v)*half])
      for(let index=0;index<outline.length&&tile.length;index++){
        const [a,b]=outline[index],[c,d]=outline[(index+1)%outline.length]
        const side=([x,v])=>(x-a)*(d-b)-(v-b)*(c-a)
        const clipped=[]
        for(let i=0;i<tile.length;i++){
          const p=tile[i],q=tile[(i+1)%tile.length],e=side(p),g=side(q)
          if(e>=0)clipped.push(p)
          if(e*g<0)clipped.push(p.map((v,h)=>v+(q[h]-v)*e/(e-g)))
        }
        tile=clipped
      }
      if(tile.length>=3&&tile.every((p,j)=>{
        const q=tile[(j+1)%tile.length]
        return Math.hypot(p[0]-q[0],p[1]-q[1])>.006
      })){
        const inset=insetContour(tile,.003)
        brickFace(draw,brick,inset.map(p=>[...p,.011]),inset.map(p=>[...p,.003]))
      }
    }
  }
}

// The string turns up over each opening. Keep the short level links
// between neighbouring arches and continue the bed round the corner.
export function string(f,y,arches,from=-f.w/2,to=f.w/2){
  const draw=mouldings(f,900),points=[[from,y]]
  for(const [x,width,rise,top] of arches){
    const arc=archPath(0,y,width/2,rise,true)
    points.push(...arc.map(([u,v])=>[u+x,v]))
    if(top!==undefined)diaper(mouldings(face(f,x,0),380),arc,top)
  }
  points.push([to,y])
  section(points,bead,(...q)=>draw(stone,...q))
}

export function hallLight(f,id,x,b,t,width,n,{transom,bay=false,check=0,plain=false}={}){
  const height=t-b
  f.opening({id,x,y:(b+t)/2,width,height,kind:'square',lights:n,bars:transom?1:0,sill:false},()=>{
    const g=face(f,x,0),holes=[],j=bay?.067:.148,m=bay?.086:.108
    const span=(width-j*2+m)/n,r=(span-m)/2
    for(let i=0;i<n;i++){
      const a=(i-(n-1)/2)*span,top=t-(bay?.062:.123)
      const rise=plain?0:Math.min(r*1.17,bay?.214:.425)
      const head=rise?cuspedHead(a,top-rise,r,rise):[[a-r,top],[a+r,top]]
      const base=transom?transom+.061:b+.098
      holes.push([[a-r,base],...head,[a+r,base]])
      if(transom){
        holes.push(block(a,2*r,b+.098,transom-.065))
        g.box(a,transom,.019,2*r+.068,.117,.152,sill)
      }
      if(check){
        g.box(a,check,-.099,2*r-.088,.052,.045,paint)
        g.box(a,check-.022,-.077,2*r-.09,.009,.012,paint)
      }
    }
    cutLights(g,block(0,width,b,t),holes)
    if(bay)return
    // The alternating jamb tails key the dressings into the brick
    // gauge. The sill is throated just behind the lip.
    for(const k of sides)for(let y=b+.32;y<t-.23;y+=.608)
      g.box(k*(width/2+.041),y,-.008,.082,.296,.048,stone)
    g.box(0,b+.006,-.015,width+.194,.142,.239,sill)
  })
}

// The sole street door is on Museum Road. The trefoil above the pair
// of fanlights cuts through to its own sheet of glass.
export function marconsDoor(f,x){
  const p=face(f,x,0),draw=mouldings(p,900),w=2.25,r=w/2,spring=3.66,top=4.87
  f.aperture({x,width:w,base:.215,top,part:'porch'})
  const crown=archPath(0,spring,r,top-spring,true)
  const trace=stoneTrace(draw)
  for(const k of sides){
    const cheek=crown.filter(([a])=>a*k>=0)
    trace.plane(clay,0,[...cheek,[k*r,top]])
  }
  const arch=archPath(0,spring,.785,.935,true)
  const outer=[[-r,.215],...crown,[r,.215]],inner=[[-.785,.215],...arch,[.785,.215]]
  const faceStone=[...outer,...inner.slice().reverse()]
  trace.plane(stone,.055,faceStone)
  trace.bevel(stone,outer,.055,outer,0)
  section([[-.785,.215],...arch,[.785,.215]],[[0,.055],[-.042,.01],[-.065,.01],[-.102,-.039],[-.102,-.056]],
    (...p)=>draw(pale,...p))
  section(crown,bead,(...p)=>draw(stone,...p))
  const gate=face(p,0,-.07)
  const slots=sides.map(k=>[[k*.312-.257,3.164],...cuspedHead(k*.312,3.549,.257,.371),[k*.312+.257,3.164]])
  slots.push(roundel(0,4.091,.192,3))
  cutLights(gate,[[-.694,2.966],...archPath(0,spring,.694,.841,true),[.694,2.966]],slots)
  for(const k of sides){
    p.box(k*.664,1.601,-.083,.066,2.743,.067,stone)
    p.box(k*.672,2.922,-.053,.193,.111,.174,stone)
  }
  f.door({id:'hall-door',x,width:1.246,height:2.719,sill:.247,z:-.133,
    paired:true,kind:'boarded',paint:'#473429',trim:'#5c4532'})
  for(const k of sides)for(const y of [.654,2.564]){
    for(const hand of sides)scroll(p,{x:k*.395,y:y+hand*.108,z:-.081,radius:.102,
      start:hand>0?-Math.PI/2:Math.PI/2,hand:k*hand,width:.018,depth:.014,colour:iron,to:[k*.52,y,-.081]})
    p.box(k*.468,y,-.08,.297,.028,.019,iron)
  }
  for(let i=0;i<2;i++)p.box(0,.088+i*.106,.387-i*.151,1.693,.153,.867-i*.302,sill)
  for(const k of sides){
    p.box(k*.792,.485,.645,.029,.699,.028,iron)
    p.beam(k*.792,.837,.645,k*.792,1.088,.079,.035,iron)
    p.box(k*.792,1.088,.057,.103,.141,.027,iron)
  }
}
