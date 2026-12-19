import * as T from 'three'
import {lazyTexture} from '../core/lazyTextures.js'
import {placed} from '../core/placement.js'
import {workshop} from '../core/scene.js'
import {both,pi,oak,edge,walnut,dark,cream,paint,gold,red,brass,black,panel,urn,surfaces} from './sheldonianFabric.js'
import {rectangle,deck} from './sheldonianPlan.js'
import {theatreStairs} from './sheldonianStairs.js'

// c.1905. The postcard at oxfordhistory.org.uk/broad/buildings/south/
// sheldonian.html shows the organ, panelling, side boxes and open centre
// aisle. Compare the Oxford University Event Venues plan (2022, p.22)
// and the ground/first-floor pair in SAR1301, p.124, fig.7. The stepped
// profiles are from the ORI transverse sections at z=4.3 and x=0.
// Seat colours, joinery, gilding and the ceremonial layout are inferred.
function boards(t,x,z,u,v){
  t.box((x+u)/2,-.184,(z+v)/2,Math.abs(u-x),.36,v-z,oak)
  const n=Math.ceil(Math.abs(u-x)/.24),w=(u-x)/n
  const tones=['#ad774d','#b88357','#b57b51','#ad754d','#ba855a']
  for(let i=0;i<n;i++){
    const a=x+w*(i+.5)
    t.box(a,-.02,(z+v)/2,Math.abs(w)-.005,.04,v-z,tones[i%5])
    for(let j=z+1+i*1.79%4;j<v;j+=4.33)t.box(a,.001,j,Math.abs(w),.002,.008,oak)
  }
}
function ground(t,s){
  boards(t,-9.21,0,9.21,14.72)
  rectangle(-7.4,0,7.4,2.6,0)
  rectangle(-2.02,2.59,2.02,9.01,0)
  rectangle(-7.4,8.99,7.4,10.58,0)
  for(let i=0;i<4;i++)rectangle(-7.4,3.49+i*1.38,7.4,3.99+i*1.38,0)
  rectangle(-1.36,10.56,1.36,14.74,0)
  rectangle(-1,14.73,1,15.54,0)
  rectangle(-.79,-12.56,.79,-10.4,0)
  for(const k of both){
    boards(t,k*9.21,0,k*12.13,3.67)
    boards(t,k*9.21,8.1,k*12.13,14.72)
    boards(t,k*10.65,3.67,k*12.13,8.1)
    rectangle(k*8.16,.88,k*9.06,9.4,0)
    rectangle(k*7.35,0,k*12.43,1,0)
    rectangle(k*8.19,1,k*10.75,3.38,0)
    rectangle(k*8.19,8.1,k*10.59,9.14,0)
    rectangle(k*8.54,9.14,k*9.84,9.41,0)
    t.box(k*7.83,1.19,5.93,.34,2.39,9.67,walnut)
    for(let j=0;j<10;j++){
      const f=placed(t,k*7.65,j*.94+1.7,-k*pi/2,0)
      panel(f,0,1.01,.04,.88,1.45,oak,edge)
      f.box(0,.14,.043,.94,.21,.12,dark)
      f.box(0,1.86,.067,.94,.12,.13,edge)
    }
    for(const i of [0,1,2,3]){
      const y=.44+i*.42,z=10.94+i*.73
      t.box(k*4.72,y/2,z+.36,6.21,y,.74,walnut)
      t.box(k*4.72,y+.026,z+.365,6.23,.055,.77,edge)
      t.box(k*4.72,y+.4,z+.46,5.92,.101,.36,red)
      t.box(k*4.72,y+.24,z+.5,5.9,.31,.18,dark)
    }
    for(let j=0;j<3;j++){
      const x=k*(1.68+j*3.03)
      column(t,x,11.3,1.87,3.68,.135)
      t.box(x,.96,11.3,.49,1.92,.53,cream)
      t.box(x,1.86,11.3,.56,.13,.62,paint)
    }
    // The postcard has loose benches. Leave the processional aisle and
    // cross aisle clear, with gaps between the rows.
    for(let j=0;j<5;j++){
      const z=2.98+1.38*j
      for(const dx of [-1.85,1.85]){
        const x=k*4.48+dx
        t.box(x,.21,z,.118,.42,.43,walnut)
        t.box(x,.48,z+.18,.074,.93,.078,dark,0,0,.09)
      }
      t.box(k*4.48,.46,z,4.41,.097,.399,edge)
      t.box(k*4.48,.78,z+.22,4.36,.19,.071,oak,0,0,.09)
      t.box(k*4.48,.89,z+.24,4.45,.059,.096,edge)
    }
    rectangle(k*6.91,2.5,k*7.4,9.3,0)
  }
  // One continuous board floor extends under the curved ranges.
  for(let j=0;j<44;j++){
    const a=j*pi/44,b=a+pi/44
    const at=(v,r)=>[r*Math.cos(v),-r*Math.sin(v)]
    const ring=(r,R)=>[at(a,r),at(a,R),at(b,R),at(b,r)]
    s.slab([[0,0],at(a,12.06),at(b,12.06)],0,.36,'#b07b55',walnut)
    deck([[0,0],at(a,3.09),at(b,3.09)],0)
    if(j<=6||j>=37)deck(ring(3.08,4.04),0)
    deck(ring(8.57,10.84),0)
    if(j<2||j>=42){deck(ring(4,10.92),0);continue}
    for(let i=0;i<7;i++){
      const r=4.17+i*.58,y=.21+i*.302
      s.slab(ring(r,r+.58),y,.312,oak,walnut)
      s.slab(ring(r-.028,r+.045),y+.02,.062,edge)
      s.slab(ring(r+.13,r+.56),y+.34,.135,red,dark)
      s.slab(ring(r+.51,r+.58),y+.75,.72,walnut,oak)
    }
    s.slab(ring(8.15,8.38),2.28,2.38,oak)
  }
  for(const k of both)rectangle(k*10.6,-.91,k*12.38,.1,0)
  // Stalls on the chord below the Chancellor’s chair.
  for(const k of both)for(let i=0;i<5;i++){
    const a=(i+.65)*.203,f=placed(t,k*3.65*Math.sin(a),-3.65*Math.cos(a),-k*a,0)
    f.box(0,.476,.1,.534,.106,.477,red)
    f.ball(0,.845,-.112,.269,.307,.056,red)
    for(const j of both){
      f.box(j*.242,.267,.267,.045,.51,.045,dark)
      f.box(j*.249,.563,-.105,.046,1.118,.054,oak)
      f.ball(j*.249,1.139,-.105,.041,.054,.041,brass)
    }
  }
  for(let j=-3;j<=3;j++){
    const f=placed(t,0,0,j*pi/13,0)
    panel(f,0,.494,-4.095,.928,.898,oak,edge)
    f.box(0,.949,-4.113,.994,.106,.17,edge)
    f.box(0,.106,-4.094,.995,.132,.13,dark)
  }
  const chair=placed(t,0,-6.37,0,1.21)
  chair.box(0,.17,0,1.47,.32,1.54,oak)
  for(let j=0;j<4;j++){
    chair.box(0,-.04-j*.16,.91+j*.206,1.43,.22,.223,walnut)
    chair.box(0,.079-j*.16,.91+j*.206,1.45,.035,.236,edge)
  }
  panel(chair,0,1.61,-.37,1.05,2.47,red,gold)
  chair.box(0,.78,.12,1.01,.21,.81,red)
  chair.ball(0,2.87,-.37,.49,.33,.096,brass)
  for(const k of both){
    chair.cyl(k*.6,1.66,-.37,.078,.101,2.74,dark)
    urn(chair,k*.6,3.01,-.37,.106,gold)
    chair.box(k*.51,1.18,.04,.134,.128,.85,brass)
    chair.cyl(k*.51,.83,.42,.059,.084,.74,edge)
  }
}
function column(t,x,z,y,h,r){
  t.box(x,y+.07,z,3*r,.14,3*r,cream)
  t.cyl(x,y+h*.49,z,r*.84,r,h-.39,black,12)
  t.cyl(x,y+.187,z,r*1.21,r*1.38,.102,brass,12)
  t.cyl(x,y+h-.24,z,r*1.54,r*.85,.239,gold,12)
  t.box(x,y+h-.066,z,3.25*r,.146,3.25*r,cream)
}
function galleries(t,s){
  // Each segment has its own rake. Carry the deck edges to the
  // mitres so that sightlines from the back rows cannot see cracks.
  function bay(f,width,fan,side){
    const w=r=>fan?2*r*Math.tan(pi/22):width
    const strip=(r,R)=>[f.point(-w(r)/2,-r),f.point(w(r)/2,-r),f.point(w(R)/2,-R),f.point(-w(R)/2,-R)]
    const span=w(7.87)
    if(side){
      s.slab(strip(7.69,10.55),2.56,.29,oak)
      for(let i=0;i<3;i++){
        const r=8.86+i*.64,y=2.85+.32*i
        if(side===3)continue
        s.slab(strip(r,r+.67),y,.4,walnut)
        s.slab(strip(r+.15,r+.55),y+.32,.104,red,dark)
        s.slab(strip(r+.57,r+.64),y+.76,.72,oak)
      }
      if(side===3){
        const [x]=f.point(0,-8.06)
        rectangle(x,6.2,Math.sign(x)*8.69,8.42,2.56)
      }
      else deck(strip(8.06,8.69),2.56)
    }else{
      s.slab(strip(7.72,11.15),2.56,.28,oak)
      deck(strip(8.06,8.69),2.56)
      for(let i=0;i<3;i++){
        const r=8.86+i*.65,y=2.92+.35*i
        s.slab(strip(r,r+.66),y,.416,oak)
        s.slab(strip(r+.12,r+.59),y+.32,.13,red,walnut)
        s.slab(strip(r+.59,r+.65),y+.83,.76,walnut)
      }
    }
    s.slab(strip(7.68,11.31),5.88,.323,edge,cream)
    deck(strip(8.04,8.77),5.88)
    if(side!==3)for(let j=0;j<5;j++){
      const r=8.87+j*.54,h=6.46+j*.46
      s.slab(strip(r,r+.55),h,h-5.8,oak,walnut)
      s.slab(strip(r-.014,r+.496),h+.049,.057,edge)
    }
    for(const [y,d,b,col] of [[2.29,.19,.21,dark],[2.39,.144,.117,edge],[2.62,.134,.166,oak],
      [5.46,.19,.148,cream],[5.58,.26,.1,gold],[5.76,.22,.25,cream],[5.95,.32,.085,paint],[6.55,.24,.094,edge]]){
      f.box(0,y,-7.76,span+.078,b,d,col)
    }
    for(let j=-1;j<=1;j++){
      panel(f,j*span/3,6.253,-7.702,span/3-.018,.526,'#d3a66e',cream)
      panel(f,j*span/3,6.253,-7.668,span/3-.173,.311,cream,gold,.016)
      panel(f,j*span/3,2.17,-7.711,span/3-.021,.399,side?cream:oak,side?paint:edge)
    }
    for(let i=0;i<12;i++)f.box((i/12-.5)*span,5.49,-7.616,.075,.107,.126,gold)
    for(let i=0;i<5;i++){
      const u=((i+.5)/5-.5)*span
      f.box(u,2.881,-7.78,.026,.411,.031,brass)
    }
    for(const y of [2.77,3.05])f.box(0,y,-7.79,span,.046,.059,brass)
    f.box(0,6.21,-7.77,span,.658,.12,cream)
    if(!side){
      for(const h of [.17,1.84,2.02])f.box(0,h,-8.078,w(8.08),.098,.195,edge)
      for(let j=-1;j<=1;j++)panel(f,j*w(8)/3,1.012,-8.067,w(8)/3-.063,1.44,walnut,edge)
    }
    column(f,-span/2,-7.87,2.44,3.03,.097)
    urn(f,0,2.54,-7.81,.139,brass)
    f.box(0,3.01,-7.81,.061,.247,.072,gold)
    f.box(0,8.68,-11.17,w(11.24)+.05,.24,.44,walnut)
  }
  for(let i=-5;i<=5;i++)bay(placed(t,0,0,i*pi/11,0),0,true,0)
  for(const k of both)for(let i=0;i<3;i++)bay(placed(t,0,1.55+i*3.1,-k*pi/2,0),3.1,false,i+1)
  for(const k of both){
    const f=placed(t,k*7.7,.13,-k*pi/2,0)
    f.box(0,2.24,.27,2.23,.69,1.65,walnut)
    f.box(0,1.884,.28,2.31,.116,1.75,cream)
    f.box(0,2.955,.28,2.33,.086,1.76,edge)
    for(const d of both)panel(f,d*.526,2.54,1.12,1.037,.77,oak,brass)
    for(let j=-2;j<=2;j++)f.ball(j*.405,2.55,1.164,.128,.168,.044,gold)
    for(const d of both)f.beam(d*.86,1.88,1,d*.86,1.21,.073,.16,cream)
    // Front of the organ loft, either side of the speaking pipes.
    t.box(k*5.17,5.715,11.98,5.42,.33,3.82,oak)
    t.box(k*7.94,5.77,10.16,1.08,.22,1.55,oak)
    t.box(k*7.12,5.78,9.82,1.04,.2,.65,oak)
    t.box(k*7.13,6.31,9.59,1.07,.92,.19,walnut)
    t.box(k*6.69,6.31,9.88,.17,.92,.59,oak)
    rectangle(k*7.12,9.77,k*8.51,10.67,5.88)
    rectangle(k*2.7,10.47,k*7.26,13.43,5.88)
    t.box(k*5.17,5.44,10.12,5.56,.19,.33,cream)
    for(let j=0;j<29;j++)t.box(k*(2.54+j*.186),5.372,9.97,.092,.12,.153,gold)
    for(const dx of [3.61,6.58]){
      column(t,k*dx,13.62,1.84,3.7,.144)
      t.box(k*dx,.96,13.62,.528,1.92,.542,cream)
    }
    t.box(k*4.59,6.27,10.16,4.26,.81,.21,walnut)
    for(let j=0;j<5;j++)panel(placed(t,k*(2.89+j*.85),10.016,pi,0),0,6.29,0,.809,.68,oak,brass)
    for(const y of [5.54,5.78,6.71])t.box(k*4.59,y,10.05,4.32,.132,.32,cream)
    for(const y of [5.5,5.77,6.73]){
      t.box(k*7.19,y,9.52,1.18,.12,.26,cream)
      t.box(k*6.69,y,9.81,.26,.12,.61,cream)
    }
  }
}
function organ(t){
  // Willis organ, Jackson case. Compare A. Freeman, English Organ-Cases,
  // p.121 and the c.1905 postcard. Towers centred at 0 and +/-1.87 m.
  const f=placed(t,0,10.97,pi,0)
  f.box(0,8.91,-1.07,4.83,6.23,2.04,dark)
  for(const k of both){
    const cheek=placed(f,k*2.417,-1.05,k*pi/2,0)
    for(const x of [-.48,.48])for(let j=0;j<3;j++)
      panel(cheek,x,6.92+j*1.92,.022,.89,1.83,walnut,edge)
  }
  f.box(0,5.79,-.79,4.98,.45,2.27,oak)
  for(let j=-4;j<=4;j++){
    panel(f,j*.53,6.5,.024,.503,.871,walnut,edge)
    f.ball(j*.53,6.5,.076,.137,.215,.041,brass)
  }
  for(const y of [5.61,6,7.05,7.24])f.box(0,y,.113,5.03,.127,.38,y===7.05?gold:edge)
  for(let i=-2;i<=2;i++){
    const tower=i%2===0,x=i*.927,w=i?.877:1.06,base=tower?7.15:7.46,top=i===0?12.33:tower?12.14:11.28
    const count=tower?7:11
    for(let j=0;j<count;j++){
      const a=2*j/(count-1)-1,r=w/(2*count)*.93
      const u=x+a*(w/2-r),z=tower?.22+.36*Math.sqrt(1-a*a):.131
      const h=top-base-.18-(tower?.54*a*a:.83*(1-Math.abs(a)))
      f.cyl(u,base+h/2,z,r,r,h,i%2?'#e5d0a4':'#e8dfc7',12)
      f.cyl(u,base-.12,z,r,.02,.24,brass,10)
      f.box(u,base+.35+.1*a*a,z+r,1.29*r,.149,.016,black)
      f.box(u-r*.487,base+h/2,z+.886*r,.18*r,h-.215,.012,'#fff3d3')
      f.box(u,base+.436+.1*a*a,z+r,1.35*r,.033,.019,gold)
      f.cyl(u,base+h+.062,z,r*.76,r,.141,brass,8)
    }
    for(const k of both){
      const u=x+k*w*.54
      f.cyl(u,(top+base)*.5,.19,.056,.071,top-base+.12,edge,10)
      urn(f,u,top+.17,.18,.089,gold)
      f.beam(u,top+.12,.215,x,top+.48,.27,.077,brass)
    }
    for(const y of [base-.19,top,top+.14]){
      f.box(x,y,.11,w+.22,.142,.34,edge)
      if(tower)f.cyl(x,y,.213,w*.59,w*.535,.143,y===top?gold:edge,14)
    }
    if(tower){
      f.cyl(x,base-.42,.184,w*.573,.139,.471,oak,14)
      f.ball(x,base-.71,.224,.128,.155,.128,gold)
      urn(f,x,top+.14,.19,.163,brass)
    }
  }
  f.ball(0,6.59,.65,.45,.509,.13,brass)
  for(const k of both)f.beam(k*.07,6.07,.65,k*.58,6.72,.58,.079,gold)
}
// Do not decode the five canvases on a walk elsewhere in the city.
const canvasArt=lazyTexture('painting',(mesh,url)=>{
  const map=mesh.material.map=new T.Texture()
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  mesh.onBeforeRender=()=>{
    mesh.onBeforeRender=()=>{}
    new T.ImageLoader().load(url,image=>{map.image=image;map.needsUpdate=true})
  }
})
function painting(f,geometry,url){
  const mesh=new T.Mesh(geometry,new T.MeshLambertMaterial({side:T.DoubleSide}))
  canvasArt(mesh,url)
  f.add(mesh)
}
function ceiling(t){
  // The centrepiece photograph includes the gilded cord grid and bosses.
  // Fit it to the surviving cove. The peripheral canvases are approximate.
  const shape=new T.Shape()
  shape.moveTo(-9.76,9.59)
  shape.lineTo(-9.76,0)
  shape.absarc(0,0,9.76,pi,2*pi,false)
  shape.lineTo(9.76,9.59);shape.lineTo(7.66,9.59);shape.lineTo(7.66,13.36)
  shape.lineTo(-7.66,13.36);shape.lineTo(-7.66,9.59);shape.closePath()
  const geo=new T.ShapeGeometry(shape,28),uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+uv.getX(i)/19.52,(13.36-uv.getY(i))/23.12)
  geo.rotateX(pi/2);geo.translate(0,13.09,0)
  painting(t,geo,document.getElementById('sheldonian').content)
  for(let j=-5;j<=5;j++){
    const f=placed(t,0,0,j*pi/11,0)
    cove(f,3.18,-10.26)
  }
  for(const k of both){
    const f=placed(t,0,4.67,-k*pi/2,0)
    cove(f,9.52,-10.26)
    t.box(k*8.02,12.79,11.44,.76,.75,4,paint)
    // Open from the upper stair landing to the organ gallery, as on
    // fig. 7. The short return is behind the carved gallery front.
    t.box(k*7.79,4.14,11.83,.37,3.48,5.29,cream)
    t.box(k*7.79,10.55,11.83,.37,4.99,5.29,cream)
    t.box(k*7.79,6.94,12.68,.37,2.25,3.61,cream)
    for(const z of [9.49,10.84])t.box(k*7.79,6.94,z,.59,2.25,.13,edge)
    t.box(k*7.79,7.99,10.17,.62,.18,1.54,oak)
    const end=placed(t,k*7.59,11.81,-k*pi/2,0)
    for(let j=-2;j<=2;j++)panel(end,j*.965,3.98,.055,.924,2.23,walnut,edge)
    for(const h of [2.62,5.27,5.5])end.box(0,h,.087,5.16,.142,.219,h<5?edge:cream)
    t.box(k*7.9,9.67,9.31,.44,6.78,.33,paint)
    t.box(k*8.19,10.56,9.03,.79,4.59,.17,paint)
    t.box(k*8.19,10.58,8.94,.56,4.13,.073,cream)
    t.box(k*8.31,9.88,9.16,.5,6.59,.19,cream)
    t.box(k*9.85,10.73,9.13,3.29,4.52,.22,paint)
    t.box(k*9.87,8.54,9.01,3.39,.15,.21,gold)
    t.box(k*8.06,4.51,9.16,.61,2.83,.26,walnut)
    t.box(k*7.51,10.32,11.86,.21,4.59,4.39,paint)
    const portrait=placed(t,k*7.39,11.81,-k*pi/2,.46)
    panel(portrait,0,9.82,0,3.63,4.46,'#392a23',brass)
    panel(portrait,0,9.82,.03,3.4,4.22,'#513832',gold)
    // Alden’s Oxford Guide, pp. 46–47 (scan), lists four sitters.
    // Period likenesses stand in for the specific canvases. Hanging inferred.
    // Wikimedia Commons: Kneller, Christopher Wren (1711); Peter Lely,
    // Gilbert Sheldon; Nathaniel Crew, 3rd Baron Crew (NPG); Peter Lely
    // (style of), Ormonde in Garter Robes, National Trust 1171123.
    const art=document.getElementById('sheldonian').dataset
    painting(portrait,new T.PlaneGeometry(3.25,4.06).translate(0,9.82,.09),k>0?art.sheldon:art.wren)
    const rear=placed(t,k*5.31,13.46,pi,0)
    panel(rear,0,9.86,0,2.29,3.01,dark,gold)
    painting(rear,new T.PlaneGeometry(2.13,2.8).translate(0,9.86,.064),k>0?art.crewe:art.ormonde)
    for(const z of [9.77,13.87])t.box(k*7.36,9.87,z,.22,5.37,.177,gold)
    for(const h of [8.1,12.59])t.box(k*7.36,h,11.82,.22,.186,4.27,gold)
    t.box(k*7.71,12.32,11.54,.28,.33,4,gold)
  }
  cove(placed(t,0,3.66,pi,0),15.67,-10.26)
}
function cove(f,w,z){
  f.box(0,12.76,z,w,.175,1.57,cream,0,0,-.46)
  for(const [y,d,r,col] of [[12.2,-.6,.27,cream],[12.41,-.49,.174,gold],[12.58,-.32,.17,paint],[12.94,.53,.1,brass]])
    f.box(0,y,z+d,w,r,.327,col)
  const n=Math.ceil(w/.163)
  for(let i=0;i<n;i++)f.box(((i+.5)/n-.5)*w,12.3,z-.39,.096,.127,.19,paint)
}
export function sheldonianHall(t){
  const interior=new T.Group(),f=workshop(interior,true),s=surfaces()
  ground(f,s);galleries(f,s);organ(f);ceiling(f);theatreStairs(f,s)
  s.finish(f);f.finish()
  interior.traverse(o=>{
    if(o.isMesh)o.material.defines={...o.material.defines,AUDITORIUM:1}
  })
  const lod=new T.LOD()
  lod.addLevel(interior,0);lod.addLevel(new T.Group(),104)
  t.add(lod)
}
