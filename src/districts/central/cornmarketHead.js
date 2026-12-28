import {run,face,pitch,stack,arch,pi,sides,oak,trim,slate,iron,brick,cream,stone,gilt} from '../../architecture/range.js'
import {block,elevation,cased,sash} from './cornmarket.js'
import {retain} from '../../core/placement.js'
import {carving} from '../../architecture/ornament/relief.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {shopBlind} from '../../architecture/shopBlind.js'
import {material} from '../../architecture/materials.js'

const wine='#622b33',green='#233f36',blue='#243748',brown='#593725'
// Before the bank. Oxford History, Cornmarket west 33–37,
// directory tables and caption to HE CC75/00147. Wilkins's 1907
// rebuild at 36 has three plaster gables and two shops. Rudge-Whitworth
// at 36A is listed from 1911. Paintwork and displays inferred.
const plots=[
  [[251.69,113.14],13.16,9.74,'EDWIN SAUNDERS  •  SPECTACLE MAKER','optician',blue],
  [[253.62,119.43],13.28,9.74,'THOMAS GRUBB  •  CORN MERCHANT','corn',green],
  [[255.87,126.73],14.19,10.1,'ALDEN & CO.  •  BOOKSELLERS','books',wine],
  [[259.04,137.06],13.1,9.35,'NORTHGATE TAVERN','pub',brown],
  [[261.09,143.73],15.12,12.735,'UNDERHILL  •  GROCERS','tea',green]
]
export const headIds=plots.map((_,i)=>'cornmarket/'+(33+i))
export function cornmarketHead(only){
  for(const [i,[south,depth,h,name,trade,tint]] of plots.entries()){
    const id=headIds[i],number=i+33
    if(only&&id!==only)continue
    const north=i?plots[i-1][0]:[249.64,106.46]
    const last=number===37,alden=number===35,tavern=number===36,rise=alden?2.53:2.76
    const f=block(run(...south,...north),id,h,depth,last||tavern?brick:stone,
      'west '+number+', 1911 directory and HE CC75/00147 caption',
      {frontDepth:.595,endDepth:{[-1]:.562},role:last||tavern?'brick':'ashlar',ends:last?[-1]:!i?[1]:[],roof:{rise}})
    const {box,w}=f
    if(tavern)northgateTavern(f,depth,h,name)
    else{
      pitch(f,0,h,-depth/2,w,depth,rise,slate,stone)
      const display=recessedShop(f,{id:'shop',setback:.391,base:-1.04,shop:{name,trade,tint,number,
        style:alden?'oak':last?'iron':'paint',entry:1,return:alden?'bow':'splay'}})
      if(number===34)shopBlind(display,{id:'grubb-blind',width:w-.26,head:[3.033,.821],rail:[2.599,2.09]})
    }
    if(alden){
      const t=retain(f,'alden-venetian',380)
      // The Venetian window, asymmetrical outer sash and paired dormers.
      sash(f,-w*.32,5.31,1.07,2.31)
      sash(f,-w*.32,8.44,1.13,1.64)
      sash(f,w*.179,8.44,1.42,1.64)
      const u=w*.156
      f.opening({id:'venetian',kind:'fan',x:u,y:5.47,width:1.34,height:2.51,lights:3,rows:4})
      for(const k of sides)sash(f,u+k*1.163,5.18,.64,1.79,1)
      for(const rad of [.727,.839])arch(t,u,6.055,rad,rad,.124,.117,stone)
      for(const k of sides){
        t.box(u+k*.739,5.166,.097,.178,1.864,.246,trim)
        t.box(u+k*1.581,5.166,.046,.133,1.864,.165,stone)
        for(const y of [4.231,6.069])t.box(u+k*1.205,y,.115,1.191,.137,.314,trim)
      }
      t.box(u,6.942,.119,.191,.341,.281,stone)
      t.box(u,4.113,.091,3.564,.101,.381,stone)
      for(const k of sides){
        box(k*1.73,h+.714,-1.56,1.73,1.5,3.22,cream)
        const dormer=cased(f.model,'dormer-'+k,face(f,k*1.73,.058),{width:1.73,base:h,top:h+1.5})
        sash(dormer,0,h+.739,1.29,1.036,2)
        t.box(k*1.73,h+1.527,-1.56,1.87,.169,3.44,slate)
      }
    }else if(last){
      // c.1860 brick return at St Michael's Street; the projecting cast
      // iron lamp is recorded by Oxford History at No. 37 from c.1895.
      const side=f.left,front=retain(f,'underhill-dress',380)
      for(const y of [3.74,6.64,9.6,12.62]){
        box(0,y,.091,w+.07,.167,.354,stone)
        side.box(0,y,.091,depth,.167,.354,stone)
      }
      for(const y of [5.203,8.15,11.14]){
        for(const j of [-1,0,1]){
          sash(f,j*2.015,y,1.173,1.846)
          for(const k of sides)front.box(j*2.015+k*.688,y,.041,.163,2.07,.175,stone)
          if(y<6)for(const r of [.733,.847])arch(front,j*2.015,6.173,r,r-.055,.109,.134,cream)
          else front.box(j*2.015,y+1.046,.042,1.627,.187,.268,stone)
        }
        for(const j of [-5.52,-2.89,.22,4.526])sash(side,j,y,1.06,1.74)
      }
      recessedShop(side,{id:'provisions',setback:.381,base:-1.04,
        shop:{name:'UNDERHILL  •  TEAS & PROVISIONS',trade:'tea',tint:green,style:'iron'}})
      for(const y of [6.211,9.586,12.451]){
        front.box(0,y,.061,w,.114,.268,cream)
        side.box(0,y,.061,depth,.114,.268,cream)
      }
      cornerLamp(f,-w/2+.168)
    }else if(!tavern){
      for(const k of sides)for(const y of [5.107,8.072]){
        const x=k*w*.25
        sash(f,x,y,1.367,y<6?1.964:1.462)
        box(x,y+(y<6?1.128:.884),.046,1.639,.214,.162,stone)
      }
    }
    if(number<=35){
      // The three shops belonged to one eighteenth-century house.
      // Continue Alden's visible eaves profile onto the two lost bays.
      const rail=retain(f,'georgian-eaves')
      for(const [y,d] of [[9.372,.264],[9.507,.479],[9.628,.552]])
        rail.box(0,y,.108,w,.124,d,stone)
      const n=Math.round(w/.239)
      for(let i=0;i<n;i++)rail.box(w*((i+.5)/n-.5),9.282,.084,.112,.124,.203,trim)
    }
    if(number===33){
      const side=f.right
      for(const u of [-4.829,-1.609,1.609,4.829]){
        for(const y of [1.691,5.16,8.142])sash(side,u,y,y<2?2.22:1.405,y>8?1.59:1.922)
        for(const k of sides)side.box(u+k*1.302,1.446,.089,.158,2.944,.288,blue)
        side.box(u,.319,.049,2.689,.656,.278,blue)
      }
      for(const y of [2.834,3.546])side.box(0,y,.091,depth,.146,.577,blue)
      for(const y of [9.372,9.513,9.623])side.box(0,y,.093,depth,.124,y<9.4?.269:.491,stone)
      side.box(0,3.182,.184,depth,.618,.446,blue)
      side.sign('EDWIN SAUNDERS',0,3.19,.426,5.17,.51,blue,gilt)
    }
    stack(f,w*.32,h+rise-.06,-depth*.52,3,brick)
  }
}

// No.37. Oxford History records the dragon finial on the electric
// bracket, c.1895. June 2022 view from (267.22,130.12) for the pierced
// web and root scrolls. Lantern cage and dragon in profile inferred.
function cornerLamp(f,x){
  const head=retain(face(f,x,.08,-pi/2),'underhill-lamp',380)
  const frame=carving(head,{colour:iron,y:6.877})
  head.box(0,6.632,0,.144,1.084,.176,iron)
  head.box(1.1,6.877,0,2.274,.069,.089,iron)
  head.beam(0,6.064,0,2.109,6.863,0,.066,iron)
  head.beam(0,6.606,0,1.998,6.866,0,.036,iron)
  for(const y of [6.238,6.747]){
    head.box(.013,y,0,.174,.16,.287,iron)
    for(const k of sides)head.ball(.103,y,k*.086,.028,.029,.028,gilt)
  }
  for(let j=0;j<10;j++){
    const u=.151+j*.186
    frame.tube([[u-.095,-.018,0],[u+.086,-.237+.119*u,0]],.019)
    frame.tube([[u+.095,-.018,0],[u-.086,-.237+.119*u,0]],.019)
    frame.oval(u,0,0,.031,.054,.031)
  }
  for(const [u,v,r] of [[.293,-.479,.193],[.657,-.383,.129],[.946,-.302,.093]])
    frame.tube(Array.from({length:24},(_,i)=>{
      const a=i*.323,d=r*(1-.57*Math.max(0,i-18)/5)
      return [u+d*Math.cos(a),v+d*Math.sin(a),0]
    }),.02)
  const beast=frame.child(1.941,0,0)
  beast.tube([[-.396,.014,0],[-.211,.083,0],[-.055,.047,0],[.053,.164,0],[.15,.169,0],[.203,.118,0]],.04)
  beast.slab([[-.211,.056],[-.21,.308],[-.092,.174],[.004,.122],[-.076,.063]],-.017,.034)
  beast.tube([[.054,.166,0],[.01,.274,0]],.02,{scale:t=>1-.85*t})
  beast.oval(.121,.178,.037,.017,.017,.013)
  const u=2.136
  head.cyl(u,6.793,0,.039,.047,.336,iron,8)
  head.cyl(u,6.513,0,.065,.335,.274,iron,8)
  head.cyl(u,6.114,0,.272,.174,.526,{gas:cream},8)
  for(const y of [5.854,6.385])head.cyl(u,y,0,y<6?.2:.324,y<6?.199:.334,.049,iron,8)
  for(let i=0;i<8;i++){
    const a=i*pi/4,c=Math.cos(a),s=Math.sin(a)
    head.beam(u+.184*c,5.854,.184*s,u+.284*c,6.385,.284*s,.027,iron)
  }
  head.ball(u,5.768,0,.078,.113,.078,iron)
}

// Wilkins, 1907. Three canted pairs of returns, hoppers in the two
// valleys and a single downpipe between the shops. Surviving front,
// Google 2022-06. The rear intersection and window colours are inferred.
function northgateTavern(f,depth,h,name){
  const w=f.w,end=material('render',cream),t=retain(f,'wilkins-front',380),step=w/3
  const wings=[{width:w+.093,depth:depth+.09,y:h,z:-depth/2,rise:2.76}]
  for(const j of [-1,0,1]){
    const x=j*step
    wings.push({x,y:9.57,z:-2.863,width:6.826,depth:step,rise:2.162,yaw:pi/2})
    f.gable(x,9.49,-1.782,4.323,2.167,step,end,pi/2)
  }
  roofPlanes(f,{wings,thickness:.134,colour:slate})
  for(const k of sides)f.gable(k*(w/2-.092),h,-depth/2,.187,2.75,depth,brick)
  const shop=(k,name,trade,tint)=>recessedShop(f,{id:k<0?'tavern':'cycles',x:k*w/4,width:w/2,
    base:-1.04,setback:.392,shop:{name,trade,tint,entry:k,number:k<0?'36':'36A',lights:k<0?2:1}})
  shop(-1,name,'pub',brown)
  const cycle=shop(1,'RUDGE-WHITWORTH','cycles',blue)
  cycleDisplay(cycle,-.592)
  t.box(-w*.248,6.558,.231,4.284,.512,.244,brown)
  f.sign('OXFORD BREWERY LTD.',-w*.248,6.558,.361,4.162,.415,brown,gilt)
  for(const k of sides){
    const u=k*w*.248
    for(let j=-1;j<=1;j++){
      const x=u+j*.923
      f.opening({id:f.key('box'),x,y:5.041,width:.826,height:2.161,kind:'sash',lights:2,rows:4})
      t.box(x,6.385,.129,.143,.434,.318,stone)
    }
    for(const x of [-1.438,1.438])t.box(u+x,5.139,.063,.166,2.617,.241,stone)
    for(const y of [3.862,6.216])t.box(u,y,.078,3.091,.133,.317,stone)
    for(const x of [0,k*(w/2-.11)]){
      if(!x&&k===1)continue
      for(let j=0;j<7;j++)t.box(x,3.962+j*.421,.017,.173,.207,.09,stone)
    }
  }
  const plaster=elevation(f.model,'upper',face(f,0,.16),{base:6.631,top:9.53,wall:end,skin:true})
  for(const y of [6.646,6.784])t.box(0,y,.122,w,.117,.479,stone)
  for(const j of [-1,0,1]){
    const x=j*step
    plaster.bay({id:'casement-'+(j+1),x,width:2.721,frontWidth:1.735,projection:.389,joinery:'casement',
      lights:3,returnLights:1,y:8.343,height:1.334,rows:4,trim:cream,surround:cream,bars:1})
    for(const k of sides){
      const a=x+k*step/2
      t.beam(x,11.716,.468,a,9.552,.468,.113,cream)
      t.beam(x,11.782,.564,a,9.618,.564,.063,slate)
      t.box(x+k*.736,10.065,.403,.094,1.013,.112,stone)
      t.box(x+k*.782,7.364,.312,.131,.487,.386,stone)
      t.beam(x+k*.782,7.127,.209,x+k*.782,7.547,.504,.087,stone)
      if(k===1&&j<1)continue
      t.box(a,9.341,.379,.197,.363,.289,iron)
      t.box(a,9.536,.388,.253,.071,.327,iron)
      if(Math.abs(a)>step){
        t.cyl(a,8.059,.303,.064,.064,2.165,iron,8)
        continue
      }
      t.cyl(a,8.772,.303,.064,.064,.867,iron,8)
      t.beam(a,8.35,.303,0,6.945,.303,.099,iron)
    }
    t.box(x,10.568,.398,.128,2.019,.13,stone)
    t.box(x,9.528,.358,step,.128,.178,cream)
  }
  t.box(0,6.99,.293,w,.072,.098,iron)
  t.cyl(0,5.339,.299,.069,.069,3.284,iron,10)
  for(const y of [3.876,5.084,6.169,6.956])t.box(0,y,.15,.177,.064,.378,iron)
}

// The door jamb is on the right. Keep the wheel rims inside the case,
// between the backboard and the front plate, as one visible assembly.
function cycleDisplay(f,x){
  const cycle=retain(f,'rudge-roadster')
  roadster(cycle,x)
  const g=carving(f,{x,y:1.046,z:.493,colour:iron})
  for(const k of sides){
    g.oval(k*.567,0,.007,.058,.058,.041)
    g.tube([[-.031,0,.043],[k*.131,k*.113,.042]],.018)
    g.block(k*.134,k*.113,.039,.12,.023,.081)
    g.tube([[-.567,0,.039],[-.565,k*.064,.043],[.006,k*.093,.051]],.009)
    cycle.box(x+.567*k,.659,.384,.217,.061,.226,oak)
    cycle.cyl(x+k*.567,.816,.39,.016,.016,.329,iron,8)
  }
  g.tube([[-.562,.342,0],[-.277,.342,0],[-.202,.457,0]],.017)
  g.tube([[.447,.828,-.051],[.314,.913,-.027],[.276,.864,.077]],.018)
  g.oval(.532,.538,.002,.062,.116,.059)
  g.tint(gilt).oval(.561,.562,.01,.053,.047,.052)
}

export function roadster(f,u){
  // HE CC72/02293, caption at Oxford History 36. A roadster
  // displayed broadside to the glass above the stall board.
  for(const k of sides){
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10
      f.box(u+k*.567+.367*Math.cos(a),1.046+.367*Math.sin(a),.401,.124,.039,.042,iron,0,a+Math.PI/2)
      if(i<10)f.box(u+k*.567,1.046,.388,.701,.011,.014,stone,0,a)
    }
  }
  for(const [x,y,X,Y] of [[-.567,1.046,-.228,1.657],[-.567,1.046,0,1.046],[0,1.046,-.276,1.815],
    [0,1.046,.411,1.625],[-.228,1.657,.411,1.625],[.567,1.046,.345,1.904]]){
    f.box(u+(x+X)/2,(y+Y)/2,.444,Math.hypot(X-x,Y-y),.048,.04,green,0,Math.atan2(Y-y,X-x))
  }
  f.box(u-.317,1.814,.444,.29,.076,.122,brown)
  f.box(u+.453,1.904,.444,.252,.045,.131,cream)
  f.cyl(u,1.046,.498,.114,.114,.065,gilt,12,0,pi/2)
}
