// Representative clear-sky solar altitude (degrees), direct normal and
// diffuse horizontal illuminance (lux), and pre-exposure per cd/m².
// Interpolate the orders of magnitude at twilight in stops. The last
// column keeps the lighting buffers in range before the eye adapts.
const daylight=[
  [-12,0,.001,.40],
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

export function illuminance(out,altitude,sky){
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
  const rise=Math.max(0,Math.min(1,(-altitude-5)/5))
  const moon=.20*up**.6*rise
  out.direct=(direct+moon)*sky.beam
  out.diffuse=(diffuse+.14*moon*up)*sky.fill
  // Overcast days lose most of the direct beam. Compensate for the
  // reduced dynamic range smoothly before the display's local meter.
  const day=Math.max(0,Math.min(1,altitude/16))
  const transmission=.73*sky.beam+.27*sky.fill
  out.gain=c*(z/c)**t*transmission**(-.61*day)
}
