import {figure,sculpt,tint,blend} from './figure.js'

const {cos,sin,abs,PI,exp,max,min}=Math
const tau=PI*2,mix=(a,b,t)=>a+(b-a)*t,saturate=x=>min(1,max(0,x))
const gauss=(x,w)=>exp(-x*x/(w*w))
const sides=[-1,1]

// Flying cap and leather jacket after the 1908–09 aviation postcards
// described by the Library of Congress, Wright Papers, “The Wrights Go Public”.
function flyingCap({joint,loft,oval,line,surface}){
 const leather='#42281d',seam='#6b4631',brass='#bc8a46'
 joint(3)
 const crown=(u,v)=>{
   const a=(u-.5)*tau,b=v*PI/2,c=cos(b)
   const edge=1.535+.106*saturate(.5+.62*cos(a))-.038*gauss(abs(a)-1.62,.39)
   return [.096*sin(a)*c,mix(edge,1.747,sin(b)),.122*cos(a)*c-.009,tint(leather,.91+.12*cos(6*a))]
 }
 surface(36,10,crown,true)
 for(const u of [.19,.38,.62,.81])
   line(seam,.0023,Array.from({length:10},(_,i)=>crown(u,i/10).slice(0,3)))
 loft([[1.6,.097,.121,-.008],[1.628,.096,.119,-.008]],'#261b18',64)
 for(const d of sides){
   oval(leather,d*.086,1.563,-.012,.021,.065,.043,18,14,[.12,0,-.11*d])
   oval(seam,d*.101,1.567,-.011,.007,.038,.031,22,14)
   line('#34221b',.008,[[d*.096,1.563,.011],[d*.081,1.518,.016],[d*.045,1.478,.042],[0,1.475,.044]])
   oval(brass,d*.091,1.536,.017,.006,.006,.006)
   // Cushioned eyecups and convex, tinted lenses with a narrow brass rim.
   const x=d*.039,y=1.596
   oval('#261d1a',x,y,.091,.042,.035,.022,32,18,[0,d*.27,0])
   const glass=(a,r)=>[x+.033*r*sin(a),y+.028*r*cos(a),.119-.011*r*r-d*.008*r*sin(a)]
   line(brass,.004,Array.from({length:33},(_,i)=>glass(i*tau/32,1)),0,4,52)
   surface(28,6,(u,v)=>{
     const a=u*tau,r=1-v
     return [...glass(a,r),blend('#192127','#91a8ac',.21+.2*r*cos(a)+.54*gauss(r*cos(a)-.45,.1))]
   },true,true)
   oval('#e5e0c9',x-.009,y+.013,.118,.005,.0017,.002)
   line('#291d18',.01,[[x,y,.093],[d*.081,1.601,.062],[d*.097,1.613,0]])
 }
 line(brass,.004,[[-.012,1.604,.108],[0,1.608,.119],[.012,1.604,.108]])
}

function hats({joint,loft,oval,line,surface},type,fine){
 const lady=type===1,boater=type===2
 joint(3,boater?'straw':'hat')
 const felt='#ffffff'
 const width=type===0?.147:lady?.204:.16
 const bend=(p,t,j)=>{
   p[1]+=((lady?-.022:.003)*sin(t)+(type===0?-.009:.003)*cos(2*t))*saturate(Math.hypot(p[0],p[2])/.125)
   if(boater)p[3].multiplyScalar(1+.08*cos(17*t)+.05*cos(31*t))
 }
 loft([[1.659,.067,.068,0,0,.63],[1.661,width,width*1.024,0,0,.6],[1.664,width+.001,width*1.024+.001],[1.669,width,width*1.024],[1.667,.078,.082]],felt,fine?28:16,bend,true)
 const w=lady?.121:.097,h=type===0?1.805:1.753,r=type===0?.093:w
 loft([[1.662,w,.012+w],[1.689,r,r+.014],[(1.69+h)/2,r,r+.012],[h-.008,w,w+.013],[h,w-.003,w+.011],[h,.0001,.0001]],felt,fine?24:14,bend,true)
 joint(3,boater?'strawBand':'hatband')
 loft([[1.668,w+.002,.015+w],[1.672,w+.002,.015+w],[1.697,r+.003,r+.018],[1.7,r+.002,r+.017]],'#ffffff',fine?24:14,bend,true)
 if(fine){
   // A turned edge round the brim, with the ribbon folded back at the
   // wearer's left temple and caught under a narrow keeper.
   const points=Array.from({length:53},(_,i)=>{
     const a=i*tau/52,p=[width*sin(a),1.666,width*1.024*cos(a),tint(felt,1)]
     bend(p,a)
     return p.slice(0,3)
   })
   if(!boater)line('#dfdfdf',.0028,points,0,4,96)
   for(const d of sides)surface(8,3,(u,v)=>{
     const a=-1.52+.44*u*d,fold=sin(PI*u),height=.024*(.68+.49*u)
     const p=[(r+.006+.008*fold)*sin(a),1.684+height*(v-.5),
       (r+.018+.006*fold)*cos(a),tint(felt,.65+.36*fold+.18*v)]
     bend(p,a)
     return p
   },false,d<0)
   oval(tint(felt,1.14),-r-.009,1.684+(lady?.025:0),.006,.005,.014,.008,12,8)
 }
 if(lady){
  joint(3,'flowers')
  for(const [x,y,z,col] of [[.088,1.691,.109,'#7e3034'],[.127,1.698,.081,'#e9d7b7'],[.127,1.68,.036,'#a84f47']]){
   for(let j=0;j<11;j+=fine?3:5){
     const a=j*2.39
     const r=.005+.0021*j
     oval(tint(col,.68+j*.04),x+r*sin(a)*.74,y+r*cos(a),z-r*sin(a)*.67,.014,.019,.009,8,5,[-.4,.57,a])
   }
   oval('#ac813b',x+.012,y,z+.014,.009,.008,.009)
  }
  for(let j=0;j<4;j+=fine?1:2){
    const pts=[[.1,1.668,.074],[.152,1.72,.04],[.206-j*.018,1.767+j*.012,-.022],[.221-j*.016,1.8+j*.011,-.084]]
    line(tint('#1d4a48',.61+j*.25),.012,pts,.93,6,12)
  }
 }
 if(type===0){
   joint(3,'bowler')
   loft([[1.638,.065,.072],[1.64,.124,.147],[1.647,.134,.151],[1.65,.136,.152],
    [1.654,.134,.151],[1.65,.096,.109],[1.653,.095,.11,0,0,1.65],
    [1.677,.095,.11,0,0,1.65],[1.678,.093,.108],[1.703,.091,.106],[1.727,.08,.093],
    [1.747,.055,.064],[1.755,.032,.038],[1.758,0,0]],felt,fine?28:14,
    (p,t)=>{p[1]+=.018*sin(t)**2*saturate((abs(p[0])-.09)/.05)-.006*p[2]/.152},true)
 }
}

// Distinctive shapes that still read at street distance. Only the selected
// headgear, occupational dress and facial hair are exposed by the palette.
function trimmings({joint,loft,oval,surface},lady,front,fine){
 const white='#ffffff'
 joint(3,'baker')
 oval(white,0,1.703,0,.11,.067,.128,16,9)
 if(!lady){
   joint(3,'cap')
   // Segmented cloth drawn down onto a curved peak.
   loft([[1.647,.079,.09],[1.65,.095,.11],[1.662,.097,.113,0,0,.64],
     [1.669,.114,.131,.011],[1.694,.118,.138,.017],[1.719,.102,.114,.015],
     [1.738,.068,.074,.005],[1.747,.009,.009],[1.748,0,0]],white,fine?40:16,
     (p,t,j)=>{
       const gather=(j>2&&j<7)?cos(8*t):0
       p[1]-=.017*cos(t)*sin(j*PI/8)+.002*gather
       p[3].multiplyScalar(.93-.13*gather)
     },true)
   surface(fine?18:8,4,(u,v,i,j)=>{
     const a=2*u-1,h=1-a*a,r=[.077,.153,.158,.155,.077][j]
     return [a*.096,1.65+.013*h-.02*h*v+.005*(j<2?0:1),
       .046+h*r*.81,tint(white,j<2?.52:j===2?.79:1)]
   })
   if(fine)oval(white,0,1.747,0,.009,.005,.009)
   joint(3,'academic')
   loft([[1.658,.093,.108],[1.764,.101,.118]],white,18)
   // A square board has four corners, even on the closest model.
   loft([[1.757,.219,.219],[1.771,.219,.219],[1.771,0,0]],white,4,
     (p,t,j)=>{if(j!==2){p[0]=.154*Math.sign(sin(t+.785));p[2]=.154*Math.sign(cos(t+.785))}})
   joint(0,'academic')
   loft([[.447,.256,.112,-.134,0,.58],[.464,.258,.115,-.134],[.858,.237,.124,-.099],
     [1.277,.216,.111,-.071],[1.364,.219,.091,-.058],[1.41,.11,.049,-.051]],white,fine?26:8,
     (p,t)=>{
       const gathers=cos(10*t+sin(2*t))
       p[2]+=.014*gathers
       p[1]+=.014*cos(3*t)
       p[3].multiplyScalar(.85+.25*gathers)
     },true)
 }
 // Bib and crossed shoulder straps after Early's blanket works,
 // POX0117049 (1893–1903), and Cooper's, POX0106024 (1905–15).
 // Apply the same cut to the stallholders. The tie and drop are estimates.
 joint(0,'apron')
 const waist=lady?1.03:.938,w=lady?.159:.216,r=lady?.134:.166
 const bib=fine?[waist,1.062,1.115,1.165,1.218,1.263,1.303]:[waist,1.115,1.218,1.303]
 surface(fine?12:4,bib.length-1,(u,v,i,j)=>{
   const x=(2*u-1)*mix(w*.77,.102,v)
   const y=bib[j]-(lady?.077:.022)*(1-abs(2*u-1)**2)*v**5
   const gather=.005*sin(7*u*PI)*(1-v)
   return [x,y,front(x,y)+.019+gather,tint(white,.94+17*gather-.13*v**12)]
 })
 for(const d of sides){
   // Follow the top of the shoulder over to the back of the belt.
   const path=[[.081,1.265,1],[.095,1.334,1],[.099,1.385,1],[.105,1.406,1],
     [.103,1.418,0],[.093,1.4,-1],[.077,1.36,-1],[.051,1.309,-1],
     [.02,1.246,-1],[-.019,1.174,-1],[-.064,1.103,-1],[-w*.72,waist,-1]]
   surface(fine?3:1,path.length-1,(u,v,i,j)=>{
     const [a,y,k]=path[j],x=d*(a+.036*(u-.5))
     const off=k>0?.012:.005+.002*d
     return [x,y,k?front(x,y,k)+k*(off+.002*sin(PI*u)):0,tint(white,.82+.18*sin(PI*u))]
   },false,d<0)
 }
 loft([[waist-.018,w,r],[waist-.012,w+.003,r+.003],[waist+.017,w,r]],white,fine?22:14,null,true)
 if(lady)joint(4,'apron')
 const drop=lady?
   [[.202,.275,.34,-.055],[.216,.277,.343,-.055],[.334,.258,.311,-.049],
    [.453,.236,.283,-.04],[.619,.219,.238,-.033],[.716,.207,.211,-.025],
    [.811,.19,.167,-.009],[.911,.16,.139,-.003],[waist,.144,r,0]]:
   [[.46,.235,.071,.146],[.478,.236,.074,.145],[.619,.228,.095,.109],
    [.753,.216,.124,.06],[.851,.214,.147,.022],[waist,w,r,0]]
 const hem=fine?drop:drop.filter((_,j)=>j%2===0||j===drop.length-1)
 surface(fine?16:6,hem.length-1,(u,v,i,j)=>{
   const [y,width,radius,z]=hem[j],a=(2*u-1)*1.1
   const fold=cos(14*a+.38*sin(a)+.43*v)*(.85-.48*v)
   return [width*sin(a),y-.007*fold,z+radius*cos(a)+.013*fold,tint(white,(j?.98:.69)+.21*fold)]
 })
}

// The handle, not the centre of the case, is the datum of both props.
// Ordinary figured leather and fastening details are inferred.
export function prop(rain){
 const b=sculpt(2),{joint,loft,surface,line}=b
 if(rain){
   joint(10,'rain')
   // Cut gores between the ribs. A second, dark underside reads from
   // below the raised canopy without showing through the brim of a hat.
   const rows=[[1.568,.58],[1.636,.528],[1.734,.348],[1.79,.106],[1.802,.004]]
   for(const underside of [false,true]){
     surface(32,4,(u,v,i,j)=>{
       const a=u*tau,[y,r]=rows[j],fullness=sin(4*a)**2*(1-v)
       return [r*sin(a),y+.016*fullness-(underside?.007:0),r*cos(a),
         tint('#ffffff',(underside?.58:.9)+.21*fullness)]
     },true,underside)
   }
   joint(10,'metal')
   for(let i=0;i<8;i++){
     const a=i*PI/4,along=(y,r)=>[r*sin(a),y,r*cos(a)]
     const rib=rows.map(([y,r])=>along(y-.011,r))
     for(let j=1;j<rib.length;j++)line('#403a37',.004,[rib[j-1],rib[j]])
     line('#45413e',.0035,[along(1.455,.005),rib[2]])
   }
   loft([[1.437,.012,.012],[1.464,.014,.014],[1.472,.01,.01]],'#805b36',8)
   loft([[.623,.009,.009],[1.86,.007,.007],[1.863,0,0]],'#413935',6)
   joint(10,'leather')
   loft([[.618,.001,.001],[.621,.015,.015],[.751,.012,.012],[.758,.009,.009]],'#65432b',8)
 }else{
   joint(11,'leather')
   const mould=(p,t)=>{
     p[0]*=1.43-.43*abs(sin(t))**3
     p[2]*=1.43-.43*abs(cos(t))**3
   }
   loft([[.313,0,0],[.313,.06,.19],[.318,.069,.204],[.329,.072,.209],[.565,.072,.209],
     [.574,.073,.21,0,0,.62],[.577,.075,.212],[.607,.074,.211],[.62,.066,.205],[.62,0,0]],
     '#784529',20,mould)
   // A small daylight gap under the rolled grip. The two ends turn
   // down onto escutcheons on the lid.
   const spine=[[-.068,.621],[-.067,.651],[-.06,.68],[-.049,.693],[-.038,.694],
     [.038,.694],[.049,.693],[.06,.68],[.067,.651],[.068,.621]]
   surface(8,spine.length-1,(u,v,i,j)=>{
     const [z,y]=spine[j],a=u*tau
     const l=spine[max(0,j-1)],r=spine[min(j+1,spine.length-1)]
     const pitch=Math.atan2(r[1]-l[1],r[0]-l[0])
     return [.011*sin(a),y-.011*cos(a)*cos(pitch),z+.011*cos(a)*sin(pitch),'#40261c']
   },true)
   for(const d of sides){
     joint(11,'metal')
     loft([[.619,.018,.023,.068*d],[.627,.015,.021,.068*d],[.627,0,0,.068*d]],'#a17843',8)
     loft([[.552,.009,.021,.134*d,.072],[.602,.009,.021,.134*d,.074],[.605,0,0,.134*d,.074]],'#b08b52',6)
     joint(11,'leather')
     loft([[.325,.008,.013,.134*d,.067],[.542,.007,.013,.134*d,.071],[.576,.008,.014,.134*d,.071]],'#4b2b1c',6)
   }
 }
 return b.finish((j,pos)=>{
   for(let i=0;i<pos.count;i++)pos.setXYZ(i,pos.getX(i)+.204,pos.getY(i),pos.getZ(i)+.103)
 })
}

function dress(b,lady,level,aviator,front){
 if(aviator)flyingCap(b)
 else{
   hats(b,+lady,level===0)
   if(!lady)hats(b,2,level===0)
   trimmings(b,lady,front,level===0)
 }
}

export function model(lady,level,aviator=false){
 return figure(lady,level,aviator,dress)
}
