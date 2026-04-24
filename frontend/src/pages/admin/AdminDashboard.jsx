import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Shield, CheckCircle, XCircle } from 'lucide-react';

const AdminDashboard = () => {
    const [pendingUsers, setPendingUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPendingUsers = async () => {
        try {
            const res = await api.get('/admin/users/pending');
            setPendingUsers(res.data);
        } catch (_error) { // eslint-disable-line no-unused-vars
            toast.error('Failed to fetch pending approvals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingUsers();
    }, []);

    const handleApprove = async (id) => {
        if (!window.confirm('Do you want to approve this user?')) return;
        try {
            await api.put(`/admin/users/${id}/approve`);
            toast.success('User Approved! They can now login.');
            setPendingUsers(pendingUsers.filter(u => u.id !== id));
        } catch (_err) { // eslint-disable-line no-unused-vars
            toast.error('Failed to approve user');
        }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Are you sure you want to REJECT this user?')) return;
        try {
            await api.put(`/admin/users/${id}/reject`);
            toast.success('User Rejected.');
            setPendingUsers(pendingUsers.filter(u => u.id !== id));
        } catch (_err) { // eslint-disable-line no-unused-vars
            toast.error('Failed to reject user');
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <Shield size={32} color="var(--accent-primary)" />
                <h1 style={{ margin: 0 }}>System Administration</h1>
            </div>
            
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
                Review and approve registration requests. Only users with a verified email appear here.
            </p>

            <div className="card">
                <h2 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Pending Approvals ({pendingUsers.length})</h2>
                
                {loading ? (
                    <p style={{ color: 'var(--text-secondary)' }}>Loading requests...</p>
                ) : pendingUsers.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        <p style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No pending approvals</p>
                        <small>All caught up!</small>
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ textAlign: 'left', borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                <th style={{ padding: '12px' }}>Username</th>
                                <th style={{ padding: '12px' }}>Email</th>
                                <th style={{ padding: '12px' }}>Role</th>
                                <th style={{ padding: '12px' }}>Department</th>
                                <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pendingUsers.map(user => (
                                <tr key={user.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{user.username}</td>
                                    <td style={{ padding: '12px' }}>{user.email}</td>
                                    <td style={{ padding: '12px' }}>
                                        <span className="badge badge-active">{user.role.replace('_', ' ')}</span>
                                    </td>
                                    <td style={{ padding: '12px' }}>{user.department}</td>
                                    <td style={{ padding: '12px', textAlign: 'right' }}>
                                        <button 
                                            className="btn" 
                                            style={{ backgroundColor: 'transparent', color: 'var(--accent-success)', padding: '6px' }}
                                            onClick={() => handleApprove(user.id)}
                                            title="Approve"
                                        >
                                            <CheckCircle size={24} />
                                        </button>
                                        <button 
                                            className="btn" 
                                            style={{ backgroundColor: 'transparent', color: 'var(--accent-danger)', padding: '6px', marginLeft: '8px' }}
                                            onClick={() => handleReject(user.id)}
                                            title="Reject"
                                        >
                                            <XCircle size={24} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
