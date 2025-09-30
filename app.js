// Estado simples para armazenar dados carregados da API local (JSON)
const appState = {
  data: null
};

async function loadTravelData() {
  try {
    const response = await fetch('./travel_recommendation_api.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Falha ao buscar JSON: ${response.status}`);
    const data = await response.json();
    console.log('Dados de viagens carregados:', data);
    appState.data = data;
  } catch (error) {
    console.error('Erro ao carregar dados de viagens:', error);
  }
}

function normalizeQuery(queryRaw) {
  if (!queryRaw) return '';
  const query = queryRaw.trim().toLowerCase();
  const mapping = {
    'praia': 'beach', 'praias': 'beach', 'beach': 'beach', 'beaches': 'beach',
    'templo': 'temple', 'templos': 'temple', 'temple': 'temple', 'temples': 'temple',
    'pais': 'country', 'país': 'country', 'paises': 'country', 'países': 'country',
    'country': 'country', 'countries': 'country'
  };
  return mapping[query] || query;
}

function handleSearch() {
  const input = document.getElementById('searchInput');
  const normalized = normalizeQuery(input?.value || '');
  if (!normalized) {
    renderMessage('Digite uma palavra-chave: praia, templo, país.');
    return;
  }
  if (!appState.data) {
    renderMessage('Carregando dados... tente novamente em instantes.');
    return;
  }

  if (normalized === 'beach') {
    renderList(appState.data.beaches, 'Praias recomendadas');
  } else if (normalized === 'temple') {
    renderList(appState.data.temples, 'Templos recomendados');
  } else if (normalized === 'country') {
    renderCountries(appState.data.countries, 'Países recomendados');
  } else {
    renderMessage('Nenhuma correspondência. Tente: praia, templo ou país.');
  }
}

function handleClear() {
  const results = document.getElementById('results');
  if (results) results.innerHTML = '';
  const input = document.getElementById('searchInput');
  if (input) input.value = '';
}

function renderMessage(text) {
  const results = document.getElementById('results');
  if (!results) return;
  results.innerHTML = `<div class="message">${text}</div>`;
}

function renderList(items, title) {
  const results = document.getElementById('results');
  if (!results) return;
  if (!Array.isArray(items) || items.length === 0) {
    renderMessage('Sem resultados para mostrar.');
    return;
  }
  const minTwo = items.slice(0, Math.max(2, items.length));
  const cardsHtml = minTwo.map(item => cardHTML(item.name, item.description, item.imageUrl)).join('');
  results.innerHTML = `<h2>${title}</h2><div class="card-grid">${cardsHtml}</div>`;
}

function renderCountries(countries, title) {
  const results = document.getElementById('results');
  if (!results) return;
  if (!Array.isArray(countries) || countries.length === 0) {
    renderMessage('Sem resultados para mostrar.');
    return;
  }
  const blocks = countries.map(country => {
    const countryTime = getTimeForZone(country.timeZone);
    const cityCards = (country.cities || []).slice(0, 2).map(city => cardHTML(`${city.name}, ${country.name}`, city.description, city.imageUrl)).join('');
    return `<div class="country-block">
      <div class="country-header">
        <h3>${country.name}</h3>
        <span class="time">Hora local: ${countryTime}</span>
      </div>
      <div class="card-grid">${cityCards}</div>
    </div>`;
  }).join('');
  results.innerHTML = `<h2>${title}</h2>${blocks}`;
}

function cardHTML(title, description, imageUrl) {
  const safeImg = imageUrl || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1600&auto=format&fit=crop';
  return `<article class="card">
    <img src="${safeImg}" alt="${title}" />
    <div class="card-body">
      <h4>${title}</h4>
      <p>${description || ''}</p>
    </div>
  </article>`;
}

function getTimeForZone(timeZone) {
  try {
    const options = { timeZone, hour12: true, hour: 'numeric', minute: 'numeric', second: 'numeric' };
    return new Date().toLocaleTimeString('pt-BR', options);
  } catch (e) {
    return 'N/D';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadTravelData();
  const searchBtn = document.getElementById('searchBtn');
  const clearBtn = document.getElementById('clearBtn');
  searchBtn && searchBtn.addEventListener('click', handleSearch);
  clearBtn && clearBtn.addEventListener('click', handleClear);
});