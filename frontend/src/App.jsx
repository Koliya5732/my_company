import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Outlet,
  Navigate,
  Link,
} from 'react-router-dom'

import Moderation from './Moderation.jsx'

import {
  HomePage,
  NewsPage,
  ManagementPage,
  AboutPage,
  ContactsPage,
  CountryPage,
  ServicesPage,
  PracticePage,
  NotFoundPage,
} from './SitePages.jsx'

import './site.css'

function SiteLayout() {
  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="site-logo">
            MY <span>COMPANY</span>
          </Link>

          <nav className="site-nav">
            <NavLink to="/" end>Главная</NavLink>
            <NavLink to="/news">Новости</NavLink>
            <NavLink to="/management">Руководство</NavLink>
            <NavLink to="/about">О компании</NavLink>
            <NavLink to="/services">Услуги</NavLink>
            <NavLink to="/contacts">Контакты</NavLink>
          </nav>

          <Link to="/moderation" className="moderation-link">
            Модерация
          </Link>
        </div>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div>
          <strong>MY COMPANY</strong>
          <p>Современные цифровые решения для бизнеса.</p>
        </div>

        <div>
          <p>Контакты: contact@mycompany.example</p>
          <p>© 2026 My Company</p>
        </div>
      </footer>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/moderation" element={<Moderation />} />

        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/management" element={<ManagementPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/contacts/:country" element={<CountryPage />} />
          <Route path="/contact" element={<Navigate to="/contacts" replace />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}