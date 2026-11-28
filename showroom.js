var WORKER_URL = 'https://clearfe-' + 'leads.filgood09.workers.dev';
var isGenerating = false;
var toastTimer = null;
var baseDomain = 'https://vash-biznes.by';
var currentPage = 'home';
var pageSlugs = { home: '', services: '/uslugi', process: '/etapy', contacts: '/kontakty' };

function translitToDomain(str) {
    var map = {'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya'};
    var res = str.toLowerCase().split('').map(function(ch) {
        return map[ch] !== undefined ? map[ch] : (/[a-z0-9]/.test(ch) ? ch : '-');
    }).join('').replace(/-+/g, '-').replace(/^-|-$/g, '');
    return 'https://' + (res || 'vash-biznes') + '.by';
}

function switchSimPage(page, preselectSrv) {
    currentPage = page;
    document.querySelectorAll('.sim-page').forEach(function(el) { el.classList.remove('active'); });
    var target = document.getElementById('sim-page-' + page);
    if (target) target.classList.add('active');

    document.querySelectorAll('#site-nav-links .sim-nav-btn').forEach(function(btn) {
        btn.classList.toggle('active', btn.getAttribute('data-page') === page);
    });
    document.getElementById('mockup-url').textContent = baseDomain + (pageSlugs[page] || '');

    if (preselectSrv) {
        var sel = document.getElementById('sim-picked-srv');
        if (sel) sel.value = preselectSrv;
    }
    document.getElementById('mockup-body').scrollTop = 0;
}

function updateLiveHeader() {
    var rawBrand = document.getElementById('custom-brand').value.trim();
    var rawPhone = document.getElementById('custom-phone').value.trim();
    var brand = rawBrand ? (rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1)) : 'Ваш Бизнес';
    baseDomain = translitToDomain(brand);
    document.getElementById('mockup-url').textContent = baseDomain + (pageSlugs[currentPage] || '');
    document.getElementById('demo-logo').textContent = brand;
    document.getElementById('demo-phone').textContent = rawPhone || 'Минск • +375 (29) 000-00-00';
    var href = rawBrand ? ('index.html?niche=' + encodeURIComponent(brand) + '#quiz') : 'index.html#quiz';
    var b1 = document.getElementById('order-similar-btn');
    var b2 = document.getElementById('order-proto-top-btn');
    if (b1) b1.href = href;
    if (b2) b2.href = href;
}
function generateWithAI() {
    if (isGenerating) return;
    var brandInput = document.getElementById('custom-brand');
    var rawBrand = brandInput.value.trim();
    var rawPhone = document.getElementById('custom-phone').value.trim();
    var pill = document.getElementById('ai-status-pill');

    if (rawBrand.length < 2) {
        brandInput.focus();
        pill.textContent = '⚠️ Впишите вашу нишу (например: Турагентство)';
        pill.style.display = 'inline-block';
        return;
    }

    isGenerating = true;
    var brand = rawBrand.charAt(0).toUpperCase() + rawBrand.slice(1);
    var phone = rawPhone || 'Минск • +375 (29) 000-00-00';
    updateLiveHeader();

    var btn = document.getElementById('ai-gen-btn');
    btn.disabled = true;
    btn.textContent = '✨ ИИ собирает 4 страницы...';
    pill.textContent = '⏳ Нейросеть создаёт 4 страницы сайта и цены в BYN...';
    pill.style.display = 'inline-block';

    fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate', niche: brand, city: phone })
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
        if (!data.ok || !data.design) throw new Error(data.error || 'Ошибка ИИ');
        var d = data.design;
        var cardBg = d.cardBg || '#1e293b';
        var btnBg = d.btnBg || '#3b82f6';
        var btnColor = d.btnColor || '#fff';

        document.getElementById('site-emoji').textContent = d.emoji || '⚡';
        document.getElementById('mockup-tag').textContent = d.tag || phone;
        document.getElementById('mockup-title').textContent = d.title || brand;
        document.getElementById('mockup-desc').textContent = d.desc || '';
        document.getElementById('mockup-cta').textContent = d.cta || 'Оставить заявку';
        document.getElementById('mockup-cta-2').textContent = d.cta || 'Записаться';
        document.getElementById('site-stat1').textContent = '✓ ' + (d.stat1 || 'Работаем по договору');
        document.getElementById('site-stat2').textContent = '✓ ' + (d.stat2 || 'Фиксированная смета в BYN');
        document.getElementById('sim-address').textContent = d.address || 'г. Минск, пр-т Независимости, 58';
        document.getElementById('sim-hours').textContent = d.hours || 'Ежедневно с 09:00 до 21:00';

        if (d.bg) document.getElementById('mockup-body').style.background = d.bg;
        document.getElementById('site-visual-card').style.background = cardBg;
        document.getElementById('mockup-cta').style.background = btnBg;
        document.getElementById('mockup-cta').style.color = btnColor;
        document.getElementById('mockup-cta-2').style.background = btnBg;
        document.getElementById('mockup-cta-2').style.color = btnColor;

        if (d.services && d.services.length) {
            document.getElementById('demo-services-home').innerHTML = d.services.slice(0, 3).map(function(s) {
                return '<div class="demo-srv-card" style="background:' + cardBg + '"><div class="demo-srv-name">' + s.name + '</div><div style="font-size:0.8rem;opacity:0.78;margin-bottom:6px;">' + (s.desc || '') + '</div><div class="demo-srv-price">' + s.price + '</div></div>';
            }).join('');

            document.getElementById('demo-services-full').innerHTML = d.services.map(function(s) {
                var safeOpt = (s.name + ' (' + s.price + ')').replace(/'/g, '');
                return '<div class="demo-srv-card" style="background:' + cardBg + ';display:flex;flex-direction:column;justify-content:space-between;"><div><div class="demo-srv-name">' + s.name + '</div><div style="font-size:0.82rem;opacity:0.8;margin-bottom:8px;">' + (s.desc || '') + '</div><div class="demo-srv-price" style="margin-bottom:10px;">' + s.price + '</div></div><button type="button" class="mockup-cta" style="background:' + btnBg + ';color:' + btnColor + ';padding:8px 12px;font-size:0.82rem;" onclick="switchSimPage(\'contacts\',\'' + safeOpt + '\')">Выбрать →</button></div>';
            }).join('');

            document.getElementById('sim-picked-srv').innerHTML = d.services.map(function(s) {
                var label = s.name + ' (' + s.price + ')';
                return '<option value="' + label + '">' + label + '</option>';
            }).join('');
        }

        if (d.steps && d.steps.length) {
            document.getElementById('site-steps').innerHTML = d.steps.map(function(st, i) {
                return '<div class="site-step-item" style="background:' + cardBg + '"><strong>Шаг ' + (i + 1) + '</strong><br><span style="opacity:0.85;">' + st + '</span></div>';
            }).join('');
        }

        if (d.faqs && d.faqs.length) {
            document.getElementById('site-faqs').innerHTML = d.faqs.map(function(f) {
                return '<div class="site-step-item" style="background:' + cardBg + '"><strong>❓ ' + f.name + '</strong><p style="margin-top:4px;opacity:0.85;">' + (f.desc || '') + '</p></div>';
            }).join('');
        }

        switchSimPage('home');
        pill.textContent = '✨ 4-страничный сайт для «' + brand + '» готов — покликайте по вкладкам!';
    })
    .catch(function(err) {
        pill.textContent = '⚠️ Ошибка: ' + (err && err.message ? err.message : 'нет связи');
    })
    .finally(function() {
        isGenerating = false;
        btn.disabled = false;
        btn.textContent = '✨ Сгенерировать сайт с ИИ';
    });
}

function runExample(b, p) {
    document.getElementById('custom-brand').value = b;
    document.getElementById('custom-phone').value = p;
    generateWithAI();
}

function setDevice(t) {
    document.getElementById('btn-desk').classList.toggle('active', t === 'desk');
    document.getElementById('btn-mob').classList.toggle('active', t === 'mobile');
    document.getElementById('mockup-window').classList.toggle('mobile-mode', t === 'mobile');
}

function setTheme(k, dot) {
    var m = {
        dark: { bg: '#0f172a', card: '#1e293b', text: '#f8fafc', btn: '#3b82f6', btnText: '#fff' },
        light: { bg: '#f8fafc', card: '#e2e8f0', text: '#0f172a', btn: '#0f172a', btnText: '#fff' },
        brand: { bg: '#1e1b4b', card: '#312e81', text: '#fff', btn: '#10b981', btnText: '#064e3b' }
    };
    document.querySelectorAll('.color-dot').forEach(function(d) { d.classList.remove('active'); });
    if (dot) dot.classList.add('active');
    var t = m[k];
    document.getElementById('mockup-body').style.background = t.bg;
    document.getElementById('mockup-body').style.color = t.text;
    document.getElementById('site-visual-card').style.background = t.card;
    document.querySelectorAll('.demo-srv-card, .site-step-item').forEach(function(c) { c.style.background = t.card; });
    document.getElementById('mockup-cta').style.background = t.btn;
    document.getElementById('mockup-cta').style.color = t.btnText;
    document.getElementById('mockup-cta-2').style.background = t.btn;
    document.getElementById('mockup-cta-2').style.color = t.btnText;
}

function triggerDemoAction(e) {
    if (e) e.preventDefault();
    var srv = document.getElementById('sim-picked-srv').value;
    var t = document.getElementById('demo-toast');
    t.textContent = '✓ Демо-заявка («' + srv + '») отправлена! На реальном сайте она сразу прилетает вам в Telegram.';
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function() { t.style.display = 'none'; }, 3800);
}

var q = new URLSearchParams(window.location.search).get('niche');
if (q) {
    document.getElementById('custom-brand').value = q;
    generateWithAI();
}
function openTelegramWithConsent(e) {
    if (e) e.preventDefault();
    var overlay = document.getElementById('clearfe-consent-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'clearfe-consent-overlay';
        overlay.className = 'consent-overlay';
        overlay.innerHTML =
            '<div class="consent-modal" role="dialog" aria-modal="true">' +
            '<h3>Подтверждение согласия</h3>' +
            '<p>Перед переходом подтвердите, что вы ознакомились и принимаете условия <a href="offer.html" target="_blank">Договора публичной оферты</a>, а также даёте согласие на обработку персональных данных в соответствии с <a href="privacy.html" target="_blank">Политикой конфиденциальности</a> (Закон РБ № 99-З).</p>' +
            '<div class="consent-actions">' +
            '<button type="button" class="btn btn-primary" id="consent-yes-btn">✓ Подтверждаю</button>' +
            '<button type="button" class="btn btn-secondary" id="consent-no-btn">Нет, отмена</button>' +
            '</div></div>';
        document.body.appendChild(overlay);
        overlay.addEventListener('click', function(ev) {
            if (ev.target === overlay) overlay.classList.remove('open');
        });
    }
    document.getElementById('consent-yes-btn').onclick = function() {
        overlay.classList.remove('open');
        if (typeof ym === 'function') ym(114756114, 'reachGoal', 'tg_click');
        var nowMinsk = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Minsk' });
        var niche = document.getElementById('custom-brand') ? document.getElementById('custom-brand').value.trim() : '';
        var clientMsg = 'Здравствуйте! Хочу обсудить разработку сайта.' + (niche ? ' Ниша: ' + niche + '.' : '') + '\n\nНажал(а) «Подтверждаю» и принимаю условия Договора публичной оферты и Политики конфиденциальности ClearFeStudio.';
        var proofLog = '🛡 ДОКАЗАТЕЛЬСТВО АКЦЕПТА (шоурум, нажата кнопка «Подтверждаю»):\n- Время (Минск): ' + nowMinsk + '\n- Страница: ' + window.location.href + (niche ? '\n- Ниша: ' + niche : '');
        if (navigator.sendBeacon) {
            navigator.sendBeacon(WORKER_URL, new Blob([JSON.stringify({ text: proofLog })], { type: 'application/json' }));
        }
        window.open('https://t' + '.me/travellereagle?text=' + encodeURIComponent(clientMsg), '_blank', 'noopener,noreferrer');
    };
    document.getElementById('consent-no-btn').onclick = function() {
        overlay.classList.remove('open');
    };
    overlay.classList.add('open');
}

