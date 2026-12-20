import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  LayoutDashboard,
  ListTodo,
  Plus,
  Trash2,
  LogOut,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Sparkles,
  ArrowRight,
  TrendingUp,
  UserRound,
  LoaderCircle,
  Circle,
  Search,
  FolderKanban,
  Bell,
  BarChart3,
  CalendarClock,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  X,
  Flag,
  Pencil,
  Moon,
  Sun,
  Tag,
  Paperclip,
  Repeat,
  History,
  Settings,
  Menu,
} from 'lucide-react'

import { supabase } from './lib/supabase'
import './App.css'
import './theme.css'
import { trStr, useI18n } from './lib/i18n'
import { CommandPalette, Onboarding, Pomodoro, QuickControls, ShortcutsHelp, StreakPanel, TodayPage, ViewsBar } from './components/Extras'
import { exportTasks, recordCompletion } from './lib/tasksUtil'
import './extras.css'
const Landing = lazy(() => import('./components/Landing'))
import { TasksArt, ProjectsArt, CaughtUpArt, ActivityArt, BannerArt } from './components/Illustrations'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const addDateInterval = (dateString, recurrence) => {
  if (!dateString || recurrence === 'none') return null
  const date = new Date(`${dateString}T12:00:00`)
  if (recurrence === 'daily') date.setDate(date.getDate() + 1)
  if (recurrence === 'weekly') date.setDate(date.getDate() + 7)
  if (recurrence === 'monthly') date.setMonth(date.getMonth() + 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
}

const statusLabels = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Completed',
}

function App() {
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [projectId, setProjectId] = useState('')
  const [newProject, setNewProject] = useState('')
  const [tagsInput, setTagsInput] = useState('')
  const [recurrence, setRecurrence] = useState('none')
  const [activity, setActivity] = useState([])
  const [draggedTaskId, setDraggedTaskId] = useState(null)

  const [loading, setLoading] = useState(false)
  const [tasksLoading, setTasksLoading] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [activePage, setActivePage] = useState('dashboard')
  const [busyTaskIds, setBusyTaskIds] = useState([])

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterProject, setFilterProject] = useState('all')
  const [taskView, setTaskView] = useState('list')
  const [calendarDate, setCalendarDate] = useState(new Date())
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [authBusy, setAuthBusy] = useState(false)
  const [toast, setToast] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [landingMenu, setLandingMenu] = useState(false)
  const [modal, setModal] = useState(null)
  const [selectedTask, setSelectedTask] = useState(null)
  const [profileName, setProfileName] = useState('')
  const [profileAvatar, setProfileAvatar] = useState('')
  const { lang, setLang, t } = useI18n()
  const [theme, setTheme] = useState(() => localStorage.getItem('clearday-theme') || 'light')
  const [cmdOpen, setCmdOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [focusOpen, setFocusOpen] = useState(false)
  const [focusTaskId, setFocusTaskId] = useState('')
  const [filterTag, setFilterTag] = useState('all')
  const [onboardOpen, setOnboardOpen] = useState(false)
  const [savedViews, setSavedViews] = useState(() => { try { return JSON.parse(localStorage.getItem('clearday-views') || '[]') } catch { return [] } })
  const searchRef = useRef(null)
  const countsRef = useRef({})

  const toastTimer = useRef(null)
  const notify = useCallback((message, type = 'success', action = null) => {
    setToast({ message, type, action })
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), action ? 7000 : 3600)
  }, [])
  useEffect(() => () => window.clearTimeout(toastTimer.current), [])

  // Mobile drawer / landing menu: Escape closes, page scroll locks while open, resize to desktop closes
  useEffect(() => {
    const open = menuOpen || landingMenu
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) return undefined
    const close = () => { setMenuOpen(false); setLandingMenu(false) }
    const onKey = (event) => { if (event.key === 'Escape') close() }
    const onResize = () => { if (window.innerWidth > 900) close() }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); document.body.style.overflow = '' }
  }, [menuOpen, landingMenu])

  // Close any open dialog with Escape
  useEffect(() => {
    if (!modal) return undefined
    const onKey = (event) => { if (event.key === 'Escape') setModal(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modal])

  // AUTHENTICATION
  useEffect(() => {
    let mounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setUser(session?.user ?? null)
        setAuthLoading(false)
      }
    })

    async function getSession() {
      const { data, error } = await supabase.auth.getSession()

      if (error) console.error('Session error:', error.message)

      if (mounted) {
        setUser(data?.session?.user ?? null)
        setAuthLoading(false)
      }
    }

    getSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // LOAD TASKS
  const loadTasks = useCallback(async () => {
    if (!user) {
      setTasks([])
      return
    }

    setTasksLoading(true)

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Load tasks error:', error.message)
      notify('Could not load your tasks. Check your database setup.', 'error')
    } else {
      setTasks(data ?? [])
    }

    setTasksLoading(false)
  }, [user, notify])

  // LOAD PROJECTS
  const loadProjects = useCallback(async () => {
    if (!user) {
      setProjects([])
      return
    }

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Load projects error:', error.message)
    } else {
      setProjects(data ?? [])
    }
  }, [user])

  const loadActivity = useCallback(async () => {
    if (!user) { setActivity([]); return }
    const { data, error } = await supabase.from('activity_logs').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(40)
    if (!error) setActivity(data ?? [])
    else console.warn('Activity history is unavailable until the database migration is applied.', error.message)
  }, [user])

  async function logActivity(action, details) {
    if (!user) return
    const row = { user_id: user.id, action, details }
    const { data, error } = await supabase.from('activity_logs').insert(row).select().single()
    if (!error && data) setActivity((current) => [data, ...current].slice(0, 40))
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('clearday-theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1a0f26' : '#7b3fb4')
  }, [theme])

  useEffect(() => {
    if (user) {
      loadTasks()
      loadProjects()
      loadActivity()
    } else {
      setTasks([])
      setProjects([])
    }
  }, [user, loadTasks, loadProjects, loadActivity])

  // ADD TASK
  async function addTask(event) {
    event.preventDefault()

    const cleanTitle = title.trim()
    if (!cleanTitle || !user || loading) return

    setLoading(true)

    const { error } = await supabase.from('tasks').insert({
      title: cleanTitle,
      description: description.trim() || null,
      priority,
      due_date: dueDate || null,
      project_id: projectId || null,
      tags: tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean),
      recurrence,
      subtasks: [],
      attachments: [],
      status: 'todo',
      completed: false,
      user_id: user.id,
    })

    if (error) {
      console.error('Add task error:', error.message)
      notify('Could not add task. Please check your database setup.', 'error')
    } else {
      setTitle('')
      setDescription('')
      setPriority('medium')
      setDueDate('')
      setProjectId('')
      setTagsInput('')
      setRecurrence('none')
      setShowTaskForm(false)
      await loadTasks()
      await logActivity('task_created', `Created task: ${cleanTitle}`)
    }

    setLoading(false)
  }

  // UPDATE TASK STATUS
  async function updateTaskStatus(task, newStatus) {
    if (!user || busyTaskIds.includes(task.id)) return

    setBusyTaskIds((current) => [...current, task.id])

    const { error } = await supabase
      .from('tasks')
      .update({
        status: newStatus,
        completed: newStatus === 'done',
      })
      .eq('id', task.id)
      .eq('user_id', user.id)

    if (error) {
      console.error('Status update error:', error.message)
      notify('Could not update task status.', 'error')
    } else {
      if (newStatus === 'done' && task.recurrence && task.recurrence !== 'none' && task.due_date) {
        const nextDue = addDateInterval(task.due_date, task.recurrence)
        if (nextDue) {
          const { error: repeatError } = await supabase.from('tasks').insert({ user_id: user.id, title: task.title, description: task.description, priority: task.priority || 'medium', due_date: nextDue, project_id: task.project_id, tags: task.tags || [], recurrence: task.recurrence, subtasks: [], attachments: [], status: 'todo', completed: false })
          if (repeatError) { console.error('Recurring task error:', repeatError.message); notify('Task completed, but the next repeat could not be created.', 'error') }
        }
      }
      if (newStatus === 'done') recordCompletion(task.id)
      await loadTasks()
      await logActivity('task_status_changed', `${task.title}: ${statusLabels[newStatus]}`)
    }

    setBusyTaskIds((current) => current.filter((id) => id !== task.id))
    return !error
  }

  // COMPLETE / UNCOMPLETE TASK
  async function toggleTask(task) {
    const nextStatus = task.completed ? 'todo' : 'done'
    const ok = await updateTaskStatus(task, nextStatus)
    if (ok && nextStatus === 'done' && (!task.recurrence || task.recurrence === 'none')) {
      notify('Task completed.', 'success', { label: t('undo'), run: () => updateTaskStatus({ ...task, completed: true, recurrence: 'none' }, 'todo') })
    }
  }

  async function editTask(task) {
    setSelectedTask(task)
    setModal({ type: 'edit-task', task })
  }

  async function addSubtask(task) {
    setModal({ type: 'add-subtask', task })
  }

  async function toggleSubtask(task, subtaskId) {
    const subtasks = (task.subtasks || []).map((item) => item.id === subtaskId ? { ...item, completed: !item.completed } : item)
    const { error } = await supabase.from('tasks').update({ subtasks }).eq('id', task.id).eq('user_id', user.id)
    if (error) { console.error(error); notify('Could not update subtask.', 'error') } else await loadTasks()
  }

  async function uploadAttachment(task, file) {
    if (!file || !user) return
    if (file.size > 10 * 1024 * 1024) { notify('Maximum attachment size is 10 MB.', 'error'); return }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const path = `${user.id}/${task.id}/${Date.now()}-${safeName}`
    const { error: uploadError } = await supabase.storage.from('task-attachments').upload(path, file, { upsert: false })
    if (uploadError) { console.error(uploadError); notify('Upload failed. Check the storage bucket and policies in Supabase.', 'error'); return }
    const attachments = [...(task.attachments || []), { name: file.name, path, size: file.size }]
    const { error } = await supabase.from('tasks').update({ attachments }).eq('id', task.id).eq('user_id', user.id)
    if (error) { console.error(error); notify('File uploaded but could not be linked to the task.', 'error') }
    else { await loadTasks(); await logActivity('attachment_added', `Attached ${file.name} to ${task.title}`) }
  }

  async function openAttachment(path) {
    const { data, error } = await supabase.storage.from('task-attachments').createSignedUrl(path, 60)
    if (error) { console.error(error); notify('Could not open attachment.', 'error'); return }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  async function renameProject(project) {
    setModal({ type: 'rename-project', project })
  }

  function handleKanbanDrop(event, status) {
    event.preventDefault()
    const task = tasks.find((item) => item.id === draggedTaskId)
    if (task && (task.status || 'todo') !== status) updateTaskStatus(task, status)
    setDraggedTaskId(null)
  }

  async function handleCalendarDrop(event, date) {
    event.preventDefault()
    const task = tasks.find((item) => item.id === draggedTaskId)
    setDraggedTaskId(null)
    if (!task || task.due_date === date) return
    const { error } = await supabase.from('tasks').update({ due_date: date }).eq('id', task.id).eq('user_id', user.id)
    if (error) notify('Could not move task.', 'error')
    else { await loadTasks(); notify('Task moved.', 'success', { label: t('undo'), run: async () => { await supabase.from('tasks').update({ due_date: task.due_date }).eq('id', task.id).eq('user_id', user.id); await loadTasks() } }) }
  }

  // DELETE TASK
  async function deleteTask(taskId) {
    if (!user || busyTaskIds.includes(taskId)) return

    const taskToDelete = tasks.find((task) => task.id === taskId)
    setModal({ type: 'confirm-delete-task', task: taskToDelete })
  }

  // ADD PROJECT
  async function addProject(event) {
    event.preventDefault()

    const name = newProject.trim()
    if (!name || !user) return

    const { error } = await supabase.from('projects').insert({
      name,
      user_id: user.id,
    })

    if (error) {
      console.error('Project error:', error.message)
      notify('Could not create project.', 'error')
    } else {
      setNewProject('')
      await loadProjects()
      await logActivity('project_created', `Created project: ${name}`)
    }
  }

  // DELETE PROJECT
  async function deleteProject(id) {
    const project = projects.find((item) => item.id === id)
    setModal({ type: 'confirm-delete-project', project })
  }

  // GOOGLE LOGIN
  async function handleGoogleLogin() {
    if (authBusy) return
    setAuthBusy(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + window.location.pathname },
    })
    if (error) {
      console.error('Google login error:', error.message)
      notify('Google sign-in failed. Please try again.', 'error')
      setAuthBusy(false)
    }
  }


  async function saveProfile(event) {
    event.preventDefault()
    const { error } = await supabase.auth.updateUser({ data: { full_name: profileName.trim(), avatar_url: profileAvatar.trim() } })
    if (error) notify(error.message, 'error')
    else { notify('Profile updated.'); setModal(null) }
  }

  async function saveTaskEdit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const values = { title: String(form.get('title') || '').trim(), description: String(form.get('description') || '').trim() || null, priority: form.get('priority'), due_date: form.get('due_date') || null, tags: String(form.get('tags') || '').split(',').map(x => x.trim()).filter(Boolean), recurrence: form.get('recurrence') }
    if (!values.title) { notify('Task title is required.', 'error'); return }
    const { error } = await supabase.from('tasks').update(values).eq('id', selectedTask.id).eq('user_id', user.id)
    if (error) notify(error.message, 'error')
    else { await loadTasks(); await logActivity('task_updated', `Updated task: ${values.title}`); notify('Task updated.'); setModal(null); setSelectedTask(null) }
  }

  async function saveProjectName(event) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('name') || '').trim()
    if (!name) return
    const { error } = await supabase.from('projects').update({ name }).eq('id', modal.project.id).eq('user_id', user.id)
    if (error) notify(error.message, 'error')
    else { await loadProjects(); await logActivity('project_renamed', `Renamed project to ${name}`); notify('Project renamed.'); setModal(null) }
  }

  async function saveSubtask(event) {
    event.preventDefault()
    const title = String(new FormData(event.currentTarget).get('title') || '').trim()
    if (!title) return
    const task = modal.task
    const subtasks = [...(task.subtasks || []), { id: crypto.randomUUID(), title, completed: false }]
    const { error } = await supabase.from('tasks').update({ subtasks }).eq('id', task.id).eq('user_id', user.id)
    if (error) notify(error.message, 'error')
    else { await loadTasks(); await logActivity('subtask_added', `Added subtask to ${task.title}`); notify('Subtask added.'); setModal(null) }
  }

  async function confirmDelete() {
    if (modal?.type === 'confirm-delete-task' && modal.task) {
      const { error } = await supabase.from('tasks').delete().eq('id', modal.task.id).eq('user_id', user.id)
      if (error) notify(error.message, 'error')
      else { await loadTasks(); await logActivity('task_deleted', `Deleted task: ${modal.task.title}`)
        const removed = modal.task
        notify('Task deleted.', 'success', { label: t('undo'), run: async () => { const { error: e } = await supabase.from('tasks').insert({ ...removed, user_id: user.id }); if (e) notify(e.message, 'error'); else await loadTasks() } }) }
    }
    if (modal?.type === 'confirm-delete-project' && modal.project) {
      const { error } = await supabase.from('projects').delete().eq('id', modal.project.id).eq('user_id', user.id)
      if (error) notify(error.message, 'error')
      else { if (filterProject === modal.project.id) setFilterProject('all'); await Promise.all([loadProjects(), loadTasks()]); await logActivity('project_deleted', `Deleted project: ${modal.project.name}`); notify('Project deleted.') }
    }
    setModal(null)
  }

  // SIGN OUT
  async function handleSignOut() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout error:', error.message)
      notify('Could not sign out. Please try again.', 'error')
    } else {
      setActivePage('dashboard')
    }
  }

  // STATISTICS
  const completedTasks = tasks.filter(
    (task) => task.completed || task.status === 'done'
  ).length

  const pendingTasks = tasks.length - completedTasks
  const inProgressTasks = tasks.filter((task) => !task.completed && (task.status || 'todo') === 'in_progress').length

  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0

  const overdueTasks = tasks.filter(
    (task) => !task.completed && task.due_date && task.due_date < today()
  )

  const dueTodayTasks = tasks.filter(
    (task) => !task.completed && task.due_date === today()
  )

  const urgentTasks = tasks.filter(
    (task) => !task.completed && task.priority === 'urgent'
  )

  const userName =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'User'

  const firstName = userName.split(' ')[0]

  const formattedDate = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-latn' : 'en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

  // FILTERED TASKS
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        (task.description || '').toLowerCase().includes(search.toLowerCase()) ||
        (task.tags || []).some((tag) => tag.toLowerCase().includes(search.toLowerCase()))

      const status = task.completed ? 'done' : task.status || 'todo'

      const matchesStatus =
        filterStatus === 'all' || status === filterStatus

      const matchesPriority =
        filterPriority === 'all' || task.priority === filterPriority

      const matchesProject =
        filterProject === 'all' ||
        task.project_id === filterProject

      const matchesTag = filterTag === 'all' || (task.tags || []).includes(filterTag)

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesProject &&
        matchesTag
      )
    })
  }, [tasks, search, filterStatus, filterPriority, filterProject, filterTag])

  const allTags = useMemo(() => [...new Set(tasks.flatMap((x) => x.tags || []))].sort(), [tasks])
  const saveView = () => { const name = window.prompt(trStr('View name')); if (!name) return; const next = [...savedViews.filter((v) => v.name !== name), { name, filterStatus, filterPriority, filterProject, filterTag, search }]; setSavedViews(next); localStorage.setItem('clearday-views', JSON.stringify(next)) }
  const applyView = (v) => { setFilterStatus(v.filterStatus); setFilterPriority(v.filterPriority); setFilterProject(v.filterProject); setFilterTag(v.filterTag || 'all'); setSearch(v.search || '') }
  const removeView = (name) => { const next = savedViews.filter((v) => v.name !== name); setSavedViews(next); localStorage.setItem('clearday-views', JSON.stringify(next)) }

  // CALENDAR HELPERS
  const calendarYear = calendarDate.getFullYear()
  const calendarMonth = calendarDate.getMonth()
  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay()
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate()

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  function tasksForDay(day) {
    if (!day) return []

    const date = [
      calendarYear,
      String(calendarMonth + 1).padStart(2, '0'),
      String(day).padStart(2, '0'),
    ].join('-')

    return tasks.filter((task) => task.due_date === date)
  }

  function changeMonth(direction) {
    setCalendarDate(
      new Date(calendarYear, calendarMonth + direction, 1)
    )
  }

  // NOTIFICATIONS
  const notifications = [
    ...overdueTasks.map((task) => ({
      id: `overdue-${task.id}`,
      title: task.title,
      message: `Overdue since ${task.due_date}`,
      type: 'overdue',
    })),
    ...dueTodayTasks.map((task) => ({
      id: `today-${task.id}`,
      title: task.title,
      message: 'Due today',
      type: 'today',
    })),
  ]

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') return
    const key = `clearday-notified-${today()}`
    const already = sessionStorage.getItem(key)
    if (!already && (overdueTasks.length || dueTodayTasks.length)) {
      new Notification(trStr('Clearday: tasks need attention'), { body: trStr(`${overdueTasks.length} overdue · ${dueTodayTasks.length} due today`) })
      sessionStorage.setItem(key, '1')
    }
  }, [overdueTasks.length, dueTodayTasks.length])

  useEffect(() => { countsRef.current = { tasks: tasks.length, projects: projects.length, loading: tasksLoading } })
  useEffect(() => {
    if (!user || localStorage.getItem('clearday-onboarded')) return
    const id = setTimeout(() => { const c = countsRef.current; if (!c.loading && !c.tasks && !c.projects) setOnboardOpen(true) }, 1600)
    return () => clearTimeout(id)
  }, [user])

  async function finishOnboarding(projectName, taskTitle) {
    localStorage.setItem('clearday-onboarded', '1')
    setOnboardOpen(false)
    if (!projectName && !taskTitle) return
    let pid = null
    if (projectName) { const { data, error } = await supabase.from('projects').insert({ name: projectName, user_id: user.id }).select().single(); if (!error) pid = data.id }
    if (taskTitle) await supabase.from('tasks').insert({ title: taskTitle, priority: 'medium', due_date: today(), project_id: pid, tags: [], recurrence: 'none', subtasks: [], attachments: [], status: 'todo', completed: false, user_id: user.id })
    await Promise.all([loadProjects(), loadTasks()])
    setActivePage('today')
  }

  useEffect(() => {
    if (!user) return undefined
    const onKey = (e) => {
      const el = e.target; const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCmdOpen((o) => !o); return }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'n') { e.preventDefault(); setActivePage('tasks'); setShowTaskForm(true) }
      else if (k === '/') { e.preventDefault(); setActivePage('tasks'); setTimeout(() => searchRef.current?.focus(), 60) }
      else if (k === '?') setHelpOpen(true)
      else if (k === 't') setActivePage('today')
      else if (k === 'f') setFocusOpen(true)
      else if (k === 'escape') { setCmdOpen(false); setHelpOpen(false) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [user])

  const commands = [
    { id: 'new', label: t('newTask'), hint: 'N', run: () => { setActivePage('tasks'); setShowTaskForm(true) } },
    { id: 'focus', label: t('focusTimer'), hint: 'F', run: () => setFocusOpen(true) },
    ...['today', 'dashboard', 'tasks', 'projects', 'board', 'calendar', 'analytics', 'activity', 'notifications'].map((p) => ({ id: `go-${p}`, label: `${t('goTo')} ${t(`nav.${p}`)}`, hint: p === 'today' ? 'T' : '', run: () => setActivePage(p) })),
    { id: 'theme', label: `${t('theme')}: ${theme === 'dark' ? 'Light' : 'Dark'}`, run: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
    { id: 'lang', label: `${t('language')}: ${lang === 'ar' ? 'English' : 'العربية'}`, run: () => setLang(lang === 'ar' ? 'en' : 'ar') },
    { id: 'csv', label: t('exportCsv'), run: () => exportTasks(tasks, projects, 'csv') },
    { id: 'json', label: t('exportJson'), run: () => exportTasks(tasks, projects, 'json') },
    { id: 'keys', label: t('shortcuts'), hint: '?', run: () => setHelpOpen(true) },
    ...tasks.filter((x) => !x.completed).slice(0, 60).map((x) => ({ id: `task-${x.id}`, label: x.title, run: () => { setSelectedTask(x); setModal({ type: 'task-detail', task: x }) } })),
  ]

  // LOADING SCREEN
  if (authLoading) {
    return (
      <div className="app-loading">
        <LoaderCircle size={32} className="spin-icon" />
        <p>Loading Clearday...</p>
      </div>
    )
  }

  // PUBLIC LANDING PAGE + GOOGLE-ONLY AUTH
  if (!user) {
    return (
      <>
        <Suspense fallback={<div className="app-loading"><LoaderCircle size={32} className="spin-icon" /></div>}><Landing onLogin={handleGoogleLogin} busy={authBusy} lang={lang} setLang={setLang} /></Suspense>
        {toast && <div className={`tf-toast toast-${toast.type}`} role="status">{toast.message}</div>}
      </>
    )
  }

  // TASK ROW
  function renderTask(task, showDelete = false) {
    const isBusy = busyTaskIds.includes(task.id)
    const completed = task.completed || task.status === 'done'
    const project = projects.find((item) => item.id === task.project_id)
    const overdue =
      !completed && task.due_date && task.due_date < today()

    return (
      <div
        className={`task-row ${completed ? 'completed-row' : ''}`}
        key={task.id}
      >
        <button
          type="button"
          className={`task-check ${completed ? 'checked' : ''}`}
          onClick={() => toggleTask(task)}
          disabled={isBusy}
          aria-label={completed ? 'Mark task as pending' : 'Complete task'}
        >
          {isBusy ? (
            <LoaderCircle size={19} className="spin-icon" />
          ) : completed ? (
            <CheckCircle2 size={21} />
          ) : (
            <Circle size={21} />
          )}
        </button>

        <div className="task-main">
          <span className={completed ? 'task-done' : 'task-title'}>
            {task.title}
          </span>

          {task.description && <small className="task-description">{task.description}</small>}
          {(task.subtasks || []).length > 0 && <div className="subtask-list">{task.subtasks.map((sub) => <label key={sub.id}><input type="checkbox" checked={!!sub.completed} onChange={() => toggleSubtask(task, sub.id)} /><span className={sub.completed ? 'subtask-done' : ''}>{sub.title}</span></label>)}</div>}
          {(task.attachments || []).length > 0 && <div className="attachment-list">{task.attachments.map((file) => <button type="button" className="text-btn" key={file.path} onClick={() => openAttachment(file.path)}><Paperclip size={12} />{file.name}</button>)}</div>}

          <div className="task-meta">
            <span className={`priority-tag priority-${task.priority || 'medium'}`}>
              <Flag size={12} />
              {priorityLabels[task.priority] || 'Medium'}
            </span>

            {task.due_date && (
              <span className={overdue ? 'due-overdue' : 'due-date'}>
                <CalendarDays size={12} />
                {task.due_date}
              </span>
            )}

            {project && (
              <span className="project-tag">
                <FolderKanban size={12} />
                {project.name}
              </span>
            )}
          </div>
        </div>

        <div className="task-extra-meta">
          {(task.tags || []).map((tag) => <span className="task-tag" key={tag}>#{tag}</span>)}
          {task.recurrence && task.recurrence !== 'none' && <span className="task-tag"><Repeat size={11} /> {task.recurrence}</span>}
          {(task.subtasks || []).length > 0 && <span className="task-tag">{task.subtasks.filter((sub) => sub.completed).length}/{task.subtasks.length} subtasks</span>}
          {(task.attachments || []).length > 0 && <span className="task-tag"><Paperclip size={11} /> {task.attachments.length}</span>}
        </div>
        <span className={completed ? 'status-completed' : 'status-pending'}>{completed ? 'Completed' : statusLabels[task.status] || 'To do'}</span>
        {showDelete && <div className="task-actions"><button type="button" className="delete-btn" onClick={() => editTask(task)} title="Edit task" aria-label="Edit task"><Pencil size={16} /></button><button type="button" className="delete-btn" onClick={() => addSubtask(task)} title="Add subtask" aria-label="Add subtask"><Plus size={16} /></button><label className="delete-btn attachment-upload" title="Attach file"><Paperclip size={16} /><input type="file" hidden onChange={(event) => { uploadAttachment(task, event.target.files?.[0]); event.target.value = '' }} /></label></div>}
        {showDelete && (
          <button
            type="button"
            className="delete-btn"
            onClick={() => deleteTask(task.id)}
            disabled={isBusy}
            aria-label="Delete task"
            title="Delete task"
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>
    )
  }

  function pageTitle() {
    const titles = {
      today: t('nav.today'),
      dashboard: 'Dashboard',
      tasks: 'My Tasks',
      projects: 'Projects',
      board: 'Kanban Board',
      calendar: 'Calendar',
      analytics: 'Analytics',
      notifications: 'Notifications',
      activity: 'Activity History',
    }

    return titles[activePage] || 'Dashboard'
  }

  return (
    <div className={`dashboard theme-${theme}`}>
      <div className={`sidebar-backdrop ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)} aria-hidden="true" />
      {/* SIDEBAR */}
      <aside id="app-sidebar" className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <button className="drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={19} /></button>
        <div className="brand" aria-label="Clearday">
          <img
            src={`${import.meta.env.BASE_URL}logo.webp`}
            alt="Clearday Logo"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
              event.currentTarget.nextElementSibling.style.display = 'inline-flex'
            }}
          />
          <span className="brand-fallback">Clearday</span>
        </div>

        <p className="menu-label">{t('nav.workspace')}</p>

        <nav className="sidebar-nav" onClick={() => setMenuOpen(false)}>
          <button
            className={`menu-item ${activePage === 'today' ? 'active' : ''}`}
            aria-current={activePage === 'today' ? 'page' : undefined}
            onClick={() => setActivePage('today')}
          >
            <Sparkles size={19} />
            <span>{t('nav.today')}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'dashboard' ? 'active' : ''}`}
            aria-current={activePage === 'dashboard' ? 'page' : undefined}
            onClick={() => setActivePage('dashboard')}
          >
            <LayoutDashboard size={19} />
            <span>{t('nav.dashboard')}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'tasks' ? 'active' : ''}`}
            aria-current={activePage === 'tasks' ? 'page' : undefined}
            onClick={() => setActivePage('tasks')}
          >
            <ListTodo size={19} />
            <span>{t('nav.tasks')}</span>
            <span className="nav-count">{tasks.length}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'projects' ? 'active' : ''}`}
            aria-current={activePage === 'projects' ? 'page' : undefined}
            onClick={() => setActivePage('projects')}
          >
            <FolderKanban size={19} />
            <span>{t('nav.projects')}</span>
            <span className="nav-count">{projects.length}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'board' ? 'active' : ''}`}
            aria-current={activePage === 'board' ? 'page' : undefined}
            onClick={() => setActivePage('board')}
          >
            <LayoutGrid size={19} />
            <span>{t('nav.board')}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'calendar' ? 'active' : ''}`}
            aria-current={activePage === 'calendar' ? 'page' : undefined}
            onClick={() => setActivePage('calendar')}
          >
            <CalendarDays size={19} />
            <span>{t('nav.calendar')}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'analytics' ? 'active' : ''}`}
            aria-current={activePage === 'analytics' ? 'page' : undefined}
            onClick={() => setActivePage('analytics')}
          >
            <BarChart3 size={19} />
            <span>{t('nav.analytics')}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'activity' ? 'active' : ''}`}
            aria-current={activePage === 'activity' ? 'page' : undefined}
            onClick={() => setActivePage('activity')}
          >
            <History size={19} />
            <span>{t('nav.activity')}</span>
          </button>

          <button
            className={`menu-item ${activePage === 'notifications' ? 'active' : ''}`}
            aria-current={activePage === 'notifications' ? 'page' : undefined}
            onClick={() => setActivePage('notifications')}
          >
            <Bell size={19} />
            <span>{t('nav.notifications')}</span>
            {notifications.length > 0 && (
              <span className="notification-count">{notifications.length}</span>
            )}
          </button>
        </nav>

        <div className="sidebar-bottom" onClick={() => setMenuOpen(false)}>
          <button className="profile profile-settings-trigger" onClick={() => { setProfileName(userName); setProfileAvatar(user?.user_metadata?.avatar_url || user?.user_metadata?.picture || ''); setModal({ type: 'account' }) }}>
            <div className="avatar">
              <img
                src={
                  user?.user_metadata?.avatar_url ||
                  user?.user_metadata?.picture ||
                  ''
                }
                alt="Profile"
                referrerPolicy="no-referrer"
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                  event.currentTarget.nextElementSibling.style.display = 'flex'
                }}
              />
              <span className="avatar-fallback">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>

            <div className="profile-info">
              <strong>{userName}</strong>
              <small>Personal Account</small>
            </div>
          </button>

          <button className="sidebar-logout" onClick={handleSignOut}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <button className="hamburger" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen} aria-controls="app-sidebar"><Menu size={22} /></button>
          <div className="topbar-title">
            <p className="breadcrumb">Workspace / {pageTitle()}</p>
            <h1>{pageTitle()}</h1>
          </div>

          <div className="topbar-right">
            <QuickControls lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} onSearch={() => setCmdOpen(true)} t={t} />
            <button className="theme-toggle" onClick={() => { setProfileName(userName); setProfileAvatar(user?.user_metadata?.avatar_url || user?.user_metadata?.picture || ''); setModal({ type: 'account' }) }} aria-label="Account settings"><UserRound size={18} /></button>
            <button
              className="notification-button"
              onClick={() => setActivePage('notifications')}
              aria-label="Notifications"
            >
              <Bell size={19} />
              {notifications.length > 0 && (
                <span className="notification-dot" />
              )}
            </button>

            <button className="mobile-logout" onClick={handleSignOut} aria-label="Sign out"><LogOut size={18} /></button>
            <div className="date-label">
              <CalendarDays size={17} />
              <span>{formattedDate}</span>
            </div>
          </div>
        </header>

        {/* DASHBOARD */}
        {activePage === 'dashboard' && (
          <>
            <section className="welcome-banner">
              <div>
                <span className="welcome-tag">
                  <Sparkles size={14} />
                  YOUR PRODUCTIVITY SPACE
                </span>
                <h2>Make today count, {firstName}.</h2>
                <p>Small steps every day lead to big results.</p>
              </div>
              <BannerArt />
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon stat-purple"><ListTodo size={22} /></div>
                <span>Total Tasks</span>
                <strong>{tasks.length}</strong>
                
              </div>

              <div className="stat-card">
                <div className="stat-icon stat-orange"><Clock3 size={22} /></div>
                <span>In Progress</span>
                <strong>{inProgressTasks}</strong>
                
              </div>

              <div className="stat-card">
                <div className="stat-icon stat-green"><CheckCircle2 size={22} /></div>
                <span>Completed</span>
                <strong>{completedTasks}</strong>
                
              </div>

              <div className="stat-card">
                <div className="stat-icon stat-red"><AlertCircle size={22} /></div>
                <span>Overdue</span>
                <strong>{overdueTasks.length}</strong>
                
              </div>
            </section>

            <section className="workspace-card">
              <div className="section-header">
                <div>
                  <h2>Productivity Overview</h2>
                  <p>Your task completion progress.</p>
                </div>
                <span className="task-count">{progress}% Complete</span>
              </div>

              <div className="progress-area">
                <div className="progress-info">
                  <span>Overall progress</span>
                  <strong>{progress}%</strong>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>
            </section>

            <section className="dashboard-two-columns">
              <div className="workspace-card">
                <div className="section-header">
                  <div>
                    <h2>Recent Tasks</h2>
                    <p>Your latest activities.</p>
                  </div>
                  <button className="text-btn" onClick={() => setActivePage('tasks')}>
                    View all <ArrowRight size={16} />
                  </button>
                </div>

                {tasksLoading ? (
                  <div className="empty-state">
                    <LoaderCircle size={22} className="spin-icon" />
                    <p>Loading tasks...</p>
                  </div>
                ) : tasks.length === 0 ? (
                  <div className="empty-state">
                    <TasksArt />
                    <p>No tasks yet. Create your first task!</p>
                    <button className="text-btn" onClick={() => setActivePage('tasks')}>
                      Create a task <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  tasks.slice(0, 4).map((task) => renderTask(task))
                )}
              </div>

              <div className="workspace-card">
                <div className="section-header">
                  <div>
                    <h2>Upcoming</h2>
                    <p>Tasks due today and overdue.</p>
                  </div>
                  <CalendarClock size={20} />
                </div>

                {notifications.length === 0 ? (
                  <div className="empty-state">
                    <CaughtUpArt />
                    <p>You are all caught up!</p>
                  </div>
                ) : (
                  notifications.slice(0, 5).map((item) => (
                    <div className="notification-item" key={item.id}>
                      <AlertCircle size={18} />
                      <div>
                        <strong>{item.title}</strong>
                        <small>{item.message}</small>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        {/* TASKS */}
        {activePage === 'tasks' && (
          <section className="workspace-card">
            <div className="section-header">
              <div>
                <h2>My Tasks</h2>
                <p>Organize, search and manage your activities.</p>
              </div>

              <button className="add-btn" onClick={() => setShowTaskForm(!showTaskForm)}>
                {showTaskForm ? <X size={18} /> : <Plus size={18} />}
                {showTaskForm ? 'Close' : 'New Task'}
              </button>
            </div>

            {showTaskForm && (
              <form className="advanced-task-form" onSubmit={addTask}>
                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Task title"
                  maxLength={200}
                  required
                />

                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Description (optional)"
                  rows={2}
                />

                <div className="form-grid">
                  <label>
                    Priority
                    <select value={priority} onChange={(event) => setPriority(event.target.value)}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </label>

                  <label>
                    Due date
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(event) => setDueDate(event.target.value)}
                    />
                  </label>

                  <label>
                    Project
                    <select value={projectId} onChange={(event) => setProjectId(event.target.value)}>
                      <option value="">No project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>{project.name}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="form-grid task-extra-fields">
                  <label><span><Tag size={14} /> Tags (comma separated)</span><input value={tagsInput} onChange={(event) => setTagsInput(event.target.value)} placeholder="work, personal, study" /></label>
                  <label><span><Repeat size={14} /> Repeat</span><select value={recurrence} onChange={(event) => setRecurrence(event.target.value)}><option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label>
                </div>

                <button className="add-btn" type="submit" disabled={loading || !title.trim()}>
                  {loading ? <LoaderCircle size={18} className="spin-icon" /> : <Plus size={18} />}
                  {loading ? 'Adding...' : 'Create Task'}
                </button>
              </form>
            )}

            <ViewsBar views={savedViews} onApply={applyView} onSave={saveView} onRemove={removeView} onExport={(f) => exportTasks(tasks, projects, f)} t={t} />
              <div className="task-toolbar">
              <div className="search-box">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tasks..." ref={searchRef}
                />
              </div>

              <select value={filterTag} onChange={(event) => setFilterTag(event.target.value)} aria-label="Tag">
                <option value="all">{t('allTags')}</option>
                {allTags.map((tag) => <option key={tag} value={tag}>#{tag}</option>)}
              </select>

              <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
                <option value="all">All statuses</option>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Completed</option>
              </select>

              <select value={filterPriority} onChange={(event) => setFilterPriority(event.target.value)}>
                <option value="all">All priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <select value={filterProject} onChange={(event) => setFilterProject(event.target.value)}>
                <option value="all">All projects</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>

              <button
                className={`view-toggle ${taskView === 'list' ? 'selected' : ''}`}
                onClick={() => setTaskView('list')}
                aria-label="List view"
              >
                <List size={18} />
              </button>

              <button
                className={`view-toggle ${taskView === 'grid' ? 'selected' : ''}`}
                onClick={() => setTaskView('grid')}
                aria-label="Grid view"
              >
                <LayoutGrid size={18} />
              </button>
            </div>

            {tasksLoading ? (
              <div className="empty-state">
                <LoaderCircle size={22} className="spin-icon" />
                <p>Loading tasks...</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="empty-state">
                <TasksArt />
                <p>No matching tasks found.</p>
              </div>
            ) : (
              <div className={taskView === 'grid' ? 'tasks-grid' : 'tasks-list'}>
                {filteredTasks.map((task) => renderTask(task, true))}
              </div>
            )}
          </section>
        )}

        {/* PROJECTS */}
        {activePage === 'projects' && (
          <section className="workspace-card">
            <div className="section-header">
              <div>
                <h2>Projects</h2>
                <p>Group your tasks into projects.</p>
              </div>
            </div>

            <form className="project-form" onSubmit={addProject}>
              <input
                value={newProject}
                onChange={(event) => setNewProject(event.target.value)}
                placeholder="Enter a project name..."
                maxLength={80}
              />
              <button className="add-btn" type="submit" disabled={!newProject.trim()}>
                <Plus size={18} /> Add Project
              </button>
            </form>

            {projects.length === 0 ? (
              <div className="empty-state">
                <ProjectsArt />
                <p>No projects yet. Create your first project above.</p>
              </div>
            ) : (
              <div className="projects-grid">
                {projects.map((project) => {
                  const projectTasks = tasks.filter((task) => task.project_id === project.id)
                  const done = projectTasks.filter((task) => task.completed || task.status === 'done').length

                  return (
                    <div className="project-card" key={project.id}>
                      <div className="project-card-top">
                        <div className="project-icon"><FolderKanban size={22} /></div>
                        <button className="delete-btn project-edit-btn" onClick={() => renameProject(project)} aria-label={`Rename ${project.name}`}><Pencil size={16} /></button>
                        <button className="delete-btn" onClick={() => deleteProject(project.id)} aria-label={`Delete ${project.name}`}>
                          <Trash2 size={17} />
                        </button>
                      </div>
                      <h3>{project.name}</h3>
                      <p>{projectTasks.length} tasks · {done} completed</p>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${projectTasks.length ? (done / projectTasks.length) * 100 : 0}%`,
                          }}
                        />
                      </div>
                      <button
                        className="text-btn"
                        onClick={() => {
                          setFilterProject(project.id)
                          setActivePage('tasks')
                        }}
                      >
                        View tasks <ArrowRight size={15} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )}

        {activePage === 'today' && (
          <TodayPage tasks={tasks} projects={projects} t={t} onToggle={toggleTask} onOpen={(task) => { setSelectedTask(task); setModal({ type: 'task-detail', task }) }}
            onFocus={(task) => { setFocusTaskId(task.id); setFocusOpen(true) }} onAdd={() => { setActivePage('tasks'); setShowTaskForm(true) }} />
        )}

        {activePage === 'analytics' && <StreakPanel tasks={tasks} t={t} />}

        {/* KANBAN BOARD */}
        {activePage === 'board' && (
          <section className="workspace-card">
            <div className="section-header">
              <div>
                <h2>Kanban Board</h2>
                <p>Track tasks by their current status.</p>
              </div>
              <span className="task-count">{tasks.length} Tasks</span>
            </div>

            <div className="kanban-board">
              {['todo', 'in_progress', 'done'].map((status) => {
                const columnTasks = tasks.filter((task) =>
                  status === 'done'
                    ? task.completed || task.status === 'done'
                    : !task.completed && (task.status || 'todo') === status
                )

                return (
                  <div className="kanban-column" key={status} onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleKanbanDrop(event, status)}>
                    <div className="kanban-heading">
                      <h3>{statusLabels[status]}</h3>
                      <span>{columnTasks.length}</span>
                    </div>

                    {columnTasks.map((task) => (
                      <div className="kanban-card" key={task.id} draggable onDragStart={() => setDraggedTaskId(task.id)} onDragEnd={() => setDraggedTaskId(null)}>
                        <div className="kanban-card-top">
                          <span className={`priority-tag priority-${task.priority || 'medium'}`}>
                            {priorityLabels[task.priority] || 'Medium'}
                          </span>
                        </div>
                        <h4>{task.title}</h4>
                        {task.description && <p>{task.description}</p>}
                        {task.due_date && <small>Due: {task.due_date}</small>}

                        <select
                          value={status}
                          onChange={(event) => updateTaskStatus(task, event.target.value)}
                          disabled={busyTaskIds.includes(task.id)}
                        >
                          <option value="todo">To do</option>
                          <option value="in_progress">In progress</option>
                          <option value="done">Completed</option>
                        </select>
                      </div>
                    ))}

                    {columnTasks.length === 0 && (
                      <p className="kanban-empty">No tasks here.</p>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* CALENDAR */}
        {activePage === 'calendar' && (
          <section className="workspace-card">
            <div className="section-header">
              <div>
                <h2>Calendar</h2>
                <p>Tasks organized by their due dates.</p>
              </div>
              <div className="calendar-controls">
                <button className="view-toggle" onClick={() => changeMonth(-1)} aria-label="Previous month">
                  <ChevronLeft size={18} />
                </button>
                <strong>
                  {calendarDate.toLocaleDateString(lang === 'ar' ? 'ar-u-nu-latn' : 'en', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </strong>
                <button className="view-toggle" onClick={() => changeMonth(1)} aria-label="Next month">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div className="calendar-weekday" key={day}>{day}</div>
              ))}

              {calendarCells.map((day, index) => {
                const dayTasks = tasksForDay(day)
                const isToday =
                  day &&
                  calendarYear === new Date().getFullYear() &&
                  calendarMonth === new Date().getMonth() &&
                  day === new Date().getDate()

                return (
                  <div className={`calendar-day ${isToday ? 'calendar-today' : ''}`} key={index} onDragOver={(event) => day && event.preventDefault()} onDrop={(event) => day && handleCalendarDrop(event, `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)}>
                    {day && (
                      <>
                        <strong>{day}</strong>
                        <div className="calendar-day-tasks">
                          {dayTasks.slice(0, 3).map((task) => (
                            <button type="button"
                              className={`calendar-task ${task.completed ? 'calendar-task-done' : ''}`}
                              key={task.id}
                              draggable
                              onDragStart={() => setDraggedTaskId(task.id)}
                              onDragEnd={() => setDraggedTaskId(null)}
                              title={`Open task: ${task.title}`}
                              onClick={() => { setSelectedTask(task); setModal({ type: 'task-detail', task }) }}
                            >
                              {task.title}
                            </button>
                          ))}
                          {dayTasks.length > 3 && (
                            <small>+{dayTasks.length - 3} more</small>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* ANALYTICS */}
        {activePage === 'analytics' && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon stat-purple"><ListTodo size={22} /></div>
                <span>Total Tasks</span>
                <strong>{tasks.length}</strong>
                <small>All tasks</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon stat-green"><CheckCircle2 size={22} /></div>
                <span>Completed</span>
                <strong>{completedTasks}</strong>
                <small>{progress}% completion rate</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon stat-red"><AlertCircle size={22} /></div>
                <span>Overdue</span>
                <strong>{overdueTasks.length}</strong>
                <small>Past due date</small>
              </div>
              <div className="stat-card">
                <div className="stat-icon stat-orange"><Flag size={22} /></div>
                <span>Urgent</span>
                <strong>{urgentTasks.length}</strong>
                <small>Urgent open tasks</small>
              </div>
            </section>

            <section className="workspace-card">
              <div className="section-header">
                <div>
                  <h2>Completion Report</h2>
                  <p>Your overall task performance.</p>
                </div>
                <BarChart3 size={22} />
              </div>

              <div className="analytics-progress">
                <div className="analytics-number">{progress}%</div>
                <div>
                  <h3>Tasks completed</h3>
                  <p>{completedTasks} out of {tasks.length} tasks completed.</p>
                </div>
              </div>

              <div className="progress-track analytics-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>

              <div className="analytics-breakdown">
                <div>
                  <span className="legend-dot legend-done" />
                  Completed <strong>{completedTasks}</strong>
                </div>
                <div>
                  <span className="legend-dot legend-pending" />
                  Remaining <strong>{pendingTasks}</strong>
                </div>
              </div>
            </section>

            <section className="workspace-card">
              <div className="section-header">
                <div>
                  <h2>Priority Breakdown</h2>
                  <p>Distribution of your tasks by priority.</p>
                </div>
              </div>

              {['urgent', 'high', 'medium', 'low'].map((level) => {
                const count = tasks.filter((task) => task.priority === level).length
                const percentage = tasks.length ? (count / tasks.length) * 100 : 0

                return (
                  <div className="priority-analytics-row" key={level}>
                    <span>{priorityLabels[level]}</span>
                    <div className="progress-track">
                      <div
                        className={`progress-fill priority-fill-${level}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <strong>{count}</strong>
                  </div>
                )
              })}
            </section>
          </>
        )}

        {/* ACTIVITY HISTORY */}
        {activePage === 'activity' && (
          <section className="workspace-card"><div className="section-header"><div><h2>Activity History</h2><p>A recent timeline of changes in your workspace.</p></div><span className="task-count">{activity.length} Events</span></div>{activity.length ? <div className="activity-list">{activity.map((item) => <div className="activity-row" key={item.id}><span className="activity-dot" /><div><strong>{String(item.action || 'activity').replaceAll('_', ' ')}</strong><p>{item.details}</p><small>{new Date(item.created_at).toLocaleString()}</small></div></div>)}</div> : <div className="empty-state"><ActivityArt /><p>No activity yet. Your task and project changes will appear here.</p></div>}</section>
        )}

        {/* NOTIFICATIONS */}
        {activePage === 'notifications' && (
          <section className="workspace-card">
            <div className="section-header">
              <div>
                <h2>Notifications</h2>
                <p>Tasks that need your attention.</p>
              </div>
              <div className="notification-settings"><span className="task-count">{notifications.length} Alerts</span><button className="text-btn" onClick={async () => { if (!('Notification' in window)) { notify('Browser notifications are not supported.', 'error'); return } const permission = await Notification.requestPermission(); if (permission === 'granted') { new Notification('Clearday notifications enabled'); } else notify('Notification permission was not granted.', 'error') }}>Enable browser alerts</button></div>
            </div>

            {notifications.length === 0 ? (
              <div className="empty-state">
                <CaughtUpArt />
                <p>No notifications. You're all caught up!</p>
              </div>
            ) : (
              <div className="notifications-list">
                {notifications.map((item) => (
                  <div className={`notification-item notification-${item.type}`} key={item.id}>
                    <AlertCircle size={20} />
                    <div>
                      <strong>{item.title}</strong>
                      <small>{item.message}</small>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => setActivePage('tasks')}
                    >
                      View tasks <ArrowRight size={15} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} commands={commands} t={t} />
        <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} t={t} />
        <Pomodoro open={focusOpen} setOpen={setFocusOpen} tasks={tasks} taskId={focusTaskId} setTaskId={setFocusTaskId} t={t} />
        <Onboarding open={onboardOpen} onDone={finishOnboarding} t={t} />

        <footer className="dashboard-footer">
          <UserRound size={15} />
          Clearday © 2026 · Built for better productivity.
        </footer>
      </main>
      {modal && <div className="tf-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null) }}>
        <section className="tf-modal" role="dialog" aria-modal="true" aria-label="Dialog">
          <button className="tf-modal-close" onClick={() => setModal(null)} aria-label="Close"><X size={19}/></button>
          {modal.type === 'account' && <>
            <span className="modal-kicker">PERSONALIZATION</span><h2>Account settings</h2><p className="modal-subtitle">Manage your profile. Your password and security are handled by your Google account.</p>
            <form className="tf-form" onSubmit={saveProfile}>
              <label>Display name<input value={profileName} onChange={e => setProfileName(e.target.value)} placeholder="Your name" required /></label>
              <label>Profile image URL<input value={profileAvatar} onChange={e => setProfileAvatar(e.target.value)} placeholder="https://example.com/avatar.jpg" /></label>
              <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(null)}>Cancel</button><button className="add-btn" type="submit">Save profile</button></div>
            </form>
            <div className="account-email">Signed in as <strong>{user.email}</strong></div>
          </>}
          {modal.type === 'edit-task' && selectedTask && <><span className="modal-kicker">TASK MANAGEMENT</span><h2>Edit task</h2><p className="modal-subtitle">Update the details and keep your plan on track.</p><form className="tf-form" onSubmit={saveTaskEdit}><label>Task title<input name="title" defaultValue={selectedTask.title} required /></label><label>Description<textarea name="description" defaultValue={selectedTask.description || ''} rows="3" /></label><div className="tf-two-col"><label>Priority<select name="priority" defaultValue={selectedTask.priority || 'medium'}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></label><label>Due date<input type="date" name="due_date" defaultValue={selectedTask.due_date || ''} /></label></div><label>Tags <small>(comma separated)</small><input name="tags" defaultValue={(selectedTask.tags || []).join(', ')} /></label><label>Repeat<select name="recurrence" defaultValue={selectedTask.recurrence || 'none'}><option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(null)}>Cancel</button><button className="add-btn">Save changes</button></div></form></>}
          {modal.type === 'rename-project' && <><span className="modal-kicker">PROJECT SETTINGS</span><h2>Rename project</h2><form className="tf-form" onSubmit={saveProjectName}><label>Project name<input name="name" defaultValue={modal.project?.name || ''} required autoFocus /></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(null)}>Cancel</button><button className="add-btn">Save name</button></div></form></>}
          {modal.type === 'add-subtask' && <><span className="modal-kicker">TASK CHECKLIST</span><h2>Add a subtask</h2><p className="modal-subtitle">Break “{modal.task?.title}” into a smaller step.</p><form className="tf-form" onSubmit={saveSubtask}><label>Subtask title<input name="title" placeholder="What needs to be done?" required autoFocus /></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(null)}>Cancel</button><button className="add-btn">Add subtask</button></div></form></>}
          {modal.type === 'task-detail' && modal.task && <><span className="modal-kicker">CALENDAR TASK</span><h2>{modal.task.title}</h2><p className="modal-subtitle">{modal.task.description || 'No description added.'}</p><div className="task-detail-meta"><span>{modal.task.due_date || 'No due date'}</span><span>{priorityLabels[modal.task.priority] || 'Medium'} priority</span><span>{modal.task.completed ? statusLabels.done : statusLabels[modal.task.status] || 'To do'}</span></div><div className="modal-actions"><button className="secondary-btn" onClick={() => { setSelectedTask(modal.task); setModal({ type: 'edit-task', task: modal.task }) }}><Pencil size={15}/> Edit task</button><button className="add-btn" onClick={() => { setActivePage('tasks'); setModal(null) }}>Open tasks</button></div></>}
          {(modal.type === 'confirm-delete-task' || modal.type === 'confirm-delete-project') && <><div className="danger-icon"><Trash2 size={22}/></div><h2>Delete {modal.type === 'confirm-delete-task' ? 'task' : 'project'}?</h2><p className="modal-subtitle">{modal.type === 'confirm-delete-task' ? `“${modal.task?.title || 'This task'}” will be permanently deleted. This action cannot be undone.` : `“${modal.project?.name || 'This project'}” will be deleted. Its tasks will remain.`}</p><div className="modal-actions"><button className="secondary-btn" onClick={() => setModal(null)}>Keep it</button><button className="danger-btn" onClick={confirmDelete}>Delete permanently</button></div></>}
        </section>
      </div>}
      {toast && <div className={`tf-toast toast-${toast.type}`} role="status">{toast.type === 'error' ? <AlertCircle size={17}/> : <CheckCircle2 size={17}/>} {toast.message}{toast.action && <button className="toast-undo" onClick={() => { toast.action.run(); setToast(null) }}>{toast.action.label}</button>}</div>}
    </div>
  )
}

export default App
