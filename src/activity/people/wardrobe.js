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

function hats({joint,loft,oval,line},type,fine){
 const lady=type===1,boater=type===2
 joint(3,boater?'straw':'hat')
 const felt='#ffffff'
 const width=type===0?.147:lady?.204:.16
 const bend=(p,t,j)=>{
   p[1]+=((lady?-.022:.003)*sin(t)+(type===0?-.009:.003)*cos(2*t))*saturate(Math.hypot(p[0],p[2])/.125)
   if(boater)p[3].multiplyScalar(1+.07*cos(39*t))
 }
 loft([[1.659,.067,.068,0,0,.63],[1.661,width,width*1.024,0,0,.6],[1.664,width+.001,width*1.024+.001],[1.669,width,width*1.024],[1.667,.078,.082]],felt,48,bend)
 const w=lady?.121:.097,h=type===0?1.805:1.753,r=type===0?.093:w
 loft([[1.662,w,.012+w],[1.689,r,r+.014],[(1.69+h)/2,r,r+.012],[h-.008,w,w+.013],[h,w-.003,w+.011],[h,.0001,.0001]],felt,43,bend)
 joint(3,boater?'strawBand':'hatband')
 loft([[1.668,w+.002,.015+w],[1.672,w+.002,.015+w],[1.697,r+.003,r+.018],[1.7,r+.002,r+.017]],'#ffffff',43,bend)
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
   loft([[1.66,.079,.087],[1.67,.148,.156],[1.678,.15,.157],[1.672,.101,.112],
    [1.714,.1,.11],[1.745,.092,.1],[1.771,.066,.072],[1.783,.029,.035],[1.785,0,0]],felt,36,
    (p,t)=>{p[1]+=.016*sin(t)**2*saturate((abs(p[0])-.09)/.05)})
 }
}

// Distinctive shapes that still read at street distance. Only the selected
// headgear, occupational dress and facial hair are exposed by the palette.
function trimmings({joint,loft,oval},lady){
 const white='#ffffff'
 joint(3,'baker')
 oval(white,0,1.703,0,.11,.067,.128,16,9)
 if(!lady){
   joint(3,'cap')
   oval(white,0,1.695,0,.119,.059,.141,18,9)
   oval(white,0,1.666,.107,.092,.011,.071,15,7)
   joint(3,'academic')
   loft([[1.658,.093,.108],[1.764,.101,.118]],white,18)
   // A square board has four corners, even on the closest model.
   loft([[1.757,.219,.219],[1.771,.219,.219],[1.771,0,0]],white,4,
     (p,t,j)=>{if(j!==2){p[0]=.154*Math.sign(sin(t+.785));p[2]=.154*Math.sign(cos(t+.785))}})
   joint(0,'academic')
   loft([[.453,.264,.13,-.125],[.876,.211,.123,-.11],[1.277,.212,.123,-.085],
     [1.364,.219,.091,-.058],[1.41,.11,.049,-.051]],white,20)
 }
 joint(0,'apron')
 loft([[.537,.188,.023,.194],[.963,.171,.019,.165],[1.08,.165,.023,.156],
   [1.24,.12,.016,.196],[1.36,.116,.016,.164]],white,18)
}

// A single shared mesh for the bag and a second for open umbrellas.
export function prop(rain){
 const b=sculpt(2)
 if(rain){
   b.joint(10,'rain')
   b.loft([[1.547,.612,.612,.082],[1.575,.61,.61,.082],[1.695,.433,.433,.082],
     [1.77,.025,.025,.082],[1.85,.009,.009,.082]],'#ffffff',12)
   b.loft([[.635,.011,.011,.11],[1.77,.011,.011,.11]],'#593921',6)
 }else{
   b.joint(11)
   b.loft([[.31,0,0,.1],[.31,.062,.211,.1],[.323,.075,.223,.1],[.608,.075,.223,.1],
     [.632,.066,.209,.1],[.632,0,0,.1]],'#693c22',12,
     (p,t)=>{p[0]*=1.25;p[2]=.1+(p[2]-.1)*1.08})
   b.loft([[.618,.024,.085,.1],[.706,.022,.069,.1],[.706,0,0,.1]],'#31261c',8)
 }
 return b.finish((j,pos)=>{for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)+(rain?.23:.247))})
}

function dress(b,lady,level,aviator){
 if(aviator)flyingCap(b)
 else{
   hats(b,+lady,level===0)
   if(!lady)hats(b,2,level===0)
   trimmings(b,lady)
 }
}

export function model(lady,level,aviator=false){
 return figure(lady,level,aviator,dress)
}
