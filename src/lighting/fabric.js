import {repeats} from './surfaceCuts.js'

// Shared response of the dry substrate, before deposits or surface water.
// Approximate perceptual roughness, capillary uptake, slope amplitude and
// erosion susceptibility. Keep the constants in shader source so a known
// bond can be folded away without a lookup table or additional sampler.
const fabric={
  Ashlar:[.74,.62,.89,.68],
  Brick:[.82,.82,.82,.45],
  Rubble:[.86,.69,.88,.78],
  Flint:[.52,.12,.52,.18],
  Render:[.81,.78,.77,.92],
  Paint:[.43,.16,.42,.58],
  Timber:[.63,.72,.74,.56],
  Iron:[.49,.04,.43,.38],
  // Weathered cleft slate scatters grazing reflections across the
  // course. Reserve the tight highlight for a wet film.
  Slate:[.69,.09,.64,.24],
  Brass:[.33,.02,.14,.14],
  Buffed:[.22,.02,.078,.046],
  Leather:[.49,.21,.52,.058],
  Linen:[.87,.72,.57,.037],
  Ceramic:[.22,.043,.118,.019],
  Lead:[.49,.04,.43,.21],
  Tile:[.75,.59,.57,.59],
  Paving:[.76,.55,.35,.62]
}

export function fabricConstants(wgsl=false){
  const dry=Object.entries(fabric).map(([name,response])=>wgsl
    ?'const dry'+name+'=vec4f('+response+');\n'
    :'const vec4 dry'+name+'=vec4('+response+');\n').join('')
  // xy in cycles/metre, z is the array layer on both renderers.
  const layers=Object.entries(repeats)
  const base=(wgsl?'const pigmentBase=':'const int pigmentBase=')+(layers.length+1)+';\n'
  return dry+base+layers.map(([name,[x,y]],i)=>
    (wgsl?'const layer'+name+'=vec3f(':'const vec3 layer'+name+'=vec3(')+
    [1/x,1/y,i+1+'.0']+');\n').join('')
}
