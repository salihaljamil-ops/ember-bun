// Prijsregel bij elke burger en het scherm "Visit us". De inhoud komt uit gegevens.js.
const VOLGT = 'To follow';

function burgerGegevens(i) {
  return GEGEVENS.burgers[burgers[i][0]] || { prijs: '', allergenen: '' };
}

function toonPrijsregel(i, verborgen) {
  $('prijsregel').hidden = verborgen;
  $('prijs').textContent = burgerGegevens(i).prijs || 'Price to follow';
}

function openPaneel(titel) {
  resetCloche();
  if (active) stop();
  newPanel(titel);
}

function toonAllergenen(i) {
  openPaneel('Allergens');
  const lijst = add(opts, 'dl', 'allergenen', '');
  const volgorde = [i, ...burgers.map((_, j) => j).filter(j => j !== i)];
  volgorde.forEach(j => {
    add(lijst, 'dt', '', burgers[j][0]);
    add(lijst, 'dd', '', burgerGegevens(j).allergenen || VOLGT);
  });
  notice(opts, 'Have an allergy? Please tell our team before you order.');
}

function contactRegel(ouder, naam, waarde, link) {
  const blok = add(ouder, 'div', 'contact', '');
  add(blok, 'h3', '', naam);
  if (!waarde) { add(blok, 'p', 'volgt', VOLGT); return; }
  if (!link) { add(blok, 'p', '', waarde); return; }
  add(add(blok, 'p', '', ''), 'a', '', waarde).href = link;
}

function reserveerLink() {
  if (/^https:\/\//i.test(GEGEVENS.reserveren)) return GEGEVENS.reserveren;
  return GEGEVENS.telefoon ? telefoonLink() : '';
}

function telefoonLink() {
  return 'tel:' + GEGEVENS.telefoon.replace(/[^\d+]/g, '');
}

function toonBezoek() {
  openPaneel('Visit us');
  const scherm = add(opts, 'div', 'bezoek', '');
  const uren = add(scherm, 'section', '', '');
  add(uren, 'h3', '', 'Opening hours');
  const lijst = add(uren, 'dl', '', '');
  Object.entries(GEGEVENS.openingstijden).forEach(([dag, tijd]) => {
    add(lijst, 'dt', '', dag);
    add(lijst, 'dd', tijd ? '' : 'volgt', tijd || VOLGT);
  });

  const contact = add(scherm, 'section', '', '');
  contactRegel(contact, 'Address', GEGEVENS.adres);
  contactRegel(contact, 'Phone', GEGEVENS.telefoon, telefoonLink());
  contactRegel(contact, 'Email', GEGEVENS.email, 'mailto:' + GEGEVENS.email);

  const link = reserveerLink();
  const knop = add(contact, link ? 'a' : 'button', 'goldAction', link ? 'Reserve a table' : 'Reservations to follow');
  if (link) knop.href = link; else knop.disabled = true;
}
