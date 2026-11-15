import { Link } from 'react-router-dom';
import { PieChart, Brain, Receipt, Users, ArrowRight } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Landing = () => {
  const { token } = useContext(AuthContext);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--background)' }}>
      {/* Navbar Section */}
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.5rem 3rem',
        background: 'var(--surface)',
        boxShadow: 'var(--shadow-sm)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>
          <img src="/logo.png" alt="SpendWise Logo" style={{ height: '40px', width: 'auto' }} />
          <span>Spend<span style={{ color: 'var(--secondary)' }}>Wise</span></span>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {token ? (
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', borderRadius: '999px', fontWeight: 600 }}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600, padding: '0.6rem 1.5rem', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = 'var(--primary)'} onMouseOut={e => e.target.style.color = 'var(--text-main)'}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" style={{ padding: '0.6rem 1.5rem', borderRadius: '999px', fontWeight: 600, boxShadow: '0 4px 14px 0 rgba(30,58,138,0.39)' }}>
                Get Started Free
              </Link>
            </>
          )}
        </div>
      </nav>

      <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        {/* Hero Section */}
        <div style={{ textAlign: 'center', margin: '5rem 0 6rem', animation: 'fadeIn 0.8s ease-out' }}>
          <h1 style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1.5rem', lineHeight: 1.1, letterSpacing: '-0.02em' }}>
            Take Control of Your Finances <br /> with <span style={{ color: 'var(--primary)' }}>SpendWise</span>
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '750px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
            The ultimate AI-powered smart expense tracker. Automate your budgeting, visualize your spending patterns, and get personalized financial advice instantly.
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            {token ? (
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '999px', fontWeight: 600, boxShadow: '0 8px 20px -6px rgba(30,58,138,0.5)' }}>
                Go to Dashboard <ArrowRight size={20} />
              </Link>
            ) : (
              <Link to="/register" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '999px', fontWeight: 600, boxShadow: '0 8px 20px -6px rgba(30,58,138,0.5)' }}>
                Start Tracking Now <ArrowRight size={20} />
              </Link>
            )}
            <a href="#features" className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', borderRadius: '999px', fontWeight: 600, background: 'white' }}>
              See How It Works
            </a>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" style={{ margin: '8rem 0' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>Everything you need to save more</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Stop guessing where your money goes. Start knowing.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>

            <div className="card" style={{ padding: '2.5rem', transition: 'transform 0.3s, box-shadow 0.3s', cursor: 'default' }} onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }} onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}>
              <div style={{ background: 'rgba(30, 58, 138, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--primary)' }}>
                <PieChart size={32} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', fontWeight: 700 }}>Advanced Dashboards</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Visualize your income and expenses through beautiful, interactive pie, line, and bar charts.</p>
            </div>

            <div className="card" style={{ padding: '2.5rem', transition: 'transform 0.3s, box-shadow 0.3s', cursor: 'default' }} onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }} onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}>
              <div style={{ background: 'rgba(20, 184, 166, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--secondary)' }}>
                <Receipt size={32} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', fontWeight: 700 }}>Smart Receipt OCR</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Automatically extract the exact amount and merchant from your bills, saving you manual entry time.</p>
            </div>

            <div className="card" style={{ padding: '2.5rem', transition: 'transform 0.3s, box-shadow 0.3s', cursor: 'default' }} onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }} onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}>
              <div style={{ background: 'rgba(139, 92, 246, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: '#8B5CF6' }}>
                <Brain size={32} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', fontWeight: 700 }}>AI Financial Advisor</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Chat with an intelligent LLM that analyzes your real spending data to provide personalized savings tips.</p>
            </div>

            <div className="card" style={{ padding: '2.5rem', transition: 'transform 0.3s, box-shadow 0.3s', cursor: 'default' }} onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }} onMouseOut={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow)' }}>
              <div style={{ background: 'rgba(34, 197, 94, 0.1)', width: '64px', height: '64px', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--positive)' }}>
                <Users size={32} />
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', fontWeight: 700 }}>Split Expenses</h3>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>Easily track who owes whom with shared expenses, trips, and dynamic split models.</p>
            </div>

          </div>
        </div>

        {/* How It Works Section */}
        <div style={{ background: 'var(--surface)', padding: '5rem', borderRadius: '1.5rem', boxShadow: 'var(--shadow-lg)', marginBottom: '4rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>How It Works</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Start managing your wealth in three simple steps.</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
              <div style={{ background: 'var(--primary)', color: 'white', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}>1</div>
              <div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>Create an Account & Track Spending</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Register for free and head over to the <strong>Expenses</strong> tab. You can log your daily transactions manually, or use our smart Receipt OCR tool to paste text from bills and auto-extract the cost and merchant.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
              <div style={{ background: 'var(--secondary)', color: 'white', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}>2</div>
              <div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>Analyze Trends in Real-Time</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Visit your <strong>Dashboard</strong> to view your money dynamically. The platform builds interactive Pie Charts for category distribution and Line Charts for historical spending trends instantly as you add data.</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
              <div style={{ background: '#8B5CF6', color: 'white', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold', flexShrink: 0 }}>3</div>
              <div>
                <h3 style={{ fontSize: '1.5rem', marginBottom: '0.75rem', fontWeight: 700 }}>Get AI-Driven Advice</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>Need help saving? Visit the <strong>AI Advisor</strong> tab and chat with our DeepSeek LLM integration. It acts as a professional financial advisor to review your budget and provide actionable savings tips.</p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Landing;
