import {ironwork} from '../../architecture/railings.js'
import {building} from '../../architecture/building.js'
import {hip} from '../../architecture/hipped.js'
import {hoodMould} from '../../architecture/hood.js'
import {crossGable} from '../../architecture/gable.js'
import {material} from '../../architecture/materials.js'
import {projection,streetRange,stoneLight} from '../../architecture/stoneRange.js'
import {run,face,pitch,stack,pi,sides,trim,iron,gradedSill} from '../../architecture/range.js'
import {facingDepth} from '../../core/facade.js'
import {site} from '../../core/site.js'
import {lamp} from '../central/pavement.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'

const stone=material('rubble','#c2b192'),ashlar=material('ashlar','#d5c6a7')
const slate='#817361',oak='#56412e',wrought={ornament:iron}

// Holloway's almshouses, Wilkinson's 1869 elevation and plans POX0066855.
// POX0170204 shows the six gables looking into the churchyard, the
// sculleries behind them towards Station Road. OS SP3509, NHLE 1213538.
function almshouses(){
  const s=run(-15366.75,-2791.93,-15357.12,-2766.09)
  const w=s.w,bay=w/6,d=5.04,h=4.26,r=2.76,base=-1.23
  const model=building(s,{id:'witney/holloways',period:1905,
    source:'OS SP3509, POX0066855 (1869), POX0170204, NHLE 1213538',
    inferred:'Scale fitted to OS. Rear lights, doors within paired porches and roof heights estimated.',
    width:w,depth:d,eaves:h,base,wall:stone,roof:{kind:'pitched',rise:r,cover:slate}})
  s.block(0,-d/2,w,d)
  s.box(0,(base+h)/2,-d/2,w,h-base,d-2*facingDepth,stone)
  // Keep the main slope behind the lights in the transverse gables.
  pitch(s,0,h,-d/2-.14,w,d-.28,r,slate,stone)
  const rear=model.elevation('station',face(s,0,-d,pi),{skin:true})
  const front=model.elevation('yard',s,{skin:true,top:3.08})
  for(let i=0;i<6;i++){
    const x=(i-2.5)*bay
    const g=crossGable(front,'gable-'+i,{x,width:bay,base:3.08,eaves:h,rise:r,wall:stone,depth:d/2+.14,cover:slate})
    g.cyl(0,h+r+.34,.07,.046,.093,.62,wrought,8)
    g.ball(0,h+r+.65,.07,.081,.103,.081,wrought)
    stoneLight(g,'upper',0,4.23,1.28,1.19,2)
    stoneLight(front,'lower-'+i,x,1.52,1.42,1.32,2)
    hoodMould(g,{spring:4.71,radius:.91,rise:1.01,pointed:true,thickness:.166})
    hoodMould(front,{x,spring:2.26,radius:.98,rise:.31})
    for(const k of sides)g.box(.91*k,4.67,.11,.24,.18,.28,trim)
    g.box(0,4.95,.064,1.55,.14,.18,trim)
    stoneLight(rear,'chamber-'+i,-x,3.68,.88,.94,2)
  }
  for(let i=0;i<=3;i++){
    const x=(i-1.5)*bay*2
    stack(s,x+(i===0?.45:i===3?-.45:0),h+r+.6,-d/2-.14,i===0||i===3?2:4,ashlar)
    if(i===3)break
    const centre=x+bay
    // Each pair shares a pointed portal and a short tiled canopy.
    front.door({id:'pair-'+i,x:centre,width:1.69,height:2.12,paired:true,kind:'boarded',paint:oak,trim})
    const entry=face(s,centre,0)
    for(const k of sides){
      entry.box(k*1.01,1.02,.105,.215,2.35,.32,ashlar)
      entry.box(k*1.01,2.11,.13,.31,.17,.41,trim)
      entry.beam(k*1.19,2.61,.11,k*1.19,3.16,1.01,.132,oak)
      entry.box(k*1.19,3.17,.59,.148,.14,1.18,oak)
    }
    hoodMould(front,{x:centre,spring:2.11,radius:1.01,rise:1.01,pointed:true,thickness:.18})
    entry.box(0,2.51,.015,1.67,.54,.075,oak)
    entry.gable(0,2.78,.014,.083,.384,1.39,oak,pi/2)
    hip(face(entry,0,.46),2.66,1.36,3.24,.78,slate)
    const back=face(s,centre,-d,pi)
    // Wilkinson 1869, POX0066855. A narrow open court separates
    // the sculleries of each pair. The privy stands opposite the
    // shared porch. Shorten the wings at the turn of Station Lane.
    const reach=2.346+(2-i)*.365
    for(const k of sides){
      const x=k*2.83
      const scullery=projection(model,'scullery-'+i+(k>0?'-right':''),face(back,x,reach),
        {width:3.18,base:-1.09,depth:reach,top:2.49,wall:stone})
      back.block(x,reach/2,3.18,reach)
      hip(face(back,x,reach/2),3.18,reach,2.49,.917,slate)
      stoneLight(scullery,'light-'+k,k*.582,1.48,1.02,.97,2)
      scullery.door({id:'yard',x:-k*.79,width:.842,height:2.04,
        sill:gradedSill(scullery,-k*.79,.842),kind:'boarded',paint:oak,trim})
    }
    const end=face(back,0,1.389+(2-i)*.39,pi)
    const privy=projection(model,'privy-'+i,end,{width:2.097,depth:1.195,base:-.88,top:2.23,wall:stone})
    end.block(0,-.5975,2.097,1.195)
    pitch(end,0,2.23,-.5975,2.097,1.195,.664,slate,stone)
    for(const k of sides){
      privy.door({id:'leaf-'+k,x:k*.51,width:.738,height:1.841,kind:'boarded',paint:oak})
      privy.box(k*.51,1.618,.009,.208,.067,.039,wrought)
    }
    path([s.point(centre,2.14),s.point(centre,.24)],1.32)
  }
  // Low coping towards the road in Street View ifm3jb7Mr7QOo8toDt-kHQ
  // (Apr 2025). Keep a gate to each pair. Later rear changes unclear.
  const edge=x=>s.point(x,-9.44+.119*x)
  for(let j=0;j<3;j++){
    const x=2*(j-1)*bay
    boundary(edge(x-1.47),edge(x+1.47),1.122)
  }
  path([[-15370.9,-2797.5],s.point(-w/2,2.14),s.point(w/2,2.14),[-15354.1,-2761.6]],1.65)
}

// SP3509S, the walled court between Holloway's and the Leys.
// No.14 (NHLE 1289003) has two main bays, flat arches below and
// timber lintels above. Street View roLEtDXYD3uP2Vy25NWyxg and
// ifm3jb7Mr7QOo8toDt-kHQ (Apr 2025) show the blank road gable.
// Omit C20 additions and concrete tiles. The print is later, so
// the facing range, division of the court and fittings are uncertain.
// Keep the registration of the existing road and the chancel path.
function stationCourt(){
  const plot={period:1905,wall:stone,source:'SP3509S, NHLE 1289003, Street View roLEtDXYD3uP2Vy25NWyxg Apr 2025',
    inferred:'Original joinery lost. Width constrained by the lane and chancel path. South service range use inferred.'}
  const home=streetRange({...plot,id:'witney/holloways-court-14',from:[-15352.38,-2745.82],to:[-15345.82,-2747.7],
    eaves:5.64,depth:5.42,roof:{rise:2.194,cover:slate},gableEnds:[1]})
  const chalk='#d9d2bf',timber='#475447'
  function casement(f,x,y,width,lintel){
    f.opening({id:'light-'+x+'-'+y,x,y,width,height:1.257,kind:'casement',lights:2,rows:3,trim:chalk})
    f.box(x,y+.742,.036,width+.275,.192,.127,lintel)
  }
  for(const x of [-1.981,1.754]){
    casement(home.front,x,1.46,1.126,ashlar)
    casement(home.front,x,4.277,1.138,oak)
  }
  home.front.door({id:'entry',x:-.078,width:.97,height:2.046,paint:timber})
  home.front.box(-.078,2.272,.05,1.335,.192,.143,ashlar)
  casement(home.rear,1.52,1.615,1.014,oak)
  casement(home.rear,-.938,4.2,.945,oak)
  home.ends[1].opening({id:'attic',x:0,y:6.324,width:.911,height:.896,lights:2,rows:2,kind:'casement',trim:chalk})
  stack(home.front,-2.71,7.505,-2.71,2,material('brick','#955e46'))
  const south=streetRange({...plot,id:'witney/holloways-court-south',from:[-15342.97,-2740.64],to:[-15349.79,-2738.62],
    eaves:4.314,depth:5.513,roof:{rise:2.107,cover:slate},gableEnds:[-1]})
  const yard=south.front
  casement(yard,2.218,1.592,1.034,oak)
  casement(yard,-1.426,3.326,1.236,oak)
  casement(south.rear,-1.21,1.415,.943,oak)
  yard.door({id:'store',x:-1.522,width:2.455,height:2.378,paired:true,kind:'boarded',paint:timber})
  yard.door({id:'workroom',x:.691,width:.918,height:2.091,kind:'boarded',paint:oak})
  yard.box(-1.521,2.6,.05,2.744,.205,.161,oak)
  stack(yard,2.78,6.09,-2.766,1,stone)
  boundary([-15352.38,-2745.82],[-15349.79,-2738.62],1.89)
  boundary([-15345.82,-2747.7],[-15345.08,-2745.41],1.736)
  boundary([-15343.97,-2742.81],[-15342.97,-2740.64],1.736)
  path([[-15341.4,-2745.37],[-15344.53,-2744.12],[-15348.631,-2742.78],home.front.survey(-.078,.216)],1.236)
}

// Short runs keep the coping close to the local grade along the lane.
function boundary(a,b,h){
  const line=run(...a,...b),n=Math.ceil(line.w/7)
  const at=i=>line.point(line.w*(i/n-.5),0)
  for(let i=0;i<n;i++){
    const f=run(...at(i),...at(i+1))
    f.box(0,h/2-.33,0,f.w+.014,h+.66,.43,stone)
    f.box(0,h,0,f.w+.015,.156,.54,ashlar)
    f.obstacle(0,0,f.w,.45)
  }
}

// Church Green gate in POX0170213 and POX0170204. Four ashlar piers,
// narrow wickets and a lantern on a curled iron arch. Open the two
// main leaves into the yard. The scroll and lantern profiles are inferred.
const gate=[-15393,-2788.55]
function northGate(){
  const f=site(0,0,...gate,-.366)
  for(const k of sides){
    for(const x of [k*1.88,k*3.98]){
      f.box(x,.76,0,.82,2.47,.82,ashlar)
      for(const [y,w,h] of [[.14,.95,.29],[1.8,.92,.12],[2.05,1.02,.16]])
        f.box(x,y,0,w,h,w,ashlar)
      f.cyl(x,2.21,0,.34,.69,.17,trim,4,0,0,pi/4)
      f.obstacle(x,0,.92,.92)
    }
    ironwork(f,{x:k*2.93-.63,width:1.26,height:1.48,rails:[.21,1.16,1.37],lattice:true})
    ironwork(f,{x:k*1.39,width:1.39,height:1.6,rails:[.21,1.27,1.51],fold:-1,lattice:true})
    for(let i=0;i<3;i++){
      const x=k*(4.72+.62*i),h=1.63-.23*i
      f.box(x,h/2-.23,0,.62,h+.46,.48,stone)
      f.box(x,h,0,.64,.14,.56,ashlar)
      f.obstacle(x,0,.62,.48)
    }
    // Each scroll grows out of the curved rib. The two counter-
    // turning feet die into the same fixing on the cap of the pier.
    f.beam(k*1.89,2.231,.083,k*1.89,2.473,.083,.095,wrought)
    f.beam(k*1.89,2.286,.083,k*2.296,2.458,.083,.049,wrought)
    f.beam(k*.389,4.076,.083,0,4.497,.083,.049,wrought)
    for(const a of [.141,.605,1.277]){
      const u=1.879*Math.cos(a),h=2.28+1.879*Math.sin(a)
      const r=a<.2?.226:.154,x=u+r*Math.cos(a),y=h+r*Math.sin(a)
      const at=i=>{
        const t=pi+a+i*pi/8,radius=r*(1-i/29)
        return [k*(x+radius*Math.cos(t)),y+radius*Math.sin(t),.089]
      }
      for(let i=0;i<20;i++)f.beam(...at(i),...at(i+1),.037,wrought)
    }
  }
  boundary(f.point(-6.26,0),[-15405.7,-2783.65],1.06)
  boundary(f.point(6.26,0),[-15370.3,-2797.25],1.06)
  boundary([-15368,-2798.1],[-15358,-2801.92],1.06)
  for(const r of [1.81,1.95])hoodMould(f,{spring:2.28,radius:r,rise:r,thickness:.053,colour:iron})
  f.cyl(0,4.46,.06,.265,.157,.51,{gas:'#f0e5cb'},6)
  f.cyl(0,4.79,.06,.073,.34,.19,iron,6)
  f.cyl(0,4.93,.06,.042,.072,.19,wrought,8)
}

function rail(a,b){
  const line=run(...a,...b),n=Math.round(line.w/3.37)
  for(let i=0;i<=n;i++){
    const f=site(0,0,...line.point(line.w*(i/n-.5),0),-line.yaw)
    f.box(0,.32,0,.14,1.22,.14,'#e0dcca')
    f.ball(0,.92,0,.096,.071,.096,wrought)
    if(i===n)break
    f.box(line.w/(2*n),.75,0,line.w/n,.058,.058,{ornament:'#605c4e'})
    f.obstacle(line.w/(2*n),0,line.w/n,.14)
  }
}

// Taunt POX0087419 and POX0116186 (1900), Wheeler POX0070154
// (1900–13). POX0018578 and POX0170240 show the western row between
// road and railings. Spacing estimated from the posts. Keep the two
// ends of the diagonal path and the open sightline down the sward.
function planting(g){
  function plant(x,z,h,kind){
    const wide=kind==='wide'
    if(kind==='pine')tree(g,x,z,h,0,true)
    else broadleaf(g,x,z,h,wide)
    const trunk=h*(wide?.059:.047)
    site(0,0,x,z).obstacle(0,0,trunk,trunk)
  }
  for(const [x,z,h] of [
    [-15407.7,-2982,12.6],[-15407.9,-2972,14.7],[-15407.8,-2962,13.8],
    [-15407.8,-2952,14.2],[-15407.6,-2942,15.4],[-15407.5,-2932,13.9],
    [-15407.7,-2922,14.7],[-15407.6,-2912,15.1],[-15407.5,-2902,14.4],
    [-15407.4,-2892,13.7],[-15407.6,-2882,14.3],[-15407.4,-2872,15.3],
    [-15407.3,-2862,13.8],[-15407.3,-2852,14.9],[-15407,-2833,14.2],
    [-15406.8,-2822,15.7],[-15406.5,-2811,13.2]
  ])plant(x,z,h,'wide')

  // POX0170175 (1920–30), looking north past the Fleece: a break
  // opposite the hotel bays and carriage entrance. Exact eastern
  // stations are uncertain. Follow the bend inside the OS road edge.
  for(const [x,z,h] of [
    [-15382.1,-2998,10.8],[-15379.6,-2987,12.1],[-15380.18,-2976,11.9],
    [-15373.9,-2966,12.7],[-15368.8,-2943,13.4],[-15367.3,-2932,14.2],
    [-15365.9,-2921,13.6],[-15364.2,-2910,15.5],[-15364.1,-2899,13.3],
    [-15363.8,-2888,14.5],[-15363.9,-2877,13.7],[-15363.6,-2866,14.4],
    [-15363.1,-2842,13.1],[-15362.7,-2831,12.9],[-15362.6,-2820,14.8]
  ])plant(x,z,h)

  // POX0170204 and POX0170213: two tapering crowns flank the
  // entrance. Lower broadleaves cluster inside the boundary, leaving
  // the transept and Holloway's gables visible between them. Keep
  // the open southern burial ground seen from the Leys (POX0440512).
  plant(-15400.6,-2779.4,18.7,'pine')
  plant(-15384.3,-2785.9,15.8,'pine')
  plant(-15402.6,-2770.6,15.1,'wide')
  plant(-15375.2,-2786.7,12.6,'wide')
  plant(-15370.7,-2782.1,8.4)
  plant(-15369.2,-2772,9.3)
  plant(-15350.6,-2758.9,11.6)
  plant(-15344.7,-2732.1,10.3)
  plant(-15393.4,-2717.3,12.1)
  plant(-15380.6,-2691.3,9.7)
}

function green(g){
  parcel([[-15403,-3016],[-15370,-2973],[-15362,-2910],[-15360,-2808],
    [-15406,-2793],[-15408,-2890]],lawn)
  path([[-15414,-2840],[-15404,-2841],[-15358,-2853]],1.84)
  path([[-15402,-3000],[-15404,-2940],[-15403,-2864],[-15402,-2811],[-15401,-2794]],2.18)
  rail([-15406.4,-2985],[-15406,-2842.2])
  rail([-15406,-2839],[-15405.2,-2800])
  rail([-15400,-2797],[-15369,-2808.75])
  lamp([-15363.7,-2858])
  planting(g)
}

export function churchyard(g){
  green(g)
  northGate()
  almshouses()
  stationCourt()
  // SP3509. Fork behind the gate, skirt the north transept, then turn
  // around the chancel to the south door. The west lane leads to the Leys.
  parcel([[-15405.7,-2783.65],[-15358,-2801.92],[-15330,-2695],[-15393,-2674]],lawn)
  path([[-15394.7,-2793],gate,[-15392,-2780],[-15394,-2770],[-15400,-2758],[-15398.22,-2752.83]],2.04)
  path([[-15392,-2780],[-15380,-2773],[-15360,-2761],[-15355,-2756],[-15354.4,-2746],
    [-15362.12,-2743.01],[-15363.08,-2739.4],[-15366.8,-2737.89],[-15364.3,-2731.39],[-15365.62,-2730.87]],1.68)
  path([[-15406,-2741],[-15404,-2735],[-15398.25,-2737.13]],1.78)
  path([[-15394,-2770],[-15406.7,-2753]],1.49)
  boundary([-15405.7,-2783.65],[-15404.3,-2758.8],1.04)
  boundary([-15403,-2731],[-15400.5,-2707],1.12)
  boundary([-15400.5,-2707],[-15393,-2674],1.14)
  boundary([-15393,-2674],[-15330,-2695],1.04)
  boundary([-15330,-2695],[-15341.56,-2735.342],1.06)
}
