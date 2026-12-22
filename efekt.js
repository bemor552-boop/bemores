(function(){
var sakin=matchMedia('(prefers-reduced-motion: reduce)').matches,fare=matchMedia('(hover:hover)').matches,son=null,adli=[];
/* Sayfalar arası geçiş: tıklanan kartın görseli ürün sayfasındaki büyük görsele dönüşür, geri dönünce kartına oturur. */
function yol(u){try{return new URL(u).pathname}catch(x){return ''}}
function temizle(){adli.forEach(function(x){x.style.viewTransitionName=''});adli=[];}
function kartBul(u){var p=yol(u);if(p.indexOf('/urun/')<0)return null;
if(son&&son.isConnected&&yol(son.href)===p)return son;
return [].slice.call(document.querySelectorAll('.kart,.halka a')).filter(function(k){if(yol(k.href)!==p)return false;var r=k.getBoundingClientRect();
return r.width&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth})[0];}
function esle(u){temizle();var k=kartBul(u),i=k&&k.querySelector('img');if(!i)return;var a=document.querySelector('.ana>img');
if(a){a.style.viewTransitionName='none';adli.push(a)}i.style.viewTransitionName='urun-gorsel';adli.push(i);}
addEventListener('click',function(o){var k=o.target.closest&&o.target.closest('.kart,.halka a');if(k)son=k},true);
addEventListener('pageswap',function(o){if(o.viewTransition&&o.activation&&o.activation.entry)esle(o.activation.entry.url)});
addEventListener('pagereveal',function(o){temizle();if(!o.viewTransition)return;o.viewTransition.ready.catch(function(){});var g=window.navigation&&navigation.activation;
if(g&&g.from&&!document.querySelector('.ana'))esle(g.from.url);o.viewTransition.finished.then(temizle,temizle)});

document.addEventListener('DOMContentLoaded',function(){belir();egil();sahne();buyut();uc();});

/* Kartlar ekrana girerken öne kalkar. Baştan gizlenmez: gözlemci çalışmazsa içerik yine görünür. */
function belir(){if(sakin||!window.IntersectionObserver||!Element.prototype.animate)return;var ilk=true;
var g=new IntersectionObserver(function(l){var n=0;l.forEach(function(x){if(!x.isIntersecting)return;g.unobserve(x.target);
if(ilk&&x.boundingClientRect.top<innerHeight*.6)return;
x.target.animate([{opacity:0,transform:'perspective(900px) translateY(46px) rotateX(-16deg)'},{opacity:1,transform:'none'}],
{duration:560,delay:Math.min(n++,7)*55,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});});ilk=false;},{rootMargin:'0px 0px 30px 0px'});
document.querySelectorAll('.kart,.katlar a,.bolum-ust h2').forEach(function(x){g.observe(x)});}

function egil(){if(sakin||!fare)return;document.addEventListener('pointermove',function(o){var k=o.target.closest&&o.target.closest('.kart');if(!k)return;
var r=k.getBoundingClientRect();k.style.setProperty('--ry',((o.clientX-r.left)/r.width-.5)*12+'deg');k.style.setProperty('--rx',(.5-(o.clientY-r.top)/r.height)*9+'deg');},{passive:true});}

/* Ana sayfa: sürüklenen 3B ürün sahnesi */
function sahne(){var s=document.querySelector('.sahne');if(!s)return;var h=s.querySelector('.halka'),k=[].slice.call(h.children),n=k.length;if(n<3)return;
var ad=s.querySelector('.simdi .ad'),c=0,dur=sakin,uz=false,bas=null,kay=false;h.classList.add('hazir');
function ciz(akici){var w=k[0].offsetWidth;k.forEach(function(x,i){var d=((i-c)%n+n)%n;if(d>n/2)d-=n;var m=Math.abs(d),t=Math.min(m,1)*(d<0?-1:1);
x.style.transition=akici&&!sakin&&m<2.6?'transform .6s cubic-bezier(.2,.8,.2,1),opacity .4s':'none';
x.style.transform='translateX('+(t*w*.62+(d-t)*w*.42)+'px) translateZ('+(-m*130)+'px) rotateY('+(-t*42)+'deg)';
x.style.zIndex=100-Math.round(m*10);x.style.opacity=m>2.5?0:1;x.style.visibility=m>2.9?'hidden':'';x.tabIndex=m<.5?0:-1;});
var a=k[((Math.round(c)%n)+n)%n];if(ad.dataset.i!==a.href){ad.dataset.i=a.href;ad.href=a.href;ad.querySelector('span').textContent=a.dataset.ad;ad.querySelector('b').textContent=a.dataset.tl;s.style.setProperty('--renk',a.dataset.renk);}}
function git(y){c=Math.round(c)+y;ciz(true)}
s.querySelector('.ok.sol').onclick=function(){dur=true;git(-1)};s.querySelector('.ok.sag').onclick=function(){dur=true;git(1)};
h.addEventListener('pointerdown',function(o){if(o.button)return;bas={x:o.clientX,c:c};kay=false;dur=true});
addEventListener('pointermove',function(o){if(!bas)return;var d=o.clientX-bas.x;if(Math.abs(d)>6)kay=true;if(kay){c=bas.c-d/(k[0].offsetWidth*.7);ciz(false)}});
function birak(){if(!bas)return;bas=null;if(kay)git(0)}addEventListener('pointerup',birak);addEventListener('pointercancel',birak);
h.addEventListener('dragstart',function(o){o.preventDefault()});
h.addEventListener('click',function(o){var a=o.target.closest('a');if(kay){o.preventDefault();kay=false;return}
if(!a||o.detail===0)return;var d=((k.indexOf(a)-Math.round(c))%n+n)%n;if(d>n/2)d-=n;if(d){o.preventDefault();git(d)}});
s.addEventListener('mouseenter',function(){uz=true});s.addEventListener('mouseleave',function(){uz=false});s.addEventListener('focusin',function(){dur=true});
addEventListener('resize',function(){ciz(false)});ciz(false);setInterval(function(){if(!dur&&!uz&&!document.hidden&&s.offsetParent&&s.getBoundingClientRect().bottom>0)git(1)},3800);}

/* Ürün sayfası: fareyle gezilen yakınlaştırma */
function buyut(){var a=document.querySelector('.ana'),i=a&&a.querySelector('img');if(!i||!fare)return;
a.addEventListener('pointermove',function(o){if(o.pointerType!=='mouse'||o.target!==i){i.style.transform='';return}var r=a.getBoundingClientRect();
i.style.transformOrigin=(o.clientX-r.left)/r.width*100+'% '+(o.clientY-r.top)/r.height*100+'%';i.style.transform='scale(2)'});
a.addEventListener('pointerleave',function(){i.style.transform=''});}

/* Ürün sayfası: fotoğraflar, elle çevrilen bir prizmanın yüzlerine yerleşir */
function uc(){var d=document.querySelector('.uc'),ac=document.querySelector('.uc-ac');if(!d||!ac||!d.showModal)return;ac.hidden=false;
var alan=d.querySelector('.alan'),g=[].map.call(document.querySelectorAll('.kucuk img'),function(x){return x.src}),f=g.slice();
while(f.length<4)f=f.concat(g);var n=f.length,adim=360/n,cisim,yuz=[],S=0,R=0,ry=0,rx=-10,z=1,vy=0,oto=true,acik=false,p={},ara=0,sonT=0;
function el(s,b){var x=document.createElement('div');x.className=s;b.appendChild(x);return x}
function kur(){alan.textContent='';yuz=[];cisim=el('cisim',alan);S=Math.round(Math.min(alan.clientWidth*(n>5?.48:.58),alan.clientHeight*.7,520));
R=S/2/Math.tan(Math.PI/n);var C=S/2/Math.sin(Math.PI/n),cok=[];
f.forEach(function(u,i){var y=el('yuz',cisim);y.style.cssText='width:'+S+'px;height:'+S+'px;left:'+-S/2+'px;top:'+-S/2+'px;transform:rotateY('+i*adim+'deg) translateZ('+R+'px)';
var r=new Image;r.alt='';r.draggable=false;r.src=u;y.appendChild(r);yuz.push(y.appendChild(document.createElement('i')));
var t=(i+.5)*adim*Math.PI/180;cok.push((50+50*Math.sin(t))+'% '+(50+50*Math.cos(t))+'%')});
[-1,1].forEach(function(y){var q=el('kapak',cisim);q.style.cssText='width:'+2*C+'px;height:'+2*C+'px;left:'+-C+'px;top:'+-C+'px;clip-path:polygon('+cok.join(',')+');transform:translateY('+y*S/2+'px) rotateX(90deg)'});}
function ciz(){cisim.style.transform='translateZ('+-R+'px) scale3d('+z+','+z+','+z+') rotateX('+rx+'deg) rotateY('+ry+'deg)';
yuz.forEach(function(y,i){y.style.opacity=Math.min(.55,(1-Math.cos((ry+i*adim)*Math.PI/180))*.5)});}
function don(t){if(!acik)return;var dt=Math.min(t-sonT,40)/16;sonT=t;if(!Object.keys(p).length){if(oto)ry+=.32*dt;else{ry+=vy*dt;vy*=Math.pow(.94,dt)}}ciz();requestAnimationFrame(don)}
function yakin(k){z=Math.max(.6,Math.min(2.6,z*k))}
function cevir(y){oto=false;vy=0;var h=(Math.round(ry/adim)+y)*adim,b=ry,t0=performance.now();if(sakin){ry=h;return}
(function a(t){var o=Math.min(1,Math.max(0,(t-t0)/420));if(oto||Object.keys(p).length)return;ry=b+(h-b)*(1-Math.pow(1-o,3));if(o<1&&acik)requestAnimationFrame(a)})(t0)}
ac.onclick=function(){d.showModal();document.documentElement.style.overflow='hidden';ry=0;rx=-10;z=1;vy=0;oto=!sakin;kur();acik=true;sonT=performance.now();requestAnimationFrame(don)};
d.addEventListener('close',function(){acik=false;p={};document.documentElement.style.overflow=''});
alan.addEventListener('pointerdown',function(o){alan.setPointerCapture(o.pointerId);p[o.pointerId]={x:o.clientX,y:o.clientY};oto=false;vy=0;ara=0});
alan.addEventListener('pointermove',function(o){var q=p[o.pointerId];if(!q)return;var dx=o.clientX-q.x,dy=o.clientY-q.y;q.x=o.clientX;q.y=o.clientY;var l=Object.keys(p);
if(l.length>1){var m=Math.hypot(p[l[0]].x-p[l[1]].x,p[l[0]].y-p[l[1]].y);if(ara)yakin(m/ara);ara=m;return}
vy=dx*.35/z;ry+=vy;rx=Math.max(-40,Math.min(40,rx-dy*.25));});
['pointerup','pointercancel'].forEach(function(x){alan.addEventListener(x,function(o){delete p[o.pointerId];ara=0})});
alan.addEventListener('wheel',function(o){o.preventDefault();yakin(o.deltaY<0?1.1:.9)},{passive:false});
d.addEventListener('keydown',function(o){o.stopPropagation();if(o.key==='ArrowLeft')cevir(1);if(o.key==='ArrowRight')cevir(-1);if(o.key==='+')yakin(1.15);if(o.key==='-')yakin(.87)});
d.querySelector('[data-is=sol]').onclick=function(){cevir(1)};d.querySelector('[data-is=sag]').onclick=function(){cevir(-1)};
d.querySelector('[data-is=arti]').onclick=function(){yakin(1.2)};d.querySelector('[data-is=eksi]').onclick=function(){yakin(.83)};
d.querySelector('[data-is=kapat]').onclick=function(){d.close()};
addEventListener('resize',function(){if(acik)kur()});}
})();