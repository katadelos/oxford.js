import {Color} from 'three'
import {section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace,insetContour} from '../../architecture/stoneTrace.js'
import {hoodMould} from '../../architecture/hood.js'
import {material} from '../../architecture/materials.js'
import {cuspedHead} from '../../architecture/gothic/traceryLayout.js'
import {diamondQuarries} from '../../architecture/craft/leaded.js'
import {sides} from '../../architecture/range.js'

const ash=new Color('#cbbb9d'),cut=new Color('#a9987e'),roll=new Color('#ddceaf')
const iron=new Color('#242425'),glass=material('glass','#495a60')

// Strike the arc of a signed radius on the perpendicular bisector of
// the chord. Positive is anticlockwise. Tessellate only after setting out
// the compass centres. Keep the ends exact at the common cusp.
function compass(x,y,...arcs){
  const path=[[x,y]]
  for(const [u,v,r] of arcs){
    const dx=u-x,dy=v-y,d=Math.hypot(dx,dy)
    if(d>2*Math.abs(r)+1e-8)throw Error('Short compass radius '+r+' at '+x+','+y)
    const t=Math.sign(r)*Math.sqrt(Math.max(0,(r/d)**2-.25))
    const a=(x+u)/2-dy*t,b=(y+v)/2+dx*t
    const start=Math.atan2(y-b,x-a),sweep=2*Math.asin(Math.max(-1,Math.min(1,d/(2*r))))
    const n=Math.max(3,Math.ceil(Math.abs(sweep)*(Math.abs(r)>80?21:4.5)))
    for(let i=1;i<n;i++){
      const angle=start+sweep*i/n
      path.push([a+Math.abs(r)*Math.cos(angle),b+Math.abs(r)*Math.sin(angle)])
    }
    path.push([u,v])
    x=u;y=v
  }
  return path
}

function reflected(half){
  return [...half,...half.slice(1,-1).reverse().map(([a,b])=>[-a,b])]
}

// Geograph 7936554 and north elevation detail. Set out one three-light
// arch on the seven-light grid. The outer arc belongs to both the arch
// and the enclosing hood. The inner arc continues the thick mullion.
// All dimensions below are compass units, 80 to the light centre.
function north(f,x,b,r,top){
  const scale=r/280,rise=364,base=top-rise*scale
  const draw=mouldings(f,470),trace=stoneTrace(draw)
  const at=(path,k)=>path.map(([u,v])=>[x+k*u*scale,base+v*scale])
  const radius=(280**2+rise**2)/560
  const limit=h=>280-radius+Math.sqrt(radius**2-h*h)
  const outer=compass(280,0,[0,rise,radius])
  const peak=275,span=limit(peak)-40
  const inner=(span**2+peak**2)/(2*span)
  const side=h=>40+inner-Math.sqrt(inner**2-h*h)
  const sill=(b-base)/scale
  f.box(x,(top+b)/2,-.142,r*2,top-b,.018,glass)
  const bars=mouldings(f,100)
  for(const k of sides){
    trace.plane(cut,0,at([...outer,[280,rise]],k))
    const frame=at([[280,sill],...outer],k)
    // One recessed splay and a narrow projecting weathering. The drip
    // follows the same centre as the outer order and stops at the spring.
    const sweep=(path,p)=>{
      if(k===1)section([...path,...path.slice(0,-1).reverse().map(([a,c])=>[2*x-a,c])],
        p.map(([d,z])=>[-d,z]),(...q)=>draw(ash,...q))
    }
    sweep(frame,[[-.048,-.133],[-.048,-.085],[-.021,-.065],[.008,.012],[.117,.087],[.14,.086],[.14,-.01]])
    sweep(frame.slice(1),[[.136,-.008],[.136,.123],[.169,.164],[.205,.153],[.24,-.01]])
    // Each dividing bar is swept once. The smaller cusps die back
    // below the roll of the parent branch.
    function rib(w,path){
      const t=w*scale/2,z=.012+w*.006
      section(at(path,k),[[-t,-.133],[-t,z-.05],[-t*.68,z-.018],[-t*.31,z],[t*.31,z],
        [t*.68,z-.018],[t,z-.05],[t,-.133]],(...q)=>draw(ash,...q))
    }
    const branch=(w,...a)=>rib(w,compass(...a))
    const root=compass(40,0,[limit(peak),peak,-inner])
    rib(16,[[40,sill],[40,0]])
    rib(10,root)
    for(const u of [120,200])rib(11,[[u,sill],[u,0]])
    // Two lobes on the shoulders of the three lights. The foot of
    // each lobe is the fork of a mullion.
    for(const j of sides){
      const u=160+40*j
      const leaf=(w,...a)=>rib(w,compass(...a).map(([a,c])=>[u+j*a,c]))
      leaf(8,0,0,[17,23,-33],[38,54,40],[19,85,35],[0,103,-73])
      leaf(8,0,0,[-15,21,29],[-40,50,-40],[-26,80,-35],[0,103,54])
      leaf(5,38,54,[23,45,-17])
      leaf(5,-40,50,[-24,42,18])
      leaf(5,17,23,[9,23,11])
      leaf(6,38,54,[80,0,60])
      leaf(7,0,103,[-11,138,-24],[19,149,-27])
      leaf(6,0,103,[80,0,-131])
      leaf(7,-40,50,[-29,77,-32],[-14,96,28],[-13,124,25],[-40,166,-136])
      leaf(4,-14,96,[-25,87,-14])
    }
    // Pendant pair above the lozenge. The fork rises to the underside
    // of the main arch, leaving a small diamond of glass at the summit.
    branch(7,side(155),155,[160,166,48],[limit(155),155,48])
    branch(8,160,166,[side(244),244,92])
    branch(8,160,166,[limit(244),244,-92])
    for(const j of sides){
      const lobe=(w,...a)=>rib(w,compass(...a).map(([a,c])=>[160+j*a,c]))
      lobe(5,0,166,[23,149,24],[42,141,-28])
      lobe(4,23,149,[30,154,-8])
    }
    // Centre light, heart, spreading leaves and crown.
    branch(8,40,0,[0,50,-61])
    if(k===1)rib(8,[[0,50],[0,76]])
    branch(6,0,50,[side(115),115,53])
    branch(4,side(71),71,[23,67,-22])
    branch(8,0,76,[38,112,-72],[side(155),155,59])
    branch(8,side(155),155,[42,201,53],[0,237,-48])
    branch(7,side(155),155,[0,237,59])
    branch(5,42,201,[22,214,-21])
    branch(8,0,237,[75,251,-85],[side(244),244,77])
    branch(4,side(244),244,[116,246,-28],[99,248,11],[87,249,-9])
    if(k===1)rib(8,[[0,237],[0,264]])
    branch(8,0,264,[41,298,-132],[0,364,47])
    branch(7,41,298,[limit(301),301,-64])
    branch(5,41,298,[24,293,-18],[0,264,42])
    // Diamond quarries are clipped to the intrados at every level.
    for(let h=sill;h<rise;h+=31){
      const a=h<0?280:limit(h)
      for(let u=0;u<a;u+=21)for(const sign of sides){
        const v=h+sign*31
        if(v<sill||v>rise)continue
        const d=v<0?280:limit(v)
        if(u+21>d)continue
        const A=x+k*u*scale,B=x+k*(u+21)*scale,C=base+h*scale,D=base+v*scale
        bars(iron,[A,C,-.12],[B,D,-.12],[B,D+.016,-.12],[A,C+.016,-.12])
      }
    }
    for(let h=sill+76;h<rise;h+=81){
      const u=x+k*(h<0?280:limit(h))*scale,v=base+h*scale
      bars(iron,[x,v,-.11],[u,v,-.11],[u,v+.033,-.11],[x,v+.033,-.11])
    }
  }
}

// POX0440514: cinquefoils under the transom and at the heads of
// the tall south lights. The point at which two lobes meet must belong
// to the daylight cut itself, including on the very short upper tier.
function trefoil(x,b,r,top,rise,n=3){
  const h=Math.min(rise,1.55*r,(top-b)*.81)
  return [[x-r,b],...cuspedHead(x,top-h,r,h,n),[x+r,b]]
}

// North chapel, Street View M7HZPfp-WqDv8aHVj_UCzg (Apr 2025).
// Paired pointed lozenges between the three main lights, an eye
// above them and two small leaves at the springing. The same form
// on the transept flanks is an inference (NHLE 1053046).
function lozenges(holes,x,y,r,h){
  for(const k of sides){
    const pane=compass(.335,.072,[.588,.325,-.563],[.36,.612,.342],
      [.09,.398,.331],[.335,.072,-.649]).slice(0,-1)
    holes.push(pane.map(([a,c])=>[x+k*a*r,y+c*h]))
    const side=compass(.719,.27,[.952,.056,.383],[.757,.445,1.104],[.719,.27,-.254]).slice(0,-1)
    holes.push(side.map(([a,c])=>[x+k*a*r,y+c*h]))
  }
  const eye=compass(0,.925,[.272,.676,-.847],[0,.491,-.36])
  holes.push(reflected(eye).map(([a,c])=>[x+a*r,y+c*h]))
}

function leading(f,x,b,w,h,diamond){
  const draw=mouldings(f,75),r=w/2
  function bar(u,v,a,c,t){
    draw(iron,[x+u,b+v,-.118],[x+a,b+c,-.118],[x+a,b+c+t,-.118],[x+u,b+v+t,-.118])
  }
  if(!diamond)for(let y=.32;y<h;y+=.32)bar(-r,y,r,y,.011)
  for(let y=.78;y<h;y+=.82)bar(-r,y,r,y,.038)
}

// POX0440514 (south), Geograph 7936553 (west). The latter has six
// shafts of glass below the two branches and three tiers of narrow panels.
// The south centre rises clear of two much wider subsidiary heads.
// Taper the shoulders into the two outer arcs rather than laying a
// branch across the glass of an adjoining light.
function southPanels(holes,x,y,r,h){
  const v=(a,c)=>[x+a*r,y+c*h]
  for(const k of sides){
    const slot=compass(.55,.014,[.565,.284,-2.04],[.61,.383,-.18],
      [.701,.214,-.238],[.715,.014,-1.749])
    // Two parallel panels set back from the branch, with a pointed
    // lozenge in the fork above them.
    for(const shift of [-.112,.111])
      holes.push(slot.map(([a,b])=>v(k*(a+shift-.019),b)))
    const fork=compass(.59,.389,[.688,.472,.157],[.59,.583,.169],[.486,.477,.14],[.59,.389,.139])
    holes.push(fork.slice(0,-1).map(([a,b])=>v(k*a,b)))
    const side=compass(.869,.007,[.96,.011,.12],[.885,.341,.98],[.869,.007,-1.77])
    holes.push(side.slice(0,-1).map(([a,b])=>v(k*a,b)))
    // Leave stone under the primary roll at the fork.
    const branch=compass(.282,.01,[.378,.522,-1.49],[.408,.578,-.43],[.371,.01,2.813])
    holes.push(branch.map(([a,b])=>v(k*a,b)))
    const crown=compass(.043,.501,[.191,.495,1.863],[.202,.777,2.183],[.04,.916,1.655])
    holes.push(crown.map(([a,b])=>v(k*a,b)))
  }
  holes.push(trefoil(x,y+.019,r*.153,y+h*.428,.242))
}

function panels(holes,x,y,r,h,count,west){
  const dx=r*2/count
  for(let i=0;i<count;i++){
    const u=(i+.5)*dx-r
    const radius=(h*h+r*r)/(2*r)
    const height=t=>Math.sqrt(Math.max(0,radius**2-(r*t+radius-r)**2))
    if(!west){
      for(const k of sides){
        const c=u+k*dx*.25,w=dx*.201
        const crown=y+height(Math.abs(c)/r)-.064
        const flank=y+height((Math.abs(c)+w)/r)-.066
        const peak=Math.min(crown,flank+w*1.47)
        if(peak>y+.098)holes.push(trefoil(x+c,y,w,peak,Math.min(.237,peak-y)))
      }
      continue
    }
    const split=y+Math.min(h*(Math.abs(u)<r*.34?.46:.33),height((Math.abs(u)+dx*.48)/r)*.58)
    for(const k of sides){
      const c=x+u+k*dx*.25
      if(split-y>.27)holes.push(trefoil(c,y,dx*.204,split-.055,dx*.22))
      const start=split-y>.27?split:y
      const n=2
      for(let j=0;j<n;j++){
        const a=c+((j+.5)/n-.5)*dx*.46
        const peak=y+height((Math.abs(a)+dx*.23/n)/r)-.08
        if(peak>start+.16)holes.push(trefoil(a,start,dx*.185/n,peak,Math.min(.16,(peak-start)*.5)))
      }
    }
  }
}

export function churchLight(f,id,x,b,width,height,lights,rise,design='panel'){
  f.opening({id,kind:'tracery',x,y:b+height/2,width,height,lights,rise,bars:0,glass},()=>{
    const top=b+height,spring=top-rise,r=width/2
    if(design==='north')return north(f,x,b,r,top)
    const draw=mouldings(f,440),trace=stoneTrace(draw),holes=[]
    const radius=(r*r+rise*rise)/(2*r)
    const arc=compass(0,top,[r,spring,-radius])
    const head=[...arc.slice(1).reverse().map(([u,v])=>[x-u,v]),...arc.map(([u,v])=>[x+u,v])]
    const outline=[[x-r,b],...head,[x+r,b]]
    for(const k of sides)trace.plane(cut,0,[...arc.map(([u,v])=>[x+k*u,v]),[x+k*r,top]])
    const edge=Math.min(.09,width*.048),R=r-edge
    const step=2*R/lights
    for(let i=1;i<lights;i++){
      const u=x-R+i*step,t=Math.min(.037,.05*step)
      section([[u,b],[u,spring-.12]],[[t,.002],[t,.1],[t*.6,.142],[-t*.6,.142],[-t,.1],[-t,.002]],(...p)=>draw(ash,...p))
    }
    const west=design==='west',south=design==='south',flowing=design==='flowing'
    const y=spring
    const low=b+edge
    const transom=south?b+height*.328:0
    for(let i=0;i<lights;i++){
      const u=x+(i-(lights-1)/2)*step,w=step-Math.min(.108,step*.15)
      if(south){
        holes.push(trefoil(u,low,w/2,transom-.082,.517,5))
        leading(f,u,low,w,transom-low-.49,true)
      }
      const base=south?transom+.082:low
      const cap=lights===1?top-edge:flowing?y+rise*(i===1?.34:.227):y-.058
      const depth=lights===1?rise:flowing?Math.min(.647,step*.78):Math.min(.61,step*.65)
      if(lights===1){
        const d=cap-spring,a=w/2
        const side=compass(0,cap,[a,spring,-(a*a+d*d)/(2*a)])
        holes.push([[x-a,base],...side.slice(1).reverse().map(([q,v])=>[x-q,v]),
          ...side.map(([q,v])=>[x+q,v]),[x+a,base]])
      }else holes.push(trefoil(u,base,w/2,cap,depth,south?5:3))
      leading(f,u,base,w,cap-depth-base,width>2)
    }
    if(lights>1){
      if(flowing)lozenges(holes,x,y,R,rise)
      else if(south)southPanels(holes,x,y,R,rise)
      else panels(holes,x,y,R,rise,lights,west)
    }
    trace.plane(ash,.058,outline,holes)
    for(const hole of holes){
      // Projecting roll, undercut hollow, quirk and inner chamfer.
      // Reduce the fillet width in the tight returning cusps.
      const large=hole[0][1]===low||south&&hole[0][1]===transom+.082
      const bevel=large?Math.min(.042,step*.068):flowing?.016:south?.015:.009
      const back=insetContour(hole,bevel)
      if(width>2)diamondQuarries(f,back,{z:-.118,pitch:.239,range:84})
      const profile=large?
        [[.27,.09],[.49,.065],[.39,.011],[.78,-.022],[1,-.075],[1,-.133]]:
        [[.27,.071],[.69,.017],[1,-.133]]
      let prev=hole,z=.058
      for(const [t,d] of profile){
        const next=hole.map(([u,v],i)=>[u+t*(back[i][0]-u),v+t*(back[i][1]-v)])
        trace.bevel(d<0?cut:d>.07?roll:ash,prev,z,next,d)
        prev=next;z=d
      }
    }
    if(west||south){
      // Main branches spring from the two stronger mullions flanking
      // the high central panels. The ends die into the arch reveal.
      for(const k of sides){
        const u=step*(west?1:.5),v=west?r*.64:r*.471
        const h=Math.sqrt(radius**2-(v+radius-r)**2)
        const path=compass(u,0,[v,h,-((v-u)**2+h*h)/(2*(v-u))])
        const rail=path.map(([a,c])=>[x+k*a,spring+c])
        rail.unshift([x+k*u,b])
        section(rail,[[-.067,.056],[-.048,.154],[0,.178],[.048,.154],[.067,.056]],(...p)=>draw(ash,...p))
      }
    }
    f.box(x,b+height/2,-.142,width,height,.018,glass)
    section(outline,[[0,.002],[.04,.104],[.071,.117],[.093,.101],[.12,.026],[.16,.029],[.19,.105],[.225,.102],[.26,-.01]],
      (...p)=>draw(ash,...p))
    hoodMould(f,{x,spring,radius:r+.23,rise:rise+.23,pointed:true,drop:.13,thickness:.115,colour:'#cdbb99'})
    f.box(x,b-.066,.042,width+.36,.143,.31,'#cebd9e',0,0,.16)
    if(south)f.box(x,transom,.069,width,.114,.181,'#cdbd9d')
  })
}
