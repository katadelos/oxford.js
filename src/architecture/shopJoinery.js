import * as T from 'three'
import {reliefColour} from './materials.js'
import {mouldings} from './nearby.js'
import {section} from './profiles.js'
import {sides,gilt} from './range.js'
import {revolve,samples,sweep} from './geometry/surfaces.js'
import {retain} from '../core/placement.js'

// Sweep the sill around the horizontal plan of the plate, left to right
// from the pavement. Its profile is [height, outward projection] in metres.
export function caseMoulding(f){
  const quad=mouldings(f,48)
  const upright=([x,z,y])=>[x,y,z]
  return (tint,path,profile)=>{
    const colour=reliefColour(tint,'paint')
    section(path,profile.map(([y,z])=>[z,y]),(a,b,c,d)=>
      quad(colour,upright(a),upright(b),upright(c),upright(d)))
  }
}

// The rolled lip is above the wood, clear of the stock. The bracket
// carries the board at the front as well as bearing on the wall plate.
export function shelfFittings(f,guard){
  const brass=reliefColour('#b29057','brass'),metal=reliefColour('#806241','brass')
  const quad=mouldings(f,48)
  const shelf=retain(f,'display-shelves')
  const bead=samples(8,t=>[.006*Math.cos(t*2*Math.PI),.006*Math.sin(t*2*Math.PI)],true)
  return (centre,width,y,upper)=>{
    const sections=Math.max(1,Math.ceil((width-.152)/1.16))
    const a=centre-width/2+.031,b=centre+width/2-.031
    shelf.box(centre,y,.353,width-.062,.045,.42,{role:'wood',tint:'#5f3f29'})
    shelf.box(centre,y,.565,width-.062,.02,.023,{role:'brass',tint:'#a38657'})
    section([[a,y],[b,y]],[[-.022,.556],[-.022,.566],[-.014,.57],[-.013,.577],
      [.013,.577],[.014,.57],[.021,.568],[.025,.574],[.029,.574],[.03,.564],[.022,.559]],
      (...p)=>quad(brass,...p))
    if(guard&&width>.32){
      // The narrow gallery rail returns into the board. Both ends
      // are clear of the glass and its upright glazing beads.
      const rise=upper?.079:.094
      sweep(f,brass,[[a+.023,y+rise,.567],[b-.023,y+rise,.567]],bead,
        {closed:true,smooth:true,range:48})
      for(let j=0;j<=sections;j++){
        const x=a+.023+(b-a-.046)*j/sections
        revolve(f,brass,[[y+.012,.014],[y+.031,.014],[y+.036,.009],
          [y+rise-.012,.006],[y+rise,.012],[y+rise+.009,.009],[y+rise+.011,.003]],
          {x,z:.567,steps:10,range:48,caps:true})
      }
    }
    if(!upper)return
    for(let k=0;k<=sections;k++){
      const x=centre+(width-.152)*(k/sections-.5)
      // Short angle brackets pass the gap to the case back. Keep
      // these with the board on touch as well as on desktop.
      const finish={role:'brass',tint:'#a38657'}
      shelf.box(x,y-.082,.136,.036,.131,.017,finish)
      shelf.box(x,y-.032,.29,.027,.02,.318,finish)
      shelf.beam(x,y-.137,.141,x,y-.035,.338,.015,finish)
      const scroll=samples(12,t=>{
        const a=Math.PI*(2.5-t*1.52),r=.016+.014*t
        return [x,y-.072+r*Math.cos(a),.216+r*Math.sin(a)]
      })
      sweep(f,metal,[...scroll,[x,y-.069,.285],[x,y-.046,.414],[x,y-.041,.471]],bead,
        {closed:true,smooth:true,range:48,up:[1,0,0]})
    }
  }
}

// An inferred display lining where the trade is unknown. Set a shorter
// riser against the closed pier, keeping the view through the splayed
// return clear. The cloth hangs behind the shelves, inside the case.
export function caseLining(f,x,span,lights,left,right,style){
  if(span<.45)return
  const draw=mouldings(f,95),a=x-span/2+.054,b=x+span/2-.054
  const stain=new T.Color(style==='oak'?'#694529':'#644831')
  const shadow=stain.clone().multiplyScalar(.39),edge=new T.Color('#ab8b5b')
  const linen=new T.Color(style==='iron'?'#948978':style==='oak'?'#b69c77':'#b6a888')
  const fold=linen.clone().multiplyScalar(.58)
  function step(l,r,y,z,h){
    const d=.212
    draw(stain,[l,y-h,z],[r,y-h,z],[r,y,z],[l,y,z])
    draw(edge,[l,y,z],[r,y,z],[r,y,d],[l,y,d])
    for(const u of [l,r])draw(shadow,[u,y-h,d],[u,y-h,z],[u,y,z],[u,y,d])
  }
  // The upper and lower pegs sit at the ends of a continuous brass
  // rail. Between the pegs the linen sags slightly under its own weight.
  const rail=span<2?.92:1.31
  const length=b-a,full=left&&right
  if(full||lights>2){
    // Long cases take a panelled back. Line its stiles up behind the
    // uprights and keep the upper shelf clear of the returns.
    for(let i=0;i<lights;i++){
      const l=a+length*i/lights,r=a+length*(i+1)/lights
      draw(stain,[l,.65,.154],[r,.65,.154],[r,1.48,.154],[l,1.48,.154])
      draw(shadow,[l+.054,.76,.157],[r-.054,.76,.157],[r-.054,1.41,.157],[l+.054,1.41,.157])
    }
    step(a+.08,b-.08,1.49,.365,.056)
  }else{
    const folds=Math.max(3,Math.round(length/.154))
    for(let j=0;j<2*folds;j++){
      function point(i,upper){
        const t=i/(2*folds),crest=i%2,hang=Math.sin(t*Math.PI)
        return [a+length*t,upper?rail-.026*hang:.651,
          .151+crest*(.028+.013*Math.sin(i*1.17))+(upper?0:.014*hang)]
      }
      draw(j%2?linen:fold,point(j,false),point(j+1,false),point(j+1,true),point(j,true))
    }
    f.box(x,rail,.18,length,.028,.042,{ornament:'#a68750'})
  }
  for(const u of [a,b])f.box(u,1.591,.163,.047,1.912,.053,{inset:'#70543b'})
  step(a,b,.728,.544,.085)
  const width=length*(full?.61:lights<=2?.53:.67)
  const start=full?x-width/2:left?b-width:a
  step(start,start+width,.872,.445,.144)
  if(length>1.75)step(start+.16*width,start+.84*width,.986,.354,.114)
  // The head returns to the lining, darkening the strip just under the
  // transom. Its front edge remains behind the rebate of the glass.
  draw(shadow,[a,2.526,.136],[b,2.526,.136],[b,2.526,.531],[a,2.526,.531])
}

// Shop-scale details follow the close views of Morton's and Frank East's
// in Oxford History, Cornmarket 43 and 62–65. Profiles, tile patterns,
// gilding and the choice of painted colours are interpretations.
export function shopJoinery(f,w,entries,{tint,style='paint',arched,shuttered}){
  const quad=mouldings(f,48)
  const stone=style==='stone',iron=style==='iron',oak=style==='oak'
  const paint=reliefColour(tint,iron?'iron':oak?'wood':'paint')
  const base=stone?reliefColour('#d1bda0','ashlar'):paint
  const bevel=reliefColour(base).lerp(new T.Color('#e2c397'),stone?.38:.093)
  const rebate=reliefColour(paint).multiplyScalar(.36)
  const brass=reliefColour(oak||iron?'#b38950':'#856d49','brass')
  const line=stone?bevel:reliefColour(gilt,'brass')
  const tile=reliefColour(stone?'#b7a999':'#d4c39e','tile')
  function strip(c,l,b,r,t,z){
    quad(c,[l,b,z],[r,b,z],[r,t,z],[l,t,z])
  }
  function fillet(c,l,b,r,t,z,width){
    const a=width/2/Math.hypot(t-b,r-l),x=(t-b)*a,y=(l-r)*a
    quad(c,[l+x,b+y,z],[r+x,t+y,z],[r-x,t-y,z],[l-x,b-y,z])
  }
  function mould(c,path,profile){
    section(path,profile,(...points)=>quad(c,...points))
  }
  // Cyma under the lead cap. The fascia and the fine rule are set
  // back from the projecting ends so a blind can roll below them.
  const left=-w/2+.032,right=-left
  mould(base,[[left,3.505],[right,3.505]],
    [[0,.742],[.025,.803],[.049,.809],[.076,.846],[.089,.897],[.145,.903]])
  mould(bevel,[[left,3.59],[right,3.59]],
    [[0,.896],[.002,.91],[.009,.914],[.017,.912],[.023,.904],[.023,.89]])
  for(const y of [3.024,3.472])strip(line,left,y-.006,right,y+.006,.752)

  for(const k of sides){
    const u=k*(w/2-.135)
    // A tapered console above each pilaster, with a chamfered throat
    // and a raised patera. Cut the two cheeks back to the fascia plane.
    const profile=stone?[[2.91,.751],[3.26,.846],[3.61,.89]]:
      [[2.916,.749],[2.954,.801],[2.99,.814],[3.018,.811],[3.05,.797],[3.082,.792],
       [3.115,.801],[3.172,.846],[3.238,.896],[3.286,.92],[3.329,.935],[3.383,.942],
       [3.424,.934],[3.461,.913],[3.521,.872],[3.589,.859]]
    let last
    for(const [y,z] of profile){
      if(last){
        const [b,d]=last,l=u-.111,r=u+.111
        quad(z>d?base:bevel,[l,b,d],[r,b,d],[r,y,z],[l,y,z])
        for(const k of sides){
          const x=u+k*.111
          quad(base,[x,b,.742],[x,b,d],[x,y,z],[x,y,.742])
          quad(bevel,[x,b,d],[x-k*.011,b,d+.009],[x-k*.011,y,z+.009],[x,y,z])
          quad(base,[x-k*.011,b,d+.009],[x-k*.029,b,d],[x-k*.029,y,z],[x-k*.011,y,z+.009])
        }
      }
      last=[y,z]
    }
    if(oak||iron){
      // Sunken rosette with eight facets cut about a brass centre.
      const y=3.35,z=.943
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,b=a+Math.PI/4
        quad(i%2?bevel:brass,[u+.073*Math.cos(a),y+.073*Math.sin(a),z],
          [u+.073*Math.cos(b),y+.073*Math.sin(b),z],
          [u+.019*Math.cos(b),y+.019*Math.sin(b),z+.037],
          [u+.019*Math.cos(a),y+.019*Math.sin(a),z+.037])
      }
    }else if(!stone){
      const y=3.346,z=.942
      for(const j of sides)quad(j>0?line:brass,[u-.062,y,z],[u,y+j*.062,z],[u+.062,y,z],[u,y,z+.026])
    }
    if(iron){
      // The cast shaft narrows between its collars.
      mould(base,[[u,.49],[u,2.78]],[[-.092,.665],[-.057,.71],[0,.734],[.057,.71],[.092,.665]])
      strip(brass,u-.012,.492,u+.012,2.78,.735)
    }else{
      const grooves=oak?3:2
      for(let j=0;j<grooves;j++){
        const x=u+(j-(grooves-1)/2)*.059
        mould(bevel,[[x,.56],[x,2.7]],[[-.025,.677],[-.023,.698],[-.019,.704],
          [-.013,.706],[-.009,.693],[0,.688],[.009,.693],[.013,.706],[.019,.704],[.023,.698],[.025,.677]])
        strip(stone?base:oak?brass:rebate,x-.007,.576,x+.007,2.68,.694)
      }
    }
    for(const y of [.477,2.809]){
      mould(iron?brass:bevel,[[u-.129,y],[u+.129,y]],
        [[-.017,.736],[-.016,.75],[-.009,.759],[.002,.762],[.011,.758],[.016,.731]])
      strip(rebate,u-.126,y-.044,u+.126,y-.018,.746)
    }
  }

  // Encaustic entrance tiles laid above the stone step. Keep these in
  // the sill datum so the door leaf clears their surface as it opens.
  const red=reliefColour('#994b35','tile'),slate=reliefColour('#3d403a','tile')
  for(const entry of entries){
    const y=.095
    for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
      const x=entry+i*.14,z=.274+j*.14,r=.068
      quad((i+j)%2?slate:tile,[x-r,y,z],[x,y,z+r],[x+r,y,z],[x,y,z-r])
      if(j&&i<3)quad((i+j)%2?tile:red,[x+.002,y,z-.07],[x+.07,y,z-.002],[x+.138,y,z-.07],[x+.07,y,z-.138])
    }
    for(const z of [.186,.642])for(const d of [-1,1])
      for(const [l,r,c] of [[.007,.013,tile],[.003,.007,slate],[0,.003,red]])
        quad(c,[entry-.507,y,z+l*d],[entry-.507,y,z+r*d],
          [entry+.507,y,z+r*d],[entry+.507,y,z+l*d])
  }

  return (x,width,n,transom)=>{
    const a=x-width/2,b=x+width/2
    if(shuttered){
      const boards=Math.ceil(width/.159)
      for(let j=1;j<boards;j++){
        const u=a+j*width/boards
        strip(rebate,u-.007,.63,u+.007,2.54,.469)
        strip(bevel,u+.007,.63,u+.014,2.54,.47)
      }
      for(const y of [1.04,2.18]){
        strip(base,a,y-.063,b,y+.063,.483)
        quad(bevel,[a,y+.063,.483],[b,y+.063,.483],[b,y+.063,.46],[a,y+.063,.46])
        quad(rebate,[a,y-.063,.483],[b,y-.063,.483],[b,y-.063,.46],[a,y-.063,.46])
      }
    }
    const pitch=width/n
    // Sloping weathered sill, drip and fillet over the raised panels.
    mould(paint,[[a,.5],[b,.5]],[[0,.614],[.008,.635],[.024,.649],[.029,.659],
      [.03,.687],[.046,.687],[.046,.694],[.066,.706],[.088,.706],[.099,.695],
      [.142,.63],[.16,.63],[.166,.609]])
    strip(oak?line:bevel,a,.571,b,.583,.707)
    if(!arched)mould(paint,[[a,transom],[b,transom]],
      [[-.063,.608],[-.055,.626],[-.053,.65],[-.031,.674],[-.017,.68],[.016,.68],
       [.024,.673],[.04,.674],[.056,.618],[.056,.608]])
    for(let i=0;i<=n;i++){
      const x=a+i*pitch,r=i===0||i===n?.037:iron?.022:.029
      const head=arched?2.294:2.527
      // The removable glazing beads bear on the plate. The strip
      // between them projects past the face of the square timber.
      for(const k of sides){
        if(k===1&&!i||k===-1&&i===n)continue
        mould(iron?brass:bevel,[[x,.645],[x,head]],
          [[r+.012,.609],[r+.01,.621],[r+.004,.626],[r,.641],[r-.003,.657],
           [r-.009,.661],[r-.014,.658],[r-.014,.654]].map(([a,b])=>[k*a,b]))
      }
      mould(iron?brass:bevel,[[x,.645],[x,head]],
        [[-.012,.653],[-.009,.665],[0,.669],[.009,.665],[.012,.653]])
    }
    for(let i=0;i<n;i++){
      const l=a+i*pitch+.06,r=l+pitch-.12
      if(r-l>.21){
        // Close the mitres between the rails and stiles with one ring.
        const rim=(d,z)=>[[l+d,.177+d,z],[r-d,.177+d,z],[r-d,.47-d,z],[l+d,.47-d,z]]
        let edge=rim(-.022,.614)
        for(const [d,z,c] of [[-.021,.634,paint],[-.009,.637,bevel],[-.004,.646,base],
          [.005,.649,iron?brass:bevel],[.017,.629,paint],[.031,.623,rebate],[.036,.614,bevel]]){
          const ring=rim(d,z)
          for(let j=0;j<4;j++){
            const k=(j+1)%4
            quad(c,edge[j],edge[k],ring[k],ring[j])
          }
          edge=ring
        }
        if(!stone&&r-l>.74&&i===Math.floor(n/2)){
          const x=(l+r)/2
          strip(rebate,x-.169,.261,x+.169,.387,.616)
          for(let j=-4;j<=4;j++){
            const v=x+j*.035
            mould(oak?brass:bevel,[[v,.27],[v,.378]],[[-.01,.614],[-.006,.626],[.006,.626],[.01,.614]])
          }
          for(const y of [.267,.381])mould(brass,[[x-.169,y],[x+.169,y]],
            [[-.007,.615],[-.006,.629],[.006,.629],[.007,.615]])
        }
      }
      if(arched)continue
      // Small panes above the plate. Separate the painted transom cap
      // from the fine metal cames that retain the coloured border.
      const lo=transom+.042,hi=2.88,u=a+i*pitch
      strip(iron||oak?brass:bevel,u,transom-.007,u+pitch,transom+.007,.672)
      const count=Math.max(2,Math.round(pitch/(iron?.43:.315)))
      for(let j=0;j<count;j++){
        const v=u+pitch*j/count
        if(j)strip(iron?brass:base,v-.011,lo,v+.011,hi,.622)
        if(iron||oak){
          const span=pitch/count
          fillet(brass,v,lo,v+span/2,hi,.621,.015)
          fillet(brass,v+span/2,hi,v+span,lo,.621,.015)
        }
      }
      if(!iron&&!oak)strip(brass,u,hi-.083,u+pitch,hi-.067,.623)
    }
  }
}
