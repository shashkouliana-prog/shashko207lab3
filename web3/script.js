const products = [
    {id: 1, name:"Футболка біла", type:"shirt", price:650, img:"https://kopo.ua/image/catalog/%20%D0%B6%D1%96%D0%BD%D0%BE%D1%87%D1%96/%D0%B1%D0%B0%D0%B7%D0%BE%D0%B2%D1%96%20%D1%84%D1%83%D1%82%D0%B1%D0%BE%D0%BB%D0%BA%D0%B8/4.11.24/%D0%91%D1%96%D0%BB%D0%B8%D0%B9/7.jpg"},
    {id: 2, name:"Футболка чорна", type:"shirt", price:650, img:"https://media2.vsisvoi.ua/uploads/catalog/products/2022/04/01/342109/gallery/5aacd15372c35476e0767f7657b63ec7.jpg"},
    {id: 3, name:"Штани Cargo", type:"pants", price:1550, img:"https://static.staff-clothes.com/uploads/media/image_product/0003/25/144ee5a7f8f64f5c8b5ae363d800ab8b.jpeg"},
    {id: 4, name:"Джинси Slim", type:"pants", price:1150, img:"https://img-lcwaikiki.mncdn.com/mnpadding/1020/1360/ffffff/pim/productimages/20241/7321815/v1/l_20241-s4kt47z8-507-85-61-90-179_a.jpg"},
    {id: 5, name:"Худі", type:"shirt", price:1450, img:"https://static.staff-clothes.com/uploads/media/image_product/0003/25/12a6741966ea4f9ba4959e06cca3c27d.jpeg"},
    {id: 6, name:"Джогери сірі", type:"pants", price:850, img:"https://static.staff-clothes.com/uploads/media/image_product/0002/68/b3664e518f334fb9a54deaf635bd18a3.jpeg"},
    {id: 7, name:"Худі Oversize", type:"shirt", price:1700, img:"https://ray-market.com.ua/image/cache/catalog/products/%D1%85%D1%83%D0%B4%D1%96%20%D0%BE%D0%B2%D0%B5%D1%80%D1%81%D0%B0%D0%B9%D0%B7/0404%20%D0%B6%D1%96%D0%BD%D0%BE%D1%87%D0%B0%203-854x1278.jpg"}
];

const newsData = [
    {id: 1, date: "2026-03-20", time: "10:00", title: "Технічне оновлення", content: "Сайт став швидшим.", status: "normal"},
    {id: 2, date: "2026-04-01", time: "12:30", title: "Нова колекція весни!", content: "Вже доступні куртки.", status: "important"},
    {id: 3, date: "2026-04-05", time: "09:15", title: "ГРАНДІОЗНИЙ РОЗПРОДАЖ", content: "Знижки до -80%!", status: "very-important"},
    {id: 4, date: "2026-04-10", time: "14:00", title: "Відкриття магазину", content: "Чекаємо вас у новому ТРЦ.", status: "normal"}
];

let cart = [];
let visibleCount = 4;
let newsVisibleCount = 2;
let filteredList = [...products];
let myChart = null;

function applyFilters() {
    const search = document.getElementById("search").value.toLowerCase();
    const type = document.getElementById("filter").value;
    const sort = document.getElementById("sort").value;
    const min = +document.getElementById("minPrice").value || 0;
    const max = +document.getElementById("maxPrice").value || Infinity;

    filteredList = products.filter(p => {
        return p.name.toLowerCase().includes(search) && 
               (type === "all" || p.type === type) &&
               (p.price >= min && p.price <= max);
    });

    if (sort === "name") filteredList.sort((a,b) => a.name.localeCompare(b.name));
    if (sort === "price") filteredList.sort((a,b) => a.price - b.price);

    visibleCount = 4;
    renderProducts();
}

function renderProducts() {
    const container = document.getElementById("products");
    const loadMoreBtn = document.getElementById("loadMoreBtn");
    container.innerHTML = "";
    const toShow = filteredList.slice(0, visibleCount);
    
    if(toShow.length === 0) {
        container.innerHTML = "<p class='no-results'>Товарів не знайдено.</p>";
        loadMoreBtn.style.display = "none";
        return;
    }

    toShow.forEach(p => {
        container.innerHTML += `
            <div class="product-card">
                <div class="img-wrapper"><img src="${p.img}" alt="${p.name}"></div>
                <h4>${p.name}</h4>
                <p class="product-price">${p.price} грн</p>
                <button class="add-to-cart" onclick="addToCart(${p.id})">У кошик</button>
            </div>
        `;
    });
    loadMoreBtn.style.display = (visibleCount >= filteredList.length) ? "none" : "block";
}

function loadMore() { visibleCount += 4; renderProducts(); }

function addToCart(id) {
    const product = products.find(p => p.id === id);
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    updateCartUI();
    openCart();
}

function updateCartUI() {
    const list = document.getElementById("cartItems");
    const count = document.getElementById("cartCount");
    const total = document.getElementById("totalPrice");
    
    count.innerText = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    list.innerHTML = cart.map((item, idx) => `
        <div class="cart-item">
            <div>
                <strong>${item.name}</strong><br>
                <small>${item.price} грн x ${item.quantity}</small>
            </div>
            <div class="cart-item-btns">
                <button onclick="changeQuantity(${idx}, -1)">-</button>
                <button onclick="changeQuantity(${idx}, 1)">+</button>
                <button onclick="removeFromCart(${idx})">✕</button>
            </div>
        </div>
    `).join('');

    total.innerText = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    updateCharts(); 
}

function changeQuantity(idx, delta) {
    cart[idx].quantity += delta;
    if (cart[idx].quantity <= 0) cart.splice(idx, 1);
    updateCartUI();
}

function removeFromCart(idx) {
    cart.splice(idx, 1);
    updateCartUI();
}

function renderNews() {
    const container = document.getElementById("news-accordion");
    const sortedNews = [...newsData].sort((a, b) => new Date(`${b.date}T${b.time}`) - new Date(`${a.date}T${a.time}`));
    const toShow = sortedNews.slice(0, newsVisibleCount);

    container.innerHTML = toShow.map(item => `
        <div class="news-item status-${item.status}">
            <div class="news-header" onclick="toggleNews(${item.id})">
                <span class="news-date">${item.date} ${item.time}</span>
                <h4 class="news-title" style="${item.status !== 'normal' ? 'font-weight: bold' : ''}">${item.title}</h4>
                <span class="news-arrow">▼</span>
            </div>
            <div id="news-body-${item.id}" class="news-body">
                <p>${item.content}</p>
            </div>
        </div>
    `).join('');

    document.getElementById("loadMoreNewsBtn").style.display = (newsVisibleCount >= newsData.length) ? "none" : "block";
}

function loadMoreNews() { newsVisibleCount += 2; renderNews(); }

function toggleNews(id) {
    const body = document.getElementById(`news-body-${id}`);
    const isOpen = body.style.maxHeight;
    document.querySelectorAll('.news-body').forEach(b => b.style.maxHeight = null);
    body.style.maxHeight = isOpen ? null : body.scrollHeight + "px";
}

function updateCharts(chartType = 'bar') {
    const ctx = document.getElementById('myChart').getContext('2d');
    const labels = cart.map(item => item.name);
    const dataValues = cart.map(item => item.quantity);

    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: chartType,
        data: {
            labels: labels,
            datasets: [{
                label: 'Кількість у кошику',
                data: dataValues,
                backgroundColor: ['#f75c9a', '#fe329b', '#3b1e28', '#8b646a', '#ef4444'],
                borderWidth: 1
            }]
        },
        options: { responsive: true }
    });
}


function showChart(type) { updateCharts(type); }

function handleLogin() {
    const email = document.getElementById("loginEmail").value;
    if(email) { alert("Привіт, " + email + "!"); closeModal(); }
    else { alert("Введіть пошту!"); }
}

function openLogin() { document.getElementById("modal").style.display = "flex"; }
function closeModal() { document.getElementById("modal").style.display = "none"; }
function openCart() { document.getElementById("cart").classList.add("active"); }
function closeCart() { document.getElementById("cart").classList.remove("active"); }
function scrollToTop() { window.scrollTo({top: 0, behavior: "smooth"}); }

window.onscroll = () => {
    document.getElementById("topBtn").style.display = (window.scrollY > 500) ? "block" : "none";
};

function confirmOrder() {
    if(cart.length === 0) return alert("Кошик порожній!");
    alert("Замовлення прийнято! [cite: 10]");
    cart = [];
    updateCartUI();
    closeCart();
}

function initPromoAd() {
    setTimeout(() => {
        const adModal = document.getElementById("adModal");
        const closeBtn = document.getElementById("closeAdBtn");
        adModal.style.display = "flex"; 
        let timeLeft = 5; 
        const countdown = setInterval(() => {
            timeLeft--;
            closeBtn.innerText = `Зачекайте (${timeLeft})`;
            if (timeLeft <= 0) {
                clearInterval(countdown);
                closeBtn.disabled = false; 
                closeBtn.innerText = "Закрити рекламу";
                closeBtn.onclick = () => { adModal.style.display = "none"; };
            }
        }, 1000);
    }, 5000); 
}

window.onload = () => {
    applyFilters();
    renderNews();
    initPromoAd(); 
};