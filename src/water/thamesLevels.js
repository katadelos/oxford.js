const clamp=t=>Math.max(0,Math.min(1,t))
// EA 1 m returns at Osney, 56.14 m south of the bridge. Hold the
// pool through East Street. The intervening river gradients are inferred.
export const osneyPool=56.14-64
export const thames=z=>-7.112+(osneyPool+7.112)*clamp((z+80)/281)
  +(-9.14-osneyPool)*clamp((z-436)/419)

// Tumbling Bay, OS Osney plots 19 and 27. Hold the upper pool level
// with the Thames at the ferry. EA 1 m DTM gives a 0.65 m difference
// across the lasher. The absolute level follows the simulated Thames.
export const bayHead=thames(-58),bayTail=bayHead-.65
