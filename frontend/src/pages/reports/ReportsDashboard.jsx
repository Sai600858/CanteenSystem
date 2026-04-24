import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { Download, FileText, LayoutList } from 'lucide-react';

const ReportsDashboard = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                let res;
                if (user.role === 'STAFF' || user.role === 'CANTEEN_MANAGER') {
                    res = await api.get('/reports/transactions');
                    if (user.role === 'CANTEEN_MANAGER') {
                        // Sort by department name
                        res.data.sort((a, b) => {
                            const deptA = a.voucher?.department?.name || '';
                            const deptB = b.voucher?.department?.name || '';
                            return deptA.localeCompare(deptB);
                        });
                    }
                } else {
                    res = await api.get(`/reports/transactions/department/${user.departmentId}`);
                }
                setTransactions(res.data);
            } catch (_error) { // eslint-disable-line no-unused-vars
                toast.error('Failed to fetch transactions');
            } finally {
                setLoading(false);
            }
        };
        fetchTransactions();
    }, [user?.departmentId, user?.role]);

    const handleDownload = async (type, specificDeptId = null, deptName = 'All') => {
        try {
            let deptParams = '';
            if (specificDeptId) {
                deptParams = `?departmentId=${specificDeptId}`;
            } else if (user?.role === 'COORDINATOR') {
                deptParams = `?departmentId=${user.departmentId}`;
            }
            
            const url = `/reports/export/${type}${deptParams}`;
            
            const response = await api.get(url, { responseType: 'blob' });
            const blob = new Blob([response.data], { type: response.headers['content-type'] });
            
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `transactions_report_${deptName.replace(/\s+/g, '_')}.${type === 'excel' ? 'xlsx' : 'pdf'}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (_error) { // eslint-disable-line no-unused-vars
            toast.error(`Failed to download ${type.toUpperCase()}`);
        }
    };

    if (loading) return <div>Loading reports...</div>;

    const groupTransactions = () => {
        const groups = {};
        transactions.forEach(t => {
            const dept = t.voucher?.department?.name || 'N/A';
            if (!groups[dept]) groups[dept] = [];
            groups[dept].push(t);
        });
        return groups;
    };

    const groupedData = groupTransactions();

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <LayoutList size={28} /> Reports & Analytics
                </h1>
                
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="btn" style={{ backgroundColor: '#dc2626', color: 'white' }} onClick={() => handleDownload('pdf')}>
                        <FileText size={16} /> Export PDF
                    </button>
                    <button className="btn" style={{ backgroundColor: '#16a34a', color: 'white' }} onClick={() => handleDownload('excel')}>
                        <Download size={16} /> Export Excel
                    </button>
                </div>
            </div>

            {Object.keys(groupedData).length === 0 ? (
                <div className="card" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No transactions found.
                </div>
            ) : (
                Object.keys(groupedData).sort().map(dept => (
                    <div key={dept} className="card" style={{ marginBottom: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid var(--border-color)', marginBottom: '16px', paddingBottom: '8px' }}>
                            <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)' }}>
                                {dept}
                            </h2>
                            {user?.role === 'CANTEEN_MANAGER' && dept !== 'N/A' && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button className="btn" style={{ padding: '4px 12px', fontSize: '0.8rem', backgroundColor: '#dc2626', color: 'white' }} onClick={() => handleDownload('pdf', groupedData[dept][0]?.voucher?.department?.id, dept)}>
                                        PDF
                                    </button>
                                    <button className="btn" style={{ padding: '4px 12px', fontSize: '0.8rem', backgroundColor: '#16a34a', color: 'white' }} onClick={() => handleDownload('excel', groupedData[dept][0]?.voucher?.department?.id, dept)}>
                                        Excel
                                    </button>
                                </div>
                            )}
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                                    <th style={{ padding: '12px' }}>ID</th>
                                    <th style={{ padding: '12px' }}>Voucher Code</th>
                                    <th style={{ padding: '12px' }}>Amount Spent</th>
                                    <th style={{ padding: '12px' }}>Date</th>
                                    <th style={{ padding: '12px' }}>Items Summary</th>
                                </tr>
                            </thead>
                            <tbody>
                                {groupedData[dept].map(t => (
                                    <tr key={t.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '12px' }}>#{t.id}</td>
                                        <td style={{ padding: '12px', fontFamily: 'monospace' }}>{t.voucher?.voucherCode}</td>
                                        <td style={{ padding: '12px', color: 'var(--accent-success)', fontWeight: 'bold' }}>₹{t.totalAmount}</td>
                                        <td style={{ padding: '12px' }}>{new Date(t.scannedAt).toLocaleString()}</td>
                                        <td style={{ padding: '12px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                                            {t.items.map(i => `${i.itemName} (x${i.quantity})`).join(', ')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))
            )}
        </div>
    );
};

export default ReportsDashboard;
