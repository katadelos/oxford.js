// Oriel before the incorporation of St Mary Hall. Footprints from the
// 25-inch plan, roof envelopes from EA surface minus terrain heights.
export function oriel(ground) {
  let s
  const wall='#b8a586',dress='#d4c5a8',pale='#e1d5b7',pane='#394144',lead='#666567',oak='#523a29',dark='#776950',gold='#bc944d'
  const D=[-1,1]
  function face(x,z,q){
    const a=q,c=Math.cos(a),d=Math.sin(a)
    const X=(u,f)=>x+c*u+d*f,Z=(u,f)=>z-d*u+c*f
    function b(u,y,f,w,h,l,col,pitch=0){s.box(X(u,f),y,Z(u,f),w,h,l,col,a,0,pitch)}
    function line(u,y,v,h,f,r,col){s.beam(X(u,f),y,Z(u,f),X(v,f),h,Z(v,f),r,col)}
    function finial(u,y,f,r){
      s.cyl(X(u,f),y+.22,Z(u,f),r,r,.47,dress,8)
      s.cyl(X(u,f),y+.88,Z(u,f),.031,r,.94,pale,8)
      s.ball(X(u,f),y+1.38,Z(u,f),r*.43,r*.43,r*.43,dark)
    }
    function opening(u,y,w,h,n,f=0){
      b(u,y,f+.071,w+.29,h+.26,.17,dress)
      b(u,y,f+.17,w,h,.12,pane)
      for(let i=1;i<n;i++)b(u-w/2+w*i/n,y,f+.25,.107,h,.148,dress)
      b(u,y+h*.11,f+.248,w,.116,.153,dress)
      b(u,y-h/2-.135,f+.14,w+.49,.146,.39,pale)
      for(const t of D)b(u+t*(w/2+.17),y+h/2-.07,f+.15,.126,.54,.31,pale)
      b(u,y+h/2+.16,f+.149,w+.6,.122,.34,pale)
    }
    function crest(u,y,w){
      b(u,y+.77,0,w,1.54,.47,wall)
      s.gable(X(u,0),y+1.54,Z(u,0),.47,1.12,w,wall,a+Math.PI/2)
      for(const t of D)line(u+t*w/2,y+1.54,u,y+2.66,.21,.181,dress)
      opening(u,y+1.04,w*.35,1.25,2,.23)
      finial(u,y+2.58,0,.178)
    }
    function arch(u,y,r,f){
      for(let i=0;i<18;i++){
        const t=i*Math.PI/18,t2=t+Math.PI/18
        line(u+r*Math.cos(t),y+r*Math.sin(t),u+r*Math.cos(t2),y+r*Math.sin(t2),f,.281,pale)
      }
      for(let t of D)b(u+t*r,y/2,f,.32,y,.34,pale)
    }
    return {b,line,finial,opening,crest,arch,X,Z}
  }
  // Independent surveyed ridge lines. The walls of the two courts
  // change bearing at the cross range and at the Merton Street return.
  function frame(x,z,X,Z,depth){
    const a=Math.atan2(z-Z,X-x),width=Math.hypot(X-x,Z-z)
    x=(x+X)/2
    z=(z+Z)/2
    s=ground.level(x,z)
    const centre=face(x,z,a)
    const side=t=>face(centre.X(0,t*depth/2),centre.Z(0,t*depth/2),a+(t<0?Math.PI:0))
    s.footprint(x,z,width,depth,a)
    return {x,z,a,width,centre,side}
  }
  function range(x0,z0,X,Z,depth,h,r,n,style='gables'){
    const {x,z,a,width,centre,side}=frame(x0,z0,X,Z,depth)
    s.box(x,h/2-.68,z,width,h+1.36,depth,wall,a)
    s.obstacle(x,z,width,depth,a)
    for(const t of D){
      const f=side(t)
      f.b(0,h+r*.5,-depth/4,width,.24,Math.hypot(depth/2,r)+.27,lead,Math.atan(2*r/depth))
      for(let y of [.47,3.89,h-.28])f.b(0,y,.04,width,.21,.31,dress)
      for(let i=0;i<n;i++){
        const u=width*((i+.5)/n-.5),bay=width/n
        if(style==='hall'){
          f.opening(u,6.84,bay*.56,5.28,3)
          f.b(u-bay/2+.21,4.81,.19,.66,9.62,.65,wall)
          for(let j of [3.68,8.46])f.b(u-bay/2+.21,j,.23,.78,.24,.78,pale)
        }else if(style==='library'){
          f.opening(u,2.37,bay*.45,2.34,3)
          f.opening(u,8.15,bay*.47,5.2,3)
          f.b(u-bay/2+.31,6.22,.145,.64,12.34,.51,dress)
          f.b(u-bay/2+.31,11.93,.25,.93,.46,.66,pale)
        }else{
          for(let y=2.24;y<h-1;y+=3.69)f.opening(u,y,Math.min(2.52,bay*.54),2.06,3)
          if(style==='gables')f.crest(u,h-.18,bay*.87)
          if(i%2===0&&t===1){
            f.b(u,h+r-.13,-depth/2,1.18,3.44,.84,wall)
            f.b(u,h+r+1.57,-depth/2,1.41,.29,1.1,dress)
          }
        }
      }
    }
    for(const t of D){
      const end=t*(width-.21)/2
      s.gable(centre.X(end,0),h,centre.Z(end,0),.22,r,depth,wall,a)
    }
  }
  function gateway(x,z,X,Z,depth,h,radius,spring){
    const {a,width,centre,side}=frame(x,z,X,Z,depth)
    const shoulder=width/2-radius
    centre.b(0,(h+spring+radius)/2,0,width,h-spring-radius,depth,wall)
    for(const t of D){
      const u=t*(radius+shoulder/2)
      centre.b(u,(spring+radius)/2-.61,0,shoulder,spring+radius+1.22,depth,wall)
      s.obstacle(centre.X(u,0),centre.Z(u,0),shoulder,depth,a)
    }
    for(let i=0;i<18;i++){
      const u=radius*Math.cos(Math.PI*i/18),v=radius*Math.cos(Math.PI*(i+1)/18)
      const dy=radius*(1-Math.sin(Math.PI*(i+.5)/18))
      centre.b((u+v)/2,spring+radius-dy/2,0,u-v+.013,dy+.02,depth,wall)
    }
    return {centre,side}
  }
  // Front Quadrangle. The west gate opens towards the hall steps.
  range(598.79,361.03,598.43,383.62,7.83,9.03,3.33,5)
  range(598.21,391.62,597.66,411.23,7.79,9.03,3.33,4)
  range(601.64,405.95,637.14,404.07,7.76,9.29,3.52,8)
  range(635.19,399.31,644.95,398.13,10.59,9.33,3.19,2)
  range(640.39,361.74,640.79,393.45,10.04,10.89,3.48,6,'hall')
  // Chapel faces east on the splayed end of Magpie Lane. The shallow
  // roof behind the hall stops short of the 1920 kitchen extension.
  range(644.86,396.53,658.59,394.61,7.98,10.91,4.11,3,'hall')
  const east=face(658.59,394.61,Math.atan2(1.92,13.73)+Math.PI/2)
  east.opening(0,6.72,4.38,5.86,5)
  for(const t of D){
    east.b(t*3.49,5.23,.13,.69,10.46,.43,dress)
    east.b(t*3.49,10.53,.15,.78,.22,.51,pale)
    east.line(t*3.94,10.91,0,15.02,.06,.25,dress)
  }
  range(649.32,375.3,650.16,392.31,7.99,3.58,1.23,4,'plain')
  range(653.24,375.17,656.98,391.75,2.66,3.39,1.47,4,'plain')
  range(602.25,367.82,625.17,367.72,7.62,9.18,3.72,6)
  range(627.66,367.72,635.97,367.62,7.68,9.18,3.72,2)
  const link=gateway(625.17,367.72,627.66,367.72,7.64,9.18,1.07,2.33)
  s.gable(626.415,9.18,367.72,2.53,3.72,7.64,wall)
  for(const t of D){
    const f=link.side(t)
    f.arch(0,2.33,1.07,.19)
    f.opening(0,6.28,1.64,2.32,3)
    f.crest(0,9.08,2.38)
    f.b(0,11.04,-1.91,2.58,.24,5.49,lead,.772)
  }
  // Second Quadrangle, including the detached small Magpie Lane return.
  range(602.17,334.38,599.42,361.66,6.73,8.29,2.62,5,'plain')
  range(613.24,363.39,620.46,363.38,2.91,9.51,2.37,2,'plain')
  range(636.31,340.77,637.57,364.33,11.71,10.22,3.06,5,'plain')
  range(630.88,339.81,637.59,339.57,3.21,8.85,2.15,2,'plain')
  range(638.26,324.89,640.73,336.48,5.88,4.12,1.52,3,'plain')
  range(603.48,321.08,630.67,319.78,10.64,12.83,3.24,7,'library')
  // Short service ranges behind the library and the east boundary wall.
  range(599.86,308.98,630.24,307.14,6.76,8.79,2.58,7,'plain')
  range(602.1,311.29,602.36,317.62,4.56,8.26,2.25,2,'plain')
  range(630.31,307.12,635.99,305.94,7.36,8.27,2.49,2,'plain')
  range(629.52,312.51,637.27,311.34,3.87,4.18,1.58,2,'plain')
  range(648.19,363.43,651.69,363.21,2.99,4.63,1.46,1,'plain')
  range(651.6,367.47,653.35,374.97,2.79,4.54,1.45,2,'plain')
  function enclosure(x,z,X,Z,h){
    const {a,width,centre}=frame(x,z,X,Z,.56)
    centre.b(0,h/2-.34,0,width,h+.68,.56,wall)
    centre.b(0,h+.07,0,width+.12,.17,.73,dress)
    s.obstacle(centre.X(0,0),centre.Z(0,0),width,.56,a)
  }
  enclosure(600.31,317.42,598.13,334.71,2.68)
  enclosure(630.74,325.01,636.31,324.61,2.58)
  enclosure(637.14,312.71,639.81,324.57,2.62)
  enclosure(643.45,336.33,648.08,354.61,2.21)
  enclosure(648.08,354.61,648.29,364.46,2.21)
  enclosure(651.56,364.36,652.12,367.53,2.21)
  enclosure(649.24,367.78,652.71,367.58,2.21)
  enclosure(649.24,367.78,649.83,375.36,2.21)
  s=ground
  for(const [x,z] of [[617.54,380.87],[617.66,392.15]]){
    const turf=face(x,z,.014)
    turf.b(0,.045,0,19.62,.17,7.76,'#637145')
    for(const t of D){
      turf.b(0,.119,t*3.91,19.79,.096,.134,dress)
      turf.b(t*9.84,.119,0,.13,.096,7.93,dress)
    }
  }
  s.box(617.76,.036,341.53,17.64,.17,28.63,'#728252',.027)
  // West gateway: projecting mullioned oriel, carved apron, battlements.
  const gate=gateway(598.43,383.62,598.21,391.62,8.03,14.34,2,2.53)
  for(const t of D){
    const f=gate.side(t)
    f.arch(0,2.53,2,.22)
    for(let i=-3;i<=3;i+=1.5)f.b(i,14.83,0,.79,.97,.55,dress)
    for(let y of [4.78,9.59,14.12])f.b(0,y,.1,8.77,.23,.57,pale)
    for(let i of D){
      f.b(i*3.85,7.3,.24,.67,14.67,.93,dress)
      f.finial(i*3.85,14.62,.24,.43)
      f.b(i*3.03,2,-.18,2.04,4,.62,wall)
    }
    for(let i=0;i<7;i++)f.b(0,5.09+i*.158,.11+i*.066,1.52+i*.48,.19,.46+i*.14,dress)
    f.b(0,7.68,.48,4.28,3.41,1.42,dress)
    f.opening(0,7.69,3.78,2.77,5,1.21)
    f.b(0,9.42,.52,4.74,.25,1.94,pale)
    f.opening(0,11.74,2.88,2.52,4)
    f.b(0,5.34,1.21,.91,.92,.2,gold)
    f.line(-.35,5.55,.28,5.12,1.34,.16,'#77342a')
  }
  for(let t of D){
    gate.centre.b(t*1.88,1.92,0,.16,3.84,3.16,oak)
    for(let y of [.5,2.96])gate.centre.b(t*1.77,y,0,.09,.145,3.09,lead)
    gate.centre.b(t*3.93,14.82,0,.43,.84,8.02,dress)
  }
  // East hall porch and canopied niches.
  s=ground.level(635.56,386.53)
  const porch=face(635.56,386.53,Math.atan2(-31.71,.4))
  porch.b(0,6.41,.83,6.61,12.98,1.94,dress)
  s.footprint(porch.X(0,.83),porch.Z(0,.83),6.61,1.94,Math.atan2(-31.71,.4))
  s.obstacle(porch.X(0,.83),porch.Z(0,.83),6.61,1.94,Math.atan2(-31.71,.4))
  for(let j=0;j<7;j++)porch.b(0,.11+j*.174,2.88-j*.17,5.78,.215,2.64-j*.32,wall)
  porch.b(0,2.93,1.8,3.32,3.66,.26,oak)
  porch.arch(0,4.11,1.78,2.04)
  for(let u of [-2.08,0,2.08]){
    porch.b(u,8.07,1.8,1.47,3.25,.25,dark)
    porch.b(u,7.85,2.19,.65,1.84,.56,pale)
    porch.b(u,8.99,2.19,.43,.5,.47,pale)
    porch.b(u,6.72,2.08,1.51,.37,.92,pale)
    for(let i of D)porch.line(u+i*.85,9.62,u,10.74,2.07,.25,pale)
    porch.finial(u,10.63,1.98,.22)
  }
}
