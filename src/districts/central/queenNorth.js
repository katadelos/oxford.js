import {pi,sides,run,face,stack,gradedSill} from '../../architecture/range.js'
import {facade} from '../../core/facade.js'
import {building} from '../../architecture/building.js'
import {line,offset,intersect} from '../../architecture/geometry/settingOut.js'
import {prism} from '../../architecture/geometry/solids.js'
import {perimeter} from '../../architecture/geometry/perimeter.js'
import {masonryFaces} from '../../architecture/mitredRange.js'
import {roofOnPlan} from '../../architecture/roofs/planRoof.js'
import {inscription} from '../../architecture/ornament/sculpture.js'
import {material} from '../../architecture/materials.js'
import {archBand} from '../../architecture/geometry/stock.js'
import {loft} from '../../architecture/geometry/surfaces.js'
import {cubicPath} from '../../architecture/geometry/curves.js'
import {course} from '../../architecture/geometry/moulding.js'
import {retain} from '../../core/placement.js'
import {plot,range,house,bow,yard} from './queenFabric.js'
import {bath,stock,red,buff,metal,brass,cream,pine,ink,lime,oak,band,crown,drip,shop,sash,slate,service,doorstep} from './queenJoinery.js'
import {shopBlind} from '../../architecture/shopBlind.js'

const taunt='Taunt Aug 1907 POX0105739 and POX0105673, Minn 14 Apr 1912 POX0106164 and POX0106166.'
const shopStone=material('ashlar','#cabb9c')
const left=[259.4,345.46],benefit=[264.15,344.94],dairy=[274,343.3],pharmacy=[280.65,341.7]
const tackle=[284.65,340.53],long=[287.5,339.72]

// Minn's shop on the left of Public Benefit has two sashes over
// two, one entrance, and a shallow inclined fascia. Both Selby and
// Sellers are listed at 38. Only SELLERS is visible in April 1912.
export function northShops(){
  house(plot('38',left,benefit,12.27,9.632,2.081,material('render','#cbbda5'),taunt,
    {leftBoundary:[256.706,333.46],next:dairy}),
    {name:'F. SELLERS',entry:-1,tint:pine,top:3.397,depth:.625,lights:1,trade:'grocer',stall:.685},
    [[5.121,2.069,1.132,[-1.059,.951],1],[8.077,1.769,1.051,[-1.059,.951],1]],{parapet:.55,hand:-1})
  publicBenefit()

  const {front:f}=house(plot('40',dairy,pharmacy,12.591,10.776,2.061,shopStone,taunt,
    {previous:benefit,next:tackle}),{name:'OXFORD DAIRY CO.',tint:'#253946',trade:'dairy',
      style:'iron',return:'bow',entry:0,depth:.664,arched:true,lights:2},[],{parapet:.639})
  for(const k of sides){
    const x=k*1.584
    bow(f,'dairy-'+k,2.883,3.979,[[5.466,2.217],[8.928,2.19]],{x,projection:.464,
      frontWidth:1.721,surround:shopStone,trim:'#e5d5bd'})
    band(f,10.166,bath,crown,2.004,x,.416)
    for(let j=-4;j<=4;j++)f.box(x+.172*j,3.915,.491,.071,.284,.138,metal)
    f.box(x,4.056,.511,1.623,.036,.123,metal)
  }
  const {front:g}=house(plot('41',pharmacy,tackle,11.863,10.171,2.822,red,taunt,
    {previous:dairy,next:long}),{name:'J. SQUIRE',tint:'#553926',trade:'drugs',depth:.557,entry:1,
      return:'square',lights:2,awning:'striped'},[[5.602,2.143,2.969,[0],3,2,'casement'],[8.727,1.749,1.17,[-.888,.888],1]],
    {parapet:.363,hand:-1})
  band(g,6.804,bath,crown)
  const {front:t}=house(plot('42',tackle,long,10.921,8.209,2.93,lime,taunt,
    {previous:pharmacy,rightBoundary:[283.214,327.72]}),
    {name:'J. W. INNES',trade:'parcels',entry:1,tint:ink,depth:.541,top:3.176,stall:.436,lights:1,rows:1},
    [[4.871,1.852,1.918,[.044],3,3,'casement'],[7.196,1.284,.927,[0],2,3]],{hand:-1})
  // A maker's rods set butt-down in a slotted rack. The top comb
  // clears the head of the single case. Arrangement inferred.
  const rods=retain(t,'rods')
  for(let i=0;i<6;i++){
    const x=-1.125+i*.176
    rods.cyl(x,1.443,-.109,.005,.014,1.872,oak,8)
    rods.cyl(x,.742,-.109,.022,.022,.383,'#ac8152',8)
    for(const y of [.572,.943,1.439,2.074])rods.cyl(x,y,-.109,.024,.024,.019,brass,8)
  }
  for(const y of [.515,1.966])rods.box(-.685,y,-.144,1.141,.044,.058,oak)
}

// No.39 takes two nearly equal tall fronts in Taunt's view. The
// circular shoulders curl back towards the top of each shaped gable.
// The internal lease break follows the joint of the two canvas blinds.
function publicBenefit(){
  const spec=plot('39',benefit,dairy,12.867,13.036,2.689,material('brick','#944e39'),taunt,
    {previous:left,next:pharmacy})
  const {front:f}=range(spec,{flues:4,rooms:4}),w=f.w/2
  const cap=retain(f,'boot-gables')
  const edge=cubicPath([2.196,0],[[[2.183,.406],[2.213,1.278],[1.754,1.279]],
    [[1.409,1.278],[1.436,.852],[1.124,.986]],[[.577,1.342],[.842,2.075],[0,2.251]]])
  for(const k of sides){
    const x=k*w/2
    shop(f,{id:'boots-'+k,x,width:w,trade:'boots',name:k<0?'PUBLIC BENEFIT':'BOOT COMPANY',
      style:'brass',entry:-k,top:3.934,tint:ink,depth:.66,lights:2,stall:.404,rows:3})
    shopBlind(f,{id:'canvas-'+k,x,width:w-.061,head:[3.215,.161],rail:[2.419,1.723],pivot:[2.132,.083]})
    f.opening({id:'showroom-'+k,x,y:5.952,width:3.177,height:3.397,kind:'segmental',lights:3,bars:1,
      rise:.691,trim:bath})
    for(const [r,rise,d,z] of [[1.64,.744,.108,.052],[1.743,.848,.069,.104]])
      archBand(f,x,6.96,z,r,rise,d,bath)
    for(const j of sides){
      const p=x+j*.842
      sash(f,'work-'+k+'-'+j,p,9.603,1.217,2.363,1,2)
      sash(f,'attic-'+k+'-'+j,p,12.162,1.164,1.557,1,2)
      for(const y of [8.338,10.826,11.284])band(f,y,bath,drip,1.498,p)
    }
    // Bed the gable immediately over the top sash heads.
    const path=edge.map(([u,h])=>[x-u,h+spec.eaves]).concat(edge.slice(0,-1).reverse().map(([u,h])=>[x+u,h+spec.eaves]))
    loft(f,red,[.046,-.366].map(z=>path.map(([u,h])=>[u,h,z])),{smooth:false,caps:true,range:1600})
    course(f,bath,path.map(([u,y])=>[u,y,.05]),[[0,-.058],[.098,-.058],[.119,-.032],
      [.119,.023],[.151,.029],[.151,.083],[-.443,.083],[-.443,-.036]])
    cap.cyl(x,14.021,.079,.501,.501,.099,bath,36,0,pi/2)
    cap.cyl(x,14.021,.142,.389,.389,.046,buff,36,0,pi/2)
    for(let j=0;j<8;j++){
      const a=j*pi/4
      cap.ball(x+.214*Math.sin(a),14.021+.214*Math.cos(a),.178,.096,.096,.043,bath)
    }
    cap.cyl(x,15.455,0,.038,.081,.41,metal,8)
    cap.ball(x,15.671,0,.093,.123,.093,brass)
  }
  for(const x of [-w+.239,0,w-.239]){
    f.box(x,8.36,.066,.321,8.89,.184,bath)
    for(const k of sides)f.box(x+k*.103,8.419,.166,.049,8.893,.052,buff)
    for(const y of [4.067,7.847,11.043,12.567])band(f,y,bath,crown,.498,x,.143)
  }
  band(f,7.939,bath,crown)
}

const west='POX0106170 (Minn, June 1913), POX0027701, POX0106178 (1880–90), Oxford History, Frith 1905.'
export function newInnCorner(){
  const a=[200.63,358.35],b=[205.21,357.6],c=[209.2,356.88],d=[214.4,356.28],e=[220.65,354.72]
  freeman(a,b,c)
  const home=house(plot('28',b,c,12,10.913,2.269,bath,west,{previous:a,next:d}),
    {tint:pine,entry:1,name:'HOME & COLONIAL STORES',trade:'grocer',lights:2,return:'square',depth:.599},
    [],{bay:[3.01,4.016,[[5.589,2.094],[8.964,2.146]],{projection:.713,surround:bath}],parapet:.691})
  const tea=house(plot('29',c,d,12,10.687,3.325,shopStone,west,{previous:b,next:e}),
    {tint:'#703327',entry:-1,name:'EMPRESS TEA STORES',trade:'tea',return:'bow',lights:2,depth:.682,awning:true},
    [[9.148,1.715,1.115,[-1.194,1.194],2,4]],{bay:[3.932,3.991,[[5.608,2.221]],{projection:.592,lights:3}],
      parapet:.737,flues:3})
  for(const {front:q} of [home,tea]){
    for(const k of sides)for(let j=0;j<14;j++)q.box(k*(q.w/2-.169),4.248+j*.46,.027,j%2?.337:.272,.431,.085,bath)
  }
  const {front:p}=house(plot('30',d,e,11.605,9.649,1.953,lime,west,
    {previous:c,rightBoundary:[217.655,343.12]}),
    {tint:'#3a3029',trade:'beer',style:'bar',entry:0,name:'H. & G. SIMONDS',stall:.841,
      lights:2,top:3.56,depth:.601},
    [[5.185,1.928,1.411,[-1.835,1.835],3,4],[8.073,1.772,1.342,[-1.835,1.835],3,4]],
    {parapet:.58,flues:3})
  // The central panel spans both floors in Minn's view.
  p.box(0,6.542,.068,1.787,4.917,.17,oak)
  for(const k of sides){
    p.box(.84*k,6.54,.169,.036,4.923,.033,brass)
    p.box(0,6.54+k*2.399,.169,1.704,.036,.033,brass)
  }
  p.sign('H. & G.',0,7.011,.156,1.43,.394,oak.tint,cream)
  p.sign('SIMONDS',0,6.475,.156,1.576,.337,oak.tint,cream)
}

// POX0106170, June 1913. A narrow upper sash is turned across
// the corner. Use the intersection of the two streets for setting
// out only. Cut the two plates and the angled door independently.
function freeman(a,b,c){
  const s=run(...a,...b),r=s.w/2,h=7.388,base=-1.42,depth=14.8
  const spec=plot('27',a,b,depth,h,2.417,stock,west)
  const axis=([x,z],[u,v])=>Math.atan2(v-z,u-x)
  const left=axis(a,[194.94,344.512])-axis(a,b)+pi/2
  const right=(axis(b,c)-axis(a,b))/2
  const plan=[[-r+1.327,0],[r,0],[r+depth*Math.tan(right),-depth],[-r+depth*Math.tan(left),-depth],
    [-r+1.327*Math.sin(left),-1.327*Math.cos(left)]]
  const model=building(s,{...spec,width:s.w,outline:plan.map(p=>s.survey(...p))})
  s.footprintPolygon(plan)
  const plane=plan.map((p,i)=>line(p,plan[(i+1)%5]))
  const thickness=[.923,.16,.16,.923,.923]
  const inset=plane.map((l,i)=>offset(l,-thickness[i]))
  const inside=inset.map((l,i)=>intersect(inset.at(i-1),l))
  const draw=masonryFaces(s,stock)
  for(const {row} of prism(inside,base,h))draw(...row.map(p=>p.toArray()))
  const sides27=plane.map(({direction:[dx,dz]},i)=>{
    const [x,z]=plan[i],[X,Z]=plan[(i+1)%5],width=Math.hypot(X-x,Z-z),d=thickness[i]
    const frame=face(s,(x+X)/2,(z+Z)/2,Math.atan2(-dz,dx))
    const station=([u,v])=>dx*(u-x)+dz*(v-z)
    const start=station(inside[i]),end=station(inside[(i+1)%5])
    const l=Math.max(start,0),r=Math.min(width,end)
    frame.obstacle(0,-.109,width,.218)
    // Keep acute and obtuse mitres, including those behind the posts.
    // Any remaining angle at the back of each pier is solid masonry.
    const point=(u,v)=>[x+dx*u+dz*v,z+dz*u-dx*v]
    for(const [a,b,c] of [[0,start,l],[width,end,r]])if(Math.abs(a-b)>.00001){
      const cheek=[point(a,0),point(b,d),point(c,c===a?d:0)]
      for(const {row} of prism(cheek,base,h))draw(...row.map(p=>p.toArray()))
    }
    frame.cut=facade(frame,width,h,base,(u,y,z,w,b,t)=>{
      const a=Math.max(l,u+(width-w)/2),c=Math.min(r,u+(width+w)/2)
      if(c>a+.0001)frame.box((a+c-width)/2,y,z,c-a,b,t,stock)
    },d)
    const host=model.elevation(['front','party','yard','new-inn','splay'][i],frame,{width})
    host.facing={depth:d,left:l,right:width-r}
    return host
  })
  const [f,,rear,g,door]=sides27
  roofOnPlan(s,{plan,y:h,pitch:.733,colour:slate,wall:stock,thickness:.106})
  stack(s,.56,8.593,-8.361,3,red)
  yard(rear,spec,2,0)
  const cases={trade:'boots',tint:'#422e24',top:3.694,depth:.617,style:'brass',
    displayOnly:true,stall:.456,rows:3}
  shop(f,{...cases,name:'FREEMAN HARDY & WILLIS',lights:2})
  shop(g,{...cases,name:'FREEMAN HARDY & WILLIS',lights:3,width:4.311,x:g.w/2-4.311/2})
  const sill=gradedSill(door,0,1.262,.094)
  door.door({id:'entrance',height:2.369,width:1.277,paired:true,paint:cases.tint,
    kind:'glazed',sill,fanlight:'square',fanHeight:.481})
  doorstep(door,0,1.383,-.11,sill)
  door.box(0,3.311,.008,door.w,.724,.122,oak)
  door.sign('27',0,3.281,.074,door.w-.169,.48,cases.tint,cream)
  for(const [side,axes] of [[f,[-.718,.747]],[door,[0]],[g,[-5.074,-2.328,.334,3.289,5.392]]]){
    for(const x of axes){
      sash(side,'room-'+x,x,5.455,1.014,1.888,2,4)
      if(side!==g||x>1.812)continue
      if(x===-5.074)service(g,x)
      else sash(g,'lower-'+x,x,1.742,1.178,1.548,2,4)
    }
  }
  shopBlind(f,{id:'shoe-blind',width:f.w-.214,head:[3.071,.143],rail:[2.37,1.814],pivot:[2.114,.082]})
  const belt=perimeter([{face:g,from:g.w/2-4.328},door,f],{closed:false})
  for(const y of [3.528,7.028])belt.moulding({y,profile:crown,colour:bath})
  // Projected letters cast shadows on the light between the braces.
  // The first two words wrap from the flank across the clipped corner.
  for(const [side,x,w,text] of [[g,g.w/2-2.148,4.296,'FREEMAN'],[door,0,door.w,'HARDY'],[f,0,f.w,'& WILLIS']]){
    for(const j of sides){
      side.box(x+j*(w/2-.098),7.742,-.119,.051,1.214,.079,metal)
      side.beam(x+j*(w/2-.098),8.168,-.135,x+j*(w/2-.098),7.619,-.793,.052,metal)
    }
    for(const y of [7.592,8.134])side.box(x,y,-.086,w,.042,.067,metal)
    inscription(side,{text,x,y:7.544,height:.673,advance:1,colour:cream,
      glyphs:{'&':[[[6,0],[1,6],[2,8],[4,8],[5,6],[0,2],[1,0],[3,0],[6,4]]]},
      transform:([u,y,z])=>[x+(u-x)*(w-.1)/(text.length*.673),y,-.043+2*z]})
    const n=Math.round(w/.284)
    for(let i=0;i<n;i++)side.box(x+w*((i+.5)/n-.5),6.992,.079,.128,.193,.201,bath)
  }
  band(g,7.114,bath,drip,g.w-4.328,-2.164)
  g.sign('NEW INN HALL STREET',g.w/2-2.291,4.167,.081,3.081,.304,ink,cream)
}
