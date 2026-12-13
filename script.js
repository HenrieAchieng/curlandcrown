/* ==========================================================================
   Crown & Curl: script.js  (plain-English guide)
   JavaScript makes the page react when someone clicks. This file does 6 jobs:
     1. Stores the information (products, curl tips, testimonials)
     2. Draws things on the page (product cards, chips, cart)
     3. Filters products by type, curl pattern and porosity
     4. Runs the shopping cart
     5. Switches between the 5 pages (Home, About, Products, Testimonials, Contact)
     6. Handles the forms (checkout, testimonial, contact)
   Words after // or inside slash-star blocks are notes for humans. The computer ignores them.
   ========================================================================== */

// ---------- 1. SETTINGS AND INFORMATION (safe to edit the words and numbers) ----------
// Money settings: currency name, order amount for free delivery, and delivery fee.
var CURRENCY='KES',FREE_OVER=5000,DELIVERY=350;
// The curl patterns and porosity levels the site knows about.
var CURLS=['3C','4A','4B','4C'], PORS=['Low','Medium','High'];
var ALLC=CURLS.slice(), ALLP=PORS.slice();
// Care tips shown when someone picks a curl pattern (t = short title, d = description).
var CURL_INFO={
 '3C':{t:'Tight, springy curls',d:'Corkscrews about the width of a pencil. They tangle at the root and frizz easily, so detangle with conditioner and define with a gel cream.'},
 '4A':{t:'Defined S-shaped coils',d:'Soft, springy coils about the size of a crochet needle. They hold definition well with a custard or cream and need steady moisture.'},
 '4B':{t:'Zig-zag pattern',d:'Sharp angles instead of a smooth curl, with lots of shrinkage. Stretch gently, moisturise in sections and seal with a butter.'},
 '4C':{t:'Very tight coils',d:'The most fragile pattern, prone to dryness and breakage. Layer moisture, protect the ends and handle hair when it is damp.'}
};
// Care tips for each porosity level.
var POR_INFO={
 Low:{t:'Low porosity',d:'The cuticle is tightly closed, so water and products sit on top. Use lightweight, water-based products, apply on damp hair with warm water and avoid heavy butters.'},
 Medium:{t:'Medium porosity',d:'Hair takes in and holds moisture well. Keep a balanced routine of regular moisture with a protein treatment every few weeks.'},
 High:{t:'High porosity',d:'The cuticle is open, so moisture escapes quickly. Use richer creams, protein treatments and seal with butters and oils.'}
};
// The five product types shown as filter buttons.
var CATS=['Shampoo','Hair mask','Conditioner','Leave-in treatment','Heat protectant'];
// YOUR PRODUCT LIST. Edit the words/numbers inside the quotes, leave the rest alone.
//   name = product name        step  = product type (must match one in CATS above)
//   price = price in KES       size  = bottle size
//   c = curl patterns it suits p = porosity levels it suits (ALLC / ALLP means all of them)
//   desc = description         id    = number that links to images/product-<id>.jpg
var PRODUCTS=[
 {id:1,name:'Clarifying Shampoo',step:'Shampoo',price:1200,size:'240 ml',color:'#2f8f7a',c:ALLC,p:ALLP,desc:'Deep cleanser with tea tree, rosemary and lemongrass. Lifts build-up without stripping your curls.'},
 {id:2,name:'Peppermint Flaxseed Mask',step:'Hair mask',price:1900,size:'250 ml',color:'#8a4fa0',c:ALLC,p:ALLP,desc:'Rich weekly mask with peppermint and flaxseed that restores softness and slip. Leave on for 20 minutes.'},
 {id:3,name:'Hydrate & Detangle Conditioner',step:'Conditioner',price:1400,size:'355 ml',color:'#d0802d',c:ALLC,p:ALLP,desc:'Organic botanicals that soften, detangle and cut frizz after every wash.'},
 {id:4,name:'Aloe Vera Leave-In',step:'Leave-in treatment',price:1600,size:'240 ml',color:'#3f8a4a',c:ALLC,p:ALLP,desc:'Weightless daily hydration that keeps curls soft and defined.'},
 {id:5,name:'Heat Protectant Mist',step:'Heat protectant',price:1500,size:'250 ml',color:'#c0503a',c:ALLC,p:ALLP,desc:'Thermal styling mist with argan oil and silk amino acids. Protects up to 230\u00b0C.'}
];
// Sample testimonials. n = name, c = curl pattern, r = star rating (1 to 5), t = the review text.
var TESTS=[
 {n:'Wanjiru K.',c:'4C',r:5,t:'My ends stopped snapping once I switched to the daily leave-in treatment and the deep moisture mask. I match 4C and high porosity, so the finder pointed me straight to them.'},
 {n:'Achieng O.',c:'4B',r:5,t:'I never knew my hair was low porosity. Heavy products were just sitting on top. The leave-in treatment and conditioner changed my wash days.'},
 {n:'Amina H.',c:'3C',r:4,t:'The leave-in treatment defines my curls without crunch, and the heat protectant kept my blow-dry from frizzing. Delivery was quick.'},
 {n:'Njeri M.',c:'4A',r:5,t:'The curl smoothing conditioner gives me soft, defined curls that last. I like that every product says who it is for.'},
 {n:'Faith W.',c:'4C',r:4,t:'The deep moisture mask made my hair feel stronger after two weeks. Still learning my routine but I finally have a plan.'},
 {n:'Mercy A.',c:'4B',r:5,t:'The conditioner was worth it. Less breakage in the shower and far less pain.'}
];
// 'state' is the site's memory while it is open: what filters are chosen and what is in the cart.
var state={cat:'All',curl:null,por:null,sort:'fit',tcurl:'All',cart:{},step:'cart'};
// Bring back the cart saved in this browser from the last visit (so the cart is not lost on refresh).
try{var sv=JSON.parse(localStorage.getItem('crownandcurl-cart')||'{}');if(sv&&typeof sv==='object')state.cart=sv}catch(e){}
// ---------- 2. SMALL HELPER TOOLS used by the rest of the file ----------
// $('name') is a short way to find the page element with that id.
var $=function(i){return document.getElementById(i)};
// Turns 1200 into 'KES 1,200'.
function money(n){return CURRENCY+' '+n.toLocaleString('en-KE')}
// Makes text safe to place on the page (stops pasted code from running).
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
// Saves the cart in the browser.
function save(){try{localStorage.setItem('crownandcurl-cart',JSON.stringify(state.cart))}catch(e){}}
// If a product photo is missing, show a drawn bottle instead so nothing looks broken.
function swapImg(el,c){el.parentNode.innerHTML=bottle(c)}
function pimg(p){return '<img src="images/product-'+p.id+'.jpg" alt="'+esc(p.name)+'" loading="lazy" onerror="swapImg(this,\''+p.color+'\')">'}
// The drawn bottle shape (used only when a product photo is missing).
function bottle(c){return '<svg viewBox="0 0 60 90" aria-hidden="true"><rect x="22" y="4" width="16" height="12" rx="3" fill="'+c+'" opacity=".75"/><rect x="10" y="14" width="40" height="72" rx="10" fill="'+c+'"/><rect x="16" y="36" width="28" height="30" rx="4" fill="#fff" opacity=".9"/><rect x="20" y="43" width="20" height="3" rx="1.5" fill="'+c+'"/><rect x="20" y="50" width="14" height="3" rx="1.5" fill="'+c+'" opacity=".6"/></svg>'}
// The little curl drawings (3C, 4A, 4B, 4C) shown beside the curl names.
var CURL_PATH={
 '3C':'M2 14c4-12 10-12 10 0s6 12 10 0 6-12 10 0 6 12 10 0',
 '4A':'M2 14c3-9 7-9 7 0s4 9 7 0 4-9 7 0 4 9 7 0 4-9 7 0 4 9 7 0',
 '4B':'M2 20l7-14 7 14 7-14 7 14 7-14 7 14 7-14',
 '4C':'M2 14c2-6 4-6 4 0s2 6 4 0 2-6 4 0 2 6 4 0 2-6 4 0 2 6 4 0 2-6 4 0 2 6 4 0 2-6 4 0 2 6 4 0'
};
function curlIcon(k){return '<svg viewBox="0 0 48 28" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+CURL_PATH[k]+'"/></svg>'}
// Builds one round filter button.
function chip(attr,val,label,on){return '<button class="chip" data-'+attr+'="'+esc(val)+'" aria-pressed="'+(!!on)+'">'+esc(label||val)+'</button>'}

// ---------- 3. DRAWING THE PAGES ----------
// HOME page: the curl pattern list on the right, and the strand test (floats / hovers / sinks).
/* home */
$('curlart').innerHTML=CURLS.map(function(k){return '<div class="curlrow">'+curlIcon(k)+'<div><b>'+k+'</b><small>'+CURL_INFO[k].t+'</small></div></div>'}).join('');
function showFloat(v){
  var chips=document.querySelectorAll('#floatChips .chip');
  for(var i=0;i<chips.length;i++)chips[i].setAttribute('aria-pressed',chips[i].dataset.float===v);
  $('floatResult').innerHTML='<b>'+POR_INFO[v].t+'</b><p style="color:var(--muted);margin:4px 0 12px">'+POR_INFO[v].d+'</p><button class="btn sm" data-gopor="'+v+'">See '+v.toLowerCase()+' porosity products</button>';
}
// ABOUT page: the 'Know your curl pattern' buttons.
/* about */
$('aboutCurl').innerHTML=CURLS.map(function(k){return chip('acurl',k,k+' hair')}).join('');
function showACurl(k){
  var chips=document.querySelectorAll('#aboutCurl .chip');
  for(var i=0;i<chips.length;i++)chips[i].setAttribute('aria-pressed',chips[i].dataset.acurl===k);
  $('aboutCurlResult').innerHTML='<div style="display:flex;gap:14px;align-items:center"><span style="color:var(--accent);width:64px;flex:none">'+curlIcon(k)+'</span><div><b>'+k+': '+CURL_INFO[k].t+'</b><p style="color:var(--muted)">'+CURL_INFO[k].d+'</p></div></div>';
}
$('aboutCurlResult').innerHTML='<span class="note">Pick a pattern to see how to care for it.</span>';

// PRODUCTS page.
// renderFinder = draws the filter buttons and the care tip box.
/* products */
function renderFinder(){
  $('catChips').innerHTML=['All'].concat(CATS).map(function(k){return chip('cat',k,k,state.cat===k)}).join('');
  $('curlChips').innerHTML=CURLS.map(function(k){return chip('curl',k,k,state.curl===k)}).join('');
  $('porChips').innerHTML=PORS.map(function(k){return chip('por',k,k+' porosity',state.por===k)}).join('');
  var a='';
  if(state.curl)a+='<b>'+state.curl+':</b> '+CURL_INFO[state.curl].d+' ';
  if(state.por)a+='<p style="margin-top:6px"><b>'+POR_INFO[state.por].t+':</b> '+POR_INFO[state.por].d+'</p>';
  $('advice').innerHTML=a||'Choose your curl pattern and porosity to see matched products and care tips. Not sure? Try the strand test on the home page.';
}
// fit = checks if a product suits the curl pattern and porosity the customer chose.
function fit(p){
  var s=0,max=0;
  if(state.curl){max++;if(p.c.indexOf(state.curl)>-1)s++}
  if(state.por){max++;if(p.p.indexOf(state.por)>-1)s++}
  return {s:s,max:max};
}
// renderGrid = shows the product cards that match the filters, in the chosen order (best match / price).
function renderGrid(){
  var list=PRODUCTS.map(function(p){return{p:p,f:fit(p)}}).filter(function(x){return x.f.s===x.f.max&&(state.cat==='All'||x.p.step===state.cat)});
  list.sort(function(a,b){return state.sort==='low'?a.p.price-b.p.price:state.sort==='high'?b.p.price-a.p.price:a.p.id-b.p.id});
  var label=(state.curl||state.por)?[state.curl,state.por&&state.por+' porosity'].filter(Boolean).join(', '):'';
  $('resultCount').textContent=list.length+' '+(state.cat==='All'?'product':state.cat.toLowerCase())+(list.length===1?'':'s')+(label?' for '+label:'');
  $('grid').innerHTML=list.length?list.map(function(x){var p=x.p;
    return '<article class="card"><div class="pic" style="background:'+p.color+'22">'+pimg(p)+'</div><div class="info"><span class="tag">'+esc(p.step)+'</span><h3>'+esc(p.name)+'</h3>'+
    (x.f.max?'<span class="fit">Suits '+esc(label)+'</span>':'')+'<p class="desc">'+esc(p.desc)+'</p>'+
    '<p class="note">Best for '+(p.c.length===4?'all patterns':p.c.join(', '))+' · '+(p.p.length===3?'all porosity':p.p.join(' or ').toLowerCase()+' porosity')+'</p>'+
    '<div class="row"><span class="price">'+money(p.price)+' <span class="size">'+esc(p.size)+'</span></span><button class="btn sm" data-add="'+p.id+'">Add</button></div></div></article>'}).join(''):'<div class="empty">No products match both choices yet. Try changing one.</div>';
}
// setFinder = saves the chosen curl pattern and porosity, then redraws the products.
function setFinder(c,p){state.curl=c;state.por=p;renderFinder();renderGrid()}

// TESTIMONIALS page: shows the reviews, and can filter them by curl pattern.
/* testimonials */
function renderT(){
  $('tFilter').innerHTML=['All'].concat(CURLS).map(function(k){return chip('tc',k,k==='All'?'All':k+' hair',state.tcurl===k)}).join('');
  var l=TESTS.filter(function(t){return state.tcurl==='All'||t.c===state.tcurl});
  $('quotes').innerHTML=l.length?l.map(function(t){
    return '<figure class="quote" style="margin:0"><div class="stars" role="img" aria-label="'+t.r+' out of 5">'+'★★★★★'.slice(0,t.r)+'<span style="opacity:.3">'+'★★★★★'.slice(t.r)+'</span></div><blockquote style="margin:0">'+esc(t.t)+'</blockquote><figcaption class="who"><span class="av">'+esc(t.n.charAt(0))+'</span><span>'+esc(t.n)+'<small>'+t.c+' hair</small></span></figcaption></figure>'}).join(''):'<p class="note">No testimonials for this pattern yet. Be the first to add one below.</p>';
}
$('tCurl').innerHTML=CURLS.map(function(k){return '<option>'+k+'</option>'}).join('');

// ---------- 4. SHOPPING CART ----------
// cartItems = list of what is in the cart.
/* cart */
function cartItems(){return Object.keys(state.cart).map(function(id){var p=PRODUCTS.filter(function(x){return x.id==id})[0];return p?{p:p,qty:state.cart[id]}:null}).filter(Boolean)}
// totals = adds up the subtotal, the delivery fee (free over the limit) and the total.
function totals(){var it=cartItems(),sub=it.reduce(function(s,i){return s+i.p.price*i.qty},0),ship=sub===0?0:(sub>=FREE_OVER?0:DELIVERY);return{items:it,sub:sub,ship:ship,total:sub+ship,n:it.reduce(function(s,i){return s+i.qty},0)}}
// renderCart = draws the cart panel: items, + and - buttons, totals and the delivery form.
function renderCart(){
  var t=totals();$('count').textContent=t.n;if(state.step==='done')return;
  var d=$('dbody');
  if(!t.items.length){d.innerHTML='<div class="empty" style="padding:32px 0">Your cart is empty.<br>Find products on the Products page.</div>';return}
  var left=Math.max(0,FREE_OVER-t.sub);
  d.innerHTML=t.items.map(function(i){return '<div class="line"><div class="pic" style="background:'+i.p.color+'22">'+pimg(i.p)+'</div><div><strong>'+esc(i.p.name)+'</strong><br><small>'+esc(i.p.size)+' · '+money(i.p.price)+'</small><div class="qty"><button data-dec="'+i.p.id+'" aria-label="Decrease quantity">−</button><span>'+i.qty+'</span><button data-inc="'+i.p.id+'" aria-label="Increase quantity">+</button></div></div><div class="price">'+money(i.p.price*i.qty)+'</div></div>'}).join('')+
  '<div class="totals"><div><span>Subtotal</span><span>'+money(t.sub)+'</span></div><div><span>Delivery</span><span>'+(t.ship?money(t.ship):'Free')+'</span></div><div class="grand"><span>Total</span><span>'+money(t.total)+'</span></div></div>'+
  (left>0?'<p class="note">Add '+money(left)+' more for free delivery.</p>':'')+
  '<form class="f" id="checkout" novalidate style="margin-top:12px"><h3>Delivery details</h3>'+
  '<label for="fName">Full name<input id="fName" autocomplete="name"></label>'+
  '<label for="fPhone">Phone number<input id="fPhone" type="tel" autocomplete="tel"></label>'+
  '<label for="fAddr">Delivery address<textarea id="fAddr" rows="2" autocomplete="street-address"></textarea></label>'+
  '<label for="fPay">Payment<select id="fPay"><option>Pay on delivery</option><option>M-Pesa on delivery</option></select></label>'+
  '<div class="err" id="err" role="alert"></div><button class="btn" type="submit">Place order · '+money(t.total)+'</button>'+
  '<p class="note">Demo shop: orders are not sent and no payment is taken yet.</p></form>';
}
// openCart / closeCart = slide the cart panel in and out.
function openCart(){state.step='cart';$('drawerTitle').textContent='Your cart';$('scrim').hidden=false;$('drawer').hidden=false;renderCart()}
function closeCart(){$('scrim').hidden=true;$('drawer').hidden=true}

// ---------- 5. SWITCHING BETWEEN PAGES ----------
// The web address ending (#home, #about, #products...) decides which page shows.
// route() hides all pages and shows only the one that matches.
/* routing */
var PAGES=['home','about','products','testimonials','contact'];
function route(){
  var h=(location.hash||'#home').slice(1);if(PAGES.indexOf(h)<0)h='home';
  var v=document.querySelectorAll('[data-view]');for(var i=0;i<v.length;i++)v[i].hidden=v[i].dataset.view!==h;
  var a=document.querySelectorAll('nav.links a');for(var j=0;j<a.length;j++){if(a[j].dataset.page===h)a[j].setAttribute('aria-current','page');else a[j].removeAttribute('aria-current')}
  $('nav').classList.remove('open');$('menuBtn').setAttribute('aria-expanded','false');window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);

// ---------- 6. REACTING TO CLICKS AND FORMS ----------
// One listener watches every button click. Each line below says 'if this kind of button was clicked, do this':
//   Add = put in cart,  + / - = change quantity,  the others = filters, tests, cart open/close, menu.
/* events */
document.addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t)return;var d=t.dataset;
  if(d.add){state.cart[d.add]=(state.cart[d.add]||0)+1;save();renderCart();t.textContent='Added';setTimeout(function(){t.textContent='Add'},900)}
  else if(d.inc){state.cart[d.inc]++;save();renderCart()}
  else if(d.dec){state.cart[d.dec]--;if(state.cart[d.dec]<=0)delete state.cart[d.dec];save();renderCart()}
  else if(d.float)showFloat(d.float);
  else if(d.gopor){setFinder(null,d.gopor);location.hash='#products'}
  else if(d.acurl)showACurl(d.acurl);
  else if(d.cat){state.cat=d.cat;renderFinder();renderGrid()}
  else if(d.curl){setFinder(state.curl===d.curl?null:d.curl,state.por)}
  else if(d.por){setFinder(state.curl,state.por===d.por?null:d.por)}
  else if(d.tc){state.tcurl=d.tc;renderT()}
  else if(t.id==='resetFinder'){state.cat='All';setFinder(null,null)}
  else if(t.id==='openCart')openCart();
  else if(t.id==='closeCart'||t.id==='keepShopping'){closeCart();if(t.id==='keepShopping')location.hash='#products'}
  else if(t.id==='menuBtn'){var o=$('nav').classList.toggle('open');t.setAttribute('aria-expanded',o)}
});
// Clicking the dark area, or pressing the Esc key, closes the cart. Changing 'Sort' redraws the products.
$('scrim').addEventListener('click',closeCart);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCart()});
$('sort').addEventListener('change',function(e){state.sort=e.target.value;renderGrid()});
// FORMS. When a form is sent, the page is not reloaded. The code checks the answers first.
//   checkout form    -> checks name, address and phone, then shows an order summary
//   testimonial form -> adds the new review to the page (only for the person using it)
//   contact form     -> checks the answers and shows a thank-you note
// This site is frontend-only, so nothing is sent to a server or saved.
document.addEventListener('submit',function(e){
  var id=e.target.id;if(['checkout','tForm','cForm'].indexOf(id)<0)return;e.preventDefault();
  if(id==='checkout'){
    var n=$('fName').value.trim(),p=$('fPhone').value.trim(),a=$('fAddr').value.trim();
    if(!n||!a){$('err').textContent='Enter your name and delivery address.';return}
    if(!/^[+0-9 ()-]{9,15}$/.test(p)){$('err').textContent='Enter a valid phone number, for example 0712 345 678.';return}
    var t=totals(),ref='CC-'+Date.now().toString(36).toUpperCase().slice(-6);
    finishOrder(n,ref,t.n,t.total,$('fPay').value);
  }else if(id==='tForm'){
    var tn=$('tName').value.trim(),tt=$('tText').value.trim();
    if(!tn||tt.length<15){$('tErr').textContent='Enter your name and at least a short sentence about your experience.';return}
    TESTS.unshift({n:tn,c:$('tCurl').value,r:5,t:tt});
    state.tcurl='All';$('tErr').textContent='';$('tName').value='';$('tText').value='';renderT();
  }else{
    var cn=$('cName').value.trim(),ce=$('cEmail').value.trim(),cm=$('cMsg').value.trim();
    if(!cn||!/^\S+@\S+\.\S+$/.test(ce)||!cm){$('cErr').textContent='Enter your name, a valid email and your message.';return}
    $('cErr').textContent='';$('cOk').hidden=false;
    $('cOk').textContent='Thanks, '+cn.split(' ')[0]+'. Your message is ready, but this demo site does not send emails yet. Please contact us using the email or phone number shown here.';
    e.target.reset();
  }
});
// finishOrder = shows the order summary with a reference number, then empties the cart.
function finishOrder(n,ref,count,total,pay){
  state.step='done';$('drawerTitle').textContent='Order summary';
  $('dbody').innerHTML='<div class="done"><h3>Thank you, '+esc(n.split(' ')[0])+'</h3><p>Reference <strong>'+esc(ref)+'</strong><br>'+count+' item'+(count>1?'s':'')+' · '+money(total)+'<br>'+esc(pay)+'</p><p class="note">This is a demo shop. Your order has not been sent to a seller and no payment was taken.</p><button class="btn" id="keepShopping">Keep shopping</button></div>';
  state.cart={};save();$('count').textContent='0';
}

// START-UP: draw everything once when the page opens.
renderFinder();renderGrid();renderT();renderCart();route();
