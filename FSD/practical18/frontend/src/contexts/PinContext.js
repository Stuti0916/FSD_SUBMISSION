import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const PinContext = createContext();

export const usePin = () => {
  const context = useContext(PinContext);
  if (!context) {
    throw new Error('usePin must be used within a PinProvider');
  }
  return context;
};

export const PinProvider = ({ children }) => {
  const [selectedBoard, setSelectedBoard] = useState(null);

  const createPin = async (pinData) => {
    try {
      const formData = new FormData();
      formData.append('title', pinData.title);
      formData.append('description', pinData.description || '');
      formData.append('link', pinData.link || '');
      formData.append('tags', pinData.tags || '');
      formData.append('category', pinData.category || 'other');
      formData.append('image', pinData.image);
      if (pinData.boardId) {
        formData.append('boardId', pinData.boardId);
      }

      const response = await axios.post('/api/pins', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Pin created successfully!');
      return { success: true, pin: response.data.pin };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create pin';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const likePin = async (pinId) => {
    try {
      const response = await axios.post(`/api/pins/${pinId}/like`);
      toast.success(response.data.liked ? 'Pin liked!' : 'Pin unliked!');
      return { success: true, liked: response.data.liked };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to like pin';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const savePin = async (pinId) => {
    try {
      const response = await axios.post(`/api/pins/${pinId}/save`);
      toast.success(response.data.saved ? 'Pin saved!' : 'Pin unsaved!');
      return { success: true, saved: response.data.saved };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save pin';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const createBoard = async (boardData) => {
    try {
      const response = await axios.post('/api/boards', boardData);
      toast.success('Board created successfully!');
      return { success: true, board: response.data.board };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create board';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const addPinToBoard = async (boardId, pinId) => {
    try {
      const response = await axios.post(`/api/boards/${boardId}/pins/${pinId}`);
      toast.success('Pin added to board!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add pin to board';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const removePinFromBoard = async (boardId, pinId) => {
    try {
      await axios.delete(`/api/boards/${boardId}/pins/${pinId}`);
      toast.success('Pin removed from board!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to remove pin from board';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const followUser = async (userId) => {
    try {
      const response = await axios.post(`/api/users/${userId}/follow`);
      toast.success(response.data.following ? 'User followed!' : 'User unfollowed!');
      return { success: true, following: response.data.following };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to follow user';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const followBoard = async (boardId) => {
    try {
      const response = await axios.post(`/api/boards/${boardId}/follow`);
      toast.success(response.data.following ? 'Board followed!' : 'Board unfollowed!');
      return { success: true, following: response.data.following };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to follow board';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const value = {
    selectedBoard,
    setSelectedBoard,
    createPin,
    likePin,
    savePin,
    createBoard,
    addPinToBoard,
    removePinFromBoard,
    followUser,
    followBoard,
  };

  return (
    <PinContext.Provider value={value}>
      {children}
    </PinContext.Provider>
  );
};
