'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import DashboardCard from '@/components/DashboardCard';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) throw new Error('Not authenticated');
      const data = await res.json();
      setUser(data.data);
      fetchDashboard();
    } catch {
      router.replace('/login');
    }
  };

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data) {
          const dashboardData = data.data;

          // Map recent usage to chart format
          const labels = [];
          const chartValues = [];

          // Generate last 7 days labels/data, merging with actual recent usage
          const last7Days = [];
          for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const label = d.toLocaleDateString('en-GB', { weekday: 'short' });
            last7Days.push({ dateStr, label });
          }

          last7Days.forEach(({ dateStr, label }) => {
            labels.push(label);
            const match = dashboardData.recentUsage?.find((u) => u.date === dateStr);
            chartValues.push(match ? match.totalQuantity : 0);
          });

          setStats({
            totalItems: dashboardData.totalItems,
            totalStock: Math.max(0, dashboardData.totalStockValue - dashboardData.totalUsedValue),
            usedToday: dashboardData.todayUsage,
            lowStockCount: dashboardData.lowStockItems?.length || 0,
            pendingUsers: dashboardData.pendingUsers,
            lowStockItems: dashboardData.lowStockItems || [],
            recentUsage: dashboardData.recentUsageLogs || [],
            usageChart: {
              labels,
              data: chartValues,
            },
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    router.replace('/login');
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading || !user) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p className="loading-text">Loading dashboard...</p>
      </div>
    );
  }

  const chartData = {
    labels: stats?.usageChart?.labels || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Items Used',
        data: stats?.usageChart?.data || [0, 0, 0, 0, 0, 0, 0],
        backgroundColor: 'rgba(240, 192, 64, 0.6)',
        borderColor: '#f0c040',
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#f9fafb',
        bodyColor: '#9ca3af',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Inter' } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Inter' } },
        beginAtZero: true,
      },
    },
  };

  const lowStockItems = stats?.lowStockItems || [];
  const recentUsage = stats?.recentUsage || [];

  const getStockColor = (pct) => {
    if (pct > 30) return 'green';
    if (pct > 10) return 'yellow';
    return 'red';
  };

  return (
    <div className="page-wrapper">
      <Sidebar
        userRole={user.role}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="page-content">
        <Navbar
          user={user}
          pageTitle="Dashboard"
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className="page-inner">
          {/* School Banner */}
          <div className="school-banner animate-fadeIn">
            <img src="/school.jpg" alt="EMRS Singareni" />
            <div className="school-banner-overlay">
              <div className="school-banner-text">
                <h2>Welcome, {user.name}!</h2>
                <p>EMRS Singareni · Telangana · Zone 3</p>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="dashboard-stats">
            <DashboardCard
              icon="📦"
              title="Total Items"
              value={stats?.totalItems ?? 0}
              subtitle="Inventory items"
              color="gold"
            />
            <DashboardCard
              icon="🏗️"
              title="Total Stock"
              value={stats?.totalStock ?? 0}
              subtitle="Units in stock"
              color="teal"
            />
            <DashboardCard
              icon="📝"
              title="Used Today"
              value={stats?.usedToday ?? 0}
              subtitle="Units consumed"
              color="blue"
            />
            <DashboardCard
              icon="⚠️"
              title="Low Stock"
              value={stats?.lowStockCount ?? 0}
              subtitle="Items need attention"
              color="danger"
            />
            {user.role === 'admin' && (
              <DashboardCard
                icon="👥"
                title="Pending Users"
                value={stats?.pendingUsers ?? 0}
                subtitle="Awaiting approval"
                color="purple"
              />
            )}
          </div>

          {/* Charts & Low Stock Grid */}
          <div className="dashboard-grid">
            {/* Usage Chart */}
            <div className="card animate-fadeInUp">
              <div className="card-header">
                <h3 className="card-title">📊 Usage — Last 7 Days</h3>
              </div>
              <div className="chart-wrapper">
                <Bar data={chartData} options={chartOptions} />
              </div>
            </div>

            {/* Low Stock Alerts */}
            <div className="card animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              <div className="card-header">
                <h3 className="card-title">⚠️ Low Stock Alerts</h3>
              </div>
              {lowStockItems.length === 0 ? (
                <div className="empty-state" style={{ padding: '2rem' }}>
                  <p>✅ All items are well-stocked!</p>
                </div>
              ) : (
                <div>
                  {lowStockItems.map((item, idx) => {
                    const total = item.totalStock || 1;
                    const remaining = Math.max(0, total - (item.totalUsed || 0));
                    const pct = Math.round((remaining / total) * 100);
                    return (
                      <div key={idx} className="low-stock-item">
                        <span className="low-stock-name">{item.name}</span>
                        <div className="low-stock-bar">
                          <div className="progress-bar">
                            <div
                              className={`progress-bar-fill ${getStockColor(pct)}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <span className="low-stock-value">
                          {remaining} / {total} {item.unit}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Recent Usage Table */}
          <div className="card animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
            <div className="card-header">
              <h3 className="card-title">📋 Recent Usage Log</h3>
            </div>
            {recentUsage.length === 0 ? (
              <div className="empty-state">
                <p>No usage records yet.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Item</th>
                      <th>Quantity</th>
                      <th>Unit</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsage.map((entry, idx) => (
                      <tr key={idx}>
                        <td>{formatDate(entry.date)}</td>
                        <td style={{ fontWeight: 500 }}>{entry.itemName || entry.item?.name || '—'}</td>
                        <td>{entry.quantity}</td>
                        <td>{entry.unit || entry.item?.unit || '—'}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{entry.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
