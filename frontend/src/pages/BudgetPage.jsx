import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { budgetAPI } from '../services/api';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCurrency, CURRENCY_SYMBOLS } from '../hooks/useCurrency';

const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Bills & Utilities', 'Health', 'Education', 'Rent', 'Other',
];

function BudgetPage() {
  const { formatCurrency, currencyCode } = useCurrency();
  const currencySymbol = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [error, setError] = useState('');

  // Confirmation & Toast state
  const [confirmModalConfig, setConfirmModalConfig] = useState({ isOpen: false, type: 'primary', title: '', message: '', action: null });
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [form, setForm] = useState({
    category: '',
    monthlyLimit: '',
    month: '',
    year: '',
  });

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const showToast = (message, type = 'success') => {
    setToastConfig({ message, type });
    setTimeout(() => setToastConfig({ message: '', type: 'success' }), 3000);
  };

  // Queries
  const { data: budgets = [], isLoading: loadingBudgets } = useQuery({
    queryKey: ['budgets', selectedMonth, selectedYear],
    queryFn: () => budgetAPI.getAll(selectedMonth, selectedYear).then(res => res.data),
  });

  const { data: budgetStatus = [], isLoading: loadingStatus } = useQuery({
    queryKey: ['budgetStatus', selectedMonth, selectedYear],
    queryFn: () => budgetAPI.getStatus(selectedMonth, selectedYear).then(res => res.data),
  });

  const loading = loadingBudgets || loadingStatus;

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload) => budgetAPI.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budgetStatus'] });
      showToast('Budget set successfully!');
      closeModals();
    },
    onError: handleError
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => budgetAPI.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budgetStatus'] });
      showToast('Budget updated successfully!');
      closeModals();
    },
    onError: handleError
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => budgetAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['budgets'] });
      queryClient.invalidateQueries({ queryKey: ['budgetStatus'] });
      showToast('Budget deleted successfully!');
      closeModals();
    },
    onError: handleError
  });

  function closeModals() {
    setModalOpen(false);
    setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
  }

  function handleError(err) {
    const resData = err.response?.data;
    setError(resData?.message || 'Operation failed');
    setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
  }

  const saving = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  const openCreateModal = () => {
    setEditingBudget(null);
    setForm({
      category: '',
      monthlyLimit: '',
      month: '',
      year: '',
    });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setForm({
      category: budget.category,
      monthlyLimit: budget.monthlyLimit,
      month: budget.month,
      year: budget.year,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.monthlyLimit || Number(form.monthlyLimit) <= 0) {
      setError('Valid monthly limit is required');
      return;
    }
    if (!form.category) {
      setError('Please select a category');
      return;
    }
    if (!form.month) {
      setError('Please select a month');
      return;
    }
    if (!form.year) {
      setError('Please select a year');
      return;
    }

    setConfirmModalConfig({
      isOpen: true,
      type: 'primary',
      title: editingBudget ? 'Confirm Update' : 'Confirm Addition',
      message: editingBudget 
        ? 'Are you sure you want to update this budget?'
        : 'Are you sure you want to add this budget?',
      action: () => {
        const payload = {
          category: form.category,
          monthlyLimit: Number(form.monthlyLimit),
          month: form.month,
          year: form.year,
        };

        if (editingBudget) {
          updateMutation.mutate({ id: editingBudget.id, payload });
        } else {
          createMutation.mutate(payload);
        }
      }
    });
  };

  const handleDelete = (id) => {
    setConfirmModalConfig({
      isOpen: true,
      type: 'danger',
      title: 'Confirm Deletion',
      message: 'Are you sure you want to delete this budget? This action cannot be undone.',
      action: () => deleteMutation.mutate(id)
    });
  };

  const getProgressClass = (percent) => {
    if (percent >= 100) return 'danger';
    if (percent >= 75) return 'warning';
    return 'safe';
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <Toast message={toastConfig.message} type={toastConfig.type} />
      
      <ConfirmationModal 
        isOpen={confirmModalConfig.isOpen}
        onClose={() => setConfirmModalConfig({ ...confirmModalConfig, isOpen: false })}
        onConfirm={confirmModalConfig.action}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        type={confirmModalConfig.type}
        loading={saving}
      />

      <div className="page-header">
        <div>
          <h2 className="page-title">Budgets</h2>
          <p className="page-description">
            {MONTH_NAMES[selectedMonth - 1]} {selectedYear} — {budgets.length} budget{budgets.length !== 1 ? 's' : ''} set
          </p>
        </div>
        <div className="flex gap-2">
          <select
            className="form-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            style={{ width: '140px' }}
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
          <button className="btn btn-primary" onClick={openCreateModal}>
            + Add Budget
          </button>
        </div>
      </div>

      {/* Budget Status Cards */}
      {budgetStatus.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '16px' }}>
          {budgetStatus.map((status, i) => {
            const percent = Math.min(status.percentUsed, 150);
            const displayPercent = Math.min(status.percentUsed, 100);
            const budget = budgets.find((b) => b.category === status.category);

            return (
              <div key={i} className="glass-card budget-card animate-in">
                <div className="budget-header">
                  <div className="budget-category">{status.category}</div>
                  <div className="actions-cell">
                    {budget && (
                      <>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEditModal(budget)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(budget.id)}
                          title="Delete"
                          style={{ color: 'var(--color-danger)' }}
                        >
                          🗑️
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="budget-amounts">
                  <span className={status.overBudget ? 'amount-expense' : ''}>
                    {formatCurrency(status.spent)}
                  </span>
                  {' / '}
                  {formatCurrency(status.monthlyLimit)}
                </div>

                <div className="progress-bar" style={{ marginTop: '10px' }}>
                  <div
                    className={`progress-fill ${getProgressClass(status.percentUsed)}`}
                    style={{ width: `${displayPercent}%` }}
                  />
                </div>

                <div
                  className="budget-percent"
                  style={{
                    color: status.overBudget
                      ? 'var(--color-danger)'
                      : status.percentUsed >= 75
                        ? 'var(--color-warning)'
                        : 'var(--color-success)',
                  }}
                >
                  {status.percentUsed.toFixed(1)}% used
                </div>

                {status.overBudget && (
                  <div className="budget-over-alert">
                    ⚠️ Over budget by {formatCurrency(Math.abs(status.remaining))}
                  </div>
                )}

                {!status.overBudget && (
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px' }}>
                    {formatCurrency(status.remaining)} remaining
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-state-icon">🎯</div>
            <h3 className="empty-state-title">No budgets set</h3>
            <p className="empty-state-text">
              Set monthly spending limits per category to track your budget.
            </p>
            <button className="btn btn-primary" onClick={openCreateModal}>
              + Set First Budget
            </button>
          </div>
        </div>
      )}

      {/* Add/Edit Budget Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBudget ? 'Edit Budget' : 'Set Budget'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingBudget ? 'Update' : 'Set Budget'}
            </button>
          </>
        }
      >
        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="budget-category">Category <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <select
              id="budget-category"
              className="form-select"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              disabled={!!editingBudget}
            >
              <option value="" disabled>Select category</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="budget-limit">Monthly Limit ({currencySymbol}) <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input
              id="budget-limit"
              className="form-input"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="e.g. 5000"
              value={form.monthlyLimit}
              onChange={(e) => setForm({ ...form, monthlyLimit: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="budget-month">Month <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <select
                id="budget-month"
                className="form-select"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value ? Number(e.target.value) : '' })}
              >
                <option value="" disabled>Select month</option>
                {MONTH_NAMES.map((name, i) => (
                  <option key={i + 1} value={i + 1}>{name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="budget-year">Year <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <select
                id="budget-year"
                className="form-select"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value ? Number(e.target.value) : '' })}
              >
                <option value="" disabled>Select year</option>
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default BudgetPage;
