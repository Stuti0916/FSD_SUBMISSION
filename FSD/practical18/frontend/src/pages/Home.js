import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { motion } from 'framer-motion';
import PinCard from '../components/PinCard';
import LoadingSpinner from '../components/LoadingSpinner';
import InfiniteScroll from 'react-infinite-scroll-component';

const Home = () => {
  const [page, setPage] = useState(1);
  const [pins, setPins] = useState([]);
  const [hasMore, setHasMore] = useState(true);

  const fetchPins = async (pageNum = 1) => {
    const response = await axios.get(`/api/pins?page=${pageNum}&limit=20`);
    return response.data;
  };

  const { data, isLoading, error } = useQuery(
    ['pins', page],
    () => fetchPins(page),
    {
      keepPreviousData: true,
      onSuccess: (data) => {
        if (page === 1) {
          setPins(data.pins);
        } else {
          setPins(prev => [...prev, ...data.pins]);
        }
        setHasMore(data.pagination.hasNext);
      },
    }
  );

  const loadMore = () => {
    if (hasMore) {
      setPage(prev => prev + 1);
    }
  };

  if (isLoading && pins.length === 0) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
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
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Discover ideas for everything
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find recipes, home ideas, style inspiration and other ideas to try.
          </p>
        </motion.div>

        <InfiniteScroll
          dataLength={pins.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<LoadingSpinner />}
          endMessage={
            <div className="text-center py-8">
              <p className="text-gray-500">You've reached the end!</p>
            </div>
          }
        >
          <div className="masonry-grid">
            {pins.map((pin, index) => (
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
        </InfiniteScroll>
      </div>
    </div>
  );
};

export default Home;
