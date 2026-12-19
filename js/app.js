// وظائف مشتركة بين الصفحات. لكل مستخدم محلي مجموعة محفوظات مستقلة.
const rootPath = document.body.dataset.page === 'index' ? '' : '../';
const currentEmail = sessionStorage.getItem('falak.active');
const accountKey = (mail) => 'falak.account.' + mail;
const currentUser = currentEmail && JSON.parse(localStorage.getItem(accountKey(currentEmail)));
const savedKey = 'falak.saved.' + (currentUser ? currentEmail : 'guest');
let saved = new Set(JSON.parse(localStorage.getItem(savedKey) || '[]'));

function notify(message, error = false) {
  Toastify({
    text: message,
    duration: 3200,
    gravity: 'bottom',
    position: 'center',
    close: true,
    stopOnFocus: true,
    escapeMarkup: true,
    style: { background: error ? '#87344b' : '#154b49' },
  }).showToast();
}

if (currentUser) {
  const title = $('<span class="nickname">').text(currentUser.name.split(' ')[0]);
  const logout = $('<button class="logout">')
    .text('تسجيل الخروج')
    .on('click', function () {
      sessionStorage.removeItem('falak.active');
      location.assign(rootPath + 'index.html');
    });
  $('.account').empty().append(title, logout);
  $('.mobile-account').attr({ href: rootPath + 'html/planets.html?saved=1', 'aria-label': 'محفوظاتي' });
}
if (document.querySelector('#navigation')) {
  $('#navigation').on('show.bs.collapse hide.bs.collapse', function (event) {
    $('.menu img').attr(
      'src',
      rootPath + 'images/' + (event.type === 'show' ? 'close' : 'menu') + '.svg',
    );
  });
}

// تُحمّل النافذتان من ملفين مستقلين. يدعم البديل فتح الملفات مباشرةً دون خادم.
const localFragments = {
  planet:
    '<img class="globe" alt="">\n<h2></h2>\n<p class="category"></p>\n<p class="description"></p>\n<p class="fact"></p>\n<a class="pill primary">قارن مع كوكب آخر</a>\n',
  about:
    '<h2>عن فَلَك والمصادر</h2>\n<p>دليل عربي تفاعلي للكواكب الثمانية.</p>\n<ol class="sources">\n  <li><a target="_blank" rel="noopener noreferrer" href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/">البيانات الفلكية · NASA</a></li>\n  <li><a target="_blank" rel="noopener noreferrer" href="https://science.nasa.gov/solar-system/planets/">معلومات الكواكب · NASA Science</a></li>\n  <li><a target="_blank" rel="noopener noreferrer" href="https://www.solarsystemscope.com/textures/">خرائط أسطح الكواكب · Solar System Scope</a> بموجب <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>، عُرضت على مجسّمات بإضاءة وظلال.</li>\n</ol>\n<p class="fact">الرسوم توضيحية، والأحجام غير متناسبة.</p>\n<p>إعداد الطالب · اويس عبدالرقيب عقلان حيدر</p>\n',
};
function showDialog(kind, planet) {
  const node = document.getElementById(kind + 'Modal');
  const body = $(node).find('.modal-body');
  function fill(content) {
    body.html(content);
    if (!planet) return;
    body.find('img').attr('src', rootPath + 'images/' + planet.id + '.webp');
    body.find('h2').text(planet.name);
    body.find('.category').text('الكوكب ' + planet.order + ' · ' + classNameOf(planet));
    body.find('.description').text(planet.fact);
    body
      .find('.fact')
      .text(
        'القطر ' + planet.diameter.toLocaleString('en-US') + ' كم  ·  السنة ' + planet.year + ' يومًا',
      );
    body.find('a').attr('href', rootPath + 'html/compare.html?first=' + planet.id);
  }
  body.text('جارٍ التحميل…');
  bootstrap.Modal.getOrCreateInstance(node).show();
  if (location.protocol === 'file:') {
    fill(localFragments[kind]);
    return;
  }
  $.ajax({ url: rootPath + 'fragments/' + kind + '.html', dataType: 'html', timeout: 5000 })
    .done(fill)
    .fail(() => fill(localFragments[kind]));
}
function classNameOf(p) {
  return p.type === 'صخري' ? 'كوكب صخري' : p.type;
}
$('#about').on('click', () => showDialog('about'));
$('.details').on('click', function () {
  const key = $(this).closest('.planet').data('key');
  showDialog(
    'planet',
    planets.find((p) => p.id === key),
  );
});

// حفظ البطاقات وتصفية دليل الكواكب.
function renderSaved() {
  const value = $('.filters [aria-pressed=true]').data('filter') || 'all';
  let count = 0;
  $('.planet').each(function () {
    const key = this.dataset.key;
    const isSaved = saved.has(key);
    const display = value === 'all' || value === this.dataset.type || (value === 'saved' && isSaved);
    this.hidden = !display;
    if (display) count++;
    const label = (isSaved ? 'إلغاء حفظ ' : 'حفظ ') + $(this).find('h3').text();
    $(this)
      .find('.save')
      .attr({ 'aria-pressed': String(isSaved), 'aria-label': label, title: label });
  });
  $('#empty').prop('hidden', count > 0);
}
$('.save').on('click', function () {
  const key = this.closest('.planet').dataset.key;
  if (saved.has(key)) saved.delete(key);
  else saved.add(key);
  localStorage.setItem(savedKey, JSON.stringify([...saved]));
  renderSaved();
  notify(saved.has(key) ? 'أُضيف الكوكب إلى المحفوظات.' : 'أُزيل الكوكب من المحفوظات.');
});
$('.filters button').on('click', function () {
  $('.filters button').attr('aria-pressed', 'false');
  $(this).attr('aria-pressed', 'true');
  renderSaved();
});
if (new URLSearchParams(location.search).get('saved') === '1')
  $('[data-filter=saved]').trigger('click');
renderSaved();

// اترك الكوكب الآخر مختلفًا في كل مقارنة.
if (document.querySelector('.compare')) {
  const selects = Array.from(document.querySelectorAll('.compare select'));
  const first = new URLSearchParams(location.search).get('first');
  if (planets.some((p) => p.id === first)) selects[0].value = first;
  function updateTable(changed) {
    if (selects[0].value === selects[1].value) {
      selects[1 - changed].value = selects[changed].value === 'earth' ? 'mars' : 'earth';
      if (changed === 1) notify('تم تغيير الكوكب الآخر للمقارنة بين كوكبين مختلفين.');
    }
    selects.forEach((sel, i) => {
      const planet = planets.find((p) => p.id === sel.value);
      sel.previousElementSibling.src = '../images/' + planet.id + '.webp';
      document.querySelectorAll('tbody tr').forEach((tr) => {
        const v = planet[tr.dataset.field];
        tr.cells[i + 1].textContent = typeof v === 'number' ? v.toLocaleString('en-US') : v;
      });
    });
  }
  selects.forEach((el, i) => el.addEventListener('change', () => updateTable(i)));
  updateTable(0);
}
const welcome = sessionStorage.getItem('falak.welcome');
if (welcome) {
  notify(welcome);
  sessionStorage.removeItem('falak.welcome');
}
