// Вводная иллюстрация использует собственные часы и не зависит от режима печати щита.
function createOpening(root) {
 const still=root.querySelector('img'), stage=document.createElement('div');
 stage.className='motionStage';stage.setAttribute('aria-hidden','true');root.append(stage);
 const clip=document.createElement('video'), glass=document.createElement('canvas');
 clip.muted=true;clip.loop=true;clip.playsInline=true;clip.preload='metadata';
 glass.width=1200;glass.height=888;
 const g=glass.getContext('2d'),tau=Math.PI*2;
 let event=-1,style=-1,seen=false,enabled=false,active=false,cupRender,cupCanvas,elapsed=0,last=0,raf=0;
 function orbit(t){
   g.clearRect(0,0,1200,888);
   const light=style===1, ink=['35,151,84','10,145,148','204,57,34','27,129,220'][event];
   const R=light?428:448;
   for(const sign of [-1,1]){
    const angle=sign*(.52+.23*Math.sin(t*.628+sign)),tilt=1.13+.16*Math.cos(t*.628+sign),u=Math.cos(angle),v=Math.sin(angle);
    function pos(a){
     const z=Math.sin(a)*Math.sin(tilt), scale=1/(1-.14*z),x=R*Math.cos(a)*scale,y=R*Math.sin(a)*Math.cos(tilt)*scale;
     return [600+u*x-v*y,444+v*x+u*y,z,scale]
    }
    let a=t*tau/10*sign+sign*1.2;
    for(let j=0;j<145;j++){
     const [x,y,z,q]=pos(a-j*tau/144*sign),[xx,yy]=pos(a-(j+1)*tau/144*sign);
     if(z<0&&Math.hypot(x-600,y-444)<173)continue;
     let glow=Math.exp(-j/10),opacity=(z<0?.24:.8)*(.32+glow*.65);
     g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);
     g.strokeStyle='rgba('+ink+','+opacity*.54+')';g.lineWidth=q*(6+glow*6);g.stroke();
     g.strokeStyle='rgba(255,255,255,'+opacity+')';g.lineWidth=q*(1+glow*3);g.stroke()
    }
    for(let n=0;n<3;n++){
     let [x,y,z,scale]=pos(a+n*.16*sign),r=[12,5,2.8][n]*scale;
     if(z<0&&Math.hypot(x-600,y-444)<173)continue;
     let fill=g.createRadialGradient(x-r*.36,y-r*.46,0,x,y,r);
     fill.addColorStop(0,'white');fill.addColorStop(.25,'rgba(255,255,255,.8)');fill.addColorStop(.64,'rgba('+ink+',.64)');fill.addColorStop(.91,'rgba('+ink+',.9)');fill.addColorStop(1,'#fff');
     g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
    }
   }
 }
 function draw(now){
   raf=0;if(!active)return;
   if(now-last>=32){elapsed+=Math.min(.05,(now-last)*.001);last=now;
    if(style<2)orbit(elapsed);else if(event===2&&cupRender)cupRender(elapsed)}
   raf=requestAnimationFrame(draw)
 }
 function sync(){
   active=enabled&&seen&&!document.hidden&&event>=0;
   if(!active){clip.pause();cancelAnimationFrame(raf);raf=0;return}
   if((style>=2&&event!==2)||(event===0&&style===0)){clip.play().catch(()=>{});return}
   if(!raf){last=performance.now();raf=requestAnimationFrame(draw)}
 }
 function update(i,k,on){
   enabled=on;
   if(event!==i||style!==k){
    clip.pause();cancelAnimationFrame(raf);raf=0;elapsed=0;event=i;style=k;
    root.classList.remove('running');stage.replaceChildren();
    if(k<2&&!(i===0&&k===0)){stage.append(glass);orbit(0)}
    else if(i===2){
     try{
      if(!cupRender){cupRender=makeCup(stage);cupCanvas=stage.lastChild;cupCanvas.className='openingCup'}
      stage.append(cupCanvas);cupRender(0);root.classList.add('running')
     }catch(error){console.warn(error);stage.replaceChildren()}
    }else{
     stage.append(clip);
     clip.onloadeddata=()=>{if(event===i&&style===k)root.classList.add('running')};
     const source=movieFor(i,k);if(clip.getAttribute('src')!==source)clip.src=source;else if(clip.readyState>=2)clip.onloadeddata()
    }
   }
   sync()
 }
 new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;sync()}).observe(root);
 document.addEventListener('visibilitychange',sync);
 return update
}
