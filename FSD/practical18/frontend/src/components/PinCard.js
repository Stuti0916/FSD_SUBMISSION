import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHeart, FiBookmark, FiShare2, FiMoreHorizontal } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { usePin } from '../contexts/PinContext';

const PinCard = ({ pin }) => {
  const { user } = useAuth();
  const { likePin, savePin } = usePin();
  const [isLiked, setIsLiked] = useState(
    pin.likes?.some(like => like.user === user?._id) || false
  );
  const [isSaved, setIsSaved] = useState(
    pin.saves?.some(save => save.user === user?._id) || false
  );
  const [likeCount, setLikeCount] = useState(pin.likeCount || pin.likes?.length || 0);
  const [saveCount, setSaveCount] = useState(pin.saveCount || pin.saves?.length || 0);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const result = await likePin(pin._id);
    if (result.success) {
      setIsLiked(result.liked);
      setLikeCount(prev => result.liked ? prev + 1 : prev - 1);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const result = await savePin(pin._id);
    if (result.success) {
      setIsSaved(result.saved);
      setSaveCount(prev => result.saved ? prev + 1 : prev - 1);
    }
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (navigator.share) {
      navigator.share({
        title: pin.title,
        text: pin.description,
        url: window.location.origin + `/pin/${pin._id}`,
      });
    } else {
      navigator.clipboard.writeText(window.location.origin + `/pin/${pin._id}`);
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="pin-card group"
    >
      <Link to={`/pin/${pin._id}`}>
        <div className="relative">
          <img
            src={pin.imageUrl}
            alt={pin.title}
            className="pin-image"
            loading="lazy"
          />
          
          {/* Overlay with actions */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-end justify-between p-4 opacity-0 group-hover:opacity-100">
            <div className="flex space-x-2">
              <button
                onClick={handleLike}
                className={`p-2 rounded-full transition-colors ${
                  isLiked 
                    ? 'bg-red-500 text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FiHeart className="w-4 h-4" />
              </button>
              
              <button
                onClick={handleSave}
                className={`p-2 rounded-full transition-colors ${
                  isSaved 
                    ? 'bg-primary-500 text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <FiBookmark className="w-4 h-4" />
              </button>
              
              <button
                onClick={handleShare}
                className="p-2 rounded-full bg-white text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <FiShare2 className="w-4 h-4" />
              </button>
            </div>
            
            <button className="p-2 rounded-full bg-white text-gray-700 hover:bg-gray-100 transition-colors">
              <FiMoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {/* Pin info */}
        <div className="p-3">
          <h3 className="font-semibold text-gray-900 text-sm line-clamp-2 mb-1">
            {pin.title}
          </h3>
          
          {pin.description && (
            <p className="text-gray-600 text-xs line-clamp-2 mb-2">
              {pin.description}
            </p>
          )}
          
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center space-x-3">
              <span className="flex items-center space-x-1">
                <FiHeart className="w-3 h-3" />
                <span>{likeCount}</span>
              </span>
              <span className="flex items-center space-x-1">
                <FiBookmark className="w-3 h-3" />
                <span>{saveCount}</span>
              </span>
            </div>
            
            {pin.author && (
              <Link
                to={`/user/${pin.author._id || pin.author}`}
                className="flex items-center space-x-1 hover:text-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                {typeof pin.author === 'object' && pin.author.profilePicture ? (
                  <img
                    src={pin.author.profilePicture}
                    alt={pin.author.username}
                    className="w-4 h-4 rounded-full"
                  />
                ) : (
                  <div className="w-4 h-4 bg-gray-300 rounded-full"></div>
                )}
                <span>{typeof pin.author === 'object' ? pin.author.username : 'User'}</span>
              </Link>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PinCard;
