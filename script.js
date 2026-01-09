// 
// VARIABLES GLOBALES
// 
let mapInstance = null;

const pages = document.querySelectorAll('.page');
const navButtons = document.querySelectorAll('.nav-btn');
const studentsContainer = document.getElementById('students-container');

const modal = document.getElementById('student-modal');
const modalClose = modal.querySelector('.modal-close');
const modalBackdrop = modal.querySelector('.modal-backdrop');
const modalName = document.getElementById('modal-name');
const modalCity = document.getElementById('modal-city');
const modalAnecdotes = document.getElementById('modal-anecdotes');
const modalAvatar = modal.querySelector('.modal-avatar');

const btnList = document.getElementById('btn-list');
const btnCards = document.getElementById('btn-cards');

const prefsForm = document.getElementById('prefs-form');
const backHomeBtn = document.querySelector('.back-home-btn button');

const PREF_KEY = 'promoENI-prefs';


// 
// FONCTIONS DE GESTION DE LA CARTE LEAFLET
// 
function initMap(students) {
  if (mapInstance) {
    mapInstance.remove();
  }

  mapInstance = L.map('map').setView([46.227638, 2.213749], 6);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapInstance);

  students.forEach((student, index) => {
    if (!student.coordonnees) return;

    const lat = parseFloat(student.coordonnees.latitude);
    const lng = parseFloat(student.coordonnees.longitude);
    if (isNaN(lat) || isNaN(lng)) return;

    L.marker([lat, lng])
      .addTo(mapInstance)
      .bindPopup(`
        <strong>${student.prenom} ${student.nom}</strong><br>
        ${student.ville}<br><br>
        ${student.anecdotes || 'Aucune anecdote'}
      `);
  });

  setTimeout(() => mapInstance.invalidateSize(), 200);
}

// 
// CHARGEMENT DES DONNÉES
//
async function loadStudents() {
  const res = await fetch('promo.json');
  const data = await res.json();

  window.promoInfo = {
    nom: data.nomPromo || 'Nom promo non défini',
    debut: data.dateDebut || '-',
    fin: data.dateFin || '-',
    description: data.description || 'Pas de description',
    nbApprenants: data.apprenants.length || 0
  };

  return data.apprenants || [];
}

// 
// GESTION PRÉFÉRENCES
// 
function loadPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREF_KEY)) || {
      theme: 'light',
      display: 'list'
    };
  } catch {
    return { theme: 'light', display: 'list' };
  }
}

function savePrefs(prefs) {
  localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
}

function applyTheme(theme) {
  document.body.setAttribute('data-theme', theme);
}

function applyDisplay(display) {
  studentsContainer.classList.toggle('students-cards', display === 'cards');
  studentsContainer.classList.toggle('students-list', display === 'list');
  btnCards.classList.toggle('active', display === 'cards');
  btnList.classList.toggle('active', display === 'list');
}

function fillPrefsForm() {
  const prefs = loadPrefs();
  prefsForm.elements['theme'].forEach(input => {
    input.checked = input.value === prefs.theme;
  });
  prefsForm.elements['display'].forEach(input => {
    input.checked = input.value === prefs.display;
  });
}

// 
// AFFICHAGE DES ÉLÈVES
// 
function renderStudents(students) {
  studentsContainer.innerHTML = '';

  students.forEach(st => {
    const item = document.createElement('article');
    item.className = 'student-item';

    item.innerHTML = `
      <span>${st.nom}</span>
      <span>${st.prenom}</span>
      <span>${st.ville}</span>
      <button type="button" class="btn btn-primary btn-sm">Détail</button>
    `;

    item.querySelector('button').addEventListener('click', e => {
      e.stopPropagation();
      openModal(st);
    });

    studentsContainer.appendChild(item);
  });
}

// 
// AFFICHAGE PAGE INFOS
// 
function renderInfosPage(students) {
  document.getElementById('promo-nom').textContent = window.promoInfo.nom;
  document.getElementById('promo-debut').textContent = window.promoInfo.debut;
  document.getElementById('promo-fin').textContent = window.promoInfo.fin;
  document.getElementById('promo-desc').textContent = window.promoInfo.description;
  document.getElementById('promo-nb').textContent = window.promoInfo.nbApprenants;

  const list = document.querySelector('.students-infos-list');
  list.innerHTML = '';
  students.forEach(st => {
    const li = document.createElement('li');
    li.className = 'list-group-item';
    li.textContent = `${st.prenom} ${st.nom} — ${st.ville}`;
    list.appendChild(li);
  });

  const links = document.querySelector('.links-list');
  links.innerHTML = `
    <li class="list-group-item"><a href="https://www.eni-ecole.fr" target="_blank" rel="noopener">ENI</a></li>
    <li class="list-group-item"><a href="https://github.com/1nouee/demoGit" target="_blank" rel="noopener">GitHub</a></li>
    <li class="list-group-item"><a href="https://getbootstrap.com/" target="_blank" rel="noopener">BOOTSTRAP</a></li>
    <li class="list-group-item"><a href="https://stackoverflow.com" target="_blank" rel="noopener">StackOverflow</a></li>
  `;
}

//
// MODAL
// 
function openModal(student) {
  modalName.textContent = `${student.prenom} ${student.nom}`;
  modalCity.textContent = student.ville;
  modalAnecdotes.textContent = student.anecdotes || 'Aucune anecdote renseignée.';
  modalAvatar.textContent = (student.prenom[0] + student.nom[0]).toUpperCase();
  modal.classList.remove('hidden');
}
modalClose.onclick = () => modal.classList.add('hidden');
modalBackdrop.onclick = () => modal.classList.add('hidden');

// 
// NAVIGATION
// 
function switchPage(target) {
  pages.forEach(p => p.classList.toggle('active', p.id === `page-${target}`));
  navButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.page === target));

  // Affiche ou cache bouton retour à l'accueil
  backHomeBtn.parentElement.style.display = (target === 'home') ? 'none' : 'block';

  // Initialisation carte si besoin
  if (target === 'map' && window.studentsData) {
    setTimeout(() => initMap(window.studentsData), 150);
  }
}

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    switchPage(btn.dataset.page);
  });
});

// Bouton retour accueil
backHomeBtn.addEventListener('click', () => {
  switchPage('home');
});

// 
// GESTION BOUTONS AFFICHAGE LISTE/CARTES
// 
btnList.addEventListener('click', () => {
  applyDisplay('list');
  savePrefs({ ...loadPrefs(), display: 'list' });
});

btnCards.addEventListener('click', () => {
  applyDisplay('cards');
  savePrefs({ ...loadPrefs(), display: 'cards' });
});

// 
// GESTION FORMULAIRE PRÉFÉRENCES
// 
prefsForm.addEventListener('submit', e => {
  e.preventDefault();
  const formData = new FormData(prefsForm);

  const prefs = {
    theme: formData.get('theme') || 'light',
    display: formData.get('display') || 'list'
  };

  applyTheme(prefs.theme);
  applyDisplay(prefs.display);
  savePrefs(prefs);
  alert('Préférences enregistrées !');
});

// 
// INITIALISATION PRINCIPALE
// 
(async function init() {
  const prefs = loadPrefs();

  applyTheme(prefs.theme);
  applyDisplay(prefs.display);

  fillPrefsForm();

  const students = await loadStudents();
  window.studentsData = students;

  renderStudents(students);
  renderInfosPage(students);

  switchPage('home');
})();
