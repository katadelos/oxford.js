// The fittings are a reconstruction. Compare the panelled front,
// mahogany top, turned supports and mirrors of the Paul Pry, Worcester
// (1901, NHLE 1390183). Keep the Oxford bar on its short straight run.
// No maker's mark, price card or particular spirit brand is known.
import {face,pi,sides} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {mouldings} from '../../architecture/nearby.js'
import {profile,runMoulding} from '../../architecture/geometry/moulding.js'
import {revolve,samples,sweep} from '../../architecture/geometry/surfaces.js'
import {tankard} from '../../architecture/innFittings.js'
import {aleGlass,whisky,syphon,bottle} from '../../architecture/barStock.js'

export const brass=material('brass','#d8a654'),old=material('brass','#ad763f')
export const elm=material('wood','#aa7043'),nut=material('wood','#79412a'),ebony=material('wood','#42271d')
export const steel=material('iron','#a19e8d'),black=material('iron','#2f302f')
const cream=material('paint','#edddad'),jade=material('paint','#285448')
export function finish(c){
  if(c.role==='brass')return reliefColour(c.tint,'polishedBrass')
  if(c.role==='wood'||c.role==='paint')return reliefColour(c.tint,'glaze')
  return reliefColour(c)
}
const tube=samples(10,t=>[Math.sin(2*pi*t),Math.cos(2*pi*t)],true)
export function pipe(f,points,r,colour=brass,up=[0,1,0]){
  sweep(f,finish(colour),points,tube,{scale:()=>r,up,closed:true,caps:true,range:95})
}
export function turned(f,x,y,z,colour,trace,n=16){
  revolve(f,finish(colour),trace.map(([h,r])=>[y+h,r]),{x,z,steps:n,caps:true,range:95})
}

// Run the same bead across the head and down each stile, with a mitre
// at each turn. First section coordinate is outwards from the field.
export function frame(f,x,y,z,w,h,colour=elm,r=.018){
  const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2
  runMoulding(f,{path:[[a,u,z],[b,u,z],[b,v,z],[a,v,z]],loop:true,plane:'elevation',colour:finish(colour),
    section:[[0,-.003],[0,.003],[.28*r,.65*r],[.43*r,.65*r],[.56*r,.85*r],
      [.84*r,.85*r],[r,.63*r],[r,-.003]]})
}
export function edge(f,x,y,z,w,colour=elm){
  runMoulding(f,{path:[[x-w/2,y,z],[x+w/2,y,z]],colour:finish(colour),
    section:profile(-.004,0).projection(.011).ovolo(.012,.012).fillet(.004)
      .astragal(.006).weather(.019,.011).points})
}

// Silvered glass under the cut lines. The grey ground keeps the pump
// silhouettes readable between glints in the actual front sheet.
export function silver(f,x,y,z,w,h){
  const p=face(f,x,z)
  const d=mouldings(p,95),a=w/2,b=h/2
  p.box(0,y,-.008,w,h,.016,material('iron','#89a09a'))
  for(const s of sides){
    const c=reliefColour(s===1?'#bccdc1':'#61837d','iron')
    d(c,[-s*a,y+s*b,.001],[-s*(a-.021),y+s*(b-.021),.009],
      [s*(a-.021),y+s*(b-.021),.009],[s*a,y+s*b,.001])
    d(c,[s*a,y+s*b,.001],[s*(a-.021),y+s*(b-.021),.009],
      [s*(a-.021),y-s*(b-.021),.009],[s*a,y-s*b,.001])
  }
  clearPane(face(p,0,.142),0,y,w,h)
  frame(p,0,y,.003,w,h,ebony,.031)
  frame(p,0,y,.019,w+.026,h+.026,brass,.006)
  const frost=material('paint','#e1e7d4')
  for(const s of sides){
    p.box(0,y+s*(b-.047),.013,w-.136,.004,.003,frost)
    p.box(s*(a-.047),y,.013,.004,h-.136,.003,frost)
    for(const k of sides){
      p.box(s*(a-.061),y+k*(b-.061),.013,.025,.025,.004,frost,0,pi/4)
    }
  }
  for(let i=0;i<12;i++){
    const u=pi*i/6
    const mark=(r,o)=>[r*Math.cos(u)-o*Math.sin(u),y+r*Math.sin(u)+o*Math.cos(u),.014]
    d(frost,mark(h*.047,0),mark(h*.12,-.012),mark(h*(i%2?.183:.281),0),mark(h*.12,.012))
  }
}

function pillar(p,x){
  p.box(x,1.102,.318,.098,.342,.082,nut)
  p.box(x,2.153,.318,.099,.16,.082,nut)
  turned(p,x,1.249,.324,elm,[[0,.065],[.02,.067],[.037,.047],[.052,.058],[.074,.056],
    [.087,.039],[.129,.032],[.158,.045],[.228,.049],[.272,.043],[.36,.027],
    [.411,.036],[.426,.028],[.716,.038],[.751,.047],[.763,.04],[.801,.061],[.83,.064]])
  for(const h of [1.34,1.66,2.004])p.cyl(x,h,.324,.044,.044,.011,brass,16)
  for(const y of [1.107,2.163]){
    p.box(x,y,.36,.061,.078,.013,ebony)
    p.ball(x,y,.368,.022,.029,.009,old)
  }
}

export function backBar(p){
  silver(p,0,1.772,.061,1.211,.793)
  for(const x of [-1.51,-.68,.68,1.51])pillar(p,x)
  // The dentils are pinned to the fascia. Carry its bed moulding
  // around the two exposed ends and let it die into the wall.
  runMoulding(p,{path:[[-1.568,2.242,0],[-1.568,2.242,.333],[1.568,2.242,.333],[1.568,2.242,0]],
    section:profile(-.018,0).ovolo(.023,.032).fillet(.009).projection(.022)
      .cymaRecta(.04,.049).astragal(.012).fillet(.035).points,colour:finish(elm)})
  p.box(0,2.405,.209,3.265,.045,.407,ebony)
  for(let i=-17;i<=17;i++)p.box(.089*i,2.347,.403,.044,.055,.03,nut)
  edge(p,0,2.397,.409,3.24)
  p.box(0,2.209,.293,1.243,.07,.054,nut)
  edge(p,0,2.184,.321,1.226,old)
  for(const k of sides){
    const x=1.095*k
    for(const y of [1.34,1.77,2.18]){
      edge(p,x,y-.021,.32,.741)
      p.box(x,y+.007,.336,.756,.008,.012,brass)
    }
    for(const y of [1.124,1.57,1.985])p.box(x,y,.058,.756,.379,.012,jade)
    for(let i=-2;i<=2;i++){
      const u=x+i*.129
      if(k===1&&i===2)syphon(p,u,.933,.223,-.53)
      else bottle(p,u,.933,.171,i+3,k>0?'wine':'beer',.9)
      if(i===1||k<0&&i===-1)tankard(p,u,.933,.409,false,pi/2)
      else if(k>0)whisky(p,u,.933,.41,0)
      else aleGlass(p,u,.933,.41,0)
    }
    // A brass guard rail stops bottles on the upper ledge toppling
    // forward. Stanchions stand behind the projecting shelf bead.
    for(const d of [-.297,0,.297]){
      p.cyl(x+d,1.833,.306,.006,.009,.096,brass,9)
      p.ball(x+d,1.883,.306,.012,.012,.012,brass)
    }
    p.cyl(x,1.879,.306,.006,.006,.626,brass,10,pi/2)
    for(const j of sides){
      const u=x+.163*j
      turned(p,u,1.36,.192,cream,[[0,.125],[.011,.145],[.024,.145],[.034,.139]])
      for(const y of [1.417,1.542,1.568,1.639])p.cyl(u,y,.192,.141,.141,.005,jade,20)
      p.cyl(u,1.438,.326,.032,.036,.029,old,14,0,pi/2)
      p.cyl(u,1.466,.374,.009,.009,.062,brass,10)
      p.cyl(u,1.496,.374,.009,.009,.074,ebony,10,pi/2)
    }
  }
  // The third set of ferrules moves with the keeper's pull.
  for(const x of [-.36,-.12,.12,.36]){
    if(x!==.12)for(const h of [1.416,1.432,1.683])p.cyl(x,h,.24,.044,.043,.006,old,14)
    p.cyl(x,1.206,.387,.039,.04,.012,brass,18,0,pi/2)
    p.cyl(x,1.206,.396,.029,.036,.009,old,16,0,pi/2)
    p.cyl(x,1.131,.477,.021,.022,.012,brass,12)
    p.cyl(x,1.122,.477,.013,.013,.005,black,12)
  }
  for(let i=-2;i<=2;i++){
    const x=i*.607
    frame(p,x,.397,.51,.451,.448,elm)
    p.box(x,.772,.5,.153,.061,.01,old)
    p.cyl(x,.772,.511,.021,.023,.02,brass,12,0,pi/2)
  }
  edge(p,0,.88,.514,3.141,nut)
  p.box(0,.966,.571,1.135,.033,.016,steel)
  for(const k of sides)p.box(k*.56,.966,.454,.015,.033,.244,steel)
}

function change(p,x,z){
  const q=face(p,x,z,-.21)
  for(const [x,z,d,c] of [[-.09,-.023,.016,old],[-.072,.003,.016,old],[.032,.016,.013,steel],[.065,.024,.014,old]]){
    q.cyl(x,1.072,z,d,d,.003,c,18)
    q.cyl(x,1.074,z,d*.8,d*.8,.0014,c,18)
  }
  // Slips and a stub of pencil on the serving side.
  q.box(.042,1.074,-.172,.126,.006,.16,'#e5cc99')
  for(const x of [-.015,.051])q.box(x,1.078,-.172,.002,.002,.143,'#9b6148')
  for(let i=-3;i<=3;i++)q.box(.039,1.078,-.173+i*.017,.117,.001,.001,'#83927c')
  q.cyl(.129,1.078,-.168,.004,.004,.128,elm,7,0,pi/2)
  q.cyl(.129,1.078,-.097,.0008,.004,.014,black,7,0,pi/2)
}

export function polishedBar(p){
  for(let i=-2;i<=2;i++){
    const x=i*.64
    frame(p,x,.532,-.035,.43,.49,elm,.035)
    frame(p,x,.532,-.014,.363,.425,nut,.014)
    for(const k of sides)p.ball(x+k*.058,.832,-.006,.005,.005,.004,brass)
    p.cyl(x,.18,-.004,.049,.049,.024,old,14,0,pi/2)
    p.cyl(x,.18,.177,.039,.039,.046,old,14,pi/2)
    for(const v of [-.022,.022])p.cyl(x+v,.18,.177,.041,.041,.006,brass,16,pi/2)
  }
  for(let i=0;i<=5;i++){
    const x=(i-2.5)*.628
    p.box(x,.528,-.033,.058,.752,.105,nut)
    for(const d of [-.015,0,.015])p.cyl(x+d,.506,.017,.006,.006,.546,elm,8)
    p.box(x,.825,.015,.079,.083,.089,ebony)
    p.ball(x,.83,.059,.033,.033,.014,old)
    p.beam(x,.879,.024,x,.934,.048,.071,nut)
  }
  edge(p,0,.869,.027,3.2,nut)
  edge(p,0,.139,-.005,3.2)
  p.box(0,1.034,.01,3.206,.012,.016,brass)
  // The centre-right portion of the counter is the landing for the
  // order in services/town/pubs.rs. Keep it and the hand arcs clear.
  change(p,-.34,-.163)
  for(const x of [-1.376,-1.254,-1.136])aleGlass(p,x,1.071,-.116,0)
  syphon(p,1.374,1.071,-.448,-.32)
  whisky(p,1.23,1.071,-.202,.34)
  p.box(-.948,1.075,-.492,.404,.009,.219,'#c7b391')
  for(const x of [-1.123,-1.113,-.785,-.775])p.box(x,1.08,-.492,.004,.002,.218,'#8f4837')
}
