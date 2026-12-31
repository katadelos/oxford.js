import {yards} from './ashmoleanYards.js'
import {placed} from '../core/placement.js'
import {forecourt} from './ashmoleanCourt.js'
import {front,origin,bearing,museumDatum} from './ashmoleanLevels.js'
import {northGalleries} from './ashmoleanNorth.js'
import {galleries} from './ashmoleanGalleries.js'
import {portico} from './ashmoleanPortico.js'
import {pavilion} from './ashmoleanTaylor.js'

// 1898 OS 25-inch plan (Pusey Lane heritage report, Worlledge, Dec 2022,
// p.11). Cockerell's connected ranges of 1841–45 and Wilkinson Moore's
// 1892–95 galleries. Keep the west yard before the 1900 studio replacement,
// 1908 Egyptian gallery and 1939–40 Beaumont extension. No 1930s Taylor wing.
// NHLE 1047111 distinguishes Box Ground walls, Portland orders, terra cotta
// and a Permian sandstone plinth. Colour of weathered stone is an estimate.
// Surviving plan registered to the north OS inset and Earth L20. The EA 1m
// section along Beaumont gives 20–21 / 16–17 / 20–21m to the three ridges.
export function ashmolean(s){
  const p=s.level(...origin)
  const f=placed(p,...origin,bearing,museumDatum()-p.datum)
  const gallery=placed(f,0,front,0,0)
  galleries(gallery)
  portico(gallery)
  forecourt(f)
  northGalleries(f)
  yards(s,f)
  for(const k of [-1,1])pavilion(f,k)
}
