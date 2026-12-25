// The hero: a field of library domes. A dome turned over is a cup.
{
const host=()=>document.getElementById('field');
let live=null;
window.Field={mount,unmount(){ live&&live.stop(); live=null }};
const still=matchMedia('(prefers-reduced-motion:reduce)');

const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v.replace(/^var\(|\)$/g,'')).trim();
function tex(draw,s=256){ const c=document.createElement('canvas'); c.width=c.height=s; draw(c.getContext('2d'),s); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t }
const net=tex((g,s)=>{ g.fillStyle=css('--s1'); g.fillRect(0,0,s,s); g.strokeStyle=css('--net'); g.lineWidth=7; g.lineJoin='round';
  const w=s/4,h=s/5; for(let r=-1;r<6;r++)for(let c=-1;c<5;c++){ const x=c*w+(r%2?w/2:0),y=r*h; g.beginPath(); g.moveTo(x,y+h*.3); g.lineTo(x+w/2,y); g.lineTo(x+w,y+h*.3); g.lineTo(x+w,y+h); g.stroke() } });
const coffee=milk=>tex((g,s)=>{ const r=g.createRadialGradient(s/2,s/2,s*.05,s/2,s/2,s*.5); r.addColorStop(0,milk?'#a85a2c':'#3a140a'); r.addColorStop(.8,milk?'#8a4119':'#4a1d10'); r.addColorStop(1,'#c9713f'); g.fillStyle=r; g.fillRect(0,0,s,s);
  if(milk){ g.fillStyle='#fff3e2'; g.translate(s/2,s*.5); for(const k of [1,.62]){ g.save(); g.scale(k,k); g.beginPath(); g.moveTo(0,s*.3); g.bezierCurveTo(-s*.5,-s*.02,-s*.22,-s*.36,0,-s*.12); g.bezierCurveTo(s*.22,-s*.36,s*.5,-s*.02,0,s*.3); g.fill(); g.restore(); g.fillStyle=k==1?'#a85a2c':'#fff3e2' } g.save();g.scale(.4,.4);g.beginPath();g.moveTo(0,s*.3);g.bezierCurveTo(-s*.5,-s*.02,-s*.22,-s*.36,0,-s*.12);g.bezierCurveTo(s*.22,-s*.36,s*.5,-s*.02,0,s*.3);g.fill();g.restore() } });

function mount(pick){
  const el=host(); if(!el||!window.THREE||live) return;
  let R; try{ R=new THREE.WebGLRenderer({antialias:true,alpha:true}) }catch{ el.classList.add('flat'); return }
  const T=THREE, S=new T.Scene(), cam=new T.OrthographicCamera(-1,1,1,-1,.1,60);
  R.setPixelRatio(Math.min(devicePixelRatio,2)); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap; el.prepend(R.domElement);
  S.add(new T.HemisphereLight('#ffffff',css('--net'),2.1));
  const sun=new T.DirectionalLight('#fff4e4',2.6); sun.position.set(-7,11,3); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.0006; sun.shadow.normalBias=.02;
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:30}); S.add(sun);
  const N=9, U=1.12, r=.44, geoB=new T.BoxGeometry(1,9,1), geoD=new T.SphereGeometry(r,36,18,0,Math.PI*2,0,Math.PI/2), geoC=new T.CircleGeometry(r*.96,36), geoH=new T.TorusGeometry(.17,.045,10,24,Math.PI*1.1), geoRim=new T.TorusGeometry(r,.018,8,40);
  const side=new T.MeshStandardMaterial({map:net,roughness:.9}), top=new T.MeshStandardMaterial({color:css('--s1'),roughness:.9});
  net.wrapS=net.wrapT=T.RepeatWrapping; net.repeat.set(1,9);
  const mats=[side,side,top,top,side,side];
  const china=c=>new T.MeshStandardMaterial({color:c,roughness:.32,side:T.DoubleSide});
  const white=china('#ffffff'), black=new T.MeshStandardMaterial({map:coffee(false),roughness:.25,side:T.DoubleSide}), latte=new T.MeshStandardMaterial({map:coffee(true),roughness:.4,side:T.DoubleSide});
  const spots={'2,5':0,'4,3':1,'4,5':2,'6,3':3,'6,5':4,'2,3':5,'4,7':6,'8,5':7,'4,1':8,'6,7':9}, units=[], boxes=[];
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const k=spots[i+','+j], own=k!=null, h=own?.55:((i*7+j*13+i*j*3)%6)*.13-.1, x=(i-(N-1)/2)*U, z=(j-(N-1)/2)*U;
    const b=new T.Mesh(geoB,mats); b.position.set(x,h-4.5,z); b.castShadow=b.receiveShadow=true; S.add(b); boxes.push(b);
    const g=new T.Group(), m=own?china(css(CAFES[k].color)):white, d=new T.Mesh(geoD,m); d.castShadow=d.receiveShadow=true; g.add(d);
    const rim=new T.Mesh(geoRim,m); rim.rotation.x=Math.PI/2; g.add(rim);
    const c=new T.Mesh(geoC,own&&k%2==0?latte:black); c.rotation.x=Math.PI/2; c.rotation.z=own?-.8:0; c.position.y=.1; g.add(c);
    if(own){ const t=new T.Mesh(geoH,m); t.position.set(r*.9,.2,0); t.rotation.z=-Math.PI/2; t.castShadow=true; g.add(t) }
    g.position.set(x,h,z); g.rotation.y=own?.5:0; S.add(g);
    const u={g,b,h,x,z,own,k,f:0,to:0,hold:0}; b.userData=u; units.push(u);
  }
  const labels=[...el.querySelectorAll('button')], ray=new T.Raycaster(), P=new T.Vector2(9,9), V=new T.Vector3();
  let W=1,H=1,on=true,seen=true,raf=0,last=0,born=performance.now(),cut='';
  const size=()=>{ W=el.clientWidth; H=el.clientHeight; if(!W||!H) return; R.setSize(W,H,false); if(still.matches) frame(performance.now()) };
  const ro=new ResizeObserver(size), io=new IntersectionObserver(e=>{ seen=e[0].isIntersecting; if(seen&&!raf) kick() });
  const pose=()=>{ const p=Math.min(1,Math.max(0,(scrollY-el.offsetTop)/(el.offsetHeight*1.1))), wide=W>860, half=wide?Math.max(3.3,3.5*Math.min(1.15,900/W+.25)):3.1, asp=W/H;
    let hh=wide?half:half/asp*1.02; const cx=wide?-.235*2*hh*asp:0; cam.left=-hh*asp+cx;cam.right=hh*asp+cx;cam.top=hh;cam.bottom=-hh; cam.updateProjectionMatrix();
    const e=.62+p*(wide?.8:.3), a=.785-p*.25, D=20; cam.position.set(Math.sin(a)*Math.cos(e)*D,Math.sin(e)*D,Math.cos(a)*Math.cos(e)*D); cam.lookAt(0,.2,0); cam.updateMatrixWorld(); if(cut!==W+'x'+H){ cut=W+'x'+H; for(const u of units) u.g.visible=u.b.visible=(!wide||u.x-u.z>-4.6)&&-.41*(u.x+u.z)+.81*(u.h+.9)<hh-.05 } };
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  function frame(now){
    raf=0; const dt=Math.min(.05,(now-last)/1000)||.016; last=now; pose();
    const age=(now-born)/1000, quiet=still.matches; ray.setFromCamera(P,cam); const hit=P.x<2&&ray.intersectObjects(boxes)[0]?.object.userData;
    for(const u of units){
      const dist=Math.hypot(u.x,u.z), wave=Math.sin(age*.55-(u.x*.55+u.z*.35))>.72;
      if(hit&&Math.hypot(u.x-hit.x,u.z-hit.z)<1.3) u.hold=now+1600;
      u.to=u.own?(quiet||age>.25+u.k*.18?1:0):quiet?((u.x*3+u.z*5)%2>.6?1:0):(wave||u.hold>now?1:0);
      u.f=quiet?u.to:u.f+Math.sign(u.to-u.f)*Math.min(Math.abs(u.to-u.f),dt*1.35);
      const f=ease(u.f); u.g.rotation.x=Math.PI*f; u.g.position.y=u.h+f*r+Math.sin(Math.PI*f)*.55;
    }
    R.render(S,cam);
    units.forEach(u=>{ if(!u.own) return; V.set(u.x,u.h+r+.35,u.z).project(cam); const l=labels[u.k]; if(!l) return; const m=l.offsetWidth/2+6; l.style.transform=`translate(${Math.min(W-m,Math.max(m,(V.x*.5+.5)*W))}px,${(-V.y*.5+.5)*H}px) translate(-50%,-100%)` });
    el.classList.add('ready');
    if(on&&seen&&!quiet&&!document.hidden) kick();
  }
  const kick=()=>{ if(!raf&&on) raf=requestAnimationFrame(frame) };
  const move=e=>{ const b=el.getBoundingClientRect(); P.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1) };
  const off=()=>P.set(9,9), vis=()=>{ if(!document.hidden) kick() }, scr=()=>{ if(still.matches&&seen) kick() };
  const click=e=>{ if(e.target!==R.domElement) return; move(e); ray.setFromCamera(P,cam); const u=ray.intersectObjects(boxes)[0]?.object.userData; if(u?.own) pick(CAFES[u.k].id) };
  el.addEventListener('pointermove',move); el.addEventListener('pointerleave',off); el.addEventListener('click',click); document.addEventListener('visibilitychange',vis); addEventListener('scroll',scr,{passive:true});
  ro.observe(el); io.observe(el); size(); kick();
  live={stop(){ on=false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange',vis); removeEventListener('scroll',scr); R.dispose(); R.forceContextLoss(); R.domElement.remove() }};
}
window.dispatchEvent(new Event('field-ready'));
}
