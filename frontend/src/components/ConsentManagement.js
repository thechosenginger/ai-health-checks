import React, { useState, useEffect, useMemo } from 'react';
import './ConsentManagement.css';
import { apiService } from '../services/apiService';
import { useWeb3 } from '../hooks/useWeb3';

const ConsentManagement = ({ account, signMessage }) => {
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    patientId: '',
    purpose: '',
  });

  const canCreate = Boolean(account) && !submitting

  const fetchConsents = async () => {
    setLoading(true)
    setError(null)

    try {
      const statusParam = filterStatus === 'all' ? null : filterStatus;
      const consentsData = await apiService.getConsents(null, statusParam)

      const list = consentsData?.consents ?? consentsData ?? [];
      setConsents(Array.isArray(list) ? list : []);

   } catch(err) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to load consents'

      setError(errorMsg)
      setConsents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConsents();
  }, [filterStatus]);

  const buildConsentMessage = ({ patientId, purpose, walletAddress }) => {
    return [
      'AI Health Chains Consent',
      `PatientId: ${patientId}`,
      `Purpose: ${purpose}`,
      `Wallet: ${walletAddress}`,
      `Timestamp: ${new Date().toISOString()}`
    ].join('\n')
  }

  // TODO: Implement createConsent function
  // This should:
  // 1. Sign a message using signMessage from useWeb3 hook
  // 2. Call apiService.createConsent with the consent data and signature
  // 3. Refresh the consents list
  const handleCreateConsent = async (e) => {
    e.preventDefault();
    if (!account) {
      alert('Please connect your wallet first');
      return;
    }

    const patientId = formData.patientId.trim()
    const purpose = formData.purpose.trim()

    if (!patientId || !purpose) return

    setSubmitting(true)

    try {
      // TODO: Implement consent creation with signature
      // 1. Create a message to sign (e.g., "I consent to: {purpose} for patient: {patientId}")
      const message = buildConsentMessage({
        patientId,
        purpose,
        walletAddress: account
      })
      // 2. Sign the message using signMessage
      const signature = await signMessage(message)
      // 3. Call apiService.createConsent with patientId, purpose, account, and signature
      await apiService.verifySignature(message, signature, account)

      await apiService.createConsent({
        patientId,
        purpose,
        walletAddress: account,
        address:account,
        message,
        signature
      })
      // 4. Refresh consents and reset form
      setFormData({ patientId: '', purpose: ''})
      setShowCreateForm(false)
      await fetchConsents()

    } catch (err) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to create consent'
      alert('Failed to create consent: ' + errorMsg);
    } finally {
      setSubmitting(false)
    }
  };

  // TODO: Implement updateConsentStatus function
  // This should update a consent's status (e.g., from pending to active)
  const handleUpdateStatus = async (consentId, newStatus) => {
    setSubmitting(true)
    try {
      // TODO: Call apiService.updateConsent to update the status
      await apiService.updateConsent(consentId, {status: newStatus})
      // TODO: Refresh consents list
      await fetchConsents()
    } catch (err) {
      const errorMsg = err?.response?.data?.message || err?.message || 'Failed to update consent'
      alert('Failed to update consent: ' + errorMsg);
    } finally {
      setSubmitting(false)
    }
  };

  const visibleConsents = useMemo(() => {
    if (filterStatus === 'all') return consents
    return consents.filter((item) => (item.status || '').toLowerCase() === filterStatus)
  }, [consents, filterStatus])

  if (loading) {
    return (
      <div className="consent-management-container">
        <div className="loading">Loading consents...</div>
      </div>
    );
  }

  return (
    <div className="consent-management-container">
      <div className="consent-header">
        <h2>Consent Management</h2>
        <button
          className="create-btn"
          onClick={() => setShowCreateForm(!showCreateForm)}
          disabled={!account || submitting}
          type='button'
        >
          {showCreateForm ? 'Cancel' : 'Create New Consent'}
        </button>
      </div>

      {!account && (
        <div className="warning">
          Please connect your MetaMask wallet to manage consents
        </div>
      )}

      {error && <div className="error">Error: {error}</div>}

      {showCreateForm && account && (
        <div className="create-consent-form">
          <h3>Create New Consent</h3>
          <form onSubmit={handleCreateConsent}>
            <div className="form-group">
              <label>Patient ID</label>
              <input
                type="text"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                required
                placeholder="e.g., patient-001"
              />
            </div>
            <div className="form-group">
              <label>Purpose</label>
              <select
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                required
              >
                <option value="">Select purpose...</option>
                <option value="Research Study Participation">Research Study Participation</option>
                <option value="Data Sharing with Research Institution">Data Sharing with Research Institution</option>
                <option value="Third-Party Analytics Access">Third-Party Analytics Access</option>
                <option value="Insurance Provider Access">Insurance Provider Access</option>
              </select>
            </div>
            <button type="submit" className="submit-btn" disabled={!canCreate}>
              Sign & Create Consent
            </button>
          </form>
        </div>
      )}

      <div className="consent-filters">
        <button
          className={filterStatus === 'all' ? 'active' : ''}
          onClick={() => setFilterStatus('all')}
        >
          All
        </button>
        <button
          className={filterStatus === 'active' ? 'active' : ''}
          onClick={() => setFilterStatus('active')}
        >
          Active
        </button>
        <button
          className={filterStatus === 'pending' ? 'active' : ''}
          onClick={() => setFilterStatus('pending')}
        >
          Pending
        </button>
      </div>

      {/* TODO: Display consents list */}
        {/* Map through consents and display them */}
        {/* Show: patientId, purpose, status, createdAt, blockchainTxHash */}
        {/* Add buttons to update status for pending consents */}
        <div className="consents-list">
        {visibleConsents.length === 0 ? (
          <div className="placeholder">No consents found.</div>
        ) : (
          visibleConsents.map((c) => {
            const status = (c.status || 'pending').toLowerCase();
            const consentId = c.id ?? c._id; // normalize
            const txHash = c.blockchainTxHash ?? c.transactionHash ?? c.txHash;

            return (
              <div className="consent-card" key={consentId}>
                <div className="consent-header-info">
                  <div className="consent-purpose">{c.purpose || '—'}</div>
                  <div className={`consent-status ${status}`}>{status}</div>
                </div>

                <div className="consent-details">
                  <div className="consent-detail-item">
                    <strong>Patient ID:</strong> <span>{c.patientId || '—'}</span>
                  </div>

                  <div className="consent-detail-item">
                    <strong>Created:</strong>{' '}
                    <span>{c.createdAt ? new Date(c.createdAt).toLocaleString() : '—'}</span>
                  </div>

                  <div className="consent-detail-item">
                    <strong>Wallet:</strong>{' '}
                    <span className="consent-wallet">{c.walletAddress || '—'}</span>
                  </div>

                  {txHash && (
                    <div className="consent-detail-item">
                      <strong>Tx Hash:</strong>{' '}
                      <span className="consent-tx-hash">{txHash}</span>
                    </div>
                  )}
                </div>

                <div className="consent-actions">
                  {status === 'pending' && (
                    <button
                      className="action-btn primary"
                      onClick={() => handleUpdateStatus(consentId, 'active')}
                      disabled={submitting}
                      type="button"
                    >
                      Activate
                    </button>
                  )}

                  <button
                    className="action-btn"
                    onClick={() => navigator.clipboard?.writeText(txHash || '')}
                    disabled={!txHash}
                    type="button"
                  >
                    Copy Tx
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default ConsentManagement;


