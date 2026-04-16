"use client";
import React from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import Sidebar from '@/components/Sidebar';

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div style={{
            height: '60px',
            borderBottom: 'var(--glass-border)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 2rem',
            background: 'rgba(30, 41, 59, 0.4)',
            backdropFilter: 'blur(10px)'
          }}>
            {/* Simple navbar/header area */}
            <div style={{ marginLeft: 'auto' }}>
               <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>TicketFlow Workspace</span>
            </div>
          </div>
          <div className="page-container">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
