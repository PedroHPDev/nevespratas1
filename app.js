"use strict";
document.documentElement.classList.add('js');
(() => {
 const $=s=>document.querySelector(s), money=n=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
 const labels={todos:'Todas as peças',corrente:'Correntes',pulseira:'Pulseiras',brinco:'Brincos',pingente:'Pingentes',feminino:'Feminino',alianca:'Alianças',semaninha:'Semaninha'};
 const subfilters={corrente:[['todos','Todas'],['riviera','Riviera']],pulseira:[['todos','Todas'],['riviera','Riviera']],feminino:[['todos','Todas'],['trevos','Linha Trevos'],['gargantilhas','Gargantilhas'],['zirconias','Pedras & Zircônias'],['perolas','Resina & Pérolas']],pingente:[['todos','Todos'],['letras','Letras Cravejadas']]};
 const key='neves-pedido-v1', byId=new Map(PRODUCTS.map(p=>[p.id,p]));
 let cart={},category='todos',collection='todos',visibleLimit=24,detailProduct=null,trigger=null,timer;
 try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const [id,q] of Object.entries(saved||{}))if(byId.has(id)&&Number.isInteger(q)&&q>0)cart[id]=Math.min(q,99);}catch{}
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const name=p=>p.name+(p.length?' — '+p.length+' cm':'');
 const wa=text=>'https://wa.me/5511979833774?text='+encodeURIComponent(text);
 const priceLabel=(p,quantity=1)=>(p.priceFrom?'A partir de ':'')+money(p.priceCents*quantity);
 const entries=()=>Object.entries(cart).map(([id,q])=>({p:byId.get(id),q}));
 const total=()=>entries().reduce((s,{p,q})=>s+p.priceCents*q,0);
 const qty=()=>Object.values(cart).reduce((a,b)=>a+b,0);
 function message(){return ['Olá, Neves Pratas! Gostaria de confirmar este pedido:','',...entries().map(({p,q})=>`${q} × ${name(p)} (${p.id}) — ${priceLabel(p,q)}${p.priceFrom?' (confirmar aro e valor)':''}`),'',`Subtotal: ${money(total())}`, 'Pode confirmar disponibilidade, frete e forma de pagamento?'].join('\n');}
 function save(){try{localStorage.setItem(key,JSON.stringify(cart));}catch{}updateCart();}
 function add(p){if((cart[p.id]||0)>=99){announce('Limite de 99 por peça.');return;}cart[p.id]=(cart[p.id]||0)+1;save();announce('Peça adicionada ao pedido.');}
 function announce(text){$('#notice').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2600);}
 function open(dialog,button){trigger=button;dialog.showModal();}
 document.querySelectorAll('dialog').forEach(d=>{d.querySelector('[data-close]').addEventListener('click',()=>d.close());d.addEventListener('close',()=>trigger?.focus());});
function setPhoto(img,p){let attempted=false;img.classList.toggle('neves-colecao-foto',p.id.startsWith('NP-N'));img.alt=name(p);img.onerror=()=>{if(!attempted&&p.image.startsWith('fotos/')){attempted=true;img.src=p.image.slice(6);}else{img.onerror=null;img.alt='Foto de '+name(p)+' indisponível';}};img.src=p.image;}
 const lightPhotoIds=new Set(['NP-162','NP-163','NP-164','NP-165','NP-166','NP-167','NP-168','NP-169','NP-170','NP-171','NP-172','NP-173','NP-174','NP-175','NP-176','NP-177','NP-178','NP-179','NP-180','NP-181','NP-182','NP-183','NP-184','NP-239','NP-252']);
 function photo(p){const img=node('img');img.loading='lazy';img.decoding='async';setPhoto(img,p);if(p.image.endsWith('-preto.webp')){const mat=node('span','photo-mat');mat.append(img);return mat;}if(lightPhotoIds.has(p.id)){const mat=node('span','photo-mat light-photo');mat.append(img);return mat;}return img;}

 function details(p,button){detailProduct=p;setPhoto($('#detail-image'),p);$('#detail-image').parentElement.classList.toggle('photo-mat',p.image.endsWith('-preto.webp'));$('#detail-title').textContent=name(p);$('#detail-code').textContent=p.id+' · '+labels[p.category];$('#detail-price').textContent=priceLabel(p);$('#detail-note').textContent=p.priceFrom?'Confirme o aro disponível e o preço final pelo WhatsApp.':p.category==='pingente'?'Pingente vendido sem corrente. Confirme as medidas no atendimento.':p.category==='brinco'?'Zircônia redonda. Confirme no atendimento se a venda é por unidade ou par.':p.length?`Comprimento: ${p.length} cm. Consulte os detalhes da peça pelo WhatsApp.`:'Consulte as medidas disponíveis pelo WhatsApp.';open($('#detail'),button);}
 $('#detail-add').addEventListener('click',()=>{if(detailProduct)add(detailProduct);});
 function render(){const search=$('#search').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),length=$('#length').value;
 let list=PRODUCTS.filter(p=>(category==='todos'||p.category===category||p.additionalCategory===category)&&(collection==='todos'||p.collection===collection)&&(length==='todos'||p.length===Number(length))&&(name(p)+' '+p.id).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(search));
 if($('#sort').value!=='original')list.sort((a,b)=>($('#sort').value==='asc'?1:-1)*(a.priceCents-b.priceCents));
 $('#count').textContent=list.length+' '+(list.length===1?'peça':'peças');const fragment=document.createDocumentFragment();
 $('#load-more').hidden=list.length<=visibleLimit;for(const p of list.slice(0,visibleLimit)){const card=node('article','product'),button=node('button','photo');button.type='button';button.setAttribute('aria-label','Ver detalhes: '+name(p));button.append(photo(p));button.addEventListener('click',()=>details(p,button));const body=node('div','product-body');body.append(node('p','meta',p.id+(p.length?' · '+p.length+' cm':'')),node('h3','',p.name),node('p','price',priceLabel(p)));const addButton=node('button','outline','Adicionar ao pedido');addButton.setAttribute('aria-label','Adicionar '+name(p)+' ao pedido');addButton.addEventListener('click',()=>add(p));body.append(addButton);card.append(button,body);fragment.append(card);}
 if(!list.length)fragment.append(node('p','empty','Nenhuma peça encontrada. Experimente outro nome ou filtro.'));$('#products').replaceChildren(fragment);}
 function select(cat,sub='todos'){category=cat;collection=sub;visibleLimit=24;const subs=subfilters[cat],box=$('#collection-filters');box.hidden=!subs;box.setAttribute('aria-label',subs?'Coleções de '+labels[cat].toLowerCase():'');box.replaceChildren(...(subs||[]).map(([slug,title])=>{const f=node('button','',title);f.dataset.collection=slug;f.setAttribute('aria-pressed',String(slug===sub));f.addEventListener('click',()=>select(cat,slug));return f;})); $('#length').value='todos';$('#length').disabled=!['todos','corrente','feminino'].includes(cat);document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===cat)));render();}
 for(const [cat,label] of Object.entries(labels)){const b=node('button','',label);b.dataset.category=cat;b.setAttribute('aria-pressed',String(cat==='todos'));b.addEventListener('click',()=>select(cat));$('#tabs').append(b);}

 const collections=[['trevos','Linha Trevos','NP-146'],['gargantilhas','Gargantilhas','NP-162'],['zirconias','Pedras & Zircônias','NP-185'],['perolas','Resina & Pérolas','NP-254']];
 for(const [slug,title,id] of collections){
  const p=byId.get(id),card=node('a','collection-card');card.href='#catalogo';card.append(photo(p));
  const caption=node('div','collection-caption');caption.append(node('span','',PRODUCTS.filter(x=>x.collection===slug).length+' peças'),node('h3','',title),node('span','collection-arrow','↗'));card.append(caption);card.addEventListener('click',()=>select('feminino',slug));$('#female-collections').append(card);
 }
 for(const id of ['NP-146','NP-151','NP-162','NP-166','NP-185','NP-188','NP-255','NP-190']){
  const p=byId.get(id),card=node('article','product'),b=node('button','photo');b.setAttribute('aria-label','Ver detalhes: '+name(p));b.append(photo(p));b.addEventListener('click',()=>details(p,b));const body=node('div','product-body');body.append(node('p','meta',p.id),node('h3','',name(p)),node('p','price',money(p.priceCents)));const addButton=node('button','outline','Adicionar ao pedido');addButton.addEventListener('click',()=>add(p));body.append(addButton);card.append(b,body);$('#female-featured').append(card);
 }

 const letterItems=PRODUCTS.filter(p=>p.collection==='letras');
 for(const p of letterItems){const letter=p.name.trim().slice(-1).toUpperCase(),b=node('button','',letter);b.type='button';b.setAttribute('aria-label','Ver pingente letra '+letter);b.addEventListener('click',()=>details(p,b));$('#letter-grid')?.append(b);}
 document.querySelectorAll('[data-letters]').forEach(a=>a.addEventListener('click',()=>select('pingente','letras')));
 if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.reveal').forEach(el=>io.observe(el));}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));
 document.querySelectorAll('[data-filter]').forEach(a=>a.addEventListener('click',()=>select(a.dataset.filter)));

 const picks={corrente:'NP-019',pulseira:'NP-055',brinco:'NP-067',pingente:'NP-074',feminino:'NP-162',alianca:'NP-N01',semaninha:'NP-N14'};
 const pickImages={corrente:'destaque-corrente.png',pulseira:'destaque-pulseira.png',brinco:'destaque-brincos.png',pingente:'destaque-pingente.png'};
 for(const [cat,id] of Object.entries(picks)){const b=node('button','category');b.setAttribute('aria-label','Explorar '+labels[cat]);const selectedImage=pickImages[cat]||byId.get(id).image;b.append(photo({...byId.get(id),image:selectedImage}));const title=node('span','',labels[cat]);title.append(node('span','','↗'));b.append(title);b.addEventListener('click',()=>{select(cat);$('#catalogo').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});$('#categories').append(b);}
 $('#hero-photo').src='destaque-pulseira.png';
 for(const id of ['#search','#length','#sort'])$(id).addEventListener(id==='#search'?'input':'change',()=>{visibleLimit=24;render();});$('#load-more').addEventListener('click',()=>{visibleLimit+=24;render();});
 function updateCart(){const count=qty();$('#cart-count').textContent='('+count+')';$('#order-bar').hidden=!count;$('#bar-count').textContent=count+' '+(count===1?'peça selecionada':'peças selecionadas');$('#bar-total').textContent=money(total())+' de subtotal';$('#cart-total').textContent=money(total());$('#cart-summary').hidden=!count;for(const id of ['#bar-send','#cart-send'])$(id).href=count?wa(message()):wa('Olá, Neves Pratas!');const fragment=document.createDocumentFragment();
 for(const {p,q} of entries()){const row=node('div','cart-row');row.append(photo(p));const info=node('div');info.append(node('h3','',name(p)),node('p','',priceLabel(p)+' cada · '+priceLabel(p,q)));const remove=node('button','remove','Remover');remove.setAttribute('aria-label','Remover '+name(p));remove.addEventListener('click',()=>{delete cart[p.id];save();$('#cart').querySelector('.quantity button')?.focus();});info.append(remove);row.append(info);const controls=node('div','quantity');for(const delta of [-1,1]){const b=node('button','',delta<0?'−':'+');b.setAttribute('aria-label',(delta<0?'Diminuir':'Aumentar')+' quantidade de '+name(p));b.disabled=delta>0&&q>=99;b.addEventListener('click',()=>{cart[p.id]+=delta;if(!cart[p.id])delete cart[p.id];save();const buttons=$('#cart').querySelectorAll('.quantity button');const next=Array.from(buttons).find(el=>el.getAttribute('aria-label')===b.getAttribute('aria-label'));next?.focus();});if(delta>0)controls.append(node('span','',String(q)));controls.append(b);}row.append(controls);fragment.append(row);}
 if(!count)fragment.append(node('p','empty','Seu pedido está vazio. Explore o catálogo e adicione suas peças favoritas.'));$('#cart-items').replaceChildren(fragment);}
 for(const id of ['#open-cart','#review-cart'])$(id).addEventListener('click',event=>open($('#cart'),event.currentTarget));
 document.querySelectorAll('[data-contact]').forEach(a=>{a.href=wa('Olá, Neves Pratas! Gostaria de saber mais sobre as peças do catálogo.');a.target='_blank';a.rel='noopener';});render();updateCart();
})();

