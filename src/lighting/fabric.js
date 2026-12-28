import {repeats} from './surfaceCuts.js'

// Shared response of the dry substrate, before deposits or surface water.
// Approximate perceptual roughness, capillary uptake, slope amplitude and
// erosion susceptibility. Keep the constants in shader source so a known
// bond can be folded away without a lookup table or additional sampler.
const fabric={
  Ashlar:[.74,.62,.51,.68],
  Brick:[.82,.82,.39,.45],
  Rubble:[.86,.69,.67,.78],
  Flint:[.52,.12,.28,.18],
  Render:[.81,.78,.32,.92],
  Paint:[.43,.16,.066,.58],
  Timber:[.63,.72,.13,.56],
  Iron:[.49,.04,.08,.38],
  // Weathered cleft slate scatters grazing reflections across the
  // course. Reserve the tight highlight for a wet film.
  Slate:[.69,.09,.21,.24],
  Brass:[.33,.02,.04,.14],
  Lead:[.49,.04,.09,.21],
  Tile:[.75,.59,.25,.59],
  Paving:[.76,.55,.35,.62]
}

export function fabricConstants(wgsl=false){
  const dry=Object.entries(fabric).map(([name,response])=>wgsl
    ?'const dry'+name+'=vec4f('+response+');\n'
    :'const vec4 dry'+name+'=vec4('+response+');\n').join('')
  // xy in cycles/metre, z is the array layer on both renderers.
  return dry+Object.entries(repeats).map(([name,[x,y]],i)=>
    (wgsl?'const layer'+name+'=vec3f(':'const vec3 layer'+name+'=vec3(')+
    [1000/x,1000/y,i+1+'.0']+');\n').join('')
}
