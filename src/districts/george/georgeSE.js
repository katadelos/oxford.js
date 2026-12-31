import {shopCourts,workshopMargin} from './georgeShopCourts.js'
import {georgeShops} from './georgeShops.js'
import {pavedApron} from '../../survey/pavedApron.js'
import {crate} from '../west/wharfHoist.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {historicDoor} from '../../architecture/craft/historicDoor.js'
import {retain} from '../../core/placement.js'
import {house,light,ledge,fillet,lobby,gutter,architrave} from '../../union/streetFabric.js'
import {michaelsNorth} from '../../union/michaelsNorth.js'
import {cornmarketHead} from '../central/cornmarketHead.js'
import {entrance} from '../../architecture/door.js'
import {framedSash} from '../../core/sash.js'
import {facade} from '../../core/facade.js'
import {goods as stock} from '../../architecture/shopStock.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {spray} from '../../architecture/beddingPlants.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {face,stack,groundLevel} from '../../architecture/range.js'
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
    id:'george/south-east/31-33',period:1900,from:post,to:inn,next:corner,
    // No.29's dormers sit on a square-ended pitch. Follow that return
    // to its far corner rather than bisecting the turn in the frontage.
    leftBoundary:[151.52092,149.98084],frontDepth:.848,rearDepth:.39,depth:12.6,eaves:9.39,
    wall:material('render','#d5c6ad'),roof:{rise:2.56,cover},
    source:source+' F.A. Bellamy POX0102983, paired shops, eaves and upper sashes.',
    inferred:'Attribution to 31–33, shared depth, concealed east window, lettering, colours and yard joinery.'
  })
  // In the plate the two axes are 70 px apart. Both heads lie 9 px below
  // the gutter. Only the west first-floor sash is wholly in view.
  for(const k of sides){
    const x=k*f.w*.238
    for(const [j,y,width,height] of [[1,5.42,1.57,1.79],[2,7.97,1.62,1.46]]){
      light(f,'sash-'+k+'-'+j,x,y,width,height,2,'sash',2,undefined,{blind:k<0&&j===1?.42:0})
      f.box(x,y+height/2+.073,.036,width+.21,.135,.19,j===1?stone:'#b9a98e')
      light(rear,'back-'+k+'-'+j,k*rear.w*.252,y,1.16,height-.13,2)
    }
    historicDoor(rear,{id:'yard-'+k,x:k*1.23,width:.97,height:2.18,
      paint:brown,kind:'boarded',head:'square',trim:stone,z:-.196})
    rear.opening({id:'scullery-'+k,x:k*3.96,y:1.63,width:1.25,height:1.39,kind:'casement',lights:2})
  }
  // POX0102887, August 1910, for the character of the service
  // ranges closer to Cornmarket. The loading hood and positions of
  // packing cases in Curtis's yard are an interpretation.
  pavedApron(rear,-rear.w/2+.134,0,rear.w-.268,.936,12,1,.064,.034)
  const hood=retain(face(rear,1.23,0),'loading-hood')
  for(const k of sides){
    const u=k*.793
    hood.box(u,2.429,.038,.086,.561,.093,brown)
    hood.box(u,2.671,.576,.083,.106,1.197,brown)
    hood.beam(u,2.201,.057,u,2.641,.967,.076,brown)
    for(const y of [2.261,2.588])hood.cyl(u,y,.095,.021,.021,.033,iron,8,0,Math.PI/2)
  }
  hood.box(0,2.683,1.154,1.916,.147,.079,brown)
  hood.box(0,2.852,.603,1.985,.056,1.269,material('lead','#777978'),0,0,.152)
  for(let i=-2;i<=2;i++)hood.box(i*.452,2.884,.603,.032,.044,1.269,iron,0,0,.152)
  crate(rear,-2.936,groundLevel(rear,-2.936,4.243),4.243)
  const width=f.w/2-.68
  recessedShop(f,{id:'post-office',x:-(width/2+.68),width,setback:.397,
    shop:{name:'C. CURTIS',number:31,tint:green,trade:'post',entry:-1,return:'square',lights:2}})
  f.sign('POST OFFICE',-(width/2+.68),4.001,.108,width,.52,green,cream)
  lobby(f,0,.913,2.28,{paint:brown,fan:.41,setback:.564})
  recessedShop(f,{id:'watchmaker',x:width/2+.68,width:width-.5,setback:.534,
    shop:{name:'A. JOYNER',number:33,tint:blue,trade:'clock',lights:1,entry:1,return:'splay'}})
  ledge(f,0,9.058,f.w,fillet)
  gutter(f,9.39)
  gutter(rear,9.39)
  stack(f,f.w/2-1.02,11.84,-6.3,3,clay)
  // East of New Inn Hall Street. Retain the surveyed corner and the
  // inferred four-by-five grid, turning the bands round the cut return.
  const end=[116.6,143.71]
  const {front:bar,rear:yard}=mitredRange({
    id:'george/south-east/35',period:1900,from:inn,to:corner,previous:post,next:end,
    depth:11.74,eaves:10.34,frontDepth:.879,rearDepth:.39,wall:material('brick',buff),roof:{rise:2.71,cover},source,
    inferred:'Bow, pub joinery, upper openings and rear entrance. The inn closed in 1934.'
  })
  recessedShop(bar,{id:'bar',setback:.483,shop:{name:'DRUID’S HEAD',trade:'pub',number:35,
    tint:wine,style:'oak',entry:0,arched:true,return:'bow'}})
  ledge(bar,0,6.81,bar.w,fillet)
  gutter(bar,10.34)
  gutter(yard,10.34)
  bar.bay({id:'bow',width:5.14,frontWidth:3.74,projection:.81,lights:3,columns:2,
    y:5.43,height:2.06,surround:stone,trim:cream,brackets:true})
  for(const i of [-1,0,1]){
    light(bar,'upper-'+i,i*2.46,8.68,1.32,1.59,3)
    architrave(bar,i*2.46,8.68,1.32,1.59,true)
    for(const j of [0,1])yard.opening({id:'yard-'+j+'-'+i,x:i*2.44,y:5.43+j*3.25,width:1.13,height:1.61,kind:'sash'})
  }
  historicDoor(yard,{id:'cellar-yard',x:-1.86,width:1.32,height:2.24,
    paint:brown,kind:'boarded',head:'segmental',paired:true,rise:.212,z:-.152})
  pavedApron(yard,-3.3,0,5.727,1.042,6,1,.054,.032)
  for(const x of [.631,2.215])light(yard,'kitchen-'+x,x,1.698,1.061,1.226,2,'casement',3)
  stack(bar,-2.78,12.78,-5.87,3,clay)

  const {front:shop,rear:store,ends}=mitredRange({
    id:'george/south-east/37',period:1900,from:corner,to:end,previous:inn,
    depth:15.82,eaves:12.12,frontDepth:.875,endDepth:{1:.864},rearDepth:.38,wall:clay,roof:{rise:3.64,cover},source,
    inferred:'Height guided by later Earth oblique and EA DSM at E451121. Bays, bands, signage and return towards Liberal Hall conjectural.'
  })
  const side=ends[1]
  recessedShop(shop,{id:'grocer',setback:.578,shop:{name:'ROBERT TWINING  •  GROCER',number:37,
    trade:'grocer',displayTrades:['grocer','jars'],tint:green,entry:0,return:'bow',style:'iron'}})
  recessedShop(side,{id:'provisions',x:.24,width:side.w-1.51,setback:.473,
    shop:{name:'R. TWINING   •   TEA & PROVISIONS',trade:'tea',displayTrades:['tea','grocer'],
      tint:green,entry:'both',return:'splay',style:'iron',lights:6}})
  // The front glass turns as far as the return jamb. Close the side
  // of the case against the brick pier with a matching recessed panel.
  const postCase=retain(side,'corner-panel'),cheek=-side.w/2+.449
  postCase.box(cheek,1.786,.036,1.107,3.818,.112,green)
  for(const [y,h] of [[.286,.395],[1.658,2.197],[3.238,.483]]){
    postCase.box(cheek,y,.098,.926,h,.039,'#172e29')
    postCase.box(cheek,y,.123,.826,h-.086,.034,material('paint',green))
  }
  for(const y of [.448,2.792,3.496])ledge(postCase,cheek,y,1.136,fillet,.092,green,.117)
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
    }
  }
  side.opening({id:'attic',x:0,y:13.22,width:1.07,height:1.34,kind:'sash'})
  side.sign('NEW INN HALL STREET',-5.26,4.16,.29,3.28,.398,iron,cream)
  shop.sign('GEORGE STREET',4.72,4.16,.29,2.66,.398,iron,cream)
  shop.box(0,12.49,0,shop.w,.79,.43,clay)
  shop.box(0,12.91,.087,shop.w+.19,.157,.68,stone)
  for(let j=.24;j<shop.w;j+=.45)shop.box(j-shop.w/2,11.83,.174,.19,.30,.36,stone)
  for(const x of [-4.36,-1.46,1.46,4.36])for(const j of [0,1,2])
    store.opening({id:'store-'+x+'-'+j,x,y:5.16+j*2.74,width:1.18,height:1.62,kind:'sash'})
  store.door({id:'goods',x:0,width:1.56,height:2.45,paint:green,kind:'boarded'})
  pavedApron(store,-2.117,0,4.234,1.328,5,2,.052,.029)
  for(const x of [-4.384,-2.612,2.612,4.384])light(store,'pantry-'+x,x,1.633,1.154,1.397,2,'casement',3)
  gutter(store,12.12)
  stack(shop,-4.96,15.26,-7.91,4,clay)
}

export function georgeSE(s){
  // NLS 25-inch city plate. Run from Cornmarket to Curtis's shop.
  // Names are period occupiers; displays and lost elevations are interpreted.
  // Each row gives west end, depth, eaves, roof rise, finish and joinery.
  // Use the Grapes party-wall normal for Cooper's square-ended roof.
  const plots=[
    [[231.4,113.48],9.4,4.135,1.682,stone,'HEWLETT  •  PASTRY COOK','confectioner',green,'blind'],
    [[224.1,116.2875],10.25,9.15,3.01,brick,'HOPE & ANCHOR','pub',wine,'crest'],
    [[213,120.45],8.882,7.04,2.66,cream,'G. W. COOPER  •  BAKER','bread',brown,'dormer'],
    [[207.4,122.55],16.6,8.113,3.412,brick,'THE GRAPES','ale',wine,'grapes'],
    [[201.91,124.58],16.3,9.68,2.7,buff,'W. ROGERS  •  TAILOR','tailor',blue,'parapet'],
    [[197.04,126.04],11.1,9.29,2.32,stone,'O. HARVEY  •  CORN','corn',brown,'flat'],
    [[191.93,127.25],11.627,9.81,2.46,brick,'BAXTER & CO.','boots',blue,'gable'],
    [[187.19,128.25],10.661,7.28,2.55,buff,'K. A. PRATT','flowers',green,'blind'],
    [[182.53,129.26],11.981,9.6,2.68,stone,'S. WHITCOMB','hats',wine,'bay'],
    [[176.6,130.49],17.045,10.72,3.46,brick,'WILLIAM BAKER & CO.','chair',brown,'factory'],
    [[171.2,131.64],13.65,10.353,2.685,stone,'CHARITY ORGANIZATION SOCIETY','office',green,'parapet'],
    [[164.19,133.19],17.126,9.149,3.11,buff,'T. A. HUGGINS  •  COACH MAKER','coach',blue,'factory'],
    [[157.4,134.63],14.162,10.86,3.53,brick,'HILLS & ROWNEY','prints',brown,'gable'],
    [[154.02,135.41],8.81,8.82,2.35,cream,'BLAGROVE','barber',wine,'flat'],
    [[148.56,136.62],13.685,10.92,3.16,brick,'HILLS & ROWNEY','prints',brown,'dormer'],
  ]
  georgeShops(s,plots)
  southEastShops()
  cornmarketHead()
  michaelsNorth(s)
  michaelsYards(s)
  shopCourts(s)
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
    workshopMargin(s,rear,a)
    const n=Math.max(1,Math.round(f.w/2.89)),paint=finish===brick?green:brown
    if([221,228.44,233.67,196.44,145.78].includes(a)){
      stack(f,-f.w/2+.762,h+depth*.235-.096,-depth/2,a===221?3:2,material('brick',brick))
      gutter(f,h)
    }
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
