import {Color} from 'three'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {retain} from '../../core/placement.js'
import {sides,gradedSill} from '../../architecture/range.js'

// POX0101602 (1907), taken square to the end house. Two curtained plates
// flank a narrower panel, with an open iron grille below. The windows
// above have flower boxes. No readable trade name on this end of the inn.
const oak='#53372c',black='#302c27',cream='#e7ddc4'
const sill=profile(0,0).projection(.085).ovolo(.036,.037).fillet(.041).weather(.11,.018).points
export function cornerLights(f){
  const frame=retain(f,'saloon'),sillLevel=gradedSill(f,0,1.23,.17)
  f.door({id:'saloon',width:1.02,height:2.396-sillLevel,sill:sillLevel,kind:'panelled',paint:oak,trim:black,
    fanlight:'square',fanHeight:.46})
  f.box(0,sillLevel-.182,.092,1.239,.36,.327,'#b6a185')
  for(const k of sides){
    const x=k*1.393
    f.opening({id:k<0?'saloon-left':'saloon-right',kind:'fixed',x,y:1.583,width:1.304,height:2.396,
      lights:1,rows:1,trim:oak,sill:black,glass:'#403b35'})
    for(const [y,h] of [[.979,1.085],[2.496,.453]]){
      frame.box(x,y,-.025,1.196,h,.033,'#52463b')
      for(let j=-5;j<=5;j++)frame.cyl(x+j*.106,y,-.012,.045,.048,h,'#685746',6)
    }
    f.box(x,1.604,-.024,1.209,.176,.045,'#d4c4a7')
    for(const y of [1.499,1.705,2.269])f.box(x,y,.021,1.275,.054,.09,oak)
    f.box(x,sillLevel-.069,.044,1.399,.37,.147,black)
    for(let i=-5;i<=5;i++)frame.box(x+i*.105,(.33+sillLevel)/2,.128,.027,.33-sillLevel,.057,black)
    for(const u of [.686,2.192]){
      frame.box(k*u,1.261,.074,.193,3.49,.208,black)
      for(const y of [.271,2.778])f.box(k*u,y,.106,.263,.176,.268,oak)
    }
    const centre=k<0?-.98:1.04
    f.box(centre,4.045,.189,1.2,.197,.326,'#534238')
    for(const j of sides)frame.beam(centre+j*.419,3.68,.02,centre+j*.419,3.944,.309,.045,black)
    for(let i=0;i<9;i++){
      const a=centre+(i-4)*.128,h=.093+.052*(i%3)
      frame.ball(a,4.111+h*.47,.221,.104,h,.117,i%2?'#485631':'#354225')
      if(i%3!==1)frame.ball(a,4.128+h*1.24,.249,.057,.061,.057,i%2?'#ac5042':'#dfcfb5')
    }
  }
  for(const k of sides)course(f,new Color(black),[[k*1.393-.733,.33,.111],[k*1.393+.733,.33,.111]],sill)
  course(f,new Color(black),[[-2.332,2.906,.111],[2.332,2.906,.111]],sill)
  f.box(0,3.075,.071,4.69,.241,.209,oak)
  // Three sash boxes on one sill. The side lights are only one pane wide.
  for(const k of [-1,0,1])f.opening({id:k?'middle-'+k:'middle',x:k*.754,y:8.03,
    kind:'sash',width:k?.392:.924,height:1.73,lights:k?1:2,rows:4,trim:cream,sill:cream})
}

// Frith & Co, 1907 (Oxford History, 17–18 High). Three large sashes
// left of the entrance. The set to its right follows the square bay.
// Joinery sections and finish beneath the canopy inferred.
export function diningLights(f,x,w,n,id){
  const pitch=(w-.24)/n
  f.box(x,.057,.038,w,1.139,.158,oak)
  for(let j=0;j<n;j++){
    const u=x+pitch*(j-(n-1)/2)
    f.opening({id:id+'-'+j,kind:'sash',x:u,y:1.701,width:pitch-.156,height:2.078,
      lights:3,rows:4,trim:cream,sill:oak,glass:'#424743'})
    f.box(u,.342,.124,pitch-.184,.353,.047,black)
    f.box(u,.342,.149,pitch-.315,.227,.029,oak)
  }
  for(let j=0;j<=n;j++){
    const u=x+(j-n/2)*pitch
    f.box(u,1.489,.088,.118,3.18,.254,black)
    for(const y of [.268,2.746])f.box(u,y,.146,.168,.14,.252,oak)
  }
  course(f,new Color(oak),[[x-w/2,.544,.123],[x+w/2,.544,.123]],sill)
  f.box(x,2.948,.092,w,.27,.263,oak)
}
