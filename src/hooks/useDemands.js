// useDemands.js
import { useState, useEffect } from 'react';
import demandService from '@services/demandService';

export const useDemands = (autoFetch = true) => {
  const [demands, setDemands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchDemands = async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await demandService.getAllDemands(params);
      setDemands(data.results || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchDemands();
    }
  }, [autoFetch]);

  return { demands, loading, error, refetch: fetchDemands };
};