
const API_KEYS = {
  NASA: 'hd5LLBORBn0aOjHpRe9woTSr4hdOWhpLmbcwfehj' 
};

const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebar-toggle');
const navLinks = document.querySelectorAll('.nav-link');
const appSections = document.querySelectorAll('.app-section');

const dateInput = document.querySelector('#apod-date-input');
const loadDateBtn = document.getElementById('load-date-btn');
const todayApodBtn = document.getElementById('today-apod-btn');
const apodImage = document.getElementById('apod-image');
const apodTitle = document.getElementById('apod-title');
const apodExplanation = document.getElementById('apod-explanation');
const apodDateDetail = document.getElementById('apod-date-detail');
const apodDateInfo = document.getElementById('apod-date-info');
const apodMediaType = document.getElementById('apod-media-type');
const apodCopyright = document.getElementById('apod-copyright');
const apodLoading = document.getElementById('apod-loading');
const apodDate = document.getElementById('apod-date');

const launchesGrid = document.getElementById('launches-grid');
const featuredLaunch = document.getElementById('featured-launch');
const launchesCount = document.getElementById('launches-count');
const launchesCountMobile = document.getElementById('launches-count-mobile');

const planetCards = document.querySelectorAll('.planet-card');
const planetDetailImage = document.getElementById('planet-detail-image');
const planetDetailName = document.getElementById('planet-detail-name');
const planetDetailDescription = document.getElementById('planet-detail-description');
const planetDistance = document.getElementById('planet-distance');
const planetRadius = document.getElementById('planet-radius');
const planetMass = document.getElementById('planet-mass');
const planetDensity = document.getElementById('planet-density');
const planetOrbitalPeriod = document.getElementById('planet-orbital-period');
const planetRotation = document.getElementById('planet-rotation');
const planetMoons = document.getElementById('planet-moons');
const planetGravity = document.getElementById('planet-gravity');
const planetDiscoverer = document.getElementById('planet-discoverer');
const planetDiscoveryDate = document.getElementById('planet-discovery-date');
const planetBodyType = document.getElementById('planet-body-type');
const planetVolume = document.getElementById('planet-volume');
const planetPerihelion = document.getElementById('planet-perihelion');
const planetAphelion = document.getElementById('planet-aphelion');
const planetEccentricity = document.getElementById('planet-eccentricity');
const planetInclination = document.getElementById('planet-inclination');
const planetAxialTilt = document.getElementById('planet-axial-tilt');
const planetTemp = document.getElementById('planet-temp');
const planetEscape = document.getElementById('planet-escape');

let planetsData = [];

function initNavigation() {
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.toggle('sidebar-open');
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetSection = link.getAttribute('data-section');

      navLinks.forEach((l) => {
        l.classList.remove('bg-blue-500/10', 'text-blue-400');
        l.classList.add('text-slate-300');
      });
      link.classList.add('bg-blue-500/10', 'text-blue-400');
      link.classList.remove('text-slate-300');

      appSections.forEach((section) => {
        if (section.getAttribute('data-section') === targetSection) {
          section.classList.remove('hidden');
        } else {
          section.classList.add('hidden');
        }
      });

      if (sidebar) sidebar.classList.remove('sidebar-open');
    });
  });
}


async function fetchAPOD(date = '') {
  if (apodLoading) apodLoading.classList.remove('hidden');

  let url = `https://api.nasa.gov/planetary/apod?api_key=${API_KEYS.NASA}`;
  if (date) {
    url += `&date=${date}`;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch APOD data');
    const data = await response.json();

    if (data.media_type === 'image') {
      apodImage.src = data.url;
      apodImage.style.display = 'block';
    } else if (data.media_type === 'video') {
      apodImage.src = data.thumbnail_url || './assets/images/placeholder.webp';
    }

    apodTitle.textContent = data.title || 'Astronomy Picture of the Day';
    apodExplanation.textContent = data.explanation || 'No description available.';
    
    const formattedDate = data.date || date;
    if (apodDate) apodDate.textContent = `Astronomy Picture of the Day - ${formattedDate}`;
    if (apodDateDetail) apodDateDetail.innerHTML = `<i class="far fa-calendar mr-2"></i>${formattedDate}`;
    if (apodDateInfo) apodDateInfo.textContent = formattedDate;
    if (apodMediaType) apodMediaType.textContent = data.media_type ? data.media_type.toUpperCase() : 'IMAGE';
    if (apodCopyright) apodCopyright.textContent = data.copyright ? `© ${data.copyright}` : '© Public Domain / NASA';

    const wrapperSpan = document.querySelector('.date-input-wrapper span');
    if (wrapperSpan) wrapperSpan.textContent = formattedDate;
    if (dateInput) dateInput.value = formattedDate;

  } catch (error) {
    console.error('APOD Fetch Error:', error);
    apodTitle.textContent = 'Error Loading Image';
    apodExplanation.textContent = 'Failed to load the Astronomy Picture of the Day. Please try again later or check your API key.';
  } finally {
    if (apodLoading) apodLoading.classList.add('hidden');
  }
}

function initAPODControls() {
  const todayStr = new Date().toISOString().split('T')[0];
  if (dateInput) {
    dateInput.max = todayStr;
    dateInput.value = todayStr;
  }

  if (loadDateBtn) {
    loadDateBtn.addEventListener('click', () => {
      const selectedDate = dateInput.value;
      if (selectedDate) fetchAPOD(selectedDate);
    });
  }

  if (todayApodBtn) {
    todayApodBtn.addEventListener('click', () => {
      if (dateInput) dateInput.value = todayStr;
      fetchAPOD(todayStr);
    });
  }
}

async function fetchLaunches() {
  const url = 'https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10';

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch launch data');
    const data = await response.json();
    
    const launches = data.results || [];
    if (launchesCount) launchesCount.textContent = `${launches.length} Launches`;
    if (launchesCountMobile) launchesCountMobile.textContent = `${launches.length}`;

    if (launches.length > 0) {
      renderFeaturedLaunch(launches[0]);
      renderLaunchesGrid(launches.slice(1));
    }
  } catch (error) {
    console.error('Launches Fetch Error:', error);
  }
}

function renderFeaturedLaunch(launch) {
  if (!featuredLaunch) return;

  const name = launch.name || 'Upcoming Mission';
  const provider = launch.launch_service_provider?.name || 'Unknown Provider';
  const rocket = launch.rocket?.configuration?.name || 'Rocket';
  const pad = launch.pad?.name || 'Unknown Location';
  const location = launch.pad?.location?.name || 'Unknown';
  const dateObj = launch.net ? new Date(launch.net) : null;
  const formattedDate = dateObj ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD';
  const formattedTime = dateObj ? dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' }) : 'TBD';
  const description = launch.mission?.description || 'No mission overview description available.';
  const status = launch.status?.abbrev || 'GO';
  const image = launch.image?.image_url || launch.rocket?.configuration?.image_url;

  let daysRemaining = 'N/A';
  if (dateObj) {
    const diffTime = dateObj - new Date();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    daysRemaining = diffDays > 0 ? diffDays : 0;
  }

  featuredLaunch.innerHTML = `
    <div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">
      <div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      <div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">
        <div class="flex flex-col justify-between">
          <div>
            <div class="flex items-center gap-3 mb-4">
              <span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">
                <i class="fas fa-star"></i> Featured Launch
              </span>
              <span class="px-4 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-semibold">
                ${status}
              </span>
            </div>
            <h3 class="text-3xl font-bold mb-3 leading-tight">${name}</h3>
            <div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">
              <div class="flex items-center gap-2">
                <i class="fas fa-building"></i>
                <span>${provider}</span>
              </div>
              <div class="flex items-center gap-2">
                <i class="fas fa-rocket"></i>
                <span>${rocket}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-3 px-6 py-3 bg-linear-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-6">
              <i class="fas fa-clock text-2xl text-blue-400"></i>
              <div>
                <p class="text-2xl font-bold text-blue-400">${daysRemaining}</p>
                <p class="text-xs text-slate-400">Days Until Launch</p>
              </div>
            </div>
            <div class="grid xl:grid-cols-2 gap-4 mb-6">
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-calendar"></i> Launch Date
                </p>
                <p class="font-semibold">${formattedDate}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-clock"></i> Launch Time
                </p>
                <p class="font-semibold">${formattedTime}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-map-marker-alt"></i> Location
                </p>
                <p class="font-semibold text-sm line-clamp-1">${pad}</p>
              </div>
              <div class="bg-slate-900/50 rounded-xl p-4">
                <p class="text-xs text-slate-400 mb-1 flex items-center gap-2">
                  <i class="fas fa-globe"></i> Country
                </p>
                <p class="font-semibold line-clamp-1">${location}</p>
              </div>
            </div>
            <p class="text-slate-300 leading-relaxed mb-6">${description}</p>
          </div>
          <div class="flex flex-col md:flex-row gap-3">
            <button class="flex-1 self-start md:self-center px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">
              <i class="fas fa-info-circle"></i> View Full Details
            </button>
            <div class="icons self-end md:self-center flex gap-2">
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
              <button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="fas fa-bell"></i></button>
            </div>
          </div>
        </div>
        <div class="relative">
          <div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">
            ${
              image
                ? `<img src="${image}" alt="${name}" class="w-full h-full object-cover" />`
                : `<i class="fas fa-rocket text-9xl text-slate-700/50"></i>`
            }
            <div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderLaunchesGrid(launches) {
  if (!launchesGrid) return;
  launchesGrid.innerHTML = '';

  launches.forEach((launch) => {
    const name = launch.name || 'Upcoming Mission';
    const provider = launch.launch_service_provider?.name || 'Unknown Provider';
    const rocket = launch.rocket?.configuration?.name || 'Rocket';
    const pad = launch.pad?.name || 'Unknown Site';
    const dateObj = launch.net ? new Date(launch.net) : null;
    const formattedDate = dateObj ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'TBD';
    const formattedTime = dateObj ? dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : 'TBD';
    const status = launch.status?.abbrev || 'GO';
    const image = launch.image?.image_url || launch.rocket?.configuration?.image_url;

    const card = document.createElement('div');
    card.className = 'bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer';

    card.innerHTML = `
      <div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">
        ${
          image
            ? `<img src="${image}" alt="${name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />`
            : `<i class="fas fa-rocket text-5xl text-slate-700"></i>`
        }
        <div class="absolute top-3 right-3">
          <span class="px-3 py-1 bg-green-500/90 text-white backdrop-blur-sm rounded-full text-xs font-semibold">
            ${status}
          </span>
        </div>
      </div>
      <div class="p-5">
        <div class="mb-3">
          <h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">${name}</h4>
          <p class="text-sm text-slate-400 flex items-center gap-2">
            <i class="fas fa-building text-xs"></i> ${provider}
          </p>
        </div>
        <div class="space-y-2 mb-4">
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-calendar text-slate-500 w-4"></i>
            <span class="text-slate-300">${formattedDate}</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-clock text-slate-500 w-4"></i>
            <span class="text-slate-300">${formattedTime}</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-rocket text-slate-500 w-4"></i>
            <span class="text-slate-300">${rocket}</span>
          </div>
          <div class="flex items-center gap-2 text-sm">
            <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
            <span class="text-slate-300 line-clamp-1">${pad}</span>
          </div>
        </div>
        <div class="flex items-center gap-2 pt-4 border-t border-slate-700">
          <button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>
          <button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>
        </div>
      </div>
    `;

    launchesGrid.appendChild(card);
  });
}

async function fetchPlanetsData() {
  const url = 'https://solar-system-opendata-proxy.vercel.app/api/planets';

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch planets data');
    const data = await response.json();

    planetsData = data.bodies || data || [];

    initPlanetCardListeners();
  } catch (error) {
    console.error('Planets Fetch Error:', error);
  }
}

function initPlanetCardListeners() {
  planetCards.forEach((card) => {
    card.addEventListener('click', () => {
      const planetId = card.getAttribute('data-planet-id');
      displayPlanetDetails(planetId);
    });
  });
}

function displayPlanetDetails(planetId) {
  if (!planetId) return;

  const foundPlanet = planetsData.find(
    (p) => p.id?.toLowerCase() === planetId.toLowerCase() || p.englishName?.toLowerCase() === planetId.toLowerCase()
  );

  if (planetDetailImage) {
    planetDetailImage.src = `./assets/images/${planetId}.png`;
    planetDetailImage.alt = `${planetId} planet`;
  }

  if (planetDetailName) planetDetailName.textContent = planetId.charAt(0).toUpperCase() + planetId.slice(1);

  if (foundPlanet) {
    if (planetDistance) planetDistance.textContent = foundPlanet.semimajorAxis ? `${(foundPlanet.semimajorAxis / 1e6).toFixed(1)}M km` : 'N/A';
    if (planetRadius) planetRadius.textContent = foundPlanet.meanRadius ? `${foundPlanet.meanRadius.toLocaleString()} km` : 'N/A';
    if (planetMass) {
      if (foundPlanet.mass) {
        planetMass.textContent = `${foundPlanet.mass.massValue} × 10²⁴ kg`;
      }
    }
    if (planetDensity) planetDensity.textContent = foundPlanet.density ? `${foundPlanet.density.toFixed(2)} g/cm³` : 'N/A';
    if (planetOrbitalPeriod) planetOrbitalPeriod.textContent = foundPlanet.sideralOrbit ? `${foundPlanet.sideralOrbit.toFixed(1)} days` : 'N/A';
    if (planetRotation) planetRotation.textContent = foundPlanet.sideralRotation ? `${Math.abs(foundPlanet.sideralRotation).toFixed(1)} hrs` : 'N/A';
    if (planetMoons) planetMoons.textContent = foundPlanet.moons ? foundPlanet.moons.length : '0';
    if (planetGravity) planetGravity.textContent = foundPlanet.gravity ? `${foundPlanet.gravity} m/s²` : 'N/A';
    if (planetDiscoverer) planetDiscoverer.textContent = foundPlanet.discoveredBy || 'Known since antiquity';
    if (planetDiscoveryDate) planetDiscoveryDate.textContent = foundPlanet.discoveryDate || 'Ancient';
    if (planetBodyType) planetBodyType.textContent = foundPlanet.bodyType || 'Planet';
    if (planetVolume) planetVolume.textContent = foundPlanet.vol ? `${foundPlanet.vol.volValue} × 10¹⁰ km³` : 'N/A';
    if (planetPerihelion) planetPerihelion.textContent = foundPlanet.perihelion ? `${(foundPlanet.perihelion / 1e6).toFixed(1)}M km` : 'N/A';
    if (planetAphelion) planetAphelion.textContent = foundPlanet.aphelion ? `${(foundPlanet.aphelion / 1e6).toFixed(1)}M km` : 'N/A';
    if (planetEccentricity) planetEccentricity.textContent = foundPlanet.eccentricity ? foundPlanet.eccentricity.toFixed(4) : 'N/A';
    if (planetInclination) planetInclination.textContent = foundPlanet.inclination ? `${foundPlanet.inclination.toFixed(2)}°` : 'N/A';
    if (planetAxialTilt) planetAxialTilt.textContent = foundPlanet.axialTilt ? `${foundPlanet.axialTilt.toFixed(2)}°` : 'N/A';
    if (planetTemp) planetTemp.textContent = foundPlanet.avgTemp ? `${(foundPlanet.avgTemp - 273.15).toFixed(0)}°C` : 'N/A';
    if (planetEscape) planetEscape.textContent = foundPlanet.escape ? `${(foundPlanet.escape / 1000).toFixed(1)} km/s` : 'N/A';
  }
}


document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initAPODControls();
  fetchAPOD();
  fetchLaunches();
  fetchPlanetsData();
});