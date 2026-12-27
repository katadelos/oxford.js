import {mobile} from '../core/device.js'
import {retain} from '../core/placement.js'
import {Color} from 'three'
import {face,sides,pi} from '../architecture/range.js'
import {mouldings,patch,repeatRelief} from '../architecture/nearby.js'
import {vaultRib,projectPath} from '../architecture/gothic/vaults.js'
import {blade,carving,flower} from '../architecture/ornament/relief.js'
import {revolve,samples,stations} from '../architecture/geometry/surfaces.js'
import {ash,honey,pale,dark,oak,shade,gold} from './schoolsFabric.js'
import {arcade,arris,bed,cusps,foil,head,hollow,limestone,order,panel,string,through} from './divinityStone.js'

const iron='#3f3931',right=pi/2
const timber=new Color('#71442a')

// Fold the two ranks of trefoils round the actual intrados. Each
// arris returns to the spring of the next panel, including at the point.
function soffit(f,path,d){
  const run=stations(path.map(([x,y])=>[x,y,0])),q=mouldings(f,48)
  const pitch=run.length/12
  for(let i=0;i<12;i++)for(const k of sides){
    const depth=d*.5-.102,u=pitch/2-.018
    const contour=[[-u,0],...cusps(0,depth-.19,u*2,.183,false),[u,0]]
    function rail(inset,offset){
      return inset.map(([s,t])=>{
        const {point:[x,y],tangent:[a,b]}=run.at((i+.5)*pitch+s)
        return [x+b*offset,y-a*offset,-d*.5+k*(depth+.046-t)]
      })
    }
    const outer=rail(contour,.002),inner=rail(contour.map(([x,y])=>[x*.81,y*.9+.02]),.003)
    const edge=rail(contour.map(([x,y])=>[x*.92,y*.96+.011]),.026)
    for(let a=0;a<edge.length;a++){
      const b=(a+1)%edge.length
      q(arris,outer[a],outer[b],edge[b],edge[a])
      q(bed,edge[a],edge[b],inner[b],inner[a])
    }
  }
  order(f,path,-d*.5,.091,.044,limestone,48)
}

// A. Clark, A Bodleian Guide for Visitors (1906), pl IV. No gate or
// Pembroke under this round arch. The pointed arch across the vestibule
// belongs to the school. The iron fan is in the north-west exit only.
export function portal(f,kind){
  const court=kind==='court',yard=kind==='yard'
  const r=yard?1.04:1.11,d=court?1.14:1.06,sy=court?2.73:yard?2.45:2.22
  const rise=court?r:yard?1.24:1.19,p=court?0:.39
  const path=head(r,sy,rise,p)
  through(f,path,7.66,d)
  soffit(f,path,d)
  for(const g of [f,face(f,0,-d,pi)]){
    for(const [offset,z,w,stone] of [[0,-.025,.139,arris],[.086,.022,.114,bed],[.181,.064,.091,limestone]]){
      const a=r+offset
      order(g,[[-a,.31],...head(a,sy,rise+offset,p),[a,.31]],z,w,.082,stone)
    }
    for(const k of sides){
      g.box(k*(r+.113),.24,.069,.356,.52,.31,ash)
      g.box(k*(r+.113),.5,.071,.305,.095,.281,pale)
      g.cyl(k*(r+.123),1.33,.101,.055,.055,1.64,honey,8)
    }
  }
  if(court){
    for(const k of sides){
      f.box(k*1.371,2.24,.097,.128,3.91,.31,honey)
      order(f,[[k*1.455,.26],[k*1.455,4.22],[0,4.22]],.152,.114,.107)
      const sprig=carving(f,{x:k*1.329,y:4.092,z:.052,colour:honey,range:48})
      for(const j of [0,1,2])blade(sprig.child(0,0,0,.553-j*.052,k*(2.912-.536*j)),{width:.46,curl:.156})
    }
    dedication(f)
    return
  }
  for(const k of sides){
    const leaf=retain(face(f,k*(r-.09),-d/2,-k*right),'proscholium-oak')
    const h=yard?sy:2.27
    leaf.box(0,h*.5+.07,0,d-.026,h-.081,.083,oak)
    for(const y of [.49,1.205,1.917]){
      leaf.box(0,y,.052,d-.201,.628,.057,dark)
      leaf.box(0,y,.086,d-.303,.526,.046,oak)
    }
    if(!yard){
      for(const x of [-.239,0,.239])
        order(leaf,[[x-.115,1.661],...cusps(x,2.017,.23,.162,false),[x+.115,1.661]],.122,.031,.029,timber,48)
      leaf.box(0,1.548,.102,d-.03,.087,.122,'#71442a')
      for(let j=-4;j<=4;j++)leaf.box(j*.113,1.623,.124,.066,.075,.072,oak)
    }
    leaf.box(-k*.36,1.19,.123,.083,.197,.064,iron)
    leaf.ball(-k*.36,1.19,.188,.051,.05,.057,'#896342')
    f.obstacle(k*(r-.09),-d/2,.17,d)
  }
  if(yard){
    f=retain(f,'theatre-yard-ironwork')
    f.box(0,sy,-.53,r*2,.092,.12,dark)
    for(let i=1;i<20;i+=2){
      const [x,y]=path[i]
      f.beam(0,sy,-.53,x,y,-.53,.029,iron)
      order(f,head(.084,sy+.04,.172,0,(i-10)*.099,8),-.522,.022,.017,hollow)
    }
    for(const k of sides)order(f,[[k*1.37,3.47],[k*1.37,3.9],[0,3.9]],.025,.14,.097)
  }else{
    for(const k of sides){
      const g=face(f,k*3.65,0)
      // Blocked halves of the earlier east arches on either side of
      // the cut-back porch. Their high points face the centre.
      const half=head(1.48,4.4,.88,.39).slice(10)
      order(g,[[k*(-.96),.29],...half.map(([x,y])=>[k*(x-.96),y]),[k*.52,.29]],.066,.145,.091)
      arcade(g,k*1.17,.67,.02,.897,3.53,2)
      arcade(g,k*1.17,4.28,.02,.897,1.71,2)
    }
    order(f,[[-1.74,.41],...head(1.74,2.75,1.62,.49),[1.74,.41]],.096,.162,.14)
    for(const k of sides){
      const u=k*1.521
      f.box(u,1.804,-.015,.421,1.795,.128,shade)
      for(const s of sides)order(f,[[u+s*.189,.937],[u+s*.189,2.688]],.084,.053,.066)
      f.box(u,.482,.149,.444,.701,.401,ash)
      for(const y of [.847,2.624,2.81])f.cyl(u,y,.158,.293,.189,.143,honey,8)
      for(let i=0;i<3;i++)f.cyl(u+(i-1)*.146,2.984-Math.abs(i-1)*.086,.198,.017,.116,.317,pale,6)
      f.cyl(u,1.014,.161,.206,.291,.165,pale,8)
    }
    const toe=x=>sy+rise*Math.sqrt(1-(x/r)**2)*(1-p*Math.abs(x/r))+.149
    for(let j=-3;j<=3;j++){
      const x=j*.289,h=4.218-Math.abs(j)*.183
      order(f,[[x-.144,toe(x-.144)],...cusps(x,h-.224,.288,.224,false),[x+.144,toe(x+.144)]],
        .027,.043,.058,limestone,48)
    }
  }
}

// Clark pp 16–17 and pl IV, checked against the surviving tablet.
// The crockets return between the little side masks and the finial.
function dedication(f){
  f=retain(f,'arts-end-dedication')
  f.box(0,4.246,.176,3.37,.161,.46,honey)
  string(f,-1.724,1.724,4.336,.247)
  f.box(0,4.987,.15,2.63,1.292,.336,shade)
  f.box(0,4.987,.33,2.22,1.027,.069,'#443c35')
  f.sign('QVOD FELICITER VORTAT\nACADEMICI OXONIENS\nBIBLIOTHECAM HANC\nVOBIS REIPVBLICÆQVE\nLITERATORVM\nT · B · P',0,4.987,.368,2.184,.992,'#443c35',gold)
  for(const y of [4.444,5.537])string(f,-1.196,1.196,y,.222)
  for(const k of sides){
    const line=[[1.277,4.473],[1.277,5.486],[1.22,5.814],[1.08,6.07],[.88,6.247],
      [.59,6.389],[.33,6.547],[.148,6.739],[0,7.04]].map(([x,y])=>[k*x,y])
    order(f,line,.221,.253,.144,limestone)
    order(f,line.map(([x,y])=>[x*.923,y-.101]),.303,.076,.087)
    for(const i of [2,3,4,5,6,7]){
      const [x,y]=line[i]
      f.beam(x,y,.245,x+k*.089,y+.136,.313,.093,honey)
      f.cyl(x+k*.089,y+.16,.313,.102,.041,.125,pale,5)
    }
    order(f,[[k*1.287,5.24],[k*1.378,5.006],[k*1.71,4.72],[k*1.798,4.36]],.116,.113,.108)
    f.ball(k*1.511,4.592,.227,.149,.167,.097,honey)
    for(const j of sides)f.ball(k*1.511+j*.07,4.608,.296,.038,.031,.032,shade)
    f.box(k*1.511,4.573,.32,.048,.101,.061,pale)
    const x=k*.535
    order(f,head(.537,5.549,.596,.33,x),.112,.107,.069)
    emblem(f,x,5.81,.156,k<0)
  }
  panel(f,foil(0,6.262,.639,.582),[foil(0,6.262,.419,.38)],.211,.13)
  blossom(f,0,7.19,.284,.224)
  f.cyl(0,7.492,.234,.039,.114,.295,honey,7)
}

export function emblem(f,x,y,z,book){
  const blue='#414453',r=.199
  const plate=[[x-r,y+.203],[x+r,y+.203],[x+r,y-.026],[x+.154,y-.11],[x,y-.209],[x-.154,y-.11],[x-r,y-.026]]
  panel(f,plate,[],z+.064,.089,new Color(blue))
  order(f,[...plate,plate[0]],z+.073,.035,.019,new Color(gold))
  if(book){
    for(const k of sides)f.box(x+k*.055,y+.023,z+.082,.101,.123,.03,pale,k*.19)
    for(const [u,v] of [[0,-.105],[-.105,.143],[.105,.143]])f.box(x+u,y+v,z+.083,.068,.03,.019,gold)
  }else{
    for(const k of sides){
      f.box(x+k*.089,y+k*.085,z+.082,.157,.136,.02,pale)
      for(const a of [-1,0,1])f.box(x+k*.089,y+k*.085+a*.048,z+.098,.151,.016,.012,dark)
    }
  }
}
function blossom(f,x,y,z,r){
  for(let j=0;j<5;j++){
    const a=j*pi*.4
    f.cyl(x+r*.664*Math.cos(a),y,z+r*.664*Math.sin(a),r*.39,r*.276,r*.593,honey,5)
  }
  f.cyl(x,y,z,r*.519,r*.404,r*.83,pale,6)
}

// RCHME ground plan and plate 'Proscholium Vault'. At each diagonal
// intersection the liernes turn back to the ridge, leaving a four-sided
// field around the lower pendant. The side formerets rise above the doors.
const a=2.67,b=2.705
function bay(f){
  const point=(x,z)=>{
    const t=Math.abs(x/a),v=Math.abs(z/b)
    const slope=Math.min(t,v),edge=Math.max(t,v)
    return [x,4.09+2.99*Math.sqrt(Math.max(0,1-slope*slope))*(1-.13*slope)+.42*(1-edge),z]
  }
  const draw=patch(f,48)
  const rib=(line,w)=>vaultRib(f,projectPath(line,point,mobile?.313:.23),arris,w,[0,1,0],48)
  const rose=(x,z,r)=>{
    const y=point(x,z)[1]
    revolve(f,bed,[[y-r*.81,r*.74],[y-r*.71,r*.91],[y-r*.57,r*.86],[y-r*.47,r],
      [y-.02,r*.98],[y+.06,r*.48]],{x,z,steps:8,range:48,caps:true})
    const g=carving(f,{x,y:y-r*.78,z,size:r*1.56,ceiling:true,colour:honey,range:26})
    if(x&&z){
      // The mask's muzzle hangs under the spring of the little lierne.
      for(const k of sides){
        g.slab([[k*.111,.143],[k*.43,.436],[k*.357,-.124]],-.086,.246,.041)
        g.tint(shade).oval(k*.174,.032,.209,.096,.074,.063,5)
      }
      g.oval(0,-.056,.083,.334,.419,.189,7)
      g.oval(0,-.19,.256,.134,.174,.136,6)
    }else if(x||z){
      g.slab([[-.399,.419],[.399,.419],[.343,-.177],[0,-.438],[-.343,-.177]],0,.154,.042)
      for(const k of sides)for(const t of [-1,0,1])
        g.tint(pale).block(k*.151,k*.141+t*.073,.151,.242,.037,.039)
    }else{
      flower(g,5)
      flower(g.child(0,0,.133,.611,pi/5),5)
      g.oval(0,0,.292,.135,.135,.223,7)
    }
  }
  for(const i of sides)for(const j of sides){
    const x=a*i,z=b*j
    for(const v of [true,false]){
      const rows=samples(mobile?8:10,s=>samples(mobile?6:8,t=>{
        const u=Math.sin(pi*.5*s)
        return v?point(x*u,z*t*u):point(x*t*u,z*u)
      }))
      draw(bed,rows)
    }
    const p=[x*.38,z*.38]
    rib([[0,0],[x,z]],.15)
    rib([[x,z],[0,z*.43]],.115)
    rib([[x,z],[x*.43,0]],.115)
    rib([[0,z*.43],p,[x*.43,0]],.104)
    if(i===1)rib([[x,0],[x,z]],.21)
    if(j===1)rib([[0,z],[x,z]],.127)
    rose(...p,.154)
  }
  for(const k of sides){
    rib([[0,0],[k*a,0]],.132)
    rib([[0,0],[0,k*b]],.132)
    rose(k*a*.43,0,.177)
    rose(0,k*b*.43,.177)
  }
  rose(0,0,.285)
}

function cupboard(f){
  // Recess below the north light. The back stays within the sill wall.
  f.box(0,.644,.078,1.87,1.021,.166,shade)
  for(const k of sides){
    f.box(k*.966,.629,.135,.13,1.093,.32,honey)
    f.box(k*.454,.647,.175,.884,.919,.051,oak)
    f.box(k*.454,.642,.207,.726,.722,.043,dark)
    f.box(k*.454,.642,.231,.635,.64,.046,'#624631')
    f.box(k*.095,.642,.266,.047,.174,.043,iron)
  }
  string(f,-1.079,1.079,1.137,.19)
}

// Clark pp 18–21: the old royal arms, a gravel roller and a ladder.
// Storage positions conjectural. Nothing interrupts the straight walk.
function stores(f){
  const rack=face(f,.37,5.31,-right)
  for(const y of [.27,.776])rack.box(0,y,.192,4.27,.075,.089,oak)
  for(let i=-7;i<=7;i++)rack.box(i*.265,.52,.192,.037,.516,.051,'#785336')
  for(const k of sides)rack.box(k*1.68,.211,.209,.113,.221,.318,dark)
  const roll=face(f,-4.27,-7.12,right)
  roll.cyl(0,.444,0,.322,.322,.97,'#5f584a',16,right)
  for(const k of sides){
    roll.cyl(k*.496,.444,0,.248,.248,.058,iron,10,right)
    roll.beam(k*.551,.444,0,k*.344,1.779,-.429,.051,iron)
  }
  roll.box(0,1.783,-.428,1.12,.087,.084,oak)
  const g=face(f,-4.65,9.81,right)
  g.box(0,.254,0,2.487,.284,.593,ash)
  g.box(0,.43,0,2.325,.098,.51,shade)
  wornArms(g)
}

// Clark, p.21. The damaged Stuart group from the Schools battlement.
// Estimate the missing contours from the high group on the Tower.
function wornArms(f){
  const g=carving(f,{y:.471,colour:ash,range:48})
  const lip=g.tint(honey)
  g.slab([[-.352,.83],[.331,.792],[.33,.266],[.204,.163],[0,.086],[-.306,.206]],-.213,.401,.058)
  lip.slab([[-.303,.742],[.284,.744],[.271,.309],[.145,.243],[0,.185],[-.269,.293]],.146,.101,.032)
  for(const k of sides){
    g.slab([[k*.269,.6],[k*.565,.98],[k*.764,.906],[k*.776,.627],
      [k*.939,.166],[k*.901,.012],[k*.258,0]],-.172,.211,.068)
    const head=g.child(k*.586,.864,.055)
    const stone=head.tint(honey)
    head.oval(0,0,0,.169,.191,.142,9)
    stone.oval(-k*.132,-.063,.081,k<0?.113:.145,.083,.101,8)
    head.tint(shade).oval(-k*.065,.025,.138,.035,.019,.026,6)
    head.slab([[.021,.093],[.112,.234],[.15,.117]],-.06,.132,.018)
    if(k<0){
      for(let j=0;j<6;j++){
        const t=j*.594
        head.oval(-.147*Math.sin(t),.169*Math.cos(t),.052,.081,.085,.093,6)
      }
    }else head.tube([[-.081,.111,0],[-.231,.267,.039]],.05,{steps:5,scale:t=>1-.65*t,caps:true})
    g.oval(k*.627,.506,0,.158,.317,.171,8)
    g.oval(k*.678,.295,.067,.183,.17,.138,8)
    for(const [a,b] of [[.187,.042],[.01,-.182]]){
      g.tube([[k*.605,.507+a,.081],[k*.479,.493+a,.18],[k*.295,.635+b,.211]],.061,{steps:7})
      lip.oval(k*.292,.632+b,.224,.084,.062,.049,6)
      g.tube([[k*.668,.229,.088],[k*(.611+a),.115,.127],[k*(.672+a),.034,.089]],.063,{steps:6})
      g.oval(k*(.652+a),.042,.091,.11,.043,.075,7)
    }
    const tail=[[.81,.185],[.922,.379],[.936,.55],[1.043,.68],[1.029,.816],[.906,.853],[.868,.748]]
    g.tube(tail.map(([x,y])=>[x*k,y,.011]),.041,{steps:6})
    for(let i=-1;i<=1;i++)lip.block(k*.142,.475+k*.136+i*.059,.239,.218,.027,.029)
    lip.tube([[k*.256,.824,0],[k*.307,.988,0],[k*.201,1.095,0],[0,1.146,0]],.046)
  }
  g.oval(0,.921,-.059,.269,.194,.191,9)
  g.block(0,.863,.129,.533,.098,.102,.022)
  g.slab([[-.214,.916],[-.28,1.053],[-.106,.973],[0,1.119],[.109,.977],[.215,1.012],[.192,.909]],.087,.089,.014)
}

export function proscholium(f){
  const m=face(f,-2.335,0,right)
  repeatRelief(m,[-2,-1,0,1,2].map(i=>({x:i*5.34})),bay)
  for(let i=-2;i<=2;i++){
    const x=i*5.34
    for(const k of sides){
      const shaft=face(m,x-a,k*b,k>0?pi:0)
      for(const u of [-.123,0,.123]){
        shaft.cyl(u,2.216,.068,.092,.092,3.733,honey,8)
        shaft.cyl(u,.386,.068,.141,.163,.494,ash,8)
        shaft.cyl(u,4.02,.068,.164,.092,.212,pale,8)
      }
      shaft.box(0,4.158,.064,.583,.11,.361,honey)
      if(i!==0&&i!==2)continue
      shaft.box(0,3.316,.194,.055,.064,.411,dark)
      shaft.cyl(0,3.43,.389,.123,.076,.224,{gas:'#ffca85'},8)
      shaft.cyl(0,3.581,.389,.029,.144,.074,iron,8)
    }
  }
  for(const k of sides){
    const g=face(m,13.35,k*b,k>0?pi:0)
    g.cyl(0,2.216,.068,.141,.141,3.733,honey,8)
    g.box(0,4.158,.064,.432,.121,.361,honey)
  }
  cupboard(face(f,-2.295,-13.35))
  stores(f)
}
