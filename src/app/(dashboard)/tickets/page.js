"use client";
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import { Search, Plus, Filter } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const { user } = useAuth();
  
  // Debounce search
  const [searchTerm, setSearchTerm] = useState('');

  const fetchTickets = async () => {
    setLoading(true);
    try {
      // Build query string
      const queryParams = new URLSearchParams();
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.priority) queryParams.append('priority', filters.priority);
      if (filters.search) queryParams.append('search', filters.search);
      
      const res = await api.get(`/tickets?${queryParams.toString()}`);
      setTickets(res.data.data.tickets);
    } catch (error) {
      console.error('Error fetching tickets', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, filters.priority, filters.search]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchTerm }));
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'open': return 'var(--status-open)';
      case 'in-progress': return 'var(--status-inprogress)';
      case 'resolved': return 'var(--status-resolved)';
      default: return 'var(--status-closed)';
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'urgent': return 'var(--priority-urgent)';
      case 'high': return 'var(--priority-high)';
      case 'medium': return 'var(--priority-medium)';
      default: return 'var(--priority-low)';
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold' }}>Tickets</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Manage your support requests.</p>
        </div>
        <Link href="/tickets/new" className="btn btn-primary">
          <Plus size={18} /> New Ticket
        </Link>
      </div>

      <div className="glass-card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search tickets..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', flex: '0 0 auto' }}>
          <select 
            value={filters.status} 
            onChange={(e) => setFilters({...filters, status: e.target.value})}
            style={{ width: '150px' }}
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>

          <select 
            value={filters.priority} 
            onChange={(e) => setFilters({...filters, priority: e.target.value})}
            style={{ width: '150px' }}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: 'var(--glass-border)', backgroundColor: 'rgba(255,255,255,0.02)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Ticket</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Status</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Priority</th>
                {user?.role === 'admin' && <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Reporter</th>}
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={user?.role === 'admin' ? 5 : 4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Loading tickets...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={user?.role === 'admin' ? 5 : 4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No tickets found matching your criteria.
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket.id} style={{ borderBottom: 'var(--glass-border)', transition: 'background 0.2s' }} className="table-row">
                    <td style={{ padding: '1rem' }}>
                      <Link href={`/tickets/${ticket.id}`} style={{ display: 'block' }}>
                        <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{ticket.title}</div>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{ticket.category.replace('_', ' ')}</div>
                      </Link>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span className="badge badge-outline" style={{ color: getStatusColor(ticket.status) }}>
                        {ticket.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        display: 'inline-flex', alignItems: 'center', gap: '0.5rem', 
                        fontSize: '0.875rem', color: getPriorityColor(ticket.priority)
                      }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'currentColor' }} />
                        {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                      </span>
                    </td>
                    {user?.role === 'admin' && (
                      <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                        {ticket.creator?.name || 'Unknown'}
                      </td>
                    )}
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .table-row:hover {
          background-color: rgba(255, 255, 255, 0.03);
        }
      `}} />
    </div>
  );
}
