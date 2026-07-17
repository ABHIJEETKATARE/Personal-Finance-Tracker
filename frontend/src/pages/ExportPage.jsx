import React, { useState } from 'react';
import { exportAPI } from '../services/api';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function ExportPage() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [downloadingCsv, setDownloadingCsv] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [message, setMessage] = useState('');

  const downloadFile = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleCsvDownload = async () => {
    setDownloadingCsv(true);
    setMessage('');
    try {
      const res = await exportAPI.downloadCsv(selectedMonth, selectedYear);
      const filename = `finance_report_${selectedYear}_${String(selectedMonth).padStart(2, '0')}.csv`;
      downloadFile(new Blob([res.data]), filename);
      setMessage('✅ CSV report downloaded successfully!');
    } catch (err) {
      setMessage('❌ Failed to download CSV. Make sure you have transactions for this period.');
    } finally {
      setDownloadingCsv(false);
    }
  };

  const handlePdfDownload = async () => {
    setDownloadingPdf(true);
    setMessage('');
    try {
      const res = await exportAPI.downloadPdf(selectedMonth, selectedYear);
      const filename = `finance_report_${selectedYear}_${String(selectedMonth).padStart(2, '0')}.pdf`;
      downloadFile(new Blob([res.data], { type: 'application/pdf' }), filename);
      setMessage('✅ PDF report downloaded successfully!');
    } catch (err) {
      setMessage('❌ Failed to download PDF. Make sure you have transactions for this period.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Export Reports</h2>
          <p className="page-description">Download your financial reports in PDF or CSV format</p>
        </div>
      </div>

      {/* Date Selection */}
      <div className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '20px' }}>
          Select Report Period
        </h3>
        <div className="form-row" style={{ maxWidth: '400px' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="export-month">Month</label>
            <select
              id="export-month"
              className="form-select"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
            >
              {MONTH_NAMES.map((name, i) => (
                <option key={i + 1} value={i + 1}>{name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="export-year">Year</label>
            <select
              id="export-year"
              className="form-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Download Options */}
      <div className="export-options">
        {/* CSV Card */}
        <div className="glass-card export-card animate-in">
          <div className="export-icon" style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)' }}>
            📊
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
            CSV Report
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
            Spreadsheet format — open in Excel, Google Sheets, or any data tool. Best for analysis.
          </p>
          <button
            className="btn btn-primary btn-lg w-full"
            onClick={handleCsvDownload}
            disabled={downloadingCsv}
          >
            {downloadingCsv ? '⏳ Generating...' : '📥 Download CSV'}
          </button>
        </div>

        {/* PDF Card */}
        <div className="glass-card export-card animate-in">
          <div className="export-icon" style={{ background: 'var(--color-danger-bg)', color: 'var(--color-danger)' }}>
            📄
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
            PDF Report
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '24px', lineHeight: 1.6 }}>
            Formatted report with styled table, color-coded summary, and totals. Best for sharing.
          </p>
          <button
            className="btn btn-primary btn-lg w-full"
            onClick={handlePdfDownload}
            disabled={downloadingPdf}
          >
            {downloadingPdf ? '⏳ Generating...' : '📥 Download PDF'}
          </button>
        </div>
      </div>

      {/* Status Message */}
      {message && (
        <div
          style={{
            marginTop: '24px',
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            background: message.startsWith('✅') ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
            border: `1px solid ${message.startsWith('✅') ? 'var(--color-success-border)' : 'var(--color-danger-border)'}`,
            color: message.startsWith('✅') ? 'var(--color-success)' : 'var(--color-danger)',
            fontSize: '14px',
            fontWeight: 500,
            textAlign: 'center',
            animation: 'fadeIn 300ms ease',
          }}
        >
          {message}
        </div>
      )}

      {/* Info Note */}
      <div
        style={{
          marginTop: '24px',
          padding: '16px 20px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-info-bg)',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          fontSize: '13px',
          color: 'rgba(255,255,255,0.7)',
          lineHeight: 1.6,
        }}
      >
        💡 <strong>Note:</strong> Reports include all transactions for the selected month — income, expenses,
        category breakdown, and totals. PDF reports are generated server-side with professional formatting.
      </div>
    </div>
  );
}

export default ExportPage;
