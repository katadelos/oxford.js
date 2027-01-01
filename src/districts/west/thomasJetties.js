import {Color} from 'three'
import {face,pi,run,stack,sides,slate,brick} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {building} from '../../architecture/building.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {gableFace,crossGable} from '../../architecture/gable.js'
import {mouldings} from '../../architecture/nearby.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {revolve} from '../../architecture/geometry/surfaces.js'
import {rainwater} from '../../architecture/terraceDetails.js'
import {retain} from '../../core/placement.js'
import {cornice} from './thomasShops.js'
import {field,herringbone,spout} from './thomasJoinery.js'
import {casements,jetty,oakFrame} from './oakFrame.js'

const red=material('brick','#9d543d'),plaster=material('render','#cbb799'),grey=material('slate',slate)
const source='Taunt HT10577 POX0105981 (1907), POX0161191 (1920s), POX0081074. Doran, Oxoniensia XXVI–VII, pp.329–332 figs 7–8 and pl.XLIIA, corrections XXIX–XXX pp.196–197.'
const spec={period:1910,source,inferred:'Fittings, frame sections, exposed finish and roofing. Sashes on return elevations inferred.'}
const dark='#594030',pale='#d4bd98'
const start=[-228.85,343.75],turn=[-222.31,345.34],end=[-214.77,348.4]

// The double shop is still there in 1907, before the brickwork
// across its stallboards in POX0161191. Set out the long projecting
// front on the step at 65. Doran calls out the one-foot overhang.
function shopPair(){
  const wall=material('brick','#975740'),depth=6.44,h=4.86
  const {front:f,rear,model}=streetRange({...spec,id:'st-thomas/64',from:start,to:turn,
    depth,eaves:h,wall,roof:{rise:3.94,cover:grey}})
  const above=model.elevation('projected',face(f,0,.3048),{width:f.w,base:2.474,top:h,skin:true})
  f.box(0,(h+2.474)/2,.072,f.w,h-2.474,.143,plaster)
  const order=oakFrame(above)
  const L=-f.w/2,R=f.w/2
  order.girt(L,R,3.158,.111)
  order.girt(L,R,4.795,.13)
  order.stud(0,3.2135,4.73,.144)
  for(const k of sides){
    const x=k<0?-1.732:1.432
    f.door({id:'entry-'+k,x:k*2.743,width:.901,height:2.145,paint:dark,kind:'glazed',trim:dark})
    casements(f,'shop-'+k,k*.94,.863,1.715,1.392,3,2,{paint:pale,curtain:true})
    field(f,k*.94,.491,.043,1.771,.546,dark,'#765540')
    casements(above,'chamber-'+k,x,3.215,1.438,1.513,2,3,{open:k<0?[1]:[0],paint:pale})
    for(const j of sides)order.stud(x+j*.781,3.2135,4.73,.124)
    const inner=x-k*.843,outer=x+k*.843,boundary=k*(R-.126)
    order.stud(k*(R-.063),3.2135,4.73,.126)
    for(const [u,v,n] of [[inner,k*.071,k<0?1:0],[outer,boundary,k<0?1:2]]){
      const a=Math.min(u,v),b=Math.max(u,v),span=(b-a)/(n+1)
      for(let i=0;i<=n;i++){
        const left=a+i*span+(i?.049:0),right=a+(i+1)*span-(i<n?.049:0)
        order.girt(left,right,4.172,.079)
        if(i<n)order.stud(right+.049,3.2135,4.73,.098)
      }
    }
    const light=crossGable(above,'attic-'+k,{x,width:2.263,eaves:6.603,rise:1.414,depth:2.836,
      base:h,wall:plaster,cover:grey,coping:'#574332'})
    const dormer=oakFrame(light)
    dormer.girt(-1.131,1.131,6.545,.116)
    dormer.girt(-1.131,1.131,5.763,.097)
    for(const j of sides){
      for(const a of [.752,1.07]){
        dormer.stud(j*a,4.86,5.7145,.109)
        dormer.stud(j*a,5.8115,6.487,.109)
      }
      const pen=mouldings(light,630),u=j*1.1328
      pen(new Color(plaster.tint),[u,h,0],[u,6.603,0],[u,6.603,-1.76],[u,h,-.3048])
    }
    casements(light,'upper',0,5.817,1.392,.664,2,2,{paint:pale})
    rear.opening({kind:'sash',id:'upper-'+k,x,y:3.79,width:1.26,height:1.57,lights:2,rows:4})
  }
  for(const x of [L+.071,-2.184,0,2.184,R-.071])f.box(x,1.257,.047,.119,2.475,.159,dark)
  cornice(f,0,2.381,.319,f.w-.057,.544,dark,'#72523b')
  stack(f,-.105,8.8,-4.883,2,brick)
  const west=rear.survey(f.w/2,0),east=rear.survey(-f.w/2,0)
  const wing=streetRange({...spec,id:'st-thomas/64-back',from:west,to:east,depth:5.12,
    wall:red,eaves:4.62,roof:{kind:'hipped',rise:1.63,cover:grey}})
  wing.rear.door({id:'yard',x:1.86,width:.97,height:2.05})
  for(const [y,width,height] of [[1.36,1.31,1.25],[3.661,2.125,1.462]])
    wing.rear.opening({kind:'sash',id:'scullery-'+y,x:-1.548,y,width,height,lights:y>2?4:2,rows:4})
  rainwater(wing.rear,4.62,-wing.rear.w/2,wing.rear.w/2,[2.937])
}

// 65 has the old east wall of 64 on one side, reused timbers on the
// other. The Oxford Cottage Improvement Society reconstructed 66 to
// match. The second jetty in the photographs throws a sharp shadow
// along both ranges. Fig. 7 places the garret lights high up under
// the apex. Keep the room below them within its own plate.
function jettiedPair(){
  const g=run(...turn,...end),width=g.w,depth=8.96,base=-1.16
  const first=2.518,second=5.118,h=7.144,rise=2.236
  const b=building(g,{...spec,id:'st-thomas/65-66',
    inferred:'Exposed framing and ground lights taken back from the 1920s oblique. Pegs, joint cuts, finish and colour inferred. Rear of 66 uncertain.',
    width,depth,eaves:h,base,storeys:3,wall:plaster,roof:{type:'cross-gabled',rise,cover:grey}})
  g.block(0,-depth/2,width,depth)
  g.box(0,(h+base)/2,-depth/2,width,h-base,depth-.32,plaster)
  const back=b.elevation('court',face(g,0,-depth,pi),{skin:true})
  const lower=b.elevation('street',g,{skin:true,top:first})
  const upper=b.elevation('jetty',face(g,0,.349),{skin:true,base:first,top:second})
  const attic=b.elevation('second',face(g,0,.625),{skin:true,base:second})
  const L=-width/2,R=width/2,division=-.116
  for(const [host,y,Y,z,d,n] of [[lower,first,second,.349,.349,15],[upper,second,h,.625,.276,17]]){
    g.box(0,(y+Y)/2,z/2-.16,width,Y-y,z,plaster)
    jetty(host,L,R,y,d,n)
    for(const k of sides)
      g.box(k*(R-.036),(y+Y)/2,(z-.15)/2,.088,Y-y,z+.15,dark)
  }
  const ground=oakFrame(lower),chamber=oakFrame(upper),top=oakFrame(attic)
  ground.girt(L,R,2.15,.126)
  chamber.girt(L,R,4.747,.113)
  top.girt(L,R,7.053,.182)
  const wings=[]
  for(const [id,l,r] of [[65,L,division],[66,division,R]]){
    const k=id===65?-1:1,x=(l+r)/2,half=(r-l)/2
    const room=x+(k===-1?.094:-.117),offset=id===65?.104:-.043
    const door=k<0?r-.673:l+.562
    const shop=k<0?l+1.348:r-1.394,w=k<0?2.101:2.344
    lower.door({id:'door-'+id,x:door,sill:.107,width:.826,height:1.957,kind:'boarded',paint:dark,trim:dark})
    casements(lower,'street-'+id,shop,.733,w,1.35,k<0?3:4,2,{paint:dark,curtain:k===1})
    for(const j of sides){
      ground.upright(door+j*.481,.112,2.087,.127)
      ground.upright(shop+j*(w/2+.067),.116,2.087,.127)
      ground.peg(shop+j*(w/2+.067),2.146)
    }
    ground.girt(shop-w/2,shop+w/2,.673,.118)
    const n=k<0?3:4
    for(let i=0;i<n;i++)field(lower,shop+w*((i+.5)/n-.5),.392,.027,w/n-.012,.432,'#77604f','#644836')
    // Three upright lights and a rising brace below the sill on either
    // side. Both shoulders of each diagonal die against the next stud.
    const sill=3.226,head=4.6905,w1=id===65?1.964:1.923
    const A=room-w1/2,B=room+w1/2,K=l+.157,Q=r-.157
    chamber.stud(l+.0785,first+.172,4.6905,.157)
    chamber.stud(r-.0785,first+.172,4.6905,.157)
    chamber.girt(K,Q,sill-.064,.128)
    for(const u of [A-.058,B+.058])chamber.stud(u,sill,head,.116)
    for(const u of [(K+A-.116)/2,(B+.116+Q)/2])chamber.stud(u,sill,head,.093)
    chamber.stud(room,first+.172,sill-.128,.099)
    for(const [edge,dx] of [[K,1],[Q,-1]]){
      const mid=dx>0?A-.058:B+.058
      chamber.stud(mid,first+.172,sill-.128,.116)
      chamber.brace(mid-dx*.058,sill-.128,dx*.741,-.382,.092)
      chamber.stud((mid+edge)/2,first+.172,sill-.128,.103)
    }
    casements(upper,'room-'+id,room,sill,w1,head-sill,3,3,{open:id===65?[0,2]:[0],paint:'#b4a483'})
    const w2=k<0?1.683:1.71,base2=5.921,right=x+offset+w2/2,left=right-w2
    top.stud(l+.0785,second+.172,6.962,.157)
    top.stud(r-.0785,second+.172,6.962,.157)
    top.girt(K,Q,base2-.061,.122)
    for(const [u,j] of [[left-.058,-1],[right+.058,1]]){
      top.stud(u,base2,6.962,.116)
      top.stud(u,second+.172,base2-.122,.116)
      const edge=j<0?K:Q
      top.brace(edge,6.962,-j*.596,-.743,.101)
      top.brace(u+j*.058,base2-.122,j*.542,-.398,.102)
    }
    top.stud(x+offset,second+.172,base2-.122,.104)
    casements(attic,'chamber-'+id,x+offset,base2,w2,6.962-base2,3,2,{open:id===66?[0]:[],paint:'#af946d'})
    const plane=face(attic,x,0)
    gableFace(plane,{width:2*half,base:h,eaves:h,rise,wall:plaster})
    const gable=b.elevation('gable-'+id,plane,{width:2*half,base:h,top:h+rise})
    const garret=k<0?.491:.456
    oakFrame(gable).truss(0,h,half,rise,garret,7.912,8.736)
    casements(gable,'garret',0,7.912,garret,.824,2,2,{paint:'#86705b'})
    for(const j of sides){
      gable.beam(j*(half+.043),h+.022,.113,0,h+rise+.079,.113,.087,'#534538')
      gable.beam(j*(half+.047),h-.019,.153,0,h+rise+.042,.153,.023,'#8c6d50')
    }
    wings.push({x,z:(.739-depth)/2,y:h,yaw:pi/2,width:depth+.975,depth:2*half,rise})
    back.gable(-x,h,-.093,.192,rise,2*half,plaster,pi/2)
    for(const y of [3.612,6.122])back.opening({id:'room-'+id+'-'+y,kind:'sash',x:-x,y,width:1.24,height:1.306,lights:2,rows:4})
    stack(g,k<0?-2.587:1.727,9.29,k<0?-7.018:-6.663,2,brick)
  }
  // Section B and roof plan: cross-ridge between the pairs of
  // longitudinal ridges. A single valley drains down the party line.
  for(const k of sides)g.gable(k*(R-.074),h,-4.116,.143,rise,4.134,plaster)
  wings.push({x:0,z:-4.116,y:h,width:width,depth:4.134,rise})
  roofPlanes(g,{wings,colour:grey,thickness:.108,valleyWidth:.221})
  // A sheet-lined valley runs into the short collector seen between
  // the gables in POX0161191. The downpipe steps back at each jetty.
  const metal=material('lead','#514e49'),u=division
  const gutter=retain(g,'valley')
  gutter.box(u,h-.012,-.925,.163,.078,3.607,metal)
  for(const k of sides){
    gutter.box(u+k*.083,h+.011,-.925,.012,.098,3.627,metal)
    gutter.box(u+k*.082,h+.061,-.925,.021,.017,3.634,metal)
    gutter.box(u+k*.095,h+.011,.881,.061,.121,.024,metal)
  }
  revolve(g,reliefColour(metal),[[6.801,.053],[6.862,.062],[6.891,.088],[6.979,.169],[7.041,.17],
    [7.054,.189],[7.079,.189],[7.085,.172],[7.086,.156],[7.006,.154],[6.911,.087]],{x:u,z:.849,steps:12})
  for(const [b,t,z] of [[second-.26,6.841,.85],[first-.317,second-.488,.516],[.149,first-.539,.143]]){
    gutter.cyl(u,(b+t)/2,z,.044,.044,t-b,metal,14)
    for(const y of [b+.097,t-.087]){
      gutter.cyl(u,y,z,.059,.059,.079,metal,14)
      gutter.box(u,y,z-.107,.161,.036,.155,metal)
      for(const k of sides)gutter.cyl(u,y+k*.037,z,.063,.063,.009,metal,14)
    }
  }
  for(const [v,a,b] of [[second-.26,.85,.516],[first-.317,.516,.143]]){
    gutter.cyl(u,v-.111,(a+b)/2,.044,.044,Math.hypot(a-b,.222)+.048,metal,14,0,Math.atan2(a-b,.222))
  }
  gutter.cyl(u,.133,.212,.048,.046,.177,metal,14,0,-.993)
  const old=streetRange({...spec,id:'st-thomas/wareham',from:g.survey(L,-depth),to:g.survey(division,-depth),
    depth:3.36,eaves:4.48,wall:red,roof:{rise:1.46,cover:grey}})
  old.rear.door({id:'back',x:-.94,width:.95,height:2.14})
  old.rear.opening({id:'window',kind:'sash',x:.86,y:1.37,width:1.04,height:1.26,lights:2,rows:4})
  rainwater(old.rear,4.48,-old.rear.w/2,old.rear.w/2,[1.673])
}

// Two groups of three with small lights above, a tall recessed door
// to their west and dark, glossy brick below. The upper storey steps
// in again at the centre. Preserve the unreadable fascia as a panel,
// without importing the trade lettering of the later photograph.
function taproom(){
  const building=mitredRange({...spec,id:'st-thomas/hamel-corner',from:end,to:[-207.97,351.74],
    previous:turn,rightBoundary:[-205.714,341.506],depth:9.2,eaves:8.388,
    roof:{rise:2.654,cover:grey},wall:red})
  const f=building.front,L=-f.w/2,R=f.w/2
  const depth=.307,upper=face(f,0,depth),eaves=8.388
  const tile=material('brick','#533a32'),white='#ddc9a4'
  f.course({y:.255,height:1.071,depth:.056,material:tile})
  f.door({id:'bar',x:-2.681,width:1.091,height:2.409,kind:'boarded',paint:'#503a28',trim:'#584438',z:-.109})
  const g=retain(f,'screen')
  for(const x of [-.788,1.785]){
    f.opening({id:'bar-'+x,kind:'fixed',x,y:1.506,width:2.315,height:1.324,lights:3,rows:1,trim:white,
      chamber:{station:f.survey(x,0),use:'tap'},sill:false})
    casements(f,'fan-'+x,x,2.201,2.315,.392,3,2,{paint:white})
    g.box(x,2.172,.042,2.399,.072,.124,white)
    g.box(x,2.138,.083,2.397,.016,.036,'#b5a684')
    g.box(x,.809,.048,2.408,.074,.143,white,0,0,.064)
    g.box(x,.764,.107,2.41,.017,.019,'#b6a682')
    for(const k of sides){
      for(const u of [.386,1.157]){
        g.box(x+u*k,1.498,.033,.069,1.309,.088,white)
        g.box(x+u*k,1.498,.076,.037,1.309,.026,'#c7b697')
        for(const j of sides)g.box(x+u*k+j*.024,1.498,.079,.007,1.308,.013,white)
      }
      g.box(x+k*1.182,2.389,.034,.046,.414,.081,white)
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      g.box(x+i*.772+j*.162,2.386,.037,.016,.316,.021,'#a49272')
  }
  jetty(f,L,R,2.943,depth,18)
  cornice(f,0,2.973,.331,f.w,.537,'#614935','#735338')
  field(f,0,3.243,.334,f.w-.317,.391,'#785440','#896746')
  const first=building.model.elevation('jetty',upper,{width:f.w,base:3.664,top:6.244,skin:true})
  const second=building.model.elevation('chambers',face(f,0,.464),{width:f.w,base:6.244,top:eaves,skin:true})
  f.box(0,4.957,.063,f.w,2.59,.162,red)
  f.box(0,7.316,.151,f.w,2.144,.302,red)
  for(const k of sides){
    f.box(k*(R-.057),4.964,.101,.128,2.589,.418,dark)
    f.box(k*(R-.057),7.311,.182,.128,2.14,.567,dark)
  }
  const a=oakFrame(first,.034),b=oakFrame(second,.033)
  a.girt(L,R,3.745,.162)
  a.girt(L,R,6.158,.172)
  b.girt(L,R,6.329,.17)
  b.girt(L,R,8.297,.182)
  for(const k of sides){
    const span=(u,v)=>k>0?[u,v]:[-v,-u]
    const panel=(u,v,l,r,count)=>herringbone(first,...span(u,v),l,r,count)
    const top=(u,v,l,r,count)=>herringbone(second,...span(u,v),l,r,count)
    const x=k*1.756
    const l=1.003,r=2.509
    casements(first,'room-'+k,x,4.094,r-l,1.797,2,3,{open:[k<0?0:1],paint:'#9e8764'})
    a.girt(...span(l,r),4.032,.124)
    a.girt(...span(l,r),5.954,.126)
    for(const u of [l-.062,r+.062])a.stud(k*u,3.826,6.072,.124)
    a.stud(k*(R-.081),3.826,6.072,.162)
    a.stud(k*.647,3.826,6.072,.131)
    panel(.062,.5815,3.826,6.072,3)
    panel(.7125,.879,3.826,6.072,1)
    panel(2.633,R-.162,3.826,6.072,5)
    panel(l,r,3.826,3.97,8)
    panel(l,r,6.017,6.072,8)
    // The second jetty has one small pair each side of the central
    // recessed opening. Short pieces fit the two pintles individually.
    casements(second,'pair-'+k,k*1.767,7.386,1.468,.82,2,2,{paint:dark})
    b.girt(...span(1.033,2.501),7.321,.13)
    for(const u of [.973,2.561])b.stud(k*u,6.414,8.206,.12)
    b.stud(k*(R-.082),6.414,8.206,.164)
    b.stud(k*.621,6.414,8.206,.12)
    top(1.033,2.501,6.414,7.256,8)
    top(2.621,R-.164,6.414,8.206,5)
    top(.681,.913,6.414,8.206,2)
    b.brace(k*(R-.164),8.206,-k*.655,-.907,.121)
  }
  a.stud(0,3.826,6.072,.124)
  b.girt(-.561,.561,6.872,.129)
  herringbone(second,-.561,.561,6.414,6.809,6)
  casements(second,'central',0,6.937,1.122,1.269,2,3,{open:[1],paint:dark})
  first.box(0,6.218,.112,f.w,.075,.301,'#554a40')
  first.box(0,6.177,.216,f.w,.022,.118,'#85786b')
  rainwater(second,8.396,L,R,[])
  second.box(0,8.394,-.221,f.w,.113,.468,'#614940')
  spout(f,L+.104,2.741)
  building.rear.door({id:'back',width:1.06,height:2.14})
  for(const y of [4.881,7.294])for(const k of sides)
    building.rear.opening({id:'yard-'+y+'-'+k,kind:'sash',x:k*1.213,y,width:1.122,height:1.429,lights:2,rows:4})
  stack(f,2.4,11.042,-4.6,3,brick)
}

export function northBend(){
  shopPair()
  jettiedPair()
  taproom()
}
