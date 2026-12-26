/**
 * Conan Exiles Admin Map - Unlimited markers, canvas rendering
 */

var map
var mapMinZoom = 2
var mapMaxZoom = 6
var markerLayers = {}
var activeFilter = 'all'
var activeMap = 'exiledlands'
var tileLayer = null
var canvasRenderer = null

var mapConfigs = {
  exiledlands: {
    label: 'Exiled Lands',
    rangeX: [-296000, 412000],
    rangeY: [-292000, 353500],
    tiles: 'assets/tiles/{z}/{x}/{y}.webp'
  },
  siptah: {
    label: 'Isle of Siptah',
    rangeX: [1118122, 1979015],
    rangeY: [-263282, 528457],
    tiles: 'assets/tiles-siptah/{z}/{x}/{y}.webp'
  }
}

var boundsX = [14.4, 230.7]
var boundsY = [-47.7, -245.3]

var circleMarkerOptions = {
  color: 'black',
  weight: 1,
  fillOpacity: 0.8,
  radius: 4
}

function colorFor(id, name) {
  var str = String(id || '') + String(name || '')
  var hash = 0
  for (var i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  var hue = Math.abs(hash) % 360
  return 'hsl(' + hue + ', 65%, 48%)'
}

function tooltipHtml(marker) {
  var parts = []
  if (marker.class) parts.push(String(marker.class).split('.').pop())
  if (marker.char_name) parts.push(marker.char_name)
  if (marker.guild_name) parts.push(marker.guild_name)
  return parts.join('<br>') || 'Marker'
}

function toLatLng(x, y) {
  var cfg = mapConfigs[activeMap]
  function convertRange(value, r1, r2) {
    return (value - r1[0]) * (r2[1] - r2[0]) / (r1[1] - r1[0]) + r2[0]
  }
  var lat = convertRange(y, cfg.rangeY, boundsY)
  var lng = convertRange(x, cfg.rangeX, boundsX)
  if (isNaN(lat) || isNaN(lng)) return null
  return [lat, lng]
}

function init() {
  map = L.map('map', {
    maxZoom: mapMaxZoom,
    minZoom: mapMinZoom,
    crs: L.CRS.Simple,
    attributionControl: false,
    zoomControl: false,
    maxBoundsViscosity: 1,
    preferCanvas: true
  })

  canvasRenderer = L.canvas({ padding: 0.5 })

  var mapBounds = new L.LatLngBounds(
    map.unproject([0, 16128], mapMaxZoom),
    map.unproject([16128, 0], mapMaxZoom)
  )

  map.setMaxBounds(mapBounds)
  map.setView(mapBounds.getCenter(), 2)

  setMap('exiledlands')
  loadFilter('all')
}

function setMap(name) {
  if (!mapConfigs[name]) return
  activeMap = name

  if (tileLayer) map.removeLayer(tileLayer)

  var mapBounds = new L.LatLngBounds(
    map.unproject([0, 16128], mapMaxZoom),
    map.unproject([16128, 0], mapMaxZoom)
  )

  var cfg = mapConfigs[name]
  tileLayer = L.tileLayer(cfg.tiles, {
    minZoom: mapMinZoom,
    maxZoom: mapMaxZoom,
    bounds: mapBounds,
    tms: false,
    noWrap: true,
    keepBuffer: 2
  }).addTo(map)

  $('.map-btn').removeClass('active')
  $('.map-btn[data-map="' + name + '"]').addClass('active')

  if (activeFilter) loadFilter(activeFilter)
}

function loadFilter(kind) {
  activeFilter = kind
  $.getJSON('api/' + kind, function (data) {
    clearMarkers()
    if (!data || !data.data) return

    var count = 0
    data.data.forEach(function (marker) {
      if (createMarker(marker)) count++
    })

    Object.keys(markerLayers).forEach(function (k) {
      markerLayers[k].addTo(map)
    })

    $('.lastupdate').text((data.update || '') + ' (' + count + ' markers)')
  }).fail(function () {
    $('.lastupdate').text('Failed to load ' + kind)
  })
}

function clearMarkers() {
  Object.keys(markerLayers).forEach(function (k) {
    if (map.hasLayer(markerLayers[k])) map.removeLayer(markerLayers[k])
    markerLayers[k].clearLayers()
  })
  markerLayers = {}
}

function createMarker(marker) {
  if (marker.x == null || marker.y == null || isNaN(marker.x) || isNaN(marker.y)) return false

  var latlng = toLatLng(marker.x, marker.y)
  if (!latlng) return false

  var opt = Object.assign({}, circleMarkerOptions)
  opt.renderer = canvasRenderer
  var groupKey = marker.guild_id || marker.char_id || 'unowned'
  var groupName = marker.guild_name || marker.char_name || 'Unowned'
  opt.fillColor = colorFor(groupKey, groupName)
  opt.teleport = 'TeleportPlayer ' + marker.x + ' ' + marker.y + ' ' + marker.z

  if (!markerLayers[groupKey]) markerLayers[groupKey] = L.layerGroup()

  var point = L.circleMarker(latlng, opt)
    .bindTooltip(tooltipHtml(marker) + '<br><b>' + groupName + '</b>', { direction: 'top' })
    .on('click', function (e) {
      copyTeleport(e.target.options.teleport)
    })

  point.addTo(markerLayers[groupKey])
  return true
}

function copyTeleport(text) {
  if (!text) return
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () {
      if (window.toastr) toastr.success('Copied: ' + text)
    })
  }
}

function loadPlayerList() {
  var q = ($('#player-search').val() || '').toLowerCase()
  $.getJSON('api/players', function (data) {
    var rows = (data.data || []).filter(function (p) {
      return !q || (p.char_name && p.char_name.toLowerCase().indexOf(q) !== -1)
    })
    var html = '<table style="width:100%;font-size:12px;"><tr><th>Name</th><th>Guild</th><th>Level</th><th>Last Login</th></tr>'
    rows.forEach(function (p) {
      html += '<tr><td>' + (p.char_name || '') + '</td><td>' + (p.guild_name || '') + '</td><td>' + (p.level || '') + '</td><td>' + (p.lastTimeOnline || '') + '</td></tr>'
    })
    html += '</table>'
    $('#player-list').html(html)
  })
}

function loadClanList() {
  var q = ($('#clan-search').val() || '').toLowerCase()
  $.getJSON('api/clans', function (data) {
    var rows = (data.data || []).filter(function (c) {
      return !q || (c.name && c.name.toLowerCase().indexOf(q) !== -1)
    })
    var html = ''
    rows.forEach(function (c) {
      html += '<div class="clan-item"><div class="clan-dot" style="background:' + colorFor(c.guildid, c.name) + '"></div><div class="clan-name">' + (c.name || '') + '</div></div>'
    })
    $('#clan-list').html(html || '<div style="color:#7a5a2a;">No clans</div>')
  })
}

function setClanSort(mode) { loadClanList() }
function refreshData() { if (activeFilter) loadFilter(activeFilter) }

