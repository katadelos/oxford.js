import {Color} from 'three'
import {site} from '../../core/site.js'
import {retain,placed} from '../../core/placement.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {material} from '../../architecture/materials.js'
import {face,groundLevel,pi,pitch,sides} from '../../architecture/range.js'
import {archPath,section} from '../../architecture/profiles.js'
import {gableFace} from '../../architecture/gable.js'
import {roofPlanes,roofFootprint} from '../../architecture/roofs/roofPlanes.js'
import {line,intersect} from '../../architecture/geometry/settingOut.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'

// H.M. Prison, c.1907. POX0582104 (1876), enlarged in AHC/10019 fig.7,
// registered to St George's, Debtors' and Round towers. Reuse the surveyed
// bearing of A and the centre lines of C and D, including the skew at C.
// The plate records the cells and passages, not their interior fittings.
const stone=material('rubble','#b8aa91'),dress=material('ashlar','#c8bba4')
const old=material('rubble','#a99b84'),band=material('weatheredAshlar','#ad9e86')
const slate=material('slate','#575960'),iron=material('iron','#373738')
const wash=material('render','#746b5b'),oak=material('wood','#49382c')
const shade={inset:'#282724'},pane={inset:material('glass','#33383a')}
const prefix='oxford-castle/cells/',thick=.54
const mainWidth=53.85,mainDepth=14.64,mainBearing=.578

// Continuous masonry through to the back of each reveal. The collision
// footprint is the secured range, independent of the rooms inside it.
function range(id,s,width,depth,eaves,wall,source,inferred){
  const model=building(s,{id:prefix+id,width,depth,eaves,wall,base:-1.8,
    period:'1907',source,inferred})
  s.block(0,-depth/2,width,depth)
  function plane(name,p,w){
    p.cut=facade(p,w,eaves,-1.8,wall,thick)
    return model.elevation(name,p,{width:w})
  }
  function flank(k){
    return plane(k===1?'front':'rear',k===1?s:face(s,0,-depth,pi),width)
  }
  function end(k){
    return plane(k===1?'east':'west',face(s,k*width/2,-depth/2,k*pi/2),depth-2*thick)
  }
  return {flank,end}
}

function belt(f,y,material=band,options={}){
  f.moulding({colour:material,y,profile:[[0,-.125],[.086,-.125],[.115,-.095],
    [.115,.078],[.083,.117],[0,.13]],...options})
}

// Only two head sections account for the straight runs of A. Batch the
// dressings by section, leaving each cut, glazing bar and grille surveyed.
function dressing(f,r,height,rise,pointed,trim,fill){
  const spring=height-rise,draw=mouldings(f,380)
  const ash=new Color(trim.tint),spandrel=new Color(fill.tint)
  const path=rise?archPath(0,spring,r,rise,pointed,pointed?4:7):[[-r,height],[r,height]]
  if(rise)for(let i=1;i<path.length;i++){
    const [a,u]=path[i-1],[c,v]=path[i]
    draw(spandrel,[a,u,0],[c,v,0],[c,height,0],[a,height,0])
    draw(ash,[a,u,-thick],[c,v,-thick],[c,height,-thick],[a,height,-thick])
  }
  section([[-r,0],...path,[r,0]],[[-.01,-thick],[-.01,-.035],[.04,.014],[.16,.014],[.16,-.01]],
    (...p)=>draw(ash,...p))
}

function dressedRow(f){
  const sections=new Map()
  f.dressing=(x,y,r,height,rise,pointed,trim,fill)=>{
    const key=[r,height,rise,pointed,trim.tint,fill.tint].join('/')
    if(!sections.has(key))sections.set(key,{at:[],emit:u=>dressing(u,r,height,rise,pointed,trim,fill)})
    sections.get(key).at.push({x,y})
  }
  f.beforeBatch(()=>{
    for(const {at,emit} of sections.values())repeatRelief(f,at,emit)
  })
}

// The iron stands within the thickness of the masonry. Set each rod to
// the chord of the actual intrados, including the flattened Tudor heads.
function grille(f,id,x,b,width,height,{rise=0,pointed=false,rods=5,rails=1,trim=dress,
  open=false,depth=.38,fill=stone}={}){
  const r=width/2,top=b+height,spring=top-rise
  const path=rise?archPath(x,spring,r,rise,pointed,pointed?4:7):[[x-r,top],[x+r,top]]
  f.opening({id,x,y:b+height/2,width,height,rise,kind:pointed?'pointed':rise?'segmental':'square',
    lights:rods+1,rows:rails+1,bars:rods},item=>{
    item.depth=-depth
    if(f.dressing)f.dressing(x,b,r,height,rise,pointed,trim,fill)
    else dressing(placed(f,x,0,0,b),r,height,rise,pointed,trim,fill)
    f.box(x,b-.063,.01,width+.33,.126,.21,trim)
    if(!open)f.box(x,b+height/2,-depth,width,height,.045,pane)
    const z=-depth+.13,bars=retain(f,id)
    for(let i=1;i<=rods;i++){
      const u=x-r+i*width/(rods+1)
      const j=path.findIndex(([v])=>v>=u)
      const [a,h]=path[j-1],[c,v]=path[j]
      const length=h+(u-a)*(v-h)/(c-a)-b
      bars.box(u,b+length/2,z,.038,length+.015,.042,iron)
    }
    for(let j=1;j<=rails;j++)bars.box(x,b+(height-rise*.47)*j/(rails+1),z+.012,width,.046,.046,iron)
  })
}

function gate(f,id,x,width,sill,top){
  const height=top-sill,y=sill+height/2,h=retain(f,id)
  f.aperture({x,width,base:sill,top,part:id})
  f.part(id,{kind:'entrance',x,y,width,height,sill,leaf:'boarded',leafHeight:height,depth:-.23})
  f.box(x,y,-.31,width,height,.14,oak)
  for(let i=1;i<8;i++)h.box(x+width*(i/8-.5),y,-.237,.012,height,.014,shade.inset)
  for(const level of [sill+.34,top-.38]){
    h.box(x,level,-.206,width,.093,.074,iron)
    h.cyl(x-width/2+.044,level,-.194,.053,.053,.22,iron,6)
  }
  h.box(x+width*.35,sill+.96,-.213,.29,.23,.083,iron)
  h.box(x+width*.28,sill+.98,-.154,width*.43,.065,.074,iron)
}

function stairs(f,id,x,sill,width){
  const low=groundLevel(f,x,.9),count=Math.max(1,Math.ceil((sill-low)/.18))
  const run=.286,depth=.68+run*(count-1),foot=groundLevel(f,x,depth)
  const step=(sill-foot)/count
  f.part(id,{kind:'stair',x,y:sill-step*count/2,width,height:step*count,depth,count})
  for(let i=0;i<count;i++){
    const w=i?run:.68,z=i?.68+(i-.5)*run:.34,top=sill-step*i
    const bottom=Math.min(foot,groundLevel(f,x,z))-.18
    f.box(x,(top+bottom)/2,z,width,top-bottom,w,band)
    f.box(x,top-.036,z+.017,width+.072,.076,w+.038,dress)
  }
  if(count>1)f.block(x,depth/2,width,depth,false)
  if(count<6)return
  for(const k of sides){
    const h=retain(f,id),side=x+k*(width/2-.06)
    for(const i of [0,Math.floor(count/2),count-1]){
      const y=sill-step*i
      h.box(side,y+.412,.68+i*run,.061,.94,.068,iron)
    }
    h.beam(side,sill+.87,.68,side,foot+step+.87,depth,.077,iron)
    h.box(side,sill+.87,.34,.075,.075,.68,iron)
  }
}

// The open piazzas were walled up. Leave a shallow recess to the blocking
// and a deep half-round opening above the continuous impost.
function arcade(f,x,i,spring,floor,entry,long=false){
  const r=.74,low=long?floor+.94:spring
  grille(f,'piazza-'+i,x,low,2*r,spring+r-low,{rise:r-.037,rods:7,rails:long?2:1,trim:band,fill:old})
  if(long)return
  if(entry){
    gate(f,'yard-'+i,x,2*r,floor,spring)
    stairs(f,'steps-'+i,x,floor,1.75)
  }else{
    f.aperture({x,width:2*r,base:floor,top:spring})
    f.box(x,(floor+spring)/2,-.33,2*r,spring-floor,.42,stone)
  }
  for(const k of sides)f.box(x+k*(r+.137),(spring+floor)/2,-.04,.275,spring-floor,.166,band)
}

function debtors(){
  const depth=9.13,width=Math.hypot(32.41,8.62)-3.2
  const base=site(0,0,-27.24,356.48,Math.atan2(-8.62,32.41))
  const s=face(base,-width/2-3.2,depth/2)
  const {flank,end}=range('d',s,width,depth,9.54,old,
    'NHLE 1369490, POX0123301. Street View Aug 2024 (-26.50,368.03), shortened light at drum. Cmglee Oxford Castle D Wing (Commons), north arcade.',
    'Infill and door ironwork estimated. Survival of the early external balcony (Oxford Heritage Walks 5 p.29) in 1907 is uncertain.')
  end(-1);end(1)
  // Keep both jambs of the western door beyond the projecting stair.
  const bay=2.45
  for(const k of sides){
    const f=flank(k)
    dressedRow(f)
    for(let i=0;i<11;i++){
      const x=k*((i-5)*bay+1.5),last=k>0&&i===10
      if(k<0&&i===10)grille(f,'watch',x,2.9,1.13,.78,{rods:5,rails:0,trim:band})
      else arcade(f,x,i+1,3,.12,k>0?i===0:i===9,last||k<0&&[5,6,7].includes(i))
      grille(f,'cell-'+(i+1),x,last?6.5:5.65,1.17,last?.63:1.7,
        {rods:6,rails:last?0:2,trim:band,fill:old})
    }
    if(k<0)grille(f,'stair',13.41,6.31,.76,.62,{rods:4,rails:0,trim:band})
    for(const y of [2.9,6.5,9.49])belt(f,y)
    if(k>0)belt(f,4.55)
    f.box(0,9.56,-.22,width,.178,.75,dress)
    const clips=retain(f,'pipe-clips')
    for(const x of [-3.5,3.5]){
      const u=(bay*x+1.5)*k
      f.cyl(u,4.48,.07,.062,.062,9.1,iron,7)
      for(const y of [1.16,4.37,8.73])clips.box(u,y,.077,.22,.078,.15,iron)
    }
  }
  for(const y of [.05,4.49])s.box(0,y,-depth/2,width-1,.2,depth-.99,band)
  pitch(s,0,8.92,-depth/2,width-.76,depth-1,.69,slate,old)
}

function cross(f,x,i){
  const y=10.54,w=.147,h=1.49
  f.aperture({x,width:w,base:y-h/2,top:y+h/2})
  f.aperture({x,width:.72,base:y+.08,top:y+.215})
  f.part('cross-'+i,{x,y,width:.72,height:h,kind:'slit'})
  f.box(x,y,-.43,w,h,.08,shade)
  f.box(x,y+.147,-.42,.72,.135,.08,shade)
}

function southBlock(main){
  const depth=9.29,top=12.22
  const base=site(0,0,-2.48,419.79,Math.atan2(33.64,-8.19))
  // Cut this wing back to the actual A wall. The eastern face loses a
  // further 3.28 m to that cut. Both southern ends finish tangent to the
  // Round Tower, sharing its datum, window sills and coping.
  const across=line(main.survey(-1,0),main.survey(1,0))
  const walls=sides.map(k=>{
    const z=k*depth/2,tip=base.survey(0,z),start=intersect(across,line(tip,base.survey(-1,z)))
    const width=Math.hypot(tip[0]-start[0],tip[1]-start[1])
    return {k,width,tip,start,f:face(base,-width/2,z,k===1?0:pi)}
  })
  const [east,west]=walls
  const s=west.f
  const model=building(s,{id:prefix+'c',width:west.width,depth,eaves:top,wall:old,base:-1.8,
    period:'1907',source:'AHC/10019 A5.1, A5.6–10, pl.27–29. NHLE 1047045 for lower arcade only.',
    inferred:'Yard levels, north bays at the oblique truncation, hidden roof and partitions.',
    outline:[west.start,west.tip,east.tip,east.start]})
  s.footprintPolygon([[-west.width/2,0],[west.width/2,0],[west.width/2,-depth],
    [west.width/2-east.width,-depth]])
  base.obstacle(-east.width/2,0,east.width,depth)
  for(const {f:p,width,k} of walls){
    p.cut=facade(p,width,top,-1.8,old,thick)
    const f=model.elevation(k===1?'front':'rear',p,{width})
    dressedRow(f)
    f.obstacle(0,-thick/2,width,thick)
    // Fig. A5.1 shows a narrow vertical light between broader ones at
    // the turn. Continue the tower's pair as far as the first arcade.
    // The setback from the drum is inferred from the half-bay spacing.
    const turn=k*(width/2-2.58)
    cross(f,turn,'turn')
    for(const [i,y] of [4.87,7.5].entries()){
      f.aperture({x:turn,width:.135,base:y-.31,top:y+.31})
      f.part('turn-'+i,{x:turn,y,width:.135,height:.62,kind:'slit'})
      f.box(turn,y,-.38,.135,.62,.076,shade)
      for(const side of sides)f.box(turn+side*.136,y,.01,.136,.79,.081,dress)
    }
    // Eight former loggia bays below short horizontal lights.
    for(let i=0;i<8;i++){
      const x=k*(width/2-4.26-i*3.57)
      arcade(f,x,i+1,4.47,2.15,k<0&&i===1)
      grille(f,'cell-'+(i+1),x,7.1,1.38,.76,{rods:6,rails:0,trim:dress,fill:old})
      cross(f,x-k*1.68,i+1)
      if(k===1&&i<4){
        if(i===1){
          const sill=groundLevel(f,x,.6)+.15
          gate(f,'lower-yard',x,1.04,sill,1.97)
          stairs(f,'lower-step',x,sill,1.25)
        }else grille(f,'basement-'+i,x,1.18,.85,.57,{rods:4,rails:0,trim:band})
      }
    }
    for(const y of [4.36,6.98])belt(f,y)
    f.box(0,12.22,-.216,width,.177,.724,dress)
  }
  const length=east.width,deck=material('lead','#514d47')
  for(const y of [2.04,5.82,8.9,12.049])base.box(-length/2,y,0,length,.22,depth-1,y>11?deck:band)
  const draw=mouldings(base,640),lead=new Color(deck.tint)
  draw(lead,[-length,12.159,depth/2],[-length,12.159,-depth/2],[-west.width,12.159,depth/2])
}

// Two uninterrupted tiers of tripartite glazing under the relieving arch.
// Looking through the bars into the atrium the galleries have to carry
// past the transom, not stop at the depth of the masonry.
function atriumEnd(f,k){
  const jamb=material('ashlar','#a38b6f'),start=k>0?1.18:2.45
  for(const [tier,b,t] of [[1,start,6.26],[2,6.56,11.84]]){
    for(const u of [-1,0,1]){
      grille(f,'atrium-'+tier+'-'+u,u*1.37,b,u?.64:1.55,t-b,
        {rods:u?3:8,rails:5,open:true,trim:jamb,depth:.3})
    }
    for(const u of sides)f.box(u*.915,(b+t)/2,.015,.266,t-b,.205,jamb)
  }
  f.box(0,6.41,.011,4.24,.3,.32,band)
  for(const side of sides){
    const rows=25,dy=(11.87-start+.32)/rows
    for(let i=0;i<rows;i++)f.box(1.964*side,start-.32+dy*(i+.5),.065,.516,dy-.025,.212,jamb)
    for(const x of [.915,1.94])f.box(side*x,11.76,.143,.253,.61,.305,jamb)
    for(let n=0;n<19;n++)f.box(side*(7.32-(n%2?.29:.192)),.27+n*.688,.008,n%2?.58:.384,.68,.056,dress)
  }
  f.box(0,11.99,.116,4.64,.19,.52,dress)
  f.box(0,12.15,.078,4.83,.136,.61,jamb)
  grille(f,'lunette',0,12.34,1.67,.72,{rise:.675,rods:8,rails:1,trim:jamb,open:true})
  const draw=mouldings(f,640),colour=new Color(jamb.tint)
  section(archPath(0,12.18,1.96,.86,false),[[0,0],[0,.088],[.085,.126],[.19,.126],[.25,0]],
    (...points)=>draw(colour,...points))
  belt(f,6.42,band,{from:-7.32,to:-2.2})
  belt(f,6.42,band,{from:2.2,to:7.32})
  // Cut the gable vent too. Its lower edge is well above the stone arc.
  const head=face(f,0,0)
  gableFace(head,{width:mainDepth,base:13.16,eaves:13.16,rise:3.52,wall:stone})
  const apex=f.elevation('roof',head,{width:mainDepth,base:13.16,top:16.68,wall:stone})
  apex.aperture({x:0,width:.59,base:15.15,top:15.92,part:'vent'})
  apex.part('vent',{x:0,y:15.535,width:.59,height:.77,kind:'vent'})
  apex.box(0,15.535,-.14,.59,.77,.04,shade)
  for(let i=0;i<5;i++)apex.box(0,15.22+i*.15,-.023,.59,.047,.146,iron,0,0,-.51)
  for(const u of sides)f.beam(u*7.45,13.21,.052,0,16.78,.052,.218,band)
  // Between the old drum and the new prison, only the low neck on the
  // 1876 plan is retained. No glazed tower or elevated tourist walkway.
  if(k<0){
    for(const side of sides)f.box(side*1.59,.02,.99,.38,4.53,2.02,old)
    f.box(0,2.28,.99,3.78,.24,2.13,band)
    f.block(0,1.03,3.56,2.06)
  }else{
    // The semicircle centred on the east gable in fig.7 is read as a
    // basement light well. Keep the grating below the tripartite sill.
    const r=1.88
    revolve(f,new Color(band.tint),[[-.48,r],[.61,r],[.61,r+.063],[.735,r+.063],
      [.735,r-.209],[.61,r-.209],[-.48,r-.209]],{start:-pi/2,angle:pi,steps:18,creases:[1,2,3,4,5]})
    const bars=retain(f,'well-grate')
    for(let i=-9;i<=9;i++){
      const x=i*.177,length=Math.sqrt((r-.11)**2-x*x)
      bars.box(x,.695,length/2,.038,.061,length,iron)
    }
    f.obstacle(0,.43,3.76,.86)
    f.obstacle(0,1.218,3.03,.718)
    f.obstacle(0,1.714,1.96,.356)
  }
}

// Horizontal landings either side of a single full-height light well.
// Cell walls also form the springing for the transverse brick vaults.
function galleries(s){
  const w=mainWidth-2*thick,h=3.25,count=22,rail=retain(s,'gallery')
  s.box(0,2.13,0,w,.21,mainDepth-1,band)
  const vaults=[]
  for(const k of sides){
    const z=k*4.59
    const inner=face(s,0,k*2.35,k>0?pi:0)
    const lowDoor=facade(inner,w,13.4,.12,wash,.235)
    for(let i=1;i<count;i++)s.box((i-11)*2.39,5.58,z,.124,13.8,4.4,old)
    for(let j=0;j<3;j++){
      const floor=2.23+j*h
      if(j){
        s.box(0,floor-.106,z,w,.218,4.45,band)
        s.box(0,floor-.054,1.89*k,w,.12,1.02,iron)
        // Leave both mouths of the first landing clear of balusters.
        const gaps=j===1?[17.44,22.91]:[22.91]
        for(const hand of sides){
          let start=0
          for(const limit of [...gaps,w/2+.53]){
            const stop=limit-.53
            for(const y of [.16,.58,1])s.box(hand*(start+stop)/2,floor+y,k*1.43,stop-start,.058,.056,iron)
            const n=Math.ceil((stop-start)/1.2)
            for(let i=0;i<=n;i++){
              if(i||start||hand>0)rail.box(hand*(start+i*(stop-start)/n),floor+.486,1.43*k,.056,1.061,.055,iron)
            }
            start=limit+.53
          }
        }
      }
      for(let i=0;i<count;i++){
        const x=(i-10.5)*2.39
        const landing=k<0?i===9:i===15||i===7&&j===0
        const doorWidth=landing?1.21:.902,doorHeight=landing?2.21:1.87
        lowDoor(-k*x,floor+doorHeight/2,doorWidth,doorHeight)
        if(!landing){
          s.box(x,floor+.936,k*2.481,doorWidth,doorHeight,.08,oak)
          rail.box(x,floor+1.467,k*2.43,.259,.138,.055,iron)
          rail.box(x+.314,floor+.84,k*2.42,.362,.086,.081,iron)
        }
        vaults.push({x,y:floor,z:k*2.54,yaw:k>0?0:pi})
      }
    }
  }
  repeatRelief(s,vaults,v=>{
    const draw=mouldings(v,90),soffit=new Color('#93866f')
    const path=archPath(0,2.57,1.139,.414,false,3)
    for(let n=1;n<path.length;n++){
      const [a,y]=path[n-1],[b,t]=path[n]
      draw(soffit,[a,y,0],[b,t,0],[b,t,4.25],[a,y,4.25])
    }
  })
  for(const hand of sides){
    const x=hand*22.91
    for(let j=0;j<2;j++){
      const floor=2.23+j*h
      s.box(x,floor+h-.082,0,1.06,.165,2.79,iron)
      if(j)s.box(x-hand*5.47,floor-.082,0,1.06,.165,2.79,iron)
      for(let i=0;i<18;i++)s.box(x-hand*(.641+.243*i),floor+h-(i+.38)*h/18,0,.265,.084,1.18,iron)
      for(const k of sides){
        s.beam(x-hand*.53,floor+h-.105,k*.58,x-hand*4.97,floor-.079,k*.58,.143,iron)
        s.beam(x-hand*.53,floor+h+.827,k*.58,x-hand*4.97,floor+.85,k*.58,.069,iron)
        for(const i of [0,6,12,17])rail.box(x-hand*(.641+.243*i),floor+h-i*h/18+.34,k*.58,.055,1.05,.063,iron)
      }
    }
  }
}

function cellRoof(s){
  // POX0123301 shows a long low line at the ridge and taller, isolated
  // outlets. The division into louvred sections and the flue sizes are inferred.
  const openings=[],curb=retain(s,'ridge-louvres')
  for(const x of [-17.61,-5.87,5.87,17.61]){
    const width=9.8,depth=.72
    openings.push({plan:roofFootprint({x,width,depth})})
    for(const k of sides){
      s.box(x,16.574,.315*k,width,.136,.105,iron)
      for(const y of [16.668,16.757,16.846])s.box(x,y,k*.329,width,.038,.151,slate,0,0,k*.41)
      for(const u of [-2.45,0,2.45])curb.box(x+u,16.749,k*.269,.091,.342,.089,iron)
      s.box(x+k*(width/2-.08),16.72,0,.16,.52,depth,band)
    }
    s.box(x,16.938,0,width+.14,.118,.96,slate)
  }
  for(const k of sides){
    const x=23.94*k,z=6.76*k
    openings.push({plan:roofFootprint({x,z,width:.828,depth:.704})})
    s.box(x,14.034,z,.828,2.57,.704,band)
    for(const y of [14.81,15.26])s.box(x,y,z,1.006,.132,.86,dress)
    for(const t of sides)s.box(x+t*.18,15.134,z,.195,.206,.753,shade)
  }
  roofPlanes(s,{wings:[{width:mainWidth+.045,depth:mainDepth,y:13.16,rise:3.52}],
    openings,colour:slate,thickness:.09})
}

function cellBlock(){
  const base=site(0,0,.10,374.62,mainBearing)
  const s=face(base,0,mainDepth/2)
  const {flank,end}=range('a',s,mainWidth,mainDepth,13.16,stone,
    'NHLE 1369492. POX0123301. Oxford Heritage Walks 5 p.29. Street View Aug 2024 (-15.98,389.35) and (29.15,393.90).',
    'Cell vault sections, grille profiles, internal stairs, vents and colours. Omit hotel glazing and external iron stairs.')
  for(const k of sides){
    const f=flank(k),vents=retain(f,'cell-vent')
    dressedRow(f)
    for(let i=0;i<22;i++){
      const station=(i-10.5)*2.39,x=k*station
      // The C junction interrupts five stations; the chapel spans five
      // on the opposite side. Do not brick up the actual atrium lights.
      if(k>0?i>=13&&i<=17:i>=7&&i<=11)continue
      const landing=i===4||i===18
      for(let j=0;j<=3;j++){
        if(k>0&&i===7&&j<=1){
          if(j){
            gate(f,'west-court-door',x,1.12,2.23,4.52)
            stairs(f,'west-court-steps',x,2.23,1.58)
            f.box(x,4.645,-.041,1.55,.241,.21,dress)
          }
          continue
        }
        const tall=landing||!j,b=tall?(j?j*3.25-.29:.28):j*3.25+1.05
        grille(f,'cell-'+j+'-'+(i+1),x,b,1.07,tall?1.68:.72,
          {rise:.21,pointed:true,rods:tall?6:4,rails:tall?2:1})
        if(!tall)vents.box(x,b-.57,.006,.31,.15,.039,iron)
      }
    }
    // Landing widths above are taken through the masonry to C and to
    // the former chapel. They remain inside the secure footprint.
    for(let j=0;j<3;j++){
      const y=2.23+3.25*j
      f.aperture({x:k>0?10.755:3.585,width:1.21,base:y,top:y+2.21})
    }
    // The narrow weathering of each sill band ends flush on either
    // side of a chase. The rail of the underlying row remains clear.
    for(const y of [2.13,4.19,7.44,10.69])belt(f,y,band,{
      profile:[[0,-.111],[.106,-.111],[.106,.074],[0,.119]]})
    f.box(0,13.084,.043,mainWidth,.207,.31,band)
    for(const i of [-9,-5,-1,3,7,10]){
      if(k>0&&i>2&&i<7||k<0&&i>=-4&&i<1)continue
      // The cast iron chases sit back from the masonry (Oxford Heritage
      // Walks, Book 5 p.29). A projecting drain would give a foothold.
      const u=i*k*2.39
      f.aperture({x:u,width:.174,base:-1.58,top:13.084})
      f.box(u,5.752,-.222,.174,14.664,.184,band)
      f.box(u,5.752,-.081,.127,14.664,.12,iron)
      for(const y of [1.22,4.91,8.15,11.43])vents.box(u,y,-.038,.186,.072,.073,iron)
    }
    atriumEnd(end(k),k)
  }
  galleries(base)
  cellRoof(base)
  return s
}

// The raked chapel occupied the old entrance axis. The machicolations are
// carried out on pairs of block corbels with a real gap between the stones.
function machicolations(f,w,y,count){
  const spacing=w/count
  for(let i=0;i<count;i++){
    const u=spacing*(i-(count-1)/2)
    f.box(u,y-.38,.044,.24,.44,.26,band)
    f.box(u,y-.22,.17,.266,.282,.43,dress)
    f.box(u,y-.096,.174,.317,.134,.53,band)
  }
  f.box(0,y+.13,.101,w+.08,.283,.709,dress)
  f.box(0,y+.353,.164,w+.09,.226,.48,stone)
  f.box(0,y+.5,.145,w+.17,.147,.694,band)
}

function chapel(main){
  const width=10.49,depth=9.925
  const s=face(main,-3.868,-mainDepth)
  const {flank,end}=range('chapel',s,width,depth,13.54,stone,
    'NHLE 1369492. POX0582104. Street View Aug 2024 (16.66,368.18) and (-18.73,345.95).',
    'Sanctuary, rake and floor levels estimated. Four high windows per return. Turret outlets modelled as ventilation.')
  // The flank at the chapel end bears on the older gate. A carries
  // the opposite one right up to the roof.
  const back=flank(-1)
  s.box(0,13.372,-.19,width,.496,.39,stone)
  belt(back,12.92)
  back.box(0,13.55,-.186,width,.226,.64,dress)
  for(const k of sides){
    const f=end(k)
    for(let i=0;i<4;i++){
      const x=k*(i-1.5)*2.01
      grille(f,'chapel-'+i,x,9.49,1.04,2.28,{rise:.21,pointed:true,rods:5,rails:3,open:true})
      if(i===0){
        gate(f,'court',x,1.22,.35,2.67)
        stairs(f,'court-step',x,.35,1.39)
        grille(f,'fan',x,2.67,1.22,.37,{rise:.27,pointed:true,rods:4,rails:0})
      }else grille(f,'office-'+i,x,i===1?1.55:1.83,.97,i===1?1.96:1.72,
        {rise:.21,pointed:true,rods:4,rails:3})
      if(k>0&&i===2)grille(f,'landing',x,5.23,1.19,2.72,{rise:.28,pointed:true,rods:5,rails:3})
    }
    belt(f,5.54)
    machicolations(f,depth-.76,12.98,11)
    for(const j of sides){
      const x=k*(width/2-.29),z=j===1?-.7:-depth+.7
      const u=face(s,x,z)
      const size=1.41,y=j===1?17.43:14.9
      u.box(0,y/2-.53,0,size,y+1.06,size,stone)
      u.block(0,0,size,size)
      for(const a of [0,pi/2,pi,-pi/2]){
        const p=face(face(u,0,0,a),0,size/2)
        machicolations(p,size,y-.71,3)
        for(const t of sides)p.box(t*.276,y-1.76,.005,.125,.715,.047,shade)
      }
      u.box(0,y-.08,0,size+.93,.209,size+.93,dress)
    }
  }
  const apex=face(s,0,-depth/2,pi/2)
  pitch(apex,0,12.94,0,depth-.82,width-.96,.99,slate,stone)
  s.box(0,4.82,-depth/2,width-.92,.21,depth-.98,band)
  // The stepped seating and altar-end opening are seen across the yard
  // through the high lights. Keep their section clear of the sill.
  for(let i=0;i<9;i++){
    const y=8.07+i*.104
    s.box(0,y,-1.03-i*.976,width-.97,.17,.99,wash)
    if(i>1){
      for(const sign of sides){
        s.box(sign*2.31,y+.443,-1.006-i*.976,3.51,.114,.394,oak)
        s.box(sign*2.31,y+.504,-1.189-i*.976,3.51,.848,.109,oak)
      }
    }
  }
  const arch=face(s,0,-.78)
  const draw=mouldings(arch),colour=new Color(dress.tint)
  const path=archPath(0,10.17,2.86,2.38,true,10)
  section([[-2.86,8.01],...path,[2.86,8.01]],[[0,0],[0,.218],[.27,.218],[.27,0]],(...p)=>draw(colour,...p))
}

export function castleCells(){
  debtors()
  const main=cellBlock()
  chapel(main)
  southBlock(main)
}
