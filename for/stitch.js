/* Raised stitches lit by the reader's finger. The needlework is our own drawing. */
(()=>{const cv=document.getElementById('stitch');if(!cv)return;const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:/[?&]capture/.test(location.search)});if(!gl)return;
const VS=`#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D C,H;uniform vec2 R,L,O;uniform float Z,on;
float h(vec2 u){return texture(H,u).r;}
void main(){vec2 a=vec2(R.x/R.y,1.),uv=O+(v-.5)*a*Z*vec2(1,-1);vec2 e=vec2(1./1600.);
 float c=h(uv);vec2 g=vec2(h(uv+vec2(e.x,0))-h(uv-vec2(e.x,0)),h(uv+vec2(0,e.y))-h(uv-vec2(0,e.y)));
 vec3 n=normalize(vec3(-g.x*3.6,g.y*3.6,1.));
 vec2 q=(v-.5)*a,l=(L-.5)*a;vec3 d=vec3(l-q,.34);float r=length(d);d/=r;
 float s=1.;for(int i=1;i<14;i++){float t=float(i)/14.*.0065;vec2 w=uv+vec2(d.x,-d.y)*t;s=min(s,1.-.8*smoothstep(0.,.35,h(w)-c-t*45.*d.z));}   // stitches cast shadows
 vec3 alb=pow(texture(C,uv).rgb,vec3(2.2));float fall=1./(1.+r*r*5.5);
 float nl=max(dot(n,d),0.);vec3 hv=normalize(d+vec3(0,0,1));float sat=max(max(alb.r,alb.g),alb.b)-min(min(alb.r,alb.g),alb.b);
 float sp=pow(max(dot(n,hv),0.),26.)*mix(.05,.34,smoothstep(.10,.30,sat));float rim=pow(1.-n.z,2.)*.5;
 vec3 key=vec3(1.,.93,.83)*2.35*fall*on,amb=vec3(.30,.31,.34);
 vec3 x=alb*(amb*(.55+.45*n.y*.5+.3)+key*(nl*mix(.25,1.,s)+rim*.3))+key*sp*s;
 x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);float gy=dot(x,vec3(.3,.59,.11));x=mix(vec3(gy),x,.86);o=vec4(pow(clamp(x,0.,1.),vec3(1./2.2)),1);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(gl.getAttribLocation(P,'p'),2,gl.FLOAT,false,0,0);
const U=n=>gl.getUniformLocation(P,n),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let ready=0,vis=true;
const tex=(i,src,n)=>{const im=new Image();im.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.uniform1i(U(n),i);if(++ready===2){cv.classList.add('on');requestAnimationFrame(loop);}};im.src=src;};
tex(0,cv.dataset.c,'C');tex(1,cv.dataset.h,'H');
const L=[.3,.7],T=[.3,.7];let last=-9e9;const mv=e=>{const b=cv.getBoundingClientRect();T[0]=(e.clientX-b.left)/b.width;T[1]=1-(e.clientY-b.top)/b.height;last=performance.now();};
cv.addEventListener('pointermove',mv);cv.addEventListener('pointerdown',mv);cv.addEventListener('touchmove',e=>mv(e.touches[0]),{passive:true});
new IntersectionObserver(e=>{const w=vis;vis=e[0].isIntersecting;if(vis&&!w&&ready===2)requestAnimationFrame(loop)}).observe(cv);
function draw(){const d=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}gl.viewport(0,0,w,h);const a=w/h,z=a>1?.86/a:.60;
 gl.uniform2f(U('R'),w,h);gl.uniform2f(U('L'),L[0],L[1]);gl.uniform1f(U('Z'),z);gl.uniform1f(U('on'),1);gl.uniform2f(U('O'),.53+(L[0]-.5)*.03,a>1?.56:.58-(L[1]-.5)*.02);gl.drawArrays(gl.TRIANGLES,0,3);}
function loop(t){if(!vis)return;if(t-last>2600&&!still){T[0]=.5+.36*Math.sin(t/2600);T[1]=.55+.28*Math.sin(t/1900+1);}L[0]+=(T[0]-L[0])*.09;L[1]+=(T[1]-L[1])*.09;draw();requestAnimationFrame(loop);}
window.stitch={at(x,y){L[0]=T[0]=x;L[1]=T[1]=y;last=1e12;draw();}};})();
