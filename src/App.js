import { useMemo, useState } from 'react';
import './App.css';

const team = [
  { name: 'Ananya Rao', role: 'Product Lead', initials: 'AR', color: '#0f766e' },
  { name: 'Kabir Shah', role: 'Frontend Dev', initials: 'KS', color: '#2563eb' },
  { name: 'Meera Nair', role: 'Backend Dev', initials: 'MN', color: '#c2410c' },
  { name: 'Rohan Das', role: 'QA Engineer', initials: 'RD', color: '#7c3aed' },
];

const seedProjects = [
  {
    id: 'website',
    name: 'Website Relaunch',
    client: 'CodeAlpha Labs',
    health: 'On track',
    progress: 68,
    due: '18 Jun',
    description: 'Ship a faster marketing site with a refreshed dashboard trial flow.',
  },
  {
    id: 'mobile',
    name: 'Mobile App Sprint',
    client: 'Internal Product',
    health: 'Needs review',
    progress: 42,
    due: '25 Jun',
    description: 'Prepare the beta release checklist and user feedback pipeline.',
  },
];

const seedTasks = [
  {
    id: 1,
    projectId: 'website',
    title: 'Finalize dashboard wireframes',
    status: 'todo',
    priority: 'High',
    assignee: 'Ananya Rao',
    due: 'May 20',
    tags: ['UX', 'Planning'],
    comments: ['Add empty states before handoff.'],
  },
  {
    id: 2,
    projectId: 'website',
    title: 'Build task card interactions',
    status: 'progress',
    priority: 'Medium',
    assignee: 'Kabir Shah',
    due: 'May 23',
    tags: ['React', 'UI'],
    comments: ['Status dropdown is ready for testing.'],
  },
  {
    id: 3,
    projectId: 'website',
    title: 'Create API contract for boards',
    status: 'review',
    priority: 'High',
    assignee: 'Meera Nair',
    due: 'May 24',
    tags: ['Backend'],
    comments: ['Waiting on auth token payload confirmation.'],
  },
  {
    id: 4,
    projectId: 'website',
    title: 'Accessibility pass on navigation',
    status: 'done',
    priority: 'Low',
    assignee: 'Rohan Das',
    due: 'May 19',
    tags: ['QA'],
    comments: ['Keyboard navigation verified.'],
  },
  {
    id: 5,
    projectId: 'mobile',
    title: 'Collect beta tester feedback',
    status: 'progress',
    priority: 'Medium',
    assignee: 'Ananya Rao',
    due: 'May 27',
    tags: ['Research'],
    comments: ['Ten responses collected so far.'],
  },
  {
    id: 6,
    projectId: 'mobile',
    title: 'Fix login retry state',
    status: 'todo',
    priority: 'High',
    assignee: 'Meera Nair',
    due: 'May 22',
    tags: ['Auth', 'Bug'],
    comments: ['Reproduces on slow network only.'],
  },
];

const columns = [
  { id: 'todo', label: 'To Do' },
  { id: 'progress', label: 'In Progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
];

function App() {
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [activeProject, setActiveProject] = useState(seedProjects[0].id);
  const [tasks, setTasks] = useState(seedTasks);
  const [query, setQuery] = useState('');
  const [commentText, setCommentText] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState(seedTasks[1].id);
  const [newTask, setNewTask] = useState({
    title: '',
    assignee: team[0].name,
    priority: 'Medium',
    due: '',
  });
  const [notifications, setNotifications] = useState([
    'Kabir moved "Build task card interactions" to In Progress.',
    'Meera commented on the API contract.',
    'Rohan completed the navigation QA pass.',
  ]);

  const project = seedProjects.find((item) => item.id === activeProject);
  const projectTasks = tasks.filter((task) => task.projectId === activeProject);
  const visibleTasks = projectTasks.filter((task) => {
    const text = `${task.title} ${task.assignee} ${task.priority} ${task.tags.join(' ')}`.toLowerCase();
    return text.includes(query.toLowerCase());
  });
  const selectedTask = tasks.find((task) => task.id === selectedTaskId) || projectTasks[0];

  const stats = useMemo(() => {
    const total = projectTasks.length || 1;
    const complete = projectTasks.filter((task) => task.status === 'done').length;
    const high = projectTasks.filter((task) => task.priority === 'High').length;

    return [
      { label: 'Project Progress', value: `${Math.round((complete / total) * 100)}%` },
      { label: 'Open Tasks', value: projectTasks.filter((task) => task.status !== 'done').length },
      { label: 'High Priority', value: high },
    ];
  }, [projectTasks]);

  const addNotice = (message) => {
    setNotifications((current) => [message, ...current].slice(0, 5));
  };

  const updateTaskStatus = (taskId, status) => {
    const task = tasks.find((item) => item.id === taskId);
    setTasks((current) =>
      current.map((item) => (item.id === taskId ? { ...item, status } : item))
    );
    addNotice(`${task.title} moved to ${columns.find((column) => column.id === status).label}.`);
  };

  const addTask = (event) => {
    event.preventDefault();

    if (!newTask.title.trim()) {
      return;
    }

    const task = {
      id: Date.now(),
      projectId: activeProject,
      title: newTask.title.trim(),
      status: 'todo',
      priority: newTask.priority,
      assignee: newTask.assignee,
      due: newTask.due || 'This week',
      tags: ['New'],
      comments: ['Task created from the project board.'],
    };

    setTasks((current) => [task, ...current]);
    setSelectedTaskId(task.id);
    setNewTask({ title: '', assignee: team[0].name, priority: 'Medium', due: '' });
    addNotice(`${task.assignee} was assigned "${task.title}".`);
  };

  const addComment = (event) => {
    event.preventDefault();

    if (!commentText.trim() || !selectedTask) {
      return;
    }

    setTasks((current) =>
      current.map((task) =>
        task.id === selectedTask.id
          ? { ...task, comments: [...task.comments, commentText.trim()] }
          : task
      )
    );
    addNotice(`New comment added on "${selectedTask.title}".`);
    setCommentText('');
  };

  return (
    <main className="app-shell">
      {!isSignedIn ? (
        <section className="login-screen">
          <div className="login-panel">
            <p className="eyebrow">Collaborative workspace</p>
            <h1>TaskFlow Project Management</h1>
            <p>
              Manage projects, assign work, track progress, discuss task details, and monitor
              live activity from one responsive dashboard.
            </p>
            <div className="login-grid">
              <label>
                Email
                <input defaultValue="intern@codealpha.dev" type="email" />
              </label>
              <label>
                Password
                <input defaultValue="project3" type="password" />
              </label>
            </div>
            <button className="primary-action" onClick={() => setIsSignedIn(true)}>
              Sign in to workspace
            </button>
          </div>
        </section>
      ) : (
        <section className="workspace">
          <aside className="sidebar">
            <div className="brand">
              <span>TF</span>
              <div>
                <strong>TaskFlow</strong>
                <small>Project 3</small>
              </div>
            </div>

            <nav className="project-list" aria-label="Projects">
              {seedProjects.map((item) => (
                <button
                  className={item.id === activeProject ? 'project-button active' : 'project-button'}
                  key={item.id}
                  onClick={() => {
                    setActiveProject(item.id);
                    const nextTask = tasks.find((task) => task.projectId === item.id);
                    setSelectedTaskId(nextTask?.id);
                  }}
                >
                  <span>{item.name}</span>
                  <small>{item.client}</small>
                </button>
              ))}
            </nav>

            <div className="member-list">
              <h2>Team</h2>
              {team.map((member) => (
                <div className="member" key={member.name}>
                  <span className="avatar" style={{ backgroundColor: member.color }}>
                    {member.initials}
                  </span>
                  <div>
                    <strong>{member.name}</strong>
                    <small>{member.role}</small>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          <div className="main-area">
            <header className="topbar">
              <div>
                <p className="eyebrow">{project.client}</p>
                <h1>{project.name}</h1>
                <p>{project.description}</p>
              </div>
              <button className="ghost-action" onClick={() => setIsSignedIn(false)}>
                Sign out
              </button>
            </header>

            <section className="summary-strip" aria-label="Project summary">
              {stats.map((item) => (
                <article key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </article>
              ))}
              <article>
                <span>Due Date</span>
                <strong>{project.due}</strong>
              </article>
              <article>
                <span>Health</span>
                <strong>{project.health}</strong>
              </article>
            </section>

            <div className="content-grid">
              <section className="board-section">
                <div className="toolbar">
                  <div>
                    <h2>Board</h2>
                    <p>Move cards between stages and assign owners.</p>
                  </div>
                  <input
                    aria-label="Search tasks"
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search tasks"
                    value={query}
                  />
                </div>

                <div className="board">
                  {columns.map((column) => (
                    <section className="column" key={column.id}>
                      <div className="column-heading">
                        <h3>{column.label}</h3>
                        <span>
                          {visibleTasks.filter((task) => task.status === column.id).length}
                        </span>
                      </div>
                      {visibleTasks
                        .filter((task) => task.status === column.id)
                        .map((task) => (
                          <article
                            className={selectedTask?.id === task.id ? 'task-card selected' : 'task-card'}
                            key={task.id}
                            onClick={() => setSelectedTaskId(task.id)}
                          >
                            <div className="task-card-top">
                              <span className={`priority ${task.priority.toLowerCase()}`}>
                                {task.priority}
                              </span>
                              <select
                                aria-label={`Change status for ${task.title}`}
                                onChange={(event) => updateTaskStatus(task.id, event.target.value)}
                                onClick={(event) => event.stopPropagation()}
                                value={task.status}
                              >
                                {columns.map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <h4>{task.title}</h4>
                            <div className="tag-row">
                              {task.tags.map((tag) => (
                                <span key={tag}>{tag}</span>
                              ))}
                            </div>
                            <div className="task-meta">
                              <span>{task.assignee}</span>
                              <span>{task.due}</span>
                            </div>
                          </article>
                        ))}
                    </section>
                  ))}
                </div>
              </section>

              <aside className="right-rail">
                <form className="task-form" onSubmit={addTask}>
                  <h2>Create Task</h2>
                  <label>
                    Task title
                    <input
                      onChange={(event) =>
                        setNewTask((current) => ({ ...current, title: event.target.value }))
                      }
                      placeholder="e.g. Review sprint notes"
                      value={newTask.title}
                    />
                  </label>
                  <label>
                    Assign to
                    <select
                      onChange={(event) =>
                        setNewTask((current) => ({ ...current, assignee: event.target.value }))
                      }
                      value={newTask.assignee}
                    >
                      {team.map((member) => (
                        <option key={member.name}>{member.name}</option>
                      ))}
                    </select>
                  </label>
                  <div className="form-row">
                    <label>
                      Priority
                      <select
                        onChange={(event) =>
                          setNewTask((current) => ({ ...current, priority: event.target.value }))
                        }
                        value={newTask.priority}
                      >
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                      </select>
                    </label>
                    <label>
                      Due
                      <input
                        onChange={(event) =>
                          setNewTask((current) => ({ ...current, due: event.target.value }))
                        }
                        placeholder="May 30"
                        value={newTask.due}
                      />
                    </label>
                  </div>
                  <button className="primary-action" type="submit">
                    Add task
                  </button>
                </form>

                {selectedTask && (
                  <section className="details-panel">
                    <p className="eyebrow">Task details</p>
                    <h2>{selectedTask.title}</h2>
                    <dl>
                      <div>
                        <dt>Assignee</dt>
                        <dd>{selectedTask.assignee}</dd>
                      </div>
                      <div>
                        <dt>Due</dt>
                        <dd>{selectedTask.due}</dd>
                      </div>
                      <div>
                        <dt>Status</dt>
                        <dd>{columns.find((column) => column.id === selectedTask.status).label}</dd>
                      </div>
                    </dl>
                    <form onSubmit={addComment}>
                      <label>
                        Comments
                        <textarea
                          onChange={(event) => setCommentText(event.target.value)}
                          placeholder="Write an update"
                          value={commentText}
                        />
                      </label>
                      <button className="ghost-action" type="submit">
                        Post comment
                      </button>
                    </form>
                    <div className="comments">
                      {selectedTask.comments.map((comment, index) => (
                        <p key={`${comment}-${index}`}>{comment}</p>
                      ))}
                    </div>
                  </section>
                )}

                <section className="activity-panel">
                  <h2>Live Activity</h2>
                  {notifications.map((notice, index) => (
                    <p key={`${notice}-${index}`}>{notice}</p>
                  ))}
                </section>
              </aside>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export default App;
