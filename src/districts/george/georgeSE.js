import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {house,light,ledge} from '../../union/streetFabric.js'
import {michaelsNorth} from '../../union/michaelsNorth.js'
import {cornmarketHead} from '../central/cornmarketHead.js'
import {entrance} from '../../architecture/door.js'
import {framedSash} from '../../core/sash.js'
import {facade} from '../../core/facade.js'
import {goods as stock} from '../../architecture/shopStock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {spray} from '../../architecture/beddingPlants.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {face,stack} from '../../architecture/range.js'
import {material,masonry} from '../../architecture/materials.js'

// George Street, south side. OS frontage breaks in the printed 25-inch sheet,
// SP 51000 06500 origin. Kelly's 1896/7 via Oxford History, shops_1895.html.
// Later combinations of plots on the sheet are divided among the older trades.
// The EA surface gives ridges of 13–16 m around the west end; the taller
// east-end bank and central replacement blocks are not Victorian evidence.
const stone='#c9b99d',cream='#e5d5b6',brick='#9c5640',buff='#ad7852'
const dark='#302923',iron='#293334',slate='#534f50',glass='#35464b'
const gold='#d1af69',wine='#622b33',green='#233f36',blue='#243748',brown='#593725'
const sides=[-1,1]
// A baseline runs left to right as seen from the pavement. Returns and
// recessed plate glass use the same datum as the main elevation.
export function frontage(p,[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),yaw=-Math.atan2(Z-z,X-x),c=(X-x)/w,t=(Z-z)/w
  const point=(u,v)=>[(x+X)/2+c*u-t*v,(z+Z)/2+t*u+c*v]
  function box(u,y,v,W,H,D,col,roll=0,pitch=0){
    const [a,b]=point(u,v)
    p.box(a,y,b,W,H,D,col,yaw,roll,pitch)
  }
  function cyl(u,y,v,r,R,h,col,n=10,rx=0){
    const [a,b]=point(u,v)
    p.cyl(a,y,b,r,R,h,col,n,0,rx,yaw)
  }
  function label(text,u,y,v,width,height,bg,fg=gold){
    const [a,b]=point(u,v)
    p.sign(text,a,y,b,width,height,bg,fg,yaw)
  }
  function triangle(u,y,v,width,rise,depth,col){
    const [a,b]=point(u,v)
    p.gable(a,y,b,depth,rise,width,col,yaw+Math.PI/2)
    for(const k of sides)box(u+k*width/4,y+rise/2,v+depth/2,Math.hypot(width/2,rise)+.12,.126,.19,stone,-k*Math.atan2(2*rise,width))
  }
  function arch(u,y,v,r,rise,col){
    for(let j=0;j<16;j++){
      const f=(j+.5)*Math.PI/16
      const dx=-r*Math.sin(f),dy=rise*Math.cos(f)
      box(u+r*Math.cos(f),y+rise*Math.sin(f),v,Math.hypot(dx,dy)*.202,.112,.14,col,Math.atan2(dy,dx))
    }
  }
  let opening
  function shell(depth,h,rise,material,across=false,footing=.65){
    const [a,b]=point(0,-depth/2)
    function build(x,y,z,W,H,D){
      const [A,B]=point(x,z)
      masonry(p,A,y,B,W,H,D,material,yaw,material===brick||material===buff?'brick':'ashlar')
    }
    opening=facade(p,w,h,-footing,build)
    build(0,(h-footing)/2,-depth/2-.08,w,h+footing,depth-.16)
    p.footprint(a,b,w,depth,yaw)
    p.obstacle(a,b,w,depth,yaw)
    if(across){
      triangle(0,h,-depth/2,w,rise,depth,material)
      for(const k of sides)box(k*w/4,h+rise/2,-depth/2,Math.hypot(w/2,rise)+.26,.17,depth+.39,slate,-k*Math.atan2(2*rise,w))
    }else{
      p.gable(a,h,b,w,rise,depth,material,yaw)
      for(const k of sides)box(0,h+rise/2,-depth/2+k*depth/4,w+.13,.18,Math.hypot(depth/2,rise)+.28,slate,0,k*Math.atan2(2*rise,depth))
      box(0,h+rise,-depth/2,w+.16,.18,.26,'#885843')
      box(0,h,.03,w,.23,.44,stone)
    }
    const pos=w/2-.54,base=h+rise-.8
    box(pos,base,-depth*.55,.85,3.65,1.24,brick)
    box(pos,base+1.79,-depth*.55,1.04,.19,1.41,buff)
    for(const k of sides)cyl(pos,base+2.26,-depth*.55+k*.32,.115,.168,.77,'#9a4e34')
    for(let y=h-1.58;y>1.6;y-=3.21)for(const k of sides){
      framedSash(box,k*w*.24,y,-depth,1.02,1.57,glass,cream,stone,1,2,-1)
    }
  }
  function sash(u,y,W,H,n=2,v=0,trim=cream){
    const z=opening&&v===0?opening(u,y,W,H):v+.065
    for(const k of sides)box(u+k*(W/2+.067),y,v+.026,.134,H+.18,.19,trim)
    box(u,y+H/2+.062,v+.042,W+.32,.124,.232,trim)
    box(u,y,z-.019,W,H,.038,z<v?{inset:glass}:glass)
    for(let i=1;i<n;i++)box(u+W*(i/n-.5),y,z+.031,.056,H,.069,trim)
    for(const k of [-1,0,1])box(u,y+.073+k*H*.243,z+.037,W,k?.035:.078,.077,trim)
    box(u,y-H/2-.088,v+.057,W+.5,.176,.46,trim)
  }
  function bow(u,y,W,H){
    box(u,y,.37,W,H,.84,stone)
    sash(u,y,W-.4,H-.64,3,.77)
    for(const k of sides){
      box(u+k*W/2,y,.46,.06,H-.67,.47,glass)
      box(u+k*W/2,y,.46,.087,.068,.49,cream)
      box(u,y+k*H/2,.46,W+.23,.17,1,cream)
    }
  }
  function goods(u,width,kind,tint){
    const frame=face(p,...point(u,0),yaw)
    clearPane(face(frame,0,.747),0,1.62,width,2.01)
    box(u,1.63,.031,width,2.13,.066,'#201d19')
    box(u,.295,.32,width,.72,.66,tint)
    for(const k of sides)box(u+k*width/2,1.59,.35,.068,2.13,.61,tint)
    const trade={grocer:'tea',ale:'pub',frames:'prints',baker:'bread',hardware:'iron',tobacco:'cigars'}[kind]??kind
    for(let tier=0;tier<2;tier++){
      const y=.65+tier*.71
      const spacing=trade==='cloth'?.641:trade==='prints'?.569:.529
      const n=Math.floor((width-.082)/spacing)
      box(u,y,.34,width,.055,.58,stone)
      for(let j=0;j<n;j++){
        const q=width*((j+.5)/n-.5)
        if(trade==='flowers'){
          const z=tier?.309:.298
          frame.cyl(q,y+.124,z,.12,.081,.193,{ornament:'#a9684a'},12)
          frame.cyl(q,y+.214,z,.132,.128,.048,{ornament:'#ad6a46'},12)
          // A short flowering pot clears the shelf above. A taller
          // bunch can rise into the dark head of the upper light.
          spray(frame,q,y+.196,z,tier?j+3:[1,4,0][j%3],[wine,cream,gold][j%3],!!tier)
        }else stock(frame,q,y+.0275,j+(u>0?4:0),tier,{trade})
      }
    }
    const count=Math.ceil(width/1.25)
    for(let j=1;j<count;j++)box(u+width*(j/count-.5),1.63,.65,.056,2.08,.08,tint)
    box(u,2.26,.65,width,.064,.086,gold)
    box(u,.59,.64,width,.071,.14,tint)
  }
  function shop(name,trade,tint,door,blind=false,cut=opening){
    box(0,3.015,.314,w,.806,.68,tint)
    box(0,3.45,.41,w,.16,.94,dark)
    label(name,0,3.016,.668,w-.38,.629,tint)
    // The structural block still closes the doorway to the player.
    // Leave room for visitors between the two projecting shop windows.
    for(const [l,r] of [[-w/2,door-.59],[door+.59,w/2]])
      if(r>l)p.obstacle(...point((l+r)/2,.337),r-l,.674,yaw)
    const jambs=[-w/2+.131,door-.689,door+.689,w/2-.131]
    for(const q of jambs){
      box(q,1.33,.324,.193,2.79,.751,tint)
      box(q,.246,.38,.297,.62,.771,dark)
      box(q,2.548,.407,.316,.275,.813,tint)
      box(q,2.446,.819,.301,.054,.08,gold)
    }
    cut?.(door,1.35,1.04,2.38)
    entrance(box,door,.119,1.04,2.38,brown,tint,.16,0,true)
    box(door,.052,.418,1.311,.221,.836,stone)
    for(const j of [0,2]){
      const span=jambs[j+1]-jambs[j]-.17
      if(span>.25)goods((jambs[j]+jambs[j+1])/2,span,trade,tint)
    }
    if(blind)for(let i=0;i<16;i++){
      const u=w*((i+.5)/16-.5),col=i%2?cream:tint
      box(u,2.49,1.339,w/16,.055,1.63,col,0,.34)
      box(u,2.126,2.105,w/16,.206,.052,col)
    }
  }
  return {w,yaw,point,box,wall:shell,arch,triangle,label,sash,bow,shop,cyl}
}

// Drinkwater's 1894 Grapes, the red gable and triple-arched bar front
// in Oxford History's photograph, with the door on the right.
function grapes(f){
  const {w,box,triangle,cyl,arch,label}=f
  box(0,5.29,.099,w*.49+.39,2.37,.31,stone)
  for(let i=-1;i<=1;i++){
    box(i*w*.155,5.32,.28,w*.14,2.09,.098,glass)
    box(i*w*.155,5.74,.34,w*.14,.089,.144,stone)
    box(i*w*.255,1.634,.154,w*.251,2.688,.319,wine)
    box(i*w*.255,2.04,.336,w*.219,1.52,.103,glass)
    arch(i*w*.255,2.176,.456,w*.123,.46,wine)
    for(let j=-2;j<=2;j++)box(i*w*.255+j*w*.043,2.352,.417,.022,.364,.022,iron)
  }
  box(w*.255,1.239,.414,w*.217,2.123,.121,wine)
  box(w*.255+.34,1.133,.49,.057,.207,.079,gold)
  for(let i=0;i<8;i++){
    const u=-w*.357+i*w*.064
    box(u,.62,.337,w*.061,.809,.066,gold)
    box(u,.62,.389,w*.054,.746,.062,wine)
  }
  triangle(0,6.61,.187,w*.56,.889,.373,stone)
  box(0,6.53,.249,w*.58,.157,.478,cream)
  for(const k of sides){
    box(k*w*.424,1.678,.229,.46,3.556,.541,stone)
    box(k*w*.43,5.292,.15,.104,3.03,.172,iron)
    box(k*w*.424,2.8,.62,.103,.151,.648,iron)
    cyl(k*w*.424,2.827,.939,.169,.112,.379,{gas:cream},4)
    cyl(k*w*.424,3.108,.939,.039,.234,.187,iron,4)
  }
  box(0,3.264,.263,w*.914,.778,.625,stone)
  arch(0,2.356,.546,w*.382,.54,stone)
  label('THE GRAPES',0,3.335,.589,w*.692,.424,stone,dark)
  box(0,3.772,.331,w*.969,.173,.851,stone)
  cyl(0,9.93,0,.024,.118,.485,stone,8)
}

// Bellamy, POX0102983 (1899), looking out of Gloucester Street. A deep
// fascia on the left and a much smaller case on the right flank a plain
// door. The uninterrupted eaves and two wide attic sashes matter more here
// than the modern plot breaks. Reading the pair as Curtis and Joyner from
// the OS post-office mark is tentative. Neither legend is legible enough
// to transcribe. Keep the 1896/7 directory names and omit the hanging clock.
export function southEastShops(){
  const source='Kelly 1896/7 via Oxford History, shops_1895.html. OS 1900, Worcester Street fig.10.'
  const cover=material('slate',slate),clay=material('brick',brick)
  const post=[148.56,136.62],inn=[137.12,139.07],corner=[129.4,140.83]
  const {front:f,rear}=mitredRange({
    id:'george/south-east/31-33',period:1897,from:post,to:inn,next:corner,depth:12.6,eaves:9.39,
    wall:material('render','#d5c6ad'),roof:{rise:2.56,cover},
    source:source+' F.A. Bellamy POX0102983, paired shops, eaves and upper sashes.',
    inferred:'Attribution to 31–33, shared depth, concealed east window, lettering, colours and yard joinery.'
  })
  // In the plate the two axes are 70 px apart. Both heads lie 9 px below
  // the gutter. Only the west first-floor sash is wholly in view.
  for(const k of sides){
    const x=k*f.w*.238
    for(const [j,y,width,height] of [[1,5.42,1.57,1.79],[2,7.97,1.62,1.46]]){
      f.opening({id:'sash-'+k+'-'+j,x,y,width,height,kind:'sash',lights:2,rows:2})
      f.box(x,y+height/2+.073,.036,width+.21,.135,.19,j===1?stone:'#b9a98e')
      rear.opening({id:'back-'+k+'-'+j,x:k*rear.w*.252,y,width:1.16,height:height-.13,kind:'sash'})
    }
    rear.door({id:'yard-'+k,x:k*1.23,width:.97,height:2.18,paint:brown,kind:'boarded'})
    rear.opening({id:'scullery-'+k,x:k*3.96,y:1.63,width:1.25,height:1.39,kind:'casement',lights:2})
  }
  const width=f.w/2-.68
  f.shop({id:'post-office',x:-(width/2+.68),width,name:'C. CURTIS',tint:green,trade:'jars',entry:-1})
  f.sign('POST OFFICE',-(width/2+.68),4.001,.108,width,.52,green,cream)
  f.door({id:'rooms',x:0,width:.99,height:2.38,paint:brown,fanHeight:.42,fanlight:'square'})
  f.shop({id:'watchmaker',x:width/2+.68,width:width-.5,name:'A. JOYNER',tint:blue,trade:'clock',lights:1,entry:1})
  f.box(0,9.33,.154,f.w,.112,.24,iron)
  f.cyl(f.w/2-.127,4.72,.148,.056,.056,9.44,iron,10)
  stack(f,f.w/2-1.02,11.84,-6.3,3,clay)
  // East of New Inn Hall Street. Retain the surveyed corner and the
  // inferred four-by-five grid, turning the bands round the cut return.
  const end=[116.6,143.71]
  const {front:bar,rear:yard}=mitredRange({
    id:'george/south-east/35',period:1897,from:inn,to:corner,previous:post,next:end,
    depth:11.74,eaves:10.34,wall:material('brick',buff),roof:{rise:2.71,cover},source,
    inferred:'Bow, pub joinery, upper openings and rear entrance. The inn closed in 1934.'
  })
  bar.shop({name:'DRUID’S HEAD',trade:'pub',tint:wine,entry:0,arched:true})
  bar.bay({id:'bow',width:5.14,frontWidth:3.74,projection:.81,lights:3,columns:2,
    y:5.43,height:2.06,surround:stone,trim:cream,brackets:true})
  for(const i of [-1,0,1]){
    bar.opening({id:'upper-'+i,x:i*2.46,y:8.68,width:1.32,height:1.59,kind:'sash'})
    for(const j of [0,1])yard.opening({id:'yard-'+j+'-'+i,x:i*2.44,y:5.43+j*3.25,width:1.13,height:1.61,kind:'sash'})
  }
  yard.door({id:'cellar-yard',x:-1.86,width:1.32,height:2.24,paint:brown,kind:'boarded'})
  stack(bar,-2.78,12.78,-5.87,3,clay)

  const {front:shop,rear:store,ends}=mitredRange({
    id:'george/south-east/37',period:1897,from:corner,to:end,previous:inn,
    depth:15.82,eaves:12.12,wall:clay,roof:{rise:3.64,cover},source,
    inferred:'Height guided by later Earth oblique and EA DSM at E451121. Bays, bands, signage and return towards Liberal Hall conjectural.'
  })
  const side=ends[1]
  shop.shop({name:'ROBERT TWINING  •  GROCER',trade:'tea',tint:green,entry:0,return:'bow',style:'iron'})
  for(const [plane,n] of [[shop,4],[side,5]]){
    for(const y of [3.78,6.48,9.24,12.07])plane.box(plane===shop?.137:0,y,.079,plane.w+(plane===shop?.274:0),.16,.39,stone)
    for(const k of sides)for(let j=0;j<17;j++){
      const span=j%2?.46:.69
      const turn=plane===shop&&k===1?.255:0
      plane.box(k*(plane.w-span+turn)/2,4.08+j*.466,.087,span+turn,.393,.336,stone)
    }
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*(plane.w-1.11)/n
      for(let j=0;j<3;j++)plane.opening({id:'room-'+j+'-'+i,x,y:5.16+2.74*j,width:1.32,height:1.84,
        kind:'segmental',rise:.25,lights:2,rows:4})
      if(plane===side)plane.opening({id:'display-'+i,x,y:1.69,width:2.06,height:2.11,
        kind:'fixed',lights:3,rows:2,trim:material('paint',green)})
    }
  }
  side.opening({id:'attic',x:0,y:13.22,width:1.07,height:1.34,kind:'sash'})
  side.box(0,3.18,.108,side.w,.76,.36,green)
  side.sign('R. TWINING   •   TEA & PROVISIONS',0,3.18,.32,10.82,.61,green,gold)
  side.sign('NEW INN HALL STREET',-5.26,4.16,.29,3.28,.398,iron,cream)
  shop.sign('GEORGE STREET',4.72,4.16,.29,2.66,.398,iron,cream)
  shop.box(0,12.49,0,shop.w,.79,.43,clay)
  shop.box(0,12.91,.087,shop.w+.19,.157,.68,stone)
  for(let j=.24;j<shop.w;j+=.45)shop.box(j-shop.w/2,11.83,.174,.19,.30,.36,stone)
  for(const x of [-4.36,-1.46,1.46,4.36])for(const j of [0,1,2])
    store.opening({id:'store-'+x+'-'+j,x,y:5.16+j*2.74,width:1.18,height:1.62,kind:'sash'})
  store.door({id:'goods',x:0,width:1.56,height:2.45,paint:green,kind:'boarded'})
  stack(shop,-4.96,15.26,-7.91,4,clay)
}

export function georgeSE(s){
  // NLS 25-inch city plate. Run from Cornmarket to Curtis's shop.
  // Names are period occupiers; displays and lost elevations are interpreted.
  // Each row gives west end, depth, eaves, roof rise, finish and joinery.
  const plots=[
    [[231.4,113.48],9.4,9.32,2.59,stone,'HEWLETT  •  PASTRY COOK','baker',green,'blind'],
    [[224.1,116.31],12.8,9.15,3.01,brick,'HOPE & ANCHOR','ale',wine,'bay'],
    [[213,120.45],9.7,7.04,2.66,cream,'G. W. COOPER  •  BAKER','baker',brown,'dormer'],
    [[207.4,122.55],16.6,6.95,2.79,brick,'THE GRAPES','ale',wine,'grapes'],
    [[201.91,124.58],16.3,9.68,2.7,buff,'W. ROGERS  •  TAILOR','cloth',blue,'parapet'],
    [[197.04,126.04],11.1,9.29,2.32,stone,'O. HARVEY  •  CORN','corn',brown,'flat'],
    [[191.93,127.25],13.3,9.81,2.46,brick,'BAXTER & CO.','boots',blue,'gable'],
    [[187.19,128.25],12.2,7.28,2.55,buff,'K. A. PRATT','flowers',green,'blind'],
    [[182.53,129.26],13.5,9.6,2.68,stone,'S. WHITCOMB','cloth',wine,'bay'],
    [[176.6,130.49],18.3,10.72,3.46,brick,'WILLIAM BAKER & CO.','frames',brown,'factory'],
    [[171.2,131.64],13.65,10.353,2.685,stone,'CHARITY ORGANIZATION SOCIETY','books',green,'parapet'],
    [[164.19,133.19],19.2,9.149,3.11,buff,'T. A. HUGGINS  •  COACH MAKER','coach',blue,'factory'],
    [[157.4,134.63],16.5,10.86,3.53,brick,'HILLS & ROWNEY','frames',brown,'gable'],
    [[154.02,135.41],10.3,8.82,2.35,cream,'BLAGROVE','barber',wine,'flat'],
    [[148.56,136.62],15.7,10.92,3.16,brick,'HILLS & ROWNEY','frames',brown,'dormer'],
  ]
  let start=[237.2,111.22]
  for(const [stop,depth,h,rise,col,name,trade,tint,style] of plots){
    const w=Math.hypot(stop[0]-start[0],stop[1]-start[1])
    const door=w>6.6||style==='factory'?0:w/2-.926
    const t=.5+door/w,p=s.level(start[0]+t*(stop[0]-start[0]),start[1]+t*(stop[1]-start[1]))
    const f=frontage(p,start,stop),{box,sash,arch,triangle,bow,label,cyl}=f
    f.wall(depth,h,rise,col,style==='grapes'||style==='gable')
    start=stop
    if(style==='grapes'){grapes(f);continue}
    const rows=Math.round((h-3.34)/3.14),n=Math.max(2,Math.round(w/2.43))
    for(let j=0;j<rows;j++){
      const y=3.52+(h-3.52)*(j+.52)/rows
      if(j===0&&style==='bay'){bow(0,y,w*.651,2.657);continue}
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5),W=Math.min(w/n-.645,1.41),H=j===0?1.93:1.48
        sash(u,y,W,H,style==='factory'?4:2)
        if(style==='factory'){
          arch(u,y+H/2+.097,.19,W/2+.146,.397,stone)
          box(u,y+H/2+.49,.235,.194,.24,.28,cream)
        }else box(u,y+H/2+.217,.093,W+.43,.166,.365,stone)
      }
    }
    if(style==='factory'){
      box(0,1.52,.12,w-.37,3.07,.29,tint)
      for(let j=-8;j<=8;j++)box(j*(w-.4)/17,1.48,.311,(w-.4)/17-.021,2.89,.095,brown)
      for(const k of sides){
        for(const y of [.56,2.36])box(k*w*.282,y,.392,w*.365,.114,.086,iron)
        box(k*w*.467,1.541,.21,.382,3.12,.649,stone)
      }
      label(name,0,3.192,.413,w-.17,.526,tint)
      if(trade==='coach'){
        cyl(0,1.646,.527,.811,.811,.098,iron,24,Math.PI/2)
        cyl(0,1.646,.591,.721,.721,.044,brown,24,Math.PI/2)
        for(let i=0;i<8;i++)box(0,1.646,.633,1.49,.054,.056,stone,i*Math.PI/8)
        cyl(0,1.646,.678,.123,.123,.149,iron,10,Math.PI/2)
      }
    }else f.shop(name,trade,tint,door,style==='blind')
    if(style==='parapet'){
      box(0,h+.387,0,w,.79,.43,col)
      box(0,h+.824,.087,w+.19,.157,.681,stone)
      for(let j=.24;j<w;j+=.45)box(j-w/2,h-.24,.174,.19,.301,.361,stone)
    }
    if(style==='dormer')for(const k of sides){
      const u=k*w*.224
      box(u,h+.914,-1.75,1.61,1.955,3.52,col)
      sash(u,h+.915,1.079,1.184)
      triangle(u,h+1.902,-.085,1.84,.865,.53,col)
    }
    if(style==='gable')sash(0,h+.95,1.12,1.27)
  }

  southEastShops()
  cornmarketHead()
  michaelsNorth(s)
  michaelsYards(s)
}

// North side of St Michael's Street. The narrow courts link the two
// streets visually but the party walls and workshops close off the yards.
export function michaelsYards(s){
  // Return beside the grocer and the low cross ranges through the yards.
  // OS cross-hatching distinguishes buildings from open courts. Eaves
  // and materials are inferred, especially under later rebuilt premises.
  for(const [a,b,A,B,depth,h,finish=buff] of [
    // Stop at the Liberal Hall workshop and at the transverse range
    // behind St Michael’s Street. The court divisions are inferred.
    [141.54,170.32,145.44,168.78,6.86,5.91,stone],
    [145.78,167.33,152.44,164.67,5.42,4.73,brick],
    [145.45,174.51,152.26,171.49,3.6,4.14,stone],
    [153.22,159.67,155.56,165.44,2.37,5.73,brick],
    [162.52,158.36,169.11,155.67,5.63,5.79,brick],
    [160.67,159.0,157.11,151.22,2.76,5.02,cream],
    [162.56,158.22,158.89,145.11,2.57,6.64,brick],
    [169.26,155.69,174.87,153.52,3.76,4.37,buff],
    [186.22,148.56,189.89,147.56,4.89,5.31,brick],
    [189.78,147.78,196.33,146.67,6.05,5.47,buff],
    [196.44,146.67,207.78,145.11,5.85,6.09,brick],
    [190.0,150.11,196.0,148.67,2,3.42,brick],
    [221.0,139.33,228.33,136.89,8.83,5.69,buff],
    [228.44,136.89,233.44,135.22,7.45,6.97,brick],
    [233.67,135.22,238.56,133.56,8.47,6.13,stone],
    [238.67,133.44,242.22,132.22,7.15,5.83,buff],
    [239.0,135.89,241.0,142.78,3.66,5.31,stone],
    [137.1,161.97,155.13,155.33,3.51,4.035],
    [158.92,167.01,166.12,163.99,4.383,4.814],
    [182.84,152.88,187.43,151.86,2.35,4.35],
    [218.32,143.67,230.44,139.37,3.03,3.891],
  ]){
    const wall=material(finish===brick||finish===buff?'brick':'ashlar',finish)
    const {front:f,rear}=house(s,{id:'st-michaels/yards/'+a,from:[a,b],to:[A,B],depth,
      eaves:h,rise:depth*.235,wall,cover:material(h>5?'slate':'tile',h>5?slate:'#825244'),
      source:'OS city plate SP 512 062. Rear workshops between George and St Michael’s.',
      inferred:'Uses, roof profiles, door and loft arrangements, party walls.'})
    const n=Math.max(1,Math.round(f.w/2.89)),paint=finish===brick?green:brown
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5)
      if(!j){
        historicDoor(f,{id:'yard',x:u,width:1.586,height:2.461,paired:true,boards:5,
          sill:.059,paint,head:'segmental',rise:.191,hardware:'strap',trim:stone})
        ledge(f,u,2.682,1.94)
      }else light(f,'bench-'+j,u,1.917,1.305,1.157,3,'casement',3)
      if(h>6)light(f,'upper-'+j,u,4.644,1.077,1.508)
      if(h>3.94&&n>1)light(rear,'high-'+j,-u,h-1.161,1.072,.917,3,'fixed',2)
    }
  }
}
