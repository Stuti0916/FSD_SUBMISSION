import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

function Todo() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [taskText, setTaskText] = useState('');
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = () => {
    if (!taskText.trim()) return;

    if (editId) {
      setTasks(tasks.map(t => (t.id === editId ? { ...t, text: taskText } : t)));
      setEditId(null);
    } else {
      setTasks([...tasks, { id: uuidv4(), text: taskText }]);
    }

    setTaskText('');
  };

  const handleDelete = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleEdit = (id) => {
    const toEdit = tasks.find(t => t.id === id);
    setTaskText(toEdit.text);
    setEditId(id);
  };

  const handleDrag = (e, index) => {
    e.dataTransfer.setData('taskIndex', index);
  };

  const handleDrop = (e, dropIndex) => {
    const dragIndex = e.dataTransfer.getData('taskIndex');
    const copiedTasks = [...tasks];
    const [dragged] = copiedTasks.splice(dragIndex, 1);
    copiedTasks.splice(dropIndex, 0, dragged);
    setTasks(copiedTasks);
  };

  const filteredTasks = tasks.filter(task =>
    task.text.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="todo-container">
      <h1 className="title">Get Things Done!</h1>
      <div className="input-section">
        <input
          type="text"
          placeholder="What is the task today?"
          value={taskText}
          onChange={(e) => setTaskText(e.target.value)}
        />
        <button onClick={handleAddTask}>{editId ? 'Update' : 'Add Task'}</button>
      </div>

      <input
        type="text"
        className="search-bar"
        placeholder="🔍 Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="task-list">
        {filteredTasks.map((task, i) => (
          <div
            key={task.id}
            className="task-item"
            draggable
            onDragStart={(e) => handleDrag(e, i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(e, i)}
          >
            <span>{task.text}</span>
            <div className="icons">
              <button onClick={() => handleEdit(task.id)}>✏️</button>
              <button onClick={() => handleDelete(task.id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Todo;
