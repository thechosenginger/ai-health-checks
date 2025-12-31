import React, { useState, useEffect } from 'react';
import './PatientDetail.css';
import { apiService } from '../services/apiService';

const PatientDetail = ({ id, onBack }) => {
  const [patient, setPatient] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPatientData = async () => {
      setLoading(true);
      setError(null)

      try {
        const [patientRes, recordsRes] = await Promise.all([
          apiService.getPatient(id),
          apiService.getPatientRecords(id)
        ])

        setPatient(patientRes)
        setRecords(recordsRes?.records ?? recordsRes ?? [])

      } catch (err) {
        const errorMsg = err?.response?.data?.message || err.message || 'Unknown error';
        setError(errorMsg);
        setPatient(null);
        setRecords([]);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPatientData();
    } else {
      setLoading(false)
      setPatient(null)
      setRecords([])
    }

  }, [id]);

  if (loading) {
    return (
      <div className="patient-detail-container">
        <div className="loading">Loading patient details...</div>
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="patient-detail-container">
        <div className="error">Error loading patient: {error || 'Patient not found'}</div>
        <button onClick={onBack} className="back-btn">Back to List</button>
      </div>
    );
  }

  const {
    name,
    patientId: pid,
    email,
    dateOfBirth,
    gender,
    phone,
    address,
    walletAddress
  } = patient

  return (
    <div className="patient-detail-container">
      <div className="patient-detail-header">
        <button onClick={onBack} className="back-btn">← Back to List</button>
      </div>

      <div className="patient-detail-content">
        <div className="patient-info-section">
          <h2>Patient Information</h2>

          <div className='info-item'>
            <div className='info-label'>Name</div>
            <div className='info-value'>{name || '-'}</div>
          </div>

          <div className="info-item">
              <div className="info-label">Patient ID</div>
              <div className="info-value">{pid || '-'}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Email</div>
              <div className="info-value">{email || '-'}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Date of Birth</div>
              <div className="info-value">{dateOfBirth || '-'}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Gender</div>
              <div className="info-value">{gender || '-'}</div>
            </div>

            <div className="info-item">
              <div className="info-label">Phone</div>
              <div className="info-value">{phone || '-'}</div>
            </div>

            <div className="info-item info-item--full">
              <div className="info-label">Address</div>
              <div className="info-value">{address || '-'}</div>
            </div>

            <div className="info-item info-item--full">
              <div className="info-label">Wallet Address</div>
              <div className="info-value mono">{walletAddress || '-'}</div>
            </div>
        </div>

        <div className="patient-records-section">
          <h2>Medical Records ({records.length})</h2>
          {records.length === 0 ? (
            <div className='placeholder'>No medical records found.</div>
          ) : (
            <div className='records-list'>
              {records.map((record) => (
                <div className="record-card" key={record.id ?? record._id ?? `${record.title}-${record.date}`}>
                  <div className="record-top">
                    <div className="record-title">{record.title ?? 'Untitled'}</div>
                    {record.status && <div className="record-status">{record.status}</div>}
                  </div>

                  <div className="record-meta">
                    <span>{record.type ?? '-'}</span>
                    <span>{record.date ?? '-'}</span>
                  </div>

                  <div className="record-meta">
                    <span>{record.doctor ?? '-'}</span>
                    <span>{record.hospital ?? '-'}</span>
                  </div>
                </div>
              ))}
              </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;


