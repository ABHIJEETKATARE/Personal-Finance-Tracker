import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { transactionAPI } from '../services/api';
import Modal from '../components/Modal';
import ConfirmationModal from '../components/ConfirmationModal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { useCurrency, CURRENCY_SYMBOLS } from '../hooks/useCurrency';

const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Bills & Utilities', 'Health', 'Education', 'Salary',
  'Freelance', 'Investment', 'Rent', 'Other',
];

function TransactionsPage() {
  const { formatCurrency, currencyCode } = useCurrency();
  const currencySymbol = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
  const queryClient = useQueryClient();
  
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [error, setError] = useState('');

  // Confirmation & Toast state
  const [confirmModalConfig, setConfirmModalConfig] = useState({ isOpen: false, type: 'primary', title: '', message: '', action: null });
  const [toastConfig, setToastConfig] = useState({ message: '', type: 'success' });

  // Form state
  const [form, setForm] = useState({
    type: 'EXPENSE',
    amount: '',
    category: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
  });

  const showToast = (message, type = 'success') => {
    setToastConfig({ message, type });
    setTimeout(() => setToastConfig({ message: '', type: 'success' }), 3000);
  };

  // Queries
  const { data, isLoading: loading } = useQuery({
    queryKey: ['transactions', page],
    queryFn: () => transactionAPI.getAll(page, 10).then(res => res.data),
  });

  const transactions = data?.content || [];
  const totalPages = data?.totalPages || 0;
  const totalElements = data?.totalElements || 0;

  // Mutations
  const createMutation = useMutation({
    mutationFn: (payload) => transactionAPI.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      showToast('Transaction added successfully!');
      closeModals();
    },
    onError: handleError
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => transactionAPI.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      showToast('Transaction updated successfully!');
      closeModals();
    },
    onError: handleError
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => transactionAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      showToast('Transaction deleted successfully!');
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
    if (resData?.fieldErrors) {
      setError(Object.values(resData.fieldErrors).join('. '));
    } else {
      setError(resData?.message || 'Operation failed');
    }
    setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
  }

  const saving = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  const openCreateModal = () => {
    setEditingTx(null);
    setForm({
      type: 'EXPENSE',
      amount: '',
      category: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
    });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    setForm({
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      description: tx.description || '',
      date: tx.date,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!form.amount || Number(form.amount) <= 0) {
      setError('Valid amount is required');
      return;
    }
    if (!form.category) {
      setError('Please select a category');
      return;
    }

    setConfirmModalConfig({
      isOpen: true,
      type: 'primary',
      title: editingTx ? 'Confirm Update' : 'Confirm Addition',
      message: editingTx 
        ? 'Are you sure you want to update this transaction?'
        : 'Are you sure you want to add this transaction?',
      action: () => {
        const payload = {
          type: form.type,
          amount: Number(form.amount),
          category: form.category,
          description: form.description,
          date: form.date,
        };

        if (editingTx) {
          updateMutation.mutate({ id: editingTx.id, payload });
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
      message: 'Are you sure you want to delete this transaction? This action cannot be undone.',
      action: () => deleteMutation.mutate(id)
    });
  };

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
          <h2 className="page-title">Transactions</h2>
          <p className="page-description">
            {totalElements} total transaction{totalElements !== 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          + Add Transaction
        </button>
      </div>

      {/* Transaction Table */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <LoadingSpinner />
        ) : transactions.length > 0 ? (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>
                      {new Date(tx.date).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td>
                      <span className={`badge ${tx.type === 'INCOME' ? 'badge-income' : 'badge-expense'}`}>
                        {tx.type === 'INCOME' ? '↑ Income' : '↓ Expense'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                      {tx.category}
                    </td>
                    <td>{tx.description || '—'}</td>
                    <td>
                      <span className={tx.type === 'INCOME' ? 'amount-income' : 'amount-expense'}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => openEditModal(tx)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleDelete(tx.id)}
                          title="Delete"
                          style={{ color: 'var(--color-danger)' }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">💳</div>
            <h3 className="empty-state-title">No transactions yet</h3>
            <p className="empty-state-text">
              Start by adding your first income or expense transaction.
            </p>
            <button className="btn btn-primary" onClick={openCreateModal}>
              + Add Transaction
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                className={`pagination-btn ${page === i ? 'active' : ''}`}
                onClick={() => setPage(i)}
              >
                {i + 1}
              </button>
            )).slice(
              Math.max(0, page - 2),
              Math.min(totalPages, page + 3)
            )}
            <button
              className="pagination-btn"
              disabled={page >= totalPages - 1}
              onClick={() => setPage(page + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTx ? 'Edit Transaction' : 'Add Transaction'}
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={handleSubmit}>
              {editingTx ? 'Update' : 'Add'}
            </button>
          </>
        }
      >
        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Type */}
          <div className="form-group">
            <label className="form-label">Type</label>
            <div className="flex gap-2">
              <button
                type="button"
                className={`btn ${form.type === 'INCOME' ? 'btn-success' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => setForm({ ...form, type: 'INCOME' })}
              >
                ↑ Income
              </button>
              <button
                type="button"
                className={`btn ${form.type === 'EXPENSE' ? 'btn-danger' : 'btn-secondary'}`}
                style={{ flex: 1 }}
                onClick={() => setForm({ ...form, type: 'EXPENSE' })}
              >
                ↓ Expense
              </button>
            </div>
          </div>

          {/* Amount */}
          <div className="form-group">
            <label className="form-label" htmlFor="tx-amount">Amount ({currencySymbol}) <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input
              id="tx-amount"
              className="form-input"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="e.g. 500"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>

          {/* Category + Date */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="tx-category">Category <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <select
                id="tx-category"
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="" disabled>Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="tx-date">Date <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input
                id="tx-date"
                className="form-input"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="tx-desc">Description</label>
            <input
              id="tx-desc"
              className="form-input"
              type="text"
              placeholder="What was this for?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default TransactionsPage;
