
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

// Загрузка данных из Django API с поиском и пагинацией.
function usePaginatedApiList(endpoint, page, search) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [totalCount, setTotalCount] = useState(0)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        setLoading(true)
        setError('')

        const params = new URLSearchParams()
        params.set('page', String(page))

        if (search.trim()) {
          params.set('search', search.trim())
        }

        const response = await fetch(
          `${endpoint}?${params.toString()}`,
          {
            headers: { Accept: 'application/json' },
          }
        )

        if (!response.ok) {
          throw new Error(`Ошибка сервера: ${response.status}`)
        }

        const data = await response.json()

        const results = Array.isArray(data)
          ? data
          : data.results || []

        if (active) {
          setItems(results)
          setTotalCount(
            Array.isArray(data)
              ? data.length
              : Number(data.count ?? results.length)
          )
        }
      } catch (err) {
        if (active) {
          setError(err.message)
          setItems([])
          setTotalCount(0)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      active = false
    }
  }, [endpoint, page, search])

  return { items, loading, error, totalCount }
}

function PageIntro({ title, children }) {
  return (
    <section className="page-intro">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </section>
  )
}

function ApiStatus({ loading, error }) {
  if (loading) {
    return <p className="api-message">Загрузка данных...</p>
  }

  if (error) {
    return <p className="api-error">Не удалось загрузить данные: {error}</p>
  }

  return null
}

// Общая пагинация для списков.
function Pagination({ page, totalPages, onPageChange, label }) {
  if (totalPages <= 1) return null

  return (
    <nav className="service-pagination" aria-label={label}>
      <button
        type="button"
        className="pagination-button"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        Назад
      </button>

      {Array.from(
        { length: totalPages },
        (_, index) => index + 1
      ).map(pageNumber => (
        <button
          type="button"
          key={pageNumber}
          className={`pagination-button ${
            page === pageNumber ? 'active' : ''
          }`}
          aria-current={page === pageNumber ? 'page' : undefined}
          onClick={() => onPageChange(pageNumber)}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        className="pagination-button"
        disabled={page === totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Далее
      </button>
    </nav>
  )
}

export function HomePage() {
  return (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <span className="eyebrow">MY COMPANY</span>

          <h1>Добро пожаловать в My Company!</h1>

          <p>
            Мы — современная компания, которая стремится
            к развитию, качественной работе и созданию
            новых возможностей.
          </p>

          <p>
            Наша команда работает над проектами,
            помогает клиентам и разрабатывает
            современные решения.
          </p>

          <Link to="/about" className="primary-button">
            О нашей компании
          </Link>
        </div>

        <img
          src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000"
          alt="Современный офис компании"
        />
      </section>

      <section className="section-block">
        <h2>Наши основные направления</h2>

        <div className="feature-grid">
          <Link to="/news" className="feature-card">
            <span>01</span>
            <h3>Новости</h3>
            <p>Последние события, достижения и обновления компании.</p>
          </Link>

          <Link to="/management" className="feature-card">
            <span>02</span>
            <h3>Руководство</h3>
            <p>Познакомьтесь с командой управления компании.</p>
          </Link>

          <Link to="/about" className="feature-card">
            <span>03</span>
            <h3>О компании</h3>
            <p>История, цели и основные направления деятельности.</p>
          </Link>

          <Link to="/contacts" className="feature-card">
            <span>04</span>
            <h3>Контакты</h3>
            <p>Наши контактные данные и представительства.</p>
          </Link>

          <Link to="/services" className="feature-card">
            <span>05</span>
            <h3>Услуги</h3>
            <p>Консультации, разработка проектов и поддержка клиентов.</p>
          </Link>
        </div>
      </section>
    </>
  )
}

export function NewsPage() {
  const news = [
    {
      date: '20 ноября 2026',
      title: 'Новые возможности развития',
      text: 'Компания продолжает развивать свои направления и работать над новыми проектами.',
    },
    {
      date: '15 ноября 2026',
      title: 'Обновление нашей деятельности',
      text: 'Мы продолжаем совершенствовать рабочие процессы и улучшать качество предоставляемых услуг.',
    },
    {
      date: '5 ноября 2026',
      title: 'Планы на будущее',
      text: 'Наша компания ставит перед собой новые цели и планирует дальнейшее развитие.',
    },
  ]

  return (
    <>
      <PageIntro title="Новости компании">
        Здесь вы можете ознакомиться с последними событиями,
        обновлениями и достижениями нашей компании.
      </PageIntro>

      <div className="news-list">
        {news.map(item => (
          <article className="news-item" key={item.title}>
            <div className="news-date">{item.date}</div>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </>
  )
}

// Руководство: поиск сотрудников и пагинация.
export function ManagementPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { items, loading, error, totalCount } =
    usePaginatedApiList('/api/employees/', page, search)

  const totalPages = Math.max(1, Math.ceil(totalCount / 24))

  function handleSearch(value) {
    setSearch(value)
    setPage(1)
  }

  return (
    <>
      <PageIntro title="Руководство компании">
        Наша команда управления отвечает за развитие компании,
        организацию работы и достижение поставленных целей.
      </PageIntro>

      <div className="catalog-toolbar">
        <input
          type="search"
          className="catalog-search"
          placeholder="Поиск сотрудников по имени, фамилии или должности..."
          value={search}
          onChange={event => handleSearch(event.target.value)}
        />

        <span>Найдено сотрудников: {totalCount}</span>
      </div>

      <ApiStatus loading={loading} error={error} />

      {!loading && !error && (
        <>
          <div className="management-grid">
            {items.map(employee => {
              const fullName = `${employee.first_name} ${employee.last_name}`

              return (
                <article className="manager-card" key={employee.id}>
                  <div className="manager-avatar">
                    {employee.first_name?.[0]}
                    {employee.last_name?.[0]}
                  </div>

                  <h2>{fullName}</h2>

                  <div className="manager-position">
                    {employee.position}
                  </div>
                </article>
              )
            })}

            {items.length === 0 && (
              <p>Сотрудники не найдены.</p>
            )}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            label="Страницы сотрудников"
          />
        </>
      )}
    </>
  )
}

export function AboutPage() {
  return (
    <>
      <PageIntro title="О нашей компании" />

      <section className="about-section">
        <h2>Кто мы?</h2>

        <p>
          My Company — современная компания, ориентированная
          на развитие, качество работы и достижение результатов.
        </p>

        <p>
          Мы стремимся создавать эффективные решения,
          поддерживать профессиональные отношения
          и постоянно совершенствовать свою деятельность.
        </p>
      </section>

      <section className="about-section">
        <h2>Наша миссия</h2>

        <p>
          Наша главная задача — предоставлять качественные услуги,
          развивать новые идеи и создавать долгосрочные отношения
          с клиентами и партнёрами.
        </p>
      </section>

      <section className="about-section">
        <h2>Наши ценности</h2>

        <div className="values-grid">
          <article className="value-card">
            <h3>Качество</h3>
            <p>Мы уделяем внимание качеству каждого результата.</p>
          </article>

          <article className="value-card">
            <h3>Развитие</h3>
            <p>Мы стремимся к постоянному совершенствованию.</p>
          </article>

          <article className="value-card">
            <h3>Ответственность</h3>
            <p>Мы серьёзно относимся к своей работе.</p>
          </article>
        </div>
      </section>
    </>
  )
}

// Услуги: поиск по названию и описанию, пагинация.
export function ServicesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')

  const { items, loading, error, totalCount } =
    usePaginatedApiList('/api/services/', page, search)

  const totalPages = Math.max(1, Math.ceil(totalCount / 24))

  function handleSearch(value) {
    setSearch(value)
    setPage(1)
  }

  return (
    <>
      <PageIntro title="Наши услуги">
        My Company предлагает решения для развития бизнеса,
        реализации проектов и поддержки клиентов.
      </PageIntro>

      <div className="catalog-toolbar">
        <input
          type="search"
          className="catalog-search"
          placeholder="Поиск услуг по названию или описанию..."
          value={search}
          onChange={event => handleSearch(event.target.value)}
        />

        <span>Найдено услуг: {totalCount}</span>
      </div>

      <ApiStatus loading={loading} error={error} />

      {!loading && !error && (
        <>
          <div className="services-count">
            Всего услуг: {totalCount}. Страница {page} из {totalPages}.
          </div>

          <div className="services-grid">
            {items.map(service => (
              <article className="service-card" key={service.id}>
                {service.image ? (
                  <img
                    src={service.image}
                    alt={service.title}
                    className="service-image"
                  />
                ) : (
                  <div className="service-image-placeholder">
                    MY COMPANY
                  </div>
                )}

                <div className="service-info">
                  <h2>{service.title}</h2>
                  <p>{service.description}</p>
                </div>
              </article>
            ))}

            {items.length === 0 && (
              <p>Услуги не найдены.</p>
            )}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            label="Страницы услуг"
          />
        </>
      )}

      <section className="service-contact">
        <h2>Заинтересованы в сотрудничестве?</h2>
        <p>Свяжитесь с нами, чтобы обсудить ваши задачи.</p>
        <Link to="/contacts" className="primary-button">
          Наши контакты
        </Link>
      </section>
    </>
  )
}

export function ContactsPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: '',
  })

  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value,
    }))

    setErrors(previous => ({
      ...previous,
      [name]: '',
    }))

    setSuccess(false)
  }

  function handleSubmit(event) {
    event.preventDefault()

    const newErrors = {}

    if (form.name.trim().length < 2) {
      newErrors.name = 'Введите имя длиной минимум 2 символа.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Введите корректный адрес электронной почты.'
    }

    if (form.message.trim().length < 10) {
      newErrors.message = 'Сообщение должно содержать минимум 10 символов.'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      setSuccess(true)
      setForm({ name: '', email: '', message: '' })
    }
  }

  return (
    <>
      <PageIntro title="Контакты">
        Свяжитесь с нами, если у вас есть вопросы,
        предложения или желание сотрудничать.
      </PageIntro>

      <div className="contacts-grid">
        <article className="contact-card">
          <h2>Электронная почта</h2>
          <p>contact@mycompany.example</p>
        </article>

        <article className="contact-card">
          <h2>Телефон</h2>
          <p>+34 000 000 000</p>
        </article>

        <article className="contact-card">
          <h2>Адрес</h2>
          <p>Испания</p>
        </article>

        <article className="contact-card">
          <h2>Рабочее время</h2>
          <p>Понедельник — Пятница</p>
          <p>09:00 — 18:00</p>
        </article>
      </div>

      <section className="country-section">
        <h2>Наши представительства</h2>
        <p>Выберите страну, чтобы посмотреть контактную информацию.</p>

        <div className="country-links">
          <Link to="/contacts/france">Франция</Link>
          <Link to="/contacts/ukraine">Украина</Link>
          <Link to="/contacts/austria">Австрия</Link>
        </div>
      </section>

      <section className="contact-form-section">
        <h2>Форма обратной связи</h2>
        <p>Заполните поля. Перед подтверждением данные будут проверены.</p>

        <form className="contact-form" onSubmit={handleSubmit} noValidate>
          <label>
            Ваше имя
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              minLength="2"
              required
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </label>

          <label>
            Электронная почта
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>

          <label>
            Сообщение
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              minLength="10"
              rows="5"
              required
            />
            {errors.message && (
              <span className="field-error">{errors.message}</span>
            )}
          </label>

          <button type="submit" className="primary-button">
            Проверить данные
          </button>

          {success && (
            <p className="form-success">
              Данные заполнены правильно. Проверка формы пройдена.
            </p>
          )}
        </form>
      </section>
    </>
  )
}

const countries = {
  france: {
    title: 'Франция',
    city: 'Париж',
    address: 'Центральный офис, Париж',
    phone: '+33 1 00 00 00 00',
    email: 'france@mycompany.example',
  },

  ukraine: {
    title: 'Украина',
    city: 'Киев',
    address: 'Центральный офис, Киев',
    phone: '+380 00 000 00 00',
    email: 'ukraine@mycompany.example',
  },

  austria: {
    title: 'Австрия',
    city: 'Вена',
    address: 'Центральный офис, Вена',
    phone: '+43 1 000 00 00',
    email: 'austria@mycompany.example',
  },
}

export function CountryPage() {
  const { country } = useParams()
  const information = countries[country?.toLowerCase()]

  if (!information) {
    return (
      <PageIntro title="Представительство не найдено">
        <Link to="/contacts">Вернуться к контактам</Link>
      </PageIntro>
    )
  }

  return (
    <>
      <PageIntro title={`Контакты: ${information.title}`}>
        Контактная информация нашего представительства
        в стране {information.title}.
      </PageIntro>

      <article className="country-card">
        <h2>Наш офис — {information.city}</h2>

        <p><strong>Страна:</strong> {information.title}</p>
        <p><strong>Город:</strong> {information.city}</p>
        <p><strong>Адрес:</strong> {information.address}</p>
        <p><strong>Телефон:</strong> {information.phone}</p>
        <p><strong>Email:</strong> {information.email}</p>
      </article>

      <Link to="/contacts" className="primary-button back-button">
        Вернуться к контактам
      </Link>
    </>
  )
}

export function PracticePage() {
  return (
    <>
      <PageIntro title="Наши проекты">
        Мы создаём современные цифровые решения для компаний.
      </PageIntro>

      <div className="values-grid">
        <article className="value-card">
          <h3>Корпоративные сайты</h3>
          <p>Создание сайтов для компаний.</p>
          <strong>850 €</strong>
        </article>

        <article className="value-card">
          <h3>Интернет-магазины</h3>
          <p>Разработка онлайн-магазинов.</p>
          <strong>1200 €</strong>
        </article>

        <article className="value-card">
          <h3>Системы учёта</h3>
          <p>Автоматизация работы предприятия.</p>
          <strong>650 €</strong>
        </article>
      </div>
    </>
  )
}

export function NotFoundPage() {
  return (
    <section className="not-found">
      <h1>404</h1>
      <p>Страница не найдена.</p>
      <Link to="/" className="primary-button">
        На главную
      </Link>
    </section>
  )
}
