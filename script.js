const form = document.getElementById('form');
const kind = document.querySelector('[name="l-kind"]');

// Show the text box only when "Other" is selected
function showOtherKind() {
  const isOther = kind.value === 'Other';
  document.getElementById('other-kind').hidden = !isOther;
  document.getElementById('other-kind-input').required = isOther;
}

// Show the right form when a button is clicked
document.querySelectorAll('[data-type]').forEach(button => {
  button.addEventListener('click', () => {
    const choice = button.dataset.type;
    document.getElementById('type').value = choice;
    document.getElementById('form-title').textContent =
      choice === 'shorts' ? 'Order Shorts' : 'Order a long-form video';

    for (const id of ['shorts', 'long']) {
      const group = document.getElementById(id);
      group.hidden = id !== choice;
      group.disabled = id !== choice;
    }

    document.querySelectorAll('.chip-type').forEach(b => b.classList.toggle('active', b.dataset.type === choice));
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth' });
  });
});

kind.addEventListener('change', showOtherKind);
showOtherKind();

// Stop a playing video by putting the thumbnail back
function stopVideos() {
  document.querySelectorAll('.work.playing').forEach(box => box.replaceWith(box.card));
}

// Tabs: show the one that matches the address, for example #order
function showTab() {
  stopVideos();
  document.body.dataset.tab = location.hash.slice(1);
  const tabs = ['home', 'portfolio', 'packs', 'order'];
  const current = tabs.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  for (const id of tabs) {
    document.getElementById(id).hidden = id !== current;
    document.querySelector(`nav a[href="#${id}"]`).classList.toggle('active', id === current);
  }
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', showTab);
showTab();

// Portfolio: build a thumbnail for each video, and play it when clicked
document.querySelectorAll('.work').forEach(card => {
  const id = card.dataset.id;
  const img = document.createElement('img');
  img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
  img.alt = '';
  img.loading = 'lazy';
  const play = document.createElement('span');
  play.className = 'play';
  const label = document.createElement('span');
  label.className = 'label';
  label.textContent = card.dataset.title || '';
  card.append(img, play, label);

  card.addEventListener('click', () => {
    stopVideos(); // only one video at a time
    const box = document.createElement('div');
    box.className = 'work playing';
    box.card = card;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    frame.title = card.dataset.title || 'Video';
    frame.allow = 'autoplay; encrypted-media; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    box.append(frame);
    card.replaceWith(box);
  });
});

// Portfolio filter: All / Long-form / Shorts
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    stopVideos();
    const filter = chip.dataset.filter;
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
    document.querySelectorAll('.group').forEach(g => {
      g.hidden = filter !== 'all' && g.dataset.group !== filter;
    });
  });
});

// Fade sections in when they scroll into view
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll('#home section, footer section').forEach(section => {
    section.classList.add('fade');
    observer.observe(section);
  });
}

// Close the offer. It stays closed until the browser tab is closed
function hideOffer() {
  document.querySelectorAll('.promo').forEach(promo => { promo.hidden = true; });
}
document.querySelectorAll('.promo-close').forEach(button => {
  button.addEventListener('click', () => {
    hideOffer();
    try { sessionStorage.setItem('offerClosed', '1'); } catch (e) {}
  });
});
try { if (sessionStorage.getItem('offerClosed')) hideOffer(); } catch (e) {}

// Copy the thumbnails so the sliding row loops without a gap
const track = document.querySelector('.track');
const originals = [...track.children];
for (let i = 0; i < 3; i++) {
  originals.forEach(item => track.append(item.cloneNode(true)));
}
