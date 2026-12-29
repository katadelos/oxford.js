import {material,reliefColour} from '../../architecture/materials.js'
import {glassFaces} from '../../architecture/masonry/deepOpening.js'
import {face,pi,sides,groundLevel} from '../../architecture/range.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {mouldings} from '../../architecture/nearby.js'
import {archPath,section} from '../../architecture/profiles.js'
import {sweep,revolve,samples} from '../../architecture/geometry/surfaces.js'
import {glazedLight} from '../../architecture/windows/lights.js'
import {pipeShoe,pipeSocket} from '../../architecture/roofs/eavesIron.js'
import {scroll,ironBar} from '../../architecture/craft/wrought.js'
import {rosette} from '../../architecture/ornament/relief.js'
import {retain} from '../../core/placement.js'

export const ash=material('ashlar','#d0bc9a'),dress=material('ashlar','#dfcfae')
export const bed=material('weatheredAshlar','#beaa8d'),stone=material('ashlar','#c8b795')
export const lead=material('lead','#60605a'),iron=material('iron','#343735')
export const slates=material('slate','#80786a')
export const drip=[[-.01,-.12],[.043,-.12],[.043,-.094],[.07,-.073],[.079,-.044],
  [.096,-.044],[.096,-.032],[.108,-.032],[.108,-.044],[.152,-.044],[.157,-.038],[.157,.03],[.005,.079],[-.01,.079]]

export function ledge(f,x,y,w,z=0,profile=drip,colour=dress){
  sweep(f,colour,[[x-w/2,y,z],[x+w/2,y,z]],profile,{closed:true,caps:true})
}
export function band(f,path,profile,colour=dress){
  const draw=mouldings(f,640)
  section(path,profile,(a,b,c,d)=>draw(colour,a,b,c,d))
}
export const archivolt=[[0,-.027],[0,.058],[.006,.072],[.023,.086],[.042,.083],[.054,.072],
  [.06,.057],[.06,.035],[.071,.035],[.071,.067],[.097,.093],[.123,.093],[.123,.113],
  [.159,.113],[.168,.104],[.168,-.006]]
export function rect(x,w,b,t){return [[x-w/2,b],[x-w/2,t],[x+w/2,t],[x+w/2,b]]}
const divisions=n=>Array.from({length:n-1},(_,i)=>(i+1)/n)

// Board at the landing and 1911 oblique, POX0101141. Two pairs of
// lights share a stronger centre post. The splay below the iron casement
// falls sharply to the arris. The smaller porch lights have a waved hood.
export function lights(f,id,x,width,b,t,n,{rail,round=0,rise=0,hood=false,ogee=false,
    library=false,flank=false,stained=false}={}){
  f.opening({id,x,y:(b+t)/2,width,height:t-b,kind:rise||round?'segmental':'square',
    lights:n,rise:rise||round,bars:rail?1:0},()=>{
    const trace=stoneTrace(mouldings(f,840)),holes=[],outer=rect(x,width,b,t)
    const bar=flank?.048:Math.min(.093,width/n*.23),major=n===4?.085:0
    const w=(width-(n+1)*bar-major)/n
    function pane(path,upper){
      const points=path(0)
      holes.push(points)
      let edge=points,z=.011
      const scale=Math.min(1,(points.at(-1)[0]-points[0][0])/.31,(points[1][1]-points[0][1])/.183)
      for(const [insetRatio,seat,c] of [[.021,.002,dress],[.043,-.042,dress],[.053,-.047,bed],
        [.053,-.083,bed],[.059,-.085,iron],[.064,-.094,iron],[.064,-.115,iron]]){
        const inset=insetRatio*scale
        const next=path(inset)
        if(!upper&&b>.75){
          for(const i of [0,next.length-1])next[i][1]+=inset*.99
        }
        trace.bevel(c,edge,z,next,seat)
        edge=next
        z=seat
      }
      const rows=Math.max(2,Math.round((Math.max(...edge.map(p=>p[1]))-edge[0][1])/.243))
      const columns=Math.max(2,Math.round(w/.224))
      const tints=stained?[['#8a4434','#9d7b42'],['#a38344','#49677c']]:[]
      glazedLight(f,edge,z,{glass:'#758589',grid:{columns:divisions(columns),rows:divisions(rows),gauge:.011,tints}},840)
      if(library&&upper&&edge[1][1]>edge[0][1]+.2){
        const a=edge[0][0],d=edge.at(-1)[0],h=edge[1][1]-.035
        for(const k of sides){
          const u=(a+d)/2+k*w*.126
          scroll(f,{x:u,y:h,z:-.098,radius:.081,width:.011,depth:.012,hand:k,start:k>0?pi:0,
            to:[(a+d)/2,h-.116,-.098]})
        }
      }
    }
    for(let j=0;j<n;j++){
      const a=x-width/2+bar+j*(w+bar)+(j>=2?major:0),u=a+w/2
      if(rail)pane(d=>rect(u,w-2*d,b+.071+d,rail-.054-d),false)
      const low=rail?rail+.054:b+.071,h=t-.076
      const head=p=>h-rise*(1-Math.sqrt(Math.max(0,1-((p-x)/(width/2))**2)))
      const cap=library&&(!j||j===n-1)?h-.478:h
      // Place both jambs at each depth before sampling the arch.
      // Insetting a polygon after subdivision can send its first short
      // chord back through the jamb where the curve cuts it obliquely.
      pane(d=>{
        const l=a+d,r=a+w-d
        const arch=round?archPath(u,cap-round,w/2-d,round-d,false,10):ogee?
          samples(20,v=>[l+(r-l)*v,h-d-.09*(1+Math.cos(2*pi*v))/2]):
          rise?samples(12,v=>{
            const p=l+(r-l)*v
            return [p,head(p)-d]
          }):[[l,h-d],[r,h-d]]
        return [[l,low+d],...arch,[r,low+d]]
      },!!rail)
      if(library&&(!j||j===n-1)){
        pane(d=>[[u-w*.32+d,cap+.058+d],...archPath(u,cap+.107,w*.32-d,.163-d,false,8),
          [u+w*.32-d,cap+.058+d]],true)
      }
      if(j){
        const u=a-(bar+(j===2?major:0))/2,r=j===2&&major?.076:.044
        sweep(f,dress,[[u,b+.012,0],[u,head(u)+.062,0]],
          [[-r,.009],[-r,.026],[-r*.41,.072],[r*.41,.072],[r,.026],[r,.009]],
          {up:[0,0,1],closed:true,caps:true})
      }
    }
    trace.plane(ash,.011,outer,holes)
    trace.bevel(bed,outer,.011,outer,-.157)
    if(rail)ledge(f,x,rail,width,.004,[[0,-.049],[.058,-.013],[.058,.018],[0,.049]])
  })
  if(hood)ledge(f,x,t+.092,width+.212)
  if(rise||library)band(f,archPath(x,t-(rise||1),width/2,rise||1,false),archivolt)
  if(ogee){
    const hood=samples(28,v=>[x+(v-.5)*(width+.14),t+.014+.076*Math.cos(2*pi*(v-.5))])
    band(f,hood,[[-.058,0],[-.058,.074],[-.036,.097],[.004,.097],[.004,.121],[.046,.121],[.052,-.008]])
    for(const [u,v] of hood.filter((_,i)=>!(i%2)))f.box(u,v-.057,.099,.03,.042,.034,dress)
  }
}

// The grille continues below the footway. Three cross flats carry the
// vertical bars and two higher hooked ends return to the stones.
export function grille(f,id,x,w,b,t){
  lights(f,id,x,w,b,t,w>1.1?2:1)
  const g=retain(f,id+'-guard'),n=Math.max(3,Math.round(w/.204))
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*w/n
    g.box(u,(b+t)/2,.072,.023,t-b+.117,.033,iron)
    g.beam(u,t+.054,.072,u,t+.102,.008,.024,iron)
  }
  for(const y of [b+.23,(b+t)/2,t-.129]){
    g.box(x,y,.05,w+.13,.032,.036,iron)
    for(const k of sides){
      g.box(x+k*(w/2+.062),y,.031,.061,.058,.067,iron)
      g.ball(x+k*(w/2+.062),y,.068,.014,.014,.011,iron)
    }
  }
}

export function hopper(f,x,y,z=.106){
  const b=groundLevel(f,x,z)+.259,g=retain(f,'rainwater')
  g.cyl(x,(b+y)/2,z,.058,.058,y-b,lead,16)
  for(let v=y-.32;v>b+.19;v-=2.36)pipeSocket(g,x,v,z,.058,lead)
  pipeSocket(g,x,b,z,.058,lead)
  pipeShoe(g,x,b,z,.058,lead)
  for(const [h,w,d] of [[0,.183,.111],[.069,.265,.061],[.18,.335,.22],[.303,.413,.042]])
    f.box(x,y+h,z,w,d,.238,lead)
}

// Cut the curved lights on the same radius as the bowl. The small
// panes and horizontal cames follow the drum between radial mullions.
// Keep four tangent planes for measuring each casement in the workshop.
function bowLights(f,x,z,r,half,b,t){
  const glass=glassFaces(f,840),came=mouldings(f,155)
  const metal=reliefColour(iron),tint=reliefColour('#758589')
  const h=b+.61*(t-b),angle=half/2
  const point=(a,y,d=0)=>[x+(r+d)*Math.sin(a),y,z+(r+d)*Math.cos(a)]
  const rail=(y,profile)=>revolve(f,dress,profile.map(([u,d])=>[y+u,r+d]),
    {x,z,start:-half,angle:half*2,steps:40,creases:profile.slice(1,-1).map((_,i)=>i+1)})
  rail(b,[[0,-.12],[0,.041],[.016,.041],[.038,.025],[.041,.009],[.102,-.063],[.102,-.119]])
  rail(h,[[-.039,-.12],[-.039,-.057],[-.027,.011],[-.009,.039],[.018,.039],
    [.042,.011],[.042,-.052],[.081,-.079],[.081,-.12]])
  rail(t,[[-.068,-.12],[-.068,-.064],[-.027,.017],[-.027,.049],[0,.049],[0,-.12]])
  for(let i=0;i<=4;i++){
    const a=-half+i*angle,[u,,v]=point(a,b),pier=face(f,u,v,a)
    const radius=i===2?.091:.062
    sweep(pier,dress,[[0,b,0],[0,t,0]],[[-radius,-.119],[-radius,-.066],[-radius*.91,-.055],
      [-radius*.91,-.02],[-radius*.41,.042],[radius*.41,.042],[radius*.91,-.02],[radius*.91,-.055],[radius,-.066],[radius,-.119]],
      {up:[0,0,1],closed:true,caps:true})
    if(i===4)continue
    const [m,,n]=point(a+angle/2,b),frame=face(f,m,n,a+angle/2)
    const width=2*Math.hypot(m-x,n-z)*Math.sin(angle/2)
    const g=f.elevation('bow-'+i,frame,{base:b,width,top:t})
    g.opening({id:'curved',kind:'square',lights:1,bars:1,x:0,y:(b+t)/2,width,height:t-b},()=>{
      const strip=(pen,colour,l,r,b,t,d)=>pen(colour,point(l,b,d),point(l,t,d),point(r,t,d),point(r,b,d))
      for(const [low,high] of [[b+.101,h-.038],[h+.08,t-.067]]){
        const rows=Math.round((high-low)/.244)
        for(let j=0;j<12;j++){
          const l=a+j*angle/12,r=l+angle/12
          strip(glass,tint,l,r,low,high,-.096)
          for(let k=1;k<rows;k++){
            const y=low+k*(high-low)/rows
            strip(came,metal,l,r,y-.0055,y+.0055,-.085)
          }
        }
        for(let j=1;j<3;j++){
          const u=a+j*angle/3
          strip(came,metal,u-.005,u+.005,low,high,-.087)
        }
      }
    })
  }
}

// Bow lights to Judge's and Barristers' Rooms. The central rib runs
// out of the narrow pier between the lower windows, over the shell of
// the bowl and into an oval on the apron.
export function bow(f,x,r,y,t){
  const half=pi*.395,z=-Math.cos(half)*r,opening=2*r*Math.sin(half)
  f.aperture({x,width:opening,base:y,top:t})
  const turn=(profile,c)=>revolve(f,c,profile,{x,z,start:-half,angle:half*2,steps:36,caps:true})
  turn([[y-1.23,-z+.02],[y-1.204,-z+.139],[y-1.157,-z+.139],[y-1.12,-z+.211],
    [y-1.025,.66*r],[y-.881,.842*r],[y-.714,.952*r],[y-.553,r],
    [y-.527,r+.041],[y-.489,r+.041],[y-.454,r],[y-.432,r],[y-.409,r+.022],
    [y-.114,r+.022],[y-.07,r+.076],[y-.021,r+.076],[y,r]],dress)
  sweep(f,bed,[[x,y-1.37,0],[x,y-1.24,.136],[x,y-1.15,.25],[x,y-1.03,r*.66+z],
    [x,y-.871,r*.845+z],[x,y-.674,r*.984+z],[x,y-.47,r+.043+z]],
    [[-.094,-.031],[-.094,.021],[-.066,.049],[.066,.049],[.094,.021],[.094,-.031]],{up:[0,0,1],closed:true})
  f.ball(x,y-.282,z+r+.068,.119,.182,.071,dress)
  for(const k of sides)rosette(f,{x:x+k*.146,y:y-.156,z:z+r+.034,size:.126,colour:bed})
  bowLights(f,x,z,r,half,y,t)
  turn([[t,r],[t+.062,r+.05],[t+.092,r+.05],[t+.106,r+.02],[t+.143,r+.094],[t+.19,r+.094],[t+.23,r+.016]],dress)
  turn([[t+.23,r+.076],[t+.27,r+.08],[t+.335,r*.78],[t+.41,-z+.01]],lead)
  for(const k of sides)lights(f,'flank-'+k,x+k*(opening/2+.38),.66,y,t-.22,1,{rail:y+.61*(t-y),hood:true})
}

export function casementStays(f,x,b,w){
  for(const k of sides){
    const y=b+.223,z=.102,u=x+k*(w/2-.049)
    ironBar(f,[[u-k*.213,y,-.088],[u-k*.213,y,z],[u,y,z]],{up:[0,1,0]})
    scroll(f,{x:u,y:y+.041,z,radius:.045,start:-pi/2,hand:k,width:.014,depth:.018})
  }
}
