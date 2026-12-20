import {run,face,shell,pitch,opening,door,sash,stack,arch,wall,slate,trim,pi} from '../../architecture/range.js'
import {broadleaf} from '../../landscape/trees.js'
import {industrialFlue} from '../../architecture/industrial.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {hedge} from './duckWest.js'

// Witney, OS 25-inch SP3509, EA metre DSM/DTM. The Crofts:
// Paul Curran, 16TC-PHS pp.4–5, built c.1887–93. Rubble walls,
// stone stacks, rafter tails, paired gables behind Nos.16 and 18.
// House divisions from the plate. Applied details and window types
// extrapolated between plots, omitting modern driveways and garages.
const lime='#bbaa8f',ash='#ccb99a',dun='#af9f84',red='#944f37'
const timber='#553a29',iron='#393635',green='#39584a',tile='#837464'

function terrace(a,b,A,B,n,d,h,r,c,wing,depth){
  const f=run(-a,-b,-A,-B)
  const rear=shell(f,d,h,r,c,slate),w=f.w/n
  for(let j=0;j<n;j++){
    const x=(j+.5)*w-f.w/2,k=j%2?-1:1
    const entry=x+k*w*.27,bay=x-k*w*.174
    door(f,entry,.952,2.37,j%3===0?green:timber)
    sash(f,bay,1.61,1.37,1.68,2)
    sash(f,bay,h-1.19,1.26,1.51,2)
    if(w>5.1)sash(f,entry,h-1.19,.83,1.37,2)
    for(const y of [2.56,h-.32])f.box(bay,y,.082,1.74,.147,.173,j%2?timber:ash)
    f.box(x-w/2+.093,h/2,.171,.085,h,.074,iron)
    sash(rear,-bay,h-1.23,1.09,1.37,2)
    opening(rear,-bay,1.61,1.14,1.32,2,1)
    if(j%2===0){
      stack(f,x-w*.3,h+r-.36,-d/2,3,c)
      if(j+1<n){
        const t=face(f,x+w/2,-d-wing,pi)
        const width=w*1.11,top=h-.47
        t.box(0,top/2-.54,-wing/2,width,top+1.08,wing,c)
        t.block(0,-wing/2,width,wing)
        pitch(face(t,0,-wing/2,pi/2),0,top,0,wing+.13,width,r*.77,slate,c)
        for(const s of [-1,1]){
          door(t,s*width*.248,.91,2.14,timber)
          opening(t,s*width*.248,top-1.08,1.07,1.16,2,1)
        }
      }
    }
    if(depth){
      const z=depth-.18
      f.box(bay,.15,z,w*.6,1.039,.26,c)
      f.box(bay,.74,z,w*.6+.12,.17,.34,ash)
      f.obstacle(bay,z,w*.6,.26)
      path([f.point(entry,0),f.point(entry,depth)],1.12)
    }
  }
  for(let x=.17-f.w/2;x<f.w/2;x+=.48)f.box(x,h-.29,.122,.084,.125,.39,timber)
}

function crofts(){
  terrace(15732.11,2999.31,15731.7,2986.81,2,7.41,5.83,2.68,ash,4.81,1.36)
  terrace(15731.42,2981.41,15731.04,2953.56,6,7.19,5.42,2.33,lime,5.36,1.27)
  terrace(15731.62,2942.79,15731.26,2920.3,4,7.64,5.77,2.57,dun,4.81,1.04)
  terrace(15729.71,2919.96,15729.13,2900.72,4,7.73,5.72,2.41,lime,4.06,1.82)
  terrace(15737.46,2858.47,15738.46,2897.44,8,7.12,5.59,2.52,lime,3.84,0)
  terrace(15738.61,2897.52,15738.9,2919.89,4,7.43,5.37,2.39,dun,3.51,0)
  terrace(15738.96,2920.03,15739.27,2936.57,4,6.91,5.41,2.36,ash,2.77,0)
  terrace(15723.76,2837.86,15723.61,2805.83,6,8.08,5.71,2.59,lime,5.61,1.04)
  terrace(15723.55,2805.54,15723.47,2782.34,4,8.21,5.83,2.51,ash,4.17,1.29)
  terrace(15721.96,2758.62,15721.47,2719.71,8,8.12,5.69,2.37,lime,4.49,2.33)
  terrace(15629.29,2868.91,15651.88,2868.64,4,7.17,5.92,2.47,red,4.01,1.83)
  // Plot 33. The paired houses face east across the track. The
  // first two pairs have unusually long, narrow back projections.
  terrace(15614.44,2684.32,15619.43,2697.49,2,8.69,5.78,2.73,lime,10.12,2.94)
  terrace(15608.69,2669.61,15613.28,2681.59,2,8.77,5.84,2.81,ash,10.88,2.99)
  terrace(15602.49,2654.97,15607.11,2666.93,2,8.63,6.12,2.95,red,4.24,2.85)
  terrace(15596.39,2639.52,15600.92,2651.84,2,8.31,5.92,2.79,lime,4.16,2.78)
}

function shed(x,z,X,Z,d,h,r,c=lime,material=slate){
  const f=run(-x,-z,-X,-Z)
  const rear=shell(f,d,h,r,c,material)
  const n=Math.max(1,Math.floor(f.w/4.14))
  for(let i=0;i<n;i++){
    const u=f.w*((i+.5)/n-.5)
    if(i%5===0)door(f,u,2.36,2.82,timber)
    else opening(f,u,1.67,1.51,1.54,3,2,iron)
    for(let y=4.67;y<h-.67;y+=2.96){
      for(const side of [f,rear]){
        opening(side,u,y,1.46,1.64,3,3,iron)
        arch(side,u,y+.86,.89,.24,.12,.17,red)
      }
    }
  }
  return f
}

// Clinch & Co., Eagle Brewery. Brewery History Society, Clinch
// & Co. Ltd (Witney): registered 1892, mostly demolished c.1979.
// Brewing block and long stores on OS. Ventilators, chimney
// height and position, and assignment of processes conjectural.
function brewery(){
  parcel([[-15619,-3021],[-15510,-3037],[-15469,-3032],[-15466,-2988],
    [-15608,-2961]],gravel)
  path([[-15623,-3023],[-15579,-3029],[-15497,-3040],[-15468,-3042]],3.53)
  shed(15616.4,3011.63,15551.31,3019.81,5.47,5.7,2.21,dun)
  shed(15538.98,3014.74,15479.61,3023.14,6.84,6.31,2.36,lime)
  shed(15613.65,3004.36,15611.16,2971.81,5.62,5.36,2.48,dun,tile)
  shed(15604.91,3003.84,15601.12,2956.39,5.55,5.47,2.11,lime)
  const brewhouse=shed(15536.97,2984.95,15511.61,2987.62,21.03,12.16,4.37,red)
  const t=face(brewhouse,0,-10.51)
  t.box(0,16.64,0,18.13,1.47,2.52,dun)
  pitch(t,0,17.32,0,18.68,3.45,.98,slate,dun)
  for(const k of [-1,1]){
    const f=face(t,0,k*1.27,k<0?pi:0)
    for(let x=-8;x<=8;x+=2){
      f.box(x,16.84,0,1.77,.83,.126,iron)
      for(const y of [16.64,16.92,17.17])f.box(x,y,.105,1.79,.089,.189,timber)
    }
    const end=face(t,k*12.68,0,k*pi/2)
    for(const x of [-7,-3.5,0,3.5,7])for(const y of [1.81,4.67,7.63,10.57]){
      opening(end,x,y,1.54,1.72,3,3,iron)
      arch(end,x,y+.91,.94,.27,.142,.163,ash)
    }
    end.cyl(0,13.99,.121,.87,.87,.23,iron,20,0,pi/2)
  }
  brewhouse.sign('CLINCH & CO. LTD.',0,11.79,.159,10.19,.65,iron,trim)
  const flue=run(-15502.6,-2996.2,-15499.2,-2996.6)
  flue.box(0,1.64,0,3.25,5.46,3.25,red)
  flue.block(0,0,3.25,3.25)
  flue.cyl(0,15.2,0,.81,1.58,22.1,red,12)
  for(const y of [25.5,26.27])flue.cyl(0,y,0,1.01,1.01,.23,dun,12)
  industrialFlue(flue,26.455,.74,12,iron)
  shed(15511.01,3008.44,15467.28,3012.07,6.13,7.62,2.58,lime)
  shed(15494.81,2987.31,15487.53,2987.94,18.38,7.29,3.17,lime)
  wall(-15609,-2949,-15503,-2964,1.56,lime)
  wall(-15606,-2899,-15471,-2911,1.49,dun)
  shed(15603,2894,15591,2895,5.53,3.16,1.72)
}

function gardens(g){
  // OS XXXI.8, allotments east of the houses and plot 52 to the west.
  // Keep the rectangular plough strips clear of the smithy, kitchen
  // gardens and footpath. Crops and divisions within plots inferred.
  for(const [a,b,A,B,n,d] of [[15700,3029,15627,3028,15,68],
    [15699,2950,15622,2956,16,61]]){
    const f=run(-A,-B,-a,-b)
    const step=f.w/n
    parcel([f.point(-f.w/2,0),f.point(f.w/2,0),f.point(f.w/2,-d),f.point(-f.w/2,-d)],lawn)
    for(let i=0;i<n;i++){
      const x=(i+.5)*step-f.w/2
      for(let j=0;j<6;j++){
        const z=-d*(j+.5)/6
        if(j<2&&(i===8||i===9||i===12))continue
        const w=step*.39,l=d*.069
        const colour=['#907954','#7d8445','#786644','#657539','#967e56'][(i*3+j*7)%5]
        parcel([f.point(x-w,z-l),f.point(x+w,z-l),f.point(x+w,z+l),f.point(x-w,z+l)],{colour,height:.13,priority:4})
      }
    }
  }
  const north=[-15863,-2864],west=[-15825,-2813]
  parcel([north,[-15768,-2919],[-15762,-2849],west],lawn)
  for(let i=0;i<15;i++){
    const start=[-15858+6.24*i,-2865-3.49*i]
    const end=[-15826+4.22*i,-2819-2.62*i]
    const at=t=>[start[0]*(1-t)+end[0]*t,start[1]*(1-t)+end[1]*t]
    for(let j=0;j<4;j++)path([at((j+.05)/4),at((j+.95)/4)],3.76,
      {colour:['#7b643e','#728140','#8e764c','#65733b'][(i+j*3)%4],height:j===2?.08:.23,priority:4})
  }
  path([[-15704,-3039],[-15703,-2980],[-15703,-2909],[-15704,-2864]],1.47)
  // Two staggered orchard plots by the Grammar School and in 37.
  const orchard={colour:'#808e4d',height:.16}
  parcel([[-15608,-2864],[-15550,-2868],[-15550,-2835],[-15616,-2822]],orchard)
  parcel([[-15689,-2760],[-15647,-2760],[-15642,-2720],[-15689,-2719]],orchard)
  for(const [x,z,count,spacing] of [[15606,2860,5,13.44],[15608,2848,5,13.81],
    [15607,2835,5,13.47],[15684,2752,3,15.85],[15684,2738,3,16.11],
    [15683,2724,3,15.94]])for(let j=0;j<count;j++)
    broadleaf(g,-x+j*spacing,-z-1.26*j,4.89+.71*Math.cos(x+j),true)
  for(const line of [
    [[-15869,-2862],[-15765,-2920],[-15772,-2970],[-15773,-3014],[-15740,-3016]],
    [[-15767,-2910],[-15760,-2847],[-15740,-2856]],
    [[-15816,-2812],[-15765,-2844]],
    [[-15837,-3003],[-15774,-2970],[-15741,-2970]],
    [[-15838,-3017],[-15789,-3032],[-15791,-3045]],
    [[-15705,-3034],[-15705,-2978],[-15704,-2906],[-15705,-2869]],
    [[-15683,-3012],[-15685,-2952],[-15682,-2929],[-15673,-2882]],
    [[-15650,-2950],[-15651,-2920],[-15645,-2884]],
    [[-15711,-2840],[-15669,-2840],[-15667,-2784],[-15666,-2763]],
    [[-15665,-2820],[-15625,-2821]],
    [[-15708,-2785],[-15667,-2785],[-15630,-2786]],
    [[-15707,-2761],[-15668,-2761],[-15631,-2761]],
    [[-15690,-2759],[-15690,-2720],[-15641,-2721],[-15647,-2759]],
    [[-15637,-2708],[-15668,-2696],[-15661,-2675],[-15638,-2682]],
    [[-15668,-2691],[-15651,-2650],[-15624,-2660]]
  ])hedge(line,.94)
  for(const [a,b] of [
    [-15766,-3006],[-15762,-2981],[-15746,-2977],[-15748,-2959],[-15764,-2952],
    [-15712,-3015],[-15709,-2996],[-15711,-2972],[-15713,-2953],[-15710,-2932],
    [-15713,-2915],[-15710,-2886],[-15760,-2898],[-15758,-2916],[-15757,-2934],
    [-15693,-2887],[-15687,-2858],[-15708,-2848],[-15699,-2835],[-15693,-2821],
    [-15702,-2797],[-15680,-2794],[-15665,-2778],[-15651,-2812],[-15632,-2800],
    [-15704,-2771],[-15696,-2754],[-15700,-2730],[-15661,-2689],[-15655,-2671],
    [-15644,-2655],[-15620,-2653]
  ])broadleaf(g,a,b,4.51+.91*Math.sin(a),true)
}

// OS Smy. in the allotment field. The dotted edges are taken as
// an open front to the yard. The hearth and vent are approximate.
function smithy(){
  const f=run(-15646.44,-3018.64,-15652.56,-3018.41)
  const d=8.07,h=3.49
  f.footprint(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,h,0,d+.31,f.w+.24,2.01,slate,lime)
  f.box(0,1.31,-d+.18,f.w,4.36,.36,dun)
  f.obstacle(0,-d+.18,f.w,.36)
  for(const k of [-1,1]){
    f.box(k*(f.w/2-.18),1.31,-d/2,.36,4.36,d,dun)
    f.obstacle(k*(f.w/2-.18),-d/2,.36,d)
    f.box(k*2.18,1.32,0,.21,4.34,.19,timber)
    f.beam(k*2.18,2.22,0,k*.95,3.42,0,.16,timber)
    f.obstacle(k*2.18,0,.22,.21)
  }
  f.box(0,3.39,0,f.w,.24,.28,timber)
  f.box(-1.09,.23,-6.61,2.16,1.16,1.69,red)
  f.box(-1.09,.89,-6.61,2.3,.15,1.81,iron)
  f.obstacle(-1.09,-6.61,2.28,1.83)
  f.box(-1.09,3.79,-7.09,.91,6.03,.87,red)
  f.box(-1.09,6.79,-7.09,1.03,.19,1.01,red)
  parcel([[-15655,-3030],[-15643,-3028],[-15642,-3009],[-15654,-3011]],gravel)
  path([[-15650,-3018],[-15651,-3034]],2.53)
}

export function witneySouth(g){
  crofts()
  brewery()
  gardens(g)
  smithy()
  shed(15753.31,2999.17,15743.14,2999.17,3.99,3.71,1.98)
  shed(15732.21,3003.86,15727.51,3003.86,7.25,3.08,1.78)
  shed(15665.71,2868.93,15672.31,2867.49,15.34,4.33,1.84)
  shed(15649.97,2801.21,15652.86,2801.21,6.97,2.43,1.21)
  shed(15755,2992,15739,2992,6.72,4.74,2.43)
  shed(15690,3030,15690,3014,5.31,3.72,2.04)
  shed(15727,2873,15719,2873,6.91,4.08,2.37)
  shed(15724,2840,15712,2840,5.71,3.76,2.17)
  shed(15620,2849,15618,2867,4.39,4.33,2.14)
}
