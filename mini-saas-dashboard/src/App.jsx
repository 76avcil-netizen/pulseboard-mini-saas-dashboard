import { useEffect, useMemo, useState } from 'react'
import {
  AreaChart,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  CircleDot,
  Clock3,
  CreditCard,
  Download,
  DollarSign,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  LineChart,
  ListChecks,
  MoreHorizontal,
  Pencil,
  PieChart,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  ClipboardList,
  TrendingUp,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react'
import {
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  LineChart as RechartsLineChart,
} from 'recharts'
import './App.css'

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Tasks', icon: ListChecks },
  { label: 'Analytics', icon: PieChart },
  { label: 'Settings', icon: Settings },
]

const baseStats = [
  {
    label: 'MRR',
    value: '$84,280',
    change: '+12.8%',
    detail: '$9.6K expansion revenue',
    icon: DollarSign,
    tone: 'emerald',
  },
  {
    label: 'Active Users',
    value: '24,892',
    change: '+9.3%',
    detail: '4,318 weekly power users',
    icon: Users,
    tone: 'blue',
  },
  {
    label: 'Tasks Done',
    value: '0',
    change: '0 active',
    detail: '0% completion rate',
    icon: CheckCircle2,
    tone: 'amber',
  },
  {
    label: 'Conversion Rate',
    value: '8.42%',
    change: '+2.1%',
    detail: 'Trial to paid in 14 days',
    icon: TrendingUp,
    tone: 'rose',
  },
]

const revenueData = [
  { day: 'Mon', revenue: 18400 },
  { day: 'Tue', revenue: 21200 },
  { day: 'Wed', revenue: 19800 },
  { day: 'Thu', revenue: 24600 },
  { day: 'Fri', revenue: 28100 },
  { day: 'Sat', revenue: 26300 },
  { day: 'Sun', revenue: 31900 },
]

const defaultTasks = [
  {
    id: 'task-usage-billing',
    title: 'Finalize usage-based billing alerts',
    owner: 'Revenue Ops',
    due: 'Today',
    priority: 'High',
    status: 'In progress',
  },
  {
    id: 'task-sso-audit',
    title: 'Review enterprise SSO audit notes',
    owner: 'Security',
    due: 'Today',
    priority: 'Urgent',
    status: 'Blocked',
  },
  {
    id: 'task-cohort-experiment',
    title: 'Ship onboarding cohort experiment',
    owner: 'Growth',
    due: 'Tomorrow',
    priority: 'Medium',
    status: 'In review',
  },
  {
    id: 'task-analytics-snapshot',
    title: 'Publish board-level analytics snapshot',
    owner: 'Data Science',
    due: 'Friday',
    priority: 'Low',
    status: 'Done',
  },
  {
    id: 'task-role-templates',
    title: 'Polish workspace role templates',
    owner: 'Platform',
    due: 'Jun 03',
    priority: 'Medium',
    status: 'In review',
  },
]

const activities = [
  {
    title: 'Acme Analytics upgraded',
    detail: 'Moved from Growth to Enterprise with 240 seats',
    time: '12 min ago',
  },
  {
    title: 'Invoice payment succeeded',
    detail: 'Stripe collected $18,400 from Meridian Cloud',
    time: '34 min ago',
  },
  {
    title: 'Security policy updated',
    detail: 'SCIM provisioning enabled for Northstar Labs',
    time: '1 hr ago',
  },
  {
    title: 'At-risk workspace recovered',
    detail: 'Support resolved 6 blockers for Atlas Finance',
    time: '2 hr ago',
  },
]

const accounts = [
  { company: 'Acme Analytics', plan: 'Enterprise', seats: 240, mrr: '$18.4K', health: 'Healthy' },
  { company: 'Meridian Cloud', plan: 'Scale', seats: 118, mrr: '$9.8K', health: 'Expansion' },
  { company: 'Atlas Finance', plan: 'Growth', seats: 62, mrr: '$4.6K', health: 'Watch' },
]

const statusIcon = {
  Done: CheckCircle2,
  'In progress': CircleDot,
  Blocked: Clock3,
  'In review': Sparkles,
}

const statusOptions = ['In progress', 'In review', 'Blocked', 'Done']
const filterOptions = ['All', 'Active', 'Blocked', 'Done']
const emptyTask = {
  title: '',
  owner: '',
  due: '',
  priority: 'Medium',
  status: 'In progress',
}
const tasksStorageKey = 'pulseboard-tasks'
const userStorageKey = 'pulseboard-user'
const settingsStorageKey = 'pulseboard-settings'
const defaultSettings = {
  workspaceName: 'Pulseboard',
  displayName: '',
  email: '',
  compactMode: false,
  showRevenueCards: true,
  showActivityFeed: true,
}
const priorityRank = {
  Urgent: 0,
  High: 1,
  Medium: 2,
  Low: 3,
}

const getInitials = (name) => {
  const words = name.trim().split(/\s+/).filter(Boolean)

  if (words.length === 0) {
    return 'PB'
  }

  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

const normalizeTaskForm = (task) => ({
  title: task.title || '',
  owner: task.owner || '',
  due: /^\d{4}-\d{2}-\d{2}$/.test(task.due || '') ? task.due : '',
  priority: task.priority || 'Medium',
  status: task.status || 'In progress',
})

const getDueTime = (due) => {
  const parsedDate = Date.parse(due)
  return Number.isNaN(parsedDate) ? Number.MAX_SAFE_INTEGER : parsedDate
}

const sortTasks = (tasks) =>
  [...tasks].sort((firstTask, secondTask) => {
    const priorityDifference =
      (priorityRank[firstTask.priority] ?? priorityRank.Medium) -
      (priorityRank[secondTask.priority] ?? priorityRank.Medium)

    if (priorityDifference !== 0) {
      return priorityDifference
    }

    return getDueTime(firstTask.due) - getDueTime(secondTask.due)
  })

const loadSettings = () => {
  try {
    const storedSettings = localStorage.getItem(settingsStorageKey)
    return storedSettings ? { ...defaultSettings, ...JSON.parse(storedSettings) } : defaultSettings
  } catch {
    return defaultSettings
  }
}

function App() {
  const [username, setUsername] = useState(() => localStorage.getItem(userStorageKey) || '')
  const [loginName, setLoginName] = useState('')
  const [taskSearch, setTaskSearch] = useState('')
  const [currentView, setCurrentView] = useState('Dashboard')
  const [settings, setSettings] = useState(loadSettings)
  const [taskItems, setTaskItems] = useState(() => {
    try {
      const storedTasks = localStorage.getItem(tasksStorageKey)
      return storedTasks ? JSON.parse(storedTasks) : defaultTasks
    } catch {
      return defaultTasks
    }
  })
  const [activeFilter, setActiveFilter] = useState('All')
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [newTask, setNewTask] = useState(emptyTask)
  const [editingTaskId, setEditingTaskId] = useState(null)
  const [toast, setToast] = useState(null)
  const displayName = settings.displayName.trim() || username || 'Pulseboard user'
  const workspaceName = settings.workspaceName.trim() || defaultSettings.workspaceName
  const userInitials = getInitials(displayName)

  const login = (event) => {
    event.preventDefault()

    const trimmedName = loginName.trim()

    if (!trimmedName) {
      return
    }

    localStorage.setItem(userStorageKey, trimmedName)
    setUsername(trimmedName)
    setLoginName('')
    setToast({
      title: 'Welcome back',
      message: `${trimmedName} is signed in locally.`,
      type: 'success',
    })
  }

  const logout = () => {
    localStorage.removeItem(userStorageKey)
    setUsername('')
    setLoginName('')
    setIsTaskModalOpen(false)
    setToast({
      title: 'Signed out',
      message: 'Your dashboard session was cleared on this device.',
      type: 'info',
    })
  }

  useEffect(() => {
    localStorage.setItem(tasksStorageKey, JSON.stringify(taskItems))
  }, [taskItems])

  useEffect(() => {
    localStorage.setItem(settingsStorageKey, JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    if (!toast) {
      return undefined
    }

    const timeout = window.setTimeout(() => {
      setToast(null)
    }, 2600)

    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    if (!isTaskModalOpen) {
      return undefined
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsTaskModalOpen(false)
        setNewTask(emptyTask)
        setEditingTaskId(null)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => window.removeEventListener('keydown', handleEscape)
  }, [isTaskModalOpen])

  const completedTasks = taskItems.filter((task) => task.status === 'Done').length
  const activeTasks = taskItems.filter((task) => task.status !== 'Done').length
  const completionRate = taskItems.length
    ? Math.round((completedTasks / taskItems.length) * 100)
    : 0

  const stats = useMemo(
    () =>
      baseStats.map((stat) =>
        stat.label === 'Tasks Done'
          ? {
              ...stat,
              value: completedTasks.toLocaleString(),
              change: `${activeTasks} active`,
              detail: `${completionRate}% completion rate`,
            }
          : stat,
      ),
    [activeTasks, completedTasks, completionRate],
  )

  const taskCounts = useMemo(
    () => ({
      All: taskItems.length,
      Active: taskItems.filter((task) => task.status !== 'Done' && task.status !== 'Blocked').length,
      Blocked: taskItems.filter((task) => task.status === 'Blocked').length,
      Done: taskItems.filter((task) => task.status === 'Done').length,
    }),
    [taskItems],
  )

  const filteredTasks = useMemo(() => {
    let nextTasks = taskItems

    if (activeFilter === 'Active') {
      nextTasks = taskItems.filter((task) => task.status !== 'Done' && task.status !== 'Blocked')
    }

    if (activeFilter === 'Blocked') {
      nextTasks = taskItems.filter((task) => task.status === 'Blocked')
    }

    if (activeFilter === 'Done') {
      nextTasks = taskItems.filter((task) => task.status === 'Done')
    }

    const normalizedSearch = taskSearch.trim().toLowerCase()

    if (normalizedSearch) {
      nextTasks = nextTasks.filter((task) =>
        [task.title, task.owner, task.priority, task.status, task.due]
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch),
      )
    }

    return sortTasks(nextTasks)
  }, [activeFilter, taskItems, taskSearch])

  const updateTaskStatus = (taskId, status) => {
    const taskToUpdate = taskItems.find((task) => task.id === taskId)

    if (!taskToUpdate || taskToUpdate.status === status) {
      return
    }

    setTaskItems((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, status } : task)),
    )
    setToast({
      title: 'Task updated',
      message: `${taskToUpdate.title} moved to ${status}.`,
      type: 'info',
    })
  }

  const deleteTask = (taskId) => {
    const taskToDelete = taskItems.find((task) => task.id === taskId)

    if (!taskToDelete) {
      return
    }

    const shouldDelete = window.confirm(`Delete "${taskToDelete.title}"? This cannot be undone.`)

    if (!shouldDelete) {
      return
    }

    setTaskItems((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
    setToast({
      title: 'Task deleted',
      message: `${taskToDelete.title} was removed from the queue.`,
      type: 'danger',
    })
  }

  const openTaskModal = () => {
    setNewTask(emptyTask)
    setEditingTaskId(null)
    setIsTaskModalOpen(true)
  }

  const openEditTaskModal = (task) => {
    setNewTask(normalizeTaskForm(task))
    setEditingTaskId(task.id)
    setIsTaskModalOpen(true)
  }

  const closeTaskModal = () => {
    setIsTaskModalOpen(false)
    setNewTask(emptyTask)
    setEditingTaskId(null)
  }

  const saveTask = (event) => {
    event.preventDefault()

    const task = {
      ...newTask,
      id: editingTaskId || `task-${Date.now()}`,
      title: newTask.title.trim(),
      owner: newTask.owner.trim(),
      due: newTask.due.trim(),
    }

    if (!task.title || !task.owner || !task.due) {
      return
    }

    if (editingTaskId) {
      setTaskItems((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === editingTaskId ? { ...currentTask, ...task } : currentTask,
        ),
      )
      setToast({
        title: 'Task saved',
        message: `${task.title} was updated.`,
        type: 'info',
      })
      closeTaskModal()
      return
    }

    setTaskItems((currentTasks) => [task, ...currentTasks])
    setToast({
      title: 'Task added',
      message: `${task.title} is now in the ${task.status.toLowerCase()} lane.`,
      type: 'success',
    })
    closeTaskModal()
  }

  const updateSetting = (key, value) => {
    setSettings((currentSettings) => ({
      ...currentSettings,
      [key]: value,
    }))
  }

  const resetSettings = () => {
    const shouldReset = window.confirm('Reset all dashboard settings? This cannot be undone.')

    if (!shouldReset) {
      return
    }

    setSettings(defaultSettings)
    localStorage.setItem(settingsStorageKey, JSON.stringify(defaultSettings))
    setToast({
      title: 'Settings reset',
      message: 'Dashboard preferences were restored to defaults.',
      type: 'info',
    })
  }

  if (!username) {
    return (
      <main className="login-shell">
        <section className="login-panel">
          <div className="brand login-brand">
            <div className="brand-mark">
              <AreaChart size={22} />
            </div>
            <div>
              <span>{workspaceName}</span>
              <small>Mini SaaS</small>
            </div>
          </div>

          <div className="login-copy">
            <p className="eyebrow">Local workspace</p>
            <h1>Sign in to your command center</h1>
            <span>Enter any username to open the dashboard. Your session stays on this device.</span>
          </div>

          <form className="login-form" onSubmit={login}>
            <label>
              <span>Username</span>
              <input
                autoFocus
                onChange={(event) => setLoginName(event.target.value)}
                placeholder="Aylin Kaya"
                required
                value={loginName}
              />
            </label>
            <button className="primary-button" type="submit">
              Continue
            </button>
          </form>
        </section>

        {toast && (
          <div className={`toast ${toast.type}`} role="status" aria-live="polite">
            <CheckCircle2 size={18} />
            <div>
              <strong>{toast.title}</strong>
              <span>{toast.message}</span>
            </div>
            <button className="toast-close" type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
              <X size={15} />
            </button>
          </div>
        )}
      </main>
    )
  }

  return (
    <main className={settings.compactMode ? 'dashboard-shell compact-mode' : 'dashboard-shell'}>
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand">
          <div className="brand-mark">
            <AreaChart size={22} />
          </div>
          <div>
            <span>{workspaceName}</span>
            <small>Mini SaaS</small>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.label
            return (
              <button
                className={isActive ? 'nav-item active' : 'nav-item'}
                key={item.label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setCurrentView(item.label)}
                type="button"
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-card">
          <BarChart3 size={20} />
          <p>Expansion pipeline</p>
          <strong>$312.6K</strong>
          <span>Forecasted annual recurring revenue</span>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">Workspace overview</p>
            <h1>{currentView === 'Settings' ? 'Settings' : 'Revenue command center'}</h1>
          </div>

          <div className="topbar-actions">
            <span className="period-pill">May 2026</span>
            <label className="search-field">
              <Search size={18} />
              <input type="search" placeholder="Search customers, invoices..." aria-label="Search" />
            </label>
            <button className="icon-button" type="button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <button className="primary-button" type="button">
              <Download size={17} />
              Report
            </button>
            <button className="logout-button" type="button" onClick={logout}>
              <LogOut size={17} />
              Logout
            </button>
            <div className="avatar" aria-label={displayName} title={displayName}>
              {userInitials}
            </div>
          </div>
        </header>

        {currentView === 'Settings' ? (
          <section className="settings-view">
            <article className="panel settings-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Profile</p>
                  <h2>Workspace profile</h2>
                </div>
                <Settings size={19} />
              </div>

              <div className="settings-form">
                <label>
                  <span>Workspace name</span>
                  <input
                    onChange={(event) => updateSetting('workspaceName', event.target.value)}
                    placeholder="Pulseboard"
                    value={settings.workspaceName}
                  />
                </label>
                <label>
                  <span>User display name</span>
                  <input
                    onChange={(event) => updateSetting('displayName', event.target.value)}
                    placeholder={username || 'Aylin Kaya'}
                    value={settings.displayName}
                  />
                </label>
                <label>
                  <span>Email</span>
                  <input
                    onChange={(event) => updateSetting('email', event.target.value)}
                    placeholder="you@company.com"
                    type="email"
                    value={settings.email}
                  />
                </label>
              </div>
            </article>

            <article className="panel settings-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Appearance</p>
                  <h2>Dashboard preferences</h2>
                </div>
                <Sparkles size={19} />
              </div>

              <div className="settings-toggles">
                <label className="toggle-row">
                  <span>
                    <strong>Compact mode</strong>
                    <small>Reduce spacing across cards and panels.</small>
                  </span>
                  <input
                    checked={settings.compactMode}
                    onChange={(event) => updateSetting('compactMode', event.target.checked)}
                    type="checkbox"
                  />
                </label>
                <label className="toggle-row">
                  <span>
                    <strong>Show revenue cards</strong>
                    <small>Display the top KPI cards on the dashboard.</small>
                  </span>
                  <input
                    checked={settings.showRevenueCards}
                    onChange={(event) => updateSetting('showRevenueCards', event.target.checked)}
                    type="checkbox"
                  />
                </label>
                <label className="toggle-row">
                  <span>
                    <strong>Show activity feed</strong>
                    <small>Display the recent activity panel.</small>
                  </span>
                  <input
                    checked={settings.showActivityFeed}
                    onChange={(event) => updateSetting('showActivityFeed', event.target.checked)}
                    type="checkbox"
                  />
                </label>
              </div>

              <div className="settings-footer">
                <button className="danger-button" type="button" onClick={resetSettings}>
                  Reset settings
                </button>
              </div>
            </article>
          </section>
        ) : (
          <>
        {settings.showRevenueCards && (
        <section className="stats-grid" aria-label="Dashboard statistics">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <article className={`stat-card ${stat.tone}`} key={stat.label}>
                <div className="stat-card-top">
                  <span>{stat.label}</span>
                  <div className="stat-icon">
                    <Icon size={20} />
                  </div>
                </div>
                <strong>{stat.value}</strong>
                <p>
                  <TrendingUp size={15} />
                  {stat.change} from last week
                </p>
                <small>{stat.detail}</small>
              </article>
            )
          })}
        </section>
        )}

        <section className="content-grid">
          <article className="panel chart-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Weekly performance</p>
                <h2>Revenue trend</h2>
              </div>
              <button className="ghost-button" type="button">
                <LineChart size={17} />
                Export
              </button>
            </div>

            <div className="chart-metrics">
              <div>
                <span>New MRR</span>
                <strong>$42.8K</strong>
              </div>
              <div>
                <span>Net retention</span>
                <strong>118%</strong>
              </div>
              <div>
                <span>Churn risk</span>
                <strong>2.4%</strong>
              </div>
            </div>

            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsLineChart
                  data={revenueData}
                  margin={{ top: 8, right: 8, left: -14, bottom: 0 }}
                >
                  <CartesianGrid stroke="rgba(148, 163, 184, 0.16)" strokeDasharray="4 6" vertical={false} />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#9aa7b8', fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#9aa7b8', fontSize: 12 }}
                    tickFormatter={(value) => `$${value / 1000}k`}
                  />
                  <Tooltip
                    cursor={{ stroke: '#38bdf8', strokeWidth: 1, strokeDasharray: '4 4' }}
                    formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']}
                    contentStyle={{
                      color: '#e5eefb',
                      background: 'rgba(10, 18, 32, 0.94)',
                      border: '1px solid rgba(148, 163, 184, 0.24)',
                      borderRadius: 8,
                      boxShadow: '0 18px 38px rgba(0, 0, 0, 0.32)',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#38bdf8"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#0f172a', stroke: '#38bdf8', strokeWidth: 2 }}
                    activeDot={{ r: 6, fill: '#38bdf8' }}
                  />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </article>

          <article className="panel tasks-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Operations</p>
                <h2>Task list</h2>
              </div>
              <div className="task-actions">
                <button className="primary-button" type="button" onClick={openTaskModal}>
                  <Plus size={17} />
                  New task
                </button>
                <button className="icon-button subtle" type="button" aria-label="Task actions">
                  <MoreHorizontal size={19} />
                </button>
              </div>
            </div>

            <div className="filter-tabs" aria-label="Task filters">
              {filterOptions.map((filter) => (
                <button
                  className={activeFilter === filter ? 'filter-tab active' : 'filter-tab'}
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  type="button"
                >
                  {filter}
                  <span>{taskCounts[filter]}</span>
                </button>
              ))}
            </div>

            <label className="task-search">
              <Search size={17} />
              <input
                aria-label="Search tasks"
                onChange={(event) => setTaskSearch(event.target.value)}
                placeholder="Search tasks, teams, status..."
                type="search"
                value={taskSearch}
              />
            </label>

            <div className="task-list">
              {filteredTasks.map((task) => {
                const StatusIcon = statusIcon[task.status]
                return (
                  <div className="task-item" key={task.id}>
                    <div>
                      <strong>{task.title}</strong>
                      <span>
                        {task.owner} / {task.due} / {task.priority}
                      </span>
                    </div>
                    <span className={`status-badge ${task.status.toLowerCase().replaceAll(' ', '-')}`}>
                      <StatusIcon size={14} />
                      {task.status}
                    </span>
                    <div className="task-controls">
                      <label>
                        <span>Status</span>
                        <select
                          aria-label={`Update status for ${task.title}`}
                          onChange={(event) => updateTaskStatus(task.id, event.target.value)}
                          value={task.status}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        className="edit-button"
                        type="button"
                        aria-label={`Edit ${task.title}`}
                        onClick={() => openEditTaskModal(task)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="delete-button"
                        type="button"
                        aria-label={`Delete ${task.title}`}
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                )
              })}
              {filteredTasks.length === 0 && (
                <div className="empty-state">
                  <div className="empty-icon">
                    <ClipboardList size={22} />
                  </div>
                  <strong>No tasks here</strong>
                  <span>
                    {taskItems.length === 0
                      ? 'Create your first task to start tracking team work locally.'
                      : taskSearch
                        ? 'Try another search term or clear the task search.'
                      : 'Switch filters or create a task to keep the queue moving.'}
                  </span>
                  <button className="ghost-button" type="button" onClick={openTaskModal}>
                    <Plus size={16} />
                    New task
                  </button>
                </div>
              )}
            </div>
          </article>

          <article className="panel accounts-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Customers</p>
                <h2>Top accounts</h2>
              </div>
              <CreditCard size={19} />
            </div>

            <div className="account-list">
              {accounts.map((account) => (
                <div className="account-row" key={account.company}>
                  <div className="account-logo">
                    <Building2 size={17} />
                  </div>
                  <div>
                    <strong>{account.company}</strong>
                    <span>
                      {account.plan} / {account.seats} seats
                    </span>
                  </div>
                  <div className="account-meta">
                    <strong>{account.mrr}</strong>
                    <span className={`health ${account.health.toLowerCase()}`}>{account.health}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>

          {settings.showActivityFeed && (
          <article className="panel activity-panel">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Live feed</p>
                <h2>Recent activity</h2>
              </div>
              <ShieldCheck size={19} />
            </div>

            <div className="activity-list">
              {activities.map((activity) => (
                <div className="activity-item" key={activity.title}>
                  <div className="activity-dot">
                    <Zap size={12} />
                  </div>
                  <div>
                    <strong>{activity.title}</strong>
                    <p>{activity.detail}</p>
                  </div>
                  <time>{activity.time}</time>
                </div>
              ))}
            </div>
          </article>
          )}
        </section>
          </>
        )}
      </section>

      {isTaskModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeTaskModal()
            }
          }}
          role="presentation"
        >
          <section className="task-modal" aria-labelledby="task-modal-title" role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Task intake</p>
                <h2 id="task-modal-title">{editingTaskId ? 'Edit task' : 'Create new task'}</h2>
              </div>
              <button className="icon-button subtle" type="button" aria-label="Close modal" onClick={closeTaskModal}>
                <X size={18} />
              </button>
            </div>

            <form className="task-form" onSubmit={saveTask}>
              <label>
                <span>Task title</span>
                <input
                  autoFocus
                  onChange={(event) => setNewTask((task) => ({ ...task, title: event.target.value }))}
                  placeholder="Renewal risk review"
                  required
                  value={newTask.title}
                />
              </label>
              <label>
                <span>Team / department</span>
                <input
                  onChange={(event) => setNewTask((task) => ({ ...task, owner: event.target.value }))}
                  placeholder="Customer Success"
                  required
                  value={newTask.owner}
                />
              </label>
              <div className="form-grid">
                <label>
                  <span>Due date</span>
                  <input
                    type="date"
                    onChange={(event) => setNewTask((task) => ({ ...task, due: event.target.value }))}
                    required
                    value={newTask.due}
                  />
                </label>
                <label>
                  <span>Priority</span>
                  <select
                    onChange={(event) => setNewTask((task) => ({ ...task, priority: event.target.value }))}
                    value={newTask.priority}
                  >
                    <option>Urgent</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </label>
              </div>
              <label>
                <span>Status</span>
                <select
                  onChange={(event) => setNewTask((task) => ({ ...task, status: event.target.value }))}
                  value={newTask.status}
                >
                  {statusOptions.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </label>
              <div className="modal-footer">
                <button className="ghost-button" type="button" onClick={closeTaskModal}>
                  Cancel
                </button>
                <button className="primary-button" type="submit">
                  <Plus size={17} />
                  {editingTaskId ? 'Save task' : 'Create task'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.type}`} role="status" aria-live="polite">
          <CheckCircle2 size={18} />
          <div>
            <strong>{toast.title}</strong>
            <span>{toast.message}</span>
          </div>
          <button className="toast-close" type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  )
}

export default App
