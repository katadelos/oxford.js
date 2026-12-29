import {gridHeight,rangeCells} from '../src/landscape/heightGrid.js'

// Node construction samples the same graded values as the originating
// survey. Keep their global indices so the cut has no independent datum.
export class OutsideSurvey extends Error {}
let patch
export function useGround(ground){patch=ground}
function sampleHeight(i,j){
  const {left,top,width,rows,values}=patch
  const x=i-left,z=j-top
  if(x<0||x>=width||z<0||z>=rows)throw new OutsideSurvey('Unit beyond recorded ground at '+i+','+j)
  return values[z*width+x]/256-32
}
export function heightAt(x,z){return gridHeight(x,z,sampleHeight)}
export function surveyPoint(x,z){return [x,z,heightAt(x,z)]}

export function groundRange({center,radius}){
  const [start,end,top,bottom]=rangeCells(center,radius)
  let low=Infinity,high=-Infinity
  for(let j=top;j<=bottom;j++)for(let i=start;i<=end;i++){
    const h=sampleHeight(i,j)
    if(h<low)low=h
    if(h>high)high=h
  }
  return [low,high]
}

// The shared scene API can also lay paving and read the complete survey.
// Neither operation is valid against a local cut.
export function ground(){throw Error('Paving requires the city survey')}
export function surveyGrid(){throw Error('A construction unit has no complete survey')}
