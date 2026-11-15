import React, { useState, useEffect, useRef, useContext } from 'react';
import { Plus, Trash2, Edit, Camera, XCircle, UploadCloud, CheckCircle, AlertCircle, Info, ListChecks, ChevronDown, Package, Download } from 'lucide-react';
import Webcam from 'react-webcam';
import { NotificationContext } from '../context/NotificationContext';

const DEFAULT_CATEGORIES = ['Food', 'Housing', 'Transport', 'Entertainment', 'Utilities', 'Others'];

const Expenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [editId, setEditId] = useState(null);
  const [toast, setToast] = useState(null);
  const [detectedItems, setDetectedItems] = useState([]); 
  const [customCategories, setCustomCategories] = useState([]);
  const { refreshNotifications } = useContext(NotificationContext);
  
  const webcamRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const [formData, setFormData] = useState({
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Food',
    description: '',
    payment_method: 'Credit Card',
    merchant: '',
    type: 'Variable',
    recurring: false
  });

  const fetchExpenses = () => {
    const token = localStorage.getItem('token');
    fetch('http://localhost:8000/api/expenses', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        const fetchedExpenses = Array.isArray(data) ? data : [];
        setExpenses(fetchedExpenses);
        const uniqueCats = [...new Set(fetchedExpenses.map(e => e.category))];
        const newCustomCats = uniqueCats.filter(c => !DEFAULT_CATEGORIES.includes(c));
        setCustomCategories(newCustomCats);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const allCategories = [...new Set([...DEFAULT_CATEGORIES, ...customCategories])];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleItemUpdate = (idx, field, value) => {
    const newItems = [...detectedItems];
    newItems[idx][field] = value;
    if (field === 'category') {
      newItems[idx].showCustomInput = (value === 'Others');
    }
    setDetectedItems(newItems);
  };

  const handleEdit = (exp) => {
    setFormData({
      amount: exp.amount.toString(),
      date: exp.date,
      category: exp.category,
      description: exp.description || '',
      payment_method: exp.payment_method || 'Credit Card',
      merchant: exp.merchant,
      type: exp.type || 'Variable',
      recurring: exp.recurring || false
    });
    setEditId(exp.id);
    setDetectedItems([]);
    setShowModal(true);
  };

  const processOcrResult = (result) => {
    if (result.success && result.extracted) {
      setFormData(prev => ({
        ...prev,
        amount: result.extracted.amount || prev.amount,
        merchant: result.extracted.merchant || prev.merchant
      }));
      if (result.extracted.items && result.extracted.items.length > 0) {
        const itemsWithCat = result.extracted.items.map(item => ({
          ...item,
          category: 'Food',
          note: '', // Added individual note field
          customCategory: '',
          showCustomInput: false
        }));
        setDetectedItems(itemsWithCat);
      }
      showToast("Receipt Scanned!", "success");
    } else {
      showToast(result.error || "OCR Scan Failed", "error");
    }
  };

  const handleAddItem = () => {
    setDetectedItems(prev => [...prev, {
      name: 'New Item',
      price: '0.00',
      category: 'Food',
      note: '',
      customCategory: '',
      showCustomInput: false
    }]);
  };

  const handleCapture = async () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;
    setShowCamera(false);
    setOcrLoading(true);
    try {
      const res = await fetch(imageSrc);
      const blob = await res.blob();
      const file = new File([blob], "receipt.jpg", { type: "image/jpeg" });
      const uploadData = new FormData();
      uploadData.append("file", file);
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8000/api/ocr', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: uploadData
      });
      const result = await response.json();
      processOcrResult(result);
    } catch (err) {
      showToast("OCR Scan Failed", "error");
    } finally {
      setOcrLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    if (detectedItems.length > 0 && !editId) {
      try {
        const promises = detectedItems.map(item => {
          const finalCategory = item.category === 'Others' ? (item.customCategory || 'Others') : item.category;
          return fetch('http://localhost:8000/api/expenses', {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
              ...formData, 
              merchant: formData.merchant,
              description: item.note ? `${item.name} (${item.note})` : item.name,
              amount: parseFloat(item.price),
              category: finalCategory
            })
          });
        });
        await Promise.all(promises);
        showToast(`Saved ${detectedItems.length} items!`, "success");
      } catch (err) {
        showToast("Error saving items", "error");
      }
    } else {
      const finalCategory = formData.category === 'Others' && formData.customCategory ? formData.customCategory : formData.category;
      const url = editId ? `http://localhost:8000/api/expenses/${editId}` : 'http://localhost:8000/api/expenses';
      const method = editId ? 'PUT' : 'POST';
      await fetch(url, {
        method: method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount), category: finalCategory })
      });
      showToast(editId ? "Expense Updated" : "Expense Saved", "success");
    }

    setShowModal(false);
    setEditId(null);
    setDetectedItems([]);
    fetchExpenses();
    setFormData({
      amount: '', date: new Date().toISOString().split('T')[0], category: 'Food',
      description: '', payment_method: 'Credit Card', merchant: '', type: 'Variable', recurring: false
    });
    setShowCamera(false);
    refreshNotifications();
  };

  const handleDelete = (id) => {
    if(window.confirm('Delete this expense?')) {
      const token = localStorage.getItem('token');
      fetch(`http://localhost:8000/api/expenses/${id}`, { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(() => {
        fetchExpenses();
        refreshNotifications();
        showToast("Expense Deleted", "info");
      });
    }
  };

  const downloadCSV = () => {
    if (expenses.length === 0) {
      showToast("No expenses to download", "info");
      return;
    }

    const headers = ["Date", "Merchant", "Category", "Type", "Amount", "Description"];
    const csvRows = [
      headers.join(','),
      ...expenses.map(exp => [
        exp.date,
        `"${exp.merchant.replace(/"/g, '""')}"`,
        `"${exp.category.replace(/"/g, '""')}"`,
        `"${exp.type.replace(/"/g, '""')}"`,
        exp.amount.toFixed(2),
        `"${(exp.description || '').replace(/"/g, '""')}"`
      ].join(','))
    ];

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV Downloaded", "success");
  };

  return (
    <div>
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
        <h1 className="page-title">Expenses</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={downloadCSV} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={18} /> Download CSV
          </button>
          <button className="btn btn-primary" onClick={() => { setEditId(null); setDetectedItems([]); setShowModal(true); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus size={18} /> Add Expense
          </button>
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th><th>Merchant</th><th>Category</th><th>Type</th><th>Amount</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.map(exp => (
                <tr key={exp.id}>
                  <td>{exp.date}</td>
                  <td>
                    <div style={{ fontWeight: 500, color: 'var(--text-main)' }}>{exp.merchant}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }} title={exp.description}>
                      {exp.description && exp.description.length > 30 ? exp.description.substring(0, 30) + '...' : exp.description}
                    </div>
                  </td>
                  <td><span className="badge badge-neutral">{exp.category}</span></td>
                  <td>{exp.type}</td>
                  <td style={{ fontWeight: 600 }}>₹{exp.amount.toFixed(2)}</td>
                  <td>
                    <button className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', marginRight: '0.5rem' }} onClick={() => handleEdit(exp)}><Edit size={14} /></button>
                    <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem' }} onClick={() => handleDelete(exp.id)}><Trash2 size={14} /></button>
                  </td>
                </tr>
              ))}
              {expenses.length === 0 && (<tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No expenses found.</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={(e) => { if(e.target.className === 'modal-overlay') {setShowModal(false); setEditId(null);} }}>
          <div className="modal-content" style={{ maxWidth: '800px', width: '95%' }}>
            <div className="modal-header">
              <h2 className="card-title" style={{ margin: 0 }}>
                {editId ? 'Edit Expense' : (detectedItems.length > 0 ? 'Review Detected Items' : 'Add Expense')}
              </h2>
              <button className="btn btn-outline" onClick={() => {setShowModal(false); setShowCamera(false); setEditId(null);}}>&times;</button>
            </div>
            
            {!editId && (
              <div style={{ marginBottom: '1.5rem', background: 'var(--background)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ background: 'var(--primary)', color: 'white', padding: '0.4rem', borderRadius: '0.5rem' }}><Package size={18} /></div>
                    <label className="form-label" style={{ margin: 0, fontSize: '1rem', color: 'var(--text-main)' }}>Smart Receipt OCR</label>
                  </div>
                  {!showCamera && !ocrLoading && (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <label className="btn btn-outline" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', cursor: 'pointer', margin: 0, padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        <UploadCloud size={16} /> Upload
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          setOcrLoading(true);
                          const uploadData = new FormData();
                          uploadData.append("file", file);
                          const token = localStorage.getItem('token');
                          try {
                            const response = await fetch('http://localhost:8000/api/ocr', {
                              method: 'POST',
                              headers: { 'Authorization': `Bearer ${token}` },
                              body: uploadData
                            });
                            const result = await response.json();
                            processOcrResult(result);
                          } catch (err) { console.error(err); } finally { setOcrLoading(false); e.target.value = ''; }
                        }} />
                      </label>
                      <button type="button" className="btn btn-primary" onClick={() => setShowCamera(true)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                        <Camera size={16} /> Camera
                      </button>
                    </div>
                  )}
                </div>

                {showCamera && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" videoConstraints={{ facingMode: "environment" }} style={{ width: '100%', borderRadius: '0.5rem', border: '1px solid var(--border)' }} />
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button type="button" className="btn btn-danger" onClick={() => setShowCamera(false)}>Cancel</button>
                      <button type="button" className="btn btn-primary" onClick={handleCapture}>Capture</button>
                    </div>
                  </div>
                )}

                {ocrLoading && <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--primary)', fontWeight: 500 }}>AI is reading your receipt...</div>}

                {detectedItems.length > 0 && (
                  <div style={{ marginTop: '1rem', borderTop: '2px solid var(--border)', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '1rem' }}>
                      <ListChecks size={20} /> Itemized Breakdown
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '350px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                      {detectedItems.map((item, idx) => (
                        <div key={idx} className="card" style={{ padding: '1rem', margin: 0, background: 'var(--surface)', border: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1.5fr 0.8fr 1.2fr 0.5fr', gap: '0.8rem', alignItems: 'center' }}>
                          <div>
                            <input 
                              type="text" 
                              className="form-control" 
                              style={{ padding: '0.3rem', fontSize: '0.9rem', fontWeight: 600, background: 'var(--background)', marginBottom: '0.25rem' }}
                              value={item.name}
                              onChange={(e) => handleItemUpdate(idx, 'name', e.target.value)}
                            />
                            <input 
                              type="text" 
                              className="form-control" 
                              style={{ padding: '0.2rem', fontSize: '0.75rem', background: 'var(--background)' }}
                              placeholder="Add a note..."
                              value={item.note || ''}
                              onChange={(e) => handleItemUpdate(idx, 'note', e.target.value)}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.1rem' }}>Price (₹)</div>
                            <input 
                              type="number" 
                              step="0.01"
                              className="form-control" 
                              style={{ padding: '0.3rem', fontSize: '0.9rem', fontWeight: 700, textAlign: 'right' }}
                              value={item.price}
                              onChange={(e) => handleItemUpdate(idx, 'price', e.target.value)}
                            />
                          </div>
                          <div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.1rem' }}>Category</div>
                            <select 
                              className="form-control" 
                              style={{ padding: '0.3rem', fontSize: '0.8rem' }}
                              value={item.category}
                              onChange={(e) => handleItemUpdate(idx, 'category', e.target.value)}
                            >
                              {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                            {item.showCustomInput && (
                              <input 
                                type="text" 
                                className="form-control" 
                                style={{ padding: '0.2rem', fontSize: '0.75rem', marginTop: '0.2rem' }}
                                placeholder="Custom..."
                                value={item.customCategory}
                                onChange={(e) => handleItemUpdate(idx, 'customCategory', e.target.value)}
                              />
                            )}
                          </div>
                          <button 
                            type="button" 
                            className="btn btn-danger" 
                            style={{ padding: '0.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => {
                              const newItems = detectedItems.filter((_, i) => i !== idx);
                              setDetectedItems(newItems);
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button 
                      type="button" 
                      className="btn btn-outline" 
                      style={{ marginTop: '1rem', width: '100%', borderStyle: 'dashed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                      onClick={handleAddItem}
                    >
                      <Plus size={16} /> Add Another Item
                    </button>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Merchant / Store Name</label>
                  <input type="text" name="merchant" className="form-control" required value={formData.merchant} onChange={handleChange} placeholder="e.g. Starbucks" />
                </div>
                <div className="form-group">
                  <label className="form-label">Transaction Date</label>
                  <input type="date" name="date" className="form-control" required value={formData.date} onChange={handleChange} />
                </div>
              </div>

              {/* Only show these fields if NOT in itemized mode */}
              {detectedItems.length === 0 && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div className="form-group">
                      <label className="form-label">Total Amount (₹)</label>
                      <input type="number" step="0.01" name="amount" className="form-control" required value={formData.amount} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Main Category</label>
                      <select name="category" className="form-control" value={formData.category} onChange={handleChange}>
                        {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                      {formData.category === 'Others' && !editId && (
                        <input type="text" name="customCategory" className="form-control" style={{ marginTop: '0.5rem' }} placeholder="Category name" value={formData.customCategory || ''} onChange={handleChange} />
                      )}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description / Notes</label>
                    <input type="text" name="description" className="form-control" value={formData.description} onChange={handleChange} placeholder="What was this for?" />
                  </div>
                </>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
                <button type="button" className="btn btn-outline" onClick={() => {setShowModal(false); setEditId(null);}}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ minWidth: '150px' }}>
                  {editId ? 'Update Entry' : (detectedItems.length > 0 ? `Create ${detectedItems.length} Expenses` : 'Save Expense')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
