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

document.addEventListener('DOMContentLoaded',function(){belir();egil();sahne();buyut();});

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
})();