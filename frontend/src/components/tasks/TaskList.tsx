import React, { useState, useEffect } from 'react';
import { fetchTasksByProject, createTask, updateTask, deleteTask } from '../../services/taskService';
import type { Task } from '../../types';

interface TaskListProps {
  projectId: number;
}

const TaskList: React.FC<TaskListProps> = ({ projectId }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDescription, setNewTaskDescription] = useState(''); // ✅ descripción al crear
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cargar tareas
  useEffect(() => {
    const loadTasks = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetchTasksByProject(projectId);
        setTasks(response.data);
      } catch (err) {
        setError('Error al cargar tareas');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadTasks();
  }, [projectId]);

  // Crear tarea
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const response = await createTask({
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        status: 'To Do',
        project: projectId,
      });
      setTasks((prev) => [...prev, response.data]);
      setNewTaskTitle('');
      setNewTaskDescription(''); // ✅ limpia descripción
    } catch (err) {
      setError('Error al crear la tarea');
      console.error(err);
    }
  };

  // Iniciar edición
  const handleEditStart = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  // Guardar edición
  const handleEditSave = async (id: number) => {
    if (!editTitle.trim()) return;

    try {
      const response = await updateTask(id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? response.data : task))
      );
      setEditingTaskId(null);
    } catch (err) {
      setError('Error al actualizar la tarea');
      console.error(err);
    }
  };

  // Cancelar edición
  const handleEditCancel = () => {
    setEditingTaskId(null);
  };

  // Actualizar estado (solo status)
  const handleUpdateStatus = async (id: number, newStatus: string) => {
    try {
      const response = await updateTask(id, { status: newStatus });
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? response.data : task))
      );
    } catch (err) {
      setError('Error al actualizar el estado');
      console.error(err);
    }
  };

  // Eliminar tarea
  const handleDeleteTask = async (id: number) => {
    if (!window.confirm('¿Eliminar esta tarea?')) return;
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch (err) {
      setError('Error al eliminar la tarea');
      console.error(err);
    }
  };

  if (loading) {
    return <div style={{ padding: '20px' }}>Cargando tareas...</div>;
  }

  return (
    <div style={{ padding: '0 20px', width:'100%'}}>
      <h2>Tareas</h2>

      {error && <p style={{ color: 'red', marginBottom: '16px' }}>{error}</p>}

      {/* Formulario para nueva tarea */}
      <form onSubmit={handleCreateTask} style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Título de la tarea"
          style={{
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '16px',
          }}
          required
        />
        <textarea
          value={newTaskDescription}
          onChange={(e) => setNewTaskDescription(e.target.value)}
          placeholder="Descripción (opcional)"
          style={{
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '14px',
            minHeight: '60px',
            resize: 'vertical',
          }}
        />
        <button
          type="submit"
          style={{
            padding: '10px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: 'bold',
          }}
        >
          Agregar tarea
        </button>
      </form>

      {/* Lista de tareas */}
      {tasks.length === 0 ? (
        <p>No hay tareas en este proyecto.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {tasks.map((task) => (
            <div
              key={task.id}
              style={{
                padding: '16px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f9f9f9',
              }}
            >
              {editingTaskId === task.id ? (
                // Modo edición
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    autoFocus
                    style={{
                      padding: '8px',
                      border: '1px solid #999',
                      borderRadius: '4px',
                      fontSize: '16px',
                    }}
                  />
                  <textarea
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    style={{
                      padding: '8px',
                      border: '1px solid #999',
                      borderRadius: '4px',
                      fontSize: '14px',
                      minHeight: '60px',
                      resize: 'vertical',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={handleEditCancel}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#6c757d',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditSave(task.id)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Guardar
                    </button>
                  </div>
                </div>
              ) : (
                // Modo visualización
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <strong style={{ fontSize: '18px', color: 'black' }}>{task.title}</strong>
                    <div>
                      <button
                        onClick={() => handleEditStart(task)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#007bff',
                          cursor: 'pointer',
                          fontSize: '16px',
                          marginRight: '8px',
                        }}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#dc3545',
                          cursor: 'pointer',
                          fontSize: '18px',
                        }}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                  {task.description && (
                    <p style={{ fontSize: '14px', color: '#555', margin: '8px 0', whiteSpace: 'pre-wrap' }}>
                      {task.description}
                    </p>
                  )}
                  <div style={{ marginTop: '12px' }}>
                    <label style={{ marginRight: '10px', fontWeight: 'bold' }}>Estado:</label>
                    <select
                      value={task.status}
                      onChange={(e) => handleUpdateStatus(task.id, e.target.value)}
                      style={{ padding: '6px', borderRadius: '4px', fontSize: '14px' }}
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Done">Done</option>
                    </select>
                  </div>
                  <small style={{ color: '#888', display: 'block', marginTop: '12px' }}>
                    Creada: {new Date(task.created_at).toLocaleDateString()}
                  </small>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;