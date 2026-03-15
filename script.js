const map = L.map('map').setView([-20.4697, -54.6201], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const importedItems = new L.FeatureGroup().addTo(map);
const drawnItems = new L.FeatureGroup().addTo(map);
const sanesulItems = new L.FeatureGroup().addTo(map);

const statusMessage = document.getElementById('statusMessage');
const featureInfo = document.getElementById('featureInfo');
const fileInput = document.getElementById('fileInput');
const exportBtn = document.getElementById('exportBtn');
const fitBtn = document.getElementById('fitBtn');

function setStatus(message) {
  statusMessage.textContent = message;
}

function formatLatLng(latlng) {
  return `${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}`;
}

function buildPropertiesTable(properties) {
  const entries = Object.entries(properties || {});

  if (!entries.length) {
    return '<p>Nenhuma propriedade disponível.</p>';
  }

  const rows = entries.map(([key, value]) => `
    <tr>
      <td>${key}</td>
      <td>${String(value)}</td>
    </tr>
  `).join('');

  return `<table class="properties-table">${rows}</table>`;
}

function renderFeatureInfo(title, geometryType, detailsHtml, coordinatesText) {
  featureInfo.classList.remove('empty-state');
  featureInfo.innerHTML = `
    <div class="info-section">
      <h3>Identificação</h3>
      <p><strong>${title}</strong><br>${geometryType}</p>
    </div>
    <div class="info-section">
      <h3>Coordenadas</h3>
      <p>${coordinatesText}</p>
    </div>
    <div class="info-section">
      <h3>Propriedades</h3>
      ${detailsHtml}
    </div>
  `;
}

function bindInteractiveLayer(layer, feature = null, sourceLabel = 'Elemento') {
  const properties = feature?.properties || layer.feature?.properties || {};
  const geometryType = feature?.geometry?.type || layer.feature?.geometry?.type || layer.constructor?.name || 'Geometria';
  const title = properties.nome || properties.name || sourceLabel;

  let coordinateText = 'Coordenadas não disponíveis';
  if (typeof layer.getLatLng === 'function') {
    coordinateText = formatLatLng(layer.getLatLng());
  } else if (typeof layer.getBounds === 'function') {
    coordinateText = layer.getBounds().getCenter().lat.toFixed(6) + ', ' + layer.getBounds().getCenter().lng.toFixed(6);
  }

  const propertiesHtml = buildPropertiesTable(properties);

  layer.on('click', () => {
    renderFeatureInfo(title, geometryType, propertiesHtml, coordinateText);
  });

  layer.bindPopup(`
    <div class="popup-block">
      <h3>${title}</h3>
      <p><strong>Tipo:</strong> ${geometryType}</p>
      <p><strong>Coordenadas:</strong> ${coordinateText}</p>
      ${propertiesHtml}
    </div>
  `);
}

const drawControl = new L.Control.Draw({
  edit: {
    featureGroup: drawnItems
  },
  draw: {
    marker: true,
    polyline: true,
    polygon: true,
    rectangle: true,
    circle: false,
    circlemarker: false
  }
});

map.addControl(drawControl);

map.on(L.Draw.Event.CREATED, function (event) {
  const layer = event.layer;
  const geometryKind = event.layerType;

  const nome = window.prompt('Nome do elemento:', `Novo ${geometryKind}`) || `Novo ${geometryKind}`;
  const descricao = window.prompt('Descrição ou observação:', 'Criado pelo usuário') || 'Criado pelo usuário';

  const feature = layer.toGeoJSON();
  feature.properties = {
    nome,
    descricao,
    origem: 'criado_no_mapa'
  };

  layer.feature = feature;
  bindInteractiveLayer(layer, feature, 'Elemento criado');
  drawnItems.addLayer(layer);
  setStatus(`Elemento "${nome}" criado com sucesso.`);
});

map.on(L.Draw.Event.EDITED, function (event) {
  let count = 0;

  event.layers.eachLayer(function (layer) {
    const currentFeature = layer.toGeoJSON();
    currentFeature.properties = layer.feature?.properties || currentFeature.properties || {};
    layer.feature = currentFeature;
    count += 1;
  });

  setStatus(`${count} elemento(s) atualizado(s) com sucesso.`);
});

map.on(L.Draw.Event.DELETED, function (event) {
  let count = 0;
  event.layers.eachLayer(() => count += 1);
  setStatus(`${count} elemento(s) removido(s) do mapa.`);
  featureInfo.classList.add('empty-state');
  featureInfo.textContent = 'Selecione outro elemento para visualizar os detalhes.';
});

fileInput.addEventListener('change', function (e) {
  const file = e.target.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = function (event) {
    try {
      const geojson = JSON.parse(event.target.result);
      importedItems.clearLayers();

      const importedLayer = L.geoJSON(geojson, {
        pointToLayer: function (feature, latlng) {
          return L.circleMarker(latlng, {
            radius: 7,
            weight: 2,
            color: '#1d4ed8',
            fillColor: '#60a5fa',
            fillOpacity: 0.9
          });
        },
        style: function () {
          return {
            color: '#1d4ed8',
            weight: 3,
            fillOpacity: 0.15
          };
        },
        onEachFeature: function (feature, layer) {
          bindInteractiveLayer(layer, feature, 'Elemento importado');
        }
      });

      importedLayer.eachLayer(layer => importedItems.addLayer(layer));
      fitToAllLayers();

      const total = importedLayer.getLayers().length;
      setStatus(`Arquivo "${file.name}" importado com sucesso. ${total} elemento(s) carregado(s).`);
    } catch (error) {
      console.error(error);
      setStatus('Não foi possível ler o arquivo. Verifique se ele está em JSON ou GeoJSON válido.');
    }
  };

  reader.readAsText(file, 'UTF-8');
});

function getAllEditableFeatures() {
  const features = [];

  drawnItems.eachLayer(function (layer) {
    const feature = layer.toGeoJSON();
    feature.properties = layer.feature?.properties || feature.properties || {};
    features.push(feature);
  });

  return {
    type: 'FeatureCollection',
    features
  };
}

exportBtn.addEventListener('click', function () {
  const data = getAllEditableFeatures();

  if (!data.features.length) {
    setStatus('Nenhum elemento criado pelo usuário para exportar.');
    return;
  }

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/geo+json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'elementos-editados.geojson';
  link.click();
  URL.revokeObjectURL(url);

  setStatus(`Exportação concluída. ${data.features.length} elemento(s) salvo(s) em GeoJSON.`);
});

fitBtn.addEventListener('click', fitToAllLayers);

function fitToAllLayers() {
  const groups = [importedItems, drawnItems, sanesulItems];
  const bounds = L.latLngBounds([]);

  groups.forEach(group => {
    if (group.getLayers().length) {
      bounds.extend(group.getBounds());
    }
  });

  if (bounds.isValid()) {
    map.fitBounds(bounds.pad(0.12));
  }
}

const sanesulUnits = [
  {
    nome: 'Sanesul - Sede Administrativa',
    endereco: 'Rua Dr. Zerbini, 421 - Chácara Cachoeira, Campo Grande/MS',
    latitude: -20.459318092353286, 
    longitude: -54.58313575775003,
    observacao: 'Ponto adicionado no mapa para representar a sede Administrativa em Campo Grande.'
  },
  {
    nome: 'Sanesul - Campo Grande',
    endereco: 'R. Estrela do Sul, 300 - Vila Vilas Boas, Campo Grande - MS, 79051-260',
    latitude: -20.479490358910308, 
    longitude: -54.591649014867926,
    observacao: 'Segundo ponto incluído para atender ao requisito do desafio.'
  }
];

sanesulUnits.forEach((unit) => {
  const marker = L.marker([unit.latitude, unit.longitude]);
  marker.feature = {
    type: 'Feature',
    properties: {
      nome: unit.nome,
      endereco: unit.endereco,
      latitude: unit.latitude,
      longitude: unit.longitude,
      observacao: unit.observacao,
      origem: 'Sanesul'
    },
    geometry: {
      type: 'Point',
      coordinates: [unit.longitude, unit.latitude]
    }
  };

  bindInteractiveLayer(marker, marker.feature, unit.nome);
  marker.addTo(sanesulItems);
});

fitToAllLayers();
setStatus('Mapa carregado. As unidades da Sanesul e os controles de edição já estão disponíveis.');
