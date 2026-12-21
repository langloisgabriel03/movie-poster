var $ = function (id) { return document.getElementById(id); };
var data = { settings: {}, posters: [] };
var dirty = false, loaded = false;

// On https://OWNER.github.io/REPO/ the repository can be worked out from the address.
function guessRepo() {
  var host = location.hostname;
  if (!/\.github\.io$/.test(host)) return '';
  var owner = host.split('.')[0];
  var first = location.pathname.split('/')[1];
  return owner + '/' + (first && first.indexOf('.html') < 0 ? first : host);
}

function store(key, value) {
  if (value === undefined) return localStorage.getItem('posters.' + key) || '';
  localStorage.setItem('posters.' + key, value);
}

function status(text) { $('status').textContent = text; }
function changed() { dirty = true; status('Unpublished changes'); }

function api(method, body) {
  var url = 'https://api.github.com/repos/' + store('repo') + '/contents/posters.json';
  if (method === 'GET' && store('branch')) url += '?ref=' + encodeURIComponent(store('branch'));
  return fetch(url, {
    method: method,
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + store('token'), Accept: 'application/vnd.github+json' },
    body: body && JSON.stringify(body)
  }).then(function (r) {
    if (r.ok) return r.json();
    var hint = { 401: 'Token is wrong or expired.', 403: 'Token needs Contents: Read and write.',
                 404: 'Repository, branch or token access is wrong.', 409: 'Someone else published. Reload and try again.' };
    throw new Error(hint[r.status] || 'GitHub error ' + r.status);
  });
}

function decode(b64) {
  var bytes = Uint8Array.from(atob(b64.replace(/\n/g, '')), function (c) { return c.charCodeAt(0); });
  return new TextDecoder().decode(bytes);
}
function encode(text) {
  var s = '';
  new TextEncoder().encode(text).forEach(function (b) { s += String.fromCharCode(b); });
  return btoa(s);
}

var sha = null;
function load() {
  loaded = false;
  var source = store('token')
    ? api('GET').then(function (file) { sha = file.sha; return JSON.parse(decode(file.content)); })
    : fetch('posters.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); });
  source.then(function (json) {
    data = json;
    data.settings = data.settings || {};
    data.posters = data.posters || [];
    loaded = true;
    dirty = false;
    $('seconds').value = data.settings.seconds || 10;
    $('fit').value = data.settings.fit || 'contain';
    $('rotate').value = data.settings.rotate || 0;
    render();
    status('');
  }).catch(function (e) { status('Could not load posters: ' + e.message); });
}

function button(label, title, onClick) {
  var b = document.createElement('button');
  b.textContent = label;
  b.title = title;
  b.onclick = onClick;
  return b;
}

function move(i, by) {
  var j = i + by;
  if (j < 0 || j >= data.posters.length) return;
  data.posters.splice(j, 0, data.posters.splice(i, 1)[0]);
  changed();
  render();
}

function render() {
  var list = $('list');
  list.textContent = '';
  if (!data.posters.length) list.textContent = 'No posters yet.';
  data.posters.forEach(function (p, i) {
    var row = document.createElement('div');
    row.className = 'row';
    var check = document.createElement('input');
    check.type = 'checkbox';
    check.checked = !!p.enabled;
    check.onchange = function () { p.enabled = check.checked; changed(); };
    var img = document.createElement('img');
    img.src = p.url;
    img.alt = '';
    img.onerror = function () { img.alt = 'broken link'; };
    var name = document.createElement('input');
    name.type = 'text';
    name.className = 'name';
    name.value = p.title || '';
    name.oninput = function () { p.title = name.value; changed(); };
    row.append(check, img, name,
      button('↑', 'Move up', function () { move(i, -1); }),
      button('↓', 'Move down', function () { move(i, 1); }),
      button('✕', 'Remove', function () {
        if (!confirm('Remove "' + (p.title || 'this poster') + '"?')) return;
        data.posters.splice(i, 1);
        changed();
        render();
      }));
    list.append(row);
  });
}

$('add').onclick = function () {
  if (!loaded) return status('Posters have not loaded yet.');
  var bad = [];
  $('links').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (link) {
    var url;
    try { url = new URL(link); } catch (e) { url = null; }
    if (!url || url.protocol !== 'https:') return bad.push(link);
    var file = url.pathname.split('/').pop();
    data.posters.push({ title: file.replace(/\.\w+$/, '').replace(/[_-]+/g, ' '), url: link, enabled: true });
    changed();
  });
  $('links').value = bad.join('\n');
  if (bad.length) status('Links must start with https://');
  render();
};

['seconds', 'fit', 'rotate'].forEach(function (id) {
  $(id).onchange = function () {
    data.settings[id] = id === 'fit' ? $(id).value : Number($(id).value);
    changed();
  };
});

$('publish').onclick = function () {
  if (!store('token')) { $('connect').open = true; return status('Set up the connection first.'); }
  if (!loaded) return status('Posters have not loaded yet.');
  $('publish').disabled = true;
  status('Publishing…');
  var body = { message: 'Update posters', content: encode(JSON.stringify(data, null, 2) + '\n'), sha: sha };
  if (store('branch')) body.branch = store('branch');
  api('PUT', body).then(function (res) {
    sha = res.content.sha;
    dirty = false;
    status('Published ✔ The TV updates in about 1–3 minutes.');
  }).catch(function (e) { status(e.message); })
    .then(function () { $('publish').disabled = false; });
};

$('save').onclick = function () {
  if (dirty && !confirm('Discard unpublished changes and reload?')) return;
  store('repo', $('repo').value.trim());
  store('branch', $('branch').value.trim());
  store('token', $('token').value.trim());
  load();
};
$('forget').onclick = function () {
  localStorage.removeItem('posters.token');
  $('token').value = '';
  status('Token removed from this browser.');
};

window.onbeforeunload = function () { return dirty ? true : undefined; };

if (!store('repo')) store('repo', guessRepo());
$('repo').value = store('repo');
$('branch').value = store('branch');
$('token').value = store('token');
$('connect').open = !store('token');
$('tv').textContent = $('tv').href;
load();
