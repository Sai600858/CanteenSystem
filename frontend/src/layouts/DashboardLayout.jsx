import React from 'react';
import { useAuth } from '../context/useAuthHook';
import { LayoutDashboard, LogOut, Ticket, Settings, Shield } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const DashboardLayout = ({ children }) => {
    const { user, logout } = useAuth();
    const location = useLocation();

    return (
        <div className="layout-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2 style={{ fontSize: '1.25rem', color: 'var(--accent-primary)' }}>Smart Canteen</h2>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {user?.departmentName || 'Admin'} Panel
                    </p>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '4px' }}>
                    {user?.role !== 'ADMIN' && (
                        <>
                            <Link to="/dashboard" className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                                <LayoutDashboard size={20} />
                                Dashboard
                            </Link>
                            <Link to="/dashboard/reports" className={`nav-item ${location.pathname.includes('/reports') ? 'active' : ''}`}>
                                <Settings size={20} />
                                Reports (Excel/PDF)
                            </Link>
                        </>
                    )}
                    {user?.role === 'CANTEEN_MANAGER' && (
                        <Link to="/dashboard/menu" className={`nav-item ${location.pathname.includes('/menu') ? 'active' : ''}`}>
                            <Ticket size={20} />
                            Manage Menu
                        </Link>
                    )}
                    {user?.role === 'ADMIN' && (
                        <Link to="/dashboard/admin" className={`nav-item ${location.pathname.includes('/admin') ? 'active' : ''}`}>
                            <Shield size={20} />
                            System Approvals
                        </Link>
                    )}
                </nav>

                <div style={{ padding: '24px', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--bg-card-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <p style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user?.username}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{user?.role}</p>
                        </div>
                    </div>
                    <button 
                        onClick={logout}
                        className="btn" 
                        style={{ width: '100%', backgroundColor: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}
                    >
                        <LogOut size={16} /> Logout
                    </button>
                </div>
            </aside>

            <main className="main-content">
                {children}
            </main>
        </div>
    );
};

export default DashboardLayout;
