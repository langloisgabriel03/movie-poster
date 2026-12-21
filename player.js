// Full-screen slideshow. Re-reads posters.json so dashboard changes appear without touching the TV.
var REFRESH_MS = 60000;
var stage = document.getElementById('stage');
var msg = document.getElementById('msg');
var layers = stage.getElementsByTagName('img');
var front = 0, index = 0, timer = null, raw = '', config = null;

function load() {
  fetch('posters.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(apply)
    .catch(function () { if (!config) msg.textContent = 'Waiting for network…'; })
    .then(function () { setTimeout(load, config ? REFRESH_MS : 5000); });
}

function apply(text) {
  if (text === raw) return;
  var next = JSON.parse(text);
  raw = text;
  config = next;
  var s = config.settings || {};
  stage.className = (s.rotate ? 'r' + s.rotate : '') + (s.fit === 'cover' ? ' cover' : '');
  index = 0;
  show(0);
}

function active() {
  return (config.posters || []).filter(function (p) { return p.enabled && p.url; });
}

// failed: how many posters in a row did not load, so a fully broken list doesn't spin.
function show(failed) {
  clearTimeout(timer);
  var list = active();
  if (!list.length) {
    layers[0].className = layers[1].className = '';
    msg.textContent = 'No posters selected';
    return;
  }
  var poster = list[index % list.length];
  var version = raw;
  var img = new Image();
  img.onload = function () {
    if (version !== raw) return;
    front = 1 - front;
    layers[front].src = poster.url;
    layers[front].className = 'on';
    layers[1 - front].className = '';
    msg.textContent = '';
    schedule(((config.settings || {}).seconds || 10) * 1000, 0);
  };
  img.onerror = function () {
    if (version !== raw) return;
    var count = failed + 1;
    if (count >= list.length) msg.textContent = 'Posters could not be loaded';
    schedule(count >= list.length ? 15000 : 0, count);
  };
  img.src = poster.url;
}

function schedule(ms, failed) {
  clearTimeout(timer);
  timer = setTimeout(function () { index++; show(failed); }, ms);
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
load();
