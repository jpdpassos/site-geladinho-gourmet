/* =============================================
   DATA
   ============================================= */
const FLAVORS = [
  {
    id:'chocolate',
    name:'CHOCOLATE',
    color:'#4E2A1E',edge:'#1F0F0A',
    img:'assets/geladinhos/geladinho-chocolate.webp',
    side:'assets/geladinhos/geladinho-chocolate-side-v2.png',
    back:'assets/geladinhos/geladinho-chocolate-back.png',
    particles:['chocolate','cacau','raspas'],backdrop:'CACAU · CREME · CHOCOLATE',
    ingredients:'Leite, chocolate, cacau, açúcar e creme de leite.',
    price:'R$ 8,50',
    allergens:'Contém glúten, leite e derivados.'
  },
  {
    id:'morango',
    name:'MORANGO',
    color:'#C81D4E',edge:'#6E0D2A',
    img:'assets/geladinhos/geladinho-morango.webp',
    side:'assets/geladinhos/geladinho-morango-side-v2.png',
    back:'assets/geladinhos/geladinho-morango-back.png',
    particles:['morangos','gotas vermelhas'],backdrop:'MORANGO · CREME · FRUTA',
    ingredients:'Leite, morango, açúcar, creme de leite e leite em pó.',
    price:'R$ 8,50',
    allergens:'Contém leite e derivados.'
  },
  {
    id:'maracuja',
    name:'MARACUJÁ',
    color:'#E59A00',edge:'#7A4900',
    img:'assets/geladinhos/geladinho-maracuja.webp',
    side:'assets/geladinhos/geladinho-maracuja-side-v2.png',
    back:'assets/geladinhos/geladinho-maracuja-back.png',
    particles:['polpa','sementes de maracujá'],backdrop:'POLPA · SEMENTES · TROPICAL',
    ingredients:'Leite, polpa de maracujá, açúcar e creme de leite.',
    price:'R$ 8,50',
    allergens:'Contém leite e derivados.'
  },
  {
    id:'ninho-nutella',
    name:'NINHO COM NUTELLA',
    color:'#B86228',edge:'#4A220B',
    img:'assets/geladinhos/geladinho-ninho-nutella.webp',
    side:'assets/geladinhos/geladinho-ninho-nutella-side-v2.png',
    back:'assets/geladinhos/geladinho-ninho-nutella-back.png',
    particles:['creme de leite em pó','chocolate'],backdrop:'NINHO · CHOCOLATE · AVELÃ',
    ingredients:'Leite em pó, creme de leite, chocolate e avelã.',
    price:'R$ 9,50',
    allergens:'Contém leite, avelã, soja e glúten.'
  },
  {
    id:'coco',
    name:'COCO',
    color:'#1E7E7A',edge:'#0B3B39',
    img:'assets/geladinhos/geladinho-coco.webp',
    side:'assets/geladinhos/geladinho-coco-side-v2.png',
    back:'assets/geladinhos/geladinho-coco-back.png',
    particles:['coco ralado','lascas de coco'],backdrop:'COCO · CREME · FRESCOR',
    ingredients:'Leite, coco ralado, açúcar e creme de leite.',
    price:'R$ 8,50',
    allergens:'Contém leite e derivados.'
  }
];

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth <= 820;

/* =============================================
   STATE
   ============================================= */
let activeFlavor = 1; // start Morango
let cartCount = 0;
let cartItems = [];
let cartToastTimer = null;
let autoplayOn = !reduced;
let autoplayTimer = null;
let introFinished = false;
let kitSlots = [null, null, null];
let kitInteracted = false;

const heroProductStack = document.getElementById('hero-product-stack');
const heroProducts = [...document.querySelectorAll('.hero-product')];
/* =============================================
   ARC SLOT POSITIONS (logical 1440×900)
   ============================================= */
const ARC_SLOTS = [
  {dx:-860, dy:  40, scale:.45, depth: .6, tilt:-0.35},
  {dx:-452, dy:  20, scale:.55, depth: .4, tilt:-0.22},
  {dx:   0, dy:   0, scale:1.0, depth:  0, tilt:   0},
  {dx: 452, dy:  20, scale:.55, depth: .4, tilt: 0.22},
  {dx: 860, dy:  40, scale:.45, depth: .6, tilt: 0.35},
];

/* =============================================
   PARTICLES (hero)
   ============================================= */
const heroParticleContainer = document.getElementById('hero-particles');
const heroBackdropEl = document.getElementById('hero-backdrop');
const heroBackdropLabel = document.getElementById('hero-bg-label');
const heroFlavorWord = document.getElementById('hero-flavor-word');
const heroSection = document.getElementById('flavors');
let heroParticles=[];
const heroPointer={x:0,y:0};

heroSection?.addEventListener('pointermove',event=>{
  heroPointer.x=(event.clientX/innerWidth-.5)*34;
  heroPointer.y=(event.clientY/innerHeight-.5)*24;
});
heroSection?.addEventListener('pointerleave',()=>{heroPointer.x=0;heroPointer.y=0;});

function updateHeroBackdrop(){
  const flavor=FLAVORS[activeFlavor];
  if(heroBackdropEl) heroBackdropEl.style.setProperty('--hero-tone',flavor.color);
  // Hide the previous flavor immediately, then reveal the new label on the next frame.
  // This prevents old and new typography from ever being visible together.
  if(heroBackdropLabel){
    heroBackdropLabel.style.opacity='0';
    heroBackdropLabel.textContent=flavor.backdrop;
    requestAnimationFrame(()=>{heroBackdropLabel.style.opacity='.72';});
  }
  if(heroFlavorWord){
    heroFlavorWord.style.opacity='0';
    heroFlavorWord.textContent=flavor.name;
    requestAnimationFrame(()=>{heroFlavorWord.style.opacity='1';});
  }
}

function spawnHeroParticles(flav){
  heroParticles.forEach(p=>p.el.remove());
  heroParticles=[];
  if(reduced)return;
  const labels=[flav.name,...flav.particles].filter((label,index,list)=>
    list.findIndex(item=>item.toLowerCase()===label.toLowerCase())===index
  ).slice(0,4);
  const positions=[
    {x:12,y:26},{x:75,y:22},{x:16,y:67},{x:72,y:70}
  ];
  const count=labels.length;
  for(let i=0;i<count;i++){
    const el=document.createElement('div');
    el.style.cssText=`position:absolute;border-radius:50%;pointer-events:none;
      background:rgba(255,255,255,.11);backdrop-filter:blur(7px);
      font-family:'DM Mono',monospace;font-size:${9+Math.random()*5}px;
      color:rgba(255,255,255,.72);white-space:nowrap;padding:5px 10px;
      border:1px solid rgba(255,255,255,.24);letter-spacing:.04em;`;
    el.textContent=labels[i];
    const startX=positions[i].x;
    const startY=positions[i].y;
    el.style.left=startX+'%';
    el.style.top=startY+'%';
    el.style.opacity='0';
    heroParticleContainer.appendChild(el);
    heroParticles.push({
      el,x:startX,y:startY,
      vx:(Math.random()-.5)*.004,vy:(Math.random()-.5)*.004,
      depth:.45+i*.14
    });
    setTimeout(()=>{el.style.transition='opacity .6s';el.style.opacity='1';},i*60+200);
  }
}

function animateHeroParticles(){
  heroParticles.forEach(p=>{
    p.x+=p.vx; p.y+=p.vy;
    if(p.x<-5||p.x>105)p.vx*=-1;
    if(p.y<-5||p.y>105)p.vy*=-1;
    p.el.style.left=p.x+'%';
    p.el.style.top=p.y+'%';
    p.el.style.transform=`translate3d(${heroPointer.x*p.depth}px,${heroPointer.y*p.depth}px,0)`;
  });
}

/* =============================================
   INTRO
   ============================================= */
const introEl=document.getElementById('intro');
const introLogo=document.getElementById('intro-logo');
const introSkip=document.getElementById('intro-skip');
const introParticlesCanvas=document.getElementById('intro-particles');

function runIntroParticles(){
  if(reduced)return;
  const ctx=introParticlesCanvas.getContext('2d');
  introParticlesCanvas.width=innerWidth;
  introParticlesCanvas.height=innerHeight;
  const pts=Array.from({length:60},()=>({
    x:Math.random()*innerWidth,y:Math.random()*innerHeight+innerHeight,
    r:4+Math.random()*14,s:0.4+Math.random()*1.5,
    col:[`#C81D4E`,`#E59A00`,`#1E7E7A`,`#4E2A1E`,`#B86228`][Math.floor(Math.random()*5)],
    op:0.1+Math.random()*.4
  }));
  let raf;
  function draw(){
    ctx.clearRect(0,0,introParticlesCanvas.width,introParticlesCanvas.height);
    pts.forEach(p=>{
      p.y-=p.s;
      if(p.y<-p.r*2)p.y=innerHeight+p.r;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.col;ctx.globalAlpha=p.op;ctx.fill();
    });
    ctx.globalAlpha=1;
    raf=requestAnimationFrame(draw);
  }
  draw();
  return ()=>cancelAnimationFrame(raf);
}

function enterHero(){
  introEl.style.transition='opacity .5s';
  introEl.style.opacity='0';
  setTimeout(()=>{introEl.style.display='none';},520);
  document.body.classList.remove('locked');
  const nav=document.getElementById('nav');
  nav.classList.add('visible');
  document.getElementById('rings').classList.add('show');
  setTimeout(()=>{
    document.getElementById('hero-next').classList.add('show');
    document.getElementById('hero-autoplay').classList.add('show');
  },400);
  if(!reduced) spawnHeroParticles(FLAVORS[activeFlavor]);
  startAutoplay();
  introFinished=true;

  // A fragment URL can be resolved while the intro still locks the page.
  // Re-apply it after unlocking so links such as /#why open on the intended section.
  if(location.hash && location.hash !== '#flavors'){
    setTimeout(()=>{
      const target=document.querySelector(location.hash);
      if(!target)return;
      window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY,behavior:'auto'});
      updateTravelerImagePresentation();
      updateNavActiveLink();
    },0);
  }
}

function initIntro(){
  if(reduced){enterHero();return;}
  const stopParts=runIntroParticles();
  setTimeout(()=>{introLogo.classList.add('show');},800);
  setTimeout(()=>{stopParts();enterHero();},3200);
  introSkip.addEventListener('click',()=>{stopParts();enterHero();},{ once:true });
  // Fallback
  setTimeout(()=>{if(!introFinished)enterHero();},9000);
}

/* =============================================
   FLAVOR CHANGE + REVEAL
   ============================================= */
let isTransitioning=false;

function flavorGradient(flavor){
  return `radial-gradient(circle at 50% 42%,${flavor.color} 0%,${flavor.color} 38%,${flavor.edge} 120%)`;
}

function setFlavorColor(col,edge){
  document.documentElement.style.setProperty('--flav',col);
  document.documentElement.style.setProperty('--flav-edge',edge);
  document.documentElement.style.setProperty('--flav-gradient',flavorGradient({color:col,edge}));
}

function changeFlavorTo(idx, dir=1){
  if(isTransitioning)return;
  if(idx===activeFlavor)return;
  const f=FLAVORS[idx];
  if(reduced){
    setFlavorColor(f.color,f.edge);
    activeFlavor=idx;
    updateHeroUI(dir);
    return;
  }
  isTransitioning=true;
  setFlavorColor(f.color,f.edge);
  animateHeroProduct(idx,dir);
  activeFlavor=idx;
  updateHeroUI(dir);
  spawnHeroParticles(f);
  setTimeout(()=>{isTransitioning=false;},320);
}

function updateHeroUI(dir=1){
  // counter
  document.getElementById('hero-counter').textContent=
    `0${activeFlavor+1} / 05`;
  updateHeroBackdrop();
  // range glow
  document.getElementById('range-glow').style.background=
    `radial-gradient(circle,${FLAVORS[activeFlavor].color} 0%,transparent 70%)`;
  // nav active
  updateNavActiveLink();
  updateArcVisuals();
  updateTitles(dir);
}

function updateTitles(dir=1){
  const container=document.getElementById('hero-title');
  const exitClass=dir<0?'exit-right':'exit-left';
  const enterClass=dir<0?'enter-left':'enter-right';
  container.querySelectorAll('.flavor-title').forEach(el=>{
    el.classList.remove('active');
    el.classList.add(exitClass);
    setTimeout(()=>el.remove(),320);
  });
  const name=FLAVORS[activeFlavor].name;
  const div=document.createElement('div');
  div.className=`flavor-title ${enterClass}`;
  div.setAttribute('aria-label',name);
  name.split('').forEach((ch,i)=>{
    if(ch===' '){
      const sp=document.createElement('span');
      sp.style.width='.3em';sp.innerHTML='&nbsp;';div.appendChild(sp);
    } else {
      const sp=document.createElement('span');
      sp.textContent=ch;
      div.appendChild(sp);
    }
  });
  container.appendChild(div);
  requestAnimationFrame(()=>{
    div.classList.remove(enterClass);
    div.classList.add('active');
  });
}

function animateHeroProduct(nextIndex,dir=1){
  if(!heroProductStack||!heroProducts.length)return;
  const current=heroProducts[activeFlavor];
  const next=heroProducts[nextIndex];
  const exitClass=dir<0?'is-exit-right':'is-exit-left';
  const enterClass=dir<0?'is-enter-left':'is-enter-right';
  heroProducts.forEach(product=>{
    product.classList.remove('is-active','is-enter-left','is-enter-right','is-exit-left','is-exit-right');
  });
  current.classList.add('is-active');
  next.classList.add(enterClass);
  heroProductStack.offsetWidth;
  current.classList.remove('is-active');
  current.classList.add(exitClass);
  next.classList.remove(enterClass);
  next.classList.add('is-active');
  setTimeout(()=>{
    current.classList.remove(exitClass);
  },320);
}

/* =============================================
   ARC (CSS slots + 3D on canvas)
   ============================================= */
let arcSlotEls=[];
let arcDrag={active:false,startX:0,currentX:0};

function buildArc(){
  const arc=document.getElementById('arc');
  arc.innerHTML='';
  arcSlotEls=[];

  for(let s=0;s<5;s++){
    const el=document.createElement('div');
    el.className='arc-slot';
    el.dataset.slot=s;
    arc.appendChild(el);
    arcSlotEls.push(el);
  }
  updateArcVisuals();
  setupArcInteraction();
}

function getSlotFlavIndex(slotPos){
  // slotPos 0..4 relative to center, activeFlavor is center (slot 2)
  return ((activeFlavor + slotPos - 2) % 5 + 5) % 5;
}

function updateArcVisuals(){
  const W=isMobile()?390:1440;
  const H=isMobile()?780:900;
  const vw=innerWidth, vh=innerHeight;
  const sx=vw/W, sy=vh/H;

  if(isMobile()){
    // Keep side products secondary on narrow screens.
    const heights=[220,190,320,190,220];
    const mOffsets=[-250,-155,0,155,250];
    arcSlotEls.forEach((el,s)=>{
      const fi=getSlotFlavIndex(s);
      const f=FLAVORS[fi];
      const isCenter=s===2;
      const h=heights[s];
      const w=h/1.5;
      const x=W/2+mOffsets[s]-w/2;
      const y=H/2-h/2;
      const alpha=1-Math.abs(s-2)*0.28;
      const scale=isCenter?1:.55;
      el.style.cssText=`
        left:${x*sx}px;top:${y*sy}px;
        width:${w*sx}px;height:${h*sy}px;
        opacity:${isCenter?0:alpha};
        transform:scale(${scale});
        z-index:${5-Math.abs(s-2)};
        transition:all .4s var(--ease);
      `;
      if(!isCenter){
        el.classList.add('clickable');
        el.innerHTML=`<img src="${f.img}" alt="${f.name}" loading="eager" decoding="sync" fetchpriority="high" draggable="false"/>`;
        el.onclick=()=>changeFlavorTo(fi,s<2?-1:1);
      } else {
        el.innerHTML='';
        el.classList.remove('clickable');
        // 3D canvas object is positioned here via renderLoop
      }
    });
  } else {
    const heights=[330,312,430,312,330];
    const offsets=[-860,-452,0,452,860];
    const dyArr=[40,20,0,20,40];
    arcSlotEls.forEach((el,s)=>{
      const fi=getSlotFlavIndex(s);
      const f=FLAVORS[fi];
      const isCenter=s===2;
      const h=heights[s];
      const w=h/1.5;
      const x=W/2+offsets[s]-w/2;
      const y=H/2+dyArr[s]-h/2;
      const alpha=1-Math.abs(s-2)*0.25;
      const scale=1;
      el.style.cssText=`
        left:${x*sx}px;top:${y*sy}px;
        width:${w*sx}px;height:${h*sy}px;
        opacity:${isCenter?0:alpha};
        transform:rotateY(${(s-2)*-6}deg);
        z-index:${5-Math.abs(s-2)};
        transition:all .4s var(--ease);
      `;
      if(!isCenter){
        el.classList.add('clickable');
        el.innerHTML=`<img src="${f.img}" alt="${f.name}" loading="eager" decoding="sync" fetchpriority="high" draggable="false"/>`;
        el.onclick=()=>changeFlavorTo(fi,s<2?-1:1);
      } else {
        el.innerHTML='';
        el.classList.remove('clickable');
      }
    });
  }
}

function setupArcInteraction(){
  const arc=document.getElementById('arc');
  let startX=0,totalDX=0,dragged=false;

  arc.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    arc.setPointerCapture(e.pointerId);
    arc.classList.add('grabbing');
    startX=e.clientX;totalDX=0;dragged=false;
    arcDrag.active=true;
    pauseAutoplay();
  });
  arc.addEventListener('pointermove',e=>{
    if(!arcDrag.active)return;
    totalDX=e.clientX-startX;
  });
  arc.addEventListener('pointerup',e=>{
    if(!arcDrag.active)return;
    arc.classList.remove('grabbing');
    arcDrag.active=false;
    if(Math.abs(totalDX)>60){
      const dir=totalDX>0?-1:1;
      const next=((activeFlavor+dir)+5)%5;
      changeFlavorTo(next,dir);
    }
    setTimeout(startAutoplay,2000);
  });
  arc.addEventListener('pointercancel',()=>{
    arcDrag.active=false;arc.classList.remove('grabbing');
    setTimeout(startAutoplay,2000);
  });
}

/* =============================================
   KEYBOARD
   ============================================= */
document.addEventListener('keydown',e=>{
  const heroRect=document.getElementById('flavors').getBoundingClientRect();
  const heroVisible=heroRect.top<innerHeight*.4&&heroRect.bottom>innerHeight*.4;
  if(!heroVisible)return;
  if(e.key==='ArrowRight')changeFlavorTo((activeFlavor+1)%5,1);
  if(e.key==='ArrowLeft')changeFlavorTo((activeFlavor+4)%5,-1);
});

/* =============================================
   AUTOPLAY
   ============================================= */
function startAutoplay(){
  if(!autoplayOn||reduced)return;
  clearInterval(autoplayTimer);
  autoplayTimer=setInterval(()=>{
    if(document.hidden)return;
    const heroRect=document.getElementById('flavors').getBoundingClientRect();
    const vis=(Math.min(heroRect.bottom,innerHeight)-Math.max(heroRect.top,0))/innerHeight;
    if(vis<.6)return;
    changeFlavorTo((activeFlavor+1)%5,1);
  },3200);
}
function pauseAutoplay(){clearInterval(autoplayTimer);}
document.getElementById('hero-next').addEventListener('click',()=>{
  pauseAutoplay();
  changeFlavorTo((activeFlavor+1)%5,1);
  setTimeout(startAutoplay,2000);
});
document.getElementById('hero-autoplay').addEventListener('click',function(){
  autoplayOn=!autoplayOn;
  this.setAttribute('aria-pressed',autoplayOn?'true':'false');
  this.textContent=autoplayOn?'▶ AUTO':'⏸ AUTO';
  if(autoplayOn)startAutoplay();else pauseAutoplay();
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pauseAutoplay();else if(autoplayOn)startAutoplay();
});

function updateTravelerImage(){
  if(!heroProducts.length)return;
  heroProducts.forEach((product,index)=>{
    product.classList.toggle('is-active',index===activeFlavor);
    product.classList.remove('is-enter-left','is-enter-right','is-exit-left','is-exit-right');
  });
}

/* =============================================
   SCROLL HANDLER
   ============================================= */
let scrollY=0;

function onScroll(){
  scrollY=window.scrollY;
  updateNavStyle();
}
window.addEventListener('scroll',onScroll,{passive:true});

/* =============================================
   SHOP CARDS
   ============================================= */
function buildCards(){
  const grid=document.getElementById('cards-grid');
  FLAVORS.forEach((f,i)=>{
    const card=document.createElement('div');
    card.className='flavor-card';
    card.setAttribute('role','listitem');
    card.style.background=flavorGradient(f);
    card.innerHTML=`
      <div class="card-img-wrap">
        <div class="pk" id="pk-${i}">
          <img src="${f.img}" alt="${f.name}" id="card-img-${i}" loading="lazy" decoding="async" draggable="false"/>
        </div>
      </div>
      <div class="card-name">${f.name}</div>
      <div class="card-price">${f.price} / unid.</div>
      <button class="card-add" aria-label="Adicionar um geladinho de ${f.name} ao carrinho" data-idx="${i}">+</button>
    `;
    grid.appendChild(card);

    // Tilt on mouse
    card.addEventListener('mousemove',e=>{
      if(isMobile())return;
      const r=card.getBoundingClientRect();
      const mx=(e.clientX-r.left)/r.width-.5;
      const my=(e.clientY-r.top)/r.height-.5;
      card.style.transform=`perspective(600px) rotateY(${mx*12}deg) rotateX(${-my*8}deg) scale(1.05)`;
    });
    card.addEventListener('mouseleave',()=>{
      card.style.transform='';
    });

    // Squash click on img
    card.querySelector('img').addEventListener('click',function(){
      this.classList.remove('squash');
      void this.offsetWidth;
      this.classList.add('squash');
    });

    // Add to cart
    card.querySelector('.card-add').addEventListener('click',e=>{
      e.stopPropagation();
      addToCart(i, e.currentTarget);
    });
  });
}

function addToCart(idx, btn){
  const id=`single-${FLAVORS[idx].id}`;
  const existing=cartItems.find(item=>item.id===id);
  if(existing)existing.quantity+=1;
  else cartItems.push({id,type:'single',flavorIndex:idx,quantity:1});
  updateCartUI();
  renderCart();
  if(btn)flyToCart(FLAVORS[idx].img,btn);
  notifyCartAdded();
}

function addKitToCart(indices, btn){
  const flavors=[...indices];
  const id=`kit-${flavors.join('-')}`;
  const existing=cartItems.find(item=>item.id===id);
  if(existing)existing.quantity+=1;
  else cartItems.push({id,type:'kit',flavorIndices:flavors,quantity:1});
  updateCartUI();
  renderCart();
  if(btn&&!document.querySelector('.fly-item'))flyToCart(FLAVORS[flavors[0]].img,btn);
  notifyCartAdded();
}

function cartTotalUnits(){
  return cartItems.reduce((total,item)=>total+item.quantity*(item.type==='kit'?item.flavorIndices.length:1),0);
}

function updateCartUI(){
  const badge=document.getElementById('cart-badge');
  cartCount=cartTotalUnits();
  badge.textContent=cartCount;
  badge.classList.toggle('show',cartCount>0);
}

function pulseCartBadge(){
  const badge=document.getElementById('cart-badge');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
  setTimeout(()=>badge.classList.remove('bump'),480);
}

function notifyCartAdded(){
  pulseCartBadge();
  const toast=document.getElementById('cart-toast');
  toast.classList.add('show');
  clearTimeout(cartToastTimer);
  cartToastTimer=setTimeout(()=>toast.classList.remove('show'),1800);
}

function cartFlavorLabel(index){
  return FLAVORS[index].id==='ninho-nutella'?'Ninho c/ Nutella':FLAVORS[index].name.charAt(0)+FLAVORS[index].name.slice(1).toLowerCase();
}

function renderCart(){
  const empty=document.getElementById('cart-empty');
  const filled=document.getElementById('cart-filled');
  const footer=document.getElementById('cart-footer');
  const itemsEl=document.getElementById('cart-items');
  const hasItems=cartItems.length>0;
  empty.hidden=hasItems;
  filled.hidden=!hasItems;
  footer.hidden=!hasItems;
  if(!hasItems){itemsEl.innerHTML='';return;}

  itemsEl.innerHTML=cartItems.map(item=>{
    const imageIndex=item.type==='kit'?item.flavorIndices[0]:item.flavorIndex;
    const name=item.type==='kit'?'Kit 3 Geladinhos':FLAVORS[item.flavorIndex].name;
    const meta=item.type==='kit'?`Sabores: ${item.flavorIndices.map(cartFlavorLabel).join(', ')}`:'Geladinho Gourmet';
    return `<article class="cart-item" data-cart-id="${item.id}">
      <img src="${FLAVORS[imageIndex].img}" alt="${name}" loading="lazy" decoding="async"/>
      <div class="cart-item-info"><div class="cart-item-name">${name}</div><div class="cart-item-meta">${meta}</div></div>
      <button class="cart-item-remove" type="button" data-cart-action="remove" aria-label="Remover ${name}">×</button>
      <div class="cart-qty" aria-label="Quantidade de ${name}">
        <button type="button" data-cart-action="decrease" aria-label="Diminuir quantidade">−</button>
        <span>${item.quantity}</span>
        <button type="button" data-cart-action="increase" aria-label="Aumentar quantidade">+</button>
      </div>
    </article>`;
  }).join('');

  document.getElementById('cart-total-units').textContent=`Total: ${cartTotalUnits()} geladinho${cartTotalUnits()===1?'':'s'}`;
  itemsEl.querySelectorAll('[data-cart-action]').forEach(button=>{
    button.addEventListener('click',()=>{
      const card=button.closest('[data-cart-id]');
      changeCartItem(card.dataset.cartId,button.dataset.cartAction);
    });
  });
}

function changeCartItem(id,action){
  const index=cartItems.findIndex(item=>item.id===id);
  if(index===-1)return;
  if(action==='remove')cartItems.splice(index,1);
  else if(action==='increase')cartItems[index].quantity+=1;
  else if(action==='decrease'){
    cartItems[index].quantity-=1;
    if(cartItems[index].quantity<=0)cartItems.splice(index,1);
  }
  updateCartUI();
  renderCart();
}

function openCart(){
  const drawer=document.getElementById('cart-drawer');
  const overlay=document.getElementById('cart-overlay');
  drawer.classList.add('open');
  overlay.classList.add('open');
  drawer.setAttribute('aria-hidden','false');
  overlay.setAttribute('aria-hidden','false');
  document.body.classList.add('drawer-open');
  renderCart();
}

function closeCart(){
  const drawer=document.getElementById('cart-drawer');
  const overlay=document.getElementById('cart-overlay');
  drawer.classList.remove('open');
  overlay.classList.remove('open');
  drawer.setAttribute('aria-hidden','true');
  overlay.setAttribute('aria-hidden','true');
  document.body.classList.remove('drawer-open');
}

function checkoutWhatsApp(){
  if(!cartItems.length)return;
  const iceCube=String.fromCodePoint(0x1F9CA);
  const lines=[`Olá, Gelato Urbano! ${iceCube} Gostaria de fazer um pedido desses itens:`,'', '*Itens:*'];
  cartItems.forEach(item=>{
    const label=item.type==='kit'
      ? `Kit 3 Sabores (${item.flavorIndices.map(cartFlavorLabel).join(', ')})`
      : cartFlavorLabel(item.flavorIndex);
    lines.push(`• ${item.quantity}x ${label}`);
  });
  const name=document.getElementById('cart-name').value.trim();
  const address=document.getElementById('cart-address').value.trim();
  const method=document.getElementById('cart-method').value;
  lines.push('','*Atendimento:*',`• ${method}`);
  if(name)lines.push(`• Nome: ${name}`);
  if(address)lines.push(`• Endereço / Bairro: ${address}`);
  const url=`https://wa.me/5511955906678?text=${encodeURIComponent(lines.join('\n'))}`;
  window.open(url,'_blank','noopener');
}

function initCart(){
  document.getElementById('nav-cart').addEventListener('click',openCart);
  document.getElementById('cart-close').addEventListener('click',closeCart);
  document.getElementById('cart-overlay').addEventListener('click',closeCart);
  document.getElementById('cart-whatsapp').addEventListener('click',checkoutWhatsApp);
  document.getElementById('cart-choose').addEventListener('click',()=>{
    closeCart();
    document.getElementById('shop').scrollIntoView({behavior:'smooth'});
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape')closeCart();
  });
  updateCartUI();
  renderCart();
}

function flyToCart(imgSrc, origin){
  const cart=document.getElementById('nav-cart');
  const cartRect=cart.getBoundingClientRect();
  const originRect=origin.getBoundingClientRect();

  const fly=document.createElement('img');
  fly.className='fly-item';
  fly.src=imgSrc;
  fly.style.left=originRect.left+originRect.width/2-30+'px';
  fly.style.top=originRect.top+originRect.height/2-30+'px';
  document.body.appendChild(fly);

  const sx=originRect.left+originRect.width/2;
  const sy=originRect.top+originRect.height/2;
  const ex=cartRect.left+cartRect.width/2;
  const ey=cartRect.top+cartRect.height/2;

  fly.animate([
    {transform:'translate(0,0) scale(1)',opacity:1},
    {transform:`translate(${(ex-sx)*.5-30}px,${(ey-sy)*.45-80}px) scale(.8)`,opacity:.9,offset:.45},
    {transform:`translate(${ex-sx-30}px,${ey-sy-30}px) scale(.3)`,opacity:0}
  ],{duration:600,easing:'cubic-bezier(.22,.8,.24,1)'})
  .finished.then(()=>fly.remove());
}

/* =============================================
   KIT SECTION
   ============================================= */
function buildKit(){
  const thumbsCont=document.getElementById('kit-thumbs');
  FLAVORS.forEach((f,i)=>{
    const btn=document.createElement('button');
    btn.className='kit-thumb';
    btn.setAttribute('aria-label',`Adicionar ${f.name} ao kit`);
    btn.innerHTML=`<img src="${f.img}" alt="${f.name}" loading="lazy" decoding="async"/>`;
    btn.addEventListener('click',()=>{
      kitInteracted=true;
      addToKit(i);
    });
    thumbsCont.appendChild(btn);
  });

  renderKitSlots();
  document.getElementById('kit-buy').addEventListener('click',buyKit);
}

function getFirstKitAutoFill(){
  // Start with the current flavor, like the reference interaction: the
  // customer completes the remaining two choices.
  return [activeFlavor,null,null];
}

function ensureKitAutoFill(){
  if(!kitInteracted && kitSlots.every(s=>s===null)){
    const fill=getFirstKitAutoFill();
    kitSlots=[...fill];
    renderKitSlots();
  }
}

function addToKit(flavIdx){
  const empty=kitSlots.indexOf(null);
  if(empty===-1)return; // full
  kitSlots[empty]=flavIdx;
  renderKitSlots();
}

function removeFromKit(slotIdx){
  kitSlots[slotIdx]=null;
  renderKitSlots();
}

function renderKitSlots(){
  const cont=document.getElementById('kit-slots');
  cont.innerHTML='';
  const filledCount=kitSlots.filter(s=>s!==null).length;
  const full=filledCount===3;
  document.getElementById('kit-buy').disabled=!full;
  if(full) document.getElementById('kit-buy').textContent='Quero esse kit';
  else document.getElementById('kit-buy').textContent=`Escolha ${3-filledCount} sabor${3-filledCount===1?'':'es'}`;

  kitSlots.forEach((fi,si)=>{
    const slot=document.createElement('div');
    slot.className='kit-slot'+(fi!==null?' filled':'');
    slot.setAttribute('role','listitem');
    if(fi!==null){
      const f=FLAVORS[fi];
      slot.style.background=f.color+'33';
      slot.style.borderColor=f.color+'88';
      slot.innerHTML=`
        <img src="${f.img}" alt="${f.name}" loading="lazy" decoding="async"/>
        <div class="slot-name">${f.name}</div>
        <button class="slot-remove" aria-label="Remover ${f.name} do kit" data-si="${si}">×</button>
      `;
      slot.querySelector('.slot-remove').addEventListener('click',()=>{
        kitInteracted=true;removeFromKit(si);
      });
    } else {
      slot.innerHTML=`<div class="slot-empty-icon">+</div><div class="slot-name">Vazio</div>`;
    }
    cont.appendChild(slot);
  });

  // Update thumb borders
  document.querySelectorAll('.kit-thumb').forEach((el,i)=>{
    el.classList.toggle('active-flav', kitSlots.includes(i));
  });
}

function buyKit(){
  const btn=document.getElementById('kit-buy');
  if(btn.disabled)return;
  const selected=[...kitSlots];
  const slots=[...document.querySelectorAll('.kit-slot.filled')];
  let delay=0;
  addKitToCart(selected,null);
  kitSlots.forEach((fi,si)=>{
    if(fi===null)return;
    setTimeout(()=>flyKitSlot(si,fi),delay);
    delay+=220;
  });
  setTimeout(()=>{
    kitSlots=[null,null,null];
    kitInteracted=true;
    renderKitSlots();
    btn.classList.add('added');
    btn.textContent='Adicionado à sacola ✓';
    btn.style.background='var(--sage)';
    btn.style.color='#fff';
    btn.disabled=true;
    setTimeout(()=>{
      btn.classList.remove('added');
      btn.style.background='';btn.style.color='';
      btn.textContent='Escolha 3 sabores';
    },1600);
  },delay+200);
}

function flyKitSlot(si,fi){
  const cart=document.getElementById('nav-cart');
  const cartRect=cart.getBoundingClientRect();
  const slotEls=document.querySelectorAll('.kit-slot');
  if(!slotEls[si])return;
  const r=slotEls[si].getBoundingClientRect();

  const fly=document.createElement('img');
  fly.className='fly-item';
  fly.src=FLAVORS[fi].img;
  fly.style.left=r.left+r.width/2-30+'px';
  fly.style.top=r.top+'px';
  document.body.appendChild(fly);

  const sx=r.left+r.width/2;
  const sy=r.top+r.height/2;
  const ex=cartRect.left+cartRect.width/2;
  const ey=cartRect.top+cartRect.height/2;
  const arcY=Math.min(sy,ey)-(Math.abs(ey-sy)*.45+80);

  fly.animate([
    {transform:'translate(0,0) scale(1)',opacity:1},
    {transform:`translate(${(ex-sx)*.5}px,${arcY-sy}px) scale(.9)`,opacity:.85,offset:.45},
    {transform:`translate(${ex-sx-30}px,${ey-sy-30}px) scale(.25)`,opacity:0}
  ],{duration:700,easing:'cubic-bezier(.22,.8,.24,1)'})
  .finished.then(()=>fly.remove());
}

/* =============================================
   KIT OBSERVER (auto-fill on first view)
   ============================================= */
const kitObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if(e.isIntersecting) ensureKitAutoFill();
  });
},{threshold:.2});
kitObs.observe(document.getElementById('range'));

/* =============================================
   NAV STYLE
   ============================================= */
function updateNavStyle(){
  const nav=document.getElementById('nav');
  const rangeTop=document.getElementById('range').offsetTop;
  if(scrollY>=rangeTop-100){
    nav.classList.add('dark');nav.classList.remove('light');
  } else {
    nav.classList.remove('dark');nav.classList.add('light');
  }
}

function updateNavActiveLink(){
  const sections=['flavors','shop','range','contact'];
  const links=document.querySelectorAll('#nav-links a');
  const hl=document.getElementById('nav-highlight');
  let activeLink=links[0];
  sections.forEach((s,i)=>{
    const el=document.getElementById(s);
    if(el){
      const rect=el.getBoundingClientRect();
      if(rect.top<=innerHeight/2)activeLink=links[i];
    }
  });
  if(activeLink&&hl){
    links.forEach(link=>link.classList.toggle('nav-active',link===activeLink));
    const ar=activeLink.getBoundingClientRect();
    const pr=document.getElementById('nav-links').getBoundingClientRect();
    hl.style.left=(ar.left-pr.left)+'px';
    hl.style.width=ar.width+'px';
  }
}

/* =============================================
   RESIZE
   ============================================= */
window.addEventListener('resize',()=>{
  updateArcVisuals();
  // Mobile nav
  document.getElementById('nav-bottom').style.display=isMobile()?'flex':'none';
});

function updateTravelerImagePresentation(){
  if(!heroProductStack)return;
  const heroRect=document.getElementById('flavors').getBoundingClientRect();
  const shopRect=document.getElementById('shop').getBoundingClientRect();
  const heroVisible=heroRect.bottom>innerHeight*.18&&heroRect.top<innerHeight*.82;
  const shopVisible=shopRect.top<innerHeight*.78;
  const visible=heroVisible&&!shopVisible;
  heroProductStack.classList.toggle('is-visible',visible);
  heroProductStack.style.transform='translate(-50%,-50%)';
}

function render(){
  requestAnimationFrame(render);
  animateHeroParticles();
  updateTravelerImagePresentation();
}

/* =============================================
   BOOT
   ============================================= */
async function boot(){
  buildArc();
  buildCards();
  buildKit();
  updateHeroUI();
  if(isMobile()){
    document.getElementById('nav-bottom').style.display='flex';
  }
  updateTravelerImage();
  render();
  initIntro();
  onScroll();

  // Scroll-based nav update
  window.addEventListener('scroll',updateNavActiveLink,{passive:true});
  updateNavActiveLink();

  // CTA button
  document.getElementById('nav-cta').addEventListener('click',()=>{
    addToCart(activeFlavor,document.getElementById('nav-cta'));
    openCart();
  });
  initCart();
}

boot();
