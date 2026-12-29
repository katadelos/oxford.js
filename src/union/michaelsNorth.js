import {storefront} from './michaelDisplays.js'
import {historicDoor} from '../architecture/craft/historicDoor.js'
import {carving} from '../architecture/ornament/relief.js'
import {recessedShop} from '../architecture/shopfront.js'
import {building} from '../architecture/building.js'
import {jointedPassage} from '../architecture/masonry/jointedPassage.js'
import {retain} from '../core/placement.js'
import {material} from '../architecture/materials.js'
import {face,pitch,brickHead,sides,pi} from '../architecture/range.js'
import {projection} from '../architecture/stoneRange.js'
import {jointedArch,stoneBed} from '../architecture/masonry/jointedStone.js'
import {runMoulding} from '../architecture/geometry/moulding.js'
import {archPath} from '../architecture/profiles.js'
import {samples,sweep} from '../architecture/geometry/surfaces.js'
import {lime,stone,old,red,buff,putty,dress,iron,green,oak,fillet,cornice,house,
  frontage,back,architrave,light,lobby,ledge,pier,keystone} from './streetFabric.js'

// North side before the later business blocks. OS SP 512 062 establishes
// the breaks, not the heights of the vanished houses. Google Street View
// June 2022 (186.05,173.09 and 196.92,169.08) for the steps in the skyline
// and the relative depths at Nos 24–18. Late shop signs omitted.
const a=[174.91,171.85],b=[182.14,169.19],c=[186.52,167.58],d=[199.71,162.92],e=[215.68,157.39]
function plot(s,id,from,to,depth,eaves,rise,wall,source,options={}){
  return house(s,{id:'st-michaels/north/'+id,from,to,depth,eaves,rise,wall,
    source:'OS city plate SP 512 062. Oxford History, St Michael’s Street number changes. '+source,
    inferred:'Heights, profiles, paint and rear courts reconstructed within the surveyed plots.',...options})
}
function rake(f,x,y,w,rise,z,broken=false){
  f.gable(x,y,z-.116,.233,rise,w,dress,pi/2)
  for(const k of sides){
    const u=x+k*w/2
    const path=[[u,y,z],[x,y+rise,z]]
    runMoulding(f,{plane:'elevation',path:k<0?path:path.reverse(),
      section:[[-.106,-.053],[-.106,.13],[-.064,.13],[-.044,.094],[.02,.094],[.02,-.053]],colour:dress})
    if(broken)ledge(f,x+k*w*.346,y-.112,w*.336,fillet,z,dress,.22)
  }
  if(!broken)ledge(f,x,y-.11,w+.09,fillet,z,dress,.12)
}

function dutchHouse(s){
  // HE 1369448, RCHM 123. The two ogee shoulders run up from a single
  // recessed centre. The attic sash between them belongs in the dip.
  const {front:f,rear}=plot(s,'24',a,b,10.05,8.984,2.07,old,'HE 1369448, RCHM 123.',
    {parapet:true,pots:[[-2.97,3],[2.95,2]],setback:.47})
  const spring=lobby(f,0,1.24,2.236,{step:.204,fan:.62,round:true,setback:.445,paint:'#262d35'})
  jointedArch(face(f,0,.158),{width:1.48,spring,rise:.74,band:.224,depth:.39,count:11,rows:6})
  for(const k of sides){
    pier(f,k*.978,.044,3.025,.26,.315)
    ledge(f,k*.92,spring-.103,.65,fillet,.308,dress,.319)
    const x=k*2.328
    light(f,'lower-'+k,x,1.886,1.208,2.063,3,'sash',4,putty,{drape:'#9c7555'})
    light(f,'chamber-'+k,x,5.135,1.124,1.883,3,'sash',4,putty,{lift:k===1?.344:0})
    light(f,'attic-'+k,x,7.824,1.052,1.381,3)
    ledge(f,x,.699,1.488)
    const grate=retain(f,'cellar')
    grate.box(x,.343,.013,.918,.329,.04,iron)
    for(let i=-4;i<=4;i++)grate.box(x+i*.094,.345,.049,.027,.313,.045,old)
  }
  rake(f,0,3.31,2.635,.557,.413,true)
  keystone(f,0,spring+.562,.421,.521,.46)
  light(f,'landing',0,5.081,1.095,1.81)
  light(f,'attic-centre',0,7.742,1.039,1.447)
  const bed=stoneBed(face(f,0,.17),{arris:.005}),half=f.w/4
  for(const k of sides){
    const x=k*half
    const cheek=samples(14,t=>[half-.093-(half-.98)*t,9.146+1.114*t*t*(3-2*t)])
    const top=[[x-half,9.146],...cheek.map(([u,v])=>[x-u,v])]
    const line=top.concat(cheek.reverse().map(([u,v])=>[x+u,v]),[[x+half,9.146]])
    bed.block([[x-half,8.979],[x+half,8.979],...line.slice().reverse()],0,.49,old,0)
    runMoulding(f,{plane:'elevation',path:line.map(p=>[...p,.17]),colour:stone,
      section:[[-.078,-.52],[-.078,.066],[.018,.066],[.093,.025],[.093,-.46]]})
    rake(f,x,10.37,1.895,.318,.215)
  }
  back(rear,3,[5.135,7.824],1)
}
function pilasteredHouse(s){
  // HE 1047119. A single upper window above a single architectural frame.
  const {front:f,rear}=plot(s,'22',b,c,9.84,6.34,2.25,stone,'HE 1047119, frontage before the 1965 work.',
    {parapet:true,pots:[[-1.54,2]]})
  lobby(f,0,.965,2.21,{fan:.423})
  for(const k of sides){
    light(f,'office-'+k,k*1.268,1.799,.787,1.783,2)
    for(const u of [.678,1.846])pier(f,k*u,.08,2.795,.13,.155)
  }
  ledge(f,0,2.844,4.072,cornice,.02,dress,.161)
  light(f,'upper',0,4.763,1.247,2.001)
  ledge(f,0,6.142,f.w,cornice)
  f.box(0,6.729,-.123,f.w,.599,.298,stone)
  ledge(f,0,6.989,f.w,fillet)
  back(rear,2,[4.6])
}
function vanburgh(s){
  // HE 1068871. The first-floor centre light is in the projecting order.
  // Above its cornice the central casement returns to the common plane.
  const {model,front:f,rear}=plot(s,'20',c,d,14.15,9.47,2.08,stone,
    'HE 1068871, RCHM 122. Five axes, shuttered ground lights, hipped slate roof.',
    {hip:true,parapet:true,pots:[[-4.86,4],[4.81,3]]})
  const width=3.064,top=6.084,z=.216
  f.aperture({x:0,width,base:-1,top})
  const order=projection(model,'centrepiece',face(f,0,z),{width,base:-1,top,wall:stone,depth:z+.48})
  const spring=lobby(order,0,1.53,2.23,{id:'entrance',step:.298,paint:'#252932',
    trim:old,round:true,fan:.765,paired:true,setback:.029})
  jointedArch(face(order,0,.09),{width:1.558,spring,band:.244,depth:.241,rows:5,count:9,key:false})
  keystone(order,0,spring+.619,.516,.653,.345)
  for(const k of sides){
    pier(order,k*1.289,.066,5.765,.451,.241)
    ledge(order,k*1.293,5.638,.509,fillet,.296,dress,.31)
  }
  order.box(0,5.978,.207,3.241,.343,.499,stone)
  ledge(order,0,5.812,3.3,fillet,.46,dress,.68)
  ledge(order,0,6.204,3.419,cornice,.454,dress,.681)
  const trim=retain(order,'doric-frieze')
  trim.box(0,6.13,.45,3.263,.183,.067,dress)
  for(let i=-2;i<=2;i++)for(const j of [-1,0,1])
    trim.box(i*.655+j*.07,6.128,.496,.05,.184,.046,stone)
  for(let i=-2;i<=2;i++){
    const x=i*2.525,mid=i?f:order
    if(i){
      light(f,'parlour-'+i,x,1.823,1.096,2.012,3,'sash',4,putty,{drape:'#947367',blind:.23})
      architrave(f,x,1.823,1.096,2.012)
      const g=retain(f,'shutters')
      for(const k of sides){
        const u=x+k*.912
        g.box(u,1.813,.054,.427,2.152,.079,green)
        for(const [y,h] of [[1.214,.703],[2.204,1.031]]){
          g.box(u,y,.103,.331,h,.047,'#485843')
          g.box(u,y,.132,.263,h-.082,.022,green)
        }
        for(const y of [.9,2.684])g.box(u,y,.129,.395,.043,.025,iron)
      }
    }
    light(mid,'piano-'+i,x,4.759,1.105,1.725,3,'sash',4,putty,{blind:i<0?.441:.218})
    architrave(mid,x,4.759,1.105,1.725,true)
    mid.box(x,3.656,.042,1.143,.221,.108,old)
    light(f,'garret-'+i,x,7.947,1.153,1.407,3,'segmental',3)
    const arc=archPath(x,8.421,.599,.23,false)
    runMoulding(f,{path:arc.map(p=>[...p,0]),plane:'elevation',colour:dress,
      section:[[-.152,-.04],[-.152,.087],[-.116,.098],[.004,.056],[.004,-.04]]})
    keystone(f,x,8.574,.331,.33)
  }
  ledge(f,0,6.354,f.w,fillet)
  ledge(f,0,9.234,f.w,cornice)
  back(rear,5,[4.76,7.829],2)
}
export function michaelsNorth(s){
  westLodgings(s)
  dutchHouse(s)
  pilasteredHouse(s)
  vanburgh(s)
  chapel(s)
  eastShops(s)
}

function chapel(s){
  // Curtis's United Methodist Free Church (1871–72, Wesley's Oxford,
  // 18 St Michael's Street). Count in the June 2022 view from the Union
  // gate: three round heads, three rusticated aprons, two lower stairs.
  // Neither the later name nor the altered commercial fronts belong here.
  const {model,front:f,rear}=plot(s,'chapel',d,e,12.77,9.945,2.73,old,
    'Wesley’s Oxford, United Methodist Church. Google Street View 2022-06 at 207.08,165.42.',
    {parapet:true,setback:.74,hip:true})
  const z=.317,h=9.978,w=10.95
  f.aperture({x:0,width:w,base:-1.36,top:9.945})
  const hall=projection(model,'hall',face(f,0,z),{width:w,base:-1.36,top:h,wall:stone,depth:z+.9})
  const trim=retain(hall,'chapel-order')
  for(let j=-1;j<=1;j++){
    const x=j*3.19
    light(hall,'schoolroom-'+j,x,2.41,1.802,2.36,4,'segmental',6)
    jointedArch(face(hall,x,.137),{base:1.098,width:1.842,spring:3.395,rise:.202,
      band:.324,depth:.236,count:9,rows:7,arris:.021,key:false})
    const basement=face(hall,x,.057)
    basement.box(0,.527,0,1.43,.666,.093,iron)
    for(let i=-7;i<=7;i++)trim.box(x+i*.091,.536,.129,.028,.71,.047,iron)
    ledge(hall,x,.92,2.413,fillet,.09,dress,.17)
    ledge(hall,x,1.042,2.515,fillet,.145,dress,.2)
    light(hall,'gallery-'+j,x,6.784,2.022,4.047,4,'fan',7)
    jointedArch(face(hall,x,.09),{base:4.632,width:2.042,spring:7.79,band:.215,depth:.27,
      rows:8,count:15,key:true,joint:.01,arris:.011})
    const arch=archPath(x,7.79,1.263,1.263,false)
    runMoulding(hall,{plane:'elevation',path:arch.map(p=>[...p,.123]),colour:dress,
      section:[[-.075,-.08],[-.075,.056],[-.035,.073],[-.021,.089],[.041,.089],[.041,-.135]]})
  }
  for(const x of [-4.89,-1.595,1.595,4.89]){
    pier(hall,x,4.386,4.989,.362,.206)
    for(let i=-1;i<=1;i++)trim.box(x+i*.088,6.859,.209,.042,3.93,.028,old)
  }
  for(const y of [4.096,9.336,9.901])ledge(hall,0,y,w+.076,cornice,.176,dress,.48)
  for(const k of sides){
    const x=k*6.86
    const spring=lobby(f,x,1.504,2.498,{step:.304,round:true,fan:.752,setback:.682,
      paint:'#473127',paired:true,wall:stone,id:'stair-'+k})
    jointedArch(face(f,x,.149),{width:1.76,spring,band:.342,count:11,depth:.444,rows:8})
    f.box(x,6.583,.035,1.776,3.388,.075,stone)
    architrave(f,x,6.583,1.776,3.388)
    for(let i=0;i<19;i++){
      const a=i%2?.352:.568
      trim.box(k*(f.w/2-a/2),.284+i*.501,-.235,a,.489,.285,dress)
    }
    ledge(f,x,4.052,2.766,fillet)
    ledge(f,x,9.315,2.881,cornice)
  }
  for(let i=-22;i<=22;i++)trim.box(i*.238,9.826,.267,.125,.165,.263,dress)
  // A triangular stone pediment sits forward of the hip. Keep the
  // three faces of the returned cornice continuous beneath the rake.
  hall.box(0,9.799,.062,w,.512,.284,stone)
  rake(hall,0,10.261,11.302,1.989,.232)
  for(const k of sides){
    const length=Math.hypot(5.651,1.989)
    for(let j=0;j<23;j++){
      const t=(j+.5)/23
      trim.box(k*5.651*t,12.113-1.989*t,.333,.129,.132,.197,dress,0,-k*Math.asin(1.989/length))
    }
  }
  for(const x of [-5.62,-2.81,0,2.81,5.62]){
    light(rear,'lower-'+x,x,2.074,1.573,2.282)
    light(rear,'gallery-'+x,x,6.845,1.655,3.692,3,'fan',6)
  }
}

function westLodgings(s){
  const corner=[134.03,189.31],pair=[144.92,184.63],low=[149.19,182.79],
    shop=[154.36,180.58],end=[156.77,179.56],split=[163.53,176.63],next=[166.83,175.21]
  {
    // HE 1047121. Two broad boxes then one single. Retain the three
    // yellow-brick return bays and the central stack; omit modern cornice.
    const {front:f,returns,rear}=plot(s,'34-36',corner,pair,8.1,8.56,2.17,lime,'HE 1047121.',
      {setback:.62,ends:[-1],gableWall:buff,pots:[[0,4]],dormers:[1.19,3.936]})
    for(const y of [4.719,7.173]){
      for(const x of [-3.45,.226])light(f,'double-'+x+'-'+y,x,y,2.045,1.632,4)
      light(f,'single-'+y,3.86,y,1.113,1.632)
    }
    const shop=recessedShop(f,{id:'corner',x:-3.137,width:5.319,setback:.474,shop:{tint:green,entry:1,trade:'tailor',
      name:'BIRMINGHAM & CO',arched:true}})
    storefront(shop,1,green,'tailor')
    lobby(f,.822,1.013,2.22,{round:true,fan:.499})
    light(f,'double-lower',3.601,1.712,2.121,1.813,4)
    ledge(f,.822,3.008,1.766,cornice)
    const side=returns[-1]
    // The return leaf is laid separately in the yellow stock brick.
    for(const y of [1.693,4.719,7.173])for(const x of [-2.452,-.091,2.123]){
      light(side,'side-'+x+'-'+y,x,y,1.176,1.644,2)
      brickHead(side,x,y+.822,1.176,buff)
    }
    back(rear,4,[4.553,7.133],2)
  }
  const houses=[
    ['west-dormer',pair,low,11.41,5.81,2.396,lime,[0],1],
    ['west-shop',low,shop,8.32,5.958,2.02,buff,[],2],
    ['west-entry',shop,end,7.04,6.14,1.86,stone,[],1],
    ['26',end,split,11.34,8.793,2.37,red,[],2],
    ['west-narrow',split,next,6.67,8.184,2.32,lime,[],1],
    ['west-lodgings',next,a,9.76,7.95,2.28,stone,[],3]
  ]
  for(const [id,from,to,depth,h,rise,wall,dormers,n] of houses){
    const brick=id==='26',store=id==='west-shop',high=h>7
    const {front:f,rear}=plot(s,id,from,to,depth,h,rise,wall,
      brick?'HE 1068881. Variegated brick above stucco.':'OS plot. Lost work inferred from the adjacent lodgings.',
      {dormers,pots:id==='west-entry'?[]:[[id==='west-dormer'?-1.623:(Math.hypot(from[0]-to[0],from[1]-to[1])/2-.672),n>1?3:2]],
        setback:store?.63:.323})
    if(store){
      const shop=recessedShop(f,{id:'shop',setback:.448,
        shop:{tint:'#493132',entry:-1,trade:'books',style:'oak',name:'A. MALTBY & SON',lights:2}})
      storefront(shop,-1,'#493132','books')
    }else{
      const x=n===1?(f.w>3?-.77:0):1.118-f.w/2
      const head=lobby(f,x,.978,2.124,{paint:brick?green:oak,fan:.308,round:false})
      ledge(f,x,head+.423,1.48,fillet,.092,dress,.123)
      if(brick)f.course({y:1.497,height:3.431,z:.011,depth:.075,material:lime})
      if(f.w>3.04){
        const count=n===1?1:2
        for(let j=0;j<count;j++)
          light(f,'ground-'+j,2+(f.w-2)*((j+.5)/count)-f.w/2,1.62,n===1?1:1.29,1.686,3,'sash',4,putty,{drape:n===1?'#b0a18b':'#917560',lift:j===0?.205:0})
      }
    }
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5),width=store?1.903:n===1&&f.w>4?2.226:1.22
      for(const y of high?[4.271,h-1.27]:[store?4.716:4.149]){
        const tall=y<5?1.707:1.41
        light(f,'sash-'+j+'-'+y,u,y,width,tall,width>1.8?4:3,'sash',4,putty,
            {lift:y<6&&j===1&&brick?.177:0,blind:n===1?.34:0})
        if(brick)architrave(f,u,y,width,tall,true)
      }
    }
    back(rear,n,high?[4.138,h-1.243]:[4.234])
  }
}

// Oxford History, St Michael's Street number changes, 1899 directory
// and 1901 census. Carry Hildick's saddlery, the hairdresser, binding
// and tailoring trades forward provisionally. No. 8's trade is uncertain.
// Hang collars from the backing above the saddle trees. The hames run
// round the outside of the roll; the lower tugs meet in a buckle.
function collars(f){
  const brass=material('brass','#c1924e'),hide=material('wood','#955738')
  const loop={up:[0,0,1],loop:true,closed:true,range:90}
  for(const x of [-1.17,-.52]){
    const oval=(w,h,z)=>samples(40,t=>{
      const a=t*2*pi
      return [x+w*Math.sin(a)*(1+.234*Math.cos(a)),1.857+h*Math.cos(a),z]
    },true)
    sweep(f,hide,oval(.223,.421,.351),samples(10,t=>[.056*Math.sin(t*pi*2),.063*Math.cos(t*pi*2)],true),loop)
    sweep(f,brass,oval(.249,.457,.395),[[-.011,-.016],[.011,-.016],[.011,.016],[-.011,.016]],loop)
    f.cyl(x,2.192,.273,.026,.026,.276,brass,8,0,pi/2)
    f.box(x,1.417,.418,.139,.076,.048,brass)
    for(const k of sides)f.ball(x+k*.242,2.082,.411,.031,.031,.031,brass)
  }
}
// Three folded razor strops. Their straps hang over rings on a rail
// behind the upper transom. No external barber pole assumed.
function strops(f){
  const brass=material('brass','#a78246')
  f.cyl(.611,2.466,.506,.018,.018,1.259,brass,12,pi/2)
  for(let i=0;i<3;i++){
    const c=carving(f,{x:.257+i*.299,y:2.427,z:.509,colour:brass,range:95})
    const l=.388+i*.053
    c.tube(samples(20,t=>[.044*Math.cos(2*pi*t),.044*Math.sin(2*pi*t),0],true),.008,{loop:true})
    const leather=c.tint(material('wood',['#8a5034','#673e2c','#a46547'][i]))
    leather.block(0,-l/2-.036,.022,.109,l,.027,.009)
    c.block(0,-l-.031,.03,.122,.043,.033,.006)
    leather.tube(samples(24,t=>[.042*Math.cos(2*pi*t),-.092-l+.074*Math.sin(2*pi*t),.021],true),.012,{loop:true})
  }
}

function eastShops(s){
  // July 2014 view at 228.68,156.91: retain the two-bay house beyond
  // the replacement slab. The earlier passage and the roof over it
  // are inferred from the plan, its rear doors remain closed.
  const first=[223.04,155.14],way=[227.13,153.96],ten=[232.55,152.31],eight=[239.33,150.27]
  const p=frontage(s,first,way),depth=6.03,eaves=6.44,rise=2.1
  const model=building(p,{id:'st-michaels/north/yard',width:p.w,depth,eaves,wall:old,
    period:1909,source:'OS city plate SP 512 062.',inferred:'Vault, height and boarded yard doors.',roof:{rise,cover:'#575458'}})
  const [front,rear]=jointedPassage(model,p,{wall:old,depth,eaves,width:2.719,spring:2.307,rise:.659,
    ring:{band:.255,count:13,depth:.365}})
  pitch(p,0,eaves,-depth/2,p.w,depth,rise,'#575458',old)
  p.footprint(0,-depth/2,p.w,depth)
  for(const end of [front,rear])light(end,'over-entry',0,4.765,1.594,1.682)
  p.block(0,-5.839,2.736,.173,false)
  historicDoor(face(p,0,-5.716),{id:'carriers',width:2.704,height:3.043,sill:.017,paired:true,
    head:'square',hardware:'scroll',paint:oak,trim:'#573726',boards:8,z:-.019})
  p.sign('SUTTON & CO',0,3.497,.055,2.421,.239,'#462e26','#e1c791')
  ledge(p,0,3.657,2.623,fillet,.073,dress,.081)
  for(const [id,from,to,depth,h,rise,wall,shop] of [
    ['east-return',e,first,6.54,8.39,2.51,red,false],['10',way,ten,6.88,7.711,2.19,lime,false],
    ['8',ten,eight,6.82,8.335,1.97,lime,true]
  ]){
    const {front:f,rear:r}=plot(s,id,from,to,depth,h,rise,wall,id==='10'?'RCHM 121.':'OS street divisions.',
      {setback:shop?.65:.31,pots:[[2.052,2]]})
    if(shop){
      const display=recessedShop(f,{id:'shop',setback:.45,shop:{tint:'#713c35',entry:1,
        trade:'cloth',return:'bow',style:'iron',lights:3}})
      storefront(display,1,'#713c35','tailor')
    }else{
      lobby(f,-1.462,1.014,2.122,{fan:.27})
      for(const k of sides)pier(f,-1.462+.691*k,.1,2.612,.147,.142)
      ledge(f,-1.462,2.713,1.81,fillet,.134,dress,.124)
      light(f,'ground',1.143,1.594,1.33,1.713)
    }
    for(const y of [shop?4.843:4.211,h-1.183])for(const k of sides){
      const x=k*1.367
      light(f,'room-'+y+'-'+k,x,y,1.205,y<5?1.607:1.323)
      if(wall===red)brickHead(f,x,y+(y<5?.8035:.6615),1.205)
    }
    back(r,2,[4.267,h-1.246])
  }
  // HE 1369446. Two shops under the paired gables of one house. Leave
  // out the replacement bow and use a timber light on the rendered half.
  const last=[246.55,148.15],span=Math.hypot(last[0]-eight[0],last[1]-eight[1])/2
  const {front:f,lofts,rear:r}=plot(s,'4-6',eight,last,7.34,6.318,2.69,red,'HE 1369446. RCHM 119.',
    {pots:[[0,3]],setback:.594,gables:sides.map(k=>({id:'gable-'+k,x:k*span/2,
      width:span-.031,rise:k<0?2.495:2.255,wall:lime,coping:putty,z:.058}))})
  for(const [i,k] of sides.entries()){
    const x=k*span/2
    const display=recessedShop(f,{id:'shop-'+i,x,width:span,setback:.42,
      shop:{tint:k<0?green:oak,entry:-k,trade:k<0?'saddles':'barber',shelves:k<0?1:3,
        name:k<0?'F. J. HILDICK':'W. R. PHILLIPS',number:k<0?'6':'4',arched:k>0}})
    storefront(display,-k,k<0?green:oak,k<0?'saddles':'barber')
    if(k<0)collars(display)
    else strops(display)
    if(k<0)f.course({from:-span,to:0,y:4.969,height:2.7,z:.02,depth:.062,material:lime})
    light(f,'double-'+k,x,4.936,2.16,1.817,4)
    if(k>0)architrave(f,x,4.936,2.16,1.817)
    light(lofts[i],'garret',0,7.022,1.056,1.201,2)
  }
  back(r,3,[4.734],1)
}
