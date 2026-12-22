import { useEffect, useState, type FormEvent } from 'react';
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,

  type Task,
} from '../services/taskService';

function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  useEffect(() => {
  async function loadTasks() {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (err) {
      setError('Nie udało się pobrać zadań z serwera.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  loadTasks();
}, []);
  const completedTasks = tasks.filter(task => task.completed).length;
  const totalTasks = tasks.length;
  const activeTasks = totalTasks - completedTasks;

  const progress = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

  // Zmiana statusu zadania
async function toggleTask(id: number) {
  const currentTask = tasks.find(task => task.id === id);

  if (!currentTask) {
    return;
  }

  const updatedTask = {
    ...currentTask,
    completed: !currentTask.completed,
  };

  try {
    const savedTask = await updateTask(updatedTask);

    setTasks(currentTasks =>
      currentTasks.map(task =>
        task.id === id ? savedTask : task
      )
    );
  } catch (err) {
    console.error('Error updating task:', err);
    setError('Nie udało się zmienić statusu zadania.');
  }
}
  // Dodawanie nowego zadania
async function addTask(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  if (!title.trim()) {
    return;
  }

  try {
    const newTask = await createTask({
      title: title.trim(),
      description: description.trim(),
      completed: false,
    });

    setTasks(currentTasks => [...currentTasks, newTask]);

    setTitle('');
    setDescription('');
    setShowForm(false);

  } catch (err) {
    console.error('Error creating task:', err);
    setError('Nie udało się utworzyć zadania.');
  }
}
async function handleDeleteTask(id: number) {
  const confirmed = window.confirm(
    'Czy na pewno chcesz usunąć to zadanie?'
  );

  if (!confirmed) {
    return;
  }

  try {
    await deleteTask(id);

    setTasks(currentTasks =>
      currentTasks.filter(task => task.id !== id)
    );
  } catch (err) {
    console.error('Error deleting task:', err);
    setError('Nie udało się usunąć zadania.');
  }
}
  if (loading) {
  return <div>Loading tasks...</div>;
}

if (error) {
  return <div className="error">{error}</div>;
}
  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <span>TaskFlow</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="navigation">
          <a className="nav-item active" href="#">
            <span>◫</span> Dashboard
          </a>
          <a className="nav-item" href="#">
            <span>☷</span> My Tasks
          </a>
          <a className="nav-item" href="#">
            <span>◷</span> Activity
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="user-avatar">E</div>
          <div>
            <strong>Ernest</strong>
            <span>Personal workspace</span>
          </div>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <span>Workspace / Dashboard</span>
          <div className="topbar-right">
            <span className="status-dot"></span>
            <span>Local workspace</span>
          </div>
        </header>

        <section className="dashboard-content">

          <div className="welcome-section">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h1>Dashboard</h1>
              <p className="subtitle">
                Manage your tasks and track your progress.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowForm(true)}
            >
              + New task
            </button>
          </div>

          {/* Formularz dodawania zadania */}
          {showForm && (
            <form className="task-form" onSubmit={addTask}>
              <h2>Create a new task</h2>

              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={event => setTitle(event.target.value)}
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                placeholder="Enter task description"
                value={description}
                onChange={event => setDescription(event.target.value)}
              />

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  Create task
                </button>
              </div>
            </form>
          )}

          {/* Statystyki */}
          <section className="stats-grid">

            <div className="stat-card">
              <p>Total tasks</p>
              <h2>{totalTasks}</h2>
              <span>All your tasks</span>
            </div>

            <div className="stat-card">
              <p>Completed</p>
              <h2>{completedTasks}</h2>
              <span>Successfully finished</span>
            </div>

            <div className="stat-card">
              <p>In progress</p>
              <h2>{activeTasks}</h2>
              <span>Waiting for completion</span>
            </div>

            <div className="stat-card">
              <p>Progress</p>
              <h2>{progress}%</h2>
              <span>Overall completion</span>
            </div>

          </section>

          {/* Lista zadań */}
          <section className="tasks-section">

            <div className="section-heading">
              <div>
                <h2>Recent tasks</h2>
                <p>Your current activities</p>
              </div>
              <span className="task-count">{totalTasks} tasks</span>
            </div>

            <div className="task-list">

              {tasks.map(task => (
                <div className="task-row" key={task.id}>

                  <div className="task-info">

                    <button
                      type="button"
                      className={`task-check ${task.completed ? 'checked' : ''}`}
                      onClick={() => toggleTask(task.id)}
                      aria-label={`Change status of ${task.title}`}
                    >
                      {task.completed ? '✓' : ''}
                    </button>

                    <div>
                      <h3 className={task.completed ? 'completed-title' : ''}>
                        {task.title}
                      </h3>
                      <p>{task.description}</p>
                    </div>

                  </div>

                  <div className="task-actions">
  <span className={`task-status ${task.completed ? 'done' : 'pending'}`}>
    {task.completed ? 'Completed' : 'In progress'}
  </span>

  <button
    type="button"
    className="delete-button"
    onClick={() => handleDeleteTask(task.id)}
  >
    Delete
  </button>
</div>

                </div>
              ))}

              {tasks.length === 0 && (
                <p className="empty-state">
                  No tasks yet. Create your first task!
                </p>
              )}

            </div>
          </section>

        </section>
      </main>
    </div>
  );
}

export default Dashboard;
