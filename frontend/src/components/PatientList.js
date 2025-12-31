import React, { useState, useEffect, useRef } from 'react';
import './PatientList.css';
import { apiService } from '../services/apiService';

const PAGE_SIZE = 10
const SEARCH_DEBOUNCE_MS = 400;

const PatientList = ({ onSelectPatient }) => {
  const [patients, setPatients] = useState([]);
  const [pagination, setPagination] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const debounceRef = useRef(null);

  const fetchPatients = async (page: number, search: string) => {
    setLoading(true);
    setError(null)

    try {
      const patientsList = await apiService.getPatients(currentPage, PAGE_SIZE, searchTerm)

      setPatients(patientsList?.patients ?? [])
      setPagination(patientsList?.pagination ?? null)

    } catch (err) {
      const errorMsg = err?.response?.message || err.message || 'Unknown error'
      setError(errorMsg);
      setPatients([])
      setPagination(null)
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients(currentPage, searchTerm.trim());
  }, [currentPage]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    debounceRef.current = setTimeout(() => {
      setCurrentPage(1)
      fetchPatients(1, searchTerm.trim())
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  // if (loading) {
  //   return (
  //     <div className="patient-list-container">
  //       <div className="loading">Loading patients...</div>
  //     </div>
  //   );
  // }

  // if (error) {
  //   return (
  //     <div className="patient-list-container">
  //       <div className="error">Error: {error}</div>
  //     </div>
  //   );
  // }

  return (
    <div className="patient-list-container">
      <div className="patient-list-header">
        <h2>Patients</h2>

        <input
          type="text"
          placeholder="Search patients..."
          className="search-input"
          value={searchTerm}
          onChange={handleSearch}
        />

      {searchTerm && (
        <button
          className="clear-search-btn"
          onClick={() => {
            setCurrentPage(1)
            setSearchTerm('')
          }}
          type='button'
        >
          Clear
        </button>
      )}
      {loading && <div className="loading">Loading patients...</div>}
      {error && <div className="error">Error: {error}</div>}
      {!loading && !error && (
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
                onClick={() => onSelectPatient?.(patientId)}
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
      )}
      </div>


      {pagination && !loading && !error && (
        <div className="pagination">
          <button
            disabled={pagination.page <= 1}
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
          >
            Prev
          </button>

          <span>
            Page {pagination.page} / {pagination.totalPages}
          </span>

          <button
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => setCurrentPage((page) => page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PatientList;


