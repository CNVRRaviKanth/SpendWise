import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Check, Users, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Debts = () => {
  const [debts, setDebts] = useState([]);
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [debtEditId, setDebtEditId] = useState(null);
  const [toast, setToast] = useState(null);
  const [debtFormData, setDebtFormData] = useState({
    person_name: '',
    amount: '',
    type: 'owed', // 'owe' or 'owed'
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDebts = () => {
    const token = localStorage.getItem('token');
    fetch('http://localhost:8000/api/debts', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setDebts(Array.isArray(data) ? data : []))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const handleDebtSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const url = debtEditId ? `http://localhost:8000/api/debts/${debtEditId}` : 'http://localhost:8000/api/debts';
    const method = debtEditId ? 'PUT' : 'POST';
    
    try {
      await fetch(url, {
        method: method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...debtFormData, amount: parseFloat(debtFormData.amount) })
      });
      
      showToast(debtEditId ? "Entry Updated" : "Entry Saved", "success");
      setShowDebtModal(false);
      setDebtEditId(null);
      fetchDebts();
      setDebtFormData({
        person_name: '', amount: '', type: 'owed', description: '', date: new Date().toISOString().split('T')[0]
      });
    } catch (err) {
      showToast("Operation failed", "error");
    }
  };

  const toggleSettle = async (id) => {
    const token = localStorage.getItem('token');
    await fetch(`http://localhost:8000/api/debts/${id}/settle`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    fetchDebts();
    showToast("Status Updated", "info");
  };

  const deleteDebt = async (id) => {
    if(window.confirm('Delete this entry?')) {
      const token = localStorage.getItem('token');
      await fetch(`http://localhost:8000/api/debts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      fetchDebts();
      showToast("Entry Deleted", "info");
    }
  };

  const handleEdit = (debt) => {
    setDebtFormData({
      person_name: debt.person_name,
      amount: debt.amount.toString(),
      type: debt.type,
      description: debt.description || '',
      date: debt.date
    });
    setDebtEditId(debt.id);
    setShowDebtModal(true);
  };

  return (
    <div style={{ padding: '2rem' }}>
      {toast && (
        <div className="toast-container">
          <div className={`toast ${toast.type}`}>
            {toast.type === 'success' && <CheckCircle size={20} />}
            {toast.type === 'error' && <AlertCircle size={20} />}
            {toast.type === 'info' && <Info size={20} />}
            {toast.message}
          </div>
        </div>
      )}

      <div className="page-header">
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Users size={32} /> Debts & IOUs
        </h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ background: 'var(--surface)', padding: '0.5rem 1rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', gap: '1.5rem' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Owed to You</div>
              <div style={{ color: 'var(--positive)', fontWeight: 800, fontSize: '1.1rem' }}>₹{debts.filter(d => d.type === 'owed' && !d.is_settled).reduce((sum, d) => sum + d.amount, 0).toLocaleString()}</div>
            </div>
            <div style={{ width: '1px', background: 'var(--border)' }}></div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>You Owe</div>
              <div style={{ color: 'var(--danger)', fontWeight: 800, fontSize: '1.1rem' }}>₹{debts.filter(d => d.type === 'owe' && !d.is_settled).reduce((sum, d) => sum + d.amount, 0).toLocaleString()}</div>
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => { setDebtEditId(null); setDebtFormData({person_name: '', amount: '', type: 'owed', description: '', date: new Date().toISOString().split('T')[0]}); setShowDebtModal(true); }}>
            <Plus size={18} /> Add Entry
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th><th>Person</th><th>Status</th><th>Description</th><th>Amount</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {debts.map(debt => (
                <tr key={debt.id} style={{ opacity: debt.is_settled ? 0.6 : 1 }}>
                  <td>{debt.date}</td>
                  <td style={{ fontWeight: 600 }}>{debt.person_name}</td>
                  <td>
                    <span className={`badge ${debt.type === 'owed' ? 'badge-success' : 'badge-danger'}`} style={{ marginRight: '0.5rem' }}>
                      {debt.type === 'owed' ? 'Owed to Me' : 'I Owe'}
                    </span>
                    {debt.is_settled && <span className="badge badge-neutral">Settled</span>}
                  </td>
                  <td style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{debt.description}</td>
                  <td style={{ fontWeight: 700, color: debt.type === 'owed' ? 'var(--positive)' : 'var(--danger)' }}>
                    ₹{debt.amount.toFixed(2)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', background: debt.is_settled ? 'var(--positive)' : 'transparent', color: debt.is_settled ? 'white' : 'inherit' }} title="Toggle Settle" onClick={() => toggleSettle(debt.id)}>
                        <Check size={14} />
                      </button>
                      <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleEdit(debt)}>
                        <Edit size={14} />
                      </button>
                      <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => deleteDebt(debt.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {debts.length === 0 && (<tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No debt records found. Start by adding one!</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>

      {showDebtModal && (
        <div className="modal-overlay" onClick={(e) => { if(e.target.className === 'modal-overlay') {setShowDebtModal(false); setDebtEditId(null);} }}>
          <div className="modal-content" style={{ maxWidth: '500px', width: '95%' }}>
            <div className="modal-header">
              <h2 className="card-title" style={{ margin: 0 }}>{debtEditId ? 'Edit Entry' : 'Add Debt / IOU'}</h2>
              <button className="btn btn-outline" onClick={() => setShowDebtModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleDebtSubmit} style={{ marginTop: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Person Name</label>
                <input type="text" className="form-control" required value={debtFormData.person_name} onChange={(e) => setDebtFormData({...debtFormData, person_name: e.target.value})} placeholder="e.g. Rahul" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Amount (₹)</label>
                  <input type="number" className="form-control" required value={debtFormData.amount} onChange={(e) => setDebtFormData({...debtFormData, amount: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={debtFormData.type} onChange={(e) => setDebtFormData({...debtFormData, type: e.target.value})}>
                    <option value="owed">They owe me</option>
                    <option value="owe">I owe them</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input type="date" className="form-control" required value={debtFormData.date} onChange={(e) => setDebtFormData({...debtFormData, date: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Notes / Description</label>
                <textarea className="form-control" rows="2" value={debtFormData.description} onChange={(e) => setDebtFormData({...debtFormData, description: e.target.value})} placeholder="What was this for?"></textarea>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowDebtModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{debtEditId ? 'Update Entry' : 'Save Entry'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Debts;
