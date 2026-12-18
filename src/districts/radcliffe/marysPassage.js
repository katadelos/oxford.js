import {panels} from '../../core/facade.js'
import {placed} from '../../core/placement.js'
import {site} from '../../core/site.js'

// St Mary's Entry, former City Arms (HE 1046737). Oxford History, The High,
// St Mary's Passage, 1909 plan and Green Man and faun photographs. The
// surviving brackets, jetty and lights follow the close views by Sophie
// Pearce, Third Eye Traveller. Colours and the upper joinery are inferred.
// Keep the identifying carving and ironwork at walking distance even
// on devices that omit small, incidental fittings.
const ornament=tint=>({ornament:tint})
const cream=ornament('#ead9b1'),stone=ornament('#b9a887'),green=ornament('#303e33'),iron=ornament('#252828')
const wood=ornament('#713a1c'),oak=ornament('#7f4623'),edge=ornament('#b97840'),dark=ornament('#452314')
const gilt=ornament('#d29636'),gold=ornament('#fcc768'),bronze=ornament('#855021'),shade=ornament('#55341b')
const sides=[-1,1]

// Paired crouching figures, with their heads underneath the projecting
// scroll and their hind legs against the jamb. Each holds a set of pipes.
function faun(s,x){
  const oval=(u,y,z,a,b,c,t=gilt)=>s.ball(x+u,y,z,a,b,c,t)
  const limb=(u,y,z,v,h,d,r,t=gilt)=>s.beam(x+u,y,z,x+v,h,d,r,t)
  oval(0,2.26,.24,.097,.112,.119,bronze)
  oval(0,2.36,.305,.099,.131,.113)
  oval(0,2.43,.361,.117,.087,.083)
  oval(0,2.465,.463,.078,.084,.086)
  oval(0,2.425,.511,.052,.047,.044)
  oval(0,2.44,.561,.017,.022,.015,gold)
  oval(0,2.403,.552,.023,.006,.008,shade)
  for(let j=-2;j<=2;j++)limb(.012*j,2.399,.536,.009*j,2.321+.013*Math.abs(j),.503,.013,bronze)
  for(const k of sides){
    limb(k*.062,2.456,.451,k*.115,2.509,.423,.03,gold)
    oval(k*.086,2.483,.458,.013,.012,.007,bronze)
    limb(k*.05,2.505,.443,k*.081,2.559,.38,.033,bronze)
    limb(k*.081,2.559,.38,k*.057,2.535,.336,.024,gold)
    oval(k*.034,2.465,.539,.016,.01,.009,shade)
    limb(k*.01,2.478,.55,k*.054,2.49,.527,.014,gold)
    for(let i=0;i<5;i++)oval(k*(.013+i*.016),2.53-i*i*.003,.507-i*.016,.022,.028,.025,i%2?gold:gilt)
    oval(k*.06,2.24,.303,.057,.061,.118)
    limb(k*.055,2.245,.38,k*.043,2.174,.229,.056)
    limb(k*.043,2.174,.229,k*.043,2.018,.249,.043,gold)
    oval(k*.043,2.004,.26,.029,.037,.038,bronze)
    limb(k*.1,2.432,.346,k*.117,2.302,.349,.052)
    oval(k*.117,2.302,.349,.034,.034,.034)
    limb(k*.117,2.302,.349,k*.049,2.297,.456,.044,gold)
    oval(k*.049,2.297,.456,.029,.024,.021)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const y=2.204+i*.031,z=.197+j*.037+.016*(i%2)
      oval(k*(.082+.013*j),y,z,.021,.021,.028,i%2?gold:gilt)
    }
  }
  for(let i=-3;i<=3;i++){
    const h=.105+i*.011
    s.cyl(x+i*.015,2.356-h/2,.446,.007,.006,h,i%2?bronze:gold,6)
  }
}

// Leaf mask in the lozenge. Carve the eyebrows, cheek leaves and tendrils
// on distinct planes so that the face reads even in a raking light.
function greenMan(s,x,y){
  const oval=(u,v,z,a,b,c,t)=>s.ball(x+u,y+v,z,a,b,c,t)
  oval(0,0,.111,.089,.116,.036,oak)
  oval(0,.005,.153,.018,.045,.024,edge)
  oval(0,-.021,.17,.023,.016,.014,oak)
  oval(0,-.051,.145,.031,.009,.008,dark)
  for(const k of sides){
    oval(k*.038,.017,.146,.023,.011,.01,dark)
    oval(k*.036,.017,.153,.008,.007,.006,edge)
    oval(k*.051,-.015,.143,.023,.017,.009,edge)
    s.beam(x+k*.008,y+.035,.151,x+k*.068,y+.053,.135,.018,edge)
    for(let i=0;i<7;i++){
      const a=.22+i*.45,u=k*Math.sin(a),v=Math.cos(a)
      const r=.171+.047*Math.cos(4*a)
      s.beam(x+.061*u,y+.068*v,.129,x+r*u,y+r*v,.114,.021,oak)
      for(const j of [-1,1]){
        const w=r*.76
        s.beam(x+w*u,y+w*v,.12,x+r*u+j*.029*v,y+r*v-j*.029*u,.132,.016,edge)
      }
      oval(r*u,r*v,.118,.015,.016,.017,oak)
    }
  }
}

function doorway(s,x){
  const b=(u,y,z,w,h,d,c)=>s.box(x+u,y,z,w,h,d,c)
  b(0,.065,.185,1.58,.14,.44,stone)
  b(0,1.35,.018,1.43,2.46,.063,dark)
  b(0,1.334,.05,1.15,2.392,.046,oak)
  // Vertical stiles, narrow raised beads and four fielded lower panels.
  for(let i=0;i<4;i++){
    const u=(i-1.5)*.207
    b(u,.662,.08,.148,.741,.025,i%2?wood:'#693716')
    b(u,.662,.097,.118,.708,.019,oak)
    for(const k of sides)b(u+k*.074,.662,.098,.008,.731,.014,edge)
  }
  for(let i=-2;i<=2;i++)b(i*.207,.613,.077,.034,.912,.055,wood)
  for(const y of [.222,1.12,1.24,2.19])b(0,y,.083,1.11,.065,.054,wood)
  b(0,1.171,.094,.392,.122,.046,bronze)
  b(0,1.182,.12,.316,.046,.011,dark)
  s.ball(x-.436,1.186,.144,.043,.043,.048,gilt)
  const cy=1.716
  s.box(x,cy,.086,.427,.427,.025,dark,0,Math.PI/4)
  for(const k of sides){
    b(k*.532,1.33,.094,.069,2.37,.051,wood)
    b(k*.621,1.36,.092,.095,2.43,.21,stone)
    b(k*.701,1.36,.104,.047,2.43,.222,cream)
    b(k*.782,1.36,.09,.104,2.5,.21,green)
    b(k*.916,1.36,.105,.164,2.52,.212,cream)
    for(let i=-1;i<=1;i++)b(k*.916+i*.039,1.498,.218,.017,.99,.025,stone)
    for(const j of sides){
      s.beam(x+k*.312,cy,.12,x,cy+j*.312,.12,.047,wood)
      s.beam(x+k*.281,cy,.136,x,cy+j*.281,.136,.014,edge)
    }
    b(k*.403,cy,.089,.194,.037,.054,wood)
    b(0,cy+k*.39,.089,.037,.168,.054,wood)
    for(let i=0;i<9;i++){
      const a=i/9,t=(i+1)/9
      const arch=f=>2.46-.11*f-.165*f**4
      s.beam(x+k*.575*a,arch(a),.155,x+k*.575*t,arch(t),.155,.054,wood)
      const h=arch(a)-2.274
      b(k*(i+.5)*.058,2.22+h/2,.095,.026,h,.035,wood)
    }
    b(k*.916,2.619,.388,.223,.129,.648,cream)
    s.cyl(x+k*.916,2.604,.657,.077,.077,.241,cream,16,Math.PI/2)
    s.cyl(x+k*.916,2.604,.657,.046,.046,.249,stone,16,Math.PI/2)
    b(k*.916,2.49,.278,.157,.162,.191,cream)
    faun(s,x+k*.916)
  }
  greenMan(s,x,cy)
  b(0,2.65,.415,2.06,.069,.68,green)
  b(0,2.744,.438,2.09,.151,.685,cream)
  for(let i=-5;i<=5;i++){
    for(const k of sides){
      const u=x+.17*i
      s.beam(u,2.74,.783,u+k*.045,2.74+.045*k,.783,.016,stone)
      s.beam(u+k*.045,2.74+.045*k,.783,u+k*.079,2.74+.033*k,.783,.016,stone)
      s.beam(u+k*.079,2.74+.033*k,.783,u+k*.067,2.74+.009*k,.783,.016,stone)
      s.ball(u+k*.06,2.74+.009*k,.791,.014,.014,.011,stone)
    }
    s.ball(x+.17*i,2.74,.791,.021,.021,.013,stone)
  }
  b(0,2.847,.427,2.2,.083,.817,green)
}

export function marysEntry(s){
  const door=16.52,left=7.89,span=s.w-left,centre=left+span/2
  // The High Street range turns the corner for the first eight metres.
  // Carry the brickwork back behind the jetty, with a clear bay for the door.
  function storey(base,top,depth,colour,xs,ys,w,h){
    const openings=[]
    for(const x of xs)for(const y of ys){
      openings.push({left:x-centre-w/2,right:x-centre+w/2,bottom:y-h/2,head:y+h/2})
      const z=depth-.083
      s.box(x,y,z-.041,w,h,.032,{inset:'#384346'})
      for(const k of sides){
        s.box(x+k*(w/2+.047),y,depth,.094,h+.19,.12,green)
        s.box(x,y+k*(h/2+.047),depth,w,.094,.12,green)
        s.box(x,y+k*h/4,z,w,.021,.035,cream)
        s.box(x+k*w/4,y,z,.019,h,.04,cream)
      }
      for(let j=-1;j<=1;j++){
        s.box(x+j*w/2,y,z+.018,.049,h+.06,.084,cream)
        s.box(x,y+j*h/2,z+.023,w,.047,.083,cream)
      }
      s.box(x,y-h/2-.061,depth+.016,w+.24,.078,.236,green)
    }
    panels(span,base,top,openings,(x,y,w,h)=>s.box(x+centre,y,depth/2,w,h,depth,{inset:colour}))
  }
  storey(-.64,2.88,.16,'#975b42',[9.26,11.3,13.17,14.72,18.38,20.04],[1.61],1.13,1.76)
  storey(2.88,8.96,.55,'#e5d4b7',[9.6,13.09,16.52,19.79],[4.42,7.35],1.41,1.96)
  for(const y of [2.92,5.91,8.95])s.box(centre,y,.55,span+.06,.115,.219,green)
  for(const x of [left+.12,s.w-.13]){
    s.cyl(x,5.88,.619,.065,.065,6.05,iron)
    s.beam(x,2.87,.619,x,2.55,.233,.121,iron)
    s.cyl(x,1.26,.233,.065,.065,2.61,iron)
    for(const y of [.46,2.52,5.67,8.49])s.cyl(x,y,y<2.6?.233:.619,.081,.081,.06,green)
  }
  doorway(placed(s,0,.16,0,0),door)
}

// Seen against the Camera, just inside the railings' line on the passage
// side. Position and ironwork estimated from the northward photograph.
// The shifting colour is deliberately fanciful.
export function passageLamp(){
  const s=site(0,0,578.84,222.38,-.17)
  const turn=(y,r,R,h,c=iron,n=16)=>s.cyl(0,y,0,r,R,h,c,n)
  turn(.197,.154,.188,.398)
  turn(.593,.109,.152,.425)
  turn(.934,.066,.117,.268)
  turn(2.027,.048,.071,2.058)
  for(const [y,r] of [[.16,.19],[.36,.169],[.78,.146],[.85,.139],[1.08,.09],[2.87,.081],[3.02,.112]]){
    turn(y,r,r,.05)
    turn(y+.037,r*.89,r*.89,.018,bronze)
  }
  turn(3.138,.245,.068,.197)
  turn(3.245,.275,.275,.054,iron,4)
  turn(3.568,.376,.245,.611,{gas:'#97bfc8',shimmer:true},4)
  for(const k of sides){
    s.beam(.252*k,3.24,0,.392*k,3.9,0,.027,iron)
    s.beam(0,3.24,.252*k,0,3.9,.392*k,.027,iron)
    for(const j of sides)s.beam(0,3,0,.121*k,3.227,.121*j,.024,iron)
  }
  turn(3.899,.423,.415,.061,iron,4)
  turn(4.039,.089,.443,.223,green,4)
  turn(4.18,.081,.111,.089)
  s.ball(0,4.26,0,.058,.073,.058,bronze)
  turn(4.36,.005,.036,.135)
  s.obstacle(0,0,.37,.37)
}
