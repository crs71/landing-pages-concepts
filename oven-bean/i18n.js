// Oven & Bean — limbile paginii.
// Engleza e scrisă direct în HTML (sursa unică). Aici stă doar româna, plus textele
// generate din JS în ambele limbi. Fișierul se încarcă sincron în <head>: alege limba
// înainte de randare, ca un vizitator român să nu vadă întâi pagina în engleză.
//
// Ordinea limbii: ?lang=ro|en din adresă → alegerea salvată → limba browserului (ro… → română).
(function () {
  var LANGS = ['en', 'ro'];
  var params = new URLSearchParams(location.search);
  var saved = null;
  try { saved = localStorage.getItem('ob-lang'); } catch (e) { /* fără stocare */ }
  var browser = (navigator.language || '').toLowerCase().indexOf('ro') === 0 ? 'ro' : 'en';
  var lang = LANGS.indexOf(params.get('lang')) >= 0 ? params.get('lang')
    : LANGS.indexOf(saved) >= 0 ? saved : browser;

  document.documentElement.lang = lang;
  // în română ascundem pagina până se aplică traducerea (main.js scoate clasa imediat)
  if (lang === 'ro') document.documentElement.classList.add('i18n-pending');

  var RO = {
    skip: 'Sari la conținut',
    strip: 'Proiect concept de Cristian Costea — Cuptor &amp; Bob nu este o cafenea reală.',
    brand: 'Cuptor &amp; Bob',
    menuBtn: 'Meniu',
    navLabel: 'Principal',
    navMenu: 'Meniu',
    navStory: 'Povestea',
    navToday: 'Azi',
    navVisit: 'Vizită',
    navReserve: 'Rezervă o masă',
    navReserveShort: 'Rezervă',
    heroEyebrow: 'Brutărie &amp; cafea · Timișoara',
    heroTitle: 'Pâine scoasă din cuptor la 7. <em>Cafea din boabe,</em> toată ziua.',
    heroLead: 'Pâine cu maia coaptă în fiecare dimineață, cafea de specialitate prăjită în oraș și o masă lungă la fereastră. Vii la micul dejun, rămâi pentru a doua cafea.',
    heroCta: 'Rezervă o masă',
    heroMenu: 'Vezi meniul',
    sticker: 'Proaspăt la 7:00',
    storyEyebrow: 'Povestea noastră',
    storyTitle: 'Un cuptor de cartier, cu bar de cafea',
    storyP1: 'Începem la patru, ca primele pâini să fie pe tejghea când deschidem ușa, la șapte. Totul se coace aici, în loturi mici, cu făină de la o moară aflată la o oră de oraș.',
    storyP2: 'Cafeaua vine de la o prăjitorie de pe aceeași stradă. Cere un filtru și barista îți spune unde au crescut boabele și ce gust au, înainte să plătești.',
    storyNote: 'Cafeneaua, oamenii și povestea sunt inventate pentru acest proiect concept.',
    menuEyebrow: 'Meniu',
    menuTitle: 'Ce găsești pe tejghea',
    menuLead: 'Un meniu scurt, care se schimbă după sezon. Prețurile includ TVA.',
    catCoffee: 'Cafea',
    catTea: 'Ceai și altele',
    catBakery: 'Brutărie',
    catBrunch: 'Brunch',
    mEspresso: 'Espresso', mEspressoD: 'Origine unică, de sezon',
    mFlat: 'Flat white', mFlatD: 'Shot dublu, lapte catifelat',
    mCappuccino: 'Cappuccino', mCappuccinoD: 'Clasicul, 180 ml',
    mFilter: 'Filtrul zilei', mFilterD: 'Întreabă ce avem azi',
    mCold: 'Cold brew', mColdD: 'Infuzat 18 ore',
    mOat: 'Lapte vegetal', mOatD: 'Ovăz sau migdale, la orice băutură',
    mTea: 'Ceai vrac', mTeaD: 'Verde, negru sau din plante',
    mChai: 'Chai cu condimente', mChaiD: 'Amestecul casei, lapte spumat',
    mCocoa: 'Ciocolată caldă', mCocoaD: 'Ciocolată neagră 70%',
    mLemonade: 'Limonadă de casă', mLemonadeD: 'Lămâie, mentă, puțină miere',
    mCroissant: 'Croissant cu unt', mCroissantD: 'Foietaj lucrat trei zile',
    mCinnamon: 'Melc cu scorțișoară', mCinnamonD: 'Cu zahăr cu cardamom',
    mCozonac: 'Felie de cozonac', mCozonacD: 'Cu nucă și cacao',
    mSourdough: 'Pâine cu maia', mSourdoughD: '800 g, de luat acasă',
    mToast: 'Pâine prăjită cu maia', mToastD: 'Unt și dulceață de caise',
    mEggs: 'Ouă pe pâine prăjită', mEggsD: 'Două ouă cum îți plac, verdețuri',
    mZacusca: 'Platou cu zacuscă și brânză', mZacuscaD: 'Zacuscă, telemea, pâine',
    mGranola: 'Bol cu granola', mGranolaD: 'Iaurt, miere, fructe de sezon',
    menuNote: 'Meniu și prețuri de exemplu, pentru un proiect concept.',
    todayEyebrow: 'Azi pe tejghea',
    todayTitle: 'Copt în dimineața asta',
    tile1: 'Croissante, scoase la 7:00',
    tile2: 'Pâine cu maia, cât ține',
    tile3: 'Filtru: Etiopia, spălată',
    tile4: 'Prăjitură cu prune, doar sâmbăta',
    tile5: 'Boabe de luat acasă, 250 g',
    tile6: 'O masă liniștită la fereastră',
    resEyebrow: 'Rezervări',
    resTitle: 'Păstrăm o masă pentru tine',
    resLead: 'Te așteptăm oricând și fără rezervare. Pentru grupuri sau brunch în weekend, rezervă și îți ținem masa 15 minute.',
    resC1: 'Gratuit, fără avans',
    resC2: 'Până la 8 persoane online',
    resC3: 'Confirmare pe email',
    demoNote: 'Formular demo — trimiterea e dezactivată și nu pleacă nimic.',
    errTitle: 'Te rugăm să verifici aceste câmpuri',
    lDate: 'Ziua',
    lTime: 'Ora',
    lPeople: 'Persoane',
    lName: 'Nume',
    lEmail: 'Email',
    optTimeFirst: 'Alege întâi ziua',
    submit: 'Rezervă masa',
    okTitle: 'Masă cerută — doar demo',
    visitEyebrow: 'Vizită',
    visitTitle: 'Unde ne găsești',
    hoursCaption: 'Program',
    hWeek: 'Luni – vineri',
    hWeekend: 'Sâmbătă – duminică',
    address: 'Strada Exemplu 7, Timișoara',
    sample: 'adresă de exemplu',
    visitCta: 'Rezervă o masă',
    mapBtn: 'Arată harta',
    mapNote: 'OpenStreetMap se încarcă doar când ceri.',
    concept: '<strong>Proiect concept de Cristian Costea — nu este o afacere reală.</strong> Cafeneaua, meniul, prețurile și adresa sunt inventate. Construit cu HTML, CSS și JavaScript, în engleză și română.',
    footerNav: 'Subsol',
    seePremium: 'Vezi pachetul Premium',
    more: 'Alte concepte de landing page'
  };

  // textele generate din JS (mesaje de eroare, confirmare, programul), în ambele limbi
  var UI = {
    en: {
      title: 'Oven & Bean — Bakery & coffee in Timișoara (concept)',
      description: 'Concept landing page for a bakery-café: bread out of the oven at 7, specialty coffee all day, menu by category and table reservations. In English and Romanian.',
      langBtn: 'RO', langLabel: 'RO – schimbă în română',
      chooseTime: 'Choose a time', chooseDayFirst: 'Choose a day first',
      person: 'person', people: 'people',
      hoursHint: 'Open {from} – {to} that day',
      openNow: 'Open now · until {to}', closedNow: 'Closed now · opens {day} at {from}',
      today: 'today', tomorrow: 'tomorrow',
      eDate: 'Choose the day of your visit.', ePast: 'Choose today or a later day.',
      eTime: 'Choose a time.', ePeople: 'Choose how many people.',
      eName: 'Enter your name.', eEmail: 'Enter your email so we can confirm.', eEmailBad: 'Enter an email like name@example.com.',
      ok: 'Table for {people} on {day} at {time}. On a real site the café would email you to confirm. In this concept, nothing was sent or stored.',
      mapTitle: 'Map of the sample café location in Timișoara (OpenStreetMap)',
      locale: 'en-GB'
    },
    ro: {
      title: 'Cuptor & Bob — Brutărie și cafenea în Timișoara (concept)',
      description: 'Landing page concept pentru o cafenea-brutărie: pâine scoasă din cuptor la 7, cafea de specialitate toată ziua, meniu pe categorii și rezervări. În română și engleză.',
      langBtn: 'EN', langLabel: 'EN – switch to English',
      chooseTime: 'Alege ora', chooseDayFirst: 'Alege întâi ziua',
      person: 'persoană', people: 'persoane',
      hoursHint: 'Deschis {from} – {to} în ziua aceea',
      openNow: 'Deschis acum · până la {to}', closedNow: 'Închis acum · deschidem {day} la {from}',
      today: 'azi', tomorrow: 'mâine',
      eDate: 'Alege ziua vizitei.', ePast: 'Alege azi sau o zi viitoare.',
      eTime: 'Alege ora.', ePeople: 'Alege câte persoane veniți.',
      eName: 'Scrie-ți numele.', eEmail: 'Scrie-ți emailul, ca să confirmăm.', eEmailBad: 'Scrie un email de forma nume@exemplu.ro.',
      ok: 'Masă pentru {people}, {day}, la {time}. Pe un site real, cafeneaua ți-ar trimite un email de confirmare. În acest concept nu s-a trimis și nu s-a salvat nimic.',
      mapTitle: 'Harta locației de exemplu a cafenelei, în Timișoara (OpenStreetMap)',
      locale: 'ro-RO'
    }
  };

  window.OB_I18N = { lang: lang, RO: RO, UI: UI };
})();
