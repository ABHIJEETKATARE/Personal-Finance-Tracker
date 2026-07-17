import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';
import { transactionAPI, budgetAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCurrency, CURRENCY_SYMBOLS } from '../hooks/useCurrency';

const CHART_COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b',
  '#10b981', '#3b82f6', '#f97316', '#14b8a6',
];

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const CustomTooltip = ({ active, payload, label, formatCurrency }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(18, 18, 26, 0.95)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '8px',
      padding: '12px 16px',
      fontSize: '13px',
    }}>
      <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '4px' }}>{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color, fontWeight: 600 }}>
          {entry.name}: {formatCurrency ? formatCurrency(entry.value) : entry.value}
        </p>
      ))}
    </div>
  );
};

function DashboardPage() {
  const { formatCurrency, currencyCode } = useCurrency();
  const currencySymbol = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
  
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['summary', selectedMonth, selectedYear],
    queryFn: () => transactionAPI.getSummary(selectedMonth, selectedYear).then(res => res.data),
  });

  const { data: budgetStatus = [], isLoading: loadingBudget } = useQuery({
    queryKey: ['budgetStatus', selectedMonth, selectedYear],
    queryFn: () => budgetAPI.getStatus(selectedMonth, selectedYear).then(res => res.data),
  });

  const loading = loadingSummary || loadingBudget;

  if (loading) return <LoadingSpinner />;

  const pieData = summary?.expenseByCategory?.map((item) => ({
    name: item.category,
    value: Number(item.total),
  })) || [];

  const trendData = summary?.monthlyTrends?.map((item) => ({
    name: MONTH_NAMES[item.month - 1],
    Income: Number(item.income),
    Expense: Number(item.expense),
  })) || [];

  const totalIncome = Number(summary?.totalIncome || 0);
  const totalExpense = Number(summary?.totalExpense || 0);
  const balance = Number(summary?.balance || 0);

  return (
    <div>
      {/* Month/Year Selector */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-description">Your financial overview at a glance</p>
        </div>
        <div className="flex gap-2">
          <select
            className="form-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            style={{ width: '130px' }}
          >
            {MONTH_NAMES.map((name, i) => (
              <option key={i + 1} value={i + 1}>{name}</option>
            ))}
          </select>
          <select
            className="form-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            style={{ width: '100px' }}
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid">
        <div className="glass-card stat-card animate-in">
          <div className="stat-card-icon income">📈</div>
          <div className="stat-card-label">Total Income</div>
          <div className="stat-card-value" style={{ color: 'var(--color-success)' }}>
            {formatCurrency(totalIncome)}
          </div>
        </div>

        <div className="glass-card stat-card animate-in">
          <div className="stat-card-icon expense">📉</div>
          <div className="stat-card-label">Total Expense</div>
          <div className="stat-card-value" style={{ color: 'var(--color-danger)' }}>
            {formatCurrency(totalExpense)}
          </div>
        </div>

        <div className="glass-card stat-card animate-in">
          <div className="stat-card-icon balance">💰</div>
          <div className="stat-card-label">Balance</div>
          <div className="stat-card-value" style={{ color: balance >= 0 ? 'var(--color-info)' : 'var(--color-danger)' }}>
            {formatCurrency(balance)}
          </div>
        </div>

        <div className="glass-card stat-card animate-in">
          <div className="stat-card-icon budget">🎯</div>
          <div className="stat-card-label">Active Budgets</div>
          <div className="stat-card-value">
            {budgetStatus.length} set
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Expense by Category — Pie Chart */}
        <div className="glass-card chart-card animate-in">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Expense by Category</h3>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip formatCurrency={formatCurrency} />} />
                <Legend
                  wrapperStyle={{ fontSize: '12px', color: 'var(--text-secondary)' }}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🥧</div>
              <p className="empty-state-text">No expense data for this month</p>
            </div>
          )}
        </div>

        {/* Monthly Trend — Bar + Line Chart */}
        <div className="glass-card chart-card animate-in">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Monthly Trend ({selectedYear})</h3>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={trendData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={false}
                  tickFormatter={(v) => v >= 1000 ? `${currencySymbol}${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `${currencySymbol}${v}`}
                />
                <Tooltip content={<CustomTooltip formatCurrency={formatCurrency} />} />
                <Legend
                  wrapperStyle={{ fontSize: '12px' }}
                  iconType="circle"
                  iconSize={8}
                />
                <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <p className="empty-state-text">No data available for this year</p>
            </div>
          )}
        </div>
      </div>

      <div className="charts-grid">
        {/* Income vs Expense Trend Line */}
        <div className="glass-card chart-card animate-in">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Income vs Expense Trend</h3>
          </div>
          {trendData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  tickLine={false}
                  tickFormatter={(v) => v >= 1000 ? `${currencySymbol}${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `${currencySymbol}${v}`}
                />
                <Tooltip content={<CustomTooltip formatCurrency={formatCurrency} />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} iconType="circle" iconSize={8} />
                <Line
                  type="monotone"
                  dataKey="Income"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ fill: '#10b981', r: 4 }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="Expense"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  dot={{ fill: '#ef4444', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📈</div>
              <p className="empty-state-text">Add transactions to see trends</p>
            </div>
          )}
        </div>

        {/* Budget Overview Widget */}
        <div className="glass-card chart-card animate-in">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Budget Overview</h3>
          </div>
          {budgetStatus.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto', maxHeight: '280px', paddingRight: '4px' }}>
              {budgetStatus.slice(0, 5).map((status, i) => {
                const percent = Math.min(status.percentUsed, 100);
                const isOver = status.overBudget;
                return (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{status.category}</span>
                      <span style={{ color: isOver ? 'var(--color-danger)' : 'var(--text-secondary)' }}>
                        {formatCurrency(status.spent)} / {formatCurrency(status.monthlyLimit)}
                      </span>
                    </div>
                    <div className="progress-bar" style={{ height: '6px' }}>
                      <div
                        className="progress-fill"
                        style={{
                          width: `${percent}%`,
                          background: isOver 
                            ? 'var(--color-danger)' 
                            : percent >= 80 
                              ? 'var(--color-warning)' 
                              : 'var(--color-success)'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              {budgetStatus.length > 5 && (
                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                  <a href="/budgets" style={{ fontSize: '12px', fontWeight: 600 }}>View all {budgetStatus.length} budgets →</a>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🎯</div>
              <p className="empty-state-text">No budgets set for this month</p>
              <a href="/budgets" className="btn btn-primary btn-sm" style={{ marginTop: '12px' }}>Set Budget</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
