import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { motion } from 'framer-motion';
import PinCard from '../components/PinCard';
import LoadingSpinner from '../components/LoadingSpinner';

const Search = () => {
  const { searchParams } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const query = urlParams.get('q') || '';

  const { data, isLoading, error } = useQuery(
    ['search', query],
    () => axios.get(`/api/pins?search=${encodeURIComponent(query)}`),
    {
      enabled: !!query,
      select: (response) => response.data,
    }
  );

  if (isLoading) {
    return <LoadingSpinner text="Searching..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Search failed</h2>
          <p className="text-gray-600">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Search results for "{query}"
          </h1>
          <p className="text-gray-600">
            {data?.pagination?.totalPins || 0} pins found
          </p>
        </motion.div>

        {data?.pins?.length > 0 ? (
          <div className="masonry-grid">
            {data.pins.map((pin, index) => (
              <motion.div
                key={pin._id}
                className="masonry-item"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <PinCard pin={pin} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No pins found</h3>
            <p className="text-gray-600">Try searching for something else</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Search;
