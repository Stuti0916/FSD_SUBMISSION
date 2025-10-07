import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { usePin } from '../contexts/PinContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { FiUpload, FiX, FiImage } from 'react-icons/fi';

const CreatePin = () => {
  const navigate = useNavigate();
  const { createPin } = usePin();
  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    defaultValues: {
      title: '',
      description: '',
      link: '',
      tags: '',
      category: 'other',
      boardId: '',
    }
  });

  // Fetch user's boards
  const { data: boardsData } = useQuery(
    'userBoards',
    () => axios.get('/api/boards/my-boards'),
    {
      select: (response) => response.data.boards,
    }
  );

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const onSubmit = async (data) => {
    if (!imageFile) {
      alert('Please select an image');
      return;
    }

    setLoading(true);
    
    const pinData = {
      ...data,
      image: imageFile,
    };

    const result = await createPin(pinData);
    
    if (result.success) {
      navigate(`/pin/${result.pin._id}`);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">Create Pin</h1>
            <p className="text-gray-600 mt-1">Share an idea with the world</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Image *
                </label>
                
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-50 transition-colors"
                    >
                      <FiX className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                ) : (
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      isDragActive
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <FiUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-sm text-gray-600 mb-2">
                      {isDragActive
                        ? 'Drop the image here...'
                        : 'Drag & drop an image here, or click to select'}
                    </p>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, GIF up to 10MB
                    </p>
                  </div>
                )}
              </div>

              {/* Form Fields */}
              <div className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    {...register('title', { required: 'Title is required' })}
                    type="text"
                    className="input-field"
                    placeholder="Add a title"
                  />
                  {errors.title && (
                    <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    {...register('description')}
                    rows={3}
                    className="input-field resize-none"
                    placeholder="Tell everyone what your Pin is about"
                  />
                </div>

                <div>
                  <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-2">
                    Link
                  </label>
                  <input
                    {...register('link')}
                    type="url"
                    className="input-field"
                    placeholder="Add a link"
                  />
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <input
                    {...register('tags')}
                    type="text"
                    className="input-field"
                    placeholder="Add tags separated by commas"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Help people discover your Pin
                  </p>
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    {...register('category')}
                    className="input-field"
                  >
                    <option value="other">Other</option>
                    <option value="food">Food</option>
                    <option value="travel">Travel</option>
                    <option value="fashion">Fashion</option>
                    <option value="home">Home</option>
                    <option value="art">Art</option>
                    <option value="photography">Photography</option>
                    <option value="technology">Technology</option>
                    <option value="health">Health</option>
                    <option value="fitness">Fitness</option>
                    <option value="beauty">Beauty</option>
                    <option value="education">Education</option>
                    <option value="business">Business</option>
                    <option value="music">Music</option>
                    <option value="sports">Sports</option>
                    <option value="nature">Nature</option>
                    <option value="animals">Animals</option>
                  </select>
                </div>

                {boardsData && boardsData.length > 0 && (
                  <div>
                    <label htmlFor="boardId" className="block text-sm font-medium text-gray-700 mb-2">
                      Save to Board (Optional)
                    </label>
                    <select
                      {...register('boardId')}
                      className="input-field"
                    >
                      <option value="">Select a board</option>
                      {boardsData.map((board) => (
                        <option key={board._id} value={board._id}>
                          {board.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={loading || !imageFile}
              >
                {loading ? 'Creating Pin...' : 'Create Pin'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default CreatePin;
