import {retain} from '../../core/placement.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {groundLevel,gradedSill,sides,pi} from '../../architecture/range.js'
import {mouldings} from '../../architecture/nearby.js'
import {section,archPath} from '../../architecture/profiles.js'
import {scroll,collar} from '../../architecture/craft/wrought.js'
import {doorcase,light} from '../../union/streetJoinery.js'
import {ledge,dress,old,iron,putty,stone} from '../../union/streetFabric.js'

const paint=['#33423b','#473434','#213849','#574037','#343331']
const drapes=['#97715e','#c1b091','#746953','#b29874','#817363','#bdb69e']
const dark=material('iron','#1e211d'),lead=material('lead','#746f63')

// Jan 2021 (54.09,-118.56), east side. Six over six with the box
// set well back from the arris. Shades and open sashes are conjectural.
export function domestic(f,id,x,y,w,h,i,n=3,rows=4){
  const j=i+Math.floor(y)
  light(f,id,x,y,w,h,n,'sash',rows,putty,{
    drape:j%4===2?undefined:drapes[i%drapes.length],
    blind:j%4===2?.23:j%7===3?.51:0,
    lift:j%5===0?.113:0
  })
}

// Keep the exposed part of the cellar window and dark return over the
// uncut terrain. An angle frame with removable parallel bars rests in
// the flags. Leave the middle bearer below the surface of the grating.
export function cellar(f,x,width,index=0){
  const level=groundLevel(f,x,.46)+.143
  light(f,'cellar-'+index,x,level+.169,width,.81,3,'sash',2,putty)
  const g=retain(f,'lightwell'),a=width/2+.052,n=Math.round(width/.063)
  g.box(x,level-.038,.465,2*a,.021,.932,dark)
  for(const k of sides){
    g.box(x+k*(a-.012),level-.014,.465,.024,.039,.93,iron)
    g.box(x+k*(a+.051),level-.051,.47,.101,.098,.944,old)
    for(const z of [.079,.852])g.cyl(x+k*(a-.012),level+.007,z,.008,.008,.006,lead,6)
  }
  for(const z of [.019,.466,.91])g.box(x,level-(z===.466?.022:.01),z,2*a,.024,.041,iron)
  for(let j=0;j<=n;j++){
    const u=x+width*(j/n-.5)
    g.box(u,level-.008,.461,.016,.021,.868,iron)
    for(const z of [.052,.874])g.box(u,level-.006,z,.024,.017,.019,lead)
  }
}

// The bowed pair opposite the hooded entrances is carried on two
// turned shoes. Pin the narrow returns to the masonry above the sill.
export function guard(f,x,y,curled){
  const g=retain(f,'guard'),z=.315,top=y+(curled?.518:.443)
  for(const h of [y+.039,top])g.box(x,h,z,1.443,.028,.046,iron)
  for(const k of sides){
    const u=x+k*.692
    for(const h of [y+.039,top]){
      g.box(u,h,.151,.031,.026,.354,iron)
      g.box(u,h,.018,.076,.083,.041,iron)
      g.cyl(u,h+.028,.044,.009,.009,.013,iron,8,0,pi/2)
    }
    g.box(u,(top+y)/2,z,.031,top-y+.054,.031,iron)
    if(curled){
      scroll(g,{x:x+k*.319,y:y+.269,z,radius:.239,hand:k,start:-pi/2,
        width:.022,to:[u,y+.039,z]})
      scroll(g,{x:x+k*.542,y:y+.374,z,radius:.121,hand:-k,start:pi/2,
        width:.017,to:[u,top,z]})
    }
  }
  for(let j=curled?0:-5;j<=(curled?0:5);j++){
    const u=x+j*.114
    g.box(u,(top+y)/2,z,.016,top-y,.021,iron)
    collar(g,{x:u,y:y+.071,z,r:.021,colour:iron})
    if(!curled&&j%2===0)for(const k of sides)
      scroll(g,{x:u+k*.054,y:top-.102,z,radius:.054,hand:k,start:k>0?pi:0,
        width:.011,to:[u,y+.146,z]})
  }
}

const bead=[[0,-.012],[0,.039],[.009,.046],[.017,.046],[.031,.037],[.048,.029],
  [.062,.034],[.071,.054],[.085,.054],[.091,.041],[.091,-.012]]
const nose=[[-.081,-.044],[.013,-.044],[.024,-.04],[.031,-.026],[.03,-.01],[.022,-.003],[-.08,0]]
const cyma=[[-.042,0],[.041,0],[.047,.012],[.051,.029],[.063,.041],[.102,.053],
  [.11,.068],[.114,.092],[.132,.092],[.132,.113],[-.038,.113]]
function hood(f,x,sill,head){
  const g=retain(f,'pediment'),rise=.294,a=.837
  for(const k of sides){
    const u=x+k*.704
    g.box(u,(head+sill)/2,.072,.226,head-sill,.172,stone)
    g.cyl(u,(head+sill)/2,.154,.097,.124,head-sill-.351,dress,24)
    for(const [y,r,R,h] of [
      [.181,.14,.149,.036],[.213,.147,.124,.029],[.239,.12,.134,.023],
      [.267,.134,.122,.032],[.29,.121,.13,.012]])g.cyl(u,sill+y,.154,r,R,h,dress,24)
    for(const [y,r,R,h] of [[.255,.108,.107,.016],[.217,.117,.11,.025],
      [.197,.129,.118,.014],[.164,.146,.123,.051],[.126,.151,.149,.026]])
      g.cyl(u,head-y,.154,r,R,h,dress,24)
    g.box(u,sill+.083,.152,.307,.166,.357,stone)
    g.box(u,head-.063,.151,.316,.107,.361,dress)
  }
  g.gable(x,head+.137,.151,.31,rise,2*a,stone,pi/2)
  ledge(g,x,head-.012,1.81,cyma,.281,dress)
  ledge(g,x,head+.09,1.836,undefined,.301,dress)
  const draw=mouldings(f,320),tint=reliefColour(dress)
  section([[x-a-.058,head+.114],[x,head+.139+rise],[x+a+.058,head+.114]],
    [[-.021,.199],[-.021,.333],[-.009,.357],[.01,.368],[.037,.372],[.041,.394],
      [.077,.416],[.085,.441],[.105,.441],[.116,.201]],(...p)=>draw(tint,...p))
}

// March 2026 (70.68,-58.19), paired stone orders. The ordinary entries
// keep their plain flush ashlar jamb and a separate timber lining.
export function entry(f,x,i,form,width=1.06,head=3.35){
  const round=form==='round',classical=form==='hood',plain=form==='mews'
  const span=classical?1.765:plain?1.21:width+.296
  const sill=gradedSill(f,x,span,plain?.319:.458,.42),fan=round?width*.527:plain?.316:.473
  const g=retain(f,'steps'),depth=plain?.536:.683,landing=plain?.269:.344
  const setback=plain?.226:.323,height=head-sill-fan
  doorcase(f,x,width,height,{id:'door',sill,paint:paint[i%paint.length],fan,round,
    setback,wall:dress,paired:false,kind:'panelled',trim:classical?putty:paint[i%paint.length]})
  // Through the meeting stile and lock rail. The knocker pivot and
  // striking boss stand proud of a pair of turned brass roses.
  const fittings=retain(f,'plate-fixings'),brass=material('brass','#a98546')
  const pivot=sill+.642*height,letter=sill+.29*height,zLeaf=-setback-.064
  for(const y of [pivot,pivot-.169]){
    fittings.cyl(x,y,zLeaf-.017,.014,.014,.104,brass,10,0,pi/2)
    fittings.cyl(x,y,zLeaf+.004,.039,.042,.025,brass,14,0,pi/2)
  }
  fittings.box(x,letter,zLeaf-.014,.26,.075,.074,brass)
  for(const k of sides)fittings.cyl(x+k*.125,letter,zLeaf+.033,.006,.006,.013,brass,8,0,pi/2)
  for(const [j,z] of [landing,depth].entries()){
    const y=sill-j*(plain?.117:.162)
    g.box(x,y-.102,z/2,span,.199,z,j?old:stone)
    ledge(g,x,y,span+.012,nose,z,j?old:stone)
  }
  f.obstacle(x,(depth+.027)/2,span,depth+.027)
  if(classical)hood(f,x,sill,head)
  if(round){
    const draw=mouldings(f,320),tint=reliefColour(dress)
    section(archPath(x,head-fan,width/2+.118,fan,false),bead,(...p)=>draw(tint,...p))
    for(const k of sides)g.box(x+k*(width/2+.139),head-fan,.032,.169,.076,.122,dress)
  }
  // Wrought scraper over two leaded sockets in the bottom tread.
  const u=x+span/2-.14,y=sill-(plain?.117:.162),z=depth-.119
  for(const k of sides){
    g.cyl(u+k*.082,y+.005,z,.023,.023,.013,lead,12)
    g.box(u+k*.082,y+.064,z,.014,.137,.019,iron)
  }
  g.box(u,y+.119,z,.187,.037,.012,iron)
}
