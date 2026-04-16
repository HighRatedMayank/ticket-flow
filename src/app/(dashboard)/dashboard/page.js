"use client";
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Activity, CircleCheckBig, CircleDashed, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === 'admin') {
          const res = await api.get('/tickets/stats/overview');
          setStats(res.data.data.stats);
        } else {
          // Users get basic stats by fetching their tickets
          const res = await api.get('/tickets');
          const tickets = res.data.data.tickets;
          
          const s = { total: tickets.length, open: 0, 'in-progress': 0, resolved: 0, closed: 0 };
          tickets.forEach(t => {
            if (s[t.status] !== undefined) s[t.status]++;
          });
          setStats(s);
        }
      } catch (error) {
        console.error('Error fetching stats', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchStats();
    }
  }, [user]);

  if (loading) {
    return <p style={{ color: 'var(--text-secondary)' }}>Loading dashboard...</p>;
  }

  const statCards = [
    { title: 'Total Tickets', value: stats?.total || 0, icon: Activity, color: 'var(--primary)' },
    { title: 'Open', value: stats?.open || 0, icon: CircleDashed, color: 'var(--status-open)' },
    { title: 'In Progress', value: stats?.['in-progress'] || 0, icon: CheckCircle, color: 'var(--status-inprogress)' },
    { title: 'Resolved/Closed', value: (stats?.resolved || 0) + (stats?.closed || 0), icon: CircleCheckBig, color: 'var(--status-resolved)' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Welcome back, {user?.name}. Here&apos;s an overview of your support tickets.</p>
      </div>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {statCards.map((card, i) => {
          const IconStyle = card.icon;
          return (
            <div key={i} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{card.title}</p>
                <h3 style={{ fontSize: '2rem', fontWeight: 'bold' }}>{card.value}</h3>
              </div>
              <div style={{ 
                width: '48px', height: '48px', borderRadius: '12px', 
                backgroundColor: `rgba(255,255,255,0.05)`, 
                display: 'flex', alignItems: 'center', justifyContent: 'center' 
              }}>
                <IconStyle color={card.color} size={24} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-card">
        <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>Recent Activity</h3>
        <p style={{ color: 'var(--text-secondary)' }}>Navigate to the Tickets section to view and manage active tickets.</p>
      </div>
    </div>
  );
}
