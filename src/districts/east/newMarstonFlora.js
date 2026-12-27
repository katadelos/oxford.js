import {rootsLifted} from './marstonFieldsGrowth.js'
import {Color} from 'three'
import {retain} from '../../core/placement.js'
import {mouldings,patch,repeatRelief} from '../../architecture/nearby.js'
import {groundLevel,run} from '../../architecture/range.js'
import {current,phenology} from '../../landscape/v2/season.js'

// One rosette, mound or nursery whip per instance. Alternating the
// midrib heights makes the shadow fall into the curled heart of the plant.
const greens=['#547141','#819446','#708449','#536339','#40592f','#799042'].map(c=>new Color(c))
// The extent of the stock ground is inferred from the 1913 trade
// entries. Treat the tall nursery rows as dormant fruit whips.
const bud=phenology('orchard')
const twig=new Color('#876044')
const wood=new Color('#6e5438'),loam=new Color('#795737'),clod=new Color('#664631')

export function earthRidge(f,x,from,to){
  const strip=patch(f,90),rows=[],n=Math.ceil((to-from)/1.16)
  for(let i=0;i<=n;i++){
    const z=-from-(to-from)*i/n,y=groundLevel(f,x,z)
    const h=i&&i<n?.121+.023*Math.sin(x+z*7):-.043
    rows.push([[x-.29,y-.055,z],[x-.071,y+h,z],[x+.091,y+h+.011,z],[x+.29,y-.055,z]])
  }
  strip(Math.sin(x)<0?loam:clod,rows)
}
export function plantRows(f,broad,rows,young){
  const h=current.growth
  repeatRelief(f,broad,p=>{
    const face=mouldings(p,48)
    for(let i=0;i<8;i++){
      const a=2.4*i,c=Math.cos(a),s=Math.sin(a),r=(.29-.024*i)*(.46+.54*h)
      const end=[c*r,h*(.126+i*.032),s*r],base=[0,-.045,0]
      const middle=[.63*c*r,h*.29,.63*s*r]
      for(const side of [-1,1])
        face(greens[i%4],base,[middle[0]-s*.103*side,h*(.17+i*.019),middle[2]+c*.103*side],end,middle)
    }
  })
  if(!rootsLifted)repeatRelief(f,rows,p=>{
    const face=mouldings(p,48)
    // The taller shoots have pairs of side leaflets. Keep small
    // holes between the lobes to show the earthed-up drill below.
    for(let i=0;i<7;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),r=.34-.016*i
      const tip=(d,l,y)=>[d*c-l*s,h*(y+.022*i),d*s+l*c]
      const base=[0,.068,0],end=tip(r,.018,.24),axis=tip(.51*r,0,.34)
      face(greens[i%5],base,tip(.24*r,-.046,.23),axis,tip(.31*r,.044,.25))
      for(const k of [-1,1]){
        face(greens[(i+2)%6],axis,tip(.71*r,k*.097,.42),tip(.74*r,k*.168,.275),tip(.44*r,k*.11,.29))
        face(greens[(i+1)%6],axis,tip(.82*r,k*.079,.34),end)
      }
    }
  })
  repeatRelief(f,young,p=>{
    const face=mouldings(p,90)
    for(let i=0;i<6;i++){
      const a=i*2.4,x=Math.cos(a),z=Math.sin(a),y=.24+.11*i
      if(i<2)face(wood,[-.027*x,-.06,-.027*z],[.027*x,-.06,.027*z],[0,.97,0])
      const low=[0,y-.16,0],tip=[x*.29,y+.19,z*.29]
      face(twig,low,[x*.014,y-.134,z*.014],tip)
      if(bud.leaf<=(i+.5)/6)continue
      face(greens[i],low,[x*.21+z*.054,y,z*.21-x*.054],tip,[-z*.048,y+.088,x*.048])
      for(const k of [-1,1])face(greens[(i+2)%6],[x*.13,y+.01,z*.13],
        [x*.174+k*z*.051,y+.113*h,z*.174-k*x*.051],
        [x*.213+k*z*.172,y+.063*h,z*.213-k*x*.172],
        [x*.13+k*z*.082,y-.023,z*.13-k*x*.082])
    }
  })
}

// Judith Webb, New Marston Meadows (survey 25 May 2011), identifies
// foxtail / great burnet flood meadow, swamp and a higher, drier
// dog's-tail / knapweed community. Use these as habitat analogues,
// not a record of individual 1913 stands. Most of the sward comes
// from cover.js. Group the stronger silhouettes along walks and grips.
const rush=new Color('#656f33'),sedge=new Color('#78864a'),blade=new Color('#6d8035')
const awn=new Color('#bfad65'),burnet=new Color('#812f38'),knapweed=new Color('#ac6481')

for(const c of [rush,sedge,blade])c.lerp(awn,.72*(1-current.growth))

function tussock(p,wet,dry){
  const face=mouldings(p,48),h=current.growth
  for(let j=0;j<(wet?23:13);j++){
    const a=2.4*j,c=Math.cos(a),s=Math.sin(a)
    const rise=(wet?.18+.65*h:(dry?.41:.57)*h)*(.81+.27*Math.sin(j*7))
    if(wet&&j%4===0){
      const t=rise*1.17
      face(rush,[c*.04,-.036,s*.04],[c*.039+.017,-.036,s*.04],
        [c*.17+.012,t,s*.17],[c*.17,t,s*.17])
      face(wood,[c*.134,t*.79,s*.134],[c*.156+.036,t*.87,s*.156],[c*.156,t*.93,s*.156-.043])
      continue
    }
    const w=wet?.022:.014,r=.047+(j%5)*.033
    const bladeAt=(t,y,d)=>[t*c-d*s,y,t*s+d*c]
    const base=bladeAt(r*.49,-.078,-w),bend=bladeAt(r,.72*rise,-w*.87)
    const tip=bladeAt(r*(wet?1.86:1.48)+.07,rise*(j%3?.84:1.12),0)
    const colour=wet?sedge:j%3?blade:awn
    face(colour,base,bladeAt(.49*r,-.078,w),bladeAt(r,.72*rise,.87*w),bend)
    face(colour,bend,bladeAt(r,.72*rise,.87*w),tip)
    if(wet||j%2)continue
    const head=rise*1.15+.112*h,flower=j%5===0&&current.bloom>.53
    face(blade,bladeAt(r,-.06,-.007),bladeAt(r,-.06,.007),bladeAt(r+.09,head,0))
    const x=r+.09,v=flower?.019:.012
    const cap=flower?(dry?knapweed:burnet):awn
    face(cap,bladeAt(x-.011,head-.011,-v),bladeAt(x+.004,head-.018,v),
      bladeAt(x+.023,head+(flower?.035:.082),v*.59),bladeAt(x+.011,head+(flower?.046:.09),-v*.64))
    face(cap,bladeAt(x-v,head-.013,0),bladeAt(x+v,head-.013,0),bladeAt(x+.018,head+.043,0))
  }
}

export function colonies(kind,lines){
  const wet=kind==='rush',dry=kind==='dry'
  for(const [a,b,A,B,width] of lines){
    const f=run(a,b,A,B),positions=[]
    for(let u=-f.w/2;u<f.w/2;u+=wet?.31:.61){
      const v=a*.174+b*.069+u
      if(Math.sin(.37*v)+.51*Math.cos(v*1.22)<-.18)continue
      const count=2+Math.floor(1.9*(1+Math.sin(v*.23)))
      for(let j=0;j<count;j++){
        const t=j*5.13+v*12.7
        const x=u+.38*Math.sin(t),z=width*(.34*Math.cos(t*2.13)+.14*Math.sin(.43*v))
        positions.push({x,z,y:groundLevel(f,x,z),yaw:t})
      }
    }
    repeatRelief(f,positions,p=>tussock(p,wet,dry))
  }
}

// Shape of a rick in progress from White's Farm, Cowley (POX0111458,
// 1901). Both ends rise well above the loading hollow; the lower lift
// overhangs the foot. A smaller rick here, placed for cart access.
export function rick(a,b,A,B){
  const f=run(a,b,A,B),n=76
  const straw=[0xaa8d4d,0xbda062,0xaf975b,0xc1a96a,0xb59b59].map(c=>new Color(c))
  const strip=patch(f,380),fibre=mouldings(f,90)
  const outline=[[.8,-.49],[.91,.90],[.97,1.62],[1,2.17],[.94,2.73],[.91,3.31],[.85,4.16],[.8,4.69],[.73,4.85],[.66,4.98]]
  const rings=outline.map(([r,h],k)=>Array.from({length:n},(_,i)=>{
    const angle=i*2*Math.PI/n,c=Math.cos(angle),s=Math.sin(angle)
    const side=t=>Math.sign(t)*Math.pow(Math.abs(t),.55)
    const w=r+.021*Math.sin(i*1.3+k*.91)+.012*Math.cos(i*4.13)
    const x=f.w*.5*side(c)*w,z=2.31*side(s)*w*(k<8?1:k===8?.78:.002)
    const y=h-.27*Math.max(0,k-3)*Math.max(0,1-(x/2.01)**2)+.08*Math.sin(i*.84+k)
    return [x,y,z]
  }))
  for(let k=1;k<rings.length;k++)strip(straw[k%5],[rings[k-1],rings[k]],{wrap:true})
  strip(straw[1],[rings.at(-1),rings[0].map(()=>[0,3.13,0])],{wrap:true})
  // Broken mats of hay curling down around the ends. Tuck every upper
  // edge into the stack, leaving only the lower torn edge to cast shade.
  for(let j=1;j<=8;j++)for(let i=0;i<n;i++){
    const [x,y,z]=rings[j][i],[u,v,w]=rings[j][(i+1)%n]
    const [a,b,c]=rings[j-1][i],[d,e,g]=rings[j-1][(i+1)%n]
    const width=Math.hypot(u-x,w-z),count=Math.ceil(width/.052)
    const dx=(u-x)/width,dz=(w-z)/width
    for(let k=0;k<count;k++){
      const q=i*61+j*37+k*17,t=(k+.5)/count,r=.56+.43*Math.cos(q*2.48)
      const X=(x*(1-t)+u*t)*r+(a*(1-t)+d*t)*(1-r)
      const Z=(z*(1-t)+w*t)*r+(c*(1-t)+g*t)*(1-r)
      const Y=(y*(1-t)+v*t)*r+(b*(1-t)+e*t)*(1-r)
      const lean=.12*Math.cos(.83*q),fall=.23+.12*Math.sin(1.8*q),lift=.093+.045*Math.sin(q)
      const at=(out,along,height)=>[X+out*dz+dx*along,Y+height,Z-out*dx+dz*along]
      fibre(straw[(i+j+k)%5],at(-.04,.031,.16),at(-.035,-.025,.13),
        at(lift,-.033+lean,-.066),at(lift,.025+lean,-.08))
      fibre(straw[(i+2*j+k)%5],at(lift,.025+lean,-.08),at(lift,-.033+lean,-.066),
        at(lift*1.21,lean*1.43-.012,-fall),at(lift*1.16,lean*1.37+.012,-fall-.027))
    }
  }
  f.obstacle(0,0,f.w*.91,4.12)
  // The light ladder rests against the higher end of the rick.
  const ladder=retain(f,'Hay ladder'),timber='#786343',x=-2.42,y=groundLevel(f,x,-3.61)
  for(const k of [-1,1])ladder.beam(x+k*.245,y,-3.61,x+k*.21,y+4.95,-1.63,.061,timber)
  for(let j=1;j<=16;j++){
    const h=j*.296
    ladder.box(x,y+h,-3.61+h*.4,.496-.013*h,.037,.051,'#9a7d50')
  }
  f.obstacle(x,-2.86,.52,1.54)
}
