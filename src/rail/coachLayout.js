// Oxford, 1912. Dean diagram C8 as built with offset gangways.
// gwrcoaches.org.uk/Clerestories2.shtml, C8 (1893), gives 52 ft × 8 ft 6,
// 44 ft wheelbase, five compartments, two lavatories and a three-bay saloon.
// The window groups, end connection and clerestory follow No. 2836 at
// Tyseley, July 1947 (HMRS AEL418, warwickshirerailways.com/gwr/gwrt2971.htm).
// Corridor-side openings, bay widths, fittings and this formation are inferred.
export const coachFloor=1.18, aisle=-.81
export const axleOffset=1.295
export const half=7.925, pitch=1.75, lav=.925
const first=-half+lav+pitch/2
export const bays=Array.from({length:8},(_,i)=>first+i*pitch+(i>=5?lav:0))
export const lavatoryZ=[-half+lav/2,bays[4]+(pitch+lav)/2]

export const zLookout=3.09375
function atLookout(x,z){
  return x< -1.045&&x>=-1.419&&Math.abs(z-zLookout)<.159
}

export const chocolate='#563229',ivory='#f6e6bc'
// R. Spratt, gwrcoaches.org.uk/Clerestories2.shtml, C8, E47 and D28.
// Model a mixed Dean set, with a composite and a guard at the van end.
// These are interpretations: E47's two compartments between saloons but
// only two lavatories, D28's five thirds and lookouts on the 52 ft
// underframe here, rather than its 56 ft, ten-foot-bogie original.
// Retain the offset corridor to the van end, clear of guard and luggage.
export function coachLayout(index,count,local){
  const brake=index===count-1,composite=index===count-2
  const firstClass=composite?bays.slice(2,4):[]
  const seats=brake?bays.slice(0,5):bays
  const doorZ=[bays[0],bays[brake?4:6]]
  const lake=local&&composite,body=lake?'#742734':chocolate
  function free(x,z,open=false,lavOpen=[],side=-1){
    if(brake&&atLookout(x,z))return true
    if(Math.abs(x)>1.045)return open&&x*side>0&&x*side<=1.7&&doorZ.some(door=>Math.abs(z-door)<.22)
    if(x<=-.565)return true
    if(x<=.47&&lavatoryZ.some((door,i)=>lavOpen[i]>.95&&Math.abs(z-door)<.18))return true
    if(brake&&x<=.82&&z>3.48&&z<3.78)return true
    return seats.some(bay=>Math.abs(z-bay)<(firstClass.includes(bay)?.17:.23))
  }
  return {brake,composite,firstClass,doorZ,bays:seats,free,body,
    upper:local?body:ivory,roof:lake?'#dedacf':local?'#a29a8f':'#bbb9b2'}
}
