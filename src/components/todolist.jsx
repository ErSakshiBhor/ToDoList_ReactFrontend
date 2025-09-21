import React, { useState, useEffect } from 'react';
import './style.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  // Fetch tasks from the backend on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('https://todolist-flaskbackend.onrender.com/tasks');
      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        console.error('Failed to fetch tasks:', response.statusText);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const response = await fetch('https://todolist-flaskbackend.onrender.com/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: newTaskTitle }),
      });

      if (response.ok) {
        // Re-fetch all tasks to get the most current list from the database
        fetchTasks();
        setNewTaskTitle('');
      } else {
        console.error('Failed to add task:', response.statusText);
      }
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleToggleComplete = async (id, currentCompletedStatus) => {
    try {
      const response = await fetch(`https://todolist-flaskbackend.onrender.com/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: !currentCompletedStatus }),
      });

      if (response.ok) {
        // Re-fetch all tasks to get the most current list from the database
        fetchTasks();
      } else {
        console.error('Failed to update task:', response.statusText);
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      const response = await fetch(`https://todolist-flaskbackend.onrender.com/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Re-fetch all tasks to get the most current list from the database
        fetchTasks();
      } else {
        console.error('Failed to delete task:', response.statusText);
      }
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };
  
  const handleEditClick = (task) => {
    setEditingId(task._id);
    setEditingTitle(task.title);
  };
  
  const handleSaveEdit = async (id) => {
    try {
      const response = await fetch(`https://todolist-flaskbackend.onrender.com/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title: editingTitle }),
      });

      if (response.ok) {
        // Re-fetch all tasks to get the most current list from the database
        fetchTasks();
        setEditingId(null);
        setEditingTitle('');
      } else {
        console.error('Failed to save edit:', response.statusText);
      }
    } catch (error) {
      console.error('Error saving edit:', error);
    }
  };
  
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  return (
    <div className="todo-container">
      <div className="todo-app">
        <h1 className="todo-title">To-Do Manager</h1>

        <form onSubmit={handleAddTask} className="task-form">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            className="task-input"
            placeholder="What needs to be done?"
          />
          <button type="submit" className="add-button">
            Add
          </button>
        </form>

        {tasks.length === 0 && (
          <p className="no-tasks-message">No tasks found. Add one above!</p>
        )}
        <ul className="task-list">
          {tasks.map((task) => (
            <li
              key={task._id}
              className={`task-item ${task.completed ? 'completed' : ''}`}
            >
              {editingId === task._id ? (
                <div className="task-edit-form">
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    className="edit-input"
                  />
                  <div className="edit-buttons">
                    <button onClick={() => handleSaveEdit(task._id)} className="save-button">
                      Save
                    </button>
                    <button onClick={handleCancelEdit} className="cancel-button">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <span
                    className="task-title"
                    onClick={() => handleToggleComplete(task._id, task.completed)}
                  >
                    {task.title}
                  </span>
                  <div className="task-actions">
                    <button onClick={() => handleEditClick(task)} className="edit-button">
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="delete-button"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
