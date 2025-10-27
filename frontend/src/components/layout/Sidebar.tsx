import React, { useState, useEffect } from 'react';
import { fetchProjects, createProject, updateProject, deleteProject } from '../../services/projectService';
import type { Project } from '../../types';

interface SidebarProps {
  selectedProjectId: number | null;
  onSelectProject: (id: number | null) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ selectedProjectId, onSelectProject }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<number | null>(null);
  const [editProjectName, setEditProjectName] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Cargar proyectos al montar
  useEffect(() => {
    const loadProjects = async () => {
      try {
        const response = await fetchProjects();
        setProjects(response.data);
        if (response.data.length > 0 && selectedProjectId === null) {
          onSelectProject(response.data[0].id);
        }
      } catch (err) {
        setError('Error al cargar proyectos');
        console.error(err);
      }
    };

    loadProjects();
  }, [selectedProjectId, onSelectProject]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    setIsCreating(true);
    setError(null);
    try {
      const response = await createProject(newProjectName.trim());
      const newProject = response.data;
      setProjects((prev) => [...prev, newProject]);
      setNewProjectName('');
      onSelectProject(newProject.id);
    } catch (err) {
      setError('Error al crear el proyecto');
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditStart = (project: Project) => {
    setEditingProjectId(project.id);
    setEditProjectName(project.name);
  };

  const handleEditSave = async (id: number) => {
    if (!editProjectName.trim()) return;

    try {
      const response = await updateProject(id, editProjectName.trim());
      setProjects((prev) =>
        prev.map((p) => (p.id === id ? response.data : p))
      );
      setEditingProjectId(null);
      setEditProjectName('');
    } catch (err) {
      setError('Error al actualizar el proyecto');
      console.error(err);
    }
  };

  const handleEditCancel = () => {
    setEditingProjectId(null);
    setEditProjectName('');
  };

  const handleDeleteProject = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Evita seleccionar el proyecto al hacer clic en eliminar
    if (!window.confirm('¿Seguro que quieres eliminar este proyecto? Las tareas se perderán.')) return;

    try {
      await deleteProject(id);
      const updatedProjects = projects.filter((p) => p.id !== id);
      setProjects(updatedProjects);

      if (selectedProjectId === id) {
        if (updatedProjects.length > 0) {
          onSelectProject(updatedProjects[0].id);
        } else {
          onSelectProject(null);
        }
      }
    } catch (err) {
      setError('Error al eliminar el proyecto');
      console.error(err);
    }
  };

  return (
    <div style={{ width: '300px', backgroundColor: '#333131ff', height: '100vh', padding: '16px', display: 'flex', flexDirection: 'column' }}>
      <h2 style={{ marginBottom: '16px', color: 'black' }}>Notepro</h2>

      {/* Formulario para nuevo proyecto */}
      <form onSubmit={handleCreateProject} style={{ marginBottom: '20px' }}>
        <input
          type="text"
          value={newProjectName}
          name='inputNewProject'
          onChange={(e) => setNewProjectName(e.target.value)}
          placeholder=" Nombre del proyecto"
          style={{
            width: '100%',
            padding: '8px 0px 8px 0px',
            marginBottom: '8px',
            border: '1px solid #ccc',
            borderRadius: '4px',
          }}
        />
        <button
          type="submit"
          disabled={isCreating || !newProjectName.trim()}
          style={{
            width: '100%',
            padding: '8px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isCreating ? 'not-allowed' : 'pointer',
          }}
        >
          {isCreating ? 'Creando...' : '+ Nuevo proyecto'}
        </button>
      </form>

      {error && <p style={{ color: 'red', fontSize: '14px', marginBottom: '10px' }}>{error}</p>}

      {/* Lista de proyectos */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {projects.length === 0 ? (
          <p style={{ color: '#666', fontSize: '14px' }}>No hay proyectos</p>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px',
                marginBottom: '8px',
                backgroundColor: selectedProjectId === project.id ? '#007bff' : '#635d5dff',
                color: selectedProjectId === project.id ? '#fff' : '#e7dedeff',
                borderRadius: '4px',
                border: '1px solid #ddd',
              }}
            >
              {editingProjectId === project.id ? (
                // Modo edición
                <div style={{ display: 'flex', flex: 1, gap: '6px' }}>
                  <input
                    type="text"
                    value={editProjectName}
                    onChange={(e) => setEditProjectName(e.target.value)}
                    autoFocus
                    style={{
                      flex: 1,
                      padding: '4px',
                      border: '1px solid #ccc',
                      borderRadius: '3px',
                      fontSize: '14px',
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleEditSave(project.id);
                      if (e.key === 'Escape') handleEditCancel();
                    }}
                  />
                  <button
                    onClick={() => handleEditSave(project.id)}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    ✓
                  </button>
                  <button
                    onClick={handleEditCancel}
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#6c757d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      cursor: 'pointer',
                      fontSize: '12px',
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                // Modo visualización
                <>
                  <span
                    onClick={() => onSelectProject(project.id)}
                    onDoubleClick={() => handleEditStart(project)}
                    style={{ cursor: 'pointer', flex: 1 }}
                    title="Haz doble clic para editar"
                  >
                    {project.name}
                  </span>
                  <div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditStart(project);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: selectedProjectId === project.id ? '#fff' : '#007bff',
                        cursor: 'pointer',
                        fontSize: '14px',
                        marginRight: '6px',
                      }}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={(e) => handleDeleteProject(project.id, e)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: selectedProjectId === project.id ? '#fff' : '#dc3545',
                        cursor: 'pointer',
                        fontSize: '16px',
                      }}
                      title="Eliminar"
                    >
                      ❌
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Sidebar;