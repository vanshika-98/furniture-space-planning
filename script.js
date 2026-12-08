/* ===== SpacePlanner - shared script (runs only what exists on each page) ===== */
const $ = id => document.getElementById(id);
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const load = (k, d) => JSON.parse(localStorage.getItem(k)) ?? d;

/* 1. Dark mode + mobile menu */
if (load('dark', false)) document.body.classList.add('dark');
$('themeBtn').onclick = () => { document.body.classList.toggle('dark'); save('dark', document.body.classList.contains('dark')); };
$('menuBtn').onclick = () => document.querySelector('.nav-links').classList.toggle('open');

/* 2. Plan room page */
if ($('length')) {
  const room = load('room', {l: 5, w: 3.5, shape: 'Rectangle'});
  $('length').value = room.l; $('width').value = room.w;
  const update = () => {
    room.l = +$('length').value; room.w = +$('width').value;
    $('area').textContent = (room.l * room.w).toFixed(2);
    save('room', room);
  };
  $('length').oninput = $('width').oninput = update;
  document.querySelectorAll('.shape').forEach(s => {
    if (s.dataset.shape === room.shape) s.classList.add('selected');
    s.onclick = () => {
      document.querySelectorAll('.shape').forEach(x => x.classList.remove('selected'));
      s.classList.add('selected'); room.shape = s.dataset.shape; update();
    };
  });
  update();
}

/* 3. Furniture page */
const products = [
  {name:'Sofa', price:24999, cat:'Sofas', icon:'🛋️'},
  {name:'Bed', price:32999, cat:'Beds', icon:'🛏️'},
  {name:'Coffee Table', price:8999, cat:'Tables', icon:'🟤'},
  {name:'Chair', price:3999, cat:'Chairs', icon:'🪑'},
  {name:'Cabinet', price:12999, cat:'Storage', icon:'🗄️'},
  {name:'Plant', price:999, cat:'Decor', icon:'🪴'}
];
let cart = load('cart', {});

function drawCart() {
  if (!$('cartList')) return;
  let total = 0, html = '';
  for (const n in cart) {
    const p = products.find(x => x.name === n);
    total += p.price * cart[n];
    html += `<div class="cart-item"><span>${n}</span><span>x ${cart[n]}</span></div>`;
  }
  $('cartList').innerHTML = html || '<p>Cart is empty</p>';
  $('total').textContent = '₹' + total.toLocaleString('en-IN');
}
function drawProducts(cat) {
  $('products').innerHTML = products.filter(p => cat === 'All' || p.cat === cat).map(p =>
    `<div class="card product"><div class="emoji">${p.icon}</div><b>${p.name}</b>
     <p>₹${p.price.toLocaleString('en-IN')}</p><button class="btn" onclick="addItem('${p.name}')">Add +</button></div>`).join('');
}
function addItem(name) { cart[name] = (cart[name] || 0) + 1; save('cart', cart); drawCart(); }

if ($('products')) {
  drawProducts('All'); drawCart();
  document.querySelectorAll('.cats button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.cats button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); drawProducts(b.dataset.cat);
  });
}

/* 4. Layout page */
if ($('room')) {
  const r = load('room', {l: 5, w: 3.5});
  const el = $('room');
  el.style.width = r.l * 80 + 'px'; el.style.height = r.w * 80 + 'px';
  $('dimL').textContent = r.l + ' m'; $('dimW').textContent = r.w + ' m';
  let icons = '', rows = '';
  for (const n in cart) {
    const p = products.find(x => x.name === n);
    icons += (p.icon + ' ').repeat(cart[n]);
    rows += `<div class="list-row"><span>${p.icon} ${n}</span><span>x ${cart[n]}</span></div>`;
  }
  el.textContent = icons.trim();
  $('furnList').innerHTML = rows || '<p>No furniture added yet</p>';
  $('saveBtn').onclick = () => { save('design', {room: r, cart}); $('saved').textContent = 'Design saved!'; };
}

/* 5. Carousel */
if ($('slides')) {
  const slides = document.querySelectorAll('.slide'), dots = document.querySelectorAll('.dot');
  let i = 0;
  const show = n => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('show', k === i));
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  $('prev').onclick = () => show(i - 1);
  $('next').onclick = () => show(i + 1);
  show(0);
}

/* 6. Contact form */
if ($('contactForm')) {
  $('contactForm').onsubmit = e => {
    e.preventDefault();
    const ok = $('name').value.trim() && $('email').value.includes('@') && $('message').value.trim();
    $('formMsg').textContent = ok ? 'Thank you! Message sent.' : 'Please fill all fields with a valid email.';
  };
}

// Room area calculator
let length = document.getElementById("length");
let width = document.getElementById("width");
let area = document.getElementById("area");

function calculateArea() {
    let l = parseFloat(length.value) || 0;
    let w = parseFloat(width.value) || 0;

    area.innerText = (l * w).toFixed(2);
}

length.addEventListener("input", calculateArea);
width.addEventListener("input", calculateArea);

// Calculate area when page loads
calculateArea();

// Load furniture data from XML
fetch("furniture.xml")
    .then(response => {
        if (!response.ok) {
            throw new Error("XML file not found");
        }
        return response.text();
    })
    .then(data => {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(data, "text/xml");

        const furniture = xmlDoc.getElementsByTagName("Item");

        console.log("Furniture Data:");

        for (let i = 0; i < furniture.length; i++) {
            const name = furniture[i].getElementsByTagName("Name")[0].textContent;
            const price = furniture[i].getElementsByTagName("Price")[0].textContent;

            console.log(name + " - ₹" + price);
        }
    })
    .catch(error => console.error(error));
