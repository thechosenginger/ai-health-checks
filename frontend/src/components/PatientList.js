import React, { useState, useEffect } from 'react';
import './PatientList.css';
import { apiService } from '../services/apiService';

const PAGE_SIZE = 10

const PatientList = ({ onSelectPatient }) => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // TODO: Implement the fetchPatients function
  // This function should:
  // 1. Call apiService.getPatients with appropriate parameters (page, limit, search)
  // 2. Update the patients state with the response data
  // 3. Update the pagination state
  // 4. Handle loading and error states
  const fetchPatients = async () => {
    setLoading(true);
    setError(null)

    try {
      const patientsList = await apiService.getPatients(currentPage, PAGE_SIZE, searchTerm)

      setPatients(patientsList.patients || [])
      setPagination(patientsList.pagination || null)

    } catch (err) {
      const errorMsg = err?.response?.message || err.message || 'Unknown error'
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, [currentPage, searchTerm]);

  // TODO: Implement search functionality
  // Add a debounce or handle search input changes
  const handleSearch = (e) => {
    // Your implementation here
  };

  if (loading) {
    return (
      <div className="patient-list-container">
        <div className="loading">Loading patients...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="patient-list-container">
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="patient-list-container">
      <div className="patient-list-header">
        <h2>Patients</h2>
        {/* TODO: Add search input field */}
        <input
          type="text"
          placeholder="Search patients..."
          className="search-input"
          // TODO: Add value, onChange handlers
        />
      </div>

      {/* TODO: Implement patient list display */}
      {/* Map through patients and display them */}
      {/* Each patient should be clickable and call onSelectPatient with patient.id */}
        <div className="patient-list">
          {patients.length === 0 ? (
            <div className="placeholder">
              <p>No patients found.</p>
            </div>
          ) : (
            patients.map((patient) => {
              const { id, name, patientId, email } = patient;

              return (
                <div
                  key={id}
                  className="patient-list-item"
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectPatient?.(id)}
                >
                  <div className="patient-name">{name}</div>
                  <div className="patient-meta">
                    <span>{patientId}</span>
                    <span>{email}</span>
                  </div>
                </div>
              );
            })
          )}
      </div>

      {/* TODO: Implement pagination controls */}
      {/* Show pagination buttons if pagination data is available */}
      {pagination && (
        <div className="pagination">
          {/* Your pagination implementation here */}
        </div>
      )}
    </div>
  );
};

export default PatientList;


