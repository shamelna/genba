import React, { createContext, useContext } from 'react';
import { useAuth } from './AuthContext';

const NotifContext = createContext();

export const useNotif = () => {
  const context = useContext(NotifContext);
  if (!context) {
    throw new Error('useNotif must be used within a NotifProvider');
  }
  return context;
};

export const NotifProvider = ({ children }) => {
  const { currentUser, updateUserProfile } = useAuth();
  const unreadNotification =
    currentUser?.notificationMessage && !currentUser.notificationMessage.read
      ? currentUser.notificationMessage
      : null;

  const markNotificationAsRead = async () => {
    if (currentUser?.notificationMessage && !currentUser.notificationMessage.read) {
      await updateUserProfile(currentUser.uid, {
        notificationMessage: {
          ...currentUser.notificationMessage,
          read: true
        }
      });
    }
  };

  const value = {
    unreadNotification,
    markNotificationAsRead
  };

  return (
    <NotifContext.Provider value={value}>
      {children}
    </NotifContext.Provider>
  );
};
