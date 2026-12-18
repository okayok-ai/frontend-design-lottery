/* ==========================================================================
   ORÉLIA — Maison de haute parfumerie · Paris 1926
   Vanilla ES6. Everything runs locally; no network or build step required.
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- Tiny helpers ---------- */
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReduced = () => motionQuery.matches;
  const money = (value) => `€ ${Math.round(Number(value) || 0).toLocaleString('fr-FR').replace(/[\u202F\u00A0]/g, ' ')}`;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };
  const setText = (selector, text) => { const node = $(selector); if (node) node.textContent = text; };
  const pad2 = (number) => String(number).padStart(2, '0');
  let uidCounter = 0;
  const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${(++uidCounter).toString(36)}`;
  const announce = (message) => {
    const region = $('#srStatus');
    if (!region) return;
    region.textContent = '';
    window.setTimeout(() => { region.textContent = message; }, 30);
  };
  const scrollToId = (id, focusHeading = true) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
    if (focusHeading) {
      const heading = target.querySelector('h1, h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }
  };

  /* ---------- Unicode-safe engraving ---------- */
  const graphemeSegmenter = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? new Intl.Segmenter('fr', { granularity: 'grapheme' })
    : null;
  const splitGraphemes = (value) => {
    const string = String(value ?? '');
    if (graphemeSegmenter) return Array.from(graphemeSegmenter.segment(string), (part) => part.segment);
    return Array.from(string);
  };
  const sanitizeEngraving = (raw, max = 12) => splitGraphemes(
    String(raw ?? '').replace(/[<>]/g, '').replace(/[\r\n\t]+/g, ' ')
  ).slice(0, max).join('');
  const engravingLength = (value) => splitGraphemes(String(value ?? '').trim()).length;
  const engravingSizeKey = (value) => {
    const count = engravingLength(value);
    if (!count) return 'empty';
    if (count <= 5) return 'short';
    if (count <= 8) return 'medium';
    if (count <= 10) return 'long';
    return 'tiny';
  };

  /* ==========================================================================
     DATA — the Maison's three extracts
     ========================================================================== */
  const FRAGRANCES = {
    soleil: {
      id: 'soleil',
      no: '01',
      name: 'Soleil Noir',
      family: 'Ambré solaire',
      familyZh: '琥珀日光调',
      tagline: 'Un couchant d’ambre et de cuir.',
      desc: 'Un soleil crépusculaire : la chaleur du safran et de l’ambre, retenue par un voile de cuir et de fève tonka.',
      concentrationShort: 'Extrait · 24 %',
      concentrationFull: 'Extrait de Parfum · 24 %',
      tenue: '8—10 heures',
      sillage: 'Généreux',
      price: { 50: 185, 100: 255 },
      colors: { a: '#e3a650', b: '#b35d28', c: '#4a1a12', glowSoft: 'rgba(226, 166, 81, 0.25)', ray: 'rgba(200, 167, 106, 0.17)' },
      tiers: {
        tete: {
          no: '01', fr: 'Tête', zh: '前调', title: 'L’éclat de midi',
          impression: 'Une entrée de lumière nette, vive, presque solaire.',
          mood: 'Pour l’instant où l’on ouvre les fenêtres et que la journée promet encore.',
          notes: [
            { name: 'Bergamote de Calabre', zh: '卡拉布里亚佛手柑', detail: 'Zeste vert, presque électrique, qui ouvre la composition d’un trait de lumière. — 清亮微苦的柑橘皮，为浓烈的琥珀打开一道光。' },
            { name: 'Poivre rose', zh: '粉红胡椒', detail: 'Une morsure rose et poivrée, comme une étincelle sur la peau. — 微辛的粉红浆果，像落在肌肤上的一点火星。' },
            { name: 'Safran', zh: '藏红花', detail: 'Cuir, miel et métal chaud ; l’épice signature de Soleil Noir. — 皮革、蜂蜜与温热的金属感，是黑日的香料签名。' }
          ]
        },
        coeur: {
          no: '02', fr: 'Cœur', zh: '中调', title: 'La chaleur de la peau',
          impression: 'La chaleur monte à fleur de peau ; le floral se fait velours.',
          mood: 'Pour les dîners qui s’étirent, quand les bougies viennent d’être allumées.',
          notes: [
            { name: 'Jasmin sambac', zh: '沙巴茉莉', detail: 'Floral solaire, miellé, à peine narcotique. — 蜜意日光般的白花，微醺却克制。' },
            { name: 'Tubéreuse', zh: '晚香玉', detail: 'Crème florale et vert animal, sensuelle sans excès. — 丰润花香里藏着一点青绿与动物感，性感而不喧哗。' },
            { name: 'Iris pallida', zh: '佛罗伦萨鸢尾', detail: 'Poudre minérale, suave, qui adoucit l’éclat solaire. — 矿物般的粉感，缓和了金光的锐度。' }
          ]
        },
        fond: {
          no: '03', fr: 'Fond', zh: '后调', title: 'Le sillage du soir',
          impression: 'Un voile ambré demeure, plus proche de la peau que du souvenir.',
          mood: 'Pour les nuits d’été, sur une terrasse où la ville s’est tue.',
          notes: [
            { name: 'Ambre gris', zh: '龙涎香', detail: 'Accord minéral et salin, chaud comme une pierre au coucher du soleil. — 咸湿矿物与暖意，像日落后仍有余温的石头。' },
            { name: 'Santal de Mysore', zh: '迈索尔檀香', detail: 'Bois crémeux, laiteux, enveloppant. — 奶润柔滑的檀木，为尾调裹上温度。' },
            { name: 'Fève tonka', zh: '零陵香豆', detail: 'Amande grillée, vanille et une pointe de tabac blond. — 烤杏仁、香草与一缕金烟草。' }
          ]
        }
      },
      atmospheres: {
        aube: { copy: 'La lumière rasante de 7 h 12 sur les toits de Paris : le safran s’ouvre, l’ambre s’annonce à peine.', reading: 'Safran, ambre, peau chaude' },
        'heure-bleue': { copy: 'Entre chien et loup, l’or devient cendre ; le jasmin se fait plus charnel, la fève tonka plus tendre.', reading: 'Jasmin, cuir blond, cendre dorée' },
        minuit: { copy: 'La ville dort. Il ne reste que la chaleur de la peau, l’ambre et une trace de cuir sur l’oreiller.', reading: 'Ambre gris, tonka, nuit sur la peau' }
      }
    },
    velours: {
      id: 'velours',
      no: '02',
      name: 'Velours Rouge',
      family: 'Floral cuir',
      familyZh: '皮革花香调',
      tagline: 'Une rose pourpre, portée à même la peau.',
      desc: 'Le velours d’une rose sombre, passé sur un gant de cuir et une fève de cacao.',
      concentrationShort: 'Extrait · 26 %',
      concentrationFull: 'Extrait de Parfum · 26 %',
      tenue: '9—11 heures',
      sillage: 'Enveloppant',
      price: { 50: 195, 100: 265 },
      colors: { a: '#b2475c', b: '#84243c', c: '#34101d', glowSoft: 'rgba(195, 109, 119, 0.25)', ray: 'rgba(218, 164, 167, 0.17)' },
      tiers: {
        tete: {
          no: '01', fr: 'Tête', zh: '前调', title: 'Le rouge s’éveille',
          impression: 'Une rose pourpre qui s’ébruite, portée par un éclat de fruits noirs.',
          mood: 'Pour le moment où l’on noue son manteau avant de sortir, quand le soir est encore neuf.',
          notes: [
            { name: 'Rose de mai', zh: '五月玫瑰', detail: 'Pétales charnus, miel et rosée ; le cœur rouge de la composition. — 饱满花瓣裹着蜂蜜与露水，是整支香的红心。' },
            { name: 'Framboise noire', zh: '黑覆盆子', detail: 'Acidité sombre et confiturée, à contre-jour. — 逆光般的深色酸甜，像一勺未加糖的果酱。' },
            { name: 'Poivre de Sichuan', zh: '四川花椒', detail: 'Éclat zesté, presque électrique, qui réveille la rose. — 带柑橘感的明亮辛香，唤醒玫瑰。' }
          ]
        },
        coeur: {
          no: '02', fr: 'Cœur', zh: '中调', title: 'Le velours se déploie',
          impression: 'Le floral s’arrondit, le cuir l’enlace : quelque chose de plus intime se met à respirer.',
          mood: 'Pour une soirée d’hiver, quand les lumières des vitrines se reflètent sur le trottoir mouillé.',
          notes: [
            { name: 'Pivoine de Chine', zh: '中国牡丹', detail: 'Grande fleur fraîche, légèrement poivrée, qui donne du volume. — 清鲜而微辛的大朵花，为香气撑起体积。' },
            { name: 'Cuir de Russie', zh: '俄罗斯皮革', detail: 'Cuir souple, fumé, légèrement poudré. — 柔韧、带烟熏与粉感的皮革。' },
            { name: 'Héliotrope', zh: '天芥菜', detail: 'Amande et poudre, comme un fard posé sur la peau. — 杏仁与粉香，仿佛覆在肌肤上的胭脂。' }
          ]
        },
        fond: {
          no: '03', fr: 'Fond', zh: '后调', title: 'Ce qui reste sur la peau',
          impression: 'Une traîne sombre et poudrée, dont on reconnaît le passage avant même de se retourner.',
          mood: 'Pour les nuits d’hiver qui demandent un parfum de chambre close et de feu de bois.',
          notes: [
            { name: 'Oud du Laos', zh: '老挝乌木', detail: 'Bois résineux, dense, traversé d’une fumée douce. — 浓密树脂木香，被柔和的烟熏贯穿。' },
            { name: 'Cacao noir', zh: '黑可可', detail: 'Amertume gourmande, sans sucre, presque veloutée. — 不加糖的醇苦，近似丝绒。' },
            { name: 'Patchouli d’Indonésie', zh: '印尼广藿香', detail: 'Terre, sous-bois et une facette camphrée très fine. — 泥土、林下落叶与一丝克制的清凉。' }
          ]
        }
      },
      atmospheres: {
        aube: { copy: 'Une aube de velours : la rose se réveille dans la fraîcheur, avant que le cuir ne prenne le jour.', reading: 'Rose de mai, framboise, cuir pâle' },
        'heure-bleue': { copy: 'Quand le ciel hésite entre le jour et la nuit, la rose s’assombrit et le cuir se souvient du soir.', reading: 'Pivoine, cuir, héliotrope poudré' },
        minuit: { copy: 'Après la dernière porte refermée, le velours rouge se déploie sans témoin, rond, profond, presque confidentiel.', reading: 'Oud, cacao noir, rose fanée' }
      }
    },
    lune: {
      id: 'lune',
      no: '03',
      name: 'Lune d’Encens',
      family: 'Boisé encens',
      familyZh: '木质乳香调',
      tagline: 'Un clair de lune, passé au cèdre et à l’encens.',
      desc: 'La fraîcheur d’une pierre de lune sur un corridor de cèdre et de résine d’encens.',
      concentrationShort: 'Extrait · 22 %',
      concentrationFull: 'Extrait de Parfum · 22 %',
      tenue: '8—10 heures',
      sillage: 'Discret, tenace',
      price: { 50: 205, 100: 285 },
      colors: { a: '#90aaa9', b: '#5e767b', c: '#1c2c32', glowSoft: 'rgba(135, 161, 168, 0.25)', ray: 'rgba(190, 212, 213, 0.17)' },
      tiers: {
        tete: {
          no: '01', fr: 'Tête', zh: '前调', title: 'La première clarté',
          impression: 'Un air froid et minéral ouvre la composition, comme une fenêtre entrouverte sur la nuit.',
          mood: 'Pour la fin du jour, quand la lumière tombe et que le silence remonte des cours.',
          notes: [
            { name: 'Cardamome noire', zh: '黑豆蔻', detail: 'Épice froide, presque mentholée, qui fend l’obscurité. — 冷冽、近乎薄荷感的辛香，划开夜色。' },
            { name: 'Mandarine verte', zh: '青橘', detail: 'Zeste translucide, à peine sucré. — 透亮的果皮气息，甜度克制。' },
            { name: 'Baies de genièvre', zh: '杜松子', detail: 'Boisé résineux, coupant, comme un air de montagne. — 锐利的树脂木香，像山口涌入的冷空气。' }
          ]
        },
        coeur: {
          no: '02', fr: 'Cœur', zh: '中调', title: 'Le silence au centre',
          impression: 'L’encens s’élargit sans jamais peser ; l’iris lui donne une ligne claire, presque métallique.',
          mood: 'Pour les heures consacrées à lire, à écrire, ou à ne rien faire avec une parfaite intention.',
          notes: [
            { name: 'Encens d’Oman', zh: '阿曼乳香', detail: 'Résine lumineuse, citronnée et légèrement fumée. — 明亮、带柠檬与微烟感的树脂。' },
            { name: 'Iris pallida', zh: '佛罗伦萨鸢尾', detail: 'Minéral, poudré, reflet d’argent sur la peau. — 矿物粉感，如落在肌肤上的一线银光。' },
            { name: 'Thé blanc', zh: '白毫银针', detail: 'Feuille délicate, vapeur douce et notes de foin. — 纤柔叶片、温润蒸汽与干草香。' }
          ]
        },
        fond: {
          no: '03', fr: 'Fond', zh: '后调', title: 'La lune se retire',
          impression: 'Le bois se refroidit, la résine s’éteint lentement : il reste une trace nette sur la peau.',
          mood: 'Pour les nuits où l’on préfère laisser une empreinte discrète plutôt qu’un sillage tapageur.',
          notes: [
            { name: 'Cèdre de l’Atlas', zh: '阿特拉斯雪松', detail: 'Bois sec, crayeux, d’une élégance austère. — 干燥、粉质的木香，克制而端正。' },
            { name: 'Vétiver de Haïti', zh: '海地岩兰草', detail: 'Racine fumée, terre fraîche, presque minérale. — 烟熏根茎与凉意泥土，近乎矿物。' },
            { name: 'Musc blanc', zh: '白麝香', detail: 'Peau poudrée, souffle cotonneux, sillage discret. — 粉感肌肤与棉絮般的呼吸，余韵轻而长。' }
          ]
        }
      },
      atmospheres: {
        aube: { copy: 'Le jour n’a pas encore choisi sa couleur ; l’encens et l’iris tiennent le silence en équilibre.', reading: 'Cardamome, iris, encens clair' },
        'heure-bleue': { copy: 'L’heure où le bleu avale les contours : le cèdre se rapproche, la fumée d’encens s’élargit.', reading: 'Encens d’Oman, thé blanc, cèdre bleu' },
        minuit: { copy: 'Au cœur de la nuit, la lune se fait lame : encens, vétiver et musc dessinent une trace froide sur la peau.', reading: 'Vétiver, musc blanc, cendre de résine' }
      }
    }
  };

  const ATMOSPHERES = {
    aube: { name: 'Aube Dorée', zh: '鎏金晨光', time: '06:40', orbit: '96s' },
    'heure-bleue': { name: 'Heure Bleue', zh: '蓝调时刻', time: '18:50', orbit: '136s' },
    minuit: { name: 'Minuit', zh: '午夜深廊', time: '00:15', orbit: '180s' }
  };

  const PALETTE_BASES = {
    'soleil:aube': { bg1: '#3f2c1b', bg2: '#120d09', glow: '#e9ac58', accent: '#efd09d', secondary: '#8a4b2b' },
    'soleil:heure-bleue': { bg1: '#22313b', bg2: '#0a1116', glow: '#d69a58', accent: '#e7c591', secondary: '#a36233' },
    'soleil:minuit': { bg1: '#271512', bg2: '#070505', glow: '#b46c37', accent: '#e0b375', secondary: '#7e2c33' },
    'velours:aube': { bg1: '#3d242a', bg2: '#120c0d', glow: '#d9998b', accent: '#efc7b8', secondary: '#8c4052' },
    'velours:heure-bleue': { bg1: '#2c2138', bg2: '#0c0a14', glow: '#bb7f88', accent: '#e4b6b7', secondary: '#5e405f' },
    'velours:minuit': { bg1: '#280b15', bg2: '#080406', glow: '#ab3f56', accent: '#e2b19f', secondary: '#701c34' },
    'lune:aube': { bg1: '#283737', bg2: '#0a1111', glow: '#b6cbbf', accent: '#dfe7dc', secondary: '#57706b' },
    'lune:heure-bleue': { bg1: '#1b2e3a', bg2: '#070f16', glow: '#8eaebc', accent: '#cbdce2', secondary: '#426074' },
    'lune:minuit': { bg1: '#151f24', bg2: '#040708', glow: '#6e8691', accent: '#c8d4d2', secondary: '#415565' }
  };

  const BOX_FINISHES = {
    noir: {
      name: 'Noir Enigma', price: 28, pattern: 'patNoir',
      colors: { top: '#25211e', left: '#151311', right: '#090807', line: '#c6a66b' }
    },
    ivoire: {
      name: 'Ivoire d’Or', price: 18, pattern: 'patIvoire',
      colors: { top: '#eadfc9', left: '#cdbb98', right: '#a99571', line: '#886938' }
    },
    imperiale: {
      name: 'Impériale', price: 42, pattern: 'patImperiale',
      colors: { top: '#702437', left: '#4c1524', right: '#2e0c16', line: '#d1ae74' }
    }
  };

  const RIBBONS = {
    satin: { name: 'Satin Noir', price: 0, color: '#1a1816', shade: '#080706' },
    or: { name: 'Fil d’Or', price: 8, color: '#caaa6f', shade: '#8c6b38' },
    opera: { name: 'Rouge Opéra', price: 10, color: '#942c43', shade: '#581425' }
  };

  const FONT_LABELS = { didone: 'Didone', script: 'Script', caps: 'Capitales' };
  const ENGRAVING_FEE = 20;
  const BAG_KEY = 'orelia.bag.v1';
  const LAST_ORDER_KEY = 'orelia.lastOrder.v1';

  /* ==========================================================================
     SVG BOTTLE — original Art Deco flacons, drawn inline
     ========================================================================== */
  const BOTTLE_SPECS = {
    soleil: {
      body: 'M128 154H192V172H214V190H240L254 204H270V232H256V436L232 464H88L64 436V232H50V204H66L80 190H106V172H128Z',
      liquidY: 308, shadowRx: 106,
      highlights: '<path d="M91 238L76 432" stroke="#fff" stroke-opacity=".2" stroke-width="8"/><path d="M108 242L97 422" stroke="#fff" stroke-opacity=".07" stroke-width="2"/><path d="M237 240l10 164" stroke="#fff" stroke-opacity=".1" stroke-width="3"/>',
      facets: '<path d="M80 190L116 232V464M240 190L204 232V464M64 232H256M52 400H268" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".8"/><path d="M130 204l30-26 30 26-30 15z" fill="none" stroke="#c8a76a" stroke-opacity=".3" stroke-width=".8"/>'
    },
    velours: {
      body: 'M124 154H196V168H218V184H240L252 202L244 224L260 300L250 318L260 402L240 438L220 460H100L80 438L60 402L70 318L60 300L76 224L68 202L80 184H102V168H124Z',
      liquidY: 306, shadowRx: 99,
      highlights: '<path d="M92 240L81 422" stroke="#fff" stroke-opacity=".2" stroke-width="7"/><path d="M236 242l9 154" stroke="#fff" stroke-opacity=".09" stroke-width="3"/><path d="M111 238l-7 184" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>',
      facets: '<path d="M102 168L128 230L112 438M218 168L192 230L208 438M68 202L104 242L80 400M252 202L216 242L240 400" fill="none" stroke="#fff" stroke-opacity=".11" stroke-width=".8"/><path d="M160 205l29 49-29 176-29-176z" fill="none" stroke="#c8a76a" stroke-opacity=".3" stroke-width=".8"/>'
    },
    lune: {
      body: 'M128 154H192V174H210V194H228L242 210V246H248V428L224 458H96L72 428V246H78V210L92 194H110V174H128Z',
      liquidY: 304, shadowRx: 96,
      highlights: '<path d="M95 246L85 426" stroke="#fff" stroke-opacity=".21" stroke-width="6"/><path d="M110 248l-8 174" stroke="#fff" stroke-opacity=".07" stroke-width="2"/><path d="M230 248l8 155" stroke="#fff" stroke-opacity=".1" stroke-width="3"/>',
      facets: '<path d="M110 174L134 228V458M210 174L186 228V458M78 246H242M92 194H228M72 404H248" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width=".8"/><path d="M160 188l25 32-25 16-25-16z" fill="none" stroke="#c8a76a" stroke-opacity=".34" stroke-width=".8"/>'
    }
  };

  function bottleCapMarkup(id, prefix) {
    const cap = `url(#${prefix}-cap)`;
    if (id === 'soleil') {
      return `
        <path d="M147 22l13-10 13 10-13 7z" fill="#c8a76a" stroke="#f3e1b8" stroke-opacity=".5"/>
        <path d="M114 30H206V48H222V70H208V94H112V70H98V48H114Z" fill="${cap}" stroke="#f0ddb8" stroke-opacity=".55"/>
        <path d="M128 44H192V82H128Z" fill="none" stroke="#5b4222" stroke-opacity=".55"/>
        <g fill="none" stroke="#5b4222" stroke-opacity=".55" stroke-width=".9">
          <path d="M160 37V90M139 48l21 20 21-20M123 65h74M127 80h66"/><path d="M143 69l17 18 17-18"/>
        </g>
        <rect x="128" y="98" width="64" height="14" fill="${cap}"/>
        <rect x="139" y="112" width="42" height="43" fill="#1a1510" stroke="#c8a76a" stroke-opacity=".6"/>
        <path d="M145 118h30M145 148h30" fill="none" stroke="#c8a76a" stroke-opacity=".35"/>`;
    }
    if (id === 'velours') {
      return `
        <circle cx="160" cy="73" r="47" fill="${cap}" stroke="#f1ddb5" stroke-opacity=".5"/>
        <circle cx="160" cy="73" r="39" fill="none" stroke="#5f4522" stroke-opacity=".58"/>
        <g fill="none" stroke="#5f4522" stroke-opacity=".55" stroke-width=".9">
          <path d="M160 42V100M137 52l23 22 23-22M125 70h70M128 86h64"/><path d="M140 70l20 20 20-20"/>
        </g>
        <circle cx="160" cy="73" r="4" fill="#6b4e27"/>
        <rect x="126" y="99" width="68" height="13" fill="${cap}"/>
        <rect x="139" y="112" width="42" height="41" fill="#1a1510" stroke="#c8a76a" stroke-opacity=".6"/>
        <path d="M145 118h30M145 146h30" fill="none" stroke="#c8a76a" stroke-opacity=".35"/>`;
    }
    return `
      <path d="M137 28H183V44H197V66H209V96H111V66H123V44H137Z" fill="${cap}" stroke="#f1ddb5" stroke-opacity=".55"/>
      <circle cx="160" cy="72" r="23" fill="#0c1214" stroke="#5d4424" stroke-opacity=".7"/>
      <path d="M169 51a23 23 0 1 0 2 41 18 25 0 1 1-2-41z" fill="#d5b77e"/>
      <rect x="128" y="102" width="64" height="13" fill="${cap}"/>
      <rect x="140" y="115" width="40" height="40" fill="#111719" stroke="#c8a76a" stroke-opacity=".55"/>
      <path d="M146 122h28M146 148h28" fill="none" stroke="#c8a76a" stroke-opacity=".35"/>`;
  }

  function bottleMarkup(fragrance, prefix) {
    const spec = BOTTLE_SPECS[fragrance.id];
    const c = fragrance.colors;
    const labelX = 100; const labelY = 277; const labelW = 120; const labelH = 111;
    return `
      <svg class="bottle-svg" viewBox="0 0 320 520" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="${prefix}-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#30271f"/><stop offset=".45" stop-color="#0d0c0b"/><stop offset="1" stop-color="#1f1812"/>
          </linearGradient>
          <linearGradient id="${prefix}-fluid" x1="0" y1="0" x2=".45" y2="1">
            <stop offset="0" stop-color="${c.a}"/><stop offset=".58" stop-color="${c.b}"/><stop offset="1" stop-color="${c.c}"/>
          </linearGradient>
          <linearGradient id="${prefix}-cap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#f3dfb4"/><stop offset=".42" stop-color="#c8a76a"/><stop offset="1" stop-color="#775a31"/>
          </linearGradient>
          <clipPath id="${prefix}-clip"><path d="${spec.body}"/></clipPath>
        </defs>
        <ellipse cx="160" cy="489" rx="${spec.shadowRx}" ry="12" fill="#000" opacity=".48"/>
        <ellipse cx="160" cy="488" rx="91" ry="7" fill="${c.a}" opacity=".1"/>
        ${bottleCapMarkup(fragrance.id, prefix)}
        <path d="${spec.body}" fill="url(#${prefix}-glass)" stroke="#c8a76a" stroke-opacity=".78" stroke-width="1.3"/>
        <g clip-path="url(#${prefix}-clip)">
          <rect x="25" y="${spec.liquidY}" width="270" height="${486 - spec.liquidY}" fill="url(#${prefix}-fluid)" opacity=".94"/>
          <path class="liquid-wave" d="M25 ${spec.liquidY + 5}C64 ${spec.liquidY - 8} 94 ${spec.liquidY + 13} 132 ${spec.liquidY + 3}S205 ${spec.liquidY - 9} 246 ${spec.liquidY + 2}S285 ${spec.liquidY + 6} 300 ${spec.liquidY - 1}V${spec.liquidY + 30}H25Z" fill="#fff" opacity=".08"/>
          ${spec.highlights}
          ${spec.facets}
        </g>
        <path d="${spec.body}" fill="none" stroke="#ebd5a7" stroke-opacity=".3" stroke-width=".8"/>
        <g>
          <rect x="${labelX}" y="${labelY}" width="${labelW}" height="${labelH}" fill="#0b0908" fill-opacity=".93" stroke="#c8a76a" stroke-opacity=".8" stroke-width="1"/>
          <rect x="${labelX + 4}" y="${labelY + 4}" width="${labelW - 8}" height="${labelH - 8}" fill="none" stroke="#c8a76a" stroke-opacity=".26" stroke-width=".7"/>
          <path d="M${labelX} ${labelY}h10v10M${labelX + labelW} ${labelY}h-10v10M${labelX} ${labelY + labelH}h10v-10M${labelX + labelW} ${labelY + labelH}h-10v-10" fill="none" stroke="#e4ca98" stroke-opacity=".75" stroke-width=".8"/>
          <text x="160" y="${labelY + 18}" text-anchor="middle" class="bl-brand" font-size="8.6">ORÉLIA</text>
          <path d="M132 ${labelY + 24}h20M168 ${labelY + 24}h20" fill="none" stroke="#c8a76a" stroke-opacity=".55" stroke-width=".7"/>
          <path d="M160 ${labelY + 21}l2.3 3-2.3 3-2.3-3z" fill="#c8a76a" opacity=".86"/>
          <text x="160" y="${labelY + 46}" text-anchor="middle" class="bl-name" font-size="10.1" letter-spacing="1.05">${fragrance.name.toUpperCase()}</text>
          <text x="160" y="${labelY + 64}" text-anchor="middle" class="bl-micro" font-size="5">EXTRAIT DE PARFUM</text>
          <text x="160" y="${labelY + 78}" text-anchor="middle" class="bl-micro" font-size="5.8">${fragrance.concentrationShort.replace('Extrait · ', '')}</text>
        </g>
        <path class="bottle-spark" d="M257 143l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#e4ca98" opacity=".72"/>
        <path class="bottle-spark" d="M62 191l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4z" fill="#e4ca98" opacity=".45"/>
      </svg>`;
  }

  function paletteFor(fragranceId, atmosphereId) {
    const base = PALETTE_BASES[`${fragranceId}:${atmosphereId}`] || PALETTE_BASES['soleil:aube'];
    const toRgba = (hex, alpha) => {
      const clean = hex.replace('#', '');
      const full = clean.length === 3 ? clean.split('').map((x) => x + x).join('') : clean;
      const int = Number.parseInt(full, 16);
      return `rgba(${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}, ${alpha})`;
    };
    return {
      bg1: base.bg1, bg2: base.bg2, glow: base.glow, accent: base.accent, secondary: base.secondary,
      glowSoft: toRgba(base.glow, 0.25),
      ray: toRgba(base.accent, 0.27),
      star: toRgba(base.accent, 0.6),
      hair: toRgba(base.accent, 0.24),
      accentSoft: toRgba(base.accent, 0.12),
      onAccent: '#0b0907'
    };
  }

  /* ==========================================================================
     STATE + LOCAL STORAGE
     ========================================================================== */
  function normalizeStoredItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const kind = raw.kind === 'coffret' ? 'coffret' : raw.kind === 'flacon' ? 'flacon' : null;
    const fr = FRAGRANCES[raw.scent];
    if (!kind || !fr) return null;
    const size = Number(raw.size) === 100 ? 100 : Number(raw.size) === 50 ? 50 : null;
    if (!size) return null;
    const engraving = sanitizeEngraving(raw.engraving || '', 12).trim();
    const font = FONT_LABELS[raw.font] ? raw.font : 'didone';
    const qty = Math.max(1, Math.min(99, Number.parseInt(raw.qty, 10) || 1));
    if (kind === 'flacon') {
      return {
        id: typeof raw.id === 'string' && /^flacon-[\w-]+$/.test(raw.id) ? raw.id : uid('flacon'),
        kind, scent: fr.id, scentName: fr.name, size, engraving, font, finish: null, ribbon: null, giftNote: '',
        unitPrice: fr.price[size] + (engraving ? ENGRAVING_FEE : 0), qty
      };
    }
    const finish = BOX_FINISHES[raw.finish];
    const ribbon = RIBBONS[raw.ribbon];
    if (!finish || !ribbon) return null;
    const giftNote = String(raw.giftNote ?? '').slice(0, 160).trim();
    return {
      id: typeof raw.id === 'string' && /^coffret-[\w-]+$/.test(raw.id) ? raw.id : uid('coffret'),
      kind, scent: fr.id, scentName: fr.name, size, engraving, font: 'didone',
      finish: raw.finish, ribbon: raw.ribbon, giftNote,
      unitPrice: fr.price[size] + (engraving ? ENGRAVING_FEE : 0) + finish.price + ribbon.price, qty
    };
  }

  function loadBag() {
    try {
      const raw = window.localStorage.getItem(BAG_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeStoredItem).filter(Boolean);
    } catch (error) {
      return [];
    }
  }

  const state = {
    fragrance: 'soleil',
    atmosphere: 'aube',
    tier: 'coeur',
    noteIndex: 0,
    atelier: { scent: 'soleil', size: '50', font: 'didone', engraving: '' },
    coffret: { scent: null, size: '50', engraving: '', finish: null, ribbon: null, message: '', step: 1 },
    bag: []
  };

  function saveBag() {
    try { window.localStorage.setItem(BAG_KEY, JSON.stringify(state.bag)); } catch (error) { /* local persistence is optional */ }
  }

  /* ==========================================================================
     COLLECTION — scents, pyramid, atmosphere filter
     ========================================================================== */
  const collection = $('#collection');
  const tierPanel = $('#tierPanel');
  const tierOrder = ['tete', 'coeur', 'fond'];

  function applyCollectionTheme() {
    const palette = paletteFor(state.fragrance, state.atmosphere);
    const map = {
      bg1: '--scene-bg1', bg2: '--scene-bg2', glow: '--scene-glow', glowSoft: '--scene-glow-soft',
      ray: '--scene-ray', star: '--scene-star', hair: '--scene-hair', accent: '--scene-accent',
      accentSoft: '--scene-accent-soft', secondary: '--scene-secondary', onAccent: '--scene-on-accent'
    };
    Object.entries(map).forEach(([key, cssVar]) => collection.style.setProperty(cssVar, palette[key]));
    collection.style.setProperty('--orbit-duration', ATMOSPHERES[state.atmosphere].orbit);
    collection.dataset.fragrance = state.fragrance;
    collection.dataset.atmosphere = state.atmosphere;
    collection.dataset.theme = state.atmosphere;
    document.documentElement.dataset.atmosphere = state.atmosphere;
  }

  function renderNote(index) {
    const fr = FRAGRANCES[state.fragrance];
    const tier = fr.tiers[state.tier];
    const safeIndex = Math.max(0, Math.min(tier.notes.length - 1, index));
    state.noteIndex = safeIndex;
    const note = tier.notes[safeIndex];
    $$('.note-chip', tierPanel).forEach((chip) => {
      const active = Number(chip.dataset.noteIndex) === safeIndex;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    setText('#noteDetailLabel', `ACCORD ${pad2(safeIndex + 1)}`);
    setText('#noteDetailName', `${note.name} — ${note.zh}`);
    setText('#noteDetailText', note.detail);
  }

  function renderTier() {
    const fr = FRAGRANCES[state.fragrance];
    const tier = fr.tiers[state.tier];
    $$('.pyramid__tab').forEach((tab) => {
      const selected = tab.dataset.tier === state.tier;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    tierPanel.setAttribute('aria-labelledby', `tier-tab-${state.tier}`);
    tierPanel.innerHTML = `
      <p class="tier-panel__kicker"><span>${tier.no}</span> / ${tier.fr} <span>·</span> ${tier.zh}</p>
      <h4 id="tierTitle">${tier.title}</h4>
      <p class="tier-panel__impression" id="tierImpression">${tier.impression}</p>
      <p class="tier-panel__mood" id="tierMood">${tier.mood}</p>
      <div class="note-chips" id="noteChips" aria-label="Notes de ce palier">
        ${tier.notes.map((note, index) => `<button class="note-chip" type="button" data-note-index="${index}"><span>${note.name}</span><small>${note.zh}</small></button>`).join('')}
      </div>
      <div class="note-detail" id="noteDetail" aria-live="polite">
        <span class="note-detail__label" id="noteDetailLabel"></span>
        <p class="note-detail__name" id="noteDetailName"></p>
        <p class="note-detail__text" id="noteDetailText"></p>
      </div>`;
    renderNote(state.noteIndex);
  }

  function activateTier(tierId, focusTab = false) {
    if (!FRAGRANCES[state.fragrance].tiers[tierId] || state.tier === tierId) return;
    state.tier = tierId;
    state.noteIndex = 0;
    renderTier();
    if (focusTab) {
      const tab = $(`#tier-tab-${tierId}`);
      if (tab) tab.focus();
    }
  }

  function renderAtmosphere() {
    const fr = FRAGRANCES[state.fragrance];
    const meta = ATMOSPHERES[state.atmosphere];
    const atmosphere = fr.atmospheres[state.atmosphere];
    $$('.atmo-btn').forEach((button) => {
      const active = button.dataset.atmosphere === state.atmosphere;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const moment = $('#atmosphereMoment');
    if (moment) {
      const reading = make('span', '', atmosphere.reading);
      reading.id = 'atmosphereReading';
      moment.replaceChildren(document.createTextNode(`${meta.name} — ${meta.time} · `), reading);
    }
    setText('#atmosphereCopy', atmosphere.copy);
    setText('#sceneCode', `N° ${fr.no} — ${fr.name}`);
    setText('#sceneMoment', `${meta.name} · ${meta.time}`);
    applyCollectionTheme();
  }

  function renderCollection(rebuildBottle = true) {
    const fr = FRAGRANCES[state.fragrance];
    $$('.scent-card').forEach((button) => {
      const active = button.dataset.scent === state.fragrance;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (rebuildBottle) $('#collectionBottle').innerHTML = bottleMarkup(fr, 'cx');
    setText('#fragranceNo', fr.no);
    setText('#fragranceFamily', fr.family);
    setText('#fragranceFamilyZh', fr.familyZh);
    setText('#fragranceName', fr.name);
    setText('#fragranceTagline', fr.tagline);
    setText('#fragranceDesc', fr.desc);
    setText('#specConcentration', fr.concentrationShort);
    setText('#specTenue', fr.tenue);
    setText('#specSillage', fr.sillage);
    renderTier();
    renderAtmosphere();
  }

  function initCollection() {
    $$('.scent-card').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.scent;
        if (!FRAGRANCES[id] || id === state.fragrance) return;
        state.fragrance = id;
        state.noteIndex = 0;
        renderCollection();
        announce(`${FRAGRANCES[id].name}, ${FRAGRANCES[id].family}. Pyramide mise à jour.`);
      });
    });

    const tablist = $('.pyramid__tabs');
    tablist.addEventListener('click', (event) => {
      const tab = event.target.closest('.pyramid__tab');
      if (tab) activateTier(tab.dataset.tier);
    });
    tablist.addEventListener('keydown', (event) => {
      const tab = event.target.closest('.pyramid__tab');
      if (!tab) return;
      const current = tierOrder.indexOf(tab.dataset.tier);
      let next = current;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (current + 1) % tierOrder.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (current - 1 + tierOrder.length) % tierOrder.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tierOrder.length - 1;
      else return;
      event.preventDefault();
      state.tier = tierOrder[next];
      state.noteIndex = 0;
      renderTier();
      const targetTab = $(`#tier-tab-${state.tier}`);
      if (targetTab) targetTab.focus();
    });

    const handleNoteEvent = (event) => {
      const chip = event.target.closest('.note-chip');
      if (!chip || !tierPanel.contains(chip)) return;
      const index = Number(chip.dataset.noteIndex);
      if (Number.isInteger(index) && index !== state.noteIndex) renderNote(index);
    };
    tierPanel.addEventListener('mouseover', handleNoteEvent);
    tierPanel.addEventListener('focusin', handleNoteEvent);
    tierPanel.addEventListener('click', handleNoteEvent);

    $$('.atmo-btn').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.atmosphere;
        if (!ATMOSPHERES[id] || id === state.atmosphere) return;
        state.atmosphere = id;
        renderAtmosphere();
        announce(`${ATMOSPHERES[id].name} — ${ATMOSPHERES[id].zh}. ${FRAGRANCES[state.fragrance].atmospheres[id].copy}`);
      });
    });

    renderCollection();
  }

  /* ==========================================================================
     HERO
     ========================================================================== */
  function initHero() {
    const heroBottle = $('#heroBottle');
    heroBottle.innerHTML = bottleMarkup(FRAGRANCES.soleil, 'hero');

    const dust = $('#heroDust');
    let seed = 1926;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 22; i += 1) {
      const particle = make('span');
      particle.style.left = `${6 + random() * 90}%`;
      particle.style.top = `${8 + random() * 84}%`;
      particle.style.setProperty('--s', `${(0.8 + random() * 1.7).toFixed(2)}px`);
      particle.style.setProperty('--dur', `${(9 + random() * 11).toFixed(1)}s`);
      particle.style.setProperty('--delay', `${(-random() * 18).toFixed(1)}s`);
      particle.style.setProperty('--drift', `${(-24 + random() * 48).toFixed(0)}px`);
      particle.style.setProperty('--op', `${(0.22 + random() * 0.42).toFixed(2)}`);
      dust.appendChild(particle);
    }

    const hero = $('.hero');
    if (window.matchMedia('(pointer: fine)').matches && !prefersReduced()) {
      hero.addEventListener('pointermove', (event) => {
        const rect = hero.getBoundingClientRect();
        hero.style.setProperty('--mx', `${Math.max(0, event.clientX - rect.left)}px`);
        hero.style.setProperty('--my', `${Math.max(0, event.clientY - rect.top)}px`);
      });
    }
  }

  /* ==========================================================================
     ATELIER — live engraving
     ========================================================================== */
  function bindEngravingField(input, countEl, clearEl, onChange) {
    const apply = () => {
      const raw = input.value;
      const clean = sanitizeEngraving(raw, 12);
      if (clean !== raw) input.value = clean;
      if (countEl) countEl.textContent = `${splitGraphemes(clean).length} / 12`;
      if (clearEl) clearEl.disabled = clean.length === 0;
      onChange(clean);
    };
    input.addEventListener('input', apply);
    input.addEventListener('blur', () => {
      const trimmed = input.value.trim();
      if (trimmed !== input.value) {
        input.value = trimmed;
        apply();
      }
    });
    if (clearEl) {
      clearEl.addEventListener('click', () => {
        input.value = '';
        apply();
        input.focus();
      });
    }
    apply();
    return { apply };
  }

  let atelierField = null;

  function renderAtelier() {
    const st = state.atelier;
    const fr = FRAGRANCES[st.scent];
    const size = String(st.size);
    const base = fr.price[size];
    const engraving = st.engraving.trim();
    const fee = engraving ? ENGRAVING_FEE : 0;
    const total = base + fee;

    const stage = $('#engraveStage');
    stage.dataset.scent = st.scent;
    stage.dataset.size = size;
    stage.dataset.font = st.font;
    stage.style.setProperty('--at-fluid-1', fr.colors.a);
    stage.style.setProperty('--at-fluid-2', fr.colors.b);
    stage.style.setProperty('--at-fluid-3', fr.colors.c);
    stage.style.setProperty('--at-glow-soft', fr.colors.glowSoft);
    stage.style.setProperty('--at-ray', fr.colors.ray);

    setText('#atelierConfigLabel', `${fr.name} · ${size} ml`);
    setText('#engraveStageConfig', `${fr.name} · ${size} ml`);
    setText('#atelierSize50Price', money(fr.price['50']));
    setText('#atelierSize100Price', money(fr.price['100']));
    setText('#atelierPriceNote', engraving ? `Gravure personnalisée incluse (+ ${money(ENGRAVING_FEE)}).` : 'Sans gravure — le flacon reste signé ORÉLIA.');
    setText('#atelierTotal', money(total));
    setText('#atelierAddTotal', money(total));
    setText('#atSizeLabel', `${size} ML`);
    setText('#atScentCaption', fr.name.toUpperCase());
    const title = $('#atelierBottleTitle');
    if (title) title.textContent = `Aperçu du flacon ${fr.name} ${size} ml, avec votre gravure`;

    const preview = $('#engravingPreview');
    preview.textContent = engraving || 'VOTRE NOM';
    preview.classList.toggle('is-empty', !engraving);
    preview.dataset.length = engravingSizeKey(engraving);
    const input = $('#engravingInput');
    if (input && input.value !== st.engraving) input.value = st.engraving;
    const count = $('#engravingCount');
    if (count) count.textContent = `${splitGraphemes(st.engraving).length} / 12`;
    const clear = $('#engravingClear');
    if (clear) clear.disabled = st.engraving.length === 0;
  }

  function initAtelier() {
    setText('#atelierSize50Price', money(FRAGRANCES.soleil.price['50']));
    setText('#atelierSize100Price', money(FRAGRANCES.soleil.price['100']));

    atelierField = bindEngravingField($('#engravingInput'), $('#engravingCount'), $('#engravingClear'), (clean) => {
      state.atelier.engraving = clean;
      renderAtelier();
    });

    const form = $('#engravingForm');
    form.addEventListener('change', (event) => {
      const target = event.target;
      if (!target || !target.name) return;
      if (target.name === 'atelierScent' && FRAGRANCES[target.value]) state.atelier.scent = target.value;
      if (target.name === 'atelierSize' && (target.value === '50' || target.value === '100')) state.atelier.size = target.value;
      if (target.name === 'atelierFont' && FONT_LABELS[target.value]) state.atelier.font = target.value;
      renderAtelier();
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const trimmed = state.atelier.engraving.trim();
      const input = $('#engravingInput');
      if (input.value !== trimmed) {
        input.value = trimmed;
        atelierField.apply();
      }
      const st = state.atelier;
      const fr = FRAGRANCES[st.scent];
      const size = Number(st.size);
      const item = {
        id: uid('flacon'), kind: 'flacon', scent: fr.id, scentName: fr.name, size,
        engraving: trimmed, font: st.font, finish: null, ribbon: null, giftNote: '',
        unitPrice: fr.price[size] + (trimmed ? ENGRAVING_FEE : 0), qty: 1
      };
      addToBag(item);
      openBag();
      announce(`${fr.name} ${size} ml ajouté à votre coffret.`);
    });

    renderAtelier();
  }

  /* ==========================================================================
     COFFRET — configurator, box preview, summary
     ========================================================================== */
  function boxColors(finishId, ribbonId) {
    const finish = BOX_FINISHES[finishId];
    const ribbon = RIBBONS[ribbonId];
    return { finish, ribbon };
  }

  function coffretTotal() {
    const d = state.coffret;
    const fr = d.scent ? FRAGRANCES[d.scent] : null;
    if (!fr) return 0;
    const finish = d.finish ? BOX_FINISHES[d.finish] : null;
    const ribbon = d.ribbon ? RIBBONS[d.ribbon] : null;
    return fr.price[String(d.size)] + (d.engraving.trim() ? ENGRAVING_FEE : 0) + (finish ? finish.price : 0) + (ribbon ? ribbon.price : 0);
  }

  function addConfigLine(list, label, value, pending = false, note = false) {
    const row = make('div', `config-line${note ? ' config-line--note' : ''}${pending ? ' config-line--pending' : ''}`);
    row.appendChild(make('dt', '', label));
    row.appendChild(make('dd', '', value));
    list.appendChild(row);
  }

  function renderCoffretPreview() {
    const d = state.coffret;
    const fr = d.scent ? FRAGRANCES[d.scent] : null;
    const finish = d.finish ? BOX_FINISHES[d.finish] : null;
    const ribbon = d.ribbon ? RIBBONS[d.ribbon] : null;
    const engraving = d.engraving.trim();
    const message = d.message.trim();
    const size = String(d.size);
    const total = coffretTotal();

    setText('#coffretSize50Price', fr ? money(fr.price['50']) : 'dès € 185');
    setText('#coffretSize100Price', fr ? money(fr.price['100']) : 'dès € 255');
    setText('#coffretMessageCount', `${d.message.length} / 160`);

    const stage = $('#boxStage');
    stage.classList.toggle('is-unset', !finish);
    stage.dataset.finish = d.finish || '';
    stage.dataset.ribbon = d.ribbon || '';
    if (finish) {
      stage.style.setProperty('--box-top', finish.colors.top);
      stage.style.setProperty('--box-left', finish.colors.left);
      stage.style.setProperty('--box-right', finish.colors.right);
      stage.style.setProperty('--box-line', finish.colors.line);
      const overlay = $('#boxPatternOverlay');
      overlay.setAttribute('fill', `url(#${finish.pattern})`);
    } else {
      ['--box-top', '--box-left', '--box-right', '--box-line'].forEach((name) => stage.style.removeProperty(name));
    }
    if (ribbon) {
      stage.style.setProperty('--ribbon', ribbon.color);
      stage.style.setProperty('--ribbon-shade', ribbon.shade);
    } else {
      stage.style.removeProperty('--ribbon');
      stage.style.removeProperty('--ribbon-shade');
    }
    setText('#boxFinishLabel', finish ? finish.name : '— à composer');
    let caption = 'Choisissez une finition et un ruban';
    if (finish && ribbon) caption = `${finish.name} · Ruban ${ribbon.name}`;
    else if (finish) caption = `${finish.name} · choisissez un ruban`;
    else if (ribbon) caption = `Ruban ${ribbon.name} · choisissez une finition`;
    setText('#boxStageCaption', caption);

    setText('#configTotal', money(total));
    setText('#configSubmitTotal', money(total));
    const note = $('#configTotalNote');
    if (!fr) note.textContent = 'Choisissez votre parfum pour commencer.';
    else if (!finish || !ribbon) note.textContent = 'Il reste un choix pour compléter votre écrin.';
    else note.textContent = 'Votre écrin est prêt à rejoindre votre coffret.';

    const lines = $('#configLines');
    lines.replaceChildren();
    addConfigLine(lines, 'Parfum', fr ? `${fr.name} · ${size} ml` : 'À choisir', !fr);
    addConfigLine(lines, 'Gravure', engraving ? `« ${engraving} » (+ ${money(ENGRAVING_FEE)})` : 'Sans gravure', false);
    addConfigLine(lines, 'Écrin', finish ? `${finish.name} (+ ${money(finish.price)})` : 'À choisir', !finish);
    addConfigLine(lines, 'Ruban', ribbon ? `${ribbon.name}${ribbon.price ? ` (+ ${money(ribbon.price)})` : ' — inclus'}` : 'À choisir', !ribbon);
    addConfigLine(lines, 'Message', message ? `« ${message} »` : 'Sans mot', false, true);
  }

  function renderMessagePreview() {
    const preview = $('#messagePreviewText');
    const message = state.coffret.message.trim();
    preview.textContent = message || 'Votre mot apparaîtra ici.';
    preview.classList.toggle('is-empty', !message);
  }

  function showConfigError(message) {
    const error = $('#configError');
    error.textContent = message;
    error.hidden = false;
  }
  function hideConfigError() {
    const error = $('#configError');
    error.hidden = true;
    error.textContent = '';
  }

  function validateCoffretStep(step) {
    const d = state.coffret;
    if (step === 1) {
      if (!d.scent || !FRAGRANCES[d.scent]) return 'Choisissez d’abord un parfum pour votre coffret.';
      return '';
    }
    if (step === 2) {
      if (!d.finish || !BOX_FINISHES[d.finish]) return 'Choisissez une finition pour votre écrin.';
      if (!d.ribbon || !RIBBONS[d.ribbon]) return 'Choisissez maintenant un ruban pour nouer votre écrin.';
      return '';
    }
    if (!d.scent || !FRAGRANCES[d.scent]) return 'Choisissez votre parfum à l’étape 01.';
    if (!d.finish || !BOX_FINISHES[d.finish]) return 'Choisissez la finition de votre écrin à l’étape 02.';
    if (!d.ribbon || !RIBBONS[d.ribbon]) return 'Choisissez votre ruban à l’étape 02.';
    return '';
  }

  function setCoffretStep(step, focus = false) {
    state.coffret.step = step;
    $$('.config-step').forEach((panel) => { panel.hidden = Number(panel.dataset.step) !== step; });
    $$('.step').forEach((item) => {
      const itemStep = Number(item.dataset.step);
      item.classList.toggle('is-active', itemStep === step);
      item.classList.toggle('is-done', itemStep < step);
      if (itemStep === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    const back = $('#configBack');
    const next = $('#configNext');
    const submit = $('#configSubmit');
    back.hidden = step === 1;
    next.hidden = step === 3;
    submit.hidden = step !== 3;
    next.querySelector('span').textContent = step === 1 ? 'Suivant — L’écrin' : 'Suivant — Le message';
    hideConfigError();
    renderCoffretPreview();
    if (focus) {
      const title = $(`#configStepTitle${step}`);
      if (title) title.focus({ preventScroll: true });
      const panel = $('.config__panel');
      if (panel) panel.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function addCoffretToBag() {
    const d = state.coffret;
    const error = validateCoffretStep(3);
    if (error) { showConfigError(error); return; }
    const fr = FRAGRANCES[d.scent];
    const finish = BOX_FINISHES[d.finish];
    const ribbon = RIBBONS[d.ribbon];
    const size = Number(d.size);
    const engraving = d.engraving.trim();
    const giftNote = d.message.trim();
    const item = {
      id: uid('coffret'), kind: 'coffret', scent: fr.id, scentName: fr.name, size, engraving,
      font: 'didone', finish: d.finish, ribbon: d.ribbon, giftNote,
      unitPrice: fr.price[size] + (engraving ? ENGRAVING_FEE : 0) + finish.price + ribbon.price, qty: 1
    };
    addToBag(item);
    openBag();
    announce(`Coffret ${fr.name} ajouté à votre coffret.`);
  }

  function initCoffret() {
    renderMessagePreview();

    bindEngravingField($('#coffretEngraving'), $('#coffretEngravingCount'), $('#coffretEngravingClear'), (clean) => {
      state.coffret.engraving = clean;
      renderCoffretPreview();
    });

    const form = $('#coffretForm');
    form.addEventListener('change', (event) => {
      const target = event.target;
      if (!target || !target.name) return;
      if (target.name === 'coffretScent' && FRAGRANCES[target.value]) state.coffret.scent = target.value;
      else if (target.name === 'coffretSize' && (target.value === '50' || target.value === '100')) state.coffret.size = target.value;
      else if (target.name === 'coffretFinish' && BOX_FINISHES[target.value]) state.coffret.finish = target.value;
      else if (target.name === 'coffretRibbon' && RIBBONS[target.value]) state.coffret.ribbon = target.value;
      else return;
      hideConfigError();
      renderCoffretPreview();
    });

    const message = $('#coffretMessage');
    message.addEventListener('input', () => {
      let value = message.value;
      if (value.length > 160) { value = value.slice(0, 160); message.value = value; }
      state.coffret.message = value;
      renderMessagePreview();
      renderCoffretPreview();
    });

    $('#configBack').addEventListener('click', () => {
      setCoffretStep(Math.max(1, state.coffret.step - 1), true);
    });
    $('#configNext').addEventListener('click', () => {
      const current = state.coffret.step;
      const error = validateCoffretStep(current);
      if (error) { showConfigError(error); return; }
      setCoffretStep(Math.min(3, current + 1), true);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const current = state.coffret.step;
      if (current < 3) {
        const error = validateCoffretStep(current);
        if (error) { showConfigError(error); return; }
        setCoffretStep(current + 1, true);
        return;
      }
      addCoffretToBag();
    });

    setCoffretStep(1);
  }

  /* ==========================================================================
     BAG — local persistence, qty, remove, totals
     ========================================================================== */
  function bagItemName(item) {
    return item.kind === 'coffret' ? `Coffret ${item.scentName}` : item.scentName;
  }

  function bagItemMeta(item) {
    return item.kind === 'coffret' ? `${item.size} ml · Coffret sur mesure` : `${item.size} ml · Flacon`;
  }

  function bagQtyTotal() {
    return state.bag.reduce((sum, item) => sum + item.qty, 0);
  }
  function bagSubtotal() {
    return state.bag.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  }

  function renderBag() {
    const items = state.bag;
    const count = bagQtyTotal();
    const subtotal = bagSubtotal();
    setText('#bagTitleCount', String(count));
    setText('#bagTotal', money(subtotal));
    const empty = $('#bagEmpty');
    const filled = $('#bagFilled');
    const foot = $('#bagFoot');
    const list = $('#bagItems');
    empty.hidden = items.length > 0;
    filled.hidden = items.length === 0;
    foot.hidden = items.length === 0;
    list.replaceChildren();

    items.forEach((item, index) => {
      const fr = FRAGRANCES[item.scent];
      const finish = item.kind === 'coffret' ? BOX_FINISHES[item.finish] : null;
      const ribbon = item.kind === 'coffret' ? RIBBONS[item.ribbon] : null;
      const li = make('li', 'bag-item');
      li.dataset.index = String(index);

      const thumb = make('span', `bag-item__thumb${item.kind === 'coffret' ? ' bag-item__thumb--coffret' : ''}`);
      thumb.setAttribute('aria-hidden', 'true');
      if (fr) {
        if (item.kind === 'coffret' && finish) {
          thumb.style.setProperty('--thumb-a', finish.colors.top);
          thumb.style.setProperty('--thumb-b', finish.colors.right);
          thumb.style.setProperty('--thumb-ribbon', ribbon.color);
        } else {
          thumb.style.setProperty('--thumb-a', fr.colors.a);
          thumb.style.setProperty('--thumb-b', fr.colors.c);
        }
      }

      const info = make('div', 'bag-item__info');
      const top = make('div', 'bag-item__top');
      top.appendChild(make('h3', 'bag-item__name', bagItemName(item)));
      top.appendChild(make('span', 'bag-item__price', money(item.unitPrice * item.qty)));
      info.appendChild(top);
      info.appendChild(make('p', 'bag-item__meta', bagItemMeta(item)));
      if (finish && ribbon) info.appendChild(make('p', 'bag-item__meta', `Écrin ${finish.name} · Ruban ${ribbon.name}`));
      if (item.engraving) info.appendChild(make('p', 'bag-item__engraving', `Gravure « ${item.engraving} » · ${FONT_LABELS[item.font] || 'Didone'}`));
      if (item.giftNote) info.appendChild(make('p', 'bag-item__note', `Mot : « ${item.giftNote} »`));

      const controls = make('div', 'bag-item__controls');
      const qty = make('div', 'qty');
      const minus = make('button', '', '−');
      minus.type = 'button'; minus.dataset.bagAction = 'decrease'; minus.dataset.index = String(index);
      minus.setAttribute('aria-label', `Diminuer la quantité de ${bagItemName(item)}`);
      minus.disabled = item.qty <= 1;
      const value = make('span', 'qty__value', String(item.qty));
      value.setAttribute('aria-label', `Quantité : ${item.qty}`);
      const plus = make('button', '', '+');
      plus.type = 'button'; plus.dataset.bagAction = 'increase'; plus.dataset.index = String(index);
      plus.setAttribute('aria-label', `Augmenter la quantité de ${bagItemName(item)}`);
      plus.disabled = item.qty >= 99;
      qty.append(minus, value, plus);

      const remove = make('button', 'bag-item__remove');
      remove.type = 'button'; remove.dataset.bagAction = 'remove'; remove.dataset.index = String(index);
      remove.setAttribute('aria-label', `Retirer ${bagItemName(item)} de votre coffret`);
      remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg><span>Retirer</span>';
      controls.append(qty, remove);
      info.appendChild(controls);
      li.append(thumb, info);
      list.appendChild(li);
    });

    const trigger = $('#bagTrigger');
    trigger.classList.toggle('has-items', count > 0);
    trigger.setAttribute('aria-label', `Ouvrir Votre Coffret, ${count} article${count > 1 ? 's' : ''}`);
    setText('#bagCount', String(count));
    renderCheckoutSummary();
  }

  function addToBag(item) {
    state.bag.push(item);
    saveBag();
    renderBag();
  }

  function initBag() {
    state.bag = loadBag().map((item) => {
      // Recompute rather than trust stored prices.
      return normalizeStoredItem(item);
    }).filter(Boolean);
    saveBag();
    renderBag();

    $('#bagTrigger').addEventListener('click', () => openBag());
    $('#checkoutOpen').addEventListener('click', () => {
      if (!state.bag.length) return;
      openCheckout();
    });

    $('#bagItems').addEventListener('click', (event) => {
      const button = event.target.closest('button[data-bag-action]');
      if (!button || !$('#bagItems').contains(button)) return;
      const index = Number(button.dataset.index);
      const action = button.dataset.bagAction;
      const item = state.bag[index];
      if (!item) return;
      const itemName = bagItemName(item);
      if (action === 'increase') {
        item.qty = Math.min(99, item.qty + 1);
      } else if (action === 'decrease') {
        if (item.qty > 1) item.qty -= 1;
      } else if (action === 'remove') {
        state.bag.splice(index, 1);
      } else {
        return;
      }
      saveBag();
      renderBag();
      if (action === 'remove') {
        const removers = $$('button[data-bag-action="remove"]', $('#bagItems'));
        if (removers.length) removers[Math.min(index, removers.length - 1)].focus({ preventScroll: true });
        else $('#bagDrawer').focus({ preventScroll: true });
        announce(`${itemName} retiré de votre coffret.`);
      } else {
        const same = $(`button[data-bag-action="${action}"][data-index="${index}"]`, $('#bagItems'));
        if (same && !same.disabled) same.focus({ preventScroll: true });
        else {
          const alternate = $(`button[data-bag-action="${action === 'increase' ? 'decrease' : 'increase'}"][data-index="${index}"]`, $('#bagItems'));
          if (alternate) alternate.focus({ preventScroll: true });
          else $('#bagDrawer').focus({ preventScroll: true });
        }
        announce(`${itemName}, quantité ${item.qty}. Sous-total ${money(bagSubtotal())}.`);
      }
    });
  }

  /* ==========================================================================
     CHECKOUT — validated local draft, confirmation, focus / scroll management
     ========================================================================== */
  const overlayState = { current: null, dialog: null, lastFocus: null, onClose: null };
  const FOCUSABLE = 'a[href], button:not([disabled]):not([hidden]), input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const isVisible = (element) => Boolean(element && (element.offsetWidth || element.offsetHeight || element.getClientRects().length));

  function openOverlay(overlay, dialog, options = {}) {
    if (!overlay || !dialog) return;
    if (overlayState.current) closeOverlay({ restoreFocus: false });
    overlayState.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add('is-open');
    document.documentElement.classList.add('has-overlay');
    const site = $('#site');
    if (site) {
      site.inert = true;
      site.setAttribute('inert', '');
    }
    overlayState.current = overlay;
    overlayState.dialog = dialog;
    overlayState.onClose = typeof options.onClose === 'function' ? options.onClose : null;
    const target = options.focus || dialog.querySelector('[data-autofocus]') || dialog;
    window.requestAnimationFrame(() => {
      try { target.focus({ preventScroll: true }); } catch (error) { dialog.focus({ preventScroll: true }); }
    });
  }

  function closeOverlay(options = {}) {
    const overlay = overlayState.current;
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.hidden = true;
    document.documentElement.classList.remove('has-overlay');
    const site = $('#site');
    if (site) {
      site.inert = false;
      site.removeAttribute('inert');
    }
    const callback = overlayState.onClose;
    const lastFocus = overlayState.lastFocus;
    overlayState.current = null;
    overlayState.dialog = null;
    overlayState.lastFocus = null;
    overlayState.onClose = null;
    if (callback) callback();
    if (options.restoreFocus !== false && lastFocus && lastFocus.isConnected && isVisible(lastFocus)) {
      try { lastFocus.focus({ preventScroll: true }); } catch (error) { /* ignore */ }
    }
  }

  function openBag() {
    if (overlayState.current && overlayState.current.id === 'bagOverlay') return;
    openOverlay($('#bagOverlay'), $('#bagDrawer'));
  }

  function clearCheckoutErrors() {
    $$('.field__error', $('#checkoutForm')).forEach((error) => { error.textContent = ''; });
    $$('input, textarea', $('#checkoutForm')).forEach((input) => input.setAttribute('aria-invalid', 'false'));
  }

  function setCheckoutError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(`${fieldId}Error`);
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) error.textContent = message || '';
  }

  function clearCheckoutFieldError(fieldId) {
    setCheckoutError(fieldId, '');
  }

  function isValidContact(value) {
    const emailOK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    const allowed = /^[+()\d\s.\-]+$/.test(value);
    const digits = value.replace(/\D/g, '');
    const phoneOK = allowed && digits.length >= 8 && digits.length <= 15;
    return emailOK || phoneOK;
  }

  function validateCheckout() {
    const fields = {
      name: $('#coName').value.trim(),
      contact: $('#coContact').value.trim(),
      address: $('#coAddress').value.trim(),
      city: $('#coCity').value.trim(),
      postal: $('#coPostal').value.trim(),
      giftNote: $('#coGiftNote').value.trim().slice(0, 200)
    };
    const errors = [];
    if (fields.name.length < 2) errors.push(['coName', 'Veuillez indiquer votre nom (2 caractères minimum).']);
    if (!isValidContact(fields.contact)) errors.push(['coContact', 'Saisissez un e-mail valide ou un numéro de téléphone (8 à 15 chiffres).']);
    if (fields.address.length < 5) errors.push(['coAddress', 'Veuillez saisir une adresse complète (numéro et rue).']);
    if (fields.city.length < 2) errors.push(['coCity', 'Veuillez indiquer votre ville.']);
    if (!/^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$/.test(fields.postal)) errors.push(['coPostal', 'Code postal invalide (3 à 10 caractères).']);
    if (fields.giftNote.length > 200) errors.push(['coGiftNote', 'Le mot ne doit pas dépasser 200 signes.']);
    return { fields, errors };
  }

  function renderCheckoutSummary() {
    const list = $('#checkoutItems');
    if (!list) return;
    list.replaceChildren();
    state.bag.forEach((item) => {
      const li = make('li', 'checkout-item');
      const name = make('span', 'checkout-item__name', bagItemName(item));
      const small = make('small', '', `× ${item.qty} · ${item.size} ml${item.engraving ? ` · « ${item.engraving} »` : ''}`);
      name.appendChild(small);
      li.append(name, make('span', 'checkout-item__price', money(item.unitPrice * item.qty)));
      list.appendChild(li);
    });
    setText('#checkoutItemCount', String(bagQtyTotal()));
    setText('#checkoutTotal', money(bagSubtotal()));
  }

  function resetCheckoutForm() {
    const form = $('#checkoutForm');
    if (form) form.reset();
    clearCheckoutErrors();
    setText('#coGiftNoteCount', '0 / 200');
  }

  function prefillCheckout() {
    const note = $('#coGiftNote');
    if (!note) return;
    if (!note.value.trim()) {
      const withNote = [...state.bag].reverse().find((item) => item.kind === 'coffret' && item.giftNote);
      if (withNote) note.value = withNote.giftNote;
    }
    setText('#coGiftNoteCount', `${note.value.length} / 200`);
  }

  function showCheckoutFormView() {
    $('#checkoutFormView').hidden = false;
    $('#checkoutConfirmView').hidden = true;
    $('#checkoutModal').setAttribute('aria-labelledby', 'checkoutTitle');
    $('#checkoutModal').scrollTop = 0;
  }

  function openCheckout() {
    if (!state.bag.length) return;
    if (overlayState.current) closeOverlay({ restoreFocus: true });
    clearCheckoutErrors();
    showCheckoutFormView();
    renderCheckoutSummary();
    prefillCheckout();
    openOverlay($('#checkoutOverlay'), $('#checkoutModal'), { focus: $('#coName') });
  }

  function makeOrderReference() {
    const stamp = Date.now().toString(36).slice(-5).toUpperCase();
    const random = Math.floor(100 + Math.random() * 900);
    return `ORL-${new Date().getFullYear()}-${stamp}${random}`;
  }

  function renderConfirmation(order) {
    setText('#confirmationGreeting', `Merci, ${order.fields.name.split(/\s+/)[0]}.`);
    setText('#orderReference', order.ref);
    const list = $('#confirmItems');
    list.replaceChildren();
    order.items.forEach((item) => {
      const li = make('li', 'confirmation__item');
      const left = make('span', '', bagItemName(item));
      left.appendChild(make('small', '', `× ${item.qty} · ${item.size} ml${item.engraving ? ` · Gravure « ${item.engraving} »` : ''}`));
      li.append(left, make('strong', '', money(item.unitPrice * item.qty)));
      list.appendChild(li);
    });
    setText('#confirmTotal', money(order.total));
    setText('#confirmContact', `${order.fields.name} · ${order.fields.contact}`);
    setText('#confirmAddress', `${order.fields.address}, ${order.fields.postal} ${order.fields.city}`);
    const giftWrap = $('#confirmGiftWrap');
    if (order.fields.giftNote) {
      giftWrap.hidden = false;
      setText('#confirmGift', `« ${order.fields.giftNote} »`);
    } else {
      giftWrap.hidden = true;
      setText('#confirmGift', '');
    }
    const copy = $('#copyReference');
    copy.textContent = 'Copier';
  }

  function showConfirmation(order) {
    $('#checkoutFormView').hidden = true;
    $('#checkoutConfirmView').hidden = false;
    const modal = $('#checkoutModal');
    modal.setAttribute('aria-labelledby', 'confirmationTitle');
    modal.scrollTop = 0;
    renderConfirmation(order);
    const title = $('#confirmationTitle');
    window.requestAnimationFrame(() => { try { title.focus({ preventScroll: true }); } catch (error) { /* ignore */ } });
  }

  function initCheckout() {
    const form = $('#checkoutForm');
    const fieldIds = ['coName', 'coContact', 'coAddress', 'coCity', 'coPostal', 'coGiftNote'];
    fieldIds.forEach((id) => {
      const input = document.getElementById(id);
      if (!input) return;
      input.addEventListener('input', () => {
        if (document.getElementById(`${id}Error`)) clearCheckoutFieldError(id);
        if (id === 'coGiftNote') {
          if (input.value.length > 200) input.value = input.value.slice(0, 200);
          setText('#coGiftNoteCount', `${input.value.length} / 200`);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const { fields, errors } = validateCheckout();
      clearCheckoutErrors();
      if (errors.length) {
        errors.forEach(([field, message]) => setCheckoutError(field, message));
        const firstField = document.getElementById(errors[0][0]);
        if (firstField) firstField.focus();
        announce('Merci de corriger les champs signalés dans le formulaire.');
        return;
      }
      if (!state.bag.length) {
        closeOverlay();
        return;
      }
      const order = {
        ref: makeOrderReference(),
        createdAt: new Date().toISOString(),
        fields,
        items: state.bag.map((item) => ({ ...item })),
        total: bagSubtotal()
      };
      try { window.localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order)); } catch (error) { /* optional */ }
      state.bag = [];
      saveBag();
      renderBag();
      resetCheckoutForm();
      showConfirmation(order);
      announce(`Réservation ${order.ref} enregistrée localement. Aucun paiement effectué.`);
    });

    $('#copyReference').addEventListener('click', async () => {
      const ref = $('#orderReference').textContent;
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try { await navigator.clipboard.writeText(ref); copied = true; } catch (error) { copied = false; }
      }
      if (!copied) {
        try {
          const helper = document.createElement('textarea');
          helper.value = ref;
          helper.setAttribute('readonly', '');
          helper.style.position = 'fixed';
          helper.style.left = '-1000px';
          helper.style.opacity = '0';
          document.body.appendChild(helper);
          helper.select();
          copied = document.execCommand('copy');
          helper.remove();
        } catch (error) { copied = false; }
      }
      const button = $('#copyReference');
      button.textContent = copied ? 'Copié' : 'À copier';
      announce(copied ? `Référence ${ref} copiée.` : `Référence : ${ref}`);
      window.setTimeout(() => { if (button.isConnected) button.textContent = 'Copier'; }, 2200);
    });

    $('#confirmContinue').addEventListener('click', () => {
      closeOverlay({ restoreFocus: false });
      window.requestAnimationFrame(() => scrollToId('collection', true));
    });
  }

  /* ==========================================================================
     PAGE — menu, overlays, reveal, scrollspy
     ========================================================================== */
  function initOverlays() {
    const mobileOverlay = $('#mobileOverlay');
    const mobileNav = $('#mobileNav');
    const menuToggle = $('#menuToggle');

    menuToggle.addEventListener('click', () => {
      if (overlayState.current === mobileOverlay) {
        closeOverlay();
        return;
      }
      menuToggle.setAttribute('aria-expanded', 'true');
      openOverlay(mobileOverlay, mobileNav, {
        focus: mobileNav.querySelector('[data-autofocus]'),
        onClose: () => menuToggle.setAttribute('aria-expanded', 'false')
      });
    });

    $$('.overlay').forEach((overlay) => {
      overlay.addEventListener('click', (event) => {
        if (event.target.closest('[data-overlay-close]') || event.target.classList.contains('overlay__backdrop')) {
          closeOverlay();
        }
      });
    });

    document.addEventListener('keydown', (event) => {
      if (!overlayState.current) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeOverlay();
        return;
      }
      if (event.key !== 'Tab') return;
      const dialog = overlayState.dialog;
      if (!dialog) return;
      const focusable = $$(FOCUSABLE, dialog).filter(isVisible);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === dialog || !dialog.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || active === dialog || !dialog.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    });

    // Any in-page anchor is real. Inside an overlay, close first, then move.
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash || hash.length < 2) return;
      const id = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;
      event.preventDefault();
      const go = () => scrollToId(id, true);
      if (overlayState.current) {
        closeOverlay({ preventRestore: true, restoreFocus: false });
        window.requestAnimationFrame(go);
      } else {
        go();
      }
    });
  }

  function initPageChrome() {
    const header = $('#siteHeader');
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const revealEls = $$('.reveal');
    if ('IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
      revealEls.forEach((element) => revealObserver.observe(element));
    } else {
      revealEls.forEach((element) => element.classList.add('is-visible'));
    }

    const navLinks = $$('.primary-nav a');
    if ('IntersectionObserver' in window) {
      const spyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const current = link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('is-current', current);
            if (current) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      ['collection', 'atelier', 'coffret', 'maison', 'rituel'].forEach((id) => {
        const section = document.getElementById(id);
        if (section) spyObserver.observe(section);
      });
    }
  }

  /* ==========================================================================
     BOOT
     ========================================================================== */
  function init() {
    initHero();
    initCollection();
    initAtelier();
    initCoffret();
    initBag();
    initCheckout();
    initOverlays();
    initPageChrome();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
