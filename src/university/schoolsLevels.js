import {datums} from '../architecture/geometry/datums.js'

// July 2026 level High Street view IbPNUMSankrpzFMewtFPmg and Earth
// elevation at 188°. The hall and end rooms share the head and sill,
// but the two blind courses belong only to the projecting rooms.
export const levels=datums({
  ground:0,landing:['ground',.462],sill:['ground',2.024],plinth:['sill',-.396],
  lowerTransom:['sill',1.516],lowerPanel:['lowerTransom',1.19],
  lowerHead:['lowerPanel',2.10],belt:['lowerHead',.079],upperSill:['belt',.251],
  upperPanel:['upperSill',1.13],upperTransom:['upperPanel',1.4],
  hallFirst:['sill',2.616],hallSecond:['belt',.001],hallThird:['hallSecond',2.14],
  head:['hallThird',2.11],frieze:['head',.401],cornice:['frieze',.172],
  screen:['cornice',1.127],eaves:['screen',.192],parapet:['eaves',1.035],
  coping:['eaves',1.376],ridge:['eaves',5.905],stackCap:['coping',5.736],
  spring:['landing',3.31],arch:['spring',1.185],porchBeam:['arch',.258],
  porchSill:['porchBeam',.747]
})
