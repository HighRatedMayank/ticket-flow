"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Clock, Save, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function TicketDetail({ params }) {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useAuth();
  
  // Unwrap parameters using React.use for Next.js 14 dynamic routes
  // Actually, in app router, params is passed as a promise in Server Components, 
  // but in Client Components it's directly available. Let's just use it directly.
  const id = params.id;
  
  const [ticket, setTicket] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [editStatus, setEditStatus] = useState('');
  const [editPriority, setEditPriority] = useState('');

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/tickets/${id}`);
      const t = res.data.data.ticket;
      setTicket(t);
      setLogs(res.data.data.logs);
      setEditStatus(t.status);
      setEditPriority(t.priority);
    } catch (error) {
      showToast('Ticket not found', 'error');
      router.push('/tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async () => {
    setIsSaving(true);
    try {
      await api.patch(`/tickets/${id}`, {
        status: editStatus,
        priority: editPriority
      });
      showToast('Ticket updated successfully', 'success');
      fetchTicket();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update ticket', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await api.delete(`/tickets/${id}`);
      showToast('Ticket deleted', 'success');
      router.push('/tickets');
    } catch (error) {
      showToast('Failed to delete ticket', 'error');
    }
  };

  if (loading) return <div style={{ padding: '2rem' }}>Loading ticket details...</div>;
  if (!ticket) return null;

  const canEdit = user?.role === 'admin' || user?.id === ticket.creator?.id;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <Link href="/tickets" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            <ArrowLeft size={16} /> Back to Tickets
          </Link>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{ticket.title}</h1>
          <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            <span>Opened by {ticket.creator?.name || 'Unknown'}</span>
            <span>•</span>
            <span>{new Date(ticket.createdAt).toLocaleString()}</span>
          </div>
        </div>
        
        {user?.role === 'admin' && (
          <button onClick={handleDelete} className="btn btn-danger">
            <Trash2 size={16} /> Delete Ticket
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        {/* Main Content */}
        <div>
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1rem', borderBottom: 'var(--glass-border)', paddingBottom: '0.5rem' }}>Description</h3>
            <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{ticket.description}</p>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clock size={16} /> Audit History
            </h3>
            
            {logs.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>No activity yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {logs.map((log) => (
                  <div key={log._id} style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {log.actor?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 500 }}>{log.actor?.name}</span>
                        <span style={{ color: 'var(--text-secondary)', margin: '0 0.5rem' }}>did</span>
                        <span className="badge badge-outline">{log.action.replace('_', ' ')}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {new Date(log.timestamp).toLocaleString()}
                      </div>
                      {log.changes && Object.keys(log.changes).length > 0 && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', padding: '0.75rem', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '0.5rem' }}>
                          {Object.entries(log.changes).map(([key, value]) => {
                            if(key === 'ticket') return null; // hide full create payload
                            return (
                              <div key={key}>
                                changed <span style={{fontWeight: 500}}>{key}</span> from <span style={{color: 'var(--text-secondary)'}}>{String(value.from)}</span> to <span style={{color: 'var(--text-primary)'}}>{String(value.to)}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar Controls */}
        <div>
          <div className="glass-card" style={{ position: 'sticky', top: '2rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '0.5rem' }}>Details</h3>
            
            <div className="form-group">
              <label>Category</label>
              <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
                {ticket.category.replace('_', ' ').toUpperCase()}
              </div>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select 
                value={editStatus} 
                onChange={(e) => setEditStatus(e.target.value)}
                disabled={!canEdit}
              >
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select 
                value={editPriority} 
                onChange={(e) => setEditPriority(e.target.value)}
                disabled={!canEdit}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            {canEdit && (editStatus !== ticket.status || editPriority !== ticket.priority) && (
              <button 
                onClick={handleUpdate} 
                className="btn btn-primary" 
                style={{ width: '100%', marginTop: '1rem' }}
                disabled={isSaving}
              >
                <Save size={16} /> {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
