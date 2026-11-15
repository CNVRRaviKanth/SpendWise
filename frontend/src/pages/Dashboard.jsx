import { useState, useEffect, useContext } from 'react';
import { NotificationContext } from '../context/NotificationContext';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { DollarSign, TrendingUp, AlertCircle, Wallet, CheckCircle, Info } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const Dashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newIncome, setNewIncome] = useState("");
  const [updatingIncome, setUpdatingIncome] = useState(false);
  const [toast, setToast] = useState(null);
  const [budgets, setBudgets] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [newBudget, setNewBudget] = useState("");
  const [updatingBudget, setUpdatingBudget] = useState(false);
  const { refreshNotifications } = useContext(NotificationContext);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = () => {
    const token = localStorage.getItem('token');
    
    const p1 = fetch('http://localhost:8000/api/expenses', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => res.json());

    const p2 = fetch('http://localhost:8000/api/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => res.json());

    const p3 = fetch('http://localhost:8000/api/budgets', {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => res.json());

    const currentMonthStr = new Date().toISOString().slice(0, 7);
    const p4 = fetch(`http://localhost:8000/api/budgets/${currentMonthStr}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    }).then(res => res.json());

    Promise.all([p1, p2, p3, p4])
      .then(([expenseData, userData, budgetData, currentBudget]) => {
        setExpenses(Array.isArray(expenseData) ? expenseData : []);
        setUser(userData);
        setNewIncome(userData.monthly_income || "");
        setBudgets(Array.isArray(budgetData) ? budgetData : []);
        setMonthlyBudget(currentBudget?.amount || 0);
        setNewBudget(currentBudget?.amount || "");
        setLoading(false);

        // Check if budget exceeded for current month
        const currentMonthExpenses = (expenseData || [])
          .filter(e => e.date && e.date.startsWith(currentMonthStr))
          .reduce((sum, e) => sum + parseFloat(e.amount), 0);
        
        if (currentBudget?.amount > 0 && currentMonthExpenses > currentBudget.amount) {
          showToast(`Budget Exceeded! You've spent ₹${currentMonthExpenses.toLocaleString()} this month.`, "error");
        }
      })
      .catch(err => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateIncome = (e) => {
    e.preventDefault();
    setUpdatingIncome(true);
    const token = localStorage.getItem('token');
    fetch('http://localhost:8000/api/auth/income', {
      method: 'PUT',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ monthly_income: parseFloat(newIncome) })
    })
    .then(res => res.json())
    .then(data => {
      setUser(prev => ({ ...prev, monthly_income: data.monthly_income }));
      setUpdatingIncome(false);
      refreshNotifications();
      showToast("Income Updated Successfully!", "success");
    })
    .catch(err => {
      console.error(err);
      setUpdatingIncome(false);
      showToast("Failed to Update Income", "error");
    });
  };

  const handleUpdateBudget = (e) => {
    e.preventDefault();
    setUpdatingBudget(true);
    const token = localStorage.getItem('token');
    const currentMonthStr = new Date().toISOString().slice(0, 7);
    
    fetch('http://localhost:8000/api/budgets', {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        month: currentMonthStr,
        amount: parseFloat(newBudget),
        category: "Total"
      })
    })
    .then(res => res.json())
    .then(data => {
      setMonthlyBudget(data.amount);
      setUpdatingBudget(false);
      refreshNotifications();
      showToast("Monthly Budget Updated!", "success");
      fetchData(); // Refresh to update charts
    })
    .catch(err => {
      console.error(err);
      setUpdatingBudget(false);
      showToast("Failed to Update Budget", "error");
    });
  };

  // 1. Pie Chart - Expense Distribution
  const categoryTotals = expenses.reduce((acc, curr) => {
    if (!curr || !curr.category) return acc;
    const cat = curr.category;
    const amount = parseFloat(curr.amount) || 0;
    acc[cat] = (acc[cat] || 0) + amount;
    return acc;
  }, {});

  const pieData = {
    labels: Object.keys(categoryTotals).length > 0 ? Object.keys(categoryTotals) : ['No Data'],
    datasets: [{
      data: Object.keys(categoryTotals).length > 0 ? Object.values(categoryTotals) : [1],
      backgroundColor: ['#1E3A8A', '#14B8A6', '#22C55E', '#F59E0B', '#8B5CF6', '#EF4444'],
      borderWidth: 0,
    }],
  };

  // 2. Line Chart - Spending Trend
  const dailyTotals = expenses.reduce((acc, curr) => {
    if (!curr || !curr.date) return acc;
    const date = String(curr.date);
    const amount = parseFloat(curr.amount) || 0;
    acc[date] = (acc[date] || 0) + amount;
    return acc;
  }, {});

  const sortedDates = Object.keys(dailyTotals).sort((a, b) => new Date(a) - new Date(b));
  
  const lineData = {
    labels: sortedDates.length > 0 ? sortedDates : [new Date().toISOString().split('T')[0]],
    datasets: [{
      label: 'Daily Spending',
      data: sortedDates.length > 0 ? sortedDates.map(d => dailyTotals[d]) : [0],
      borderColor: '#1E3A8A',
      backgroundColor: 'rgba(30, 58, 138, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: sortedDates.length > 0 ? 4 : 0,
      pointHoverRadius: 6,
    }],
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Spending: ₹${Number(context.raw).toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { maxRotation: 45, minRotation: 45 }
      },
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => '₹' + value.toLocaleString()
        }
      }
    }
  };

  // 3. Bar Chart - Category Comparison (Graph 3)
  const barData = {
    labels: Object.keys(categoryTotals).length > 0 ? Object.keys(categoryTotals) : ['No Data'],
    datasets: [{
      label: 'Category Spending',
      data: Object.keys(categoryTotals).length > 0 ? Object.values(categoryTotals) : [0],
      backgroundColor: '#14B8A6',
      borderRadius: 6
    }]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Total: ₹${Number(context.raw).toLocaleString()}`
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => '₹' + value.toLocaleString()
        }
      }
    }
  };

  // 4. Grouped Bar Chart - Income vs Expense (Graph 4)
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const currentMonth = monthNames[now.getMonth()];
  
  const monthTotals = expenses.reduce((acc, curr) => {
    if (!curr || !curr.date) return acc;
    
    let monthIdx = -1;
    // Attempt parsing YYYY-MM-DD string first (most reliable for our app)
    const dateParts = String(curr.date).split('-');
    if (dateParts.length >= 2) {
      monthIdx = parseInt(dateParts[1], 10) - 1;
    } 
    
    // Fallback to Date object if string split didn't yield a valid month
    if (monthIdx < 0 || monthIdx > 11) {
      const d = new Date(curr.date);
      if (!isNaN(d.getTime())) {
        monthIdx = d.getMonth();
      }
    }

    if (monthIdx >= 0 && monthIdx <= 11) {
      const m = monthNames[monthIdx];
      const amount = parseFloat(curr.amount) || 0;
      acc[m] = (acc[m] || 0) + amount;
    }
    return acc;
  }, {});

  // Ensure current month is always visible and months are in chronological order
  const expenseMonths = Object.keys(monthTotals);
  const displayMonths = [...new Set([...expenseMonths, currentMonth])].sort((a, b) => monthNames.indexOf(a) - monthNames.indexOf(b));

  const labels = displayMonths;
  const expenseValues = labels.map(m => monthTotals[m] || 0);
  const incomeValues = labels.map(() => user?.monthly_income || 0);
  
  // Map budgets to labels
  const budgetValues = labels.map(m => {
    const monthIdx = monthNames.indexOf(m);
    const year = now.getFullYear(); // Assuming current year for simplicity
    const monthStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}`;
    const b = budgets.find(bd => bd.month === monthStr && bd.category === "Total");
    return b ? b.amount : 0;
  });

  const comparisonData = {
    labels: labels,
    datasets: [
      {
        label: 'Total Expenses',
        data: expenseValues,
        backgroundColor: '#EF4444',
        borderRadius: 4,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
        minBarLength: 5, // Ensure even small expenses are visible
      },
      {
        label: 'Monthly Income',
        data: incomeValues,
        backgroundColor: '#22C55E',
        borderRadius: 4,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      },
      {
        label: 'Monthly Budget',
        data: budgetValues,
        backgroundColor: '#3B82F6', // Blue for budget
        borderRadius: 4,
        barPercentage: 0.7,
        categoryPercentage: 0.7,
      }
    ]
  };

  const comparisonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ₹${Number(context.raw).toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        stacked: false, 
        grid: { display: false }
      },
      y: {
        stacked: false,
        beginAtZero: true,
        ticks: {
          callback: (value) => '₹' + value.toLocaleString()
        }
      }
    }
  };

  if (loading) {
    return <div className="page-header"><h1 className="page-title">Loading Dashboard...</h1></div>;
  }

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

      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <h1 className="page-title">Financial Dashboard</h1>
        
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Monthly Income</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--positive)' }}>₹{(user?.monthly_income || 0).toLocaleString()}</div>
            </div>
            <form onSubmit={handleUpdateIncome} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="number" 
                className="form-control" 
                style={{ width: '120px', padding: '0.4rem' }} 
                placeholder="Set Income"
                value={newIncome}
                onChange={(e) => setNewIncome(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem' }} disabled={updatingIncome}>
                {updatingIncome ? '...' : 'Update'}
              </button>
            </form>
          </div>

          <div style={{ background: 'var(--surface)', padding: '1rem', borderRadius: '0.75rem', border: '1px solid var(--border)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Monthly Budget</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>₹{(monthlyBudget || 0).toLocaleString()}</div>
            </div>
            <form onSubmit={handleUpdateBudget} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="number" 
                className="form-control" 
                style={{ width: '120px', padding: '0.4rem' }} 
                placeholder="Set Budget"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                required
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', background: 'var(--primary)' }} disabled={updatingBudget}>
                {updatingBudget ? '...' : 'Update'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Budget Status Section */}
      {monthlyBudget > 0 && (
        <div className="card" style={{ marginBottom: '2rem', background: 'linear-gradient(135deg, var(--surface) 0%, rgba(30, 58, 138, 0.05) 100%)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 className="card-title" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wallet size={20} /> Budget Progress ({currentMonth})
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                You've spent ₹{(monthTotals[currentMonth] || 0).toLocaleString()} of your ₹{monthlyBudget.toLocaleString()} limit.
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: (monthTotals[currentMonth] || 0) > monthlyBudget ? 'var(--danger)' : 'var(--positive)' }}>
                {Math.round(((monthTotals[currentMonth] || 0) / monthlyBudget) * 100)}%
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Spent</div>
            </div>
          </div>
          
          <div style={{ height: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: '6px', overflow: 'hidden' }}>
            <div style={{ 
              height: '100%', 
              width: `${Math.min(((monthTotals[currentMonth] || 0) / monthlyBudget) * 100, 100)}%`, 
              background: (monthTotals[currentMonth] || 0) > monthlyBudget ? 'var(--danger)' : 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)',
              borderRadius: '6px',
              transition: 'width 0.5s ease'
            }}></div>
          </div>

          {(monthTotals[currentMonth] || 0) > monthlyBudget && (
            <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--danger)', fontSize: '0.9rem', fontWeight: 600 }}>
              <AlertCircle size={16} /> Warning: You are over budget by ₹{((monthTotals[currentMonth] || 0) - monthlyBudget).toLocaleString()}!
            </div>
          )}
        </div>
      )}

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-title">Expense Distribution</div>
          <div style={{ height: '280px' }}>
            <Pie data={pieData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card">
          <div className="card-title">Expense Trend</div>
          <div style={{ height: '280px' }}>
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-title">Category-wise Spending</div>
          <div style={{ height: '280px' }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        <div className="card">
          <div className="card-title">Income vs Expenses</div>
          <div style={{ height: '280px' }}>
            <Bar data={comparisonData} options={comparisonOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
