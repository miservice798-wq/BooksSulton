const adminLogin = "Mushk@sultonim", adminPass = "M2026sultonkittob";
let books = JSON.parse(localStorage.books || "[]");
let editBookIndex = null;
let sellBookIndex = null;

const bookList = document.getElementById('bookList');
const admBookList = document.getElementById('admBookList');
const addBookBtn = document.getElementById('addBookBtn');
const showStatsBtn = document.getElementById('showStatsBtn');
const loginLink = document.getElementById('loginLink');
const adminPanelLink = document.getElementById('adminPanelLink');
const adminPanel = document.getElementById('adminPanel');
const catalog = document.getElementById('catalog');
const saveBookBtn = document.getElementById('saveBookBtn');
const loginBtn = document.getElementById('loginBtn');
const salesStats = document.getElementById('salesStats');
const doSellBtn = document.getElementById('doSellBtn');

function isAdmin() { return localStorage.auth === '1'; }
function showUserUI(){
  loginLink.classList.remove('hidden');
  adminPanelLink.classList.add('hidden');
  adminPanel.classList.add('hidden');
  catalog.classList.remove('hidden');
  renderBooks();
}
function showAdminUI(){
  loginLink.classList.add('hidden');
  adminPanelLink.classList.remove('hidden');
  adminPanel.classList.remove('hidden');
  catalog.classList.add('hidden');
  renderAdminBooks();
}

// --- Поиск для админ-панели ---
function searchAdminBooks() {
  const query = document.getElementById('adminSearchBook').value.trim().toLowerCase();
  if(!query){
    renderAdminBooks();
    return;
  }
  const filtered = books.filter(b =>
    b.name.toLowerCase().includes(query) ||
    (b.desc && b.desc.toLowerCase().includes(query))
  );
  renderAdminBooks(filtered);
}

// --- Исправленный рендер admin-каталога ---
function renderAdminBooks(list){
  const arr = list || books;
  admBookList.innerHTML = arr.length
    ? arr.map(b=>`<div class="card"${b.status==='sold'?' style="background:#faeae5;"':''}>
      <img src="${b.image?b.image:'https://cdn-icons-png.flaticon.com/512/29/29302.png'}">
      <h3>${b.name}</h3>
      <div class="price">${b.price} so‘m</div>
      <div class="qty">Qoldi: ${b.qty>0?b.qty:'0'} ${b.status==='sold'?'<span class="sold-label">Sotildi</span>':''}</div>
      <div class="desc">${b.desc||""}</div>
      <div style="margin-top:10px;display:flex;gap:6px;">
        <button class="btn" onclick="openBookModal(${books.indexOf(b)})">✏️</button>
        <button class="btn" onclick="deleteBook(${books.indexOf(b)})">🗑️</button>
        <button class="btn" onclick="openSellModal(${books.indexOf(b)})"${b.qty<=0?' disabled':''}>Sotish</button>
      </div>
    </div>`)
    .join('')
    : `<div style="grid-column:1/-1">Kitoblar mavjud emas</div>`;
}

// --- Пользовательский поиск (как было) ---
function renderBooks(list) {
  const arr = list||books;
  bookList.innerHTML = arr.length ? arr.map(bookCard).join('') :
    `<div style="grid-column:1/-1">Katalogda kitoblar yo‘q</div>`;
}
function bookCard(b){
  return `<div class="card"${b.status==='sold'?' style="background:#faeae5;"':''}>
      <img src="${b.image?b.image:'https://cdn-icons-png.flaticon.com/512/29/29302.png'}">
      <h3>${b.name}</h3>
      <div class="price">${b.price} so‘m</div>
      <div class="qty">Qoldi: ${b.qty>0?b.qty:'0'} ${b.status==='sold'?'<span class="sold-label">Sotildi</span>':''}</div>
      <div class="desc">${b.desc||""}</div>
    </div>`;
}
function searchBooks(){
  const query = document.getElementById('searchBook').value.trim().toLowerCase();
  if(!query){
    renderBooks();
    return;
  }
  const filtered = books.filter(b =>
    b.name.toLowerCase().includes(query) ||
    (b.desc && b.desc.toLowerCase().includes(query))
  );
  renderBooks(filtered);
}

function openBookModal(i){
  if(adminPanel.classList.contains('hidden')) return;
  document.getElementById('bookModalBg').classList.remove("hidden");
  document.getElementById('modalErr').textContent="";
  if(typeof i==='undefined'){
    document.getElementById('modalTitle').textContent="Kitob qo‘shish";
    bookName.value=""; bookDesc.value=""; bookPrice.value=""; bookQty.value=""; bookImg.value=""; editBookIndex=null;
  } else {
    document.getElementById('modalTitle').textContent="Kitobni tahrirlash";
    const b=books[i];
    bookName.value=b.name; bookDesc.value=b.desc||""; bookPrice.value=b.price; bookQty.value=b.qty; bookImg.value=b.image||""; editBookIndex=i;
  }
}
function closeBookModal(){document.getElementById('bookModalBg').classList.add("hidden");}
function saveBook(){
  if(adminPanel.classList.contains('hidden')) return;
  const name=bookName.value.trim(),desc=bookDesc.value.trim(),price=+bookPrice.value,qty=+bookQty.value,img=bookImg.value.trim();
  if(!name||!price||!qty||qty<0||price<0){
    document.getElementById('modalErr').textContent="Nom, narx va miqdorni kiritishingiz kerak!";
    return;
  }
  if(editBookIndex===null){
    books.push({name,desc,price,qty,image:img,status:qty>0?"":"sold"});
  } else {
    Object.assign(books[editBookIndex], {name,desc,price,qty,image:img});
    books[editBookIndex].status = (qty<=0) ? "sold" : "";
  }
  localStorage.books=JSON.stringify(books);
  renderAdminBooks(); renderBooks();
  closeBookModal();
}
function deleteBook(i){
  if(adminPanel.classList.contains('hidden')) return;
  if(confirm("Haqiqatan ham ushbu kitobni o‘chirmoqchimisiz?")){
    books.splice(i,1);
    localStorage.books=JSON.stringify(books);
    renderAdminBooks();
    renderBooks();
  }
}

function openAdmin() {
  showAdminUI();
}

function openSellModal(i) {
  if(adminPanel.classList.contains('hidden')) return;
  sellBookIndex = i;
  document.getElementById('sellModalBg').classList.remove("hidden");
  document.getElementById('sellModalErr').textContent="";
  const book = books[i];
  document.getElementById('sellBookInfo').innerHTML =
    `<b>${book.name}</b><br>Qoldiq: <b>${book.qty}</b> ta<br>Bitta narxi: <b>${book.price} so‘m</b>`;
  document.getElementById('sellQty').max = book.qty;
  document.getElementById('sellQty').value = "";
}
function closeSellModal(){
  document.getElementById('sellModalBg').classList.add("hidden");
  sellBookIndex = null;
}
function doSell() {
  if(sellBookIndex==null) return;
  const qtySell = +document.getElementById('sellQty').value;
  let book = books[sellBookIndex];
  if(isNaN(qtySell) || qtySell<1 || qtySell>book.qty){
    document.getElementById('sellModalErr').textContent = "Noto‘g‘ri miqdor!";
    return;
  }
  book.qty -= qtySell;
  book.status = book.qty<=0 ? "sold" : "";
  localStorage.books = JSON.stringify(books);

  let sales = JSON.parse(localStorage.sales || "[]");
  sales.push({
    date: new Date().toISOString(),
    book: book.name,
    qty: qtySell,
    price: book.price,
    sum: book.price * qtySell
  });
  localStorage.sales = JSON.stringify(sales);

  closeSellModal();
  renderAdminBooks();
  renderBooks();
}
function getPeriod(date, periodType) {
  const d = new Date(date);
  if (periodType === 'day') return d.toISOString().split('T')[0];
  if (periodType === 'week') {
    const firstJan = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil((((d - firstJan) / 86400000) + firstJan.getDay()+1)/7);
    return d.getFullYear() + "-hafta " + week;
  }
  if (periodType === 'month') return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
  return "";
}
function showSalesStats() {
  let sales = JSON.parse(localStorage.sales || "[]");
  const periodType = document.getElementById('periodSelect').value;
  let stats = {};
  for (const s of sales) {
    const key = getPeriod(s.date, periodType);
    if (!stats[key]) stats[key] = { sum: 0, items: [] };
    stats[key].sum += s.sum;
    let bi = stats[key].items.find(x => x.book === s.book);
    if (!bi) {
      stats[key].items.push({ book: s.book, qty: s.qty, sum: s.sum });
    } else {
      bi.qty += s.qty; bi.sum += s.sum;
    }
  }
  let html = "";
  for (const key in stats) {
    html += `<h3>${key}</h3><table border="1" style="width:100%;margin-bottom:10px;border-collapse:collapse;">
        <tr><th>Kitob</th><th>Soni</th><th>Summasi</th></tr>`;
    for (const b of stats[key].items) {
      html += `<tr>
          <td>${b.book}</td>
          <td>${b.qty}</td>
          <td>${b.sum} so‘m</td>
        </tr>`;
    }
    html += `<tr style="font-weight:bold;background:#eef;"><td colspan="2">Davr bo‘yicha jami</td><td>${stats[key].sum} so‘m</td></tr></table>`;
  }
  document.getElementById('salesTable').innerHTML = html || "Sotuvlar mavjud emas";
}

// Statistikani tozalash funksiyasi
function clearSalesStats() {
  if(confirm("Haqiqatan ham statistikani tozalamoqchimisiz?")) {
    localStorage.removeItem('sales');
    showSalesStats();
  }
}

function openLogin(){
  document.getElementById('loginModalBg').classList.remove("hidden");
  document.getElementById('loginErr').textContent="";
}
function closeLogin(){
  document.getElementById('loginModalBg').classList.add("hidden");
  login.value=""; password.value=""; document.getElementById('loginErr').textContent="";
}
function doLogin(){
  if(login.value.trim()===adminLogin && password.value.trim()===adminPass){
    localStorage.auth='1';
    closeLogin();
    showAdminUI();
  } else document.getElementById('loginErr').textContent="Login yoki parol noto‘g‘ri!";
}
function logout(){
  localStorage.removeItem('auth'); showUserUI();
}

addBookBtn.onclick = ()=>openBookModal();
loginBtn.onclick = ()=>doLogin();
showStatsBtn.onclick = ()=>{
  salesStats.classList.toggle('hidden');
  if(!salesStats.classList.contains('hidden')) showSalesStats();
};
doSellBtn.onclick = ()=>doSell();

if(localStorage.auth==='1') showAdminUI(); else showUserUI();