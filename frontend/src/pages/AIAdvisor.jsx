import { useState } from 'react';
import { Send, Bot, User } from 'lucide-react';

const AIAdvisor = () => {
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'Hello! I am your AI financial advisor. How can I help you manage your finances today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const token = localStorage.getItem('token');
    fetch('http://localhost:8000/api/chat', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ message: userMsg.text })
    })
      .then(res => res.json())
      .then(data => {
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: data.response }]);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: 'Sorry, I am having trouble connecting to the server.' }]);
        setLoading(false);
      });
  };

  return (
    <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', flexDirection: 'column' }}>
      <div className="page-header">
        <h1 className="page-title">AI Financial Advisor</h1>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', marginBottom: 0 }}>
        <div className="chat-messages" style={{ flex: 1, overflowY: 'auto' }}>
          {messages.map(msg => (
            <div key={msg.id} style={{ display: 'flex', gap: '1rem', flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{
                width: '2rem', height: '2rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: msg.sender === 'user' ? 'var(--primary)' : 'var(--secondary)', color: 'white'
              }}>
                {msg.sender === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`message ${msg.sender}`}>
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex', gap: '1rem' }}>
               <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--secondary)', color: 'white' }}>
                <Bot size={16} />
              </div>
              <div className="message bot" style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>
                Thinking...
              </div>
            </div>
          )}
        </div>
        
        <form className="chat-input" onSubmit={handleSend}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Ask about your budget, spending trends, or tips..." 
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAdvisor;
