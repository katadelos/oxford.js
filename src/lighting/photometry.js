// Representative clear-sky solar altitude (degrees), direct normal and
// diffuse horizontal illuminance (lux), and pre-exposure per cd/m².
// Interpolate the orders of magnitude at twilight in stops. The last
// column keeps the lighting buffers in range before the eye adapts.
const daylight=[
  [-12,0,.001,.55],
  [-9,0,.14,.22],
  [-6,0,3.4,.062],
  [-5,0,8,.036],
  [-2,0,95,.0046],
  [0,320,400,.0013],
  [3,5600,2200,.00028],
  [7,15200,5900,.00012],
  [22,51800,17500,.000054],
  [45,74200,23400,.000044],
  [61,81500,26400,.000042]
]

export function luminance(c){
  return .2126*c.r+.7152*c.g+.0722*c.b
}

// Approximate horizontal candlepower of the two mantle sizes, carbon
// arc and open flame. Convert once to RGB intensity / pi for Lambertian
// receivers. The compiler uses all four lamp words for reflected light.
export function lampTable(gpu){
  const vec=gpu?'vec3f':'vec3'
  const table=[[35,.61,.28],[60,.66,.34],[1200,.91,.76],[15,.36,.08]]
  const entries=table.map(([cd,g,b])=>{
    const scale=cd/(Math.PI*luminance({r:1,g,b}))
    return vec+'('+[1,g,b].map(c=>(c*scale).toFixed(6)).join(',')+')'
  })
  const type=gpu?'const candlepower=array<vec3f,4>':'const vec3 candlepower[4]=vec3[4]'
  // Effective source radius, transmission, upward and downward response.
  const optics=[[.045,1,.16,1],[.082,.86,.036,1.13],[.155,.78,.68,1],[.105,.88,.025,1.76]]
  const shade=gpu?'const lampOptics=array<vec4f,4>':'const vec4 lampOptics[4]=vec4[4]'
  const values=optics.map(row=>(gpu?'vec4f':'vec4')+'('+row.map(x=>x.toFixed(4)).join(',')+')')
  return type+'('+entries.join(',')+');\n'+shade+'('+values.join(',')+');\n'
}

export function illuminance(out,altitude,sky,night){
  let i=1
  while(i<daylight.length-1&&altitude>daylight[i][0])i++
  const [low,a,b,c]=daylight[i-1],[high,x,y,z]=daylight[i]
  const t=Math.max(0,Math.min(1,(altitude-low)/(high-low)))
  const direct=a?a*(x/a)**t:x*t
  const diffuse=b*(y/b)**t
  // The full Moon is opposite the Sun. At 34° the horizontal component
  // plus scattered moonlight is ~0.09 lux (Kyba, Mohar & Posch, 2017,
  // doi:10.1093/astrogeo/atx025). The last twilight knot includes the
  // natural night sky. A single shadow map changes direction at dusk.
  const up=Math.max(0,Math.sin(-altitude*Math.PI/180))
  const moon=.20*up**.6*night
  out.direct=(direct+moon)*sky.beam
  out.diffuse=(diffuse+.14*moon*up)*sky.fill
  // Compensate for a closed cloud deck under sun or moon. In the
  // eight-bit scene a shaded road can otherwise round down to black
  // before it reaches the display meter.
  const day=Math.max(0,Math.min(1,altitude/16))
  const transmission=.73*sky.beam+.27*sky.fill
  out.gain=c*(z/c)**t*transmission**(-.61*(day+night))
}
