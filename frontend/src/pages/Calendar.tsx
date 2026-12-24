import { CalendarDays } from 'lucide-react';

function Calendar() {
  return (
    <section className="dashboard-content">
      <div className="welcome-section">
        <div>
          <p className="eyebrow">WORKSPACE</p>
          <h1>Calendar</h1>
          <p className="subtitle">
            Plan your schedule and manage your tasks.
          </p>
        </div>
      </div>

      <div className="tasks-section">
        <CalendarDays size={40} color="#a78bfa" />
        <h2>Calendar coming soon</h2>
        <p className="subtitle">
          Your interactive calendar will appear here.
        </p>
      </div>
    </section>
  );
}

export default Calendar;