import React, { useState, useEffect, useMemo, useRef, createContext, useContext } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight, ArrowRight, ArrowLeft, Check, Plus, Minus, X, Menu,
  Clock3, Phone, Send, Copy, ShieldCheck, Sparkles, Feather,
  HeartHandshake, House, MapPin, Layers3, CheckCircle2, Info
} from 'lucide-react';
import './style.css';
import { TARIFFS, EXTRAS, EXTRA_BATH_PRICE, money, calculateQuote } from './pricing.js';

const PHOTO = {
  hero: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=2000&q=85&auto=format&fit=crop',
  living: 'https://images.unsplash.com/photo-1600210491369-e753d80a41f3?w=1200&q=85&auto=format&fit=crop',
  bed: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200&q=85&auto=format&fit=crop',
  kitchen: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=85&auto=format&fit=crop',
  bath: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=1200&q=85&auto=format&fit=crop',
  details: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1500&q=85&auto=format&fit=crop',
  worker: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1200&q=85&auto=format&fit=crop',
  sofa: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1400&q=85&auto=format&fit=crop',
  windows: 'https://images.unsplash.com/photo-1494526585095-c41746248156?w=1400&q=85&auto=format&fit=crop',
  renovation: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1400&q=85&auto=format&fit=crop',
};

const NAV = [
  ['/', 'Головна'],
  ['/poslugy', 'Послуги'],
  ['/pidtrymuvalne-prybyrannia', 'Прибирання'],
  ['/khimchystka-miakykh-mebliv', 'Хімчистка'],
  ['/pidpyska', 'Підписка'],
  ['/pro-nas', 'Про нас'],
  ['/kalkuliator', 'Створити план'],
  ['/kontakty', 'Контакти'],
];

const COMMON_WORK = [
  'Протираємо двері, лиштву, ручки, вимикачі та розетки.',
  'Охайно складаємо речі на горизонтальних поверхнях.',
  'Витираємо пил на всіх доступних рівнях, від підлоги до верху шаф і кондиціонерів (за наявності стійкої драбини чи стільця клієнта для верхніх місць).',
  'Піднімаємо легкі предмети, протираємо під ними й ставимо на місце.',
  'Чистимо дзеркала та скляні поверхні.',
  'Обробляємо плями на поверхнях до помітного результату.',
  'Протираємо світильники, лампи, підвіконня, плінтуси та радіатори.',
  'Протираємо стільці та основи меблів.',
  'Пилососимо м’які меблі й підлогу пилососом клієнта, миємо підлогу.',
  'Виносимо сміття.',
];
const LIVING_WORK = [
  'Перестеляємо ліжко за наявності чистої білизни.',
  'Пилососимо пилососом клієнта й миємо підлогу під ліжком.',
  'Прибираємо дрібне сміття й обгортки.',
  'Протираємо побутову техніку та вазони.',
  'Миємо попільнички, якщо вони є.',
];
const TOILET_WORK = [
  'Дезінфікуємо унітаз і всі його частини.',
  'Натираємо кнопку зливу, ручки та змішувачі біде, якщо воно є.',
  'Пилососимо килимок пилососом клієнта.',
];
const ROOMS = {
  living: {name:'Вітальня',short:'Вітальня',image:PHOTO.living,work:LIVING_WORK},
  bedroom: {name:'Спальня',short:'Спальня',image:PHOTO.bed,work:LIVING_WORK},
  kitchen: {name:'Кухня',short:'Кухня',image:PHOTO.kitchen,work:[
    'Знежирюємо плиту, плитку біля плити й раковини та фасад витяжки.',
    'Протираємо зовнішні поверхні холодильника, духовки, мікрохвильовки, чайника та іншої дрібної техніки.',
    'Миємо раковину, фасади шафок, стільницю та обідній стіл.',
    'Миємо місце під сміттєвий бак, виносимо сміття й залишаємо чистий пакет.',
  ]},
  bathroom: {name:'Ванна кімната та туалет',short:'Санвузол',image:PHOTO.bath,work:[
    'Миємо ванну чи душову кабіну, включно зі стінами, та витираємо насухо.',
    'Миємо раковину, тумбу під нею та плитку навколо.',
    'Натираємо змішувачі до блиску.',
    'Протираємо пральну машину, мильницю та флакони від водного нальоту.',
    'Складаємо речі на поверхні, щоб було зручно мити.',
    ...TOILET_WORK,
  ]},
  hall: {name:'Передпокій',short:'Коридор',image:PHOTO.details,work:[
    'Протираємо вхідні двері та лиштву.',
    'Миємо полицю для взуття й акуратно розставляємо взуття.',
  ]},
};

const SUPPORT_FAQ = [
  ['Як часто замовляти?', 'Багатьом підходить раз на тиждень або раз на два тижні. Оптимальний графік узгодимо разом.'],
  ['Чи потрібно бути вдома?', 'Не обов’язково. За попередньою домовленістю можна залишити ключі.'],
  ['Чи можна змінити день?', 'Так, достатньо попередити нас заздалегідь.'],
  ['Що робити, якщо щось пропустили?', 'Зауваження під час приймання виправляємо одразу. Якщо помітили щось пізніше — напишіть нам.'],
  ['Чи входить миття вікон?', 'Ні, це окрема послуга: стандартне вікно 130 × 140 см — 250 грн.'],
  ['Чи потрібен власний пилосос?', 'Так. Для підтримувального прибирання використовуємо пилосос клієнта. Для верхніх доступних поверхонь потрібна стійка драбина чи стілець клієнта.'],
];

const UPHOLSTERY_FAQ = [
  ['Чи піде кожна пляма?', 'Не завжди. Давні та в’їдливі плями вдається вивести не в усіх випадках. Про реальні шанси повідомляємо після огляду.'],
  ['Скільки сохне диван чи матрац?', 'Ми просушуємо виріб після чистки, тому висихання відбувається швидше. Орієнтовний час майстер скаже на місці.'],
  ['Чи можна чистити шкіряні меблі?', 'Так, але засіб і метод підбираються окремо.'],
  ['Що зробити перед приїздом?', 'Звільніть доступ до виробу та, якщо можете, надішліть фото й етикетку тканини.'],
  ['Чи можна замовити разом із прибиранням?', 'Так, ми можемо узгодити один день виїзду.'],
];

const AppContext = createContext(null);
const useApp = () => useContext(AppContext);

function go(path) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function NavLink({ to, children, className = '', onClick }) {
  const app = useContext(AppContext);
  const active = app?.pathname === to;
  return (
    <a
      href={to}
      className={`${className} ${active ? 'current' : ''}`.trim()}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          go(to);
          onClick?.();
        }
      }}
    >
      {children}
    </a>
  );
}

function Fade({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      node.classList.add('shown');
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          node.classList.add('shown');
          observer.unobserve(node);
        }
      });
    }, { threshold: 0.08 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`fade-in ${className}`} style={{ '--stagger': `${delay}ms` }}>{children}</div>;
}

function Eyebrow({ children, light = false }) {
  return <span className={`eyebrow ${light ? 'eyebrow-light' : ''}`}><i />{children}</span>;
}

function Cta({ children = 'Залишити заявку', className = '', onClick, to = null, outline = false }) {
  const { openModal } = useApp();
  if (to) {
    return <NavLink to={to} className={`pill-button ${outline ? 'pill-outline' : ''} ${className}`.trim()}>{children}<ArrowUpRight size={18} /></NavLink>;
  }
  return <button className={`pill-button ${outline ? 'pill-outline' : ''} ${className}`.trim()} onClick={onClick || openModal}>{children}<ArrowUpRight size={18} /></button>;
}

function Brand({ white = false }) {
  return (
    <NavLink to="/" className={`brand ${white ? 'brand-white' : ''}`}>
      <img src="/assets/brand-mark.png" alt="Логотип Chystetyka" />
      <span>
        CHYSTETYKA
        <small>де чистота стає естетикою</small>
      </span>
    </NavLink>
  );
}

function Header() {
  const { pathname, openModal } = useApp();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 22);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    document.body.classList.toggle('lock-body', menu);
    return () => document.body.classList.remove('lock-body');
  }, [menu]);

  return (
    <>
      <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="wrap header-layout">
          <Brand />
          <nav className="top-nav">
            <NavLink to="/poslugy">Послуги</NavLink>
            <NavLink to="/pidtrymuvalne-prybyrannia">Прибирання</NavLink>
            <NavLink to="/khimchystka-miakykh-mebliv">Хімчистка</NavLink>
            <NavLink to="/pidpyska">Підписка</NavLink>
            <NavLink to="/pro-nas">Про нас</NavLink>
            <NavLink to="/kalkuliator">Створити план</NavLink>
          </nav>
          <div className="header-actions">
            <button className="tiny-action booking-action" onClick={() => openModal()}><span>Залишити заявку</span><span className="booking-arrow"><ArrowUpRight size={19} /></span></button>
            <button className="menu-toggle" onClick={() => setMenu(!menu)} aria-label={menu ? 'Закрити меню' : 'Відкрити меню'}>{menu ? <X /> : <Menu />}</button>
          </div>
        </div>
      </header>

      {menu && (
        <div className="menu-curtain">
          <div className="wrap menu-list">
            {NAV.map(([path, label], i) => (
              <NavLink key={path} to={path} onClick={() => setMenu(false)}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {label}
                <ArrowUpRight />
              </NavLink>
            ))}
          </div>
          <div className="menu-end">CHYSTETYKA · КИЇВ</div>
        </div>
      )}
    </>
  );
}

function Footer() {
  const { openModal } = useApp();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-lead">
          <Eyebrow light>Ваш простір. Наше піклування.</Eyebrow>
          <h2>Хай вдома буде <em>легше.</em></h2>
          <button onClick={() => openModal()} className="footer-circle" aria-label="Залишити заявку"><ArrowUpRight size={34} /></button>
        </div>
        <div className="footer-rows">
          <Brand white />
          <div className="footer-links">
            {NAV.slice(1).map(([path, label]) => <NavLink key={path} to={path}>{label}</NavLink>)}
          </div>
          <div className="footer-note">
            Київ, Україна<br />
            Тарифи прибирання доступні онлайн. Дату уточнює менеджер.<br />
            Заявки обробляємо після підключення каналу зв’язку.
          </div>
        </div>
        <div className="footer-floor">
          <span>© {new Date().getFullYear()} CHYSTETYKA</span>
          <span>ДЕ ЧИСТОТА СТАЄ ЕСТЕТИКОЮ</span>
          <NavLink to="/kontakty">Контакти <ArrowUpRight size={13} /></NavLink>
        </div>
      </div>
    </footer>
  );
}

function Orbit({ className = '' }) {
  return (
    <svg className={`orbit ${className}`} viewBox="0 0 600 600" fill="none" aria-hidden="true">
      <path d="M106 85C238-12 467 49 496 199C521 326 324 318 279 404C227 503 357 545 477 483" stroke="currentColor" strokeWidth="1" />
      <path d="M77 193C151 93 315 52 382 131C455 220 263 290 200 371C107 493 218 562 358 550" stroke="currentColor" strokeWidth=".7" />
      <circle cx="279" cy="404" r="4" fill="currentColor" />
    </svg>
  );
}

function Opening({ tag, title, desc, photo, accent = '01' }) {
  return (
    <section className="inner-hero">
      <div className="wrap inner-hero-grid">
        <Fade>
          <Eyebrow>{tag}</Eyebrow>
          <div className="inner-index">CHYSTETYKA / {accent}</div>
          <h1>{title}</h1>
          <p>{desc}</p>
        </Fade>
        <Fade delay={100}>
          <div className="inner-photo">
            <img src={photo} alt="Світлий сучасний інтер’єр" />
            <div className="inner-photo-caption">ЕСТЕТИКА ЧИСТОГО ПРОСТОРУ</div>
          </div>
        </Fade>
      </div>
      <Orbit />
    </section>
  );
}

function InfoStrip() {
  return <div className="info-strip"><div className="wrap info-strip-inner"><span>КИЇВ, УКРАЇНА</span><span>КЛІНІНГ, З ЯКОГО ПОЧИНАЄТЬСЯ СПОКІЙ</span><span>CHYSTETYKA © {new Date().getFullYear()}</span></div></div>;
}

function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="home-hero-picture"><img src={PHOTO.hero} alt="Світла вітальня з м'яким диваном" /></div>
        <div className="home-hero-wash" />
        <div className="wrap home-hero-content">
          <Fade>
            <Eyebrow light>Клінінг у Києві / нова культура чистоти</Eyebrow>
            <h1>Чистота,<br />у якій <i>хочеться</i><br />залишитися.</h1>
            <p>Ми дбаємо про ваш простір так делікатно, як ви обираєте речі для нього. Дбайливий сервіс для квартир і будинків у Києві.</p>
            <div className="hero-cta hero-cta-single">
              <Cta to="/kalkuliator" className="hero-single-button">Створити свій план</Cta>
            </div>
          </Fade>
        </div>
        <div className="hero-caption">01 — 08 <span>ГОРТАЙТЕ ВНИЗ</span></div>
        <div className="hero-vertical">YOUR HOME, YOUR PEACE.</div>
      </section>

      <InfoStrip />

      <section className="manifest-section section-space">
        <div className="wrap manifest-grid">
          <Fade>
            <Eyebrow>Філософія CHYSTETYKA</Eyebrow>
            <div className="little-vertical">НЕ ПРО ПИЛ. ПРО ВІДЧУТТЯ.</div>
          </Fade>
          <Fade delay={60}>
            <h2 className="display-heading">Справжній комфорт<br />починається там,<br /><em>де вам не потрібно</em><br />ні про що дбати.</h2>
            <p className="manifest-copy">Дім — це не список справ. Це місце, куди хочеться повертатися. Ми створюємо сервіс, який підтримує порядок, поважає ваш час і дбайливо ставиться до кожної деталі інтер'єру.</p>
            <NavLink to="/pro-nas" className="text-link">Знайомство з нами <ArrowUpRight size={17} /></NavLink>
          </Fade>
        </div>
        <div className="manifest-stamp">CHY<br />STE<br />TYKA</div>
      </section>

      <section className="photo-story">
        <img src={PHOTO.details} alt="Лаконічний інтер’єр у природних відтінках" />
        <div className="photo-story-quote">«Розкіш — це час, який належить вам»<span>CHYSTETYKA / ПРИНЦИП СЕРВІСУ</span></div>
      </section>

      <section className="home-services section-space">
        <div className="wrap">
          <Fade>
            <div className="section-intro">
              <div>
                <Eyebrow>01 / Наші послуги</Eyebrow>
                <h2 className="display-heading">Турбота, що<br /><em>пасує вашому дому.</em></h2>
              </div>
              <NavLink to="/poslugy" className="text-link">Усі послуги <ArrowUpRight size={17} /></NavLink>
            </div>
          </Fade>

          <div className="service-editorial">
            <Fade>
              <NavLink to="/pidtrymuvalne-prybyrannia" className="service-feature">
                <div className="service-feature-photo"><img src={PHOTO.living} alt="Вітальня після прибирання" /></div>
                <div className="service-feature-meta"><span>01 / ВІД 1 750 ГРН</span><h3>Підтримувальне<br />прибирання</h3><ArrowUpRight size={29} /></div>
              </NavLink>
            </Fade>
            <Fade delay={100}>
              <div className="service-side">
                <div className="service-side-photo"><img src={PHOTO.sofa} alt="Диван у вітальні" /></div>
                <Eyebrow>02 / Окрема турбота</Eyebrow>
                <h3>Хімчистка<br />м’яких меблів.</h3>
                <p>Дивани, крісла, стільці, пуфи та матраци — з професійною екстракторною технікою й делікатним підбором хімії.</p>
                <NavLink to="/khimchystka-miakykh-mebliv" className="text-link">Перейти до послуги <ArrowUpRight size={17} /></NavLink>
              </div>
            </Fade>
          </div>
        </div>
      </section>

      <section className="care-section">
        <div className="wrap care-layout">
          <Fade>
            <div className="care-visual">
              <img src={PHOTO.worker} alt="Світлий акуратний інтер’єр" />
              <span className="care-seal">ДЕЛІКАТНИЙ ДОГЛЯД <i>✳</i> КОЖНОГО ДНЯ</span>
            </div>
          </Fade>
          <Fade delay={70}>
            <Eyebrow light>02 / Довіра у деталях</Eyebrow>
            <h2 className="display-heading">Не просто чисто.<br /><em>Спокійно.</em></h2>
            <p>Кожен клінер проходить ретельний відбір, а для роботи ми використовуємо якісну професійну хімію й інвентар. Хочемо, щоб ви довіряли нам не лише прибирання, а й комфорт власного дому.</p>
            <div className="care-lines">
              <div><span>01</span><div><strong>Ретельний відбір команди</strong><small>Оцінюємо акуратність, відповідальність і ставлення до клієнта.</small></div></div>
              <div><span>02</span><div><strong>Професійна якісна хімія</strong><small>Працюємо із засобами Allegrini, Kiehl, Clinex та підбираємо рішення під матеріали й побажання клієнта.</small></div></div>
              <div><span>03</span><div><strong>Результат під вашим контролем</strong><small>Приймаєте прибирання разом із клінером, оплачуєте після приймання.</small></div></div>
            </div>
            <NavLink to="/pro-nas" className="text-link text-link-white">Більше про наш підхід <ArrowUpRight size={18} /></NavLink>
          </Fade>
        </div>
      </section>

      <section className="calculator-teaser section-space">
        <div className="wrap teaser-layout">
          <Fade>
            <Eyebrow>03 / Персональний план</Eyebrow>
            <h2 className="display-heading">Ваш дім.<br />Ваш ритм.<br /><em>Наші турботи.</em></h2>
            <p>Оберіть кімнати, площу й частоту сервісу. А ми допоможемо скласти зрозумілий план без нав’язаних послуг.</p>
            <NavLink to="/kalkuliator" className="pill-button">Створити свій план <ArrowUpRight size={18} /></NavLink>
          </Fade>
          <Fade delay={120}>
            <div className="teaser-art"><ApartmentPlan selected="living" onSelect={() => go('/kalkuliator')} /><span>ІНТЕРАКТИВНИЙ ПРОСТІР / 01</span></div>
          </Fade>
        </div>
      </section>

      <section className="closing-quote">
        <Orbit />
        <div className="wrap">
          <Eyebrow light>Ваш час — найцінніше</Eyebrow>
          <h2>Залишайтеся вдома.<br /><em>А не в домашніх справах.</em></h2>
          <Cta>Поговорімо про ваш дім</Cta>
        </div>
      </section>
    </>
  );
}

function Services() {
  const rows = [
    {
      number: '01',
      title: 'Підтримувальне\nприбирання',
      desc: 'Регулярний догляд за кухнею, кімнатами, санвузлом та коридором. Від 1 750 грн за візит.',
      image: PHOTO.kitchen,
      link: '/pidtrymuvalne-prybyrannia',
      cta: 'Детальніше про послугу',
    },
    {
      number: '02',
      title: 'Генеральне\nприбирання',
      desc: 'Повертаємо оселі стан, коли приємно в ній жити: працюємо зі складними забрудненнями, верхніми точками, деталями й плінтусами.',
      image: PHOTO.details,
      link: '/kontakty',
      cta: 'Замовити консультацію',
      reverse: true,
    },
    {
      number: '03',
      title: 'Прибирання\nпісля ремонту',
      desc: 'Прибираємо будівельний пил, сліди клею, затирки та фарби. Приїжджаємо зі своєю технікою, інвентарем і пароочисниками.',
      image: PHOTO.renovation,
      link: '/kontakty',
      cta: 'Уточнити обсяг робіт',
    },
    {
      number: '04',
      title: 'Хімчистка м’яких\nмеблів',
      desc: 'Дивани, крісла, стільці, пуфи та матраци — з професійною хімією ChemSpec і делікатним підбором методу під тканину.',
      image: PHOTO.sofa,
      link: '/khimchystka-miakykh-mebliv',
      cta: 'Перейти до послуги',
      reverse: true,
    },
    {
      number: '05',
      title: 'Миття\nвікон',
      desc: 'Миємо скло, рами, відкоси та підвіконня. Окремо або разом із прибиранням — у зручний для вас день.',
      image: PHOTO.windows,
      link: '/kontakty',
      cta: 'Замовити миття вікон',
    },
    {
      number: '06',
      title: 'Підписка\nна чистоту',
      desc: '2 або 4 прибирання на місяць, три додаткові послуги й узгоджений графік.',
      image: PHOTO.bed,
      link: '/pidpyska',
      cta: 'Детальніше про підписку',
      reverse: true,
      prominent: true,
    },
  ];

  return (
    <>
      <Opening tag="Послуги CHYSTETYKA" accent="02" title={<>Чистота не має бути <em>складною.</em></>} desc="Продуманий догляд за оселею — від регулярного прибирання до окремих побутових завдань." photo={PHOTO.living} />
      <section className="section-space services-directory">
        <div className="wrap">
          <Eyebrow>Оберіть свій формат</Eyebrow>
          {rows.map((row) => (
            <div key={row.number} className={`directory-row ${row.reverse ? 'reverse' : ''}`}>
              <div className="directory-image"><img src={row.image} alt={row.title.replace(/\n/g, ' ')} /></div>
              <div>
                <span className="numeral">{row.number}</span>
                <h2>{row.title.split('\n').map((line) => <React.Fragment key={line}>{line}<br /></React.Fragment>)}</h2>
                <p>{row.desc}</p>
                {row.prominent ? (
                  <Cta to={row.link} className="prominent-page-cta">{row.cta}</Cta>
                ) : (
                  <NavLink to={row.link} className="text-link">{row.cta} <ArrowUpRight size={17} /></NavLink>
                )}
              </div>
            </div>
          ))}

          <div className="directory-extras">
            <div>
              <Eyebrow>Додаткові послуги</Eyebrow>
              <h2>Коли потрібно<br /><em>трохи більше.</em></h2>
              <p>Додавайте ці роботи до персонального плану або обговорюйте з менеджером окремо.</p>
            </div>
            <div className="extra-lines">
              {[{id:"bath",name:"Додатковий санвузол",price:EXTRA_BATH_PRICE,unit:"шт."},...EXTRAS].map((x, i) => <NavLink to="/kalkuliator" key={x.id}><span>{String(i + 1).padStart(2, '0')}</span>{x.name}<span className="service-extra-price">{x.price===null?"За оцінкою":`${money(x.price)} / ${x.unit}`}</span><Plus size={18} /></NavLink>)}
            </div>
          </div>
        </div>
      </section>
      <PricingSection/>
    </>
  );
}

function PricingSection({ subscriptionOnly = false, showExtras = false }) {
  const {setCalc} = useApp();
  const plans = TARIFFS.filter(t => t.prices.length && (!subscriptionOnly || t.visits > 1));
  const choose = (rooms, plan) => {
    setCalc(prev => ({...prev, rooms, frequency:plan.label}));
    go('/kalkuliator');
  };
  return <section className="section-space pricing-section"><div className="wrap">
    <Eyebrow>Прозора вартість</Eyebrow>
    <h2 className="display-heading">{subscriptionOnly ? <>Підписка на<br/><em>ваш ритм.</em></> : <>Чистота з<br/><em>відомою ціною.</em></>}</h2>
    <p className="pricing-intro">Тарифи підтримувального прибирання за кількістю кімнат. Разовий візит або пакет на місяць.</p>
    <div className="pricing-scroll" tabIndex={0} role="region" aria-label="Тарифи прибирання"><table className="pricing-table"><thead><tr><th scope="col">Квартира</th>{plans.map(t=><th key={t.id} scope="col">{t.label}<small>{t.visits===1?'за візит':'за місяць · + 3 дод. послуги'}</small></th>)}</tr></thead><tbody>{[1,2,3,4].map(n=><tr key={n}><th scope="row">{n}-кімнатна</th>{plans.map(t=><td key={t.id}><button onClick={()=>choose(n,t)} aria-label={`${n}-кімнатна, ${t.label}, ${money(t.prices[n-1])}`}><strong>{money(t.prices[n-1])}</strong><ArrowUpRight size={15}/></button></td>)}</tr>)}</tbody></table></div>
    <p className="pricing-note">Для квартир від 5 кімнат та індивідуального графіка — оцінка менеджера. Умови використання трьох додаткових послуг підписки узгоджуємо окремо.</p>
    {showExtras && <div className="pricing-extra-wrap"><Eyebrow>Додаткові сервіси</Eyebrow><div className="pricing-extra-list">{[{id:'bath',name:'Додатковий санвузол',unit:'шт.',price:EXTRA_BATH_PRICE},...EXTRAS].map(x=><div key={x.id}><span>{x.name}</span><strong>{x.price===null?'За оцінкою':`${money(x.price)} / ${x.unit}`}</strong></div>)}</div></div>}
    <Cta to="/kalkuliator">Створити свій план</Cta>
  </div></section>;
}

function Support() {
  return (
    <>
      <Opening
        tag="Підтримувальне прибирання"
        accent="03"
        title={<>Чистий дім.<br /><em>Без зусиль.</em></>}
        desc="Підтримувальне прибирання квартир у Києві: регулярно, швидко, за зручним графіком."
        photo={PHOTO.bed}
      />

      <section className="section-space">
        <div className="wrap narrow-prose">
          <Fade>
            <Eyebrow>Навіщо воно потрібне</Eyebrow>
            <h2 className="display-heading">Не відмиває старі плями.<br /><em>Не дає їм з’явитися.</em></h2>
            <p>Підтримувальне прибирання не відмиває застарілі плями — воно не дає їм з’явитися. Це регулярне прибирання, яке тримає дім у чистоті між генеральними. Найкраще воно працює після генерального: тоді займає менше часу й коштує менше.</p>
          </Fade>
        </div>
      </section>

      <section className="included-section section-space">
        <div className="wrap">
          <Eyebrow>Що входить</Eyebrow>
          <h2 className="display-heading">Кожна кімната —<br /><em>у фокусі уваги.</em></h2>
          <div className="included-editorial">
            <Fade><div className="included-row no-image"><span className="numeral">00</span><div><h3>У кожному приміщенні</h3><ul>{COMMON_WORK.map(item=><li key={item}><Check size={15}/>{item}</li>)}</ul></div></div></Fade>
            {Object.entries(ROOMS).filter(([id])=>id!=="bedroom").map(([id, room], i) => (
              <Fade key={id}>
                <div className="included-row">
                  <span className="numeral">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{id==="living"?"Спальні та вітальні":room.name}</h3>
                    <ul>{room.work.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
                  </div>
                  <img src={room.image} alt={room.name} />
                </div>
              </Fade>
            ))}
          </div>
          <div className="outside-scope"><Info size={20} /><p><strong>Не входить у підтримувальне прибирання:</strong> внутрішнє очищення шаф і духовки, видалення застарілих стійких плям. Доступні верхні поверхні протираємо за наявності стійкої драбини чи стільця клієнта.</p></div>
        </div>
      </section>

      <section className="section-space">
        <div className="wrap split-statement">
          <div>
            <Eyebrow>Підписка</Eyebrow>
            <h2 className="display-heading">Регулярний догляд —<br /><em>за вашим графіком.</em></h2>
          </div>
          <div>
            <p>Є підписка на 2 або 4 прибирання на місяць із трьома додатковими послугами. Умови їх використання та графік погоджуємо індивідуально.</p>
            <Cta to="/pidpyska" className="prominent-page-cta">Детальніше про підписку</Cta>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="wrap split-statement">
          <div>
            <Eyebrow>Хімія та інвентар</Eyebrow>
            <h2 className="display-heading">Працюємо зі своїм<br /><em>інвентарем.</em></h2>
          </div>
          <div>
            <p>Використовуємо професійні засоби Allegrini, Kiehl, Clinex та інвентар Vileda і Filmop. Для плитки, скла й підлоги використовуємо окремі засоби, щоб не було розводів. Пилосос використовуємо ваш; для верхніх поверхонь потрібна стійка драбина чи стілець клієнта.</p>
            <NavLink to="/kalkuliator" className="pill-button">Створити свій план <ArrowUpRight size={18} /></NavLink>
          </div>
        </div>
      </section>

      <PricingSection showExtras/>
      <FaqBlock eyebrow="FAQ" title={<>Коротко про<br /><em>важливе.</em></>} items={SUPPORT_FAQ} />
    </>
  );
}

function Upholstery() {
  const whatWeClean = [
    'Дивани й кутові дивани разом із диванними подушками',
    'Крісла, стільці та пуфи',
    'Матраци з однієї чи з двох сторін',
  ];
  const quality = [
    'Спершу огляд: тканина, етикетка, плями, можливі дефекти',
    'Підбираємо засіб під матеріал і походження плями',
    'Працюємо акуратно, без зайвої вологи та розводів',
    'Результат оглядаємо разом із вами',
  ];
  const estimate = [
    'Що саме чистимо та його розмір',
    'Фото виробу й етикетки зі складом тканини',
    'Які плями, звідки вони та як давно',
    'Чи намагалися чистити самостійно і чим',
  ];

  return (
    <>
      <Opening
        tag="Хімчистка м’яких меблів"
        accent="04"
        title={<>Делікатна хімчистка<br /><em>диванів і матраців.</em></>}
        desc="Професійна хімчистка м’яких меблів у Києві: дивани, крісла, стільці, пуфи та матраци."
        photo={PHOTO.sofa}
      />

      <section className="section-space">
        <div className="wrap narrow-prose">
          <Fade>
            <Eyebrow>Про послугу</Eyebrow>
            <h2 className="display-heading">Не просто пройтися<br /><em>засобом по тканині.</em></h2>
            <p>Диван і матрац щодня контактують із нами, тому бруд у них накопичується непомітно: плями від напоїв і їжі, пил, запахи. Важливо правильно визначити тканину й походження плями. Невдало підібрана хімія може залишити розводи чи пошкодити матеріал, тому ми завжди починаємо з огляду й підбору методу.</p>
          </Fade>
        </div>
      </section>

      <section className="included-section section-space">
        <div className="wrap">
          <Eyebrow>Що ми чистимо</Eyebrow>
          <h2 className="display-heading">Працюємо з різними<br /><em>типами меблів.</em></h2>
          <div className="included-editorial">
            {whatWeClean.map((item, i) => (
              <Fade key={item}><div className="included-row no-image"><span className="numeral">{String(i + 1).padStart(2, '0')}</span><div><h3>{item}</h3></div></div></Fade>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="wrap split-statement">
          <div>
            <Eyebrow>Хімія</Eyebrow>
            <h2 className="display-heading">ChemSpec і метод,<br /><em>підібраний під тканину.</em></h2>
          </div>
          <div>
            <p>Працюємо з професійною хімією американського бренду ChemSpec. Для шкіри, велюру чи мікрофібри підхід різний — засіб і метод добираємо окремо.</p>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="wrap split-statement">
          <div>
            <Eyebrow>Як ми дбаємо про якість</Eyebrow>
            <h2 className="display-heading">Без зайвої вологи<br /><em>та порожніх обіцянок.</em></h2>
          </div>
          <div>
            <ul className="quality-list">{quality.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="wrap split-statement">
          <div>
            <Eyebrow>Для оцінки</Eyebrow>
            <h2 className="display-heading">Що потрібно знати,<br /><em>щоб назвати ціну.</em></h2>
          </div>
          <div>
            <ul className="quality-list">{estimate.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="wrap split-statement">
          <div>
            <Eyebrow>Чесно про результат</Eyebrow>
            <h2 className="display-heading">Не кожна пляма<br /><em>зникає повністю.</em></h2>
          </div>
          <div>
            <p>Ми робимо все можливе, щоб виріб виглядав якнайкраще, але не обіцяємо, що кожна пляма піде повністю. Результат залежить від тканини, віку плями та від того, чим її чистили раніше. Давні в’їдливі плями та вигоряння тканини вдається прибрати не завжди.</p>
            <p><strong>Вартість:</strong> залежить від виробу, його розміру, матеріалу та складності плям. Точну суму називаємо після оцінки за фото.</p>
          </div>
        </div>
      </section>

      <FaqBlock eyebrow="FAQ" title={<>Відповідаємо<br /><em>наперед.</em></>} items={UPHOLSTERY_FAQ} />
    </>
  );
}

function Subscription() {
  return (
    <>
      <Opening tag="Підписка на чистоту" accent="05" title={<>Порядок, який<br /><em>повторюється.</em></>} desc="Один раз узгоджуємо ритм — і турбота про дім стає звичним, спокійним процесом." photo={PHOTO.details} />
      <section className="section-space">
        <div className="wrap subscription-intro">
          <Fade><Eyebrow>Ритм вашого дому</Eyebrow><h2 className="display-heading">Вільні вихідні.<br /><em>Чиста оселя.</em></h2></Fade>
          <Fade>
            <p>Підписка включає 2 або 4 підтримувальні прибирання на місяць і три додаткові послуги. Графік та умови використання додаткових послуг узгоджуємо індивідуально.</p>
            <p>Це формат для тих, хто обирає передбачуваність, порядок і час для важливішого.</p>
          </Fade>
        </div>
        <div className="wrap cadence">
          <div><span>01</span><h3>4 рази на місяць</h3><p>Коли хочеться стабільної свіжості та мінімуму побутових турбот.</p></div>
          <div><span>02</span><h3>2 рази на місяць</h3><p>Коли ви підтримуєте порядок самостійно, але потребуєте регулярної допомоги.</p></div>
          <div><span>03</span><h3>Індивідуально</h3><p>Плануємо графік з урахуванням площі, побажань та особливостей оселі.</p></div>
        </div>
        <div className="wrap subscription-cta">
          <Cta className="prominent-page-cta">Обговорити підписку</Cta>
          <Cta to="/kalkuliator" className="prominent-page-cta" outline>Створити свій план</Cta>
        </div>
      </section>
      <PricingSection subscriptionOnly/>
      <section className="subscription-photo-wide"><img src={PHOTO.living} alt="Простора вітальня" /><div>CHYSTETYKA ROUTINE <span>чистота, яка стає звичкою</span></div></section>
    </>
  );
}

function About() {
  const points = [
    ['Ретельний відбір', 'Кожен клінер проходить співбесіду та перевірку уважності, відповідальності й ставлення до клієнта.'],
    ['Якісна хімія', 'Працюємо із засобами Allegrini, Kiehl, Clinex та іншими професійними лінійками.'],
    ['Делікатний підхід', 'Підбираємо хімію під матеріали, а під час роботи поважаємо простір і речі клієнта.'],
    ['Приймання разом з вами', 'Результат оглядаємо разом, зауваження усуваємо одразу.'],
  ];
  return (
    <>
      <Opening tag="Про нас" accent="06" title={<>Сервіс, побудований<br /><em>на довірі.</em></>} desc="CHYSTETYKA — це делікатний клінінг для тих, хто цінує порядок, естетику та спокій." photo={PHOTO.worker} />
      <section className="section-space">
        <div className="wrap chemistry-grid">
          <Fade>
            <Eyebrow>Наш підхід</Eyebrow>
            <h2 className="display-heading">Ми не просто прибираємо.<br /><em>Ми підтримуємо ритм вашого дому.</em></h2>
          </Fade>
          <Fade>
            <p>Для нас важливо не лише прибрати, а й зробити це акуратно, передбачувано й без зайвих клопотів для клієнта. Саме тому ми працюємо тільки з перевіреними людьми та професійним інвентарем.</p>
            <p>За потреби можемо врахувати побажання до засобів, поверхонь і сценарію прибирання.</p>
          </Fade>
        </div>
      </section>
      <section className="section-space">
        <div className="wrap standard-list">
          {points.map(([title, desc], idx) => (
            <Fade key={title}><div className="standard-item"><span>{String(idx + 1).padStart(2, '0')}</span><h3>{title}</h3><p>{desc}</p></div></Fade>
          ))}
        </div>
      </section>
    </>
  );
}

function FaqBlock({ eyebrow = 'FAQ', title = <>Поширені<br /><em>питання.</em></>, items = SUPPORT_FAQ }) {
  const [open, setOpen] = useState(0);
  return (
    <section className="section-space faq-block">
      <div className="wrap faq-layout">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="display-heading">{title}</h2>
        </div>
        <div className="faq-list">
          {items.map(([q, a], i) => (
            <div key={q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <button className="faq-question" onClick={() => setOpen(open === i ? -1 : i)}>{q}<Plus size={18} /></button>
              {open === i && <p>{a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ApartmentPlan({ selected, onSelect }) {
  // Hotspots use the same 660 × 510 coordinate system as the local artwork.
  const zones = [
    { id: 'living', label: 'Вітальня', x: 48, y: 44, w: 296, h: 244, labelY: 220 },
    { id: 'kitchen', label: 'Кухня', x: 358, y: 44, w: 254, h: 148, labelY: 127 },
    { id: 'bedroom', label: 'Спальня', x: 358, y: 206, w: 254, h: 256, labelY: 220 },
    { id: 'bathroom', label: 'Санвузол', x: 48, y: 302, w: 173, h: 160, labelY: 137 },
    { id: 'hall', label: 'Коридор', x: 235, y: 302, w: 109, h: 160, labelY: 109 },
  ];
  const pct = (value, size) => `${value / size * 100}%`;
  return (
    <div className="architect-plan" role="group" aria-label="Інтерактивний план квартири">
      <div className="architect-plan-heading"><span>ПЛАН КВАРТИРИ</span><span>Оберіть кімнату</span></div>
      <div className="architect-plan-stage">
        <img className="architect-plan-image" src="/assets/apartment-interior.svg" alt="" width="660" height="510" draggable={false} />
        {zones.map(zone => (
          <button
            key={zone.id}
            type="button"
            className={`architect-zone ${selected === zone.id ? 'is-selected' : ''}`}
            style={{left: pct(zone.x, 660), top: pct(zone.y, 510), width: pct(zone.w, 660), height: pct(zone.h, 510), '--label-y': pct(zone.labelY, zone.h)}}
            aria-label={`Обрати зону: ${zone.label}`}
            aria-pressed={selected === zone.id}
            onClick={() => onSelect(zone.id)}
          >
            <span className="architect-zone-label">{selected === zone.id && <Check size={13} aria-hidden="true"/>}{zone.label}</span>
          </button>
        ))}
      </div>
      <div className="architect-plan-caption"><span className="architect-plan-dot" /> <strong aria-live="polite">Обрано: {ROOMS[selected]?.name}</strong> <span className="architect-plan-note">Ілюстративний план</span></div>
    </div>
  );
}

const ZONE_EXTRAS = {
  living: ['upholstery','windows','balcony','loggia'],
  bedroom: ['wardrobe','cabinets','ironing','upholstery','windows','balcony','loggia'],
  kitchen: ['fridge','fridgeEmpty','oven','microwave','cabinets','dishes','windows'],
  bathroom: ['additionalBath','cabinets'],
  hall: ['wardrobe','cabinets'],
};
const BATH_EXTRA = {id:'additionalBath',name:'Додатковий санвузол',unit:'шт.',price:EXTRA_BATH_PRICE};

function ExtraControl({item, count, change, zone = false}) {
  return <div className={`extra-item ${zone?'zone-extra-item':''} ${count>0?'extra-selected':''}`}>
    <div><strong>{item.name}</strong><small>{item.price===null?'За оцінкою':`${money(item.price)} / ${item.unit}`}{count>0&&item.price!==null&&<b className="extra-line-total"> · {money(item.price*count)}</b>}</small></div>
    <div className="extra-counter"><button type="button" disabled={count===0} aria-label={`Зменшити: ${item.name}`} onClick={()=>change(item.id,-1)}><Minus size={15}/></button><strong aria-live="polite">{count}</strong><button type="button" disabled={item.id==='additionalBath'&&count>=3} aria-label={`Додати: ${item.name}`} onClick={()=>change(item.id,1)}><Plus size={15}/></button></div>
  </div>;
}

function QuoteSummary({calc, compact = false}) {
  const q = calculateQuote(calc);
  const amount = q.estimatedTotal;
  return <div className={`quote-summary ${compact?'quote-compact':''}`} aria-live="polite">
    <div className="quote-kicker">{q.needsAgreement?'ПОПЕРЕДНІЙ ПІДСУМОК':'ЗАГАЛЬНА ВАРТІСТЬ'}</div>
    <div className="quote-main">{amount===null?'За оцінкою':money(amount)}{q.unpriced&&amount!==null&&<span className="quote-unpriced"> + за оцінкою</span>}<small>{q.subscription?(q.lines.length?'пакет на місяць + обрані роботи за одне виконання':'за місяць'):q.base===null?'основний тариф уточнюється':'за візит'}</small></div>
    <div className="quote-lines"><div><span>Основний тариф</span><strong>{q.base===null?'За оцінкою':money(q.base)}</strong></div>
    <div><span>Додаткові роботи</span><strong>{money(q.extrasTotal)}{q.unpriced?' + за оцінкою':''}</strong></div>
    {!compact && q.lines.map(x=><div className="quote-detail" key={x.id}><span>{x.name} × {x.quantity}</span><strong>{x.subtotal===null?'За оцінкою':money(x.subtotal)}</strong></div>)}
    </div>
    {q.subscription && <p className="quote-hint">У підписці + 3 додаткові послуги. {q.lines.length?'Показано суму пакета та вибраних робіт за одне виконання без урахування включених послуг. Остаточну доплату й частоту робіт підтвердить менеджер.':'Перелік та умови використання погоджуємо з менеджером.'}</p>}
    {q.base===null && <p className="quote-hint">Основний тариф визначить менеджер. Відомі додаткові роботи: {money(q.extrasTotal)}.</p>}
    {q.unpriced && <p className="quote-hint">Хімчистка оцінюється окремо за фото та матеріалом і не включена в числовий підсумок.</p>}
  </div>;
}

function Calculator() {
  const { calc, setCalc, openModal } = useApp();
  const [stage, setStage] = useState(0);
  const [selected, setSelected] = useState('living');
  const [extraView, setExtraView] = useState('rooms');
  const workspaceRef = useRef(null);
  const counts = calc.extras;
  const quote = calculateQuote(calc);
  const zoneExtras = ZONE_EXTRAS[selected].map(id => id === 'additionalBath' ? BATH_EXTRA : EXTRAS.find(x => x.id === id)).filter(Boolean);
  const getCount = id => id === 'additionalBath' ? Math.max(0, calc.baths - 1) : (counts[id] || 0);
  const changeExtra = (id, delta) => setCalc(prev => id === 'additionalBath'
    ? {...prev, baths: Math.min(4, Math.max(1, prev.baths + delta))}
    : {...prev, extras: {...prev.extras, [id]: Math.max(0, (prev.extras[id] || 0) + delta)}});
  const updateCalc = (field, value) => setCalc(prev => ({...prev, [field]: value}));
  const navigateStep = next => {
    setStage(next);
    requestAnimationFrame(() => workspaceRef.current?.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'}));
  };
  const changeView = view => setExtraView(view);
  const amount = quote.estimatedTotal === null ? 'За оцінкою' : `${money(quote.estimatedTotal)}${quote.unpriced ? ' + за оцінкою' : ''}`;
  const chosenCount = quote.lines.reduce((sum, x) => sum + x.quantity, 0);
  const renderExtra = item => <ExtraControl key={item.id} item={item} count={getCount(item.id)} change={changeExtra} zone/>;

  return (
    <>
      <section className="calculator-opening">
        <div className="wrap">
          <Eyebrow>Підтримувальне прибирання / Ваш план</Eyebrow>
          <h1>Створіть свій <em>план чистоти.</em></h1>
          <p>Три прості кроки: параметри оселі, додаткові послуги та підсумок.</p>
          <div className="steps-line wizard-steps" aria-label="Кроки оформлення">
            {['Параметри', 'Додаткові послуги', 'Підсумок'].map((step, i) => <button type="button" key={step} aria-current={stage === i ? 'step' : undefined} className={stage === i ? 'current' : stage > i ? 'passed' : ''} onClick={() => navigateStep(i)}><span>{stage > i ? <Check size={15}/> : String(i + 1).padStart(2, '0')}</span>{step}</button>)}
          </div>
        </div>
      </section>
      <section className="calculator-body wizard-body">
        <div className="wrap wizard-wrap" ref={workspaceRef}>
          <div className="wizard-shell">
            {stage === 0 && <div className="wizard-content" key="parameters">
              <div className="wizard-heading"><span>01 / ПАРАМЕТРИ ОСЕЛІ</span><h2>Розкажіть про свою оселю.</h2><p>Оберіть площу, кількість приміщень та зручний графік прибирання.</p></div>
              <div className="wizard-parameters">
                <section className="wizard-parameter-panel"><h3>Ваша квартира</h3>
                  <label className="wizard-area"><span>Площа</span><strong>{calc.area} м²</strong><input type="range" min="20" max="250" step="1" value={calc.area} onChange={e => updateCalc('area', Number(e.target.value))}/><small>20 м²</small><small>250 м²</small></label>
                  <div className="wizard-number"><span>Кількість кімнат</span><div className="extra-counter"><button type="button" disabled={calc.rooms<=1} aria-label="Менше кімнат" onClick={()=>updateCalc('rooms',Math.max(1,calc.rooms-1))}><Minus size={16}/></button><strong>{calc.rooms}</strong><button type="button" disabled={calc.rooms>=8} aria-label="Більше кімнат" onClick={()=>updateCalc('rooms',Math.min(8,calc.rooms+1))}><Plus size={16}/></button></div></div>
                  <div className="wizard-number"><span>Санвузли</span><div className="extra-counter"><button type="button" disabled={calc.baths<=1} aria-label="Менше санвузлів" onClick={()=>updateCalc('baths',Math.max(1,calc.baths-1))}><Minus size={16}/></button><strong>{calc.baths}</strong><button type="button" disabled={calc.baths>=4} aria-label="Більше санвузлів" onClick={()=>updateCalc('baths',Math.min(4,calc.baths+1))}><Plus size={16}/></button></div></div>
                  <p className="wizard-note">Тариф залежить від кількості кімнат. Один санвузол враховано в базовій оцінці, кожен наступний — 500 грн за прибирання.</p>
                </section>
                <section className="wizard-tariff-panel"><h3>Формат прибирання</h3><div className="frequency-options priced-frequency">
                  {TARIFFS.map(t => <button type="button" key={t.id} aria-pressed={calc.frequency===t.label} className={calc.frequency===t.label?'current':''} onClick={()=>updateCalc('frequency',t.label)}><span>{t.label}</span><small>{t.prices[calc.rooms-1]===undefined?'За запитом':money(t.prices[calc.rooms-1])}{t.visits>1 && t.prices[calc.rooms-1]!==undefined?' / міс.':''}</small></button>)}
                </div><p className="wizard-note">Підписка включає 3 додаткові послуги. Умови використання уточнюємо з менеджером.</p></section>
              </div>
            </div>}
            {stage === 1 && <div className="wizard-content" key="extras">
              <div className="wizard-heading"><span>02 / ДОДАТКОВІ ПОСЛУГИ</span><h2>Доповніть свій план.</h2><p>Оберіть лише потрібні роботи. Усі зміни зберігаються при перемиканні між кімнатами та списком.</p></div>
              <div className="wizard-view-switch" role="group" aria-label="Спосіб вибору додаткових послуг">
                <button type="button" aria-pressed={extraView==='rooms'} onClick={()=>changeView('rooms')}><House size={19}/><span>За кімнатами</span>{extraView==='rooms'&&<Check size={16}/>}</button>
                <button type="button" aria-pressed={extraView==='all'} onClick={()=>changeView('all')}><Layers3 size={19}/><span>Усі додаткові послуги</span>{extraView==='all'&&<Check size={16}/>}</button>
              </div>
              {extraView === 'rooms' ? <div className="wizard-room-layout">
                <div className="wizard-room-plan"><div className="aside-plan"><ApartmentPlan selected={selected} onSelect={setSelected}/><div className="room-chip-row">{Object.entries(ROOMS).map(([id, room])=><button key={id} type="button" aria-pressed={selected===id} className={selected===id?'current':''} onClick={()=>setSelected(id)}>{selected===id&&<Check size={12}/>} {room.short}</button>)}</div></div>
                  <details className="wizard-included"><summary>Що входить у прибирання цієї зони?</summary><div>{ROOMS[selected].work.map(item=><p key={item}><Check size={14}/>{item}</p>)}<p className="wizard-note">Загальні роботи виконуються в кожному приміщенні.</p></div></details>
                </div>
                <section className="wizard-extra-panel" aria-label={`Додаткові послуги: ${ROOMS[selected].name}`}>
                  <div className="wizard-zone-heading"><div><span>ОБРАНА ЗОНА</span><h3>{ROOMS[selected].name}</h3></div><CheckCircle2 size={24}/></div>
                  <div className="wizard-extra-list">{zoneExtras.map(renderExtra)}</div>
                </section>
              </div> : <section className="wizard-extra-panel wizard-all-panel" aria-label="Усі додаткові послуги"><div className="wizard-zone-heading"><div><span>ПОВНИЙ ПЕРЕЛІК</span><h3>Усі послуги</h3></div><Layers3 size={24}/></div><div className="wizard-extra-list wizard-all-list">{[BATH_EXTRA,...EXTRAS].map(renderExtra)}</div></section>}
              <p className="wizard-note wizard-extra-note">Кількість послуг вказана за одне виконання. Додаткові санвузли синхронізовано з параметрами оселі.</p>
            </div>}
            {stage === 2 && <div className="wizard-content" key="summary">
              <div className="wizard-heading"><span>03 / ПІДСУМОК</span><h2>Ваш план готовий.</h2><p>Перевірте параметри й вартість перед надсиланням заявки.</p></div>
              <div className="wizard-final-layout">
                <section className="wizard-final-details"><h3>Параметри замовлення</h3><dl><div><dt>Площа</dt><dd>{calc.area} м²</dd></div><div><dt>Кімнати</dt><dd>{calc.rooms}</dd></div><div><dt>Санвузли</dt><dd>{calc.baths}</dd></div><div><dt>Формат</dt><dd>{calc.frequency}</dd></div></dl><button type="button" className="wizard-edit" onClick={()=>navigateStep(0)}>Змінити параметри <ArrowRight size={16}/></button><button type="button" className="wizard-edit" onClick={()=>navigateStep(1)}>Змінити додаткові послуги <ArrowRight size={16}/></button></section>
                <section className="wizard-final-price"><QuoteSummary calc={calc}/><button type="button" className="plan-booking booking-action" onClick={()=>openModal()}><span>Залишити заявку<small>Надіслати мій план</small></span><span className="booking-arrow"><ArrowUpRight size={22}/></span></button></section>
              </div>
            </div>}
            <div className={`wizard-footer ${stage===2?'wizard-footer-final':''}`}>
              {stage>0 && <button type="button" className="wizard-back" onClick={()=>navigateStep(stage-1)}><ArrowLeft size={17}/> Назад</button>}
              {stage<2 && <><div className="wizard-live-total" aria-live="polite"><span>{quote.needsAgreement?'Попередня вартість':'Поточна вартість'}{quote.subscription?' / міс.':''}</span><strong>{amount}</strong>{chosenCount>0&&<small>Додаткові роботи: {money(quote.extrasTotal)}{quote.unpriced?' + за оцінкою':''}{quote.subscription?' · за одне виконання':''}</small>}</div><button type="button" className="wizard-next" onClick={()=>navigateStep(stage+1)}>{stage===0?'Обрати додаткові послуги':'Переглянути підсумок'}<ArrowRight size={19}/></button></>}
            </div>
          </div>
        </div>
      </section>
      <section className="small-endnote"><div className="wrap"><span>CHYSTETYKA / ПРОЗОРО Й ЗРОЗУМІЛО</span><p>Розрахунок за опублікованими тарифами підтримувального прибирання. Умови підписки й роботи без фіксованої ціни уточнюємо окремо.</p></div></section>
    </>
  );
}

function Contacts() {
  const { openModal } = useApp();
  return (
    <>
      <section className="contacts-hero">
        <div className="wrap contacts-layout">
          <Fade>
            <Eyebrow light>Контакти / Київ</Eyebrow>
            <h1>Розпочнімо<br /><em>з розмови.</em></h1>
            <p>Розкажіть про свою оселю — допоможемо підібрати формат прибирання й узгодити деталі.</p>
            <button className="pill-button" onClick={() => openModal()}>Залишити звернення <ArrowUpRight size={18} /></button>
          </Fade>
          <Fade delay={100}><div className="contacts-art"><Orbit /><Brand white /><p>CHYSTETYKA<br />де чистота стає естетикою</p></div></Fade>
        </div>
      </section>
      <section className="section-space">
        <div className="wrap contact-how">
          <Eyebrow>Як усе відбувається</Eyebrow>
          <h2 className="display-heading">П’ять кроків<br /><em>до легкості.</em></h2>
          <div>{[['01', 'Заявка', 'Ви описуєте оселю й побажання.'], ['02', 'Погодження', 'Уточнюємо обсяг, дату й ціну.'], ['03', 'Прибирання', 'Клінер або майстер приїжджає зі своїми засобами.'], ['04', 'Приймання', 'Перевіряєте результат разом із фахівцем.'], ['05', 'Оплата', 'Оплачуєте після прийняття.']].map((step) => <div className="contact-step" key={step[0]}><span>{step[0]}</span><h3>{step[1]}</h3><p>{step[2]}</p></div>)}</div>
        </div>
      </section>
      <FaqBlock />
    </>
  );
}

function RequestModal() {
  const { modal, setModal, calc, pathname } = useApp();
  const [mode, setMode] = useState('callback');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle');
  const [countdown, setCountdown] = useState(180);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('lock-body', modal);
    return () => document.body.classList.remove('lock-body');
  }, [modal]);

  useEffect(() => {
    if (status !== 'accepted' || countdown <= 0) return;
    const timer = setInterval(() => setCountdown((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [status, countdown]);

  useEffect(() => {
    if (!modal) {
      setError('');
      setStatus('idle');
      setCountdown(180);
      setCopied(false);
    }
  }, [modal]);

  useEffect(() => {
    if (!modal) return;
    const closeOnEsc = (e) => { if (e.key === 'Escape') setModal(false); };
    window.addEventListener('keydown', closeOnEsc);
    return () => window.removeEventListener('keydown', closeOnEsc);
  }, [modal, setModal]);

  if (!modal) return null;

  const quote = calculateQuote(calc);
  const isPlan = pathname === '/kalkuliator';
  const service = NAV.find(([path])=>path===pathname)?.[1] || 'Загальне звернення';
  const estimateText = quote.estimatedTotal===null ? `Основний тариф за оцінкою; додаткові роботи: ${money(quote.extrasTotal)}${quote.unpriced?' + за оцінкою':''}` : `${quote.needsAgreement?'Попередньо: ':''}${money(quote.estimatedTotal)}${quote.unpriced?' + за оцінкою':''} (${quote.subscription?(quote.lines.length?'місячний пакет + додаткові роботи за одне виконання, до врахування включених послуг':'за місяць'):'за візит'})`;
  const planText = `Площа: ${calc.area} м²\nКімнат: ${calc.rooms}\nСанвузлів: ${calc.baths}\nЧастота: ${calc.frequency}\nДодатково: ${quote.lines.map(x=>`${x.name} × ${x.quantity}`).join(', ')||'немає'}\nКошторис: ${estimateText}${quote.subscription?'\nПідписка: + 3 додаткові послуги; умови погоджуються.':''}`;
  const message = `CHYSTETYKA — нова заявка\nІм'я: ${name}\nТелефон: ${phone}\nПослуга: ${isPlan?'Підтримувальне прибирання':service}\n${isPlan?planText+'\n':''}Коментар: ${comment||'немає'}\nПрошу узгодити дату й умови.`;
  const manager = (import.meta.env.VITE_TELEGRAM_MANAGER || '').replace(/^@/, '').trim();

  const valid = () => {
    if (!name.trim() || !/^[+\d\s()\-]{9,22}$/.test(phone.trim())) {
      setError('Вкажіть своє ім’я та коректний номер телефону.');
      return false;
    }
    if (!consent) {
      setError('Будь ласка, підтвердьте згоду на обробку контактних даних.');
      return false;
    }
    setError('');
    return true;
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid()) return;

    if (mode === 'telegram') {
      try {
        await navigator.clipboard.writeText(message);
        setCopied(true);
      } catch {
        setCopied(false);
      }
      if (manager) {
        window.open(`https://t.me/${encodeURIComponent(manager)}`, '_blank', 'noopener,noreferrer');
        setStatus('telegram-ready');
      } else {
        setError('Контакт Telegram-менеджера ще не додано. Скопіюйте текст заявки та надішліть його вручну після підключення контакту.');
      }
      return;
    }

    const endpoint = import.meta.env.VITE_LEAD_ENDPOINT;
    if (!endpoint) {
      setError('Зворотний дзвінок поки недоступний: канал отримання заявок ще не підключений.');
      return;
    }

    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), comment, service: isPlan ? "Підтримувальне прибирання" : service, calc: isPlan ? calc : null, estimate: isPlan ? quote : null }),
      });
      if (!response.ok) throw new Error('Помилка сервера');
      const data = await response.json();
      if (data.accepted !== true) throw new Error('Немає підтвердження');
      setCountdown(180);
      setStatus('accepted');
    } catch {
      setStatus('idle');
      setError('Не вдалося підтвердити отримання заявки. Спробуйте пізніше.');
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setError('Не вдалося скопіювати. Перевірте дозволи браузера.');
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(false); }}>
      <div className="request-modal" role="dialog" aria-modal="true" aria-labelledby="request-title">
        <div className="request-head"><Eyebrow>Ваш персональний запит</Eyebrow><button aria-label="Закрити форму" onClick={() => setModal(false)}><X /></button></div>
        <h2 id="request-title">Залиште <em>турботи нам.</em></h2>
        <p className="request-intro">Оберіть спосіб зв’язку. {isPlan?'Ваш план і кошторис уже в заявці.':'Опишіть ваші побажання.'}</p>
        <div className="request-summary">{isPlan?<>{calc.area} м² <span>·</span> {calc.rooms} кімн. <span>·</span> {calc.frequency}<br/><strong>{estimateText}</strong></>:service}</div>
        <div className="request-modes">
          <button className={mode === 'callback' ? 'selected' : ''} onClick={() => { setMode('callback'); setError(''); }}><Phone size={16} /> Передзвоніть мені</button>
          <button className={mode === 'telegram' ? 'selected' : ''} onClick={() => { setMode('telegram'); setError(''); }}><Send size={16} /> Telegram</button>
        </div>

        {status === 'accepted' ? (
          <div className="success-timer"><CheckCircle2 size={32} /><h3>Заявку отримано</h3><p>Орієнтовний час очікування дзвінка</p><strong>{String(Math.floor(countdown / 60)).padStart(2, '0')}:{String(countdown % 60).padStart(2, '0')}</strong><small>Це орієнтир, а не гарантія часу дзвінка.</small></div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label>Ваше ім’я<input required autoComplete="name" maxLength={90} value={name} onChange={(e) => setName(e.target.value)} placeholder="Як до вас звертатися" /></label>
            <label>Номер телефону<input required type="tel" autoComplete="tel" maxLength={22} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+380 XX XXX XX XX" /></label>
            <label>Коментар<textarea rows={2} maxLength={600} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Район Києва, бажана дата, побажання" /></label>
            <label className="agree"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>Погоджуюся на обробку контактних даних для відповіді на мою заявку.</span></label>
            {error && <p className="request-error" role="alert">{error}</p>}
            <button disabled={status === 'sending'} className="pill-button request-submit" type="submit">{mode === 'callback' ? 'Замовити дзвінок' : 'Перейти до Telegram'} <ArrowUpRight size={17} /></button>
          </form>
        )}

        {mode === 'telegram' && (
          <div className="telegram-instructions">
            {manager ? 'Текст заявки копіюється до буфера. Вставте його в чат менеджера та надішліть.' : 'Акаунт менеджера ще не підключений. Ви можете скопіювати заявку, але автоматичного надсилання поки немає.'}
            <button onClick={copyText}><Copy size={14} /> {copied ? 'Текст скопійовано' : 'Скопіювати текст заявки'}</button>
          </div>
        )}
        <p className="request-footer">Умови замовлення підтверджує менеджер. Дані не надсилаються без вашої дії.</p>
      </div>
    </div>
  );
}

function App() {
  const [pathname, setPathname] = useState(window.location.pathname.replace(/\/$/, '') || '/');
  const [modal, setModal] = useState(false);
  const [calc, setCalc] = useState({ area: 55, rooms: 2, baths: 1, frequency: 'Разово', extras: {} });

  useEffect(() => {
    const handler = () => setPathname(window.location.pathname.replace(/\/$/, '') || '/');
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  useEffect(() => {
    const titles = {
      '/': 'Головна',
      '/poslugy': 'Послуги',
      '/pidtrymuvalne-prybyrannia': 'Підтримувальне прибирання',
      '/khimchystka-miakykh-mebliv': 'Хімчистка м’яких меблів',
      '/pidpyska': 'Підписка',
      '/kalkuliator': 'Створити план',
      '/pro-nas': 'Про нас',
      '/kontakty': 'Контакти',
    };
    document.title = `${titles[pathname] || 'Сторінка'} — CHYSTETYKA | Київ`;
  }, [pathname]);

  const pages = {
    '/': <Home />,
    '/poslugy': <Services />,
    '/pidtrymuvalne-prybyrannia': <Support />,
    '/khimchystka-miakykh-mebliv': <Upholstery />,
    '/pidpyska': <Subscription />,
    '/kalkuliator': <Calculator />,
    '/pro-nas': <About />,
    '/kontakty': <Contacts />,
  };

  return (
    <AppContext.Provider value={{ pathname, modal, setModal, calc, setCalc, openModal: () => setModal(true) }}>
      <Header />
      <main key={pathname}>{pages[pathname] || <section className="not-found wrap"><h1>Сторінку не знайдено.</h1><NavLink to="/">На головну <ArrowRight size={17} /></NavLink></section>}</main>
      <Footer />
      <RequestModal />
    </AppContext.Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
