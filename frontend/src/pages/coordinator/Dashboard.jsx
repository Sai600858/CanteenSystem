import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Plus, Search } from 'lucide-react';

const Dashboard = () => {
    const [vouchers, setVouchers] = useState([]);
    const [_loading, _setLoading] = useState(true);
    
    // Create form state
    const [amount, setAmount] = useState(100);
    const [examinerType, setExaminerType] = useState('EXTERNAL');
    const [count, setCount] = useState(1);
    const [professorName, setProfessorName] = useState('');
    const [professorEmail, setProfessorEmail] = useState('');
    const [mealType, setMealType] = useState('LUNCH');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');

    const [editingVoucher, setEditingVoucher] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    const isCoordinator = user?.role === 'COORDINATOR';

    const fetchVouchers = async () => {
        try {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                let res;
                if (user.role === 'CANTEEN_MANAGER' || user.role === 'STAFF') {
                    res = await api.get('/vouchers');
                } else {
                    res = await api.get(`/vouchers/department/${user.departmentId}`);
                }
                setVouchers(res.data);
            }
        } catch (_error) { // eslint-disable-line no-unused-vars
            toast.error('Failed to fetch vouchers');
        } finally {
            _setLoading(false);
        }
    };

    useEffect(() => {
        fetchVouchers();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/vouchers', {
                amount,
                examinerType,
                count,
                professorName,
                professorEmail,
                mealType,
                startTime,
                endTime
            });
            toast.success(`Successfully created ${count} voucher(s)`);
            setProfessorName('');
            setProfessorEmail('');
            setStartTime('');
            setEndTime('');
            fetchVouchers();
        } catch (err) {
            const errorMsg = err.response?.data?.message || err.response?.data || 'Failed to create vouchers';
            if (typeof errorMsg === 'object') {
                Object.values(errorMsg).forEach(msg => toast.error(msg));
            } else {
                toast.error(errorMsg.toString());
            }
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/vouchers/${editingVoucher.id}`, editingVoucher);
            toast.success('Voucher updated successfully');
            setEditingVoucher(null);
            fetchVouchers();
        } catch (err) {
            toast.error(err.response?.data?.message || err.response?.data || 'Failed to update voucher');
        }
    };

    const handleEditClick = (v) => {
        setEditingVoucher({
            ...v,
            startTime: v.startTime ? v.startTime.slice(0, 16) : '',
            endTime: v.endTime ? v.endTime.slice(0, 16) : ''
        });
    };

    const activeVouchers = vouchers.filter(v => v.status === 'ACTIVE').length;
    const usedVouchers = vouchers.filter(v => v.status === 'USED').length;

    const groupVouchers = () => {
        const groups = {};
        const q = searchQuery.toLowerCase();
        vouchers.forEach(v => {
            const profName = v.professorName?.toLowerCase() || '';
            const dateStr = v.startTime ? new Date(v.startTime).toLocaleDateString() : '';
            if (q && !profName.includes(q) && !dateStr.includes(q)) return;

            const dept = v.department?.name || 'N/A';
            if (!groups[dept]) groups[dept] = [];
            groups[dept].push(v);
        });
        return groups;
    };

    const groupedVouchers = groupVouchers();

    return (
        <div>
            <h1 style={{ marginBottom: '24px' }}>Overview</h1>
            
            <div className="grid-cards" style={{ marginBottom: '40px' }}>
                <div className="card" style={{ borderTop: '4px solid var(--accent-primary)' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Issued</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '8px' }}>{vouchers.length}</p>
                </div>
                <div className="card" style={{ borderTop: '4px solid var(--accent-success)' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Active Available</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '8px' }}>{activeVouchers}</p>
                </div>
                <div className="card" style={{ borderTop: '4px solid var(--accent-warning)' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Redeemed</h3>
                    <p style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '8px' }}>{usedVouchers}</p>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
                {isCoordinator && (
                    <div className="card" style={{ flex: 1 }}>
                        <h2 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Generate New Vouchers</h2>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label className="form-label">Professor Name</label>
                                <input type="text" className="form-input" value={professorName} onChange={e => setProfessorName(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Professor Email</label>
                                <input type="email" className="form-input" value={professorEmail} onChange={e => setProfessorEmail(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Meal Type</label>
                                <select className="form-input" value={mealType} onChange={e => setMealType(e.target.value)}>
                                    <option value="BREAKFAST">Breakfast (07:00 - 11:00)</option>
                                    <option value="LUNCH">Lunch (12:00 - 16:00)</option>
                                    <option value="DINNER">Dinner (19:00 - 22:00)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Valid From</label>
                                <input type="datetime-local" className="form-input" value={startTime} onChange={e => setStartTime(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Valid To</label>
                                <input type="datetime-local" className="form-input" value={endTime} onChange={e => setEndTime(e.target.value)} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Value (Amount)</label>
                                <select className="form-input" value={amount} onChange={e => setAmount(Number(e.target.value))}>
                                    <option value={100}>₹100</option>
                                    <option value={150}>₹150</option>
                                    <option value={200}>₹200</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Examiner Type</label>
                                <select className="form-input" value={examinerType} onChange={e => setExaminerType(e.target.value)}>
                                    <option value="EXTERNAL">External</option>
                                    <option value="INTERNAL">Internal</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Quantity</label>
                                <input type="number" min="1" max="50" className="form-input" value={count} onChange={e => setCount(Number(e.target.value))} />
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                                <Plus size={16} /> Generate Vouchers
                            </button>
                        </form>
                    </div>
                )}

                <div style={{ flex: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Recent Vouchers</h2>
                        <div style={{ position: 'relative', width: '300px' }}>
                            <input 
                                type="text" 
                                className="form-input" 
                                placeholder="Search by professor or date..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ paddingLeft: '40px' }}
                            />
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        </div>
                    </div>
                    
                    {Object.keys(groupedVouchers).length === 0 ? (
                        <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                            No vouchers found.
                        </div>
                    ) : (
                        Object.keys(groupedVouchers).sort().map(dept => (
                            <div key={dept} className="card" style={{ marginBottom: '24px' }}>
                                <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', color: 'var(--text-primary)', borderBottom: '2px solid var(--border-color)', paddingBottom: '8px' }}>
                                    {dept}
                                </h3>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                            <th style={{ padding: '12px' }}>Code (QR)</th>
                                            <th style={{ padding: '12px' }}>Prof Name (Email)</th>
                                            <th style={{ padding: '12px' }}>Meal</th>
                                            <th style={{ padding: '12px' }}>Amount</th>
                                            <th style={{ padding: '12px' }}>Status</th>
                                            {isCoordinator && <th style={{ padding: '12px' }}>Actions</th>}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {groupedVouchers[dept].slice(0, 10).map(v => (
                                            <tr key={v.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                                <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '1rem' }}>
                                                    {v.voucherCode}
                                                    {v.qrCode && <div style={{marginTop: '4px'}}><a href={`data:image/png;base64,${v.qrCode}`} download={`${v.voucherCode}.png`} style={{fontSize: '0.75rem', color: 'var(--accent-primary)'}}>DL QR</a></div>}
                                                </td>
                                                <td style={{ padding: '12px' }}>
                                                    {v.professorName}<br/>
                                                    <span style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{v.professorEmail}</span>
                                                </td>
                                                <td style={{ padding: '12px' }}>{v.mealType}</td>
                                                <td style={{ padding: '12px' }}>₹{v.amount}</td>
                                                <td style={{ padding: '12px' }}>
                                                    <span className={`badge badge-${v.status.toLowerCase()}`}>{v.status}</span>
                                                </td>
                                                {isCoordinator && (
                                                    <td style={{ padding: '12px' }}>
                                                        {v.status === 'ACTIVE' && (
                                                            <button 
                                                                className="btn" 
                                                                style={{ padding: '4px 8px', fontSize: '0.8rem', backgroundColor: 'var(--accent-primary)', color: 'white' }}
                                                                onClick={() => handleEditClick(v)}
                                                            >
                                                                Edit
                                                            </button>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {editingVoucher && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 style={{ marginBottom: '16px', fontSize: '1.25rem' }}>Edit Voucher</h2>
                        <form onSubmit={handleUpdate}>
                            <div className="form-group">
                                <label className="form-label">Professor Name</label>
                                <input type="text" className="form-input" value={editingVoucher.professorName || ''} onChange={e => setEditingVoucher({...editingVoucher, professorName: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Professor Email</label>
                                <input type="email" className="form-input" value={editingVoucher.professorEmail || ''} onChange={e => setEditingVoucher({...editingVoucher, professorEmail: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Meal Type</label>
                                <select className="form-input" value={editingVoucher.mealType || 'LUNCH'} onChange={e => setEditingVoucher({...editingVoucher, mealType: e.target.value})}>
                                    <option value="BREAKFAST">Breakfast (07:00 - 11:00)</option>
                                    <option value="LUNCH">Lunch (12:00 - 16:00)</option>
                                    <option value="DINNER">Dinner (19:00 - 22:00)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Valid From</label>
                                <input type="datetime-local" className="form-input" value={editingVoucher.startTime} onChange={e => setEditingVoucher({...editingVoucher, startTime: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Valid To</label>
                                <input type="datetime-local" className="form-input" value={editingVoucher.endTime} onChange={e => setEditingVoucher({...editingVoucher, endTime: e.target.value})} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Value (Amount)</label>
                                <select className="form-input" value={editingVoucher.amount || 100} onChange={e => setEditingVoucher({...editingVoucher, amount: Number(e.target.value)})}>
                                    <option value={100}>₹100</option>
                                    <option value={150}>₹150</option>
                                    <option value={200}>₹200</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Examiner Type</label>
                                <select className="form-input" value={editingVoucher.examinerType || 'EXTERNAL'} onChange={e => setEditingVoucher({...editingVoucher, examinerType: e.target.value})}>
                                    <option value="EXTERNAL">External</option>
                                    <option value="INTERNAL">Internal</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                                <button type="button" className="btn" style={{ flex: 1, backgroundColor: '#64748b', color: 'white' }} onClick={() => setEditingVoucher(null)}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
