import {run,face,shell,pitch,wall,stack,sash,opening,door,arch,pi,sides,trim,slate,iron,oak} from '../../architecture/range.js'
import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel,clay,pasture} from '../../landscape/cover.js'

// OS 25-inch SP3509N and SP3510; Witney c.1913. Much of the ground
// between the yards and Puck Lane was still pasture. Workshop uses,
// upper lights, window and door positions and stacks are inferred.
const lime='#bca98d',ash='#d3c1a3',grey='#817565',brick='#985a43',pine='#415149'

function range(a,b,A,B,d,h,r,kind='shed',c=lime){
  const f=run(-a,-b,-A,-B)
  const rear=shell(f,d,h,r,c,kind==='loft'?slate:grey)
  const n=kind==='house'?3:Math.max(1,Math.round(f.w/(kind==='cottages'?5.45:4.43)))
  const w=f.w/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*w-f.w/2
    if(kind==='house'){
      if(i===1)door(f,u,1.13,2.46,pine)
      else sash(f,u,1.56,1.3,1.61,2)
      sash(f,u,h-1.16,1.2,1.5,2)
      if(i!==1)stack(f,(i-1)*(f.w/2-.68),h+r-.53,-d/2,2,brick)
    }else if(kind==='cottages'){
      const s=i%2?-1:1
      door(f,u+s*w*.26,.93,2.19,pine)
      opening(f,u-s*w*.16,1.49,1.29,1.27,2,1)
      opening(f,u-s*.34,h-1.08,1.26,1.26,2,1)
      if(i%2===0)stack(f,u-w*.39,h+r-.48,-d/2,3,lime)
    }else if(kind==='loft'&&i===Math.floor(n/2)){
      door(f,u,2.36,2.51,oak)
      f.box(u,h-1.14,.062,1.34,1.69,.157,oak)
      for(const k of sides)f.box(u,h-1.14+k*.59,.167,1.42,.08,.076,iron)
    }else{
      if(i%3===0)door(f,u,Math.min(w-.36,2.42),2.36,oak)
      else opening(f,u,1.53,1.31,1.12,2,1)
      if(h>4.18)opening(f,u,h-1.07,1.18,1.04,2,1)
    }
    if(h>4.18)opening(rear,-u,h-1.12,1.07,1.13,2,1)
  }
  return f
}

// 1911 Electric Lighting Orders, Witney (1 & 2 Geo.5 c.clxi);
// The Southern Electricity Board Area, table of 1912 undertakings.
// Two adjoining rectangles at Gloucester Place. Machinery, roof
// lantern and engineering brick trim interpreted from period practice.
function station(){
  parcel([[-15412,-3601],[-15387,-3596],[-15392,-3571],[-15416,-3576]],clay)
  const f=run(-15392.03,-3598.13,-15406.76,-3600.99)
  const b=shell(f,12.78,5.79,3.62,brick,slate)
  for(const s of [f,b]){
    for(const x of [-5.49,-1.83,1.83,5.49]){
      if(s===f&&x===1.83)door(s,x,2.57,3.71,oak)
      else opening(s,x,2.68,2.22,3.44,4,5,iron)
      arch(s,x,4.44,1.2,.43,.11,.22,ash)
      s.box(x,4.89,.119,.259,.35,.228,trim)
    }
    for(let x=-7.24;x<7.4;x+=3.62)s.box(x,2.64,.071,.34,5.83,.267,brick)
    s.box(0,5.38,.11,f.w,.19,.34,ash)
  }
  const end=face(f,f.w/2,-6.39,pi/2)
  for(const x of [-4,0,4]){
    opening(end,x,2.57,2.17,3.29,4,5,iron)
    arch(end,x,4.27,1.2,.53,.13,.19,ash)
  }
  end.cyl(0,6.78,.08,.87,.87,.17,iron,22,0,pi/2)
  f.box(0,9.56,-6.39,9,.97,2.41,ash)
  for(const k of sides)for(let j=0;j<4;j++)
    f.box(0,9.41+j*.162,-6.39+k*1.21,8.81,.078,.14,iron)
  pitch(f,0,10.06,-6.39,9.41,2.97,.65,slate,brick)
  range(15404.82,3579.49,15393.06,3577.12,7.11,3.68,2.08,'shed',brick)
  wall(-15410,-3576,-15388,-3571,1.51,lime)
}

function meetingHouseLane(){
  // NHLE 1213452, early C18 Congregational Meeting House:
  // gable to the lane, cross windows on the right and rear outshut.
  // C20 entrance replaced here by timber leaves. No.32D NHLE
  // 1213525 on the south. The dispensary is labelled on the OS.
  const f=run(-15500.16,-3135.74,-15490.96,-3136.43)
  const d=14.01
  f.box(0,1.79,-d/2,f.w,5.69,d,lime)
  f.block(0,-d/2,f.w,d)
  pitch(face(f,0,-d/2,pi/2),0,4.64,0,d,f.w,3.61,grey,lime)
  door(f,0,1.64,2.67,oak)
  f.box(0,5.17,.082,1.33,1.57,.191,oak)
  f.box(0,6.03,.112,1.83,.22,.29,oak)
  const side=face(f,f.w/2,-d/2,pi/2)
  for(const x of [-3.31,3.31]){
    opening(side,x,2.42,1.91,2.34,2,2,oak)
    side.box(x,3.72,.099,2.38,.19,.217,oak)
  }
  range(15492.35,3154.73,15501.02,3154.08,3.69,2.63,1.28,'loft')
  range(15515.98,3125.78,15528.56,3120.57,5.76,5.34,2.74,'house')
  range(15532.49,3128.07,15520.16,3133.92,6.08,5.87,2.71,'house',ash)
  range(15519.93,3134.01,15508.38,3136.09,6.21,5.49,2.82,'cottages')
  range(15490.41,3136.59,15478.17,3137.58,10.15,5.43,3.24,'loft')
  range(15478.08,3137.58,15466.18,3138.38,6.61,5.21,2.64,'cottages')
  range(15467.61,3128.91,15487.43,3127.97,7.23,5.26,2.69,'cottages')
  range(15488.02,3127.74,15500.81,3127.16,6.78,4.67,2.12,'loft')
  range(15476.38,3109.58,15516.8,3108.28,6.41,4.51,2.36,'loft')
  range(15540.31,3102.61,15532.65,3106.61,5.72,4.76,2.19,'loft')
  // Former Primitive Methodist buildings behind 40 Corn Street.
  // My Primitive Methodists, Witney (Hill, 2017): schoolroom and
  // vestry from 1869. Plot division and recess from OS XXXI.8.
  // Room assignment and door positions uncertain. The eastern
  // house beyond the recess meets Meeting House Lane.
  const school=run(-15570.97,-3103.48,-15563.69,-3103.84)
  shell(school,5.82,5.55,2.33,lime,slate)
  for(const x of [-2.24,2.24]){
    opening(school,x,2.28,1.31,2.22,2,3)
    arch(school,x,3.37,.71,.52,.136,.134,ash)
  }
  door(school,0,1.21,2.43,oak)
  path([[-15567.33,-3103.48],[-15563.91,-3098.47],[-15563.36,-3084.31]],1.49)
  wall(-15547,-3120,-15552,-3162,1.67,lime)
  wall(-15552,-3162,-15558,-3212,1.64,lime)
  wall(-15558,-3212,-15477,-3220,1.57,lime)
  wall(-15476,-3205,-15477,-3164,1.44,lime)
  path([[-15535,-3122],[-15544,-3121],[-15575,-3122]],2.32)
}

function courts(){
  // Gloucester Place returns and work yards behind the fire station.
  range(15389.07,3624.18,15372.04,3621.54,7.28,5.39,2.36,'cottages')
  range(15381.32,3638.34,15366.9,3635.68,4.35,3.52,1.88)
  range(15357.73,3645.65,15344.65,3643.35,5.63,4.64,2.32,'loft')
  range(15362.16,3623.1,15351.53,3620.05,7.02,5.04,2.34,'house')
  range(15324.04,3615.71,15320.75,3614.64,3.29,2.79,1.51)
  range(15374.37,3593.45,15388.03,3596.09,4.94,3.57,1.84)
  range(15360.54,3590.66,15374.29,3593.41,5.04,4.67,2.16,'loft')
  // Rear plots between the chapels and the open field.
  range(15407.26,3470.37,15389.41,3465.73,7.89,5.16,2.72,'cottages')
  range(15427.28,3471.56,15412.61,3467.76,11.54,4.73,3.42,'loft')
  range(15423.56,3449.72,15403.51,3445.46,6.77,4.44,2.33,'loft')
  range(15446.01,3427.39,15428.69,3423.73,6.64,4.12,2.43)
  range(15449.62,3437.71,15441.77,3436.72,4.81,2.95,1.98)
  range(15415.31,3379.48,15403.4,3376.68,4.26,3.79,1.94)
  range(15472.52,3366.84,15462.91,3364.45,5.21,3.12,1.83)
  range(15458.49,3314.76,15446.03,3306.19,4.08,3.15,1.69)
  range(15509.47,3327.36,15517.23,3312.12,7.76,4.81,2.86,'loft')
  range(15474.71,3321.77,15497.89,3334.03,6.53,4.05,2.31)
  range(15471.03,3252.65,15454.21,3249.91,6.81,4.32,2.55,'loft')
  range(15536.47,3216.64,15521.09,3218.51,9.21,5.43,2.63,'house')
  range(15518.77,3218.82,15490.67,3221.19,4.63,3.17,1.89)
  for(const [a,b,A,B,h] of [
    [15331,3649,15339,3610,1.71],[15337,3622,15301,3616,1.58],
    [15358,3611,15347,3645,1.48],[15335,3635,15305,3630,1.51],
    [15385,3572,15349,3561,1.38],[15350,3565,15359,3528,1.24],
    [15403,3538,15361,3529,1.51],[15404,3537,15412,3490,1.22],
    [15409,3490,15391,3486,1.54],[15429,3473,15446,3418,1.28],
    [15445,3418,15408,3411,1.54],[15423,3374,15441,3326,1.33],
    [15458,3310,15465,3297,1.36],[15510,3328,15526,3297,1.48],
    [15526,3297,15478,3273,1.26],[15477,3273,15455,3263,1.61],
    [15531,3284,15537,3258,1.44],[15537,3258,15474,3247,1.29]
  ])wall(-a,-b,-A,-B,h,lime)
  for(const points of [
    [[-15406,-3442],[-15430,-3446],[-15452,-3451]],
    [[-15394,-3457],[-15411,-3461],[-15427,-3466]],
    [[-15447,-3229],[-15483,-3228],[-15521,-3223]],
    [[-15336,-3626],[-15342,-3606]],
    [[-15381,-3597],[-15388,-3571],[-15398,-3551]]
  ])path(points,2.21,gravel)
}

function plots(g){
  parcel([[-15503,-3578],[-15386,-3556],[-15404,-3538],[-15513,-3559]],pasture)
  parcel([[-15531,-3540],[-15408,-3521],[-15420,-3483],[-15442,-3431],[-15573,-3458]],pasture)
  parcel([[-15592,-3393],[-15464,-3364],[-15473,-3329]],lawn)
  parcel([[-15606,-3206],[-15559,-3212],[-15552,-3124],[-15602,-3123]],lawn)
  for(const [x,z,h] of [[15487,3569,11],[15380,3548,6],[15381,3535,5],
    [15557,3379,6],[15536,3373,7],[15491,3363,5],[15502,3347,6],
    [15478,3339,5],[15461,3330,7],[15493,3445,6],[15485,3440,5],
    [15487,3389,7],[15472,3382,8],[15460,3384,6],[15568,3208,5],
    [15578,3132,5],[15591,3131,6],[15601,3132,5],[15606,3138,4]])
    tree(g,-x,-z,h,x)
  // SP3509N, orchard 77. Complete the western end and interpolate
  // between the sparse fruit symbols, north of the Puck Lane bend.
  for(const [a,b] of [
    [-15576,-3389],[-15566,-3384],[-15546,-3375],[-15526,-3369],
    [-15514,-3365],[-15502,-3361],[-15482,-3357],[-15486,-3347],
    [-15467,-3344],[-15467,-3334]
  ])broadleaf(g,a,b,4.9+.69*Math.cos(a),true)

  // Scattered boundary trees inferred from the enclosures behind
  // Gloucester Place, along Puck Lane and above Meeting House Lane.
  // Leave 83 and the large western field (63) open.
  for(const [a,b,h] of [
    [-15482,-3647,6],[-15475,-3644,5],[-15453,-3640,5],
    [-15498,-3599,6],[-15502,-3591,7],[-15497,-3579,5],
    [-15504,-3555,7],[-15489,-3553,5],[-15475,-3551,6],
    [-15445,-3544,7],[-15435,-3543,5],
    [-15542,-3516,6],[-15550,-3503,8],[-15566,-3473,5],
    [-15571,-3461,6],[-15586,-3429,7],[-15584,-3416,6],
    [-15548,-3460,6],[-15536,-3457,5],[-15478,-3447,7],
    [-15451,-3439,5],[-15440,-3400,6],[-15443,-3388,5],
    [-15557,-3206,5],[-15550,-3207,6],[-15521,-3211,7],
    [-15507,-3212,5],[-15483,-3215,6],[-15480,-3181,6],
    [-15559,-3153,5],[-15583,-3131,5],[-15598,-3131,4]
  ])broadleaf(g,a,b,h)
  path([[-15535,-3543],[-15586,-3541],[-15636,-3530],[-15718,-3549]],1.61)
  path([[-15581,-3457],[-15534,-3448],[-15450,-3430]],1.42)
  path([[-15638,-3417],[-15605,-3481],[-15581,-3539]],1.41)
  for(let j=0;j<8;j++){
    const x=-15594+j*4.41
    path([[x,-3198],[x+3,-3164],[x+4.3,-3144]],3.32,
      {colour:['#776645','#6c7c42','#8d7955'][j%3],height:.18})
  }
}

export function witneyBacks(g){
  station()
  meetingHouseLane()
  courts()
  plots(g)
}
