// Oven & Bean Premium — limbile paginii (aceeași regulă ca la Basic: engleza în HTML, româna aici).
// Ordinea limbii: ?lang= → alegerea salvată (comună cu pagina Basic) → limba browserului.
(function () {
  var LANGS = ['en', 'ro'];
  var params = new URLSearchParams(location.search);
  var saved = null;
  try { saved = localStorage.getItem('ob-lang'); } catch (e) { /* fără stocare */ }
  var browser = (navigator.language || '').toLowerCase().indexOf('ro') === 0 ? 'ro' : 'en';
  var lang = LANGS.indexOf(params.get('lang')) >= 0 ? params.get('lang') : LANGS.indexOf(saved) >= 0 ? saved : browser;
  document.documentElement.lang = lang;
  if (lang === 'ro') document.documentElement.classList.add('i18n-pending');

  var RO = {
    skip: 'Sari la conținut',
    strip: 'Proiect concept de Cristian Costea — <strong>pachetul Premium</strong>. Cuptor &amp; Bob nu este o cafenea reală.',
    brand: 'Cuptor &amp; Bob',
    menuBtn: 'Meniu', navMenu: 'Meniu', navStory: 'Povestea', navBuild: 'Cafeaua ta', navReserve: 'Rezervă o masă',
    heroEyebrow: 'Brutărie &amp; cafea · Timișoara',
    heroTitle: 'Pâine scoasă din cuptor la 7. <em>Cafea din boabe,</em> toată ziua.',
    heroLead: 'Comandă dinainte și sari peste coadă, sau rezervă masa lungă de la fereastră. Totul se coace aici, în fiecare dimineață.',
    heroOrder: 'Comandă la pachet', heroReserve: 'Rezervă o masă', sticker: 'Proaspăt la 7:00',
    marquee: '<span>Croissante cu unt</span><span>✺</span><span>Pâine cu maia</span><span>✺</span><span>Flat white</span><span>✺</span><span>Cozonac</span><span>✺</span><span>Cold brew</span><span>✺</span><span>Prăjitură cu prune sâmbăta</span><span>✺</span><span>Croissante cu unt</span><span>✺</span><span>Pâine cu maia</span><span>✺</span><span>Flat white</span><span>✺</span><span>Cozonac</span><span>✺</span><span>Cold brew</span><span>✺</span><span>Prăjitură cu prune sâmbăta</span><span>✺</span>',
    storyEyebrow: 'Povestea noastră', storyTitle: 'De la făină la masa ta, în patru pași', storyHint: 'Derulează mai departe →',
    s1t: 'Făina', s1p: 'Măcinată cu piatră, la o oră de oraș. Frământăm primul aluat înainte să se trezească orașul.',
    s2t: 'Cuptorul', s2p: 'Întâi pâinea cu maia, apoi croissantele lucrate trei zile. Mirosul ajunge până în stradă.',
    s3t: 'Boabele', s3p: 'Prăjite pe aceeași stradă. Barista reglează espresso-ul înainte de primul client.',
    s4t: 'Masa ta', s4p: 'Se deschide ușa. Pâine pe tejghea, cafea în ceașcă și masa lungă de la fereastră.',
    storyNote: 'Cafeneaua, oamenii și povestea sunt inventate pentru acest proiect concept.',
    menuEyebrow: 'Comandă dinainte', menuTitle: 'Ia-o caldă', menuLead: 'Adaugă ce-ți place și alege ora de ridicare. Prețurile includ TVA.',
    filterLabel: 'Filtrează meniul', fAll: 'Toate', catCoffee: 'Cafea', catBakery: 'Brutărie', catBrunch: 'Brunch', fVegan: 'Vegan',
    mFlat: 'Flat white', mFlatD: 'Shot dublu, lapte catifelat (de ovăz, la cerere)',
    mCold: 'Cold brew', mColdD: 'Infuzat 18 ore',
    mCroissant: 'Croissant cu unt', mCroissantD: 'Foietaj lucrat trei zile',
    mSourdough: 'Pâine cu maia', mSourdoughD: '800 g, de luat acasă',
    mCake: 'Felie de prăjitură cu prune', mCakeD: 'Specialitatea de sâmbătă, cu crumble',
    mZacusca: 'Zacuscă pe pâine cu maia', mZacuscaD: 'Zacuscă de legume coapte, verdeață',
    mEggs: 'Ouă pe pâine prăjită', mEggsD: 'Două ouă cum îți plac, verdețuri',
    mBeans: 'Boabe de luat acasă', mBeansD: '250 g, prăjite săptămâna asta',
    addFlat: 'Adaugă Flat white', addCold: 'Adaugă Cold brew', addCroissant: 'Adaugă croissant cu unt', addSourdough: 'Adaugă pâine cu maia',
    addCake: 'Adaugă prăjitură cu prune', addZacusca: 'Adaugă zacuscă pe pâine cu maia', addEggs: 'Adaugă ouă pe pâine prăjită', addBeans: 'Adaugă boabe de luat acasă',
    menuNote: 'Meniu și prețuri de exemplu, pentru un proiect concept.',
    bEyebrow: 'Construiește-ți cafeaua', bTitle: 'Ceașca ta, cum îți place',
    bShots: 'Espresso', bSingle: 'Simplu', bDouble: 'Dublu +3',
    bMilk: 'Lapte', bNone: 'Fără lapte', bWhole: 'Integral', bOat: 'Ovăz +3',
    bExtra: 'În plus', bSyrup: 'Sirop de miere +2', bFoam: 'Spumă',
    bAdd: 'Adaugă la comandă',
    resTitle: 'Preferi să stai jos? Păstrăm masa lungă.', resLead: 'Gratuit, fără avans, până la 8 persoane. Îți ținem masa 15 minute.',
    concept: '<strong>Proiect concept de Cristian Costea — nu este o afacere reală.</strong> Pachetul Premium: aceeași cafenea ca pagina Basic, cu comenzi, cafeaua ta, animații și ferestre pop-up. Meniul, prețurile și adresa sunt inventate.',
    footerNav: 'Subsol', seeBasic: 'Vezi pachetul Basic', more: 'Toate conceptele de landing page',
    close: 'Închide', cartTitle: 'Comanda ta la pachet', demoNote: 'Demo — nu se trimite și nu se salvează nimic.',
    cartEmpty: 'Încă nimic aici. Adaugă ceva cald din meniu.', pickupLabel: 'Ora de ridicare', total: 'Total', checkout: 'Trimite comanda (demo)',
    orderOk: 'Comandă trimisă — doar demo',
    resEyebrow: 'Rezervări', resModalTitle: 'Păstrăm o masă pentru tine',
    lDate: 'Ziua', lTime: 'Ora', lPeople: 'Persoane', lName: 'Nume', lEmail: 'Email', submit: 'Rezervă masa',
    okTitle: 'Masă cerută — doar demo',
    offerTitle: 'Un fursec gratuit la prima comandă', offerText: 'Ofertă de exemplu pentru acest concept. Pe un site real, cafeneaua stabilește oferta și condițiile.',
    noThanks: 'Nu, mulțumesc'
  };

  var UI = {
    en: {
      title: 'Oven & Bean Premium — Order ahead, build your coffee (concept)',
      description: 'The premium package of the Oven & Bean concept: pickup ordering with a cart, a build-your-coffee tool, a scroll story, a live batch countdown and table reservations.',
      langBtn: 'RO', langLabel: 'RO – schimbă în română', locale: 'en-GB',
      batchNext: 'Next croissant batch in', batchOut: 'Fresh croissants just came out!', batchClosed: 'First batch tomorrow at',
      cartLabel: n => 'Open your order, ' + n + (n === 1 ? ' item' : ' items'),
      added: name => '<strong>Added to your order</strong>' + name,
      remove: 'Remove', less: 'One less', more: 'One more',
      asap: 'As soon as possible (≈15 min)', tomorrow: 'Tomorrow from',
      orderText: (n, total, when) => n + ' items, ' + total + ', pickup: ' + when + '. A real café would now confirm by email. Nothing was sent or stored.',
      drink: { 1: 'Single', 2: 'Double', none: 'espresso', whole: 'flat white', oat: 'oat flat white', syrup: ' with honey' },
      chooseTime: 'Choose a time', chooseDayFirst: 'Choose a day first', person: 'person', people: 'people',
      eDate: 'Choose the day of your visit.', ePast: 'Choose today or a later day.', eTime: 'Choose a time.',
      eName: 'Enter your name.', eEmail: 'Enter your email so we can confirm.', eEmailBad: 'Enter an email like name@example.com.',
      resOk: 'Table for {people} on {day} at {time}. A real café would email you to confirm. Nothing was sent or stored.',
      toastRes: '<strong>Table requested (demo)</strong>See you at the long table.'
    },
    ro: {
      title: 'Cuptor & Bob Premium — Comandă dinainte, cafeaua ta (concept)',
      description: 'Pachetul Premium al conceptului Cuptor & Bob: comenzi la pachet cu coș, cafeaua construită de tine, o poveste la derulare, numărătoare inversă până la următoarea tavă și rezervări.',
      langBtn: 'EN', langLabel: 'EN – switch to English', locale: 'ro-RO',
      batchNext: 'Următoarea tavă de croissante în', batchOut: 'Croissantele proaspete tocmai au ieșit!', batchClosed: 'Prima tavă mâine la',
      cartLabel: n => 'Deschide comanda, ' + n + (n === 1 ? ' produs' : ' produse'),
      added: name => '<strong>Adăugat în comandă</strong>' + name,
      remove: 'Șterge', less: 'Una mai puțin', more: 'Încă una',
      asap: 'Cât mai repede (≈15 min)', tomorrow: 'Mâine de la',
      orderText: (n, total, when) => n + ' produse, ' + total + ', ridicare: ' + when + '. O cafenea reală ți-ar confirma pe email. Nu s-a trimis și nu s-a salvat nimic.',
      drink: { 1: 'Simplu', 2: 'Dublu', none: 'espresso', whole: 'flat white', oat: 'flat white cu ovăz', syrup: ' cu miere' },
      chooseTime: 'Alege ora', chooseDayFirst: 'Alege întâi ziua', person: 'persoană', people: 'persoane',
      eDate: 'Alege ziua vizitei.', ePast: 'Alege azi sau o zi viitoare.', eTime: 'Alege ora.',
      eName: 'Scrie-ți numele.', eEmail: 'Scrie-ți emailul, ca să confirmăm.', eEmailBad: 'Scrie un email de forma nume@exemplu.ro.',
      resOk: 'Masă pentru {people}, {day}, la {time}. O cafenea reală ți-ar trimite un email de confirmare. Nu s-a trimis și nu s-a salvat nimic.',
      toastRes: '<strong>Masă cerută (demo)</strong>Ne vedem la masa lungă.'
    }
  };

  window.OB_I18N = { lang: lang, RO: RO, UI: UI };
})();
