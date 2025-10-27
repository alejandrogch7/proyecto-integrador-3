import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import Sidebar from './layout/Sidebar';
import TaskList from './tasks/TaskList'; 

const Dashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '250%' }}>
            {/* Sidebar */}
            <Sidebar
                selectedProjectId={selectedProjectId}
                onSelectProject={setSelectedProjectId}
            />

            {/* Área principal */}
            <div style={{ flex: 1, width: '100%' }}>
                {/* Encabezado fijo */}
                <div style={{ padding: '20px', width: '100%'}}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h1>Notepro</h1>
                        <button
                            onClick={handleLogout}
                            style={{
                                padding: '6px 12px',
                                backgroundColor: '#dc3545',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                            }}
                        >
                            Cerrar sesión
                        </button>
                    </div>
                    <p>Bienvenido <strong>{user?.username}</strong>!</p>
                </div>

                {/* Contenido principal: tareas o mensaje */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    width: '100%',
                    justifyContent: 'center',
                    alignItems: 'flex-start', 
                    padding: '20px'
                }}>
                    <div style={{ width: '100%', maxWidth: '900px' }}>
                        {selectedProjectId ? (
                            <TaskList projectId={selectedProjectId} />
                        ) : (
                            <div style={{ textAlign: 'center', color: '#888', marginTop: '60px' }}>
                                <h2>Selecciona un proyecto</h2>
                                <p>Elige un proyecto del sidebar para ver y gestionar sus tareas.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;