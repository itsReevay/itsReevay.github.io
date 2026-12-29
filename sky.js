/* The mountains. One fragment shader: ridges behind ridges, mist moving between them, a sun that can be dragged.
   sky.hour runs 0 night, .25 dawn, .5 day, .75 sunset, 1 night. */
const sky = { dir: 1, hour: .235, to: .235, x: -9, y: -9, lift: 0, on: true };
{
  const cv = document.getElementById('sky'); let gl = null, dead = false; try { gl = cv.getContext('webgl', { antialias: false, alpha: false }); } catch (e) {}
  /* Where the scene cannot be drawn live, four still pictures of it fade into each other */
  const still = () => {
    if (dead) return; dead = true; const box = document.createElement('div'); box.id = 'still'; box.setAttribute('aria-hidden', 'true');
    const n = innerWidth < innerHeight ? 't' : 'w', l = [0, 1, 2, 3].map(i => { const d = document.createElement('div'); d.style.backgroundImage = `url(still/${n}${i}.webp)`; box.append(d); return d; }); cv.replaceWith(box);
    const go = () => { requestAnimationFrame(go); if (!sky.on || document.hidden) return; sky.hour += (sky.to - sky.hour) * .08; const h = Math.min(3.999, Math.max(0, sky.hour * 4)), a = Math.floor(h), z = (a + 1) % 4, f = Math.min(1, Math.max(0, (h - a - .12) / .76)); l.forEach((d, i) => { d.style.opacity = i === a ? 1 : i === z ? f : 0; d.style.zIndex = i === z ? 1 : 0; }); box.style.transform = sky.dir < 0 ? 'scaleX(-1)' : ''; };
    go();
  };
  if (!gl) still(); cv.addEventListener('webglcontextlost', still);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (gl) {
    gl.getExtension('OES_standard_derivatives');
    const F = `#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec2 r;uniform float t,h,l,d;uniform vec2 m;
float H(float n){return fract(sin(n*127.1)*43758.5453);}float H2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(H(i),H(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H2(i),H2(i+vec2(1,0)),f.x),mix(H2(i+vec2(0,1)),H2(i+1.),f.x),f.y);}
float mist(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
float ridge(float x,float k){float s=0.,a=.5,q=x*(1.1+k*.28)+k*37.7;for(int i=0;i<6;i++){float n=1.-abs(2.*n1(q)-1.);s+=a*mix(n*n,n,.45);q=q*2.07+3.1;a*=.47;}return s;}
vec3 K(vec3 a,vec3 b,vec3 c,vec3 d,float h){float q=h*4.;vec3 o=mix(a,b,smoothstep(0.,1.,q));o=mix(o,c,smoothstep(1.,2.,q));o=mix(o,d,smoothstep(2.,3.,q));return mix(o,a,smoothstep(3.,4.,q));}
void main(){vec2 u=gl_FragCoord.xy/r;if(d<0.)u.x=1.-u.x;float asp=r.x/r.y;vec2 p=vec2((u.x-.5)*max(asp,.72),u.y);
vec3 top=K(vec3(.018,.028,.075),vec3(.085,.13,.25),vec3(.13,.36,.5),vec3(.1,.085,.24),h),mid=K(vec3(.05,.085,.19),vec3(.43,.31,.44),vec3(.42,.65,.74),vec3(.56,.22,.33),h),low=K(vec3(.12,.18,.32),vec3(.98,.62,.38),vec3(.95,.86,.7),vec3(.98,.47,.18),h),fog=K(vec3(.15,.21,.34),vec3(.86,.62,.58),vec3(.84,.9,.89),vec3(.78,.4,.36),h),near=K(vec3(.012,.022,.04),vec3(.03,.075,.085),vec3(.045,.15,.14),vec3(.055,.035,.075),h);
float night=1.-smoothstep(.02,.2,h)+smoothstep(.82,.98,h);
float hz=.47,y=(u.y-hz)/(1.-hz);vec3 c=mix(low,mid,smoothstep(-.05,.42,y));c=mix(c,top,smoothstep(.25,1.,y));
float a=(h-.14)/.72;vec2 s=vec2(mix(.42,-.42,a)*max(asp,.72)*.82,hz+.02+sin(clamp(a,0.,1.)*3.14159)*.36-step(a,0.)*.4-step(1.,a)*.4);float iso=asp/max(asp,.72);float D=length((p-s)*vec2(iso,1.));
c+=low*exp(-D*D*9.)*.5*(1.-night)+vec3(1.,.86,.62)*exp(-D*26.)*1.1*(1.-night);c=mix(c,vec3(1.,.95,.82),smoothstep(.034,.03,D)*(1.-night));
vec2 g=floor(gl_FragCoord.xy/3.);float st=H2(g);c+=vec3(.9,.92,1.)*step(.9975,st)*(.35+.65*fract(st*9871.))*(.7+.3*sin(t*1.5+st*900.))*night*smoothstep(0.,.5,y);
vec2 mn=vec2(.3*max(asp,.72),.84);float md=length((p-mn)*vec2(iso,1.));c+=(vec3(.75,.8,.95)*exp(-md*9.)*.22)*night;c=mix(c,vec3(.93,.93,.88),smoothstep(.03,.027,md)*night);
float w=distance(p,vec2((m.x-.5)*max(asp,.72),m.y)),clear=1.-.75*exp(-w*w*34.);
for(int i=0;i<7;i++){float k=float(i)/6.,q=p.x+(m.x>-1.?(m.x-.5)*.03*k*k:0.);float b=mix(.52,.015,pow(k,.85))+l*mix(.02,.16,k),e=b+ridge(q,k*6.)*mix(.13,.24,k)-.04;
float sl=dFdx(e)*r.y,cov=clamp((e-u.y)*r.y/sqrt(1.+sl*sl)+.5,0.,1.);
/* Stone towers stand on the ridge: they move with it, and their walls run down to the ground on every side */
if(i==5&&cov<1.){for(int j=0;j<4;j++){float J=float(j),X=(.13+J*.058)*max(asp,.72),gx=q-X,W=.0082+.0045*H(J+3.),B=b+ridge(X,k*6.)*mix(.13,.24,k)-.04,T=B+.032+.026*H(J*3.+1.),yy=(u.y-B)/(T-B);
if(abs(gx)<W*(1.12-.2*max(yy,0.))&&u.y<T){c=near*1.15+low*.05*(1.-night);c=mix(c,vec3(.8),step(.93,yy)*.35);vec2 z=vec2(abs(gx)/W-.42,fract(yy*3.)-.5);float win=step(abs(z.x),.17)*step(abs(z.y),.2)*step(.28,yy)*step(yy,.95);c=mix(c,mix(vec3(.12,.14,.14),vec3(1.,.74,.36),max(night,1.-smoothstep(.16,.36,h)+smoothstep(.66,.85,h))),win);}}}
if(cov>0.){vec3 rc=mix(mix(low,mid,.45)*.86,near,pow(k,.62));float up=max(e-u.y,0.);rc+=low*.16*(1.-night)*(1.-k)*smoothstep(.02,0.,up);
float f=smoothstep(.0,mix(.13,.3,k),up)*mix(.92,.62,k);f*=clear;float v=mist(vec2(p.x*(1.5-.4*k)+t*(.018+.03*k)+k*9.,u.y*11.-t*.012));rc=mix(rc,mix(fog,low,.18*(1.-k)),clamp(f*(.45+1.05*v),0.,.97));c=mix(c,rc,cov);}}
float v=mist(vec2(p.x*1.2+t*.035,u.y*9.));c=mix(c,fog,clamp(smoothstep(.2,-.05,u.y)*(.35+v*.8)*.55*clear,0.,.8));
c*=1.-.22*pow(length((u-.5)*vec2(1.,.9))*1.25,3.);c+=(H2(gl_FragCoord.xy+fract(t)*61.)-.5)*.022;gl_FragColor=vec4(c,1.);}`;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) still(); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const k of 'rthlmd') U[k] = gl.getUniformLocation(pr, k);
    let q = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.25 : 1), last = 0, mx = -9, my = -9, slow = 0, t = 40;
    const draw = now => {
      if (dead) return; requestAnimationFrame(draw); if (!sky.on || document.hidden) { last = now; return; }
      const dt = Math.min(.06, (now - last) / 1000); last = now; if (!calm) t += dt; sky.hour += (sky.to - sky.hour) * (1 - Math.exp(-dt * 5));
      if (sky.x > -1) { if (mx < -1) { mx = sky.x; my = sky.y; } mx += (sky.x - mx) * .08; my += (sky.y - my) * .08; }
      const w = Math.round(cv.clientWidth * q), h = Math.round(cv.clientHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(U.r, w, h); gl.uniform1f(U.t, t); gl.uniform1f(U.h, sky.hour); gl.uniform1f(U.l, sky.lift); gl.uniform1f(U.d, sky.dir); gl.uniform2f(U.m, sky.dir < 0 && mx > -1 ? 1 - mx : mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3);
      slow = slow * .96 + (dt > .032 ? .04 : 0); if (slow > .75 && q > .55) { q *= .8; slow = 0; }
    };
    requestAnimationFrame(n => { last = n; draw(n); });
  }
}
