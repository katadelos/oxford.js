import {placed} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,pi,sides,iron,lead} from '../../architecture/range.js'
import {portals} from '../../architecture/portal.js'
import {gothicOrder,blindPanel} from '../../architecture/gothic/orders.js'
import {vault,vaultRib} from '../../architecture/gothic/vaults.js'
import {roundel} from '../../architecture/gothic/tracery.js'
import {drapedStatue} from '../../architecture/ornament/figureRelief.js'
import {armorialShield} from '../../architecture/ornament/heraldry.js'
import {ash,grey,dress,edge,bed,step} from './burfordChurchFabric.js'

// POX0063351 (Walker, 1910–30), Gretton pl VI and p120. A narrow
// glazed pair is set between the two lower figures. On the next stage
// the figure takes the centre and the lights move out one field.
// Compare Burford Church Porch.jpg and the soffit in Cornish Churches,
// Detail of Vaulting. Poses inferred, the C19 heads are in place.
function niche(order,f,x,y,h,side){
  f.part('figure-'+side,{kind:'statue',x,y:y+h/2,width:.72,height:h,projection:.69})
  f.box(x,y-.634,.208,.322,1.14,.412,grey)
  f.box(x,y-.235,.284,.462,.329,.487,dress)
  f.box(x,y-.086,.274,.769,.172,.766,dress)
  f.box(x,y+h*.54,.075,.712,h*1.17,.162,edge)
  drapedStatue(f,{x,y,z:.38,height:h,folds:6,colour:dress,range:185,
    bow:.127,look:-side*.27,twist:side*.097,step:.065,shift:.044*side,cope:1.02,
    hands:side<0?[[-.201,.95,.251],[.032,.96,.218]]:
      side>0?[[-.171,1.19,.20],[.201,.771,.19]]:[[-.142,1.02,.184],[.071,1.14,.211]]})
  for(const k of sides)f.cyl(x+k*.363,y+.52*h,.226,.047,.068,h*1.065,dress,7)
  const top=y+h+.132
  f.box(x,top+.162,.263,.84,.163,.791,grey)
  for(const i of [-1,0,1]){
    const a=i*.72
    const g=face(f,x+.34*Math.sin(a),.292+.34*Math.cos(a),a)
    blindPanel(placed(g,0,0,0,top-.043),{width:.344,height:.42,rise:.173,margin:.034,
      depth:.074,stone:dress,recess:edge})
  }
  order.pinnacle(f,{x,z:.413,y:top+.281,width:.351,shaft:.497,height:side?1.447:2.26,crockets:5})
}

// Eight shield-bearing angels. Several charges were already illegible
// when Gretton described the porch. Keep those shields weathered plain.
function angels(f){
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.621
    f.ball(x,10.87,.224,.186,.18,.182,dress)
    f.ball(x,11.052,.271,.091,.109,.101,grey)
    for(const k of sides)f.beam(x,10.81,.174,x+k*.251,11.098,.206,.108,dress)
    armorialShield(f,{x,y:10.844,z:.375,size:.26,colour:dress})
  }
}

function panels(f,order){
  const fields=[-2.211,-1.72,-1.229,-.738,-.246,.246,.738,1.229,1.72,2.211]
  for(const [row,base,h] of [[0,4.524,2.413],[1,6.937,1.843],[2,8.78,2.014]]){
    f.box(0,base,.074,5.1,.137,.31,dress)
    for(const [i,x] of fields.entries()){
      const d=Math.abs(x)
      if(row===2?d<.48:d>.95&&d<1.99)continue
      if((row===2&&d<1)||(row===1&&d<.48)){
        order.window(f,{id:'parvise-'+row+'-'+i,x,sill:base+.083,width:.484,
          height:h-.157,rise:.323,jamb:.054,glass:'#242930',design:{cusps:3,rise:.342}})
      }else order.repeat(f,x,base+.054,0,['panel',row],g=>
        blindPanel(g,{width:.493,height:h-.112,rise:.33,depth:.166,stone:dress,recess:grey}))
    }
  }
  for(const k of sides){
    order.repeat(f,k*2.212,.424,0,['arch-panel'],g=>
      blindPanel(g,{width:.51,height:3.991,depth:.174,stone:dress,recess:grey}))
    f.box(k*2.802,5.18,.067,.724,13.01,.793,ash)
    f.obstacle(k*2.802,.26,.72,.403)
    for(const y of [1.17,2.53,4.45,6.94,8.79,10.76])f.box(k*2.802,y,.095,.77,.134,.923,dress)
    order.pinnacle(f,{x:k*2.801,y:11.286,z:.175,shaft:1.146,height:2.441,width:.493,crockets:7})
    niche(order,f,k*1.469,5.834,1.908,k)
  }
  niche(order,f,0,9.08,1.674,0)
  f.box(0,10.832,.055,5.16,.221,.414,grey)
  angels(f)
}

export function porch(p){
  const root=face(p,-10.485,12.55),depth=7.30,w=6.33
  const model=building(root,{id:'burford/church/porch',period:'1913',width:w,depth,eaves:11.16,
    base:-1.325,wall:ash,source:'POX0063351, Gretton pl VI, NHLE 1053287'})
  const f=model.elevation('south',root,{skin:true}),order=gothicOrder(f,{stone:grey,trim:dress,edge})
  const portal=portals({stone:dress,trim:grey})
  root.footprint(0,-depth/2,w,depth)
  portal(f,{id:'mouth',width:2.56,height:3.872,spring:2.349,depth:.67,cut:true,continued:true})
  for(const k of sides){
    root.box(k*2.507,1.631,-depth/2,1.316,5.912,depth-.32,ash)
    root.block(k*2.507,-depth/2,1.316,depth,false)
    root.box(k*1.564,1.631,-.413,.569,5.912,.527,ash)
    root.obstacle(k*1.564,-.334,.569,.67)
    const side=model.elevation(k>0?'east':'west',face(root,k*w/2,-depth/2,k*pi/2),{
      width:depth,skin:true})
    order.battlement(side,{from:[-depth/2,11.16],to:[depth/2,11.16],low:.677,high:1.131,count:4})
    for(const z of [-.71,-3.955,-7.187]){
      root.cyl(k*1.822,.706,z,.106,.127,3.728,dress,8)
      root.cyl(k*1.822,2.578,z,.204,.151,.254,dress,8)
    }
  }
  root.box(0,7.866,-depth/2,w-.32,6.588,depth-.32,ash)
  root.box(0,4.222,-.415,2.561,.708,.527,ash)
  root.box(0,11.155,-depth/2,w,.137,depth,lead)
  root.box(0,4.17,-depth+.204,3.751,.824,.413,ash)
  const back=model.elevation('threshold',face(root,0,.104-depth),{width:3.72,base:-1.131,top:4.58,skin:true})
  portal(back,{id:'oak',width:2.054,height:3.26,spring:2.164,cut:true})
  step(back,0,2.51)
  for(const z of [-2.321,-5.576]){
    const g=face(f,0,z)
    vault(g,{width:3.698,depth:3.257,y:2.472,rise:2.078,colour:grey,trim:dress,
      fanRadii:[1.849,1.6285],count:6,ribWidth:.083})
    for(const [u,v] of [[0,.266],[0,-.266],[.286,0],[-.286,0]]){
      const loop=roundel(u,v,.161,4).map(([x,z])=>[x,4.532,z])
      vaultRib(g,[...loop,loop[0]],bed,.047)
    }
  }
  panels(f,order)
  order.battlement(f,{from:[-w/2,11.16],to:[w/2,11.16],low:.624,high:1.176,count:4,panelled:true})
  // The stair in the return sits behind the eastern buttress.
  const stair=face(root,2.868,-1.139)
  stair.cyl(0,10.144,0,.821,.821,3.714,ash,8,0,0,pi/8)
  stair.cyl(0,11.277,0,.912,.846,.198,dress,8,0,0,pi/8)
  for(let i=0;i<8;i++){
    const g=face(stair,0,0,i*pi/4)
    g.box(0,12.211,.681,.347,.469,.275,grey)
    if(i===2)g.box(0,10.034,.751,.129,.598,.074,iron)
  }
  order.finish()
}
