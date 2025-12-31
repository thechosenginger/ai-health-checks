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
        </div>

        {/* TODO: Display patient records */}
        {/* Show list of medical records with: type, title, date, doctor, hospital, status */}
        <div className="patient-records-section">
          <h2>Medical Records ({records.length})</h2>
          {/* Your implementation here */}
          <div className="placeholder">
            <p>Display medical records here</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;


