import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock3,
  Download,
  Edit3,
  FileText,
  Filter,
  Flag,
  FolderKanban,
  ListTodo,
  Menu,
  Moon,
  Pin,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Tag,
  Trash2,
  X,
} from "lucide-react";

const STORAGE_KEY = "notevault.local.notes.v1";
const TODOS_KEY = "notevault.local.todos.v1";
const THEME_KEY = "notevault.local.theme.v2";

const defaultNotes = [
  {
    id: crypto.randomUUID(),
    title: "Welcome to your notes",
    body: "Tap the plus button to add a new note. Everything stays saved on this device until you delete it.",
    tags: ["personal", "local"],
    priority: "high",
    color: "amber",
    pinned: true,
    archived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const defaultTodos = [
  {
    id: crypto.randomUUID(),
    title: "Plan tomorrow's top 3 tasks",
    description: "Use the Todo workspace to track priorities, due dates, projects, tags, and smaller checklist items.",
    project: "Personal",
    dueDate: new Date().toISOString().slice(0, 10),
    priority: "high",
    status: "todo",
    tags: ["planning"],
    checklist: [
      { id: crypto.randomUUID(), text: "Add a task", done: false },
      { id: crypto.randomUUID(), text: "Mark it complete", done: false },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const emptyForm = {
  title: "",
  body: "",
  tags: "",
  priority: "medium",
  color: "stone",
};

const emptyTodoForm = {
  title: "",
  description: "",
  project: "Personal",
  dueDate: "",
  priority: "medium",
  status: "todo",
  tags: "",
  checklist: "",
};

const cardColors = {
  stone: "note-stone",
  amber: "note-amber",
  mint: "note-mint",
  sky: "note-sky",
  rose: "note-rose",
  ink: "note-ink",
};

const colorLabels = {
  stone: "Paper",
  amber: "Sand",
  mint: "Sage",
  sky: "Sky",
  rose: "Blush",
  ink: "Night",
};

const priorityStyles = {
  low: "priority-low",
  medium: "priority-medium",
  high: "priority-high",
};

const filters = ["all", "pinned", "active", "archived"];
const todoFilters = ["all", "today", "upcoming", "completed"];

function normalizeNote(note) {
  const now = new Date().toISOString();

  return {
    id: note.id || crypto.randomUUID(),
    title: note.title || "Untitled note",
    body: note.body || note.details || "",
    tags: Array.isArray(note.tags) ? note.tags : [],
    priority: ["low", "medium", "high"].includes(note.priority) ? note.priority : "medium",
    color: cardColors[note.color] ? note.color : "stone",
    pinned: Boolean(note.pinned),
    archived: Boolean(note.archived),
    createdAt: note.createdAt || now,
    updatedAt: note.updatedAt || now,
  };
}

function normalizeTodo(todo) {
  const now = new Date().toISOString();

  return {
    id: todo.id || crypto.randomUUID(),
    title: todo.title || "Untitled task",
    description: todo.description || "",
    project: todo.project || "Personal",
    dueDate: todo.dueDate || "",
    priority: ["low", "medium", "high"].includes(todo.priority) ? todo.priority : "medium",
    status: ["todo", "in-progress", "done"].includes(todo.status) ? todo.status : "todo",
    tags: Array.isArray(todo.tags) ? todo.tags : [],
    checklist: Array.isArray(todo.checklist)
      ? todo.checklist.map((item) => ({
          id: item.id || crypto.randomUUID(),
          text: item.text || "Checklist item",
          done: Boolean(item.done),
        }))
      : [],
    createdAt: todo.createdAt || now,
    updatedAt: todo.updatedAt || now,
  };
}

function loadNotes() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaultNotes;

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return defaultNotes;

    return parsed.map(normalizeNote);
  } catch (error) {
    console.error("Unable to load notes from localStorage", error);
    return defaultNotes;
  }
}

function loadTodos() {
  try {
    const stored = localStorage.getItem(TODOS_KEY);
    if (!stored) return defaultTodos;

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return defaultTodos;

    return parsed.map(normalizeTodo);
  } catch (error) {
    console.error("Unable to load todos from localStorage", error);
    return defaultTodos;
  }
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

function formatDueDate(value) {
  if (!value) return "No due date";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function getDueState(value, complete = false) {
  if (complete) return { className: "due-done", label: "Done" };
  if (!value) return { className: "due-none", label: "No date" };

  const today = new Date();
  const due = new Date(`${value}T00:00:00`);
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const days = Math.round((due - today) / 86400000);

  if (days < 0) return { className: "due-overdue", label: `${Math.abs(days)}d overdue` };
  if (days === 0) return { className: "due-today", label: "Due today" };
  if (days <= 2) return { className: "due-soon", label: `Due in ${days}d` };
  if (days <= 7) return { className: "due-week", label: "This week" };
  return { className: "due-later", label: "Later" };
}

function parseList(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function App() {
  const [notes, setNotes] = useState(loadNotes);
  const [todos, setTodos] = useState(loadTodos);
  const [form, setForm] = useState(emptyForm);
  const [todoForm, setTodoForm] = useState(emptyTodoForm);
  const [editingId, setEditingId] = useState(null);
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [query, setQuery] = useState("");
  const [todoQuery, setTodoQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeTodoFilter, setActiveTodoFilter] = useState("all");
  const [selectedTag, setSelectedTag] = useState("all");
  const [selectedProject, setSelectedProject] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [saveStatus, setSaveStatus] = useState("Saved locally");
  const [todoStatus, setTodoStatus] = useState("Tasks saved locally");
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || "light");
  const [showSplash, setShowSplash] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [todoEditorOpen, setTodoEditorOpen] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState("notes");

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 3400);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch (error) {
      console.error("Unable to save notes to localStorage", error);
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
    } catch (error) {
      console.error("Unable to save todos to localStorage", error);
    }
  }, [todos]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const tags = useMemo(() => {
    const tagSet = new Set();
    notes.forEach((note) => note.tags.forEach((tagName) => tagSet.add(tagName)));
    return [...tagSet].sort((a, b) => a.localeCompare(b));
  }, [notes]);

  const todoProjects = useMemo(() => {
    const projectSet = new Set(todos.map((todo) => todo.project).filter(Boolean));
    return [...projectSet].sort((a, b) => a.localeCompare(b));
  }, [todos]);

  const stats = useMemo(() => {
    const active = notes.filter((note) => !note.archived).length;
    return {
      total: notes.length,
      active,
      archived: notes.length - active,
      pinned: notes.filter((note) => note.pinned).length,
    };
  }, [notes]);

  const todoStats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      total: todos.length,
      open: todos.filter((todo) => todo.status !== "done").length,
      today: todos.filter((todo) => todo.dueDate === today && todo.status !== "done").length,
      completed: todos.filter((todo) => todo.status === "done").length,
    };
  }, [todos]);

  const monthOptions = useMemo(() => {
    const formatter = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" });
    const months = new Map();

    notes.forEach((note) => {
      const date = new Date(note.updatedAt || note.createdAt);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      months.set(value, formatter.format(date));
    });

    return [...months.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => b.value.localeCompare(a.value));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();

    return notes
      .filter((note) => {
        const noteDate = new Date(note.updatedAt || note.createdAt);
        const noteMonth = `${noteDate.getFullYear()}-${String(noteDate.getMonth() + 1).padStart(2, "0")}`;

        if (selectedMonth !== "all" && noteMonth !== selectedMonth) return false;
        if (activeFilter === "pinned" && !note.pinned) return false;
        if (activeFilter === "active" && note.archived) return false;
        if (activeFilter === "archived" && !note.archived) return false;
        if (selectedTag !== "all" && !note.tags.includes(selectedTag)) return false;
        if (!cleanQuery) return true;

        return [note.title, note.body, note.priority, ...note.tags]
          .join(" ")
          .toLowerCase()
          .includes(cleanQuery);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
  }, [activeFilter, notes, query, selectedMonth, selectedTag]);

  const filteredTodos = useMemo(() => {
    const cleanQuery = todoQuery.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);

    return todos
      .filter((todo) => {
        if (selectedProject !== "all" && todo.project !== selectedProject) return false;
        if (activeTodoFilter === "today" && todo.dueDate !== today) return false;
        if (activeTodoFilter === "upcoming" && (!todo.dueDate || todo.dueDate < today || todo.status === "done")) return false;
        if (activeTodoFilter === "completed" && todo.status !== "done") return false;
        if (!cleanQuery) return true;

        return [todo.title, todo.description, todo.project, todo.priority, todo.status, ...todo.tags]
          .join(" ")
          .toLowerCase()
          .includes(cleanQuery);
      })
      .sort((a, b) => {
        if (a.status === "done" && b.status !== "done") return 1;
        if (a.status !== "done" && b.status === "done") return -1;
        if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        if (a.dueDate && !b.dueDate) return -1;
        if (!a.dueDate && b.dueDate) return 1;
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
  }, [activeTodoFilter, selectedProject, todoQuery, todos]);

  const startNewNote = () => {
    setEditingId(null);
    setForm(emptyForm);
    setEditorOpen(true);
  };

  const startNewTodo = () => {
    setEditingTodoId(null);
    setTodoForm(emptyTodoForm);
    setTodoEditorOpen(true);
  };

  const editNote = (note) => {
    setEditingId(note.id);
    setForm({
      title: note.title,
      body: note.body,
      tags: note.tags.join(", "),
      priority: note.priority,
      color: note.color,
    });
    setEditorOpen(true);
  };

  const editTodo = (todo) => {
    setEditingTodoId(todo.id);
    setTodoForm({
      title: todo.title,
      description: todo.description,
      project: todo.project,
      dueDate: todo.dueDate,
      priority: todo.priority,
      status: todo.status,
      tags: todo.tags.join(", "),
      checklist: todo.checklist.map((item) => item.text).join(", "),
    });
    setTodoEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setSaveStatus("Saved locally");
  };

  const closeTodoEditor = () => {
    setTodoEditorOpen(false);
    setEditingTodoId(null);
    setTodoForm(emptyTodoForm);
    setTodoStatus("Tasks saved locally");
  };

  const handleChange = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setSaveStatus(editingId ? "Editing draft" : "Drafting");
  };

  const handleTodoChange = (field, value) => {
    setTodoForm((current) => ({ ...current, [field]: value }));
    setTodoStatus(editingTodoId ? "Editing task" : "Drafting task");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const title = form.title.trim();
    const body = form.body.trim();
    const parsedTags = parseList(form.tags).map((tagName) => tagName.toLowerCase()).slice(0, 6);

    if (!title && !body) {
      setSaveStatus("Add a title or note body first");
      return;
    }

    const now = new Date().toISOString();

    if (editingId) {
      setNotes((current) =>
        current.map((note) =>
          note.id === editingId
            ? {
                ...note,
                title: title || "Untitled note",
                body,
                tags: [...new Set(parsedTags)],
                priority: form.priority,
                color: form.color,
                updatedAt: now,
              }
            : note,
        ),
      );
    } else {
      setNotes((current) => [
        {
          id: crypto.randomUUID(),
          title: title || "Untitled note",
          body,
          tags: [...new Set(parsedTags)],
          priority: form.priority,
          color: form.color,
          pinned: false,
          archived: false,
          createdAt: now,
          updatedAt: now,
        },
        ...current,
      ]);
    }

    closeEditor();
  };

  const handleTodoSubmit = (event) => {
    event.preventDefault();

    const title = todoForm.title.trim();
    if (!title) {
      setTodoStatus("Add a task title first");
      return;
    }

    const parsedTags = parseList(todoForm.tags).map((tagName) => tagName.toLowerCase()).slice(0, 6);
    const checklist = parseList(todoForm.checklist).map((item) => ({
      id: crypto.randomUUID(),
      text: item,
      done: false,
    }));
    const now = new Date().toISOString();

    if (editingTodoId) {
      setTodos((current) =>
        current.map((todo) =>
          todo.id === editingTodoId
            ? {
                ...todo,
                title,
                description: todoForm.description.trim(),
                project: todoForm.project.trim() || "Personal",
                dueDate: todoForm.dueDate,
                priority: todoForm.priority,
                status: todoForm.status,
                tags: [...new Set(parsedTags)],
                checklist: checklist.map((item) => {
                  const previous = todo.checklist.find((oldItem) => oldItem.text.toLowerCase() === item.text.toLowerCase());
                  return previous ? { ...item, id: previous.id, done: previous.done } : item;
                }),
                updatedAt: now,
              }
            : todo,
        ),
      );
    } else {
      setTodos((current) => [
        {
          id: crypto.randomUUID(),
          title,
          description: todoForm.description.trim(),
          project: todoForm.project.trim() || "Personal",
          dueDate: todoForm.dueDate,
          priority: todoForm.priority,
          status: todoForm.status,
          tags: [...new Set(parsedTags)],
          checklist,
          createdAt: now,
          updatedAt: now,
        },
        ...current,
      ]);
    }

    closeTodoEditor();
  };

  const updateNote = (id, changes) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === id ? { ...note, ...changes, updatedAt: new Date().toISOString() } : note,
      ),
    );
    setSaveStatus("Saved locally");
  };

  const updateTodo = (id, changes) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, ...changes, updatedAt: new Date().toISOString() } : todo,
      ),
    );
    setTodoStatus("Tasks saved locally");
  };

  const toggleChecklistItem = (todoId, itemId) => {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === todoId
          ? {
              ...todo,
              checklist: todo.checklist.map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
              updatedAt: new Date().toISOString(),
            }
          : todo,
      ),
    );
    setTodoStatus("Tasks saved locally");
  };

  const deleteNote = (id) => {
    const note = notes.find((item) => item.id === id);
    const confirmed = window.confirm(`Delete "${note?.title || "this note"}" forever?`);
    if (!confirmed) return;

    setNotes((current) => current.filter((item) => item.id !== id));
    setSaveStatus("Saved locally");
    if (editingId === id) closeEditor();
  };

  const deleteTodo = (id) => {
    const todo = todos.find((item) => item.id === id);
    const confirmed = window.confirm(`Delete "${todo?.title || "this task"}" forever?`);
    if (!confirmed) return;

    setTodos((current) => current.filter((item) => item.id !== id));
    setTodoStatus("Tasks saved locally");
    if (editingTodoId === id) closeTodoEditor();
  };

  const downloadReport = () => {
    const reportMonth = monthOptions.find((month) => month.value === selectedMonth)?.label || "All months";
    const reportDate = new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const lines = [
      "My Notes Report",
      `Generated: ${reportDate}`,
      `Month: ${reportMonth}`,
      `Filter: ${activeFilter}`,
      `Tag: ${selectedTag === "all" ? "All tags" : `#${selectedTag}`}`,
      `Total notes in report: ${filteredNotes.length}`,
      "",
      "----------------------------------------",
      "",
      ...filteredNotes.flatMap((note, index) => [
        `${index + 1}. ${note.title}`,
        `Updated: ${formatDate(note.updatedAt)}`,
        `Priority: ${note.priority}`,
        `Status: ${note.archived ? "Archived" : "Active"}${note.pinned ? ", Pinned" : ""}`,
        `Tags: ${note.tags.length ? note.tags.map((tagName) => `#${tagName}`).join(", ") : "No tags"}`,
        "",
        note.body || "No details added.",
        "",
        "----------------------------------------",
        "",
      ]),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const monthSlug = selectedMonth === "all" ? "all-months" : selectedMonth;

    link.href = url;
    link.download = `my-notes-report-${monthSlug}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setSidebarOpen(false);
  };

  const downloadTodoReport = () => {
    const reportDate = new Intl.DateTimeFormat("en", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date());

    const lines = [
      "My Todo Report",
      `Generated: ${reportDate}`,
      `Filter: ${activeTodoFilter}`,
      `Project: ${selectedProject === "all" ? "All projects" : selectedProject}`,
      `Total tasks in report: ${filteredTodos.length}`,
      "",
      "----------------------------------------",
      "",
      ...filteredTodos.flatMap((todo, index) => [
        `${index + 1}. ${todo.title}`,
        `Project: ${todo.project}`,
        `Due: ${formatDueDate(todo.dueDate)}`,
        `Priority: ${todo.priority}`,
        `Status: ${todo.status}`,
        `Tags: ${todo.tags.length ? todo.tags.map((tagName) => `#${tagName}`).join(", ") : "No tags"}`,
        "",
        todo.description || "No details added.",
        "",
        ...todo.checklist.map((item) => `- [${item.done ? "x" : " "}] ${item.text}`),
        "",
        "----------------------------------------",
        "",
      ]),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-todo-report.txt";
    link.click();
    URL.revokeObjectURL(url);
    setSidebarOpen(false);
  };

  const switchWorkspace = (workspace) => {
    setActiveWorkspace(workspace);
    setSidebarOpen(false);
  };

  const themeLabel = theme === "dark" ? "Dark" : "Light";
  const visibleTitle = activeFilter === "all" ? "All Notes" : `${activeFilter.charAt(0).toUpperCase()}${activeFilter.slice(1)} Notes`;
  const todoVisibleTitle = activeTodoFilter === "all" ? "All Tasks" : `${activeTodoFilter.charAt(0).toUpperCase()}${activeTodoFilter.slice(1)} Tasks`;
  const isTodoWorkspace = activeWorkspace === "todos";

  if (showSplash) {
    return (
      <main className={`splash-screen ${theme === "dark" ? "dark" : "light"}`}>
        <div className="splash-orb">
          <Sparkles size={38} />
        </div>
        <p className="splash-kicker">Private notes</p>
        <h1>Welcome to your notes</h1>
        <div className="theme-chip">
          {theme === "dark" ? <Moon size={16} /> : <Sun size={16} />}
          {themeLabel} theme
        </div>
        <div className="loading-wrap" aria-label="Loading notes app">
          <span />
        </div>
      </main>
    );
  }

  return (
    <main className={`mobile-shell ${theme === "dark" ? "dark" : "light"}`}>
      <div className="phone-frame">
        <header className="app-topbar">
          <button type="button" className="round-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div>
            <p>{isTodoWorkspace ? todoStatus : saveStatus}</p>
            <h1>{isTodoWorkspace ? "My Tasks" : "My Notes"}</h1>
          </div>
          <button type="button" className="round-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        {isTodoWorkspace ? (
          <>
            <section className="hero-card todo-hero-card">
              <div>
                <p>{todoVisibleTitle}</p>
                <h2>{filteredTodos.length} task{filteredTodos.length === 1 ? "" : "s"}</h2>
              </div>
              <div className="hero-icon">
                <ListTodo size={24} />
              </div>
            </section>

            <label className="mobile-search">
              <Search size={19} />
              <input value={todoQuery} onChange={(event) => setTodoQuery(event.target.value)} placeholder="Search tasks, projects, tags" />
            </label>

            <section className="quick-filters" aria-label="Todo filters">
              {todoFilters.map((filterName) => (
                <button key={filterName} type="button" onClick={() => setActiveTodoFilter(filterName)} className={activeTodoFilter === filterName ? "active" : ""}>
                  {filterName}
                </button>
              ))}
            </section>

            <section className="todo-board">
              <div className="todo-insights">
                <StatCard icon={<ListTodo size={18} />} label="Open" value={todoStats.open} />
                <StatCard icon={<CalendarDays size={18} />} label="Today" value={todoStats.today} />
                <StatCard icon={<CheckCircle2 size={18} />} label="Done" value={todoStats.completed} />
              </div>

              <div className="todo-project-strip" aria-label="Projects">
                <button type="button" className={selectedProject === "all" ? "active" : ""} onClick={() => setSelectedProject("all")}>
                  All projects
                </button>
                {todoProjects.map((project) => (
                  <button key={project} type="button" className={selectedProject === project ? "active" : ""} onClick={() => setSelectedProject(project)}>
                    {project}
                  </button>
                ))}
              </div>

              <div className="todo-list">
                {filteredTodos.length ? (
                  filteredTodos.map((todo, index) => {
                    const complete = todo.status === "done";
                    const doneCount = todo.checklist.filter((item) => item.done).length;
                    const progress = todo.checklist.length ? Math.round((doneCount / todo.checklist.length) * 100) : complete ? 100 : 0;
                    const dueState = getDueState(todo.dueDate, complete);

                    return (
                      <article key={todo.id} className={`todo-card ${complete ? "complete" : ""} ${dueState.className}`} style={{ animationDelay: `${index * 45}ms` }}>
                        <div className="todo-card-head">
                          <button
                            type="button"
                            className="todo-check"
                            onClick={() => updateTodo(todo.id, { status: complete ? "todo" : "done" })}
                            aria-label={complete ? "Reopen task" : "Complete task"}
                          >
                            {complete ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                          </button>
                          <div>
                            <div className="todo-meta">
                              <span className={priorityStyles[todo.priority]}><Flag size={12} /> {todo.priority}</span>
                              <span><FolderKanban size={12} /> {todo.project}</span>
                              <span className={`due-chip ${dueState.className}`}><CalendarDays size={12} /> {dueState.label}</span>
                            </div>
                            <h3>{todo.title}</h3>
                          </div>
                        </div>

                        {todo.description && <p className="todo-description">{todo.description}</p>}

                        {!!todo.checklist.length && (
                          <div className="todo-progress">
                            <div>
                              <span style={{ width: `${progress}%` }} />
                            </div>
                            <strong>{doneCount}/{todo.checklist.length}</strong>
                          </div>
                        )}

                        {!!todo.checklist.length && (
                          <div className="todo-checklist">
                            {todo.checklist.slice(0, 4).map((item) => (
                              <button key={item.id} type="button" className={item.done ? "done" : ""} onClick={() => toggleChecklistItem(todo.id, item.id)}>
                                {item.done ? <Check size={13} /> : <Circle size={13} />}
                                {item.text}
                              </button>
                            ))}
                          </div>
                        )}

                        {!!todo.tags.length && (
                          <div className="note-tags">
                            {todo.tags.map((tagName) => (
                              <span key={tagName}>#{tagName}</span>
                            ))}
                          </div>
                        )}

                        <div className="note-footer">
                          <span><Clock3 size={13} /> {todo.status} · {formatDueDate(todo.dueDate)}</span>
                          <div>
                            <button type="button" onClick={() => editTodo(todo)} aria-label="Edit task"><Edit3 size={16} /></button>
                            <button type="button" onClick={() => deleteTodo(todo.id)} aria-label="Delete task"><Trash2 size={16} /></button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <div className="empty-state todo-empty">
                    <div><ListTodo size={30} /></div>
                    <h3>No tasks here</h3>
                    <p>Tap the plus button to add a task with a project, due date, and checklist.</p>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <>
            <section className="hero-card">
              <div>
                <p>{visibleTitle}</p>
                <h2>{filteredNotes.length} note{filteredNotes.length === 1 ? "" : "s"}</h2>
              </div>
              <div className="hero-icon">
                <ShieldCheck size={24} />
              </div>
            </section>

            <label className="mobile-search">
              <Search size={19} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search your notes" />
            </label>

            <section className="quick-filters" aria-label="Quick filters">
              {filters.map((filterName) => (
                <button key={filterName} type="button" onClick={() => setActiveFilter(filterName)} className={activeFilter === filterName ? "active" : ""}>
                  {filterName}
                </button>
              ))}
            </section>

            <section className="notes-list">
              {filteredNotes.length ? (
                filteredNotes.map((note, index) => (
                  <article key={note.id} className={`mobile-note ${cardColors[note.color]}`} style={{ animationDelay: `${index * 45}ms` }}>
                    <div className="note-head">
                      <div>
                        <div className="note-badges">
                          {note.pinned && <span><Star size={12} /> Pinned</span>}
                          {note.archived && <span><Archive size={12} /> Archived</span>}
                          <span className={priorityStyles[note.priority]}>{note.priority}</span>
                        </div>
                        <h3>{note.title}</h3>
                      </div>
                      <button type="button" onClick={() => updateNote(note.id, { pinned: !note.pinned })} aria-label="Pin note">
                        <Pin size={17} fill={note.pinned ? "currentColor" : "none"} />
                      </button>
                    </div>

                    <p className="note-body">{note.body || "No extra details yet."}</p>

                    {!!note.tags.length && (
                      <div className="note-tags">
                        {note.tags.map((tagName) => (
                          <span key={tagName}>#{tagName}</span>
                        ))}
                      </div>
                    )}

                    <div className="note-footer">
                      <span>Updated {formatDate(note.updatedAt)}</span>
                      <div>
                        <button type="button" onClick={() => editNote(note)} aria-label="Edit note"><Edit3 size={16} /></button>
                        <button type="button" onClick={() => updateNote(note.id, { archived: !note.archived })} aria-label="Archive note"><Archive size={16} /></button>
                        <button type="button" onClick={() => deleteNote(note.id)} aria-label="Delete note"><Trash2 size={16} /></button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="empty-state">
                  <div><FileText size={30} /></div>
                  <h3>No notes here</h3>
                  <p>Tap the plus button below to create your first note.</p>
                </div>
              )}
            </section>
          </>
        )}

        <button type="button" className="center-fab" onClick={isTodoWorkspace ? startNewTodo : startNewNote} aria-label={isTodoWorkspace ? "Add task" : "Add note"}>
          <Plus size={30} />
        </button>
      </div>

      <aside className={sidebarOpen ? "sidebar open" : "sidebar"} aria-label="App menu">
        <div className="sidebar-panel">
          <div className="sidebar-head">
            <div>
              <p>{isTodoWorkspace ? "My Tasks" : "My Notes"}</p>
              <h2>Control center</h2>
            </div>
            <button type="button" className="round-button" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
              <X size={20} />
            </button>
          </div>

          <MenuGroup title="Workspace" icon={<Sparkles size={16} />}>
            <button type="button" className={activeWorkspace === "notes" ? "menu-row active" : "menu-row"} onClick={() => switchWorkspace("notes")}>
              <span><FileText size={16} /> Notes</span>
              <ChevronRight size={16} />
            </button>
            <button type="button" className={activeWorkspace === "todos" ? "menu-row active" : "menu-row"} onClick={() => switchWorkspace("todos")}>
              <span><ListTodo size={16} /> Todo</span>
              <ChevronRight size={16} />
            </button>
          </MenuGroup>

          <div className="stats-grid">
            {isTodoWorkspace ? (
              <>
                <StatCard icon={<ListTodo size={18} />} label="Total" value={todoStats.total} />
                <StatCard icon={<Sparkles size={18} />} label="Open" value={todoStats.open} />
                <StatCard icon={<CalendarDays size={18} />} label="Today" value={todoStats.today} />
                <StatCard icon={<CheckCircle2 size={18} />} label="Done" value={todoStats.completed} />
              </>
            ) : (
              <>
                <StatCard icon={<FileText size={18} />} label="Total" value={stats.total} />
                <StatCard icon={<Sparkles size={18} />} label="Active" value={stats.active} />
                <StatCard icon={<Pin size={18} />} label="Pinned" value={stats.pinned} />
                <StatCard icon={<Archive size={18} />} label="Archived" value={stats.archived} />
              </>
            )}
          </div>

          {isTodoWorkspace ? (
            <>
              <MenuGroup title="Task filters" icon={<Filter size={16} />}>
                {todoFilters.map((filterName) => (
                  <button key={filterName} type="button" className={activeTodoFilter === filterName ? "menu-row active" : "menu-row"} onClick={() => { setActiveTodoFilter(filterName); setSidebarOpen(false); }}>
                    <span>{filterName}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </MenuGroup>

              <MenuGroup title="Projects" icon={<FolderKanban size={16} />}>
                <button type="button" className={selectedProject === "all" ? "menu-row active" : "menu-row"} onClick={() => { setSelectedProject("all"); setSidebarOpen(false); }}>
                  <span>All projects</span>
                  <ChevronRight size={16} />
                </button>
                {todoProjects.map((project) => (
                  <button key={project} type="button" className={selectedProject === project ? "menu-row active" : "menu-row"} onClick={() => { setSelectedProject(project); setSidebarOpen(false); }}>
                    <span>{project}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </MenuGroup>

              <MenuGroup title="Reports" icon={<Download size={16} />}>
                <button type="button" className="menu-row" onClick={downloadTodoReport} disabled={!filteredTodos.length}>
                  <span><Download size={16} /> Download tasks</span>
                  <ChevronRight size={16} />
                </button>
                <button type="button" className="menu-row" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                  <span>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light mode" : "Dark mode"}</span>
                  <ChevronRight size={16} />
                </button>
              </MenuGroup>
            </>
          ) : (
            <>
              <MenuGroup title="Filters" icon={<Filter size={16} />}>
                {filters.map((filterName) => (
                  <button key={filterName} type="button" className={activeFilter === filterName ? "menu-row active" : "menu-row"} onClick={() => { setActiveFilter(filterName); setSidebarOpen(false); }}>
                    <span>{filterName}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </MenuGroup>

              <MenuGroup title="Tags" icon={<Tag size={16} />}>
                <button type="button" className={selectedTag === "all" ? "menu-row active" : "menu-row"} onClick={() => { setSelectedTag("all"); setSidebarOpen(false); }}>
                  <span>All tags</span>
                  <ChevronRight size={16} />
                </button>
                {tags.map((tagName) => (
                  <button key={tagName} type="button" className={selectedTag === tagName ? "menu-row active" : "menu-row"} onClick={() => { setSelectedTag(tagName); setSidebarOpen(false); }}>
                    <span>#{tagName}</span>
                    <ChevronRight size={16} />
                  </button>
                ))}
              </MenuGroup>

              <MenuGroup title="Reports" icon={<Download size={16} />}>
                <label className="report-filter">
                  Report month
                  <select value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}>
                    <option value="all">All months</option>
                    {monthOptions.map((month) => (
                      <option key={month.value} value={month.value}>{month.label}</option>
                    ))}
                  </select>
                </label>
                <button type="button" className="menu-row" onClick={downloadReport} disabled={!filteredNotes.length}>
                  <span><Download size={16} /> Download report</span>
                  <ChevronRight size={16} />
                </button>
                <button type="button" className="menu-row" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                  <span>{theme === "dark" ? <Sun size={16} /> : <Moon size={16} />} {theme === "dark" ? "Light mode" : "Dark mode"}</span>
                  <ChevronRight size={16} />
                </button>
              </MenuGroup>
            </>
          )}
        </div>
        <button type="button" className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close menu overlay" />
      </aside>

      <section className={editorOpen ? "editor-sheet open" : "editor-sheet"} aria-label="Note editor">
        <button type="button" className="sheet-scrim" onClick={closeEditor} aria-label="Close editor" />
        <form className="sheet-panel" onSubmit={handleSubmit}>
          <div className="sheet-grabber" />
          <div className="sheet-head">
            <div>
              <p>{editingId ? "Editing" : "New note"}</p>
              <h2>{editingId ? "Update note" : "Add note"}</h2>
            </div>
            <button type="button" className="round-button" onClick={closeEditor} aria-label="Close editor">
              <X size={20} />
            </button>
          </div>

          <label className="sheet-field">
            Title
            <input value={form.title} onChange={(event) => handleChange("title", event.target.value)} placeholder="Note title" maxLength={90} />
          </label>

          <label className="sheet-field">
            Details
            <textarea value={form.body} onChange={(event) => handleChange("body", event.target.value)} placeholder="Write your note here..." />
          </label>

          <label className="sheet-field">
            Tags
            <input value={form.tags} onChange={(event) => handleChange("tags", event.target.value)} placeholder="work, idea, personal" />
          </label>

          <div className="sheet-grid">
            <label className="sheet-field">
              Priority
              <select value={form.priority} onChange={(event) => handleChange("priority", event.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="sheet-field">
              Color
              <select value={form.color} onChange={(event) => handleChange("color", event.target.value)}>
                {Object.keys(cardColors).map((colorName) => (
                  <option key={colorName} value={colorName}>{colorLabels[colorName]}</option>
                ))}
              </select>
            </label>
          </div>

          <button className="save-button" type="submit">
            {editingId ? <Check size={20} /> : <Plus size={20} />}
            {editingId ? "Save note" : "Create note"}
          </button>
        </form>
      </section>

      <section className={todoEditorOpen ? "editor-sheet open" : "editor-sheet"} aria-label="Task editor">
        <button type="button" className="sheet-scrim" onClick={closeTodoEditor} aria-label="Close task editor" />
        <form className="sheet-panel todo-sheet-panel" onSubmit={handleTodoSubmit}>
          <div className="sheet-grabber" />
          <div className="sheet-head">
            <div>
              <p>{editingTodoId ? "Editing task" : "New task"}</p>
              <h2>{editingTodoId ? "Update task" : "Add task"}</h2>
            </div>
            <button type="button" className="round-button" onClick={closeTodoEditor} aria-label="Close task editor">
              <X size={20} />
            </button>
          </div>

          <label className="sheet-field">
            Task
            <input value={todoForm.title} onChange={(event) => handleTodoChange("title", event.target.value)} placeholder="Task title" maxLength={120} />
          </label>

          <label className="sheet-field">
            Details
            <textarea value={todoForm.description} onChange={(event) => handleTodoChange("description", event.target.value)} placeholder="Add context, acceptance notes, or links..." />
          </label>

          <div className="sheet-grid">
            <label className="sheet-field">
              Project
              <input value={todoForm.project} onChange={(event) => handleTodoChange("project", event.target.value)} placeholder="Personal" />
            </label>
            <label className="sheet-field">
              Due date
              <input type="date" value={todoForm.dueDate} onChange={(event) => handleTodoChange("dueDate", event.target.value)} />
            </label>
          </div>

          <div className="sheet-grid">
            <label className="sheet-field">
              Priority
              <select value={todoForm.priority} onChange={(event) => handleTodoChange("priority", event.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label className="sheet-field">
              Status
              <select value={todoForm.status} onChange={(event) => handleTodoChange("status", event.target.value)}>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>

          <label className="sheet-field">
            Tags
            <input value={todoForm.tags} onChange={(event) => handleTodoChange("tags", event.target.value)} placeholder="work, urgent, sprint" />
          </label>

          <label className="sheet-field">
            Checklist
            <input value={todoForm.checklist} onChange={(event) => handleTodoChange("checklist", event.target.value)} placeholder="Research, Draft, Review" />
          </label>

          <button className="save-button" type="submit">
            {editingTodoId ? <Check size={20} /> : <Plus size={20} />}
            {editingTodoId ? "Save task" : "Create task"}
          </button>
        </form>
      </section>
    </main>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      {icon}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function MenuGroup({ title, icon, children }) {
  return (
    <section className="menu-group">
      <div className="menu-title">
        {icon}
        <span>{title}</span>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default App;
