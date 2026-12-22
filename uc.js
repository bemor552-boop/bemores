/* ÜRÜN SAYFASI 3B GÖRÜNTÜLEYİCİ — ürün fotoğrafından çıkarılmış gerçek 3B modeli (GLB) WebGL ile çizer. Dış kütüphane yok.
   Model düzeni sabittir: tek parça; sırayla indeks, konum, normal, doku koordinatı, JPEG doku (uc_boyut/isle.py üretir). */
(function(){'use strict';
var d=document.querySelector('.uc'),ac=document.querySelector('.uc-ac');if(!d||!ac||!d.showModal)return;
var sakin=matchMedia('(prefers-reduced-motion:reduce)').matches,alan=d.querySelector('.alan'),tuval=d.querySelector('canvas'),
durum=d.querySelector('.yukle'),etiket=d.querySelector('.tahmin'),foto=d.dataset.aci.split(',').map(Number);
if(!window.WebGLRenderingContext)return;var gl=null;ac.hidden=false;

var FOV=26*Math.PI/180,m=null,yukleniyor=false,acik=false,kirli=true,oto=false,son=0,p={},ara=0,orta=null,hiz=[0,0],gecis=null;
var k={ya:foto[0],di:foto[1],z:1,kx:0,ky:0};          // bakış: yatay açı, dikey açı, yakınlık, kaydırma
function sinir(x,a,b){return Math.max(a,Math.min(b,x))}

/* ---- çizim programları ---- */
function prog(v,f){var g=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(s){
var o=gl.createShader(s[0]);gl.shaderSource(o,s[1]);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(g,o)});
['p','n','u'].forEach(function(a,i){gl.bindAttribLocation(g,i,a)});gl.linkProgram(g);return g}
var CISIM_V='attribute vec3 p;attribute vec3 n;attribute vec2 u;uniform mat4 M;varying vec3 N,P;varying vec2 U;void main(){N=n;P=p;U=u;gl_Position=M*vec4(p,1.);}',
// Fotoğrafın kendi ışığı dokuda zaten var; burada yalnız dönerken yüzeyin canlı kalmasını sağlayan hafif ışık ve parlama eklenir.
CISIM_F='precision highp float;varying vec3 N,P;varying vec2 U;uniform sampler2D D;uniform vec3 G,I;void main(){vec3 r=texture2D(D,U).rgb,n=normalize(N),g=normalize(G-P);'+
'if(dot(n,g)<0.)n=-n;float y=dot(n,normalize(I))*.5+.5,s=pow(max(dot(n,normalize(normalize(I)+g)),0.),48.),k=pow(1.-max(dot(n,g),0.),4.);'+
'gl_FragColor=vec4(r*(.86+.2*y)+vec3(.13*s+.05*k),1.);}',
GOLGE_V='attribute vec3 p;uniform mat4 M;uniform vec4 A;uniform float Y;varying vec2 U;void main(){U=p.xy*.5+.5;gl_Position=M*vec4(A.x+p.x*A.z,Y,A.y+p.y*A.w,1.);}',
GOLGE_F='precision mediump float;varying vec2 U;uniform sampler2D D;uniform float S;void main(){gl_FragColor=vec4(.10,.12,.17,texture2D(D,U).r*S);}';
var CP,GP,kare;
function yer(g,a){return gl.getUniformLocation(g,a)}

/* ---- modeli oku ---- */
function yukle(){if(yukleniyor||m)return;gl=gl||tuval.getContext('webgl2',{antialias:true})||tuval.getContext('webgl',{antialias:true});
if(!gl){durum.hidden=false;durum.textContent='Bu tarayıcı 3B görüntülemeyi desteklemiyor.';return}
yukleniyor=true;durum.hidden=false;durum.textContent='3B model yükleniyor…';
fetch(d.dataset.model).then(function(c){if(!c.ok)throw Error(c.status);return c.arrayBuffer()}).then(function(b){
var n=new DataView(b).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(b,20,n))),o=28+n;
function dizi(i){var a=j.accessors[i],v=j.bufferViews[a.bufferView],T={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType],
u=a.count*{SCALAR:1,VEC2:2,VEC3:3}[a.type],s=o+(v.byteOffset||0);return new T(b.slice(s,s+u*T.BYTES_PER_ELEMENT))}
var y=j.meshes[0].primitives[0],q=j.accessors[y.attributes.POSITION],v=j.bufferViews[j.images[0].bufferView];
var r=new Image,url=URL.createObjectURL(new Blob([new Uint8Array(b,o+v.byteOffset,v.byteLength)],{type:'image/jpeg'}));
return new Promise(function(t,h){r.onload=function(){URL.revokeObjectURL(url);t({i:dizi(y.indices),p:dizi(y.attributes.POSITION),n:dizi(y.attributes.NORMAL),
u:dizi(y.attributes.TEXCOORD_0),a:q.min,b:q.max,r:r})};r.onerror=h;r.src=url})}).then(kur).then(function(){durum.hidden=true;yukleniyor=false;kirli=true;if(!sakin)ilk()})
.catch(function(){yukleniyor=false;durum.hidden=false;durum.textContent='3B model yüklenemedi. Bağlantını kontrol edip pencereyi yeniden aç.'})}

function tampon(t,v){var b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,v,gl.STATIC_DRAW);return b}
function kur(v){CP=CP||prog(CISIM_V,CISIM_F);GP=GP||prog(GOLGE_V,GOLGE_F);var i32=v.i instanceof Uint32Array;if(i32)gl.getExtension('OES_element_index_uint');
var o={n:v.i.length,t:i32?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,i:tampon(gl.ELEMENT_ARRAY_BUFFER,v.i),p:tampon(gl.ARRAY_BUFFER,v.p),N:tampon(gl.ARRAY_BUFFER,v.n),u:tampon(gl.ARRAY_BUFFER,v.u),a:v.a,b:v.b};
kare=tampon(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]));
o.D=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.D);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v.r);
var kat=!(v.r.width&v.r.width-1)&&!(v.r.height&v.r.height-1)||gl.texStorage2D;if(kat)gl.generateMipmap(gl.TEXTURE_2D);
doku(kat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);var e=gl.getExtension('EXT_texture_filter_anisotropic');
if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(e.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
o.c=[0,1,2].map(function(x){return(v.a[x]+v.b[x])/2});o.h=(v.b[1]-v.a[1])/2;o.r=0;
for(var x=0;x<v.p.length;x+=3)o.r=Math.max(o.r,Math.hypot(v.p[x]-o.c[0],v.p[x+2]-o.c[2]));
golge(o,v);m=o}
function doku(f){[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(a){gl.texParameteri(gl.TEXTURE_2D,a[0],a[1])})}

/* Zemin gölgesi: modelin yere yakın noktalarının izdüşümü bulanıklaştırılır */
function golge(o,v){var B=96,g=new Float32Array(B*B),ex=o.r*1.7,y0=v.a[1],bo=o.h*2;
for(var i=0;i<v.i.length;i+=3){var x=0,y=0,z=0;for(var q=0;q<3;q++){var t=v.i[i+q]*3;x+=v.p[t]/3;y+=v.p[t+1]/3;z+=v.p[t+2]/3}
var a=(x-o.c[0])/ex*.5+.5,b=(z-o.c[2])/ex*.5+.5,w=Math.exp(-(y-y0)/bo*9),s=(b*B|0)*B+(a*B|0);if(w>g[s])g[s]=w}
for(var tur=0;tur<6;tur++)[1,B].forEach(function(ad){var c=new Float32Array(B*B);
for(var i=3*B+3;i<B*B-3*B-3;i++){var t=0;for(var q=-3;q<4;q++)t+=g[i+q*ad];c[i]=t/7}g=c});
var en=0;g.forEach(function(x){en=Math.max(en,x)});var r=new Uint8Array(B*B*4);for(i=0;i<B*B;i++)r[i*4]=255*Math.pow(g[i]/en,.8);
o.G=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,o.G);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,B,B,0,gl.RGBA,gl.UNSIGNED_BYTE,r);doku(gl.LINEAR);o.ga=[o.c[0],o.c[2],ex,ex]}

/* ---- çiz ---- */
function carp(a,b){var c=new Float32Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++)for(var q=0;q<4;q++)c[i*4+j]+=b[i*4+q]*a[q*4+j];return c}
function ciz(){var o=Math.min(devicePixelRatio||1,2),gH=tuval.clientHeight,W=Math.round(tuval.clientWidth*o),H=Math.round(gH*o);if(!W||!H||!m)return;
if(tuval.width!==W||tuval.height!==H){tuval.width=W;tuval.height=H}gl.viewport(0,0,W,H);
var en=W/H,tv=Math.tan(FOV/2),bos=alan.clientHeight/gH,yuk=1-(2*alan.offsetTop+alan.clientHeight)/gH,   // tuval bütün pencereyi kaplar; model çubukların arasındaki alana oturur
uz=(Math.max(m.h*1.12/(tv*bos),m.r*1.08/(tv*en))+m.r*.55)/k.z,cd=Math.cos(k.di);
var g=[Math.sin(k.ya)*cd,Math.sin(k.di),Math.cos(k.ya)*cd],s=[Math.cos(k.ya),0,-Math.sin(k.ya)],
u=[g[1]*s[2]-g[2]*s[1],g[2]*s[0]-g[0]*s[2],g[0]*s[1]-g[1]*s[0]],olc=2*tv*uz;
var h=[0,1,2].map(function(i){return m.c[i]-s[i]*k.kx*olc*en-u[i]*k.ky*olc}),G=[0,1,2].map(function(i){return h[i]+g[i]*uz});
function nk(a){return-(a[0]*G[0]+a[1]*G[1]+a[2]*G[2])}
var V=[s[0],u[0],g[0],0,s[1],u[1],g[1],0,s[2],u[2],g[2],0,nk(s),nk(u),nk(g),1],y=Math.max(.02,uz-m.r*2-m.h),f=uz+m.r*4+m.h*2,
M=carp([1/(tv*en),0,0,0,0,1/tv,0,0,0,-yuk,(f+y)/(y-f),-1,0,0,2*f*y/(y-f),0],V);
gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
if(k.di>0){gl.useProgram(GP);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
gl.uniformMatrix4fv(yer(GP,'M'),false,M);gl.uniform4fv(yer(GP,'A'),m.ga);gl.uniform1f(yer(GP,'Y'),m.a[1]);gl.uniform1f(yer(GP,'S'),.62*Math.min(1,k.di/.08));
gl.bindTexture(gl.TEXTURE_2D,m.G);bag(0,kare,3);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND)}
gl.useProgram(CP);gl.enable(gl.DEPTH_TEST);gl.uniformMatrix4fv(yer(CP,'M'),false,M);gl.uniform3fv(yer(CP,'G'),G);
gl.uniform3fv(yer(CP,'I'),[0,1,2].map(function(i){return g[i]*.75+u[i]*.6-s[i]*.45}));
gl.bindTexture(gl.TEXTURE_2D,m.D);bag(0,m.p,3);bag(1,m.N,3);bag(2,m.u,2);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.drawElements(gl.TRIANGLES,m.n,m.t,0);
// Fotoğrafı çeken noktaya göre 70 dereceden fazla dönülünce görünen yüz fotoğrafta yoktur; müşteri bunu bilmeli.
var fd=Math.cos(foto[1]),c=g[0]*Math.sin(foto[0])*fd+g[1]*Math.sin(foto[1])+g[2]*Math.cos(foto[0])*fd;etiket.classList.toggle('var',c<Math.cos(70*Math.PI/180))}
function bag(i,b,n){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)}

/* ---- hareket ---- */
function dongu(t){if(!acik)return;var dt=Math.min(t-son,50)/16.7;son=t;
if(gecis){var o=sinir((t-gecis.t)/gecis.s,0,1),e=o<.5?4*o*o*o:1-Math.pow(-2*o+2,3)/2;for(var a in gecis.b)k[a]=gecis.a[a]+(gecis.b[a]-gecis.a[a])*e;if(o>=1){var bit=gecis.bit;gecis=null;if(bit)bit()}kirli=true}
else if(!Object.keys(p).length){if(oto){k.ya+=.006*dt;kirli=true}
else if(Math.abs(hiz[0])+Math.abs(hiz[1])>1e-4){k.ya+=hiz[0]*dt;egim(hiz[1]*dt);var s=Math.pow(.93,dt);hiz[0]*=s;hiz[1]*=s;kirli=true}}
if(kirli&&m){kirli=false;ciz()}requestAnimationFrame(dongu)}
function egim(x){k.di=sinir(k.di+x,-.35,1.45)}
function dur(){oto=false;gecis=null;hiz=[0,0]}
function git(b,s,bit){dur();if(sakin){for(var a in b)k[a]=b[a];kirli=true;return}
var a0={};for(a in b)a0[a]=k[a];gecis={a:a0,b:b,t:performance.now(),s:s||450,bit:bit}}
function yakin(x){k.z=sinir(k.z*x,.6,3);if(k.z<=1){k.kx=k.ky=0}kirli=true}
function fotoya(){var t=2*Math.PI,y=foto[0]+Math.round((k.ya-foto[0])/t)*t;git({ya:y,di:foto[1],z:1,kx:0,ky:0},600)}
function ilk(){k.ya=foto[0]-.9;k.di=foto[1]+.25;k.z=.85;git({ya:foto[0],di:foto[1],z:1},1100,function(){setTimeout(function(){if(acik&&!gecis&&!Object.keys(p).length&&k.ya===foto[0])oto=true},900)})}

ac.onclick=function(){d.showModal();document.documentElement.style.overflow='hidden';k={ya:foto[0],di:foto[1],z:1,kx:0,ky:0};p={};dur();acik=true;kirli=true;
if(m){if(!sakin)ilk()}else yukle();son=performance.now();requestAnimationFrame(dongu)};
d.addEventListener('close',function(){acik=false;p={};document.documentElement.style.overflow=''});
addEventListener('resize',function(){kirli=true});
tuval.addEventListener('webglcontextlost',function(o){o.preventDefault();m=CP=GP=null;if(d.open)d.close()});
alan.addEventListener('pointerdown',function(o){if(o.target.closest('button'))return;alan.setPointerCapture(o.pointerId);dur();p[o.pointerId]={x:o.clientX,y:o.clientY,t:o.timeStamp};ara=0;orta=null});
alan.addEventListener('pointermove',function(o){var q=p[o.pointerId];if(!q)return;var dx=o.clientX-q.x,dy=o.clientY-q.y,dt=Math.max(4,o.timeStamp-q.t);q.x=o.clientX;q.y=o.clientY;q.t=o.timeStamp;
var l=Object.keys(p),W=tuval.clientWidth,H=tuval.clientHeight;kirli=true;
if(l.length>1){var a=p[l[0]],b=p[l[1]],u=Math.hypot(a.x-b.x,a.y-b.y),x=(a.x+b.x)/2,y=(a.y+b.y)/2;if(ara){yakin(u/ara);kaydir((x-orta[0])/W,(y-orta[1])/H)}ara=u;orta=[x,y];return}
if(o.shiftKey){kaydir(dx/W,dy/H);return}
var h=4.4/Math.min(W,H)/Math.sqrt(k.z),a1=-dx*h,a2=dy*h;k.ya+=a1;egim(a2);hiz=[a1/dt*16.7,a2/dt*16.7]});
function kaydir(x,y){if(k.z<=1)return;k.kx=sinir(k.kx+x,-.5,.5);k.ky=sinir(k.ky-y,-.5,.5)}
['pointerup','pointercancel'].forEach(function(x){alan.addEventListener(x,function(o){var q=p[o.pointerId];delete p[o.pointerId];ara=0;orta=null;if(q&&o.timeStamp-q.t>60||sakin)hiz=[0,0]})});
alan.addEventListener('wheel',function(o){o.preventDefault();oto=false;gecis=null;yakin(Math.exp(-o.deltaY*(o.deltaMode?.04:.0012)))},{passive:false});
alan.addEventListener('dblclick',function(o){if(o.target.closest('button'))return;var r=alan.getBoundingClientRect();
if(k.z>1.3)git({z:1,kx:0,ky:0});else git({z:2.4,kx:-(o.clientX-r.left-r.width/2)/r.width*1.4,ky:(o.clientY-r.top-r.height/2)/tuval.clientHeight*1.4})});
var is={sol:function(){git({ya:k.ya-Math.PI/4})},sag:function(){git({ya:k.ya+Math.PI/4})},arti:function(){git({z:sinir(k.z*1.4,.6,3)},250)},
eksi:function(){var z=sinir(k.z/1.4,.6,3);git(z<=1?{z:z,kx:0,ky:0}:{z:z},250)},foto:fotoya,kapat:function(){d.close()}};
d.addEventListener('click',function(o){var b=o.target.closest('[data-is]');if(b)is[b.dataset.is]()});
d.addEventListener('keydown',function(o){o.stopPropagation();var x={ArrowLeft:'sol',ArrowRight:'sag','+':'arti','-':'eksi'}[o.key];if(x){o.preventDefault();is[x]()}
else if(o.key==='ArrowUp'||o.key==='ArrowDown'){o.preventDefault();git({di:sinir(k.di+(o.key==='ArrowUp'?.3:-.3),-.35,1.45)},250)}});
})();
