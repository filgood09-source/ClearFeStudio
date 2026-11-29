var PRODUCTS = [
    { id: 1, cat: 'phones', icon: '📱', badge: 'Хит продаж', name: 'iPhone 16 Pro 256GB', sub: 'Титановый корпус, A18 Pro, 120 Гц', price: 3890, old: 4150, specs: 'Дисплей 6.3" OLED, камера 48 Мп, официальная гарантия 12 мес., eSIM + Nano-SIM.' },
    { id: 2, cat: 'phones', icon: '📲', badge: 'Выгодно', name: 'Samsung Galaxy S24 Ultra', sub: '12/256GB, стилус S-Pen, 200 Мп', price: 3450, old: 3690, specs: 'Экран 6.8" Dynamic AMOLED 2X, титановая рамка, аккумулятор 5000 мАч.' },
    { id: 3, cat: 'audio', icon: '🎧', badge: 'В наличии', name: 'AirPods Pro 2 (USB-C)', sub: 'Активное шумоподавление, MagSafe', price: 820, old: 890, specs: 'Чип H2, защита от влаги IP54, до 30 часов работы с зарядным футляром.' },
    { id: 4, cat: 'audio', icon: '🎵', badge: 'Топ звук', name: 'Sony WH-1000XM5', sub: 'Полноразмерные с лучшим ANC', price: 1090, old: 1190, specs: '8 микрофонов для шумоподавления, автономность 30 часов, быстрая зарядка.' },
    { id: 5, cat: 'watch', icon: '⌚', badge: 'Новинка', name: 'Apple Watch Series 10 46mm', sub: 'Тонкий корпус, быстрая зарядка', price: 1490, old: 1620, specs: 'Яркий широкоугольный OLED-экран, датчик температуры воды и глубиномер.' },
    { id: 6, cat: 'watch', icon: '⏱️', badge: 'Спорт', name: 'Garmin Fenix 7 Pro', sub: 'GPS, сапфировое стекло, фонарик', price: 2450, old: 2650, specs: 'До 22 дней без подзарядки, топографические карты Беларуси, водозащита 10 ATM.' }
];

var currentCat = 'all';
var cart = {};
var discountRate = 0;

try {
    var saved = localStorage.getItem('volt_demo_cart');
    if (saved) cart = JSON.parse(saved);
} catch (e) {}

function saveCart() {
    try { localStorage.setItem('volt_demo_cart', JSON.stringify(cart)); } catch (e) {}
}

function fmtBYN(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' BYN';
}

function setCat(cat, btn) {
    currentCat = cat;
    document.querySelectorAll('.cat-btn').forEach(function(b) { b.classList.remove('active'); });
    if (btn) btn.classList.add('active');
    renderProducts();
}

function renderProducts() {
    var query = document.getElementById('shop-search').value.trim().toLowerCase();
    var sort = document.getElementById('shop-sort').value;
    var list = PRODUCTS.filter(function(p) {
        var matchCat = currentCat === 'all' || p.cat === currentCat;
        var matchText = !query || p.name.toLowerCase().indexOf(query) !== -1 || p.sub.toLowerCase().indexOf(query) !== -1;
        return matchCat && matchText;
    });

    if (sort === 'asc') list.sort(function(a, b) { return a.price - b.price; });
    if (sort === 'desc') list.sort(function(a, b) { return b.price - a.price; });

    var grid = document.getElementById('products-grid');
    if (!list.length) {
        grid.innerHTML = '<div style="color:var(--muted);padding:20px;">По вашему запросу товаров не найдено.</div>';
        return;
    }

    grid.innerHTML = list.map(function(p) {
        return '<div class="prod-card">' +
            '<div>' +
            '<div class="prod-art" onclick="openProdModal(' + p.id + ')"><span class="prod-badge">' + p.badge + '</span>' + p.icon + '</div>' +
            '<div class="prod-title" onclick="openProdModal(' + p.id + ')">' + p.name + '</div>' +
            '<div class="prod-sub">' + p.sub + '</div>' +
            '</div>' +
            '<div class="prod-foot">' +
            '<div><span class="old-price">' + fmtBYN(p.old) + '</span><span class="price">' + fmtBYN(p.price) + '</span></div>' +
            '<button type="button" class="btn-buy" onclick="addToShopCart(' + p.id + ')">+ В корзину</button>' +
            '</div></div>';
    }).join('');
}

function openProdModal(id) {
    var p = PRODUCTS.find(function(x) { return x.id === id; });
    if (!p) return;
    document.getElementById('prod-modal-body').innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
        '<span style="font-size:2.5rem;">' + p.icon + '</span>' +
        '<button type="button" onclick="closeProdModal()" style="background:none;border:none;color:var(--muted);font-size:1.3rem;cursor:pointer;">✕</button></div>' +
        '<h3 style="font-size:1.3rem;margin-bottom:6px;">' + p.name + '</h3>' +
        '<p style="color:var(--muted);font-size:0.9rem;margin-bottom:14px;">' + p.specs + '</p>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
        '<span style="font-size:1.35rem;font-weight:800;color:#34d399;">' + fmtBYN(p.price) + '</span>' +
        '<button type="button" class="btn-buy" style="padding:10px 18px;" onclick="addToShopCart(' + p.id + ');closeProdModal();toggleCart(true);">Добавить и перейти в корзину</button></div>';
    document.getElementById('prod-modal').classList.add('open');
}

function closeProdModal() {
    document.getElementById('prod-modal').classList.remove('open');
}

function addToShopCart(id) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    updateCartUI();
}

function changeQty(id, delta) {
    cart[id] = (cart[id] || 0) + delta;
    if (cart[id] <= 0) delete cart[id];
    saveCart();
    updateCartUI();
}

function applyPromo() {
    var code = document.getElementById('promo-input').value.trim().toUpperCase();
    var st = document.getElementById('promo-status');
    if (code === 'MINSK10') {
        discountRate = 0.1;
        st.style.color = '#34d399';
        st.textContent = '✓ Промокод MINSK10 применён (скидка 10%)';
    } else {
        discountRate = 0;
        st.style.color = '#fbbf24';
        st.textContent = 'Попробуйте промокод MINSK10';
    }
    updateCartUI();
}

function updateCartUI() {
    var totalCount = 0;
    var subtotal = 0;
    var html = '';

    Object.keys(cart).forEach(function(idStr) {
        var p = PRODUCTS.find(function(x) { return x.id === parseInt(idStr, 10); });
        var qty = cart[idStr];
        if (!p || !qty) return;
        totalCount += qty;
        subtotal += p.price * qty;
        html += '<div class="cart-item">' +
            '<div><div style="font-weight:600;font-size:0.9rem;">' + p.name + '</div>' +
            '<div style="font-size:0.82rem;color:var(--muted);">' + fmtBYN(p.price) + ' × ' + qty + '</div></div>' +
            '<div class="qty-box">' +
            '<button type="button" class="qty-btn" onclick="changeQty(' + p.id + ',-1)">−</button>' +
            '<span style="font-size:0.88rem;font-weight:700;">' + qty + '</span>' +
            '<button type="button" class="qty-btn" onclick="changeQty(' + p.id + ',1)">+</button>' +
            '</div></div>';
    });

    document.getElementById('cart-count').textContent = totalCount;
    document.getElementById('cart-items-box').innerHTML = html || '<div style="color:var(--muted);font-size:0.9rem;padding:14px 0;">Корзина пока пуста. Добавьте товары из каталога.</div>';

    var discount = Math.round(subtotal * discountRate);
    var finalSum = subtotal - discount;
    document.getElementById('cart-discount').textContent = discount ? ('−' + fmtBYN(discount)) : '0 BYN';
    document.getElementById('cart-total').textContent = fmtBYN(finalSum);
}

function toggleCart(open) {
    document.getElementById('cart-drawer').classList.toggle('open', open);
}

function formatByPhone(input) {
    var digits = input.value.replace(/\D/g, '');
    if (digits.indexOf('80') === 0 && digits.length <= 11) digits = '375' + digits.slice(2);
    if (digits.indexOf('375') === 0 && digits.length <= 12) {
        var res = '+375';
        if (digits.length > 3) res += ' (' + digits.slice(3, 5);
        if (digits.length >= 5) res += ') ';
        if (digits.length > 5) res += digits.slice(5, 8);
        if (digits.length > 8) res += '-' + digits.slice(8, 10);
        if (digits.length > 10) res += '-' + digits.slice(10, 12);
        input.value = res;
    }
}

function checkoutShop(e) {
    e.preventDefault();
    var msg = document.getElementById('shop-order-msg');
    if (!Object.keys(cart).length) {
        msg.style.display = 'block';
        msg.textContent = '⚠️ Сначала добавьте хотя бы один товар в корзину.';
        return;
    }
    var sum = document.getElementById('cart-total').textContent;
    msg.style.display = 'block';
    msg.textContent = '✓ Демо-заказ на сумму ' + sum + ' оформлен! На реальном сайте чек и состав заказа сразу приходят в Telegram магазина.';
}

renderProducts();
updateCartUI();
