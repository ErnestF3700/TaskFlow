
import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
  return (
    <div className="home-page">
      <nav className="home-nav">
        <Link to="/" className="brand">
          <span className="brand-icon">✓</span>
          TaskFlow
        </Link>

        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="login-link">
            Login
          </Link>
          <Link to="/register" className="register-button">
            Get Started
          </Link>
        </div>
      </nav>

      <main>
        <section className="hero">
          <span className="hero-label">
            YOUR PERSONAL PRODUCTIVITY PLATFORM
          </span>

          <h1>
            Organize your work.
            <br />
            <span>Own your time.</span>
          </h1>

          <p>
            Manage your tasks, plan your schedule and
            track your productivity with TaskFlow.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-button">
              Get Started →
            </Link>
            <a href="#features" className="secondary-button">
              Explore Features
            </a>
          </div>
        </section>

        <section className="preview">
          <div className="preview-header">
            <strong>TaskFlow Dashboard</strong>
            <span>Productivity overview</span>
          </div>

          <div className="preview-grid">
            <div className="preview-card">
              <span>Total Tasks</span>
              <strong>24</strong>
            </div>
            <div className="preview-card">
              <span>Completed</span>
              <strong>18</strong>
            </div>
            <div className="preview-card">
              <span>In Progress</span>
              <strong>6</strong>
            </div>
          </div>

          <div className="preview-task">
            <span>✓</span> Configure application architecture
          </div>
          <div className="preview-task">
            <span>✓</span> Build authentication system
          </div>
          <div className="preview-task">
            <span>○</span> Create interactive calendar
          </div>
        </section>

        <section className="features" id="features">
          <h2>Everything you need to stay organized</h2>

          <div className="feature-grid">
            <article className="feature-card">
              <span>📅</span>
              <h3>Smart Calendar</h3>
              <p>Plan your tasks and manage your schedule.</p>
            </article>

            <article className="feature-card">
              <span>✓</span>
              <h3>Task Management</h3>
              <p>Create, update and organize your tasks.</p>
            </article>

            <article className="feature-card">
              <span>📊</span>
              <h3>Productivity Statistics</h3>
              <p>Track completed tasks and your progress.</p>
            </article>

            <article className="feature-card">
              <span>🔐</span>
              <h3>Secure Authentication</h3>
              <p>JWT authentication and user data isolation.</p>
            </article>
          </div>
        </section>
      </main>

      <footer id="about">
        <strong>TaskFlow</strong>
        <span>Organize better. Work smarter.</span>
      </footer>
    </div>
  );
}

export default Home;
