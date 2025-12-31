import React, { useState, useEffect, useMemo } from 'react';
import './TransactionHistory.css';
import { apiService } from '../services/apiService';

const TransactionHistory = ({ account }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // TODO: Implement fetchTransactions function
  useEffect(() => {
    let cancelled = false

    const fetchTransactions = async () => {
      setLoading(true);
      setError(null)

      try {
        // TODO: Call apiService.getTransactions with account address if available
        const data = await apiService.getTransactions(account || null, 50)
        // TODO: Update transactions state
        const list = data?.transactions ?? data ?? []

        if (!cancelled) setTransactions(Array.isArray(list) ? list : [])
      } catch (err) {
        const errorMsg = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Failed to load transactions'

        if(!cancelled) {
          setError(errorMsg);
          setTransactions([])
        }
      } finally {
        if(!cancelled) setLoading(false);
      }
    };

    fetchTransactions();

    return () => {
      cancelled = true
    }
  }, [account]);

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const formatHash = (hash) => {
    if (!hash) return '';
    if (hash.length <= 18) return hash;
    return `${hash.slice(0, 10)}...${hash.slice(-8)}`;
  };

  const formatDate = (timestamp) => {
    // TODO: Format the timestamp to a readable date
    if (!timestamp) return '—';

    const value =
      typeof timestamp === 'number' && timestamp < 1e12
        ? timestamp * 1000
        : timestamp;

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(timestamp) : date.toISOString();
  };

  const normalized = useMemo(() => {
    return transactions.map((t) => {
      const hash = t.hash ?? t.txHash ?? t.transactionHash ?? t.blockchainTxHash;
      const type = t.type ?? t.transactionType ?? 'transaction';
      return { ...t, _hash: hash, _type: type };
    });
  }, [transactions]);

  if (loading) {
    return (
      <div className="transaction-history-container">
        <div className="loading">Loading transactions...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="transaction-history-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="transaction-history-container">
      <div className="transaction-header">
        <h2>Transaction History</h2>
        {account && (
          <div className="wallet-filter">
            Filtering for: {formatAddress(account)}
          </div>
        )}
      </div>

      {/* TODO: Display transactions list */}
      {/* Show: type, from, to, amount, currency, status, timestamp, blockchainTxHash */}
      <div className="transactions-list">
        {normalized.length === 0 ? (
          <div className="placeholder">
            {account ? 'No transactions found for this wallet.' : 'No transactions found.'}
          </div>
        ) : (normalized.map((tx, idx) => {
          const key = tx._hash ?? tx.id ?? tx._id ?? `${tx.from}-${tx.to}-${tx.timestamp}-${idx}`;

          return (
            <div className="transaction-card" key={key}>
              <div className="transaction-card-header">
                <div className="transaction-type">{tx._type}</div>
                {tx.status && <div className={`transaction-status ${String(tx.status).toLowerCase()}`}>{tx.status}</div>}
              </div>

              <div className="transaction-details">
                <div className="transaction-detail-item">
                  <strong>From:</strong> <span className="mono">{formatAddress(tx.from)}</span>
                </div>
                <div className="transaction-detail-item">
                  <strong>To:</strong> <span className="mono">{formatAddress(tx.to)}</span>
                </div>

                {(tx.amount !== undefined || tx.value !== undefined) && (
                  <div className="transaction-detail-item">
                    <strong>Amount:</strong>{' '}
                    <span>
                      {tx.amount ?? tx.value} {tx.currency ?? tx.token ?? ''}
                    </span>
                  </div>
                )}

                <div className="transaction-detail-item">
                  <strong>Timestamp:</strong> <span>{formatDate(tx.timestamp ?? tx.createdAt ?? tx.date)}</span>
                </div>

                {tx._hash && (
                  <div className="transaction-detail-item">
                    <strong>Hash:</strong>{' '}
                    <span className="mono">{tx._hash}</span>
                    <button
                      type="button"
                      className="copy-btn"
                      onClick={() => navigator.clipboard?.writeText(tx._hash)}
                      style={{ marginLeft: 8 }}
                    >
                      Copy
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  </div>
);
}

export default TransactionHistory;


