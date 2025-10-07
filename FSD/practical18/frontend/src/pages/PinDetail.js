import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { motion } from 'framer-motion';
import PinCard from '../components/PinCard';
import LoadingSpinner from '../components/LoadingSpinner';

const PinDetail = () => {
  const { id } = useParams();

  const { data, isLoading, error } = useQuery(
    ['pin', id],
    () => axios.get(`/api/pins/${id}`),
    {
      select: (response) => response.data.pin,
    }
  );

  if (isLoading) {
    return <LoadingSpinner text="Loading pin..." />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Pin not found</h2>
          <p className="text-gray-600">The pin you're looking for doesn't exist</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
            {/* Image */}
            <div className="relative">
              <img
                src={data.imageUrl}
                alt={data.title}
                className="w-full h-auto object-cover"
              />
            </div>

            {/* Content */}
            <div className="p-8">
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  {data.title}
                </h1>
                
                {data.description && (
                  <p className="text-gray-700 text-lg leading-relaxed mb-4">
                    {data.description}
                  </p>
                )}

                {data.link && (
                  <a
                    href={data.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Visit website →
                  </a>
                )}
              </div>

              {/* Author */}
              {data.author && (
                <div className="flex items-center space-x-3 mb-6 p-4 bg-gray-50 rounded-lg">
                  {data.author.profilePicture ? (
                    <img
                      src={data.author.profilePicture}
                      alt={data.author.username}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-gray-600 font-medium">
                        {data.author.username?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {data.author.username}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {data.author.bio || 'No bio available'}
                    </p>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="flex items-center space-x-6 text-sm text-gray-600 mb-6">
                <span>{data.likeCount || data.likes?.length || 0} likes</span>
                <span>{data.saveCount || data.saves?.length || 0} saves</span>
                <span>{data.commentCount || data.comments?.length || 0} comments</span>
                <span>{data.views} views</span>
              </div>

              {/* Tags */}
              {data.tags && data.tags.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {data.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">
                  Comments ({data.commentCount || data.comments?.length || 0})
                </h4>
                
                {data.comments && data.comments.length > 0 ? (
                  <div className="space-y-4">
                    {data.comments.map((comment) => (
                      <div key={comment._id} className="flex space-x-3">
                        {comment.author?.profilePicture ? (
                          <img
                            src={comment.author.profilePicture}
                            alt={comment.author.username}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                            <span className="text-gray-600 text-sm font-medium">
                              {comment.author?.username?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="bg-gray-50 rounded-lg p-3">
                            <p className="text-sm font-medium text-gray-900 mb-1">
                              {comment.author?.username}
                            </p>
                            <p className="text-gray-700">{comment.content}</p>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    No comments yet. Be the first to comment!
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PinDetail;
