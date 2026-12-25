function makeCup(parent){
 const T=THREE, V=T.Vector3, PI=Math.PI, scene=new T.Scene(),camera=new T.OrthographicCamera(-2.76,2.76,3,-3,.1,50);
 camera.position.z=15;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setSize(736,800,false);
 renderer.domElement.className='objects';parent.append(renderer.domElement);
 function group(p){let g=new T.Group();p.add(g);return g}
 let world=group(scene),trophy=group(world);world.position.set(-.34,.18,0);
 function alloy(tint){return new T.ShaderMaterial({side:T.DoubleSide,uniforms:{color:{value:new T.Color(tint)}},vertexShader:`
 varying vec3 n;varying vec3 pos;void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`
 uniform vec3 color;varying vec3 n;varying vec3 pos;
 float band(float a,float b,float c){return smoothstep(a,a+.035,c)*(1.-smoothstep(b,b+.035,c));}
 void main(){vec3 N=normalize(n);vec3 E=normalize(-pos);vec3 R=reflect(-E,N);float rim=pow(1.-abs(dot(E,N)),3.);
 float u=R.x+.17*R.y+.12*R.z;float h=R.y+.14*R.z;
 float light=.16+.7*smoothstep(-.7,.7,h)+.65*band(-.65,-.26,u)+.86*band(.3,.63,u)+.7*band(-.45,-.22,h);
 light*=1.-.79*band(-.03,.15,h);float sp=pow(max(0.,dot(R,normalize(vec3(-.5,.8,.75)))),24.)+.67*band(.53,.58,u)+.55*band(-.65,-.59,u)+.56*band(.73,.8,h);
 vec3 col=color*light+vec3(1.,.88,.63)*sp+rim*.62;gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})}
 let gold=alloy('#f2a344'),ruby=alloy('#af0d18'),rose=alloy('#de2924'),light=alloy('#ffce78');
 function mesh(p,geo,mat,x=0,y=0,z=0){let o=new T.Mesh(geo,mat);o.position.set(x,y,z);p.add(o);return o}
 function oval(p,x,y,z,a,b,c,m){let o=mesh(p,new T.SphereGeometry(1,28,20),m,x,y,z);o.scale.set(a,b,c);return o}
 function tube(p,points,r,m){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(40,points.length),r,10,false),m)}
 function lathe(prof,m){return mesh(trophy,new T.LatheGeometry(prof.map(v=>new T.Vector2(...v)),96),m)}
 lathe([[0,-2.38],[.94,-2.38],[.94,-2.24],[.83,-2.18],[.68,-2.12],[.47,-1.9],[.28,-1.55],[.22,-1.05],[.29,-.78],[.51,-.44],[.7,-.25],[.88,.08],[.96,.45],[1,.89],[1.04,1.05],[.98,1.1],[.89,1],[.83,.32],[.65,0],[0,-.2]],gold);
 lathe([[.94,-2.36],[.96,-2.31],[.94,-2.23],[.84,-2.17]],ruby);
 for(const [y,r,w] of [[1.06,1.01,.05],[-.88,.29,.055],[-2.19,.84,.044],[-1.5,.31,.04]])mesh(trophy,new T.TorusGeometry(r,w,12,80),light,0,y).rotation.x=PI/2;
 for(let d of [-1,1]){
 tube(trophy,[[.93,.84],[1.42,1],[1.64,.74],[1.55,.29],[.65,-.44]].map(([x,y])=>new V(x*d,y,0)),.067,gold);
 let arc=[];for(let j=0;j<=23;j++){let a=j/23*1.74;arc.push(new V(d*(.21+1.82*Math.sin(a)),-1.65+2.95*(1-Math.cos(a)),-.63))}tube(trophy,arc,.028,gold);
 arc.forEach(({x,y,z},i)=>{if(i%2||i<4)return;let leaf=oval(trophy,x,y,z,.097,.31,.047,light);leaf.rotation.z=d*(i*.062-1.57+(i%4?.47:-.47))})
 }
 lathe([[.54,1.06],[.54,1.22],[.6,1.72],[.72,1.91],[0,1.94]],light);
 for(let i=0;i<7;i++){let a=i*PI*2/7;oval(trophy,.51*Math.cos(a),1.96,.48*Math.sin(a),.39,.4,.38,gold)}
 oval(trophy,0,2.08,0,.52,.47,.5,light);
 lathe([[.56,1.13],[.56,1.25]],ruby);
 let swirl=group(world);
 function ribbon(t,v){let a=t*PI*3.65+.45,r=1.28+.7*Math.sin(t*PI)+v*.04;return new V(r*Math.cos(a),3.75*(t-.5)+.13*v+.1*Math.sin(2*a),r*Math.sin(a))}
 let pts=[],idx=[];for(let j=0;j<=260;j++){for(let k=-1;k<=1;k+=2)pts.push(ribbon(j/260,k));let b=j*2;if(j)idx.push(b-2,b-1,b,b,b-1,b+1)}
 let geo=new T.BufferGeometry().setFromPoints(pts);geo.setIndex(idx);geo.computeVertexNormals();mesh(swirl,geo,ruby);
 for(let k of [-1,1])tube(swirl,Array.from({length:141},(_,j)=>ribbon(j/140,k)),.018,light);
 let pendant=group(world);pendant.position.set(1.49,-.91,1);tube(pendant,[new V(0,0,0),new V(-.05,.28,-.14),new V(-.25,.58,-.62)],.045,rose);
 mesh(pendant,new T.CylinderGeometry(.35,.35,.08,64),gold,0,-.31).rotation.x=PI/2;
 mesh(pendant,new T.TorusGeometry(.325,.026,12,60),light,0,-.31,.05);
 const im=new Image();im.onload=()=>{let texture=new T.Texture(im);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;mesh(pendant,new T.PlaneGeometry(.19,.48),new T.MeshBasicMaterial({map:texture,transparent:true}),0,-.31,.06)};im.src=window.chefMark;
 return t=>{let a=t*PI/5;world.position.y=.14+.075*Math.sin(a);world.rotation.z=.035*Math.cos(a);trophy.rotation.y=.54*Math.sin(a);trophy.rotation.x=.11+.08*Math.cos(a);swirl.rotation.y=-a;swirl.rotation.z=.2;pendant.rotation.z=.16*Math.sin(2*a);pendant.rotation.y=.38*Math.cos(a);renderer.render(scene,camera)}
}
