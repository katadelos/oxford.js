import {run,groundLevel,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {retain} from '../../core/placement.js'
import {parcel,path} from '../../landscape/cover.js'
import {yard,oak,freestone} from './hardwickRanges.js'

const wall=material('rubble','#b1a389'),bed=material('rubble','#998e79'),cap=material('weatheredAshlar','#bbae97')
const steel='#403a31',rail='#937655'

// The thin course carries the projecting stones over both faces. At a
// return, end the last broad coping on the centre of the short wall.
// Keep the full mass at distance and divide the stones only close up.
export function boundary(points,h=1.04,w=.414){
  for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[a,b]=points[j],n=Math.ceil(Math.hypot(a-x,b-z)/4.2)
    const at=t=>[x+(a-x)*t/n,z+(b-z)*t/n]
    for(let i=0;i<n;i++){
      const f=run(...at(i),...at(i+1)),l=f.w
      const a=groundLevel(f,-l/2,0),b=groundLevel(f,l/2,0)
      const y=(a+b)/2+h,angle=Math.atan2(b-a,l),d=Math.hypot(l,b-a)
      f.box(0,y-(h+.42)/2,0,d+.024,h+.42,w,wall,0,angle)
      f.box(0,y-.12,0,d+.026,.087,w+.035,bed,0,angle)
      f.box(0,y+.023,0,d+.04,.124,w+.112,cap,0,angle)
      f.obstacle(0,0,l,w)
      const q=retain(f,'coping'),m=Math.ceil(l/.69)
      for(let k=0;k<m;k++){
        const t=(k+.5)/m
        q.box(l*(t-.5),h+a+(b-a)*t+.092,0,d/m-.017,.061,w+.122,cap,0,angle)
      }
    }
  }
}

// Five bars, the strut lifting the hanging end. Only the folded leaf
// blocks passage. Positive z is the outside of the roadside enclosure.
export function gate(l,r,side=1,stone=false,leaf=true){
  const f=run(...l,...r),half=f.w/2
  for(const k of sides){
    const x=half*k,y=groundLevel(f,x,0),w=stone?.43:.201,h=stone?1.56:1.29
    f.box(x,y+h/2-.16,0,w,h+.32,w,stone?wall:oak)
    f.obstacle(x,0,w,w)
    if(stone){
      f.box(x,y+h-.044,0,.51,.077,.51,bed)
      f.box(x,y+h+.047,0,.574,.123,.574,freestone)
      f.box(x,y+h+.137,0,.409,.07,.409,cap)
    }else f.box(x,y+h+.026,0,w+.014,.093,w+.014,rail,0,.18)
  }
  if(!leaf)return
  const length=Math.min(f.w-.38,3.44),start=stone?.27:.15
  const x=-half+.14,y=groundLevel(f,x,0),end=groundLevel(f,x,side*(length+start))
  const c=side*(start+length/2),tilt=-side*Math.atan2(end-y,length)
  for(const k of sides)f.box(x,(k<0?y:end)+.688,c+side*k*(length/2-.06),.117,1.114,.118,oak)
  for(const v of [.22,.396,.61,.863,1.154]){
    f.box(x+.068,(y+end)/2+v,c,.058,.089,length,rail,0,0,tilt)
    if(v===.22||v>1)f.box(x-.069,y+v,side*(.23+start),.046,.07,.62,steel)
  }
  f.beam(x,y+.22,side*start,x,end+1.155,side*(length+start),.074,rail)
  f.obstacle(x,c,.17,length)
}

export function hardwickWalls(){
  // 32a, Reading Room plot, Mill Farm. Leave the turn to the water
  // open, with the square posts framing the approach shown in POX0419508.
  boundary([[-13145,459],[-13181,517],[-13168,525]],.95)
  boundary([[-13160,539],[-13129,558]],.95)
  boundary([[-13140,499],[-13096,523]],1.11)
  boundary([[-13125,483],[-13102,498],[-13088,506]],.98)
  boundary([[-13128,438],[-13124.01,440.17]],1.32)
  boundary([[-13121.14,441.74],[-13118.45,443.11],[-13117.35,441.53]],1.32)
  gate([-13114.61,441.25],[-13109.78,443.34],-1,true,false)
  boundary([[-13109.69,443.45],[-13102.86,445.63],[-13100.46,443.75]],1.18)
  boundary([[-13091.2,446.82],[-13082,449.9],[-13072,452.86],[-13064,454],[-13064.87,446.55]],1.08)
  boundary([[-13060.71,454.5],[-13054,455.61],[-13054.62,443]],1.1)
  boundary([[-13051,457.53],[-13051.51,439],[-13041,430.3]],1.13)
  boundary([[-13023.64,455.4],[-13018.5,454.47],[-13008,414.53]],.94)
  boundary([[-13016.55,454.09],[-13008.1,452.55]],.86)
  boundary([[-13003.8,450.84],[-12993,449.65],[-12982.5,450.53],[-12976,452.3],[-12966,456.4],[-12956,461.1]],.87)
  // Low returns at the three yards, not an uninterrupted ribbon.
  boundary([[-13095.6,460.52],[-13090,461.72],[-13090.79,468.81]],.95)
  boundary([[-13083,464.1],[-13076.55,465.67],[-13080,477.1]],.95)
  boundary([[-13066.42,467],[-13060.12,468.6],[-13059.61,473.86]],.83)
  gate([-13059.94,468.74],[-13053,469.14],1,true)
  boundary([[-13052.76,469.19],[-13048.96,468.37]],.91)
  boundary([[-13039.86,467.31],[-13033.3,466.67]],.78)
  boundary([[-13030.6,466.4],[-13024.34,465.62],[-13028.16,478]],.74)
  boundary([[-13019.2,462],[-13016.6,463.57]],.86)
  boundary([[-13004,458.56],[-12991.4,456.38],[-12993.3,467.4]],1.17)
  boundary([[-12963.6,465.2],[-12957.93,468.47],[-12960.82,475.68]],.96)
  boundary([[-12954.69,470.38],[-12947.36,474.86]],.93)
  boundary([[-12932.24,484.55],[-12922,491.45],[-12926,497.82]],1.02)
  boundary([[-12915.87,495.06],[-12910.32,498.75],[-12921.56,514.38]],1.04)
  boundary([[-12921.1,479.13],[-12897.3,494.96],[-12868,518.15],[-12851.58,527.31]],.87)
  boundary([[-12844,531.35],[-12840,521.15],[-12830.58,506.21],[-12800.33,517],[-12807.6,550.48]],.92)
  boundary([[-12895,522.15],[-12885.24,528.46],[-12887.53,533.94]],1.17)
  boundary([[-12875,529.61],[-12856,540],[-12848,545],[-12849.01,553.78]],.97)
  boundary([[-12837,548],[-12806,562.11],[-12781,574.28]],.76)
  boundary([[-12908,746],[-12905.82,749.27]],1.04)
  boundary([[-12902.4,754.4],[-12898,763]],1.04)
  boundary([[-12896,737],[-12893,741]],1.02)
  boundary([[-12888,738.46],[-12893.25,721.72],[-12882.53,713.55],[-12873.21,707.6]],1.28)
  gate([-12869.53,711],[-12863.3,709.14],1,true,false)
  boundary([[-12862.99,709.01],[-12855.9,710.78],[-12850,726.85],[-12855.45,737.7]],1.03)
  boundary([[-12882.41,749.1],[-12873.61,751.45],[-12866.11,751.3]],1.12)
  parcel([[-13117,442],[-13107,444],[-13103,454],[-13118,460]],yard)
  path([[-13091,457],[-13094,451],[-13094.5,446.47]],1.26)
}
