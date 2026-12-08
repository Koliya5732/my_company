
import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, Briefcase, Folder, Users, User,
  MessageSquare, Plus, Search, Pencil, Trash2,
  LogOut, RefreshCw, X, ShieldCheck,
  CheckCircle2, AlertCircle, LockKeyhole
} from 'lucide-react'
import './App.css'

const ENTITIES = {
  services: {
    label: 'Услуги',
    singular: 'услугу',
    endpoint: '/api/services/',
    icon: Briefcase,
    fields: [
      { name: 'title', label: 'Название', type: 'text', required: true },
      { name: 'description', label: 'Описание', type: 'textarea', required: true },
      { name: 'image', label: 'Изображение', type: 'file' },
      { name: 'is_active', label: 'Активна', type: 'checkbox' },
    ],
    columns: [
      { key: 'title', label: 'Название' },
      { key: 'description', label: 'Описание' },
      { key: 'is_active', label: 'Статус' },
    ],
  },

  projects: {
    label: 'Проекты',
    singular: 'проект',
    endpoint: '/api/projects/',
    icon: Folder,
    fields: [
      { name: 'title', label: 'Название проекта', type: 'text', required: true },
      { name: 'description', label: 'Описание', type: 'textarea', required: true },
      { name: 'service', label: 'Услуга', type: 'select', source: 'services', required: true },
      { name: 'budget', label: 'Бюджет (€)', type: 'number', step: '0.01', required: true },
      { name: 'is_completed', label: 'Проект завершён', type: 'checkbox' },
    ],
    columns: [
      { key: 'title', label: 'Проект' },
      { key: 'service', label: 'Услуга' },
      { key: 'budget', label: 'Бюджет' },
      { key: 'is_completed', label: 'Статус' },
    ],
  },

  employees: {
    label: 'Сотрудники',
    singular: 'сотрудника',
    endpoint: '/api/employees/',
    icon: Users,
    fields: [
      { name: 'first_name', label: 'Имя', type: 'text', required: true },
      { name: 'last_name', label: 'Фамилия', type: 'text', required: true },
      { name: 'position', label: 'Должность', type: 'text', required: true },
      { name: 'email', label: 'Электронная почта', type: 'email', required: true },
      { name: 'hire_date', label: 'Дата приёма на работу', type: 'date', required: true },
      { name: 'is_active', label: 'Работает', type: 'checkbox' },
    ],
    columns: [
      { key: 'full_name', label: 'Сотрудник' },
      { key: 'position', label: 'Должность' },
      { key: 'email', label: 'Email' },
      { key: 'is_active', label: 'Статус' },
    ],
  },

  clients: {
    label: 'Клиенты',
    singular: 'клиента',
    endpoint: '/api/clients/',
    icon: User,
    fields: [
      { name: 'company_name', label: 'Название компании', type: 'text', required: true },
      { name: 'contact_name', label: 'Контактное лицо', type: 'text', required: true },
      { name: 'email', label: 'Электронная почта', type: 'email', required: true },
      { name: 'phone', label: 'Телефон', type: 'tel', required: true },
    ],
    columns: [
      { key: 'company_name', label: 'Компания' },
      { key: 'contact_name', label: 'Контактное лицо' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Телефон' },
    ],
  },

  reviews: {
    label: 'Отзывы',
    singular: 'отзыв',
    endpoint: '/api/reviews/',
    icon: MessageSquare,
    fields: [
      { name: 'client', label: 'Клиент', type: 'select', source: 'clients', required: true },
      { name: 'rating', label: 'Оценка от 1 до 5', type: 'number', min: '1', max: '5', required: true },
      { name: 'text', label: 'Текст отзыва', type: 'textarea', required: true },
      { name: 'is_published', label: 'Опубликован', type: 'checkbox' },
    ],
    columns: [
      { key: 'client', label: 'Клиент' },
      { key: 'rating', label: 'Оценка' },
      { key: 'text', label: 'Отзыв' },
      { key: 'is_published', label: 'Статус' },
    ],
  },
}

const EMPTY_DATA = {
  services: [],
  projects: [],
  employees: [],
  clients: [],
  reviews: [],
}

const EMPTY_COUNTS = {
  services: 0,
  projects: 0,
  employees: 0,
  clients: 0,
  reviews: 0,
}

function makeFormValues(entityKey, item, data) {
  const values = {}

  ENTITIES[entityKey].fields.forEach(field => {
    if (item) {
      values[field.name] =
        field.type === 'file' ? null : item[field.name] ?? ''
    } else if (field.type === 'checkbox') {
      values[field.name] = false
    } else if (field.type === 'select') {
      values[field.name] = data[field.source]?.[0]?.id ?? ''
    } else if (field.type === 'date') {
      values[field.name] = new Date().toISOString().slice(0, 10)
    } else if (field.name === 'rating') {
      values[field.name] = 5
    } else if (field.name === 'budget') {
      values[field.name] = '0'
    } else {
      values[field.name] = ''
    }
  })

  return values
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleDateString('ru-RU')
}

function App() {
  const [token, setToken] = useState(
    localStorage.getItem('company_token') || ''
  )
  const [username, setUsername] = useState(
    localStorage.getItem('company_username') || ''
  )
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loadingLogin, setLoadingLogin] = useState(false)

  // Первые страницы справочников используются в выпадающих списках.
  const [data, setData] = useState(EMPTY_DATA)
  const [entityCounts, setEntityCounts] = useState(EMPTY_COUNTS)

  // Данные выбранного раздела загружаются отдельно с поиском и пагинацией.
  const [rows, setRows] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loadingData, setLoadingData] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const [activeEntity, setActiveEntity] = useState('services')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formValues, setFormValues] = useState({})
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const authHeaders = {
    Authorization: `Token ${token}`,
  }

  // Загружает первые страницы справочников и общее количество записей.
  const loadData = useCallback(async () => {
    const entries = await Promise.all(
      Object.entries(ENTITIES).map(async ([key, entity]) => {
        const response = await fetch(entity.endpoint, {
          headers: authHeaders,
        })

        if (!response.ok) {
          throw new Error(`Не удалось загрузить: ${entity.label}`)
        }

        const json = await response.json()

        return [
          key,
          {
            rows: Array.isArray(json) ? json : json.results || [],
            count: Array.isArray(json)
              ? json.length
              : Number(json.count ?? 0),
          },
        ]
      })
    )

    const newData = { ...EMPTY_DATA }
    const newCounts = { ...EMPTY_COUNTS }

    entries.forEach(([key, result]) => {
      newData[key] = result.rows
      newCounts[key] = result.count
    })

    setData(newData)
    setEntityCounts(newCounts)
  }, [token])

  // Загружает записи активного раздела с серверным поиском и пагинацией.
  useEffect(() => {
    if (!token) return

    let active = true

    async function loadCurrentPage() {
      try {
        setLoadingData(true)
        setError('')

        const params = new URLSearchParams()
        params.set('page', String(page))

        if (search.trim()) {
          params.set('search', search.trim())
        }

        const endpoint = ENTITIES[activeEntity].endpoint
        const response = await fetch(`${endpoint}?${params.toString()}`, {
          headers: {
            Authorization: `Token ${token}`,
            Accept: 'application/json',
          },
        })

        if (!response.ok) {
          throw new Error(
            `Не удалось загрузить раздел: ${response.status}`
          )
        }

        const json = await response.json()
        const resultRows = Array.isArray(json)
          ? json
          : json.results || []

        const resultCount = Array.isArray(json)
          ? json.length
          : Number(json.count ?? resultRows.length)

        if (!active) return

        const lastPage = Math.max(1, Math.ceil(resultCount / 24))

        // Если после удаления последней записи страница стала пустой,
        // возвращаемся на предыдущую существующую страницу.
        if (page > lastPage) {
          setPage(lastPage)
          return
        }

        setRows(resultRows)
        setTotalCount(resultCount)
      } catch (err) {
        if (active) {
          setError(err.message)
          setRows([])
          setTotalCount(0)
        }
      } finally {
        if (active) {
          setLoadingData(false)
        }
      }
    }

    loadCurrentPage()

    return () => {
      active = false
    }
  }, [token, activeEntity, page, search, refreshKey])

  useEffect(() => {
    if (token) {
      loadData().catch(err => setError(err.message))
    }
  }, [token, loadData])

  async function handleLogin(event) {
    event.preventDefault()
    setLoginError('')
    setLoadingLogin(true)

    try {
      const response = await fetch('/api/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error('Неверный логин или пароль')
      }

      localStorage.setItem('company_token', result.token)
      localStorage.setItem('company_username', username)
      setToken(result.token)
      setPassword('')
    } catch (err) {
      setLoginError(err.message)
    } finally {
      setLoadingLogin(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('company_token')
    localStorage.removeItem('company_username')
    setToken('')
    setData(EMPTY_DATA)
    setEntityCounts(EMPTY_COUNTS)
    setRows([])
    setTotalCount(0)
    setPage(1)
    setSearch('')
    setError('')
    setNotice('')
  }

  function changeEntity(key) {
    setActiveEntity(key)
    setPage(1)
    setSearch('')
    setError('')
    setNotice('')
  }

  function handleSearchChange(value) {
    setSearch(value)
    setPage(1)
  }

  function openCreate() {
    setEditing(null)
    setFormValues(makeFormValues(activeEntity, null, data))
    setError('')
    setModalOpen(true)
  }

  function openEdit(item) {
    const confirmed = window.confirm(
      'Вы собираетесь изменить данные этой записи. Продолжить?'
    )

    if (!confirmed) return

    setEditing(item)
    setFormValues(makeFormValues(activeEntity, item, data))
    setError('')
    setModalOpen(true)
  }

  async function deleteItem(item) {
    const confirmed = window.confirm(
      'ВНИМАНИЕ!\n\nВы действительно хотите удалить эту запись? Это действие нельзя отменить.'
    )

    if (!confirmed) return

    try {
      const response = await fetch(
        `${ENTITIES[activeEntity].endpoint}${item.id}/`,
        {
          method: 'DELETE',
          headers: authHeaders,
        }
      )

      if (!response.ok) {
        throw new Error('Не удалось удалить запись')
      }

      await loadData()
      setRefreshKey(value => value + 1)
      setNotice('Запись успешно удалена')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSave(event) {
    event.preventDefault()
    setSaving(true)
    setError('')

    const entity = ENTITIES[activeEntity]
    const file = formValues.image
    const hasFile = activeEntity === 'services' && file instanceof File

    let body
    const headers = { ...authHeaders }

    if (hasFile) {
      body = new FormData()

      entity.fields.forEach(field => {
        if (field.type === 'file') return
        const value = formValues[field.name]
        body.append(field.name, value ?? '')
      })

      body.append('image', file)
    } else {
      headers['Content-Type'] = 'application/json'

      body = JSON.stringify(
        Object.fromEntries(
          entity.fields
            .filter(field => field.type !== 'file')
            .map(field => [field.name, formValues[field.name]])
        )
      )
    }

    try {
      const url = `${entity.endpoint}${editing ? `${editing.id}/` : ''}`

      const response = await fetch(url, {
        method: editing ? 'PATCH' : 'POST',
        headers,
        body,
      })

      const result = response.status === 204 ? {} : await response.json()

      if (!response.ok) {
        throw new Error(JSON.stringify(result))
      }

      await loadData()
      setRefreshKey(value => value + 1)
      setModalOpen(false)
      setNotice(editing ? 'Изменения сохранены' : 'Запись добавлена')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function refreshAll() {
    try {
      setError('')
      await loadData()
      setRefreshKey(value => value + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  const entity = ENTITIES[activeEntity]
  const Icon = entity.icon

  const totalRecords = Object.values(entityCounts).reduce(
    (total, count) => total + count,
    0
  )

  const totalPages = Math.max(1, Math.ceil(totalCount / 24))

  function renderCell(key, item) {
    if (key === 'full_name') {
      return `${item.first_name} ${item.last_name}`
    }

    if (key === 'service') {
      return (
        data.services.find(row => row.id === item.service)?.title || '—'
      )
    }

    if (key === 'client') {
      return (
        data.clients.find(row => row.id === item.client)?.company_name || '—'
      )
    }

    if (key === 'budget') {
      return `${Number(item.budget).toLocaleString('ru-RU')} €`
    }

    if (key === 'rating') {
      return `★ ${item.rating} / 5`
    }

    if (key === 'hire_date') {
      return formatDate(item.hire_date)
    }

    if (['is_active', 'is_completed', 'is_published'].includes(key)) {
      const active = Boolean(item[key])

      return (
        <span className={`status ${active ? 'status-active' : 'status-inactive'}`}>
          {active ? 'Активно' : 'Неактивно'}
        </span>
      )
    }

    if (key === 'description' || key === 'text') {
      return <span className="truncate">{item[key]}</span>
    }

    return item[key] || '—'
  }

  if (!token) {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="login-logo"><ShieldCheck size={30} /></div>
          <div className="eyebrow">MY COMPANY · ADMINISTRATION</div>
          <h1>Панель модерации</h1>
          <p className="login-subtitle">
            Войдите в систему, чтобы управлять данными компании.
          </p>

          <form onSubmit={handleLogin}>
            <label>
              Имя пользователя
              <input
                value={username}
                onChange={event => setUsername(event.target.value)}
                placeholder="admin"
                autoComplete="username"
                required
              />
            </label>

            <label>
              Пароль
              <input
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Введите пароль"
                autoComplete="current-password"
                required
              />
            </label>

            {loginError && <div className="error-box">{loginError}</div>}

            <button className="primary-button login-button" disabled={loadingLogin}>
              <LockKeyhole size={17} />
              {loadingLogin ? 'Вход...' : 'Войти в систему'}
            </button>
          </form>

          <div className="login-footer">
            <ShieldCheck size={15} /> Защищённый доступ к данным
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">MC</div>
          <div>
            <strong>MY COMPANY</strong>
            <span>CONTROL PANEL</span>
          </div>
        </div>

        <div className="side-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>

        <button
          className="nav-item"
          onClick={() => changeEntity('services')}
        >
          <LayoutDashboard size={18} />
          Обзор и данные
        </button>

        <div className="side-label">УПРАВЛЕНИЕ ДАННЫМИ</div>

        {Object.entries(ENTITIES).map(([key, item]) => {
          const NavIcon = item.icon

          return (
            <button
              key={key}
              className={`nav-item ${activeEntity === key ? 'nav-active' : ''}`}
              onClick={() => changeEntity(key)}
            >
              <NavIcon size={18} />
              {item.label}
              <span className="nav-count">{entityCounts[key]}</span>
            </button>
          )
        })}

        <div className="sidebar-bottom">
          <div className="user-card">
            <div className="avatar">{username.slice(0, 1).toUpperCase()}</div>
            <div className="user-info">
              <strong>{username}</strong>
              <span>Администратор</span>
            </div>
            <button
              className="icon-button logout-button"
              onClick={handleLogout}
              title="Выйти"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">MY COMPANY <span>/</span> MODERATION</div>
            <h1>Управление данными</h1>
          </div>

          <div className="topbar-right">
            <span className="connection"><i /> API подключён</span>
            <button
              className="icon-button"
              onClick={refreshAll}
              title="Обновить"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        <section className="welcome-strip">
          <div>
            <div className="eyebrow">АДМИНИСТРИРОВАНИЕ</div>
            <h2>Добро пожаловать, {username}!</h2>
            <p>Управляйте содержимым и данными вашей компании в одном месте.</p>
          </div>
          <div className="welcome-icon"><ShieldCheck size={42} /></div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Всего записей</span>
            <strong>{totalRecords}</strong>
            <small>Во всех разделах</small>
          </div>
          <div className="stat-card">
            <span>Услуги</span>
            <strong>{entityCounts.services}</strong>
            <small>Записи каталога</small>
          </div>
          <div className="stat-card">
            <span>Проекты</span>
            <strong>{entityCounts.projects}</strong>
            <small>Проекты компании</small>
          </div>
          <div className="stat-card">
            <span>Клиенты</span>
            <strong>{entityCounts.clients}</strong>
            <small>Клиентская база</small>
          </div>
        </section>

        <section className="data-panel">
          <div className="panel-heading">
            <div className="panel-title">
              <div className="panel-icon"><Icon size={21} /></div>
              <div>
                <h2>{entity.label}</h2>
                <p>Управление записями раздела</p>
              </div>
            </div>

            <button className="primary-button" onClick={openCreate}>
              <Plus size={18} /> Добавить запись
            </button>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                placeholder="Поиск по записям..."
                value={search}
                onChange={event => handleSearchChange(event.target.value)}
              />
            </div>

            <span className="record-count">
              Найдено: <strong>{totalCount}</strong>
            </span>
          </div>

          {error && (
            <div className="error-box">
              <AlertCircle size={17} /> {error}
              <button onClick={() => setError('')}><X size={15} /></button>
            </div>
          )}

          {notice && (
            <div className="success-box">
              <CheckCircle2 size={17} /> {notice}
              <button onClick={() => setNotice('')}><X size={15} /></button>
            </div>
          )}

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th className="id-column">ID</th>
                  {entity.columns.map(column => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  <th className="actions-column">Действия</th>
                </tr>
              </thead>

              <tbody>
                {!loadingData && rows.map(item => (
                  <tr key={item.id}>
                    <td className="id-column">#{item.id}</td>

                    {entity.columns.map(column => (
                      <td key={column.key}>
                        {renderCell(column.key, item)}
                      </td>
                    ))}

                    <td>
                      <div className="actions">
                        <button
                          className="action-button edit-action"
                          onClick={() => openEdit(item)}
                          title="Редактировать"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="action-button delete-action"
                          onClick={() => deleteItem(item)}
                          title="Удалить"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {loadingData && (
              <div className="empty-state">
                <RefreshCw size={25} />
                <strong>Загрузка данных...</strong>
              </div>
            )}

            {!loadingData && rows.length === 0 && (
              <div className="empty-state">
                <Search size={30} />
                <strong>Записи не найдены</strong>
                <span>Измените поисковый запрос или добавьте новую запись.</span>
              </div>
            )}
          </div>

          <div className="table-footer">
            <span>Раздел: {entity.label}</span>
            <span>
              На странице: {rows.length} · Всего найдено: {totalCount}
            </span>
          </div>

          {totalPages > 1 && (
            <div className="service-pagination moderation-pagination">
              <button
                type="button"
                className="pagination-button"
                disabled={page === 1 || loadingData}
                onClick={() => setPage(current => current - 1)}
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
                  disabled={loadingData}
                  aria-current={page === pageNumber ? 'page' : undefined}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ))}

              <button
                type="button"
                className="pagination-button"
                disabled={page === totalPages || loadingData}
                onClick={() => setPage(current => current + 1)}
              >
                Далее
              </button>
            </div>
          )}
        </section>

        <footer className="page-footer">
          <span>© 2026 MY COMPANY</span>
          <span>Система управления данными</span>
        </footer>
      </main>

      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setModalOpen(false)
            }
          }}
        >
          <div className="modal-card">
            <div className="modal-heading">
              <div>
                <div className="eyebrow">УПРАВЛЕНИЕ ЗАПИСЯМИ</div>
                <h2>{editing ? 'Редактирование записи' : 'Новая запись'}</h2>
                <p>
                  {editing
                    ? `Изменение записи №${editing.id}`
                    : `Добавление: ${entity.singular}`}
                </p>
              </div>

              <button
                className="icon-button"
                onClick={() => setModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid">
                {entity.fields.map(field => (
                  <label
                    key={field.name}
                    className={`${field.type === 'textarea' ? 'form-wide' : ''} ${field.type === 'checkbox' ? 'checkbox-field' : ''}`}
                  >
                    {field.type === 'checkbox' ? (
                      <>
                        <input
                          type="checkbox"
                          checked={Boolean(formValues[field.name])}
                          onChange={event => setFormValues({
                            ...formValues,
                            [field.name]: event.target.checked,
                          })}
                        />
                        {field.label}
                      </>
                    ) : (
                      <>
                        {field.label}

                        {field.type === 'textarea' ? (
                          <textarea
                            value={formValues[field.name] ?? ''}
                            required={field.required}
                            rows="4"
                            onChange={event => setFormValues({
                              ...formValues,
                              [field.name]: event.target.value,
                            })}
                          />
                        ) : field.type === 'select' ? (
                          <select
                            value={formValues[field.name] ?? ''}
                            required={field.required}
                            onChange={event => setFormValues({
                              ...formValues,
                              [field.name]: event.target.value,
                            })}
                          >
                            {(data[field.source] || []).map(option => (
                              <option key={option.id} value={option.id}>
                                {field.source === 'services'
                                  ? option.title
                                  : option.company_name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type}
                            value={
                              field.type === 'file'
                                ? undefined
                                : formValues[field.name] ?? ''
                            }
                            required={field.required}
                            step={field.step}
                            min={field.min}
                            max={field.max}
                            accept={
                              field.type === 'file' ? 'image/*' : undefined
                            }
                            onChange={event => setFormValues({
                              ...formValues,
                              [field.name]: field.type === 'file'
                                ? event.target.files?.[0] || null
                                : event.target.value,
                            })}
                          />
                        )}
                      </>
                    )}
                  </label>
                ))}
              </div>

              {error && <div className="error-box">{error}</div>}

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setModalOpen(false)}
                >
                  Отмена
                </button>

                <button className="primary-button" disabled={saving}>
                  <CheckCircle2 size={17} />
                  {saving ? 'Сохранение...' : 'Сохранить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
