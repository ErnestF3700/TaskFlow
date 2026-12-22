
const API_URL = 'http://localhost:8080/api/tasks';

export type Task = {
  id: number;
  title: string;
  description: string;
  completed: boolean;
};

// Wspólna funkcja do komunikacji z backendem
async function authorizedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {

  const token = localStorage.getItem('accessToken');

  const headers = new Headers(options.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(url, {
    ...options,
    headers,
  });
}

// GET - pobieranie zadań
export async function getTasks(): Promise<Task[]> {
  const response = await authorizedFetch(API_URL);

  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }

  return response.json();
}

// POST - tworzenie zadania
export async function createTask(
  task: Omit<Task, 'id'>
): Promise<Task> {
  const response = await authorizedFetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(task),
  });

  if (!response.ok) {
    throw new Error('Failed to create task');
  }

  return response.json();
}

// PUT - aktualizacja zadania
export async function updateTask(task: Task): Promise<Task> {
  const response = await authorizedFetch(`${API_URL}/${task.id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title: task.title,
      description: task.description,
      completed: task.completed,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to update task');
  }

  return response.json();
}

// DELETE - usuwanie zadania
export async function deleteTask(id: number): Promise<void> {
  const response = await authorizedFetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete task');
  }
}
