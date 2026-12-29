const data = window.KKN_DATA || {};
const $ = (s, root=document) => root.querySelector(s);
const initials = name => name.split(" ").filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const scrollRevealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          scrollRevealObserver.unobserve(entry.target);
        }
      });
    },{rootMargin:"0px",threshold:.08})
  : null;
function observeScrollReveal(elements,direction="up",stagger=false){
  if(!scrollRevealObserver)return;
  Array.from(elements).forEach((element,index)=>{
    element.classList.add("scroll-reveal",`scroll-reveal-${direction}`);
    if(stagger)element.style.setProperty("--scroll-reveal-delay",`${Math.min(index,5)*85}ms`);
    scrollRevealObserver.observe(element);
  });
}
const memberGrid = $("#memberGrid");
(data.members || []).forEach((m,i)=>{
  const card=document.createElement("button"); card.className="member-card";
  card.innerHTML=`<div class="member-avatar">${m.image ? `<img src="${m.image}" alt="Foto ${m.name}">` : `<span>${initials(m.name)}</span>`}<small class="member-number">${String(i+1).padStart(2,"0")}</small></div><div class="member-role">${m.division || "Divisi belum diisi"}</div><div class="member-name">${m.name}</div><div class="member-major">${m.major || "Jurusan belum diisi"}</div><div class="member-position">${m.role || "Anggota"}</div>`;
  card.addEventListener("click",()=>openMember(m,i)); memberGrid.appendChild(card);
});
$("#memberCount").textContent=`${(data.members||[]).length} ANGGOTA`;
let memberModalCloseTimer;
function openMember(m,i){
  $("#memberModalContent").innerHTML=`${m.image ? `<img class="modal-photo" src="${m.image}" alt="Foto ${m.name}">` : `<div class="modal-avatar">${initials(m.name)}</div>`}<div class="eyebrow">ANGGOTA ${(i+1).toString().padStart(2,"0")}</div><h3>${m.name}</h3><p>${m.major || "Program Studi"} · ${m.role || "Anggota"}</p><p>${m.bio || "Anggota kelompok KKN."}</p><p><b>Divisi:</b> ${m.division || "-"}</p>`;
  $("#memberModal").classList.add("open"); $("#memberModal").setAttribute("aria-hidden","false");
  window.clearTimeout(memberModalCloseTimer);
  memberModalCloseTimer=window.setTimeout(closeMember,5000);
}
$(".modal-close").addEventListener("click",closeMember);
function closeMember(){
  window.clearTimeout(memberModalCloseTimer);
  memberModalCloseTimer=undefined;
  $("#memberModal").classList.remove("open");
  $("#memberModal").setAttribute("aria-hidden","true");
}
function closeMemberOnUserScroll(){
  if($("#memberModal").classList.contains("open"))closeMember();
}
window.addEventListener("wheel",closeMemberOnUserScroll,{passive:true});
window.addEventListener("touchmove",closeMemberOnUserScroll,{passive:true});
const programGrid=$("#programGrid");
function renderPrograms(filter="Semua"){
  if(scrollRevealObserver)programGrid.querySelectorAll(".scroll-reveal").forEach(element=>scrollRevealObserver.unobserve(element));
  programGrid.innerHTML="";
  const programs=(data.programs||[]).filter(p=>filter==="Semua"||p.category===filter);
  programs.forEach((p,index)=>{
    const el=document.createElement("article");el.className="program-card";
    if(filter==="Semua"&&programs.length%2===1&&index===programs.length-1)el.classList.add("program-card-centered");
    const icon=p.iconImage
      ? `<img src="${p.iconImage}" alt="">`
      : p.icon||"✳";
    el.innerHTML=`<div class="program-top"><span class="program-category">${p.category.toUpperCase()}</span><span class="program-icon">${icon}</span></div><h3>${p.title}</h3><p>${p.description}</p><div class="program-meta"><span>${p.target}</span><span>${p.status}</span></div>`;
    programGrid.appendChild(el);
  });
  observeScrollReveal(programGrid.querySelectorAll(".program-card"),"up",true);
}
renderPrograms();
$("#programFilters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;document.querySelectorAll(".filter-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");renderPrograms(b.dataset.filter);});
const timeline=$("#timeline");
(data.timeline||[]).forEach(t=>{const el=document.createElement("article");el.className="timeline-item";el.innerHTML=`<div class="timeline-date">${t.date}</div><div><h3>${t.title}</h3><p>${t.description}</p></div>`;timeline.appendChild(el);});
function observeStaggeredReveal(container,selector){
  if(!("IntersectionObserver" in window))return;
  container.classList.add("reveal-ready");
  const revealQueue=[];
  let revealTimer=null;
  const revealNext=()=>{
    const item=revealQueue.shift();
    if(!item){revealTimer=null;return;}
    item.classList.add("is-visible");
    revealTimer=window.setTimeout(revealNext,240);
  };
  const items=Array.from(container.querySelectorAll(selector));
  const observer=new IntersectionObserver((entries,currentObserver)=>{
    entries.filter(entry=>entry.isIntersecting)
      .sort((a,b)=>items.indexOf(a.target)-items.indexOf(b.target))
      .forEach(entry=>{
        currentObserver.unobserve(entry.target);
        revealQueue.push(entry.target);
      });
    if(revealTimer===null){
      revealNext();
    }
  },{rootMargin:"0px 0px -18% 0px",threshold:.12});
  items.forEach(item=>observer.observe(item));
}
observeStaggeredReveal(memberGrid,".member-card");
observeStaggeredReveal(timeline,".timeline-item");
observeScrollReveal(document.querySelectorAll(".site-header .brand, .site-header .main-nav, .site-header .nav-cta"),"up",true);
observeScrollReveal(document.querySelectorAll(".hero-copy, .section-heading, .village-visual, .map-story, .contact-inner > div:first-child"),"left");
observeScrollReveal(document.querySelectorAll(".hero-art, .village-info, .journey-map, .contact-card"),"right");
observeScrollReveal(document.querySelectorAll(".scroll-cue, .intro-strip, .member-toolbar, .potential-row > div, .filter-row, .gallery-player, .gallery-hint, .site-footer > *"),"up",true);
$("#year").textContent=new Date().getFullYear();
const campusCoordinates=data.campusCoordinates;
const villageCoordinates=data.villageCoordinates;
const routeCoordinates=[campusCoordinates.lat,campusCoordinates.lon,villageCoordinates.lat,villageCoordinates.lon];
if(!routeCoordinates.every(Number.isFinite))throw new Error("Koordinat kampus dan desa harus berupa angka.");
const campusPoint=[campusCoordinates.lat,campusCoordinates.lon];
const villagePoint=[villageCoordinates.lat,villageCoordinates.lon];
const destinationQuery=encodeURIComponent(`${villageCoordinates.lat},${villageCoordinates.lon}`);
$("#mapLink").href=`https://www.google.com/maps/search/?api=1&query=${destinationQuery}`;
const journeyScroll=$("#journeyScroll");
const journeyMap=$("#journeyMap");
const villageMap=$("#villageMap");
if(!window.L){
  journeyScroll.classList.add("map-unavailable");
  journeyMap.classList.add("map-unavailable");
  villageMap.textContent="Peta belum dapat dimuat. Periksa koneksi internet lalu coba lagi.";
  console.error("Leaflet gagal dimuat; peta perjalanan tidak dapat ditampilkan.");
}else{
  const map=L.map(villageMap,{zoomControl:false,scrollWheelZoom:false,zoomSnap:.01}).setView([-2.5,118],4);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:18,
    attribution:"&copy; OpenStreetMap"
  }).addTo(map);
  const villagePin=L.divIcon({
    className:"journey-pin",
    iconSize:[28,38],
    iconAnchor:[14,38],
    html:'<svg width="28" height="38" viewBox="0 0 28 38" aria-hidden="true"><path d="M14 0C6 0 0 6 0 14c0 10 14 24 14 24s14-14 14-24C28 6 22 0 14 0z" fill="#E9DDD3"/><circle cx="14" cy="14" r="5" fill="#3B2418"/></svg>'
  });
  L.circleMarker(campusPoint,{
    radius:5,
    color:"#3B2418",
    weight:2,
    fillColor:"#E9DDD3",
    fillOpacity:1
  }).addTo(map).bindTooltip("Universitas Siliwangi");
  L.marker(villagePoint,{icon:villagePin}).addTo(map).bindTooltip("Desa Cipaingeun");
  const journeyLine=L.polyline([],{
    color:"#E9DDD3",
    weight:3,
    dashArray:"6 8",
    lineCap:"round"
  }).addTo(map);
  const routeBounds=L.latLngBounds(campusPoint,villagePoint);
  const routeCenter=routeBounds.getCenter();
  let routeZoom=map.getBoundsZoom(routeBounds,false,L.point(40,40));
  const controlPoint=[
    (campusPoint[0]+villagePoint[0])/2+(villagePoint[1]-campusPoint[1])*.25,
    (campusPoint[1]+villagePoint[1])/2-(villagePoint[0]-campusPoint[0])*.25
  ];
  const routePoints=Array.from({length:41},(_,index)=>{
    const t=index/40;
    const inverse=1-t;
    return[
      inverse*inverse*campusPoint[0]+2*inverse*t*controlPoint[0]+t*t*villagePoint[0],
      inverse*inverse*campusPoint[1]+2*inverse*t*controlPoint[1]+t*t*villagePoint[1]
    ];
  });
  const journeyTraveler=L.circleMarker(campusPoint,{
    radius:5,
    color:"#3B2418",
    weight:2,
    fillColor:"#D6A75A",
    fillOpacity:1
  }).addTo(map);
  const journeyStamp=$("#journeyStamp");
  const journeyReducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playbackFrame=0;
  let playbackToken=0;
  let playbackResolve=null;
  let journeyPlaying=false;
  const clamp=value=>Math.max(0,Math.min(1,value));
  const ease=value=>value*value*(3-2*value);
  const interpolate=(start,end,progress)=>start+(end-start)*progress;
  const drawJourneyRoute=progress=>{
    if(progress<=0){
      journeyLine.setLatLngs([]);
      journeyTraveler.setLatLng(campusPoint);
      return;
    }
    if(progress>=1){
      journeyLine.setLatLngs(routePoints);
      journeyTraveler.setLatLng(villagePoint);
      return;
    }
    const position=progress*(routePoints.length-1);
    const index=Math.floor(position);
    const fraction=position-index;
    const start=routePoints[index];
    const end=routePoints[index+1];
    const current=[
      interpolate(start[0],end[0],fraction),
      interpolate(start[1],end[1],fraction)
    ];
    journeyLine.setLatLngs(routePoints.slice(0,index+1).concat([current]));
    journeyTraveler.setLatLng(current);
  };
  const renderJourneyProgress=progress=>{
    let center;
    let zoom;
    if(progress<.18){
      const stage=ease(progress/.18);
      center=[
        interpolate(-2.5,-6.9,stage),
        interpolate(118,107.6,stage)
      ];
      zoom=interpolate(4,8,stage);
    }else if(progress<.32){
      const stage=ease((progress-.18)/.14);
      center=[
        interpolate(-6.9,routeCenter.lat,stage),
        interpolate(107.6,routeCenter.lng,stage)
      ];
      zoom=interpolate(8,routeZoom,stage);
    }else if(progress<.78){
      center=[routeCenter.lat,routeCenter.lng];
      zoom=routeZoom;
    }else{
      const stage=ease((progress-.78)/.22);
      center=[
        interpolate(routeCenter.lat,villagePoint[0],stage),
        interpolate(routeCenter.lng,villagePoint[1],stage)
      ];
      zoom=interpolate(routeZoom,13,stage);
    }
    map.setView(center,zoom,{animate:false});
    drawJourneyRoute(clamp((progress-.32)/.46));
    journeyStamp.classList.toggle("is-visible",progress>=.9);
  };
  const flyJourneyMap=(token,move)=>new Promise(resolve=>{
    const finish=()=>{
      map.off("moveend",finish);
      resolve(token===playbackToken);
    };
    map.once("moveend",finish);
    move();
  });
  const animateJourneyRoute=(token,duration)=>new Promise(resolve=>{
    let startTime=null;
    playbackResolve=resolve;
    const drawFrame=timestamp=>{
      if(token!==playbackToken){
        playbackFrame=0;
        playbackResolve=null;
        resolve(false);
        return;
      }
      if(startTime===null)startTime=timestamp;
      const progress=clamp((timestamp-startTime)/duration);
      drawJourneyRoute(ease(progress));
      if(progress<1){
        playbackFrame=window.requestAnimationFrame(drawFrame);
      }else{
        playbackFrame=0;
        playbackResolve=null;
        resolve(true);
      }
    };
    playbackFrame=window.requestAnimationFrame(drawFrame);
  });
  const cancelJourneyPlayback=()=>{
    if(!journeyPlaying)return;
    journeyPlaying=false;
    playbackToken++;
    if(playbackFrame)window.cancelAnimationFrame(playbackFrame);
    playbackFrame=0;
    if(playbackResolve){
      const resolve=playbackResolve;
      playbackResolve=null;
      resolve(false);
    }
    map.stop();
  };
  const playJourney=()=>{
    cancelJourneyPlayback();
    const token=++playbackToken;
    journeyPlaying=true;
    journeyStamp.classList.remove("is-visible");
    drawJourneyRoute(0);
    const play=async()=>{
      const worldCenter=L.latLng(-2.5,118);
      const currentCenter=map.getCenter();
      const needsReset=currentCenter.distanceTo(worldCenter)>100||Math.abs(map.getZoom()-4)>.02;
      if(needsReset){
        const reset=await flyJourneyMap(token,()=>map.flyTo(worldCenter,4,{duration:1.5}));
        if(!reset)return;
      }
      await new Promise(resolve=>window.setTimeout(resolve,300));
      if(token!==playbackToken)return;
      const toRegion=await flyJourneyMap(token,()=>map.flyTo([-6.9,107.6],8,{duration:2.5}));
      if(!toRegion)return;
      const fitRoute=await flyJourneyMap(token,()=>map.flyToBounds(routeBounds,{padding:[40,40],duration:1.9}));
      if(!fitRoute)return;
      const routeDrawn=await animateJourneyRoute(token,2600);
      if(!routeDrawn)return;
      const toVillage=await flyJourneyMap(token,()=>map.flyTo(villagePoint,13,{duration:1.9}));
      if(!toVillage)return;
      journeyStamp.classList.add("is-visible");
      journeyPlaying=false;
    };
    play();
  };
  $("#journeyReplay").addEventListener("click",playJourney);
  window.addEventListener("resize",()=>{
    map.invalidateSize();
    routeZoom=map.getBoundsZoom(routeBounds,false,L.point(40,40));
  });
  map.invalidateSize();
  renderJourneyProgress(0);
  const journeyAutoplayObserver=new IntersectionObserver((entries,currentObserver)=>{
    if(entries.some(entry=>entry.isIntersecting)){
      currentObserver.disconnect();
      playJourney();
    }
  },{threshold:.35});
  journeyAutoplayObserver.observe(journeyMap);
}
const wa=(data.whatsapp||"").replace(/\D/g,"")||"62";
const productGrid=$("#productGrid");
const productPagination=$("#productPagination");
const productFormLink=$("#productFormLink");
const productConfig=window.KKN_CONFIG||{};
const productsPerPage=6;
let approvedProducts=[];
let currentProductPage=1;
const productLightbox=$("#productLightbox");
const productLightboxImage=$("#productLightboxImage");
const productLightboxTitle=$("#productLightboxTitle");
let productLightboxImages=[];
let productLightboxIndex=0;
let productLightboxZoom=1;
let productLightboxOffsetX=0;
let productLightboxOffsetY=0;
const productLightboxPointers=new Map();
let productLightboxDragStart=null;
let productLightboxPinchDistance=0;
let productLightboxPinchZoom=1;

function productLightboxDistance(){
  const points=[...productLightboxPointers.values()];
  if(points.length<2)return 0;
  return Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
}

function applyProductLightboxTransform(){
  if(productLightboxZoom<=1){
    productLightboxOffsetX=0;
    productLightboxOffsetY=0;
  }
  productLightboxImage.style.transform=`translate(${productLightboxOffsetX}px,${productLightboxOffsetY}px) scale(${productLightboxZoom})`;
}

function normalizeWhatsapp(value){
  let number=String(value||"").replace(/\D/g,"");
  if(number.startsWith("0"))number=`62${number.slice(1)}`;
  else if(number.startsWith("8"))number=`62${number}`;
  return number;
}

function renderProductLightbox(){
  if(!productLightboxImages.length)return;
  productLightboxImage.src=productLightboxImages[productLightboxIndex];
  applyProductLightboxTransform();
  productLightboxTitle.textContent=`${productLightboxTitle.dataset.name||"Foto produk"} · ${productLightboxIndex+1}/${productLightboxImages.length}`;
  const multiple=productLightboxImages.length>1;
  $("#productLightboxPrev").hidden=!multiple;
  $("#productLightboxNext").hidden=!multiple;
}

function openProductLightbox(images,index,name){
  productLightboxImages=images;
  productLightboxIndex=index;
  productLightboxZoom=1;
  productLightboxOffsetX=0;
  productLightboxOffsetY=0;
  productLightboxTitle.dataset.name=name||"Foto produk";
  renderProductLightbox();
  productLightbox.classList.add("open");
  productLightbox.setAttribute("aria-hidden","false");
}

function changeProductLightboxZoom(amount){
  productLightboxZoom=Math.max(.75,Math.min(3,productLightboxZoom+amount));
  applyProductLightboxTransform();
}

function closeProductLightbox(){
  productLightbox.classList.remove("open");
  productLightbox.setAttribute("aria-hidden","true");
  productLightboxImage.removeAttribute("src");
}

$("#productLightboxClose").addEventListener("click",closeProductLightbox);
$("[data-product-lightbox-close]").addEventListener("click",closeProductLightbox);
$("#productLightboxPrev").addEventListener("click",()=>{
  productLightboxIndex=(productLightboxIndex-1+productLightboxImages.length)%productLightboxImages.length;
  renderProductLightbox();
});
$("#productLightboxNext").addEventListener("click",()=>{
  productLightboxIndex=(productLightboxIndex+1)%productLightboxImages.length;
  renderProductLightbox();
});
$("#productLightboxZoomOut").addEventListener("click",()=>changeProductLightboxZoom(-.25));
$("#productLightboxZoomReset").addEventListener("click",()=>{
  productLightboxZoom=1;
  productLightboxOffsetX=0;
  productLightboxOffsetY=0;
  renderProductLightbox();
});
$("#productLightboxZoomIn").addEventListener("click",()=>changeProductLightboxZoom(.25));
productLightboxImage.addEventListener("pointerdown",event=>{
  event.preventDefault();
  productLightboxImage.setPointerCapture(event.pointerId);
  productLightboxPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(productLightboxPointers.size===1){
    productLightboxDragStart={x:event.clientX,y:event.clientY,offsetX:productLightboxOffsetX,offsetY:productLightboxOffsetY};
    productLightboxImage.classList.add("is-dragging");
  }else if(productLightboxPointers.size===2){
    productLightboxPinchDistance=productLightboxDistance();
    productLightboxPinchZoom=productLightboxZoom;
  }
});
productLightboxImage.addEventListener("pointermove",event=>{
  if(!productLightboxPointers.has(event.pointerId))return;
  event.preventDefault();
  productLightboxPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(productLightboxPointers.size>=2&&productLightboxPinchDistance){
    productLightboxZoom=Math.max(.75,Math.min(3,productLightboxPinchZoom*(productLightboxDistance()/productLightboxPinchDistance)));
    applyProductLightboxTransform();
  }else if(productLightboxDragStart&&productLightboxZoom>1){
    productLightboxOffsetX=productLightboxDragStart.offsetX+event.clientX-productLightboxDragStart.x;
    productLightboxOffsetY=productLightboxDragStart.offsetY+event.clientY-productLightboxDragStart.y;
    applyProductLightboxTransform();
  }
});
const endProductLightboxPointer=event=>{
  productLightboxPointers.delete(event.pointerId);
  if(productLightboxPointers.size===0){
    productLightboxDragStart=null;
    productLightboxPinchDistance=0;
    productLightboxImage.classList.remove("is-dragging");
  }else if(productLightboxPointers.size===1){
    const point=[...productLightboxPointers.values()][0];
    productLightboxDragStart={x:point.x,y:point.y,offsetX:productLightboxOffsetX,offsetY:productLightboxOffsetY};
    productLightboxPinchDistance=0;
  }
};
productLightboxImage.addEventListener("pointerup",endProductLightboxPointer);
productLightboxImage.addEventListener("pointercancel",endProductLightboxPointer);
productLightbox.addEventListener("wheel",event=>{
  if(!productLightbox.classList.contains("open"))return;
  event.preventDefault();
  changeProductLightboxZoom(event.deltaY<0?.15:-.15);
},{passive:false});
window.addEventListener("keydown",event=>{
  if(!productLightbox.classList.contains("open"))return;
  if(event.key==="Escape")closeProductLightbox();
  if(event.key==="ArrowLeft")$("#productLightboxPrev").click();
  if(event.key==="ArrowRight")$("#productLightboxNext").click();
});

function createProductCard(product){
  const sellerWhatsapp=normalizeWhatsapp(product.sellerWhatsapp);
  const card=document.createElement("article");
  card.className="product-card";

  const visual=document.createElement("div");
  const images=Array.isArray(product.images)&&product.images.length
    ? product.images
    : (product.image?[product.image]:[]);
  visual.className=`product-visual product-gallery gallery-count-${Math.min(images.length,5)}`;
  if(images.length){
    images.slice(0,5).forEach((src,index)=>{
      const image=document.createElement("img");
      image.src=src;
      image.alt=`${product.name} - foto ${index+1}`;
      image.loading="lazy";
      image.tabIndex=0;
      image.addEventListener("error",()=>{
        if(!image.dataset.fallbackTried){
          const match=image.src.match(/[?&]id=([^&]+)/);
          if(match){
            image.dataset.fallbackTried="true";
            image.src=`https://drive.google.com/uc?export=view&id=${encodeURIComponent(match[1])}`;
            return;
          }
        }
        image.remove();
        const remaining=visual.querySelectorAll("img").length;
        visual.className=visual.className.replace(/gallery-count-\d/,`gallery-count-${Math.min(remaining,5)}`);
        if(!remaining){
          const placeholder=document.createElement("span");
          placeholder.className="product-image-placeholder";
          placeholder.textContent="FOTO TIDAK DAPAT DIAKSES";
          visual.appendChild(placeholder);
        }
      });
      image.addEventListener("click",event=>{
        event.preventDefault();
        event.stopPropagation();
        openProductLightbox(images.slice(0,5),index,product.name);
      });
      image.addEventListener("keydown",event=>{
        if(event.key!=="Enter"&&event.key!==" ")return;
        event.preventDefault();
        openProductLightbox(images.slice(0,5),index,product.name);
      });
      visual.appendChild(image);
    });
  }else{
    const placeholder=document.createElement("span");
    placeholder.className="product-image-placeholder";
    placeholder.textContent="FOTO PRODUK";
    visual.appendChild(placeholder);
  }

  const content=document.createElement("div");
  content.className="product-content";
  const title=document.createElement("h3");
  title.textContent=product.name;
  const description=document.createElement("p");
  description.textContent=product.description;
  const price=document.createElement("span");
  price.className="product-price";
  price.textContent=product.price;
  const seller=document.createElement("div");
  seller.className="product-seller";
  const sellerRow=document.createElement("div");
  sellerRow.className="seller-detail";
  const sellerLabel=document.createElement("small");
  sellerLabel.textContent="PENJUAL";
  const sellerValue=document.createElement("span");
  sellerValue.textContent=product.sellerName||"Nama penjual belum diisi";
  sellerRow.append(sellerLabel,sellerValue);
  const addressRow=document.createElement("div");
  addressRow.className="seller-detail";
  const addressLabel=document.createElement("small");
  addressLabel.textContent="ALAMAT";
  const addressValue=document.createElement("span");
  addressValue.textContent=product.sellerAddress||"Alamat penjual belum diisi";
  addressRow.append(addressLabel,addressValue);
  seller.append(sellerRow,addressRow);
  const action=document.createElement("a");
  action.className="product-card-action";
  action.href=`https://wa.me/${sellerWhatsapp}?text=${encodeURIComponent(`Halo, saya tertarik dengan ${product.name}. Boleh minta informasi lebih lanjut?`)}`;
  action.rel="noopener noreferrer";
  action.textContent=sellerWhatsapp?"Tanya via WhatsApp ↗":"Nomor WhatsApp belum diisi";
  if(!sellerWhatsapp){
    action.href="#";
    action.removeAttribute("target");
    action.addEventListener("click",event=>event.preventDefault());
  }
  content.append(title,description,price,seller,action);
  card.append(visual,content);
  return card;
}

function renderProductPagination(){
  const pageCount=Math.ceil(approvedProducts.length/productsPerPage);
  productPagination.innerHTML="";
  productPagination.hidden=pageCount<=1;
  if(pageCount<=1)return;
  const previous=document.createElement("button");
  previous.type="button";
  previous.className="product-page-arrow";
  previous.textContent="‹";
  previous.setAttribute("aria-label","Halaman sebelumnya");
  previous.disabled=currentProductPage===1;
  previous.addEventListener("click",()=>renderProducts(approvedProducts,currentProductPage-1));
  productPagination.appendChild(previous);
  for(let page=1;page<=pageCount;page+=1){
    const button=document.createElement("button");
    button.type="button";
    button.className=`product-page-number${page===currentProductPage?" active":""}`;
    button.textContent=page;
    button.setAttribute("aria-label",`Halaman ${page}`);
    button.setAttribute("aria-current",page===currentProductPage?"page":"false");
    button.addEventListener("click",()=>renderProducts(approvedProducts,page));
    productPagination.appendChild(button);
  }
  const next=document.createElement("button");
  next.type="button";
  next.className="product-page-arrow";
  next.textContent="›";
  next.setAttribute("aria-label","Halaman berikutnya");
  next.disabled=currentProductPage===pageCount;
  next.addEventListener("click",()=>renderProducts(approvedProducts,currentProductPage+1));
  productPagination.appendChild(next);
}

function renderProducts(products,page=1){
  approvedProducts=Array.isArray(products)?products:[];
  const pageCount=Math.max(1,Math.ceil(approvedProducts.length/productsPerPage));
  currentProductPage=Math.max(1,Math.min(pageCount,page));
  productGrid.innerHTML="";
  const start=(currentProductPage-1)*productsPerPage;
  approvedProducts.slice(start,start+productsPerPage).forEach(product=>productGrid.appendChild(createProductCard(product)));
  renderProductPagination();
  observeScrollReveal(productGrid.querySelectorAll(".product-card"),"up",true);
}

function requestProductsJsonp(endpoint,timeoutMs){
  return new Promise((resolve,reject)=>{
    const callbackName=`kknProducts_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script=document.createElement("script");
    const separator=endpoint.includes("?")?"&":"?";
    let timer=0;
    const cleanup=()=>{
      window.clearTimeout(timer);
      delete window[callbackName];
      script.remove();
    };
    window[callbackName]=payload=>{
      cleanup();
      resolve(payload);
    };
    script.onerror=()=>{
      cleanup();
      reject(new Error("Web App Apps Script tidak dapat diakses"));
    };
    timer=window.setTimeout(()=>{
      cleanup();
      reject(new Error("Permintaan produk melewati batas waktu"));
    },timeoutMs);
    script.src=`${endpoint}${separator}action=products&callback=${encodeURIComponent(callbackName)}`;
    document.head.appendChild(script);
  });
}

async function loadApprovedProducts(){
  const endpoint=String(productConfig.googleAppsScriptUrl||"").trim();
  if(!endpoint){
    renderProducts([]);
    return;
  }
  try{
    const payload=await requestProductsJsonp(endpoint,Number(productConfig.requestTimeoutMs)||10000);
    if(!payload||payload.ok!==true||!Array.isArray(payload.products))throw new Error("Format data produk tidak valid");
    renderProducts(payload.products);
  }catch(error){
    console.error("Gagal memuat produk warga:",error);
    renderProducts([]);
  }
}

if(productFormLink&&productConfig.googleFormUrl){
  productFormLink.href=productConfig.googleFormUrl;
  productFormLink.hidden=false;
}
loadApprovedProducts();
const toggle=$("#menuToggle"),nav=$("#mainNav");toggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle.setAttribute("aria-expanded","false");}));
document.querySelectorAll('.brand[href="#top"]').forEach(link=>link.addEventListener("click",event=>{
  event.preventDefault();
  history.replaceState(null,"","#top");
  scrollPageToTop();
}));
let scrollToTopFrame=0;
function scrollPageToTop(){
  if(scrollToTopFrame)window.cancelAnimationFrame(scrollToTopFrame);
  const startY=window.scrollY;
  if(prefersReducedMotion||startY===0){
    window.scrollTo({top:0,behavior:"instant"});
    return;
  }
  const duration=Math.min(850,Math.max(400,startY*.055));
  let startTime;
  const animate=timestamp=>{
    if(startTime===undefined)startTime=timestamp;
    const progress=Math.min((timestamp-startTime)/duration,1);
    const eased=1-Math.pow(1-progress,3);
    window.scrollTo({top:startY*(1-eased),behavior:"instant"});
    if(progress<1)scrollToTopFrame=window.requestAnimationFrame(animate);
    else scrollToTopFrame=0;
  };
  scrollToTopFrame=window.requestAnimationFrame(animate);
}
window.addEventListener("wheel",()=>{if(scrollToTopFrame)window.cancelAnimationFrame(scrollToTopFrame);scrollToTopFrame=0;},{passive:true});
window.addEventListener("touchstart",()=>{if(scrollToTopFrame)window.cancelAnimationFrame(scrollToTopFrame);scrollToTopFrame=0;},{passive:true});
const back=$("#backTop");window.addEventListener("scroll",()=>back.classList.toggle("show",window.scrollY>500));back.addEventListener("click",scrollPageToTop);
const sections=[...document.querySelectorAll("main section[id]")];const navLinks=[...nav.querySelectorAll("a")];
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){navLinks.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+entry.target.id));}}),{rootMargin:"-35% 0px -55% 0px"});sections.forEach(s=>observer.observe(s));
const heroWords=Array.from(document.querySelectorAll(".hero-word"));
if(heroWords.length){
  const heroLetters=[];
  heroWords.forEach(word=>{
    const letters=Array.from(word.textContent);
    const letterElements=letters.map(letter=>{
      const element=document.createElement("span");
      element.className="hero-letter";
      element.textContent=letter;
      return element;
    });
    word.replaceChildren(...letterElements);
    heroLetters.push(...letterElements);
  });
  let head=0;
  const paintHeroSnake=()=>{
    heroLetters.forEach((letter,index)=>{
      const distance=(head-index+heroLetters.length)%heroLetters.length;
      const trailClass=distance>0&&distance<=6?` is-tail-${distance}`:"";
      letter.className=`hero-letter${index===head?" is-head":trailClass}`;
    });
    head=(head+1)%heroLetters.length;
  };
  paintHeroSnake();
  let heroSnakeTimer=0;
  const startHeroSnake=()=>{
    if(!heroSnakeTimer&&!document.hidden)heroSnakeTimer=window.setInterval(paintHeroSnake,200);
  };
  const stopHeroSnake=()=>{
    window.clearInterval(heroSnakeTimer);
    heroSnakeTimer=0;
  };
  startHeroSnake();
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)stopHeroSnake();
    else startHeroSnake();
  });
}
const heroSlides=[...document.querySelectorAll(".hero-slide")];
if(heroSlides.length>1){
  let heroSlideIndex=0;
  let heroSlideTimer=0;
  const showHeroSlide=()=>{
    heroSlideIndex=(heroSlideIndex+1)%heroSlides.length;
    heroSlides.forEach((slide,index)=>slide.classList.toggle("is-active",index===heroSlideIndex));
  };
  const startHeroSlideshow=()=>{
    if(heroSlideTimer||document.hidden)return;
    heroSlideTimer=window.setInterval(showHeroSlide,4500);
  };
  const stopHeroSlideshow=()=>{
    if(!heroSlideTimer)return;
    window.clearInterval(heroSlideTimer);
    heroSlideTimer=0;
  };
  startHeroSlideshow();
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden)stopHeroSlideshow();
    else startHeroSlideshow();
  });
}
const galleryStage=$("#galleryStage");
const galleryPlayer=$("#galleryPlayer");
const galleryLayers=[$("#galleryLayer0"),$("#galleryLayer1")];
const galleryFrontVideo=$("#galleryFrontVideo");
const galleryItems=Array.isArray(data.gallery)?data.gallery:[];
const galleryDuration=Number(data.galleryDuration)>0?Number(data.galleryDuration):6000;
const galleryProgress=$("#galleryProgress");
const galleryReel=$("#galleryReel");
const gallerySegments=[];
const galleryThumbs=[];
let galleryCurrent=-1;
let gallerySide=0;
let galleryStarted=false;
let galleryPlaying=false;
let galleryTimer=0;
let galleryStartTime=0;
let galleryRemaining=galleryDuration;
let galleryFrontPlaying=false;

function galleryTitle(item,index){
  return item.title||item.caption||`Dokumentasi ${index+1}`;
}
function gallerySource(item){
  return item.src||item.image||"";
}
function galleryIsVideo(item,source){
  return item.type==="video"||(!item.type&&/\.(mp4|webm|ogg)(?:[?#]|$)/i.test(source));
}
function makeGalleryPlaceholder(item,index,thumb){
  const placeholder=document.createElement("span");
  placeholder.className=thumb?"gallery-thumb-placeholder":"gallery-media-placeholder";
  placeholder.textContent=galleryTitle(item,index);
  placeholder.style.setProperty("--thumb-color",`hsl(${(index*53+205)%360} 42% 34%)`);
  return placeholder;
}
function galleryMediaError(item,index,layer){
  if(galleryCurrent!==index)return;
  const media=layer.querySelector("img, video");
  if(media){
    const placeholder=makeGalleryPlaceholder(item,index,false);
    placeholder.dataset.mediaError=galleryIsVideo(item,gallerySource(item))?"video":"image";
    media.replaceWith(placeholder);
  }
  $("#galleryDescription").textContent="File dokumentasi tidak dapat dimuat. Periksa kembali alamat atau format file.";
  galleryPlaying=false;
  window.clearTimeout(galleryTimer);
  $("#galleryPlayer").classList.remove("is-video-gate");
  setGalleryPlaybackState();
}
function makeGalleryMedia(item,index,thumb,layer){
  const source=gallerySource(item);
  if(!source)return makeGalleryPlaceholder(item,index,thumb);
  const video=galleryIsVideo(item,source);
  if(thumb&&video)return makeGalleryPlaceholder(item,index,true);
  const media=document.createElement(video?"video":"img");
  media.className=thumb?(video?"gallery-thumb-video":"gallery-thumb-image"):"gallery-photo";
  if(video){
    media.muted=false;
    media.playsInline=true;
    media.preload=thumb?"metadata":"auto";
    if(!thumb)media.onended=()=>{
      if(galleryCurrent===index&&galleryPlaying){
        $("#galleryPlayer").classList.remove("is-video-gate");
        goGallery(galleryCurrent+1);
      }
    };
    if(!thumb)media.ontimeupdate=()=>updateGalleryVideoProgress(media,index);
  }else{
    media.alt=galleryTitle(item,index);
    if(thumb)media.loading="lazy";
  }
  media.onerror=()=>{
    if(thumb){
      media.replaceWith(makeGalleryPlaceholder(item,index,true));
      return;
    }
    galleryMediaError(item,index,layer);
  };
  media.src=source;
  return media;
}
function setGalleryPlaybackState(){
  $("#galleryToggleIcon").textContent=galleryPlaying?"Ⅱ":"▶";
  $("#galleryToggle").setAttribute("aria-label",galleryPlaying?"Jeda dokumentasi":"Putar dokumentasi");
  $("#galleryToggle").setAttribute("aria-pressed",String(galleryPlaying));
  $("#galleryToggleIcon").textContent="";
  $("#galleryToggleIcon").classList.toggle("is-playing",galleryPlaying);
}
function setGalleryFrontVideoState(){
  galleryFrontVideo.setAttribute("aria-label",galleryFrontPlaying?"Jeda video":"Putar video");
}
function startPhotoGallery(){
  galleryFrontPlaying=false;
  galleryPlayer.classList.remove("is-video-gate");
  galleryStage.classList.remove("is-front-video");
  galleryStarted=true;
  galleryPlaying=true;
  goGallery(0);
  setGalleryPlaybackState();
}
function startFrontVideo(){
  galleryPlayer.classList.add("is-started","is-video-gate");
  galleryStage.classList.add("is-started","is-front-video");
  galleryFrontVideo.currentTime=0;
  galleryFrontVideo.muted=false;
  galleryFrontPlaying=true;
  setGalleryFrontVideoState();
  const result=galleryFrontVideo.play();
  if(result&&typeof result.catch==="function")result.catch(()=>{
    galleryFrontPlaying=false;
    setGalleryFrontVideoState();
  });
}
function setGalleryProgress(index,percent){
  if(!gallerySegments[index])return;
  gallerySegments[index].style.setProperty("--gallery-progress",`${Math.max(0,Math.min(100,percent))}%`);
}
function resetGalleryProgress(index){
  gallerySegments.forEach((segment,segmentIndex)=>{
    segment.classList.toggle("is-done",segmentIndex<index);
    segment.classList.toggle("is-current",segmentIndex===index);
    segment.style.setProperty("--gallery-progress","0%");
    const fill=segment.querySelector("b");
    fill.style.animation="none";
  });
}
function runGalleryTimer(){
  const fill=gallerySegments[galleryCurrent].querySelector("b");
  const elapsed=Math.max(0,galleryDuration-galleryRemaining);
  fill.style.animation=`gallery-progress ${galleryDuration}ms linear ${-elapsed}ms forwards`;
  fill.style.animationPlayState=galleryPlaying?"running":"paused";
  galleryStartTime=performance.now();
  window.clearTimeout(galleryTimer);
  if(galleryPlaying)galleryTimer=window.setTimeout(()=>goGallery(galleryCurrent+1),galleryRemaining);
}
function updateGalleryVideoProgress(video,index){
  if(galleryCurrent!==index||!Number.isFinite(video.duration)||video.duration<=0)return;
  setGalleryProgress(index,video.currentTime/video.duration*100);
}
function showGalleryPlaybackError(item){
  $("#galleryDescription").textContent=`${item.desc||""}${item.desc?" ":""}Video tidak dapat diputar. Tekan tombol putar untuk mencoba lagi.`;
  galleryPlaying=false;
  setGalleryPlaybackState();
}
function playGalleryVideo(video,item,index){
  const result=video.play();
  if(result&&typeof result.catch==="function"){
    result.catch(()=>{
      if(galleryCurrent===index)showGalleryPlaybackError(item);
    });
  }
}
function goGallery(index){
  if(!galleryItems.length)return;
  if($("#galleryPlayer").classList.contains("is-video-gate")&&galleryCurrent===0&&index!==0)return;
  window.clearTimeout(galleryTimer);
  index=(index+galleryItems.length)%galleryItems.length;
  if(index===galleryCurrent)return;
  const oldLayer=galleryLayers[gallerySide];
  const newLayer=galleryLayers[1-gallerySide];
  const oldVideo=oldLayer.querySelector("video");
  if(oldVideo)oldVideo.pause();
  if(galleryCurrent>=0){
    oldLayer.classList.remove("gallery-in");
    oldLayer.classList.add("gallery-out");
  }
  const item=galleryItems[index];
  galleryStage.classList.toggle("is-wide-photo",gallerySource(item).endsWith("proker-ma.jpg"));
  galleryStage.classList.toggle("is-video",galleryIsVideo(item,gallerySource(item)));
  newLayer.className="gallery-layer";
  newLayer.dataset.motion=["gravity","orbit","rise","drift"][index%4];
  newLayer.textContent="";
  newLayer.appendChild(makeGalleryMedia(item,index,false,newLayer));
  void newLayer.offsetWidth;
  newLayer.classList.add("gallery-in");
  gallerySide=1-gallerySide;
  galleryCurrent=index;
  galleryRemaining=galleryDuration;

  $("#galleryDate").textContent=item.date||"DOKUMENTASI KKN";
  $("#galleryTitle").textContent=galleryTitle(item,index);
  $("#galleryDescription").textContent=item.desc||"";
  $("#galleryCount").textContent=`${String(index+1).padStart(2,"0")} / ${String(galleryItems.length).padStart(2,"0")}`;
  resetGalleryProgress(index);
  galleryThumbs.forEach((thumb,thumbIndex)=>{
    if(thumbIndex===index)thumb.setAttribute("aria-current","true");
    else thumb.removeAttribute("aria-current");
  });

  const activeVideo=newLayer.querySelector("video");
  if(activeVideo){
    if(galleryPlaying)playGalleryVideo(activeVideo,item,index);
  }else{
    runGalleryTimer();
  }
  setGalleryPlaybackState();
}
function startGallery(index){
  if(!galleryItems.length)return;
  galleryStarted=true;
  galleryPlaying=true;
  $("#galleryPlayer").classList.add("is-started");
  galleryStage.classList.add("is-started");
  goGallery(index);
  setGalleryPlaybackState();
}
function toggleGalleryPlayback(){
  if(galleryCurrent<0)return;
  const activeLayer=galleryLayers[gallerySide];
  const mediaError=activeLayer.querySelector("[data-media-error]");
  if(mediaError){
    $("#galleryDescription").textContent=mediaError.dataset.mediaError==="video"
      ?"Video tidak dapat dimuat. Periksa kembali alamat atau format file."
      :"Foto tidak dapat dimuat. Periksa kembali alamat atau format file.";
    return;
  }
  const video=activeLayer.querySelector("video");
  galleryPlaying=!galleryPlaying;
  setGalleryPlaybackState();
  if(video){
    if(galleryPlaying)playGalleryVideo(video,galleryItems[galleryCurrent],galleryCurrent);
    else video.pause();
    return;
  }
  if(galleryPlaying)runGalleryTimer();
  else{
    window.clearTimeout(galleryTimer);
    galleryRemaining=Math.max(0,galleryRemaining-(performance.now()-galleryStartTime));
    gallerySegments[galleryCurrent].querySelector("b").style.animationPlayState="paused";
  }
}
function stopGalleryVideo(){
  const activeLayer=galleryLayers[gallerySide];
  const video=activeLayer.querySelector("video");
  if(!video)return;
  video.pause();
  video.currentTime=0;
  galleryPlaying=false;
  setGalleryProgress(galleryCurrent,0);
  setGalleryPlaybackState();
}

galleryItems.forEach((item,index)=>{
  const title=galleryTitle(item,index);
  const segment=document.createElement("button");
  segment.type="button";
  segment.setAttribute("aria-label",`Putar ${title}`);
  segment.innerHTML="<b></b>";
  segment.addEventListener("click",()=>galleryStarted?goGallery(index):startFrontVideo());
  galleryProgress.appendChild(segment);
  gallerySegments.push(segment);

  const thumb=document.createElement("button");
  thumb.type="button";
  thumb.className="gallery-thumb";
  thumb.setAttribute("aria-label",`Putar ${title}`);
  const visual=document.createElement("span");
  visual.className="gallery-thumb-media";
  visual.appendChild(makeGalleryMedia(item,index,true,null));
  const label=document.createElement("span");
  label.className="gallery-thumb-label";
  label.textContent=title;
  thumb.append(visual,label);
  thumb.addEventListener("click",()=>{
    galleryStage.scrollIntoView({behavior:prefersReducedMotion?"instant":"smooth",block:"center"});
    if(galleryStarted)goGallery(index);
    else startFrontVideo();
  });
  galleryReel.appendChild(thumb);
  galleryThumbs.push(thumb);
});

if(!galleryItems.length){
  $("#galleryCount").textContent="00 / 00";
  $("#galleryIntro").querySelector("p").textContent="Belum ada dokumentasi yang ditambahkan.";
  $("#galleryStart").disabled=true;
  $("#galleryStart").setAttribute("aria-disabled","true");
}
$("#galleryStart").addEventListener("click",startFrontVideo);
$("#galleryPrev").addEventListener("click",()=>galleryStarted&&goGallery(galleryCurrent-1));
$("#galleryNext").addEventListener("click",()=>galleryStarted&&goGallery(galleryCurrent+1));
galleryFrontVideo.onended=()=>startPhotoGallery();
galleryFrontVideo.onerror=()=>{
  galleryFrontPlaying=false;
  setGalleryFrontVideoState();
};
galleryFrontVideo.addEventListener("click",()=>{
  galleryFrontPlaying=!galleryFrontPlaying;
  setGalleryFrontVideoState();
  if(galleryFrontPlaying)galleryFrontVideo.play();
  else galleryFrontVideo.pause();
});
galleryFrontVideo.addEventListener("dblclick",()=>{
  galleryFrontVideo.pause();
  galleryFrontVideo.currentTime=0;
  galleryFrontPlaying=false;
  setGalleryFrontVideoState();
});
$("#galleryToggle").addEventListener("click",toggleGalleryPlayback);
galleryStage.addEventListener("keydown",event=>{
  if(event.target!==galleryStage||!galleryStarted)return;
  if(event.key==="ArrowRight"){event.preventDefault();goGallery(galleryCurrent+1);}
  else if(event.key==="ArrowLeft"){event.preventDefault();goGallery(galleryCurrent-1);}
  else if(event.key===" "){event.preventDefault();toggleGalleryPlayback();}
});
let galleryPointerStart=null;
galleryStage.addEventListener("pointerdown",event=>{
  galleryPointerStart=event.target.closest("button")?null:event.clientX;
});
galleryStage.addEventListener("pointerup",event=>{
  if(galleryPointerStart===null||!galleryStarted)return;
  const distance=event.clientX-galleryPointerStart;
  galleryPointerStart=null;
  if(Math.abs(distance)>50)goGallery(galleryCurrent+(distance<0?1:-1));
});
galleryStage.addEventListener("pointercancel",()=>{galleryPointerStart=null;});
