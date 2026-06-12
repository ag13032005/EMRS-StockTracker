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
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
);

export default function ReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [usageData, setUsageData] = useState([]);
  const [items, setItems] = useState([]);

  const today = new Date().toISOString().split('T')[0];
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [dateRange, setDateRange] = useState({
    startDate: weekAgo,
    endDate: today,
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (!res.ok) throw new Error();
      const data = await res.json();
      setUser(data.data);
      fetchItems();
    } catch {
      router.replace('/login');
    }
  };

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/items');
      if (res.ok) {
        const data = await res.json();
        setItems(data.data || []);
      }
    } catch {}
  };

  useEffect(() => {
    if (user) fetchUsageData();
  }, [user, dateRange]);

  const fetchUsageData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (dateRange.startDate) params.set('startDate', dateRange.startDate);
      if (dateRange.endDate) params.set('endDate', dateRange.endDate);

      const res = await fetch(`/api/usage?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setUsageData(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch usage data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }); } catch {}
    router.replace('/login');
  };

  // Compute report data
  const totalUsed = usageData.reduce((sum, e) => sum + (Number(e.quantity) || 0), 0);

  // Item-wise breakdown
  const itemBreakdown = {};
  usageData.forEach((entry) => {
    const name = entry.itemName || entry.item?.name || 'Unknown';
    const unit = entry.unit || entry.item?.unit || '';
    if (!itemBreakdown[name]) {
      itemBreakdown[name] = { name, unit, total: 0 };
    }
    itemBreakdown[name].total += Number(entry.quantity) || 0;
  });
  const breakdownList = Object.values(itemBreakdown).sort((a, b) => b.total - a.total);
  const mostUsedItem = breakdownList[0] || null;

  // Bar chart: usage by item
  const barChartData = {
    labels: breakdownList.map((i) => i.name),
    datasets: [
      {
        label: 'Total Used',
        data: breakdownList.map((i) => i.total),
        backgroundColor: 'rgba(0, 212, 170, 0.6)',
        borderColor: '#00d4aa',
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      },
    ],
  };

  // Line chart: daily usage trend
  const dailyUsage = {};
  usageData.forEach((entry) => {
    const dateKey = entry.date?.split('T')[0] || '';
    if (!dailyUsage[dateKey]) dailyUsage[dateKey] = 0;
    dailyUsage[dateKey] += Number(entry.quantity) || 0;
  });
  const sortedDates = Object.keys(dailyUsage).sort();

  const lineChartData = {
    labels: sortedDates.map((d) => {
      const dt = new Date(d);
      return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    }),
    datasets: [
      {
        label: 'Daily Usage',
        data: sortedDates.map((d) => dailyUsage[d]),
        fill: true,
        backgroundColor: 'rgba(240, 192, 64, 0.1)',
        borderColor: '#f0c040',
        borderWidth: 2,
        pointBackgroundColor: '#f0c040',
        pointBorderColor: '#f0c040',
        pointRadius: 4,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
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
        ticks: { color: '#9ca3af', font: { family: 'Inter' }, maxRotation: 45 },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#9ca3af', font: { family: 'Inter' } },
        beginAtZero: true,
      },
    },
  };

  if (!user) {
    return (
      <div className="loading-container" style={{ minHeight: '100vh' }}>
        <div className="spinner spinner-lg"></div>
        <p className="loading-text">Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <Sidebar userRole={user.role} onLogout={handleLogout} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="page-content">
        <Navbar user={user} pageTitle="Reports" onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

        <div className="page-inner">
          <div className="page-header">
            <div>
              <h2 className="page-title">📈 Reports</h2>
              <p className="page-subtitle">Analyze usage patterns and trends</p>
            </div>
          </div>

          {/* Date Range */}
          <div className="card animate-fadeInUp" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <div className="date-range">
              <label>From:</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              />
              <label>To:</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              />
            </div>
          </div>

          {loading ? (
            <div className="loading-container">
              <div className="spinner"></div>
              <p className="loading-text">Generating reports...</p>
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="dashboard-stats">
                <DashboardCard
                  icon="📊"
                  title="Total Used"
                  value={totalUsed}
                  subtitle={`In selected range`}
                  color="teal"
                />
                <DashboardCard
                  icon="🏆"
                  title="Most Used Item"
                  value={mostUsedItem ? mostUsedItem.name : '—'}
                  subtitle={mostUsedItem ? `${mostUsedItem.total} ${mostUsedItem.unit}` : 'No data'}
                  color="gold"
                />
                <DashboardCard
                  icon="📋"
                  title="Entries"
                  value={usageData.length}
                  subtitle="Usage records"
                  color="blue"
                />
                <DashboardCard
                  icon="📦"
                  title="Items Used"
                  value={breakdownList.length}
                  subtitle="Unique items"
                  color="purple"
                />
              </div>

              {/* Charts Grid */}
              <div className="dashboard-grid-equal">
                {/* Bar Chart */}
                <div className="card animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
                  <div className="card-header">
                    <h3 className="card-title">📊 Usage by Item</h3>
                  </div>
                  <div className="chart-wrapper">
                    {breakdownList.length > 0 ? (
                      <Bar data={barChartData} options={chartOptions} />
                    ) : (
                      <div className="empty-state"><p>No data for selected range</p></div>
                    )}
                  </div>
                </div>

                {/* Line Chart */}
                <div className="card animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
                  <div className="card-header">
                    <h3 className="card-title">📈 Daily Usage Trend</h3>
                  </div>
                  <div className="chart-wrapper">
                    {sortedDates.length > 0 ? (
                      <Line data={lineChartData} options={chartOptions} />
                    ) : (
                      <div className="empty-state"><p>No data for selected range</p></div>
                    )}
                  </div>
                </div>
              </div>

              {/* Breakdown Table */}
              <div className="card animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
                <div className="card-header">
                  <h3 className="card-title">📋 Item-wise Breakdown</h3>
                </div>
                {breakdownList.length === 0 ? (
                  <div className="empty-state">
                    <p>No usage data for the selected date range.</p>
                  </div>
                ) : (
                  <div className="table-container">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Item</th>
                          <th>Total Used</th>
                          <th>Unit</th>
                        </tr>
                      </thead>
                      <tbody>
                        {breakdownList.map((item, idx) => (
                          <tr key={item.name}>
                            <td>{idx + 1}</td>
                            <td style={{ fontWeight: 500 }}>{item.name}</td>
                            <td style={{ fontWeight: 600, color: 'var(--accent-teal)' }}>{item.total}</td>
                            <td>{item.unit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
