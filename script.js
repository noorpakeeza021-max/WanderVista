// ===== Data =====
const img = id => `https://images.unsplash.com/photo-${id}?w=1600&q=75`;
// [name, country, description, price in USD, image id]
const destinations = [
  ['Paris', 'France', 'Art, cafés and the glow of the Eiffel Tower.', 1200, '1502602898657-3e91760cbb34'],
  ['Istanbul', 'Turkey', 'Bazaars and domes where two continents meet.', 850, '1524231757912-21f4fe3a7200'],
  ['Bali', 'Indonesia', 'Rice terraces, temples and warm surf.', 950, '1537996194471-e657df975ab4'],
  ['Swiss Alps', 'Switzerland', 'Snowy peaks, clear lakes and scenic trains.', 1800, '1530122037265-a5f1f91d3b99'],
  ['Dubai', 'UAE', 'Skyline views, desert safaris and souks.', 900, '1512453979798-5ea266f8880c'],
  ['Hunza Valley', 'Pakistan', 'Blossoms, ancient forts and Karakoram giants.', 350, '1506905925346-21bda4d32df4']
];
const packages = [
  { name: 'Budget', price: 399, days: '4 days / 3 nights', hotel: '3-star hotel, twin sharing', services: ['Breakfast', 'Airport transfer', 'Group city tour'], image: '1476514525535-07fb3b4ae5f1' },
  { name: 'Standard', price: 899, days: '6 days / 5 nights', hotel: '4-star central hotel', services: ['Breakfast and dinner', 'Private transfers', 'Two guided tours'], image: '1507525428034-b723cf961d3e' },
  { name: 'Luxury', price: 1999, days: '8 days / 7 nights', hotel: '5-star resort suite', services: ['All meals', 'Chauffeur', 'Personal guide'], image: '1566073771259-6a8506099945' }
];
const reviews = [
  ['Ayesha Khan', 'women/44', 5, 'Our Hunza trip was flawless. The guide made every stop memorable.'],
  ['Daniel Smith', 'men/32', 5, 'Booking Istanbul took minutes and the hotel was excellent.'],
  ['Sara Ahmed', 'women/68', 4, 'Bali was beautiful. Support answered quickly when our flight moved.']
];

// ===== Helpers =====
const $ = s => document.querySelector(s);
const modal = $('#modal');
// Images that fail to load are hidden, leaving the gradient behind them
const photo = (id, alt) => `<div class="photo"><img src="${img(id)}" alt="${alt}" loading="lazy" onerror="this.remove()"></div>`;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('show');
  setTimeout(() => $('#toast').classList.remove('show'), 4000);
}
function openModal(html) {
  $('#modalBody').innerHTML = html;
  if (!modal.open) modal.showModal();
}

// ===== Form validation =====
function validate(form) {
  form.querySelectorAll('.error').forEach(e => e.remove());
  let valid = true;
  form.querySelectorAll('input, textarea, select').forEach(field => {
    const value = field.value.trim();
    let message = '';
    if (field.required && !value) message = 'This field is required.';
    else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Enter a valid email address.';
    else if (field.minLength > 0 && value.length < field.minLength) message = `Use at least ${field.minLength} characters.`;
    else if (!field.validity.valid) message = field.validationMessage;
    field.classList.toggle('invalid', !!message);
    if (message) {
      field.insertAdjacentHTML('afterend', `<span class="error">${message}</span>`);
      valid = false;
    }
  });
  return valid;
}

// ===== Render content =====
function renderDestinations() {
  const term = $('#destSearch').value.trim().toLowerCase();
  const country = $('#countryFilter').value;
  const list = destinations.filter(([name, c]) =>
    `${name} ${c}`.toLowerCase().includes(term) && (!country || c === country));
  $('#destGrid').innerHTML = list.map(([name, c, text, price, id]) => `
    <article class="card">${photo(id, name)}<div class="body">
      <h3>${name}</h3><strong>${c}</strong><p>${text}</p>
      <p class="price">From $${price}</p>
      <button class="btn" data-details="${name}">View Details</button>
    </div></article>`).join('');
  $('#noResults').hidden = list.length > 0;
}
$('#packageGrid').innerHTML = packages.map(p => `
  <article class="card">${photo(p.image, p.name + ' package')}<div class="body">
    <h3>${p.name} Package</h3><p>${p.days}<br>${p.hotel}</p>
    <ul>${p.services.map(s => `<li>${s}</li>`).join('')}</ul>
    <p class="price">$${p.price} per person</p>
    <button class="btn" data-book="${p.name} Package">Book Now</button>
  </div></article>`).join('');
$('#reviewGrid').innerHTML = reviews.map(([name, face, stars, text]) => `
  <article class="card review">
    <img src="https://randomuser.me/api/portraits/${face}.jpg" alt="${name}">
    <div class="stars" aria-label="${stars} out of 5 stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>
    <p>“${text}”</p><strong>${name}</strong>
  </article>`).join('');
destinations.forEach(([name, country]) => {
  $('#countryFilter').add(new Option(country, country));
  $('#places').append(new Option(name));
  $('#footerPlaces').insertAdjacentHTML('beforeend', `<a href="#destinations" data-place="${name}">${name}</a>`);
});
document.querySelectorAll('.social').forEach(box => {
  box.innerHTML = [['f', 'facebook'], ['ig', 'instagram'], ['X', 'x'], ['▶', 'youtube']]
    .map(([icon, site]) => `<a href="https://www.${site}.com" target="_blank" rel="noopener" aria-label="${site}">${icon}</a>`).join('');
});
renderDestinations();
$('#destSearch').addEventListener('input', renderDestinations);
$('#countryFilter').addEventListener('change', renderDestinations);

// ===== Booking and login modals =====
const today = new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
function openBooking(trip) {
  const search = $('#searchForm').elements;
  openModal(`<h3>Book: ${trip}</h3>
    <form id="bookingForm" data-trip="${trip}" novalidate>
      <input name="name" placeholder="Full name" required minlength="2">
      <input name="email" type="email" placeholder="Email" required>
      <input name="phone" type="tel" placeholder="Phone number" required minlength="10">
      <label>Travel date<input name="date" type="date" min="${today}" value="${search.depart.value}" required></label>
      <label>Travelers<input name="travelers" type="number" min="1" max="20" value="${search.travelers.value || 1}" required></label>
      <button class="btn">Confirm Booking</button>
    </form>`);
}
function openAuth(signup) {
  openModal(`<div class="tabs"><button class="btn" data-auth="login">Login</button><button class="btn" data-auth="signup">Sign Up</button></div>
    <h3>${signup ? 'Create your account' : 'Welcome back'}</h3>
    <form id="authForm" data-signup="${signup ? 1 : ''}" novalidate>
      ${signup ? '<input name="name" placeholder="Full name" required minlength="2">' : ''}
      <input name="email" type="email" placeholder="Email" required>
      <input name="password" type="password" placeholder="Password (6+ characters)" required minlength="6">
      <button class="btn">${signup ? 'Sign Up' : 'Login'}</button>
    </form>`);
}

// ===== Clicks (one listener covers generated buttons too) =====
document.addEventListener('click', e => {
  const t = e.target.closest('button, a');
  if (!t) return;
  const { details, book, auth, place } = t.dataset;
  if (details) {
    const [name, country, text, price, id] = destinations.find(d => d[0] === details);
    openModal(`${photo(id, name)}<h3>${name}, ${country}</h3><p>${text} Includes 5 days, hotel stay, breakfast and a guided tour.</p>
      <p class="price">From $${price}</p><button class="btn" data-book="${name}">Book Now</button>`);
  }
  if (book) openBooking(book);
  if (auth) openAuth(auth === 'signup');
  if (place) { $('#destSearch').value = place; $('#countryFilter').value = ''; renderDestinations(); }
  if (t.id === 'loginBtn') openAuth(false);
  if (t.classList.contains('close')) modal.close();
  // Mobile menu: toggle with the button, close after choosing a link
  if (t.id === 'menuBtn') t.setAttribute('aria-expanded', $('#navLinks').classList.toggle('open'));
  else if (t.closest('#navLinks')) { $('#navLinks').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded', false); }
});

// ===== Form submissions (front-end demo: nothing is sent to a server) =====
document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target;
  if (!validate(form)) return;
  const f = form.elements;

  if (form.id === 'searchForm') {
    if (f['return'].value < f.depart.value) return toast('Return date must be on or after departure.');
    $('#destSearch').value = f.destination.value;
    $('#countryFilter').value = '';
    renderDestinations();
    $('#destinations').scrollIntoView();
    return;
  }
  if (form.id === 'bookingForm') toast(`Booking request for ${form.dataset.trip} received. Thank you!`);
  if (form.id === 'authForm') toast(form.dataset.signup ? 'Demo account created successfully!' : 'Demo login successful!');
  if (form.id === 'contactForm') toast('Thank you! Your message has been received.');
  form.reset();
  if (modal.open) modal.close();
});

// ===== Hero slider =====
const slideIds = ['1507525428034-b723cf961d3e', '1506905925346-21bda4d32df4', '1502602898657-3e91760cbb34'];
let current = 0, timer;
slideIds.forEach((id, i) => {
  $('#slides').insertAdjacentHTML('beforeend', `<div class="slide" style="background-image:url('${img(id)}')"></div>`);
  const dot = document.createElement('button');
  dot.ariaLabel = `Show slide ${i + 1}`;
  dot.onclick = () => showSlide(i);
  $('#dots').append(dot);
});
function showSlide(i) {
  current = i;
  document.querySelectorAll('.slide').forEach((s, n) => s.classList.toggle('active', n === i));
  document.querySelectorAll('#dots button').forEach((d, n) => d.classList.toggle('active', n === i));
  clearInterval(timer);
  timer = setInterval(() => showSlide((current + 1) % slideIds.length), 5000);
}
showSlide(0);

// ===== Dates, back-to-top, footer year =====
const s = $('#searchForm').elements;
s.depart.min = s['return'].min = today;
s.depart.addEventListener('change', () => s['return'].min = s.depart.value || today);
window.addEventListener('scroll', () => $('#topBtn').classList.toggle('show', scrollY > 500));
$('#topBtn').addEventListener('click', () => scrollTo({ top: 0 }));
$('#year').textContent = new Date().getFullYear();
