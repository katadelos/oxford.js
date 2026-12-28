import {face,sides} from '../../architecture/range.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {caseMoulding} from '../../architecture/shopJoinery.js'
import {retain} from '../../core/placement.js'

// Heritage Statement p.23. Six lights in the gallery, upper three
// opening together. The rebate dimensions and fastener are inferred.
export function marketLight(f,spec){
  f.opening(spec,({x,y,width:w,height:h,trim,lights,rows})=>{
    const low=y-h/2,high=y+h/2,rail=high-h*.396
    const l=x-w/2,r=x+w/2
    const bars=retain(f,'market-light')
    clearPane(face(f,0,.056),x,y,w,h)
    for(const k of sides){
      f.box(x+k*(w/2-.032),y,-.078,.066,h,.15,trim)
      f.box(x,y+k*(h/2-.032),-.078,w,.066,.15,trim)
    }
    for(let i=1;i<lights;i++){
      const u=l+i*w/lights
      bars.box(u,y,-.074,.031,h-.106,.064,trim)
      bars.box(u,y,-.04,.016,h-.106,.024,{ornament:trim})
    }
    const mould=caseMoulding(f),path=[[l,0],[r,0]]
    mould(trim,path,[[low-.028,-.15],[low-.028,.051],[low,.059],[low+.024,.018]])
    if(rows===1)return
    f.box(x,rail,-.079,w,.066,.139,trim)
    mould(trim,path,[[rail-.036,-.022],[rail-.031,.014],[rail-.017,.021],[rail+.008,-.009]])
    // Separate planted top sash, with the thumb catch on the inside.
    for(const k of sides){
      bars.box(x+k*(w/2-.078),(high+rail)/2,-.045,.036,high-rail-.068,.063,trim)
      f.box(x, k>0?high-.079:rail+.052,-.045,w-.13,.036,.063,trim)
      f.box(x+k*w*.29,high-.061,-.006,.112,.035,.022,{ornament:'#695b41'})
    }
    f.box(x,rail+.034,-.157,.089,.044,.036,{ornament:'#af8742'})
    f.box(x+.026,rail+.07,-.177,.031,.107,.022,{ornament:'#e0b565'},0,-.63)
  })
}
