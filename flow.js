const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),
slider=document.querySelector('#angle'),button=document.querySelector('button');
let w,h,lines,foil,clock=0,last=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function build(){
 w=canvas.clientWidth;h=canvas.clientHeight;
 const d=Math.min(devicePixelRatio,2);
 canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
 const mobile=w<=760,L=Math.min(mobile?w*.69:w*.35,620),cx=mobile?w*.49:w*.749,cy=h*(mobile?.71:.49),a=+slider.value*Math.PI/180;
 document.querySelector('output').textContent=slider.value+'°';
 // Symmetric NACA 0015 profile with a closed trailing edge.
 function thickness(t){return L*.75*(.2969*Math.sqrt(t)-.126*t-.3516*t*t+.2843*t**3-.1036*t**4)}
 function y(x,s,r){
  const u=(x-cx)/L+.5,t=Math.min(1,Math.max(0,u)),distance=Math.abs(t-u);
  const fade=Math.exp(-distance*distance*6-r/L*3);
  return cy+s*r+fade*((t-.5)*L*Math.tan(a)+s*(thickness(t)+Math.sin(Math.PI*t)*Math.sqrt(r*L)*.32));
 }
 foil=new Path2D();
 for(const s of [-1,1])for(let i=0;i<=400;i++){
  let x=cx+s*L*(.5-i/400);foil.lineTo(x,y(x,s,0))
 }
 foil.closePath();lines=[];
 for(const s of [-1,1])for(let i=0;i<55;i++){
  let r=3+(i*4+i*i*.14)*(mobile?.67:1),path=new Path2D();
  for(let x=-2;x<w+3;x+=2){
   const spread=Math.min(r*.72,L*.16);
   let sum=0;
   for(let j=-8;j<=8;j++)sum+=(9-Math.abs(j))*y(x+j*spread/8,s,r);
   path.lineTo(x,sum/81);
  }
  lines.push({path,color:s<0?(i<12?'#66ffdd':'#26cdfb'):'#36afff',alpha:.76*Math.exp(-r/(L*.35)),speed:75+65*Math.exp(-r/60)+12*Math.sin(i*42),phase:i*137.4})
 }
 draw()
}
function draw(){
 ctx.clearRect(0,0,w,h);
 for(const l of lines){
  ctx.strokeStyle=l.color;ctx.globalAlpha=l.alpha*.55;ctx.lineWidth=.85;ctx.setLineDash([]);ctx.stroke(l.path);
  ctx.globalAlpha=Math.min(1,l.alpha*2);ctx.lineWidth=1.6;ctx.setLineDash([22,99,4,60]);ctx.lineDashOffset=l.phase-clock*l.speed;ctx.stroke(l.path)
 }
 ctx.globalAlpha=1;ctx.setLineDash([]);ctx.fillStyle='#091f32';ctx.fill(foil);ctx.strokeStyle='#ccfff8';ctx.lineWidth=2;ctx.stroke(foil)
}
function frame(now){
 if(playing&&!document.hidden&&canvas.getBoundingClientRect().bottom>0&&now-last>30){
 clock+=Math.min(.08,(now-last)/1000);last=now;draw()
 }
 requestAnimationFrame(frame)
}
function label(){button.textContent=playing?'Ⅱ':'▶';button.ariaLabel=playing?'Pause flow':'Play flow'}
button.onclick=()=>{playing=!playing;label()};
slider.oninput=build;window.addEventListener('resize',build);label();build();requestAnimationFrame(frame);

