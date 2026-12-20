import {site} from '../../core/site.js'
import {marketGrid,marketAngle,aisles,portals,north,edge} from '../../survey/marketSurvey.js'
import {grid,world} from '../../survey/southRoads.js'
import {heightAt,gradeTerrain} from '../../landscape/terrain.js'
import * as THREE from 'three'

// One sill datum across the stone flags. Limit the grading to this plot
// and blend over two terrain cells outside the entrances.
export function marketFloor(){
  const [a,b]=marketGrid(0,35),datum=heightAt(...world(a,b))
  const c=Math.cos(marketAngle),t=Math.sin(marketAngle)
  gradeTerrain(350,160,460,317,(x,z,h)=>{
    const [A,B]=grid(x,z)
    const u=c*(A-a)+t*(B-b),v=35-t*(A-a)+c*(B-b)
    const dist=Math.max(Math.abs(u)-edge,v-51.6,north(u)-v)
    return THREE.MathUtils.lerp(datum,h,THREE.MathUtils.smoothstep(dist,4,12))
  })
}

// 1909, after Bruton's extension to Market Street. Oxford City Council,
// Covered Market Heritage Statement (2015), figs 7–9, 12–16, 18, 21–24.
// Compare the 1898–1900 OS block with Graham's plan before the 1986
// Golden Cross opening. Stall divisions and stock are interpretive.
// Fictional private stair between two stalls in the second aisle.
export const stairDoor=13.81
export function hall() {
  marketFloor()
  const s=site(0,35,...marketGrid(0,35),marketAngle)
  const partitions=[-edge,-11,2.55,15.4,edge]
  const depth=(x,d)=>Math.abs(partitions[aisles.indexOf(x)+(d>0?1:0)]-x)
  const iron='#344641', oak='#805337', cream='#eedbb7', stone='#d5c19d', slate='#525658'
  const sides=[-1,1], pi=Math.PI
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='#685c51'
  g.fillRect(0,0,512,512)
  for(let i=0;i<16;i++) for(let j=-1;j<8;j++){
    g.fillStyle=['#ab8d74','#a07f68','#af9681','#b6997f'][(i*7+j*j+Math.floor(i*j/3)+40)%4]
    g.fillRect(j*64+(i%2)*32,i*32,63,31)
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.repeat.set(9,18)
  map.anisotropy=8
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(edge*2,83,1,1),new THREE.MeshStandardMaterial({map}))
  const {position,uv}=floor.geometry.attributes
  for(let i=0;i<4;i++){
    const z=position.getY(i)>0?north(position.getX(i)):35
    position.setY(i,-z)
    uv.setY(i,(35-z)/83)
  }
  floor.rotation.x=-pi/2
  floor.position.y=.025
  floor.receiveShadow=true
  s.add(floor)

  // A strip of clay tiles survives at No. 98 (Heritage Statement, fig. 23).
  // The drainage runs, worn paving colours and grating intervals are inferred.
  for(const x of aisles)for(const d of sides){
    const u=x+1.78*d,start=north(u)+.5
    s.box(u,.026,(start+32)/2,.15,.012,32-start,'#544739')
    for(const k of sides)s.box(u+k*.092,.032,(start+32)/2,.05,.013,32-start,'#b19c82')
    for(let v=start+2;v<32;v+=1.8)s.box(u,.035,v,.154,.012,.035,iron)
  }

  // Product names and prices suggest a trade. Smith's 119–120 are documented
  // in the Oxford directories cited by St Sepulchre's Cemetery.
  const trades=[
    ['FRESH FISH|OYSTERS|HERRINGS|FISHMONGER|SOLES & PLAICE|SHELL FISH|MACKEREL|NORTH SEA FISH','#234b59',['#abb5ab','#617f80'],'Herring  2d.'],
    ['FRUITERER|APPLES & PEARS|FRESH FRUIT|COVENT GARDEN FRUIT','#284936',['#b83a27','#96b742','#ef9230'],'Apples  3d.'],
    ['BUTCHER|PRIME BEEF|OXFORD SAUSAGES|PORK BUTCHER|LAMB & MUTTON','#762f2a',['#ae5442','#883530'],'Beef  8d.'],
    ['BREAD & CAKES|CONFECTIONER|FAMILY BAKER|FRESH BREAD','#583b29',['#e3a85a','#b36d37'],'Rolls  1d.'],
    ['DAIRY|CHEESEMONGER|EGGS & BUTTER|FARMHOUSE CHEESE','#36495b',['#f6d586','#eac773'],'Butter  1s.'],
    ['CUT FLOWERS|FLORIST|PLANTS & BULBS|BOUQUETS','#4a3347',['#ffd789','#dd6086','#ef5346'],'Posies  3d.'],
    ['MARKET GARDENER|GREENGROCER|FRESH VEGETABLES|GARDEN PRODUCE','#344435',['#507c34','#95af5b','#df8039'],'Roots  2d.']
  ]
  let seed=1897
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const counts=trades.map(()=>0)
  const tickets=trades.map(([,,goods,text])=>{
    const c=document.createElement('canvas')
    c.width=256;c.height=96
    const ctx=c.getContext('2d')
    ctx.fillStyle='#322f29';ctx.fillRect(0,0,256,96)
    ctx.fillStyle='#fff4d6';ctx.font='italic 46px "Snell Roundhand", cursive'
    ctx.fillText(text,10,65,236)
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace
    return new THREE.Mesh(new THREE.PlaneGeometry(.38,.142),new THREE.MeshBasicMaterial({map}))
  })
  function stall(x,z,d,len,k) {
    const [names,tint,goods]=trades[k], list=names.split('|'), n=counts[k]++
    const clark=x===aisles[1]&&d<0&&Math.abs(z-13)<2.9
    const trade=clark?'CHARLES   CLARK':k===2&&n===1?'A. F. SMITH   •   119 & 120':list[n%list.length]
    const X=t=>x+d*t, half=len/2, wood=['#976338','#ae7b4c','#c08f5b'][n%3]
    const paint=n%4===2?'#52362b':n%4===3?'#263437':tint
    const butcher=k===2, cold=k===0||butcher, brass='#c69b55'
    const counter=cold?'#ebdfcc':wood
    const height=2.88+rand()*.25
    const back=Math.min(depth(x,d),edge-x*d-.2),rear=Math.min(5.32,back-.16),shelf=rear-.32
    s.box(X((back+rear)/2),1.8,z,back-rear,3.6,len,'#935d46')
    s.box(X(rear-.03),1.65,z,.08,3.3,len,cold?'#bcb9a8':'#483326')
    s.box(X((back+2.5)/2),3.55,z,back-2.5,.18,len,oak)
    s.box(X(2.88),.46,z,.84,.86,len-.22,paint)
    s.box(X(2.88),.9,z,1.05,.1,len-.16,counter)
    s.box(X(2.56),3.08,z,.16,.89,len,paint)
    s.sign(trade,X(2.452),height,z,len-.2,.54,paint,'#ffe0a0',-d*pi/2)
    for(const side of sides){
      const end=z+side*(half-.08)
      s.box(X(2.55),1.7,end,.19,3.4,.15,paint)
      s.box(X((rear+2.5)/2),1.65,z+side*(half-.06),rear-2.5,3.3,.1,oak)
      s.box(X(2.52),height+side*.31,z,.28,.078,len,n%2?wood:cream)
      for(const y of [.23,2.54])s.box(X(2.52),y,end,.29,.14,.23,wood)
      s.box(X(2.439),1.41,end,.03,2.11,.04,brass)
    }
    // Shelving with stoneware, preserves and wrapped packages.
    for(let row=0;row<3;row++){
      const y=.79+row*.57
      s.box(X(shelf),y,z,.54,.075,len-.15,wood)
      for(let j=0;j<11;j++){
        const a=z+(j-5)*Math.min(.42,(len-.5)/10), h=.19+rand()*.25
        if(k===4||j%4===0){
          s.cyl(X(shelf),y+h/2,a,.12,.12,h,cream)
          s.cyl(X(shelf),y+h,a,.073,.073,.11,oak)
        }else if(cold){
          s.box(X(shelf),y+.12,a,.36,.21,.41,'#ddcfb2')
        }else{
          s.box(X(shelf),y+h/2,a,.3,h,.39,[paint,wood,oak,'#70422c'][Math.floor(rand()*4)])
          s.box(X(shelf-.156),y+h*.54,a,.013,.09,.25,cream)
        }
      }
    }
    if(n%3===1){
      for(let j=-4;j<=4;j++){
        const a=z+j*len*.105
        s.box(X(2.28),2.55,a,.78,.05,len*.105,j%2?cream:paint,0,d*.27)
        s.box(X(1.906),2.37,a,.045,.17,len*.105,j%2?cream:paint)
      }
    }
    for(let i=-2;i<=2;i++){
      const a=z+i*len*.18, w=len*.16
      s.box(X(2.45),.46,a,.045,.57,w,wood)
      s.box(X(2.416),.46,a,.03,.53,w-.05,paint)
      const c=goods[(i+3)%goods.length]
      if(i===2&&n%2===0){
        // Beam scales with twin brass pans.
        s.box(X(2.83),1,a,.37,.1,.64,iron)
        s.cyl(X(2.83),1.35,a,.027,.045,.63,brass)
        s.box(X(2.83),1.6,a,.04,.045,.71,brass)
        for(const side of sides){
          const b=a+side*.34
          s.cyl(X(2.83),1.29,b,.16,.09,.06,brass)
          for(const t of sides)s.beam(X(2.83+t*.145),1.31,b,X(2.83),1.6,b,.012,iron)
        }
      }else if(butcher){
        const h=1.7+rand()*.38
        s.box(X(3),2.48,a,.05,.05,w+.16,iron)
        s.cyl(X(3),1.24+h*.5,a,.014,.014,2.48-h,iron)
        s.cyl(X(3),h,a,.06,.16,.39,c)
        s.ball(X(3),h-.19,a,.14,.153,.171,'#d99070')
        s.ball(X(2.8),1.06,a,.17,.11,.24,c)
        for(let j=-1;j<=1;j++)s.box(X(2.8),1.159,a+j*.08,.15,.014,.014,cream)
      }else if(k===4){
        for(let j=0;j<1+(i+3)%3;j++)s.cyl(X(2.8),1.04+j*.17,a,.26,.26,.17,c,14)
      }else{
        s.box(X(2.85),1,a,.79,.13,w,cold?cream:wood)
        for(const t of sides){
          s.box(X(2.85),1.104,a+t*w*.48,.78,.125,.034,wood)
          s.box(X(2.85+t*.38),1.086,a,.035,.093,w,wood)
        }
        if(k===5)s.cyl(X(2.85),1.22,a,.19,.13,.34,iron)
        for(let j=0;j<9;j++){
          const u=X(2.625+j%3*.217+rand()*.025),v=a+(Math.floor(j/3)-1)*w*.28
          if(k===0){
            if(j%3!==0)continue
            s.ball(X(2.87),1.13,v,.243,.055,.088,c)
            s.cyl(X(3.12),1.13,v,.016,.094,.14,c,5,d*pi/2)
            s.ball(X(2.69),1.181,v,.023,.014,.02,iron)
          }else if(k===5){
            const h=1.44+rand()*.36
            s.beam(X(2.85),1.33,a,u,h,v,.035,'#607032')
            s.ball(u,h,v,.098,.085,.092,goods[j%3])
            s.ball(u,h+.067,v,.039,.042,.045,'#f7bb39')
          }else if(k===6&&i%2){
            s.cyl(u,1.23,v,.056,.009,.32,'#e07527',6,rand()*.48)
            s.ball(u,1.4,v,.05,.085,.05,'#507038')
          }else{
            const r=.074+rand()*.04
            s.ball(u,1.06+r,v,r,r,r,c)
            if(k===1)s.cyl(u,1.07+2*r,v,.009,.009,.041,oak,4)
            if(k===3)s.box(u,1.06+2*r,v,.11,.01,.016,cream,.61)
          }
        }
      }
    }
    const a=z+(n%2?1:-1)*len*.18
    const card=tickets[k].clone()
    card.rotation.set(-.23,-d*pi/2,rand()*.17-.085,'YXZ')
    card.position.set(X(2.38),1.2,a)
    s.add(card)
    s.box(X(2.41),1.055,a,.029,.27,.033,wood)
  }

  const doorX=aisles[1]+2.34
  const panel=(y,z,h,w,offset,c)=>s.box(doorX-offset,y,stairDoor+z,.08,h,w,c)
  panel(1.76,0,3.5,1.66,0,'#183933')
  for(const d of sides){
    panel(1.35,d*.685,2.7,.16,.08,oak)
    for(const [y,h] of [[.55,.71],[1.73,1.26]]){
      panel(y,d*.28,h,.46,.05,'#986239')
      panel(y,d*.28,h-.07,.39,.068,'#254940')
    }
  }
  panel(2.66,0,.15,1.62,.1,oak)
  panel(.08,0,.09,1.36,.14,stone)
  s.sign('P R I V A T E',doorX-.16,1.65,stairDoor,.95,.21,'#332118','#ffda81',-pi/2)
  s.ball(doorX-.2,1.07,stairDoor+.5,.083,.083,.083,'#e1af59')

  // Longitudinal ridges terminate at the transepts. The 1839 iron U
  // wraps the New Market. To its east the crossing is six metres north.
  // [north, south, ridge, eaves, framing], in metres above the flags.
  const avenues=[
    [[north(aisles[0])+2.3,-37,6.85,5.65,'fish'],[-31,-7,7.94,6.38,'wyatt'],[-1,27,8.22,6.64,'gallery']],
    [[north(aisles[1])+2.3,-37,7.14,5.78,'fish'],[-31,-13,8.16,6.59,'wyatt'],[-7,27,8.62,7,'gallery']],
    [[north(aisles[2])+2.3,-37,8.79,7.05,'king'],[-31,-13,8.81,7.05,'king'],[-7,27,8.72,7.03,'gallery']],
    [[north(aisles[3])+2.3,-37,9.11,7.25,'king'],[-31,-13,9.06,7.28,'queen'],[-7,27,7.17,5.88,'king']]
  ]
  // Distinct blocks arranged around the New Court and the 1774 market.
  // Individual subdivisions are estimates where the OS hatches the whole plot.
  const blocks=[
    [[0],[0],[1,1,6],[6,1,6],[3,3,4,1,6],[2,2,4,3,5]],
    [[0],[0],[6,6,5],[5,5,1],[2,2,2,2,4],[4,2,2,2,4]],
    [[6,1],[4,4],[2,2,4],[2,2,2],[3,2,2,2,4],[2,2,2,4,3]],
    [[5,6],[6,1],[4,2,2],[2,2,2],[2,2,4,1,3],[2,2,3,5,6]]
  ]
  const glass=new THREE.MeshBasicMaterial({color:'#cfdfdf',side:THREE.DoubleSide,transparent:true,opacity:.28,depthWrite:false})
  // Flat panes never expose both sides to the same camera.
  glass.forceSinglePass=true
  function panes(x,y,z,w,h,angle){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,Math.ceil(w/2),1),glass)
    m.rotation.y=angle
    m.position.set(x,y,z)
    s.add(m)
  }
  function pendant(x,z,y){
    s.cyl(x,y-.53,z,.018,.018,1.19,iron)
    s.cyl(x,y-1.15,z,.062,.31,.19,iron,8)
    s.cyl(x,y-1.4,z,.247,.158,.39,{gas:'#ffe8ba'},8)
    s.cyl(x,y-1.64,z,.19,.072,.095,iron,8)
  }
  function roof(x,start,end,ridge,eaves,kind){
    const z=(start+end)/2,len=end-start,rise=ridge-eaves
    const wyatt=kind==='wyatt',gallery=kind==='gallery'||kind==='king',queen=kind==='queen'
    const trim=wyatt?'#e2d9c4':queen?'#884b38':kind==='fish'?'#b8ab90':'#784331'
    const tie=eaves-1.25,span=3.04,bays=Math.max(1,Math.round(len/3))
    for(const d of sides){
      const X=t=>x+d*t,back=depth(x,d),run=(back-3)/2
      // Central valleys in the paired, low W roofs behind the shop fronts.
      for(const k of sides){
        s.box(X(3+run*(1+k/2)),4.87,z,Math.hypot(run,.99)+.035,.14,len,slate,0,-d*k*Math.atan(.99/run))
      }
      // Close the loft at the wall plate, with boards at the ends of the valleys.
      s.box(X(3+run),4.02,z,run*2,.78,len,'#73543c')
      for(const v of [start,end])s.gable(X(3+run),4.38,v,.14,.99,run*2,oak,pi/2)
      s.box(X(3+run),5.38,z,.15,.13,len,'#776256')
      s.box(X(back-.15),4.42,z,.39,.14,len,'#484543')
      s.box(X(1.52),ridge-rise/2,z,Math.hypot(span,rise)+.056,.14,len,slate,0,-d*Math.atan(rise/span))
      s.box(X(3),eaves,z,.2,.22,len,trim)
      s.box(X(3),5.43,z,.21,.21,len,trim)
      if(wyatt){
        for(let j=0;j<8;j++)s.box(X(3),5.45+j*(eaves-5.39)/8,z,.17,.054,len,oak,0,d*.52)
      }else{
        panes(X(3),(eaves+5.42)/2,z,len,eaves-5.42,pi/2)
        for(let j=0;j<2*bays;j++)s.box(X(3),(eaves+5.42)/2,start+j*len/(2*bays),.096,eaves-5.42,.08,trim)
      }
      if(gallery||queen){
        s.box(X(2.68),4.17,z,.12,1.28,len,'#405052')
        s.box(X(2.77),5.08,z,.56,.52,len,trim)
        for(let j=0;j<bays;j++){
          const v=start+(j+.5)*len/bays
          s.box(X(2.595),4.19,v,.06,1.19,len/bays-.21,j%3?'#657675':'#9e9171')
          s.box(X(2.55),4.78,v,.18,.095,len/bays,oak)
        }
        for(let j=0;j<bays*5;j++)s.box(X(2.56),4.17,start+j*len/(bays*5),.15,1.31,.068,cream)
        for(const y of [3.53,4.25,4.81])s.box(X(2.56),y,z,.15,.098,len,cream)
      }
      if(!gallery&&!queen){
        panes(X(2.6),4.45,z,len,1.77,pi/2)
        for(const y of [3.62,4.86,5.29])s.box(X(2.6),y,z,.13,.1,len,trim)
        for(let j=0;j<=bays*4;j++)s.box(X(2.6),4.45,start+j*len/(bays*4),.12,1.77,.07,trim)
      }
      s.box(X(2.16),tie,z,.19,.23,len,trim)
      for(let j=0;j<=bays;j++){
        const v=start+j*len/bays
        s.box(X(3),(eaves+tie)/2,v,.17,eaves-tie,.18,trim)
        s.beam(X(3),eaves-.13,v,x,ridge-.13,v,.153,trim)
        s.beam(X(3),tie,v,X(queen?1.22:0),queen?eaves+.71:ridge-.62,v,wyatt?.061:.121,trim)
        if(queen)s.box(X(1.22),tie+(eaves+.89-tie)/2,v,.148,eaves+.89-tie,.146,trim)
        if(j%2===0){
          if(wyatt){
            s.box(X(2.16),tie/2,v,.41,tie,.44,stone)
            s.box(X(2.16),tie-.45,v,.71,.24,.68,cream)
            s.cyl(X(2.16),tie-.22,v,.205,.495,.36,stone,4,0,0,pi/4)
          }else{
            s.cyl(X(2.16),tie/2,v,.073,.11,tie,iron)
            s.cyl(X(2.16),.37,v,.14,.16,.74,iron)
            s.cyl(X(2.16),tie-.51,v,.19,.09,.24,iron)
          }
          s.beam(X(2.16),tie-.64,v,X(.98),tie,v,.078,trim)
          s.block(X(2.16),v,wyatt?.41:.22,.42)
        }
      }
    }
    for(let j=0;j<=bays;j++){
      const v=start+j*len/bays
      s.box(x,tie,v,6.14,.14,.16,trim)
      if(!wyatt)for(let part=0;part<12;part++){
        const u=part*.5-3, h=t=>tie-.79*t*t/9
        s.beam(x+u,h(u),v,x+u+.5,h(u+.5),v,.13,trim)
      }
      if(!queen)s.box(x,(tie+ridge)/2,v,.11,ridge-tie,.12,trim)
      if(j%3===1)pendant(x,v,tie)
    }
    s.box(x,ridge+.04,z,.19,.16,len,'#847265')
    for(const v of [start,end]){
      s.gable(x,eaves,v,.12,rise,2*span,oak,Math.PI/2)
      for(const d of sides)s.beam(x+d*span,eaves,v,x,ridge,v,.18,cream)
      panes(x,(tie+eaves)/2,v,6,eaves-tie,0)
      for(let i=-5;i<=5;i++)s.box(x+i*.53,(tie+eaves)/2,v,.069,eaves-tie,.13,trim)
      s.box(x,eaves,v,6,.16,.15,trim)
    }
  }
  for(let row=0;row<4;row++){
    const x=aisles[row]
    for(const section of avenues[row])roof(x,...section)
    for(const d of sides){
      const back=depth(x,d),width=back-2.3
      const start=north(x+(d<0?-back:2.3))+.54
      const cross=row===0||row===1&&d<0?-4:-10
      const lots=[[start,-36.6],[-31.4,cross-2.75],[cross+2.75,27.45]]
      for(let j=0;j<lots.length;j++){
        const [a,b]=lots[j],plan=blocks[row][j*2+(d>0?1:0)]
        s.block(x+d*(back-width/2),(a+b)/2,width,b-a)
        // The upper boards run square over the chamfered entrances.
        const splayed=j>0&&back>5
        let at=splayed?a+.82:a
        for(let i=0;i<plan.length;i++){
          const to=i===plan.length-1?b-(splayed?.82:0):a+(i+1)*(b-a)/plan.length+Math.sin(3*row+j+i+d)*.36
          const privateBay=row===1&&j===2&&d===1
          const left=privateBay&&i===3?stairDoor+.82:at
          const right=privateBay&&i===2?stairDoor-.82:to
          stall(x,(left+right)/2,d,right-left,plan[i])
          at=to
        }
        // Exposed shop returns on the three cross avenues.
        for(const v of [a,b]){
          if(v===start)continue
          const sign=v===a?-1:1, u=x+(back+3.3)/2*d,w=back-3.35
          if(splayed){
            const paint=trades[plan[v===a?0:plan.length-1]][1]
            const yaw=Math.atan2(-d,sign),corner=x+d*2.9
            const leaf=(y,f,width,h,c)=>s.box(corner-d*f,y,v+sign*(f-.4),width,h,.095,c,yaw)
            leaf(1.76,0,1.31,3.49,paint)
            leaf(1.86,.057,1,1.48,cream)
            leaf(1.86,.098,.89,1.37,'#3c5050')
            leaf(1.89,.137,.93,.052,cream)
            leaf(1.86,.137,.048,1.38,cream)
            leaf(.64,.057,.98,.75,oak)
            leaf(.64,.098,.84,.64,paint)
            leaf(2.86,.072,1.32,.11,cream)
            s.ball(corner-d*.44,1.1,v+sign*.06,.064,.064,.064,'#dfa853')
            s.box(u,1.73,v-sign*.42,w,3.48,.84,paint)
            s.box(x+d*(back+2.5)/2,3.59,v-sign*.39,back-2.5,.24,.89,oak)
          }
          s.box(u,1.65,v,w,3.27,.141,'#8a6952')
          s.box(u,1.73,v+.093*sign,w*.8,1.96,.08,'#445049')
          for(let k=-3;k<=3;k++)s.box(u+k*w*.13,1.73,v+.157*sign,.071,2.04,.08,cream)
          for(const h of [.75,2.17,2.76])s.box(u,h,v+.17*sign,w*.85,.092,.13,cream)
          const [names,paint]=trades[plan[v===a?0:plan.length-1]]
          s.box(u,3.16,v+.15*sign,w,.38,.21,paint)
          if(w>2)s.sign(names.split('|')[0],u,3.16,v+.269*sign,w-.1,.34,paint,cream,sign===1?0:pi)
          s.box(u,4.08,v,w,.91,.21,oak)
          s.box(u,4.09,v+sign*.14,w*.94,.67,.1,'#55615e')
          for(let k=-2;k<=2;k++)s.box(u+k*w*.21,4.09,v+sign*.24,.068,.71,.09,cream)
        }
      }
    }
    // Lead aprons carry the square ends of the roofs to the oblique
    // building line. A single mesh includes the triangular infill cheeks.
    const left=partitions[row],right=partitions[row+1]
    const [end,,ridge,eaves]=avenues[row][0]
    const vertices=[]
    for(const [l,r,y,h] of [[left,x-3,4.4,4.4],[x-3,x,eaves,ridge],[x,x+3,ridge,eaves],[x+3,right,4.4,4.4]]){
      const a=[l,y-.25,north(l)],b=[r,h-.25,north(r)],c=[r,h,end],d=[l,y,end]
      vertices.push(...a,...b,...c,...a,...c,...d,
        ...a,...b,r,3.61,north(r),...a,r,3.61,north(r),l,3.61,north(l))
    }
    for(const u of [x-3,x+3])vertices.push(u,eaves-.25,north(u),u,eaves,end,u,4.4,end,
      u,eaves-.25,north(u),u,4.4,end,u,4.15,north(u))
    const sheet=new THREE.BufferGeometry()
    sheet.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    sheet.computeVertexNormals()
    const flashing=new THREE.Mesh(sheet,new THREE.MeshLambertMaterial({color:slate,side:THREE.DoubleSide}))
    flashing.castShadow=flashing.receiveShadow=true
    s.add(flashing)
  }
  // Cross roofs and the short northward step at the second avenue.
  for(const [z,left,right,ridge] of [[-34,-edge,edge,8.54],[-4,-edge,-4.25,7.98],[-10,-7.25,edge,10.12],[30,-edge,edge,8.49]]){
    const mid=(left+right)/2,w=right-left,base=ridge-1.61
    for(const d of sides){
      s.box(mid,ridge-.8,z+d*1.5,w,.17,3.46,slate,0,0,d*.493)
      s.box(mid,base,z+d*3,w,.21,.17,oak)
      s.box(mid,5.17,z+d*3,w,.21,.23,oak)
      panes(mid,(base+5.17)/2,z+d*3,w,base-5.17,0)
      for(let u=left;u<right;u+=1.5)s.box(u,(base+5.17)/2,z+d*3,.085,base-5.17,.13,oak)
    }
    // Close the strip between the stall lofts and the glazed lantern.
    // Leave the full arch open where the longitudinal roofs meet it.
    for(const [i,x] of aisles.entries()){
      for(const d of sides){
        const a=Math.max(left,d<0?partitions[i]:x+3)
        const b=Math.min(right,d<0?x-3:partitions[i+1])
        if(b<=a)continue
        for(const k of sides){
          s.box((a+b)/2,4.8,z+k*3,b-a,.84,.15,oak)
          for(let j=0;j<4;j++)s.box((a+b)/2,4.55+.17*j,z+k*2.9,b-a,.073,.13,cream,0,0,k*.6)
        }
      }
    }
    for(let u=left;u<=right;u+=5){
      s.box(u,5.19,z,.14,.12,6.18,oak)
      s.box(u,(5.19+ridge)/2,z,.1,ridge-5.19,.12,oak)
      for(const d of sides)s.beam(u,5.19,z+d*3,u,ridge-.44,z,.14,oak)
    }
    s.box(mid,ridge,z,w,.14,.18,'#776256')
    for(const u of [left,right]){
      s.gable(u,base,z,.19,1.61,6,oak)
      panes(u,(base+4.35)/2,z,6,base-4.35,pi/2)
      for(let i=-5;i<=5;i++)s.box(u,(base+4.35)/2,z+i*.58,.21,base-4.35,.084,cream)
      for(const d of sides)s.beam(u,base,z+d*3,u,ridge,z,.18,cream)
    }
  }
  // The inside elbow of the stepped crossing has a short lean-to
  // over the last return of the New Market.
  s.box(-9.13,4.85,-10,3.84,.15,6.16,slate,0,.29)
  s.box(-10.94,4.12,-10,.16,.88,6.15,oak)
  // The lane between Cornmarket and the west wall was still a blind yard.
  for(const d of sides){
    const x=d*(edge-.09),start=north(x)
    s.box(x,2.2,(35+start)/2,.18,4.4,35-start,stone)
    s.block(x,(35+start)/2,.18,35-start)
    s.box(x,4.4,(35+start)/2,.44,.19,35-start,slate)
    for(let v=start+1;v<34;v+=5.76){
      s.box(x+d*.14,2.16,v,.31,4.48,.53,'#a16b54')
      s.box(x+d*.17,4.42,v,.4,.18,.63,stone)
      s.box(x+d*.23,2.21,v+.32,.11,4.46,.11,iron)
      for(const h of [.56,2.94,4.19])s.box(x+d*.24,h,v+.32,.16,.076,.16,iron)
      if(v>30)continue
      s.box(x+d*.09,3.52,v+2.73,.1,.85,2.24,'#403b31')
      for(let k=0;k<6;k++)s.box(x+d*.16,3.15+k*.144,v+2.73,.13,.07,2.26,oak,0,d*.48)
      s.box(x+d*.15,3.04,v+2.73,.33,.13,2.49,stone)
    }
  }
  southLinks(s,stone,cream,oak,iron)
  s.box(-14,6.62,26,1.33,5.74,1.54,'#954f37')
  s.box(-14,9.56,26,1.62,.27,1.78,'#aa7654')
  for(const d of sides)s.cyl(-14+d*.35,10,26,.2,.26,.74,'#995835')
  s.sign('DEWER   •   LONDON   •   1839',aisles[0],5.13,-6.88,4.39,.276,iron,cream)
  // Sawdust at the meat stalls, projecting hanging advertisements and
  // curved braces follow Taunt's 1909 view (Oxford Studies HT11025).
  for(const x of aisles.slice(1)){
    for(let i=0;i<38;i++){
      const u=x+(rand()-.5)*3.49,v=3.55+rand()*14
      s.cyl(u,.026,v,.18,.18,.011,i%2?'#c5ac80':'#ac936c',7)
    }
    for(const d of sides){
      const u=x+d*1.94,v=x===aisles[1]?7:12
      const label=d===1?'PRIME BEEF':x===aisles[1]?'CHARLES CLARK':'OXFORD SAUSAGES'
      s.box(u,2.62,v,1.15,.079,.085,iron)
      s.box(u,2.21,v,1.14,.56,.077,oak)
      for(const side of sides){
        s.box(u+side*.39,2.54,v,.034,.193,.044,iron)
        s.sign(label,u,2.21,v+side*.045,1.13,.55,'#392923','#f3ddaf',side===1?0:pi)
      }
    }
  }
  carrier(s,aisles[1]+1.77,10.6)
  s.box(aisles[1]-1.93,.68,10.64,1.17,1.25,.087,cream)
  for(let i=0;i<3;i++){
    const u=aisles[1]-1.93,v=10.64
    s.sign(['REAL','OXFORD','SAUSAGES'][i],u,1.08-i*.374,v+.05,1.15,.391,cream,iron)
  }
  s.block(aisles[1]-1.93,10.64,1.14,.1)
  // Cast-iron tie and suspended clock at the junction with New Court.
  s.box(-11,5.54,-4,.17,.16,6.2,iron)
  s.cyl(-11,4.93,-4,.038,.038,1.12,iron)
  s.cyl(-11,3.97,-4,.679,.679,.26,iron,32,pi/2)
  for(const d of sides){
    const u=-11+d*.152
    s.cyl(u,3.97,-4,.585,.585,.07,cream,32,pi/2)
    for(let i=0;i<12;i++){
      const b=i*pi/6
      s.beam(u+d*.05,3.97+Math.cos(b)*.43,-4+Math.sin(b)*.43,u+d*.05,3.97+Math.cos(b)*.539,-4+Math.sin(b)*.539,.033,iron)
    }
    for(const [y,z] of [[4.21,.21],[4.19,-.36]])s.beam(u+d*.068,3.97,-4,u+d*.068,y,-4+z*d,.046,iron)
  }

  // Market Street frontage. Use the same datum as the hall and measure
  // along the slope of the north wall instead of rotating the building.
  const slope=Math.atan(.35),stretch=1/Math.cos(slope)
  const front=site(-83*Math.sin(slope),83*Math.cos(slope)-35,...marketGrid(0,35),marketAngle-slope)
  const west=aisles[0]*stretch,east=aisles[3]*stretch
  for(const x of aisles){
    const middle=x*stretch
    for(const d of sides){
      const width=depth(x,d)*stretch-1.86
      const u=middle+d*(1.86+width/2)
      front.box(u,1.84,-34.74,width,3.68,.52,stone)
      front.block(u,-34.74,width,.52)
      front.box(u,3.64,-34.94,width,.22,.28,cream)
      front.box(u,.23,-35.03,width,.48,.17,'#a49377')
      front.box(u,.51,-35.09,width,.09,.19,stone)
      if(x>0){
        const down=middle+d*(1.86+width*.75)
        front.cyl(down,1.94,-35.21,.073,.073,3.91,iron,8)
        front.cyl(down,3.88,-35.21,.164,.071,.27,iron,8)
        for(const y of [.42,2.36,3.57])front.cyl(down,y,-35.21,.1,.1,.1,iron,8)
      }
      front.box(middle+d*2,2,-34.89,.57,4,.65,stone)
      front.box(middle+d*2,4,-34.89,.73,.23,.81,cream)
      front.block(middle+d*2,-34.89,.57,.65)
      // Gate leaves fold back parallel to the aisle, leaving it passable.
      const hinge=x+d*1.95
      for(let i=0;i<12;i++){
        const v=north(hinge)+.35+i*.147
        s.box(hinge,1.38,v,.04,2.7,.04,iron)
        s.cyl(hinge,2.83,v,.006,.058,.19,iron,4)
      }
      for(const h of [.32,2.44])s.box(hinge,h,north(hinge)+1.16,.068,.068,1.71,iron)
    }
  }
  // Market Street. The west gable frames the gate, the others have blind arcades.
  function arch(u,y,r,z,width){
    for(let j=0;j<16;j++){
      const a=j*pi/16,b=a+pi/16
      front.beam(u+r*Math.cos(a),y+r*Math.sin(a),z,u+r*Math.cos(b),y+r*Math.sin(b),z,width,cream)
    }
  }
  for(const x of [west,west+4.95,west+9.9]){
    front.box(x,4.69,-34.72,4.95,2.35,.6,stone)
    front.box(x,3.68,-35.11,4.95,.22,.33,cream)
    front.gable(x,5.83,-34.72,.6,1.89,4.95,stone,pi/2)
    for(const d of sides){
      front.beam(x+d*2.47,5.83,-35,x,7.72,-35,.21,cream)
      const u=x+d*2.42
      front.cyl(u,1.82,-35.24,.076,.076,3.64,iron)
      for(const y of [.36,1.86,3.4])front.cyl(u,y,-35.24,.112,.112,.09,iron)
    }
    for(const i of [-1,0,1]){
      const u=x+i*1.11,h=i?1.22:1.48
      front.box(u,4.05+h/2,-35.06,.79,h,.1,'#546266')
      for(const d of sides)front.box(u+d*.47,4.05+h/2,-35.15,.17,h,.21,cream)
      for(let j=1;j<4;j++)front.box(u,4.05+h*j/4,-35.13,.79,.043,.05,cream)
      front.box(u,4.05+h/2,-35.14,.05,h,.05,cream)
      if(i)front.box(u,5.31,-35.14,1.23,.16,.26,cream)
      else{
        front.ball(u,5.53,-35.05,.4,.4,.052,'#546266')
        arch(u,5.53,.48,-35.15,.18)
        front.box(u,6.05,-35.17,.19,.33,.26,cream)
      }
      if(x!==west){
        const v=x+i*1.49
        front.box(v,1.4,-35.046,1.31,1.94,.06,'#c8b392')
        for(const d of sides)front.box(v+d*.685,1.43,-35.09,.1,2.03,.12,stone)
        arch(v,2.41,.685,-35.09,.11)
      }
    }
    front.box(x,3.98,-35.15,3.52,.15,.32,cream)
    front.cyl(x,7.79,-35,.15,.23,.31,stone)
    front.ball(x,8.04,-35,.165,.165,.165,stone)
  }
  // Ox fording the river, the carved cartouche in Fig. 12 of the
  // city heritage statement. The date flanks its upper corners.
  for(const d of sides)front.sign(d===1?'18':'97',west+d*.57,3.7,-35.32,.39,.32,stone,iron,pi)
  front.box(west,3.62,-35.3,.75,.76,.19,stone)
  front.ball(west,3.68,-35.41,.217,.105,.054,cream)
  front.ball(west+.22,3.75,-35.42,.084,.067,.057,cream)
  for(const d of sides){
    front.box(west+d*.156,3.55,-35.41,.048,.144,.079,cream)
    front.cyl(west+.22+d*.052,3.834,-35.41,.004,.021,.085,cream,5)
    for(const y of [3.39,3.46])front.beam(west,y,-35.41,west+d*.3,y-.037,-35.41,.031,cream)
  }
  // The projecting timber canopies sit on diagonal knee braces. The
  // white frame and glazing are visible from the approach down the Turl.
  for(const x of aisles.slice(1)){
    const u=x*stretch
    front.box(u,3.76,-35.21,5.34,.26,.44,cream)
    front.box(u,4.35,-35.3,4.75,1.05,.13,'#516664')
    for(let j=-4;j<=4;j++)front.box(u+j*.57,4.35,-35.42,.073,1.12,.14,cream)
    front.box(u,4.29,-35.43,4.86,.069,.15,cream)
    // Fit the clerestory to the cut end of each ridge. The surviving
    // timberwork suggests the spacing, not the exact original lights.
    const [,,ridge,eaves]=avenues[aisles.indexOf(x)][0]
    const top=eaves-.25,peak=ridge-.25,base=x===aisles[3]?6.18:5.13
    const w=6*stretch
    front.box(u,(top+base)/2,-35.04,w,top-base,.1,'#526665')
    for(let j=-5;j<=5;j++){
      const high=peak-Math.abs(j)*(peak-top)/5
      front.box(u+j*w/10,(high+base)/2,-35.11,.086,high-base,.13,cream)
    }
    for(const h of [base,top])front.box(u,h,-35.12,w+.16,.14,.19,cream)
    for(const d of sides)front.beam(u+d*w/2,top,-35.13,u,peak,-35.13,.17,cream)
    if(x===aisles[3])continue
    front.box(u,5.09,-35.79,6.25,.16,2.07,slate,0,0,-.24)
    front.box(u,4.84,-36.76,6.34,.22,.16,cream)
    for(const d of sides){
      front.box(u+d*2.29,4.22,-35.29,.21,2.15,.31,cream)
      front.beam(u+d*2.29,3.39,-35.39,u+d*2.29,4.84,-36.72,.17,cream)
    }
  }
  // Hipped louvred head facing Market Street and the capped north wall.
  const hip=new THREE.BufferGeometry()
  hip.setAttribute('position',new THREE.Float32BufferAttribute([
    -4.5,0,-2.1, 4.5,0,-2.1, 4.5,0,2.1, -4.5,0,2.1, -2.4,1.36,0, 2.4,1.36,0
  ],3))
  hip.setIndex([0,4,5,0,5,1, 1,5,2, 2,5,4,2,4,3, 3,4,0])
  const roofHead=new THREE.Mesh(hip.toNonIndexed(),new THREE.MeshLambertMaterial({color:slate,side:THREE.DoubleSide}))
  roofHead.geometry.computeVertexNormals()
  roofHead.position.set(east,5.03,-34.56)
  roofHead.castShadow=roofHead.receiveShadow=true
  front.add(roofHead)
  for(const d of sides){
    front.box(east+d*4.37,4.32,-34.74,.22,1.66,.33,stone)
    front.beam(east+d*4,3.41,-34.79,east+d*4,4.89,-36.67,.19,oak)
  }
  for(let j=0;j<11;j++)front.box(east,3.72+j*.13,-34.89,8.59,.085,.26,oak,0,0,.46)
}

// The early shop backs rise above the southern transept. The passage
// mouths sit under their own transoms and are clear through to the High.
function southLinks(s,stone,cream,oak,iron){
  const ends=[-edge,...portals.flatMap(x=>[x-2,x+2]),edge]
  for(let i=0;i<ends.length;i+=2){
    const a=ends[i],b=ends[i+1],w=b-a,u=(a+b)/2
    s.box(u,2,34,w,4,2,stone)
    s.block(u,34,w,2)
    const bays=Math.max(1,Math.round(w/2.9))
    for(let j=0;j<bays;j++){
      const x=a+(j+.5)*w/bays,width=w/bays-.32
      s.box(x,1.66,32.95,width,3.29,.18,oak)
      s.box(x,1.92,32.83,width-.21,1.86,.09,'#425454')
      for(let k=-1;k<=1;k++)s.box(x+k*width*.23,1.92,32.74,.063,1.86,.11,cream)
      for(const y of [.95,2.35,2.87,3.37])s.box(x,y,32.75,width,.084,.15,cream)
      s.box(x,.54,32.79,width-.25,.62,.11,iron)
    }
  }
  s.box(0,5.44,34,2*edge,3.19,2,stone)
  s.box(0,7.12,33.96,2*edge,.15,2.26,'#585459')
  for(const x of portals){
    for(const d of [-1,1]){
      s.box(x+d*1.93,1.91,32.87,.25,3.82,.39,stone)
      for(const y of [.28,3.54])s.box(x+d*1.93,y,32.87,.36,.21,.47,cream)
    }
    s.box(x,3.81,32.84,4.34,.33,.48,cream)
    s.sign('HIGH STREET',x,3.44,32.79,2.43,.45,iron,cream,Math.PI)
    for(const d of [-1,1])s.box(x+d,3.67,32.81,.045,.44,.045,iron)
    s.box(x,5.18,32.93,2.9,1.93,.21,oak)
    s.box(x,5.18,32.77,2.66,1.72,.15,'#485764')
    for(const d of [-1,1])s.box(x+d*.44,5.18,32.67,.1,1.78,.13,cream)
    s.box(x,5.4,32.67,2.67,.085,.12,cream)
    s.box(x,4.16,32.71,3.12,.14,.49,cream)
  }
}

// Carrier's cycle beside the butcher's counter, Taunt HT11025. The frame
// board is left unlettered as the delivery address is indistinct.
function carrier(s,x,z){
  const tyre='#302d28',frame='#293e38',rim='#b7ac99'
  const tube=(a,b,c,d,w=.034)=>s.beam(x,b,z+a,x,d,z+c,w,frame)
  for(const offset of [-.54,.54]){
    const v=z+offset
    const spoke=t=>[x,.388+.346*Math.cos(t),v+.346*Math.sin(t)]
    for(let j=0;j<24;j++){
      const a=spoke(j*Math.PI/12),b=spoke((j+1)*Math.PI/12)
      s.beam(...a,...b,.042,tyre)
      if(j%2===0)s.beam(x,.388,v,...a,.009,rim)
    }
    s.cyl(x,.388,v,.054,.054,.12,rim,10,Math.PI/2)
  }
  tube(-.54,.388,-.39,1.05)
  tube(-.41,.86,.29,.86)
  tube(-.41,.78,.11,.344)
  tube(.11,.344,.54,.388)
  tube(.54,.388,.32,1)
  tube(.11,.344,.32,1)
  s.cyl(x,.344,z+.11,.098,.098,.07,tyre,12,Math.PI/2)
  s.box(x,1.01,z+.33,.18,.064,.28,'#6c4431')
  s.box(x,1.07,z-.39,.58,.036,.04,rim)
  for(const d of [-1,1])s.box(x+d*.28,1.07,z-.32,.044,.05,.18,tyre)
  s.box(x,.718,z-.071,.052,.22,.51,'#e6d6b0')
  s.block(x,z,.38,1.75,false)
}
