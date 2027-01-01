// Handling estimates, not factory specifications. The drawings supply the
// wheel and transmission dimensions. The mass includes fuel and coachwork,
// followed by peak crank torque (Nm), brake deceleration empty (m/s²),
// flywheel response (seconds), steering lock (radians) and cooling factor.
const motors=new Map([
  ['Morris Oxford',          [565, 58,3.35,.22,.57,1.04]],
  ['Arrol-Johnston 15.9',   [1120,114,3.10,.32,.54,1.05]],
  ['Belsize 10/12',          [795, 74,3.18,.25,.60,1.02]],
  ['Daimler 38',            [1660,242,3.50,.42,.56,1.10]],
  ['De Dion-Bouton Type K1', [440, 43,2.46,.48,.62, .83]],
  ['Ford Model T',           [615, 90,2.85,.26,.55, .96]],
  ['Humber Humberette',      [335, 37,2.97,.17,.61, .89]],
  ['Hupmobile Model 20',     [595, 84,2.95,.28,.58, .96]],
  ['Renault AG1',            [925, 70,2.82,.36,.60, .92]],
  ['Rolls-Royce 40/50',     [1930,327,3.64,.46,.52,1.17]],
  ['Singer Ten',             [540, 54,3.24,.20,.59,1.00]],
  ['Standard S Rhyl',        [680, 70,3.08,.26,.60, .98]],
  ['Wolseley 16/20',        [1230,147,3.32,.33,.56,1.06]]
])

export function motorData({make,radius,drive,width,wheelbase,track},passengers=0){
  const [mass,torque,brake,inertia,lock,cooling]=motors.get(make)
  return {mass,load:74*(1+passengers),torque,brake,inertia,lock,cooling,
    radius,width,wheelbase,track,ford:make==='Ford Model T',...drive}
}
