import {face,pi,sides} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {carving} from '../../architecture/ornament/relief.js'
import {armorialShield} from '../../architecture/ornament/heraldry.js'
import {roundel,cuspedHead} from '../../architecture/gothic/tracery.js'
import {weather,ashlar,edge} from './minsterChurchGothic.js'

const alabaster='#d7cbb7',shade='#ac9981',gold='#cba558',red='#842822',blue='#334767'

// Buckler, POX0120217 (1821), checked against Packer POX0194847.
// Alternating flower and quatrefoil faces, each over *two* recessed
// stem panels. Taunt POX0115995 places the font between the benches.
export function font(s){
  const f=retain(face(s,-11.694,0),'minster-font')
  for(const [y,r,R,h] of [[.167,.729,.74,.199],[.301,.468,.479,.082],[.39,.392,.438,.1],
    [.66,.292,.301,.474],[.927,.376,.306,.097],[.995,.446,.384,.064],[1.185,.452,.452,.32],
    [1.355,.473,.464,.051]])f.cyl(0,y,0,r,R,h,ashlar,8,0,0,pi/8)
  f.cyl(0,1.38,0,.311,.311,.015,weather,20)
  f.obstacle(0,0,1.4,1.4)
  for(let i=0;i<8;i++){
    const panel=face(f,0,0,i*pi/4)
    const g=carving(panel,{z:.417,colour:edge,range:65})
    const flower=roundel(0,1.185,.138,4,i%2?pi/4:0)
    const border=[[-.169,1.04],[-.169,1.33],[.169,1.33],[.169,1.04]]
    g.contour([0,.026].map(z=>({path:border,holes:[flower],z})))
    g.tint(shade).slab(flower,-.005,.008)
    if(i%2){
      for(const k of sides)for(const q of sides)g.oval(k*.061,1.185+q*.061,.018,.041,.041,.019,6)
      g.oval(0,1.185,.022,.037,.037,.017,6)
    }
    for(const y of [.449,.671]){
      const cut=[[-.073,y+.023],...cuspedHead(0,y+.133,.073,.052),[.073,y+.023]]
      const frame=[[-.111,y],[-.111,y+.207],[.111,y+.207],[.111,y]]
      g.contour([-.142,-.117].map(z=>({path:frame,holes:[cut],z})))
    }
  }
}

// Small relief figures cut into the bed, with cloth falling from raised
// shoulders and a different sweep for a bent knee. Hands meet their
// attributes in the same drawing as the folds.
function figure(g,lean=0,arms=[[-.082,.683],[.082,.683]],kneel=false){
  const low=kneel?.172:0
  g.skin([[0,.189,0],[.228,.16,low],[.491,.109,0],[.735,.151,0],[.804,.054,0]].map(([y,w,k])=>
    Array.from({length:11},(_,i)=>{
      const v=i/5-1
      return [lean*y+v*w+k,y,.023+(.091+.027*(i%2))*Math.sqrt(1-v*v)]
    })))
  for(const [j,[x,y]] of arms.entries()){
    const k=j*2-1
    g.tube([[lean*.705+k*.132,.714,.057],[k*.174+lean*.475,.535,.097],[x,y,.144]],.048,{steps:5})
    g.oval(x,y,.146,.032,.051,.028,6)
  }
  g.tint(shade).oval(lean*.873,.864,.039,.107,.125,.083,7)
  g.oval(lean*.871,.863,.095,.074,.099,.076,8)
  g.oval(lean*.865,.857,.167,.018,.029,.016,5)
}

// J.L. Pearson, POX0115990 (1876). Tall canopied scenes separated by
// narrow traceried buttresses. The damaged edges and faces are inferred.
export function reredos(f){
  f.box(0,1.638,.117,4.467,1.216,.208,ashlar)
  for(const y of [1.296,2.261])f.box(0,y,.202,4.579,.067,.317,edge)
  for(let i=-2;i<=2;i++){
    const x=i*.807
    const g=carving(f,{x,y:1.336,z:.223,colour:alabaster,range:90})
    g.tint(shade).block(0,.43,0,.651,.855,.03)
    const canopy=[[-.337,.851],[-.337,.724],...cuspedHead(-.154,.724,.148,.079),
      ...cuspedHead(.154,.724,.148,.079),[.337,.724],[.337,.851]]
    g.slab(canopy,.028,.165,.004)
    for(const k of sides){
      g.block(k*.327,.447,.029,.04,.843,.092,.012)
      g.block(k*.368,.436,.027,.032,.873,.078,.01)
      for(const j of [0,1])g.tube([[k*(j*.16+.016),.795,.176],[k*(j*.16+.079),.889,.176],
        [k*(j*.16+.149),.795,.176]],.021,{steps:5})
    }
    if(i===-2){
      figure(g.child(-.136,.053,.037,.64),.079,[[.006,.705],[.248,.625]])
      figure(g.child(.123,.055,.061,.584),-.096,[[-.238,.61],[.089,.66]])
    }else if(i===-1){
      figure(g.child(-.122,.045,.039,.47),.11,undefined,true)
      figure(g.child(.135,.052,.041,.629),-.062,[[-.209,.578],[.095,.523]])
      g.block(0,.12,.073,.294,.071,.131,.019)
      g.oval(0,.199,.151,.124,.044,.04,7)
    }else if(i===0){
      g.tint(shade).block(0,.423,.037,.044,.741,.035)
      g.tint(shade).block(0,.647,.037,.465,.041,.035)
      figure(g.child(0,.228,.058,.468),.018,[[-.435,.876],[.435,.876]])
      for(const k of sides)figure(g.child(k*.189,.048,.036,.467),-k*.04)
    }else if(i===1){
      g.block(0,.217,.039,.448,.145,.119,.021)
      figure(g.child(0,.261,.04,.471),-.043,[[-.285,.918],[.266,.779]])
      for(const k of sides)figure(g.child(k*.181,.041,.132,.304,k*.49),0,undefined,true)
    }else{
      for(const k of sides){
        g.tube([[k*.057,.847,.083],[k*.043,.68,.099],[k*.061,.614,.134]],.037,{steps:5})
        for(const j of [0,1])figure(g.child(k*(.096+j*.127),.045,.04+j*.053,.469-j*.059),-k*.152)
      }
    }
  }
}

// POX0009213/4 (Comrie 2001), Packer POX0194908 and Church Monuments
// Society, The Lovell Tomb (2010). Ten shields, five figures and a
// blank central panel on each long face. Follow the repainted shields
// as visible, abbreviating small charges and quarterings.
function shield(f,x,type){
  const locks=[[-.226,.212],[.226,.212],[0,-.128]].map(([x,y])=>({
    x,y,size:.258,colour:gold,kind(g){
      g.block(0,0,0,1,1,.097)
      g.tube([[-.31,.46,.041],[-.31,.66,.041],[0,.822,.041],[.31,.66,.041],[.31,.46,.041]],.061,{steps:4})
    }
  }))
  const charges=type==='lock'?locks:type==='bar'?[{kind:'fess',width:.275,colour:gold}]:
    [{kind:'bend',width:.091,colour:gold}]
  armorialShield(f,{x,y:.642,z:.041,size:.225,colour:alabaster,range:80,
    field:type==='quartered'?[red,blue,'#ded4b8',red]:red,division:'quarterly',charges})
  f.ball(x,.841,.072,.038,.033,.023,gold)
  f.box(x,.787,.066,.014,.086,.025,shade)
}

function niche(f,x,subject){
  const g=carving(f,{x,y:.327,z:.027,colour:alabaster,range:85})
  const head=cuspedHead(0,.528,.154,.122,5)
  const path=[[-.154,0],...head,[.154,0]]
  g.tint(shade).slab(path,-.04,.043)
  g.tube(path.map(([u,v])=>[u,v,.023]),.018,{steps:5})
  if(['lock','bar','quartered'].includes(subject))shield(f,x,subject)
  else if(subject){
    const saint=subject!=='weeper'
    const carving=g.child(0,saint?.066:.006,.021,saint?.518:.572)
    if(saint)g.block(0,.043,0,.216,.066,.133,.018)
    const christopher=subject==='Christopher'
    figure(carving,.046,saint?[[-.187,.636],[.102,.614]]:[[-.121,.603],[.137,.603]])
    if(saint){
      carving.block(.036,.98,.063,.205,.059,.129,.009)
      carving.tube([[-.193,.04,.129],[-.187,.631,.144],[-.19,1.076,.162]],.018,{steps:5})
      if(subject==='Margaret'){
        carving.block(.125,.622,.132,.137,.177,.054,.015)
        carving.block(-.19,.995,.147,.156,.031,.033)
        carving.oval(-.104,.072,.134,.144,.049,.069,7)
      }else{
        const y=christopher?.806:.542
        carving.oval(.168,y+.145,.129,.06,.064,.056,6)
        carving.oval(.16,y,.125,.074,.097,.061,7)
        for(const k of sides)carving.oval(-.189+k*.035,1.014,.163,.04,.069,.031,6)
      }
    }
  }
}

export function tomb(s,model){
  const f=retain(face(s,.032,5.851),'minster-lovell-tomb')
  const north=model.elevation('lovell-tomb',face(f,0,-.588,pi),{width:2.876,top:1.927})
  north.part('effigy',{kind:'statue',x:0,y:1.418,width:2.559,height:.614})
  for(const [y,w,d,h,c] of [[.161,2.861,1.369,.19,weather],[.262,2.746,1.281,.133,ashlar],
    [.658,2.643,1.166,.694,alabaster],[1.037,2.733,1.228,.09,ashlar],[1.113,2.829,1.322,.084,edge]])
    f.box(0,y,0,w,h,d,c)
  f.obstacle(0,0,2.917,1.411)
  for(const k of sides){
    const panel=face(f,0,k*.584,k<0?pi:0)
    const subjects=k<0?['quartered','weeper','quartered',null,'quartered','weeper','lock']:
      ['lock','Virgin','quartered',null,'quartered','Margaret','bar']
    subjects.forEach((subject,i)=>niche(panel,(i-3)*.366,subject))
  }
  const end=face(f,-1.324,0,-pi/2)
  for(const [i,name] of ['bar','Christopher','lock'].entries())niche(end,(i-1)*.357,name)
  // Recumbent armoured figure with helmet rest, collar, tassets,
  // gauntlets clasped in prayer, sword and a small lion at his feet.
  const g=carving(f,{colour:alabaster,range:75})
  // Transverse sections from the head towards the feet. The raised
  // lower visor under the chin and the deep collar hold the head up.
  function plate(rows,shade=alabaster,z=0){
    g.tint(shade).skin(rows.map(([x,y,h,w])=>Array.from({length:10},(_,i)=>{
      const t=2*pi*i/10
      return [x,y+h*Math.cos(t),z+w*Math.sin(t)]
    })),true,true,true)
  }
  plate([[-1.297,1.233,.052,.151],[-1.209,1.275,.129,.246],[-.964,1.273,.133,.235],
    [-.822,1.242,.079,.166]],shade)
  plate([[-1.185,1.419,.024,.06],[-1.129,1.428,.132,.151],[-1.038,1.417,.17,.169],
    [-.918,1.408,.163,.153],[-.797,1.394,.135,.122],[-.756,1.388,.096,.089]],ashlar)
  plate([[-1.081,1.495,.082,.098],[-.982,1.52,.09,.123],[-.894,1.5,.085,.114],
    [-.835,1.478,.064,.091],[-.821,1.459,.041,.069]],edge)
  g.oval(-.931,1.583,0,.056,.041,.026,8)
  g.tint(shade).tube([[-.867,1.562,-.036],[-.861,1.564,0],[-.867,1.562,.036]],.006,{steps:4})
  plate([[-.841,1.377,.151,.162],[-.817,1.388,.154,.18],[-.789,1.376,.124,.166],
    [-.747,1.357,.166,.227],[-.628,1.355,.19,.256],[-.497,1.338,.194,.243],
    [-.391,1.322,.153,.204],[-.269,1.313,.125,.192]])
  for(let j=0;j<4;j++){
    const x=-.341+j*.08,w=.211+j*.011
    plate([[x,1.31,.121,w-.022],[x+.068,1.31,.137,w],[x+.091,1.304,.123,w-.009]],j===3?ashlar:edge)
  }
  for(const k of sides){
    const z=k*.127
    plate([[-.079,1.287,.127,.122],[.064,1.294,.135,.124],[.324,1.297,.13,.106],
      [.486,1.295,.097,.089],[.574,1.309,.119,.103],[.641,1.293,.089,.092],
      [.801,1.294,.091,.094],[.969,1.276,.065,.063],[1.043,1.266,.074,.067]],alabaster,z)
    plate([[.492,1.306,.088,.092],[.549,1.321,.108,.114],[.616,1.302,.106,.1]],ashlar,z)
    g.oval(1.019,1.361,z,.067,.162,.072,8)
    for(let i=0;i<3;i++)g.tube([[1.036,1.332+.048*i,z-.069],[.966,1.348+.048*i,z],
      [1.036,1.332+.048*i,z+.069]],.012,{steps:4})
    g.oval(-.698,1.361,k*.228,.13,.116,.107,8)
    g.tube([[-.708,1.346,k*.231],[-.513,1.339,k*.264],[-.391,1.351,k*.271],
      [-.443,1.411,k*.186],[-.588,1.571,k*.044]],.068,{steps:8})
    g.tint(ashlar).oval(-.39,1.338,k*.271,.082,.076,.079,7)
    g.oval(-.623,1.596,k*.036,.052,.071,.031,7)
    for(let i=0;i<4;i++)g.tube([[-.623+.012*i,1.619,k*.029],[-.731+.012*i,1.702+.007*i,k*.013]],.009,{steps:4})
    g.tint(shade).oval(-.962,1.593,k*.05,.022,.009,.011,6)
    g.oval(-.958,1.606,k*.054,.031,.01,.012,6)
    g.oval(-.994,1.445,k*.134,.048,.042,.028,6)
  }
  g.tint(ashlar).tube([[-.353,1.351,-.269],[.054,1.298,-.291],[.904,1.223,-.323]],.033,{steps:5})
  g.block(-.222,1.326,-.291,.038,.232,.083,.009)
  g.oval(1.174,1.263,0,.146,.118,.25,9)
  g.tint(shade).oval(1.174,1.339,-.186,.139,.144,.154,9)
  for(const k of sides){
    g.oval(1.173+k*.077,1.444,-.224,.044,.056,.043,6)
    g.oval(1.173+k*.054,1.357,-.315,.02,.021,.017,6)
    g.oval(1.173+k*.054,1.221,-.277,.042,.03,.111,7)
  }
  g.oval(1.169,1.304,-.336,.067,.068,.068,7)
}
