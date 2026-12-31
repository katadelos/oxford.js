import {figure,sculpt,tint,blend} from './figure.js'
import {streetDress} from './streetDress.js'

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
 const tall=type===0,lady=type===1,boater=type===2
 joint(3,boater?'straw':'hat')
 const felt='#ffffff'
 const width=tall?.145:lady?.204:.16
 const bend=(p,t,j)=>{
   // Turn up the silk edge at the ears. Keep the crown level above
   // the band, with a shallow waist and a picked-out upper roll.
   const roll=tall?-.016*cos(2*t)*saturate((1.704-p[1])/.038):
     (lady?-.022:.003)*sin(t)+.003*cos(2*t)
   p[1]+=roll*saturate(Math.hypot(p[0],p[2])/.125)
   if(tall)p[3].multiplyScalar(.88+.18*cos(2*t)+.47*gauss(p[1]-1.799,.008))
   if(boater)p[3].multiplyScalar(1+.08*cos(17*t)+.05*cos(31*t))
 }
 loft([[1.659,.067,.068,0,0,.63],[1.661,width,width*1.024,0,0,.6],[1.664,width+.001,width*1.024+.001],[1.669,width,width*1.024],[1.667,.078,.082]],felt,fine?28:16,bend,true)
 const w=lady?.121:.097,h=tall?1.805:1.753,r=tall?.093:w
 loft([[1.662,w,.012+w],[1.689,r,r+.014],[(1.69+h)/2,tall?.089:r,tall?.104:r+.012],[h-.008,w,w+.013],[h,w-.003,w+.011],[h,.0001,.0001]],felt,fine?24:16,bend,true)
 joint(3,boater?'strawBand':'hatband')
 loft([[1.668,w+.002,.015+w],[1.672,w+.002,.015+w],[1.697,r+.003,r+.018],[1.7,r+.002,r+.017]],'#ffffff',fine?24:16,bend,true)
 if(fine||tall){
   // A turned edge round the brim, with the ribbon folded back at the
   // wearer's left temple and caught under a narrow keeper.
   const points=Array.from({length:53},(_,i)=>{
     const a=i*tau/52,p=[width*sin(a),1.666,width*1.024*cos(a),tint(felt,1)]
     bend(p,a)
     return p.slice(0,3)
   })
   if(!boater)line('#dfdfdf',tall?.0035:.0028,points,0,4,96)
   for(const d of sides)surface(8,3,(u,v)=>{
     const a=(tall?1.52:-1.52)+.44*u*d,fold=sin(PI*u),height=.024*(.68+.49*u)
     const p=[(r+.006+.008*fold)*sin(a),1.684+height*(v-.5),
       (r+.018+.006*fold)*cos(a),tint(felt,.65+.36*fold+.18*v)]
     bend(p,a)
     return p
   },false,d<0)
   oval(tint(felt,1.14),tall?r+.009:-r-.009,1.684+(tall?.006:lady?.025:0),.006,.005,tall?.016:.014,.008,12,8)
 }
 if(lady){
  joint(3,'flowers')
  for(const [x,y,z,col] of [[.088,1.691,.109,'#7e3034'],[.127,1.698,.081,'#e9d7b7'],[.127,1.68,.036,'#a84f47']]){
   // Rolled fabric flowers. Each petal overlaps the previous one,
   // curling outwards from a darker gathered centre.
   for(let j=0;j<(fine?9:5);j++){
     const a=j*2.39996,outer=j%2
     surface(fine?8:5,fine?5:3,(u,v)=>{
       const b=tau*u,w=.012*sin(PI*v)**.6
       const radius=v*(outer?.033:.023)+.002*sin(b)*sin(PI*v)
       const depth=.003*cos(b)*sin(PI*v)+.007*v+.009*sin(PI*v)-.004*outer
       const lateral=radius*sin(a)+sin(b)*w*cos(a)
       const high=radius*cos(a)-sin(b)*w*sin(a)
       return [x+.72*lateral+.7*depth,y+high,z-.7*lateral+.72*depth,
         tint(col,.6+.54*v+.12*cos(b)-.13*outer)]
     },true)
   }
   oval('#ac813b',x+.013,y,z+.014,.008,.008,.008,20,12)
  }
  for(let j=0;j<3;j+=fine?1:2){
    // Feather barbs spring from the quill and curl back over the ribbon.
    const feather=(s,t)=>{
      const curl=1+.13*sin(t*81+3*j)+.09*cos(t*59-2*j)
      const blade=s*.016*sin(PI*t)**.68*curl,turn=.45*(j-1)+.59*t
      const x=.109+(.108-.021*j)*sin(t*1.86)+blade*cos(turn)
      const y=1.686+(.105+.022*j)*sin(1.8*t)-.46*blade-.023*t**5
      const z=.083-(.185-.029*j)*t+sin(turn)*blade
      return [x,y,z]
    }
    for(const under of [false,true])for(const d of sides)surface(fine?4:2,fine?30:8,(u,v)=>{
      const barb=.75+.17*cos(91*v+8*u)+.11*sin(63*v+3*u)
      const [x,y,z]=feather(d*u,v)
      const arch=(under?-.008:.0006)*(1-u*u)*sin(PI*v)
      return [x,y+arch*.82,z+arch*.57,tint('#23564d',(.58+j*.21+.14*d+.23*u)*barb*(under?.83:1))]
    },false,under?d<0:d>0)
    line('#967f58',.0016,Array.from({length:12},(_,i)=>feather(0,i/11)),.72)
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
function trimmings({joint,loft,oval,surface,line},lady,front,fine){
 const white='#ffffff'
 joint(3,'baker')
 // Turned linen band with the fullness gathered into the back.
 loft([[1.628,.093,.107],[1.63,.1,.117],[1.659,.103,.118],[1.666,.102,.117,0,0,.61],
   [1.675,.114,.132,-.009],[1.706,.107,.13,-.017],[1.73,.077,.099,-.019],[1.742,.001,.001,-.016]],
   white,fine?42:14,(p,t,j)=>{
     const fold=sin(13*t+.53*j)*sin(j*PI/7)
     p[1]+=cos(t)*.012+(j>3?.005*fold:0)
     if(j>3){p[0]+=.006*fold*sin(t);p[2]+=.006*fold*cos(t);p[3].multiplyScalar(.91+.2*fold)}
   },true)
 if(lady)for(const d of sides)surface(fine?6:2,4,(u,v)=>{
   const a=(u-.5)*.058,fall=.105-.022*d
   return [d*(.014+.042*(1-v)+a),1.632-fall*(1-v)+.18*a,-.115-.006*sin(10*u+v),tint(white,.89+.1*sin(10*u+v))]
 },false,d>0)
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
   joint(3,'board')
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
   // Fold the edges back into the shirt and raise one strap over
   // the other at the crossing. Follow the hollow of the waist.
   const path=[[.081,1.265,1],[.095,1.334,1],[.099,1.385,1],[.102,1.407,1],
     [.101,1.418,1],[.099,1.431,0],[.096,1.417,-1],[.093,1.396,-1],
     [.077,1.36,-1],[.051,1.309,-1],[.02,1.246,-1],[0,1.21,-1],
     [-.019,1.174,-1],[-.042,1.134,-1],[-.064,1.103,-1],
     [-w*.49,mix(1.103,waist,.46),-1],[-w*.59,waist+.023,-1],[-w*.61,waist,-1]]
   const n=fine?3:1
   surface(n+2,path.length-1,(u,v,i,j)=>{
     const edge=!i||i===n+2,s=saturate((i-1)/n)
     const [a,h,k]=path[j],x=d*(a+.036*(s-.5))
     const y=h-.33*(abs(x)-.099)*saturate((h-1.39)/.027)-(!k&&edge?.009:0)
     const cross=d>0?.005*gauss(h-1.21,.078):0
     const hollow=.008*gauss(abs(x)-.08,.044)*gauss(h-1.08,.09)
     const off=edge?-.005:k>0||h>1.39?.012:.007+.004*gauss(h-1.16,.088)+cross-hollow
     const z=k?front(x,y,k)+k*(off+.002*sin(PI*s)):0
     const belt=-r*Math.sqrt(1-(x/w)**2)
     return [x,y,mix(belt,z,saturate((y-waist)/.025)),tint(white,edge?.57:.82+.18*sin(PI*s))]
   },false,d<0)
 }
 loft([[waist-.018,w,r],[waist-.012,w+.003,r+.003],[waist+(lady?.027:.017),w,r]],white,fine?22:14,null,true)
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
 // A double topstitched edge, tie ends behind the waist and garters
 // that keep a loose shirt sleeve above the work.
 joint(0,'apron')
 loft([[waist-.018,.014,.008,-r-.003,0,.48],[waist-.012,.018,.013,-r-.006],
   [waist+.009,.019,.014,-r-.005],[waist+.017,.014,.006,-r,0,.71],[waist+.017,0,0,-r]],
   white,fine?10:6,(p,t)=>{p[1]+=.004*sin(t)},true)
 for(const d of sides){
   surface(fine?5:2,6,(u,v)=>{
     const drop=1-v,tuck=cos(tau*u+.49*v),edge=(u-.5)*(.017+.012*drop)
     const x=edge+d*(.006+.031*drop+.006*sin(drop*PI))
     const y=waist-drop*(.112+.017*d)+.23*d*edge
     return [x,y,-r-.008+(lady?-.005:.017)*drop+.004*tuck,tint(white,.84+.12*tuck)]
   },false,true)
   if(fine)line(tint(white,.68),.0014,[[d*.094,1.299,front(d*.094,1.299)+.018],
     [d*.099,1.334,front(d*.099,1.334)+.015],[d*.107,1.378,front(d*.107,1.378)+.012]])
 }
 for(const d of sides){
   joint(-d,'garter')
   const x=d*(lady?.234:.239)
   loft([[1.094,.069,.077,-.011,x,.42],[1.097,.072,.078,-.011,x,.8],
     [1.106,.071,.078,-.011,x,1.16],[1.115,.072,.079,-.012,x],[1.118,.068,.076,-.012,x,.62]],
     white,fine?18:8,(p,t)=>{p[1]+=.006*cos(t)},true)
 }
}

// Long quarters and the dropped shoulder of a double-breasted coat,
// or a stock and fichu over a fitted bodice. The deep revers and extra
// length at the back follow POX0112612 (1913). Liveries, braid, ties
// and the children's sailor collars are interpretive.
function cuts({joint,loft,surface,line,oval},lady,front,fine){
  const white='#ffffff',linen='#e0d6c2'
  // Fold both long edges and the lower end into the underlying panel.
  function turned(d,n,m,pattern){
    surface(n+2,m+1,(u,v,i,j)=>{
      const [x,y,z,col]=pattern(saturate((i-1)/n),max(0,(j-1)/m),max(0,j-1))
      const inside=!j||!i||i===n+2
      return [x,y,inside?front(x,y)-.006:z,inside?tint(col,.42):col]
    },false,d<0)
  }
  if(!lady){
    // Steerer's canvas sleeves and short waistcoat follow BW192/3/1/28/11,
    // as on the moored narrowboats. Knot, colour and drop are inferred.
    joint(0,'neckerchief')
    loft([[1.381,.085,.083,.011,0,.57],[1.391,.096,.091,.013],
      [1.412,.098,.093,.011],[1.427,.086,.088,.011],[1.443,.079,.081,.008,0,.86],
      [1.444,.066,.074,.009,0,.52]],white,fine?32:14,(p,t,j)=>{
        const fold=.004*cos(3*t+j*1.3)
        p[1]-=.017*cos(t)+.009*sin(2*t)
        p[2]+=fold*cos(t)
        p[3].multiplyScalar(1+34*fold)
      },true)
    oval(white,.021,1.37,.111,.026,.022,.021,16,12)
    for(const d of sides)turned(d,fine?8:3,6,(u,v)=>{
      const x=.019+d*(u*.043-.016+(.033+.006*d)*(1-v))
      const fold=sin(PI*u)
      const y=1.38-(.111+.024*d)*(1-v)+.018*(1-v)*u
      return [x,y,front(x,y)+.018+.009*fold,tint(white,.8+.31*fold+.13*d)]
    })
    for(let i=0;i<5;i++){
      const y=1.17-.048*i
      oval('#704f3b',.004,y,front(.004,y)+.004,.007,.007,.004,10,8)
    }
    joint(0,'longCoat')
    const skirts=[[.724,.226,.185,-.014,0,.31],[.551,.233,.193,-.014,0,.36],[.546,.253,.222,-.013,0,.74],
      [.558,.254,.223,-.013],[.645,.252,.218,-.013],[.735,.244,.202,-.008],
      [.84,.229,.164,-.005],[.96,.204,.15,-.003],[1.012,.179,.13,-.002]]
    loft(skirts,white,fine?38:16,(p,t)=>{
      const fall=saturate((.92-p[1])/.35)
      const fold=fall*(.013*cos(9*t+.4)+.007*sin(11*t))*(.68-.52*cos(t))
      p[0]+=fold*sin(t)
      p[2]+=fold*cos(t)
      p[1]+=.018*fall*cos(t)
      p[3].multiplyScalar(.89+12*fold)
      if(abs(t)===PI)p[0]=0
    },true)
    const rows=[[.82,.117],[.97,.13],[1.154,.136],[1.28,.122],[1.344,.079]]
    joint(0,'storm')
    turned(1,fine?12:6,4,(u,v,j)=>{
      const [y,w]=rows[j],x=(u*2-1)*w
      return [x,y,front(x,y)+.021+.004*sin(PI*u),tint(white,.85+.19*sin(PI*u))]
    })
    for(const d of sides){
      joint(0,'storm')
      turned(d,fine?8:3,5,(u,v)=>{
        const y=1.245+.162*v+.019*u
        const x=d*(.008+.055*v+.07*u+.054*sin(PI*v))
        return [x,y,front(x,y)+.026+.008*sin(PI*u),tint(white,.91+.27*sin(PI*u))]
      })
      joint(0,'stud')
      for(let i=0;i<5;i++){
        const x=d*(.065+.006*i),y=.882+i*.085,z=front(x,y)+.029
        if(fine)oval('#ac8a54',x,y,z,.009,.009,.005,12,8)
        else surface(6,1,(u,v)=>{
          const a=tau*u,r=.009*(1-v)
          return [x+r*cos(a),y+r*sin(a),z+v*.004,tint('#ac8a54',.8+.48*v)]
        },true)
      }
      joint(2*d,'knickers')
      const x=d*.092
      loft([[.309,.04,.053,-.004,x,.54],[.318,.057,.069,-.004,x],[.349,.062,.071,-.004,x],
        [.354,.078,.092,0,x,.68],[.373,.085,.099,0,x],[.42,.075,.088,0,x],
        [.473,.071,.079,.003,x]],white,fine?22:10,(p,t,j)=>{
          const tuck=sin(9*t+j*.7)*(j>1&&j<6?.005:.001)
          p[2]+=tuck*cos(t)
          p[0]+=tuck*sin(t)
          p[3].multiplyScalar(1+29*tuck)
        },true)
    }
  }else{
    joint(0,'fichu')
    for(const d of sides)turned(d,fine?12:5,fine?22:16,(u,v)=>{
      const tuck=saturate((v-.74)/.24),ruffle=sin(15*PI*v+u*1.3)*(1-tuck)
      const x=d*(.009+.077*v-.016*tuck+u*(.058-.026*tuck+.044*sin(PI*v)+.009*ruffle))
      const y=1.125+.27*v+.034*u*(1-.8*tuck)-.007*ruffle
      // Carry the inner folds over the roll of the revers before
      // turning under the collar. Keep the outer frill close to the bodice.
      const roll=saturate((y-1.121)/.047)*saturate((1-u)/.61)
      const lift=.013+.015*roll+.007*u*ruffle
      return [x,y,front(x,y)+mix(lift,-.009,tuck**4),tint(white,.83+.15*ruffle+.17*u)]
    })
  }
  joint(0,'sailor')
  for(const d of sides){
    const edge=(u,v)=>{
      const x=d*(.006+.055*v+u*(.062+.042*sin(PI*v)))
      const y=1.148+.249*v+.024*u
      return [x,y,front(x,y)+.012+.006*sin(PI*u)]
    }
    turned(d,fine?8:4,7,(u,v)=>[...edge(u,v),tint(white,.84+.22*sin(PI*u))])
    if(fine)for(const u of [.74,.88]){
      line(linen,.0024,Array.from({length:10},(_,i)=>edge(u,i/9)),0,4,22)
    }
  }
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
   streetDress(b,lady,level,front)
   if(level>1)return
   hats(b,+lady,level===0)
   if(!lady)hats(b,2,level===0)
   trimmings(b,lady,front,level===0)
   cuts(b,lady,front,level===0)
 }
}

export function model(lady,level,aviator=false){
 return figure(lady,level,aviator,dress)
}
