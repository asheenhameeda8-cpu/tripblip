import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import logoIcon from '../assets/images/tripblip_navbar_icon.jpg';
import {
  HomeIcon,
  SparklesIcon,
  BriefcaseIcon,
  CalendarIcon,
  UserGroupIcon,
  TrophyIcon,
  UserIcon,
  BellIcon,
  MapIcon,
  CpuChipIcon,
  ArrowRightOnRectangleIcon,
  RocketLaunchIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  Bars3Icon,
  LockClosedIcon,
  KeyIcon
} from '@heroicons/react/24/outline';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [lockedFeature, setLockedFeature] = useState(null);

  useEffect(() => {
    // Close sidebar when route changes
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsSidebarOpen(false);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const navItems = isAuthenticated ? [
    { to: '/dashboard', label: 'Dashboard', Icon: HomeIcon },
    { to: '/adventure/generate', label: 'Plan Trip', Icon: SparklesIcon },
    { to: '/group-chats', label: 'Group Chats', Icon: ChatBubbleLeftRightIcon },
    { to: '/inventory', label: 'Inventory', Icon: BriefcaseIcon },
    { to: '/events', label: 'Events', Icon: CalendarIcon },
    { to: '/friends', label: 'Friends', Icon: UserGroupIcon },
    { to: '/leaderboard', label: 'Leaderboard', Icon: TrophyIcon },
    { to: '/profile', label: 'Profile', Icon: UserIcon },
    { to: '/notifications', label: 'Notifications', Icon: BellIcon },
    { to: '/adventures', label: 'My Trips', Icon: MapIcon },
    { to: '/agent', label: 'AI Assistant', Icon: CpuChipIcon }
  ] : [
    { to: '/', label: 'Home', Icon: HomeIcon },
    { to: '/dashboard', label: 'Dashboard', Icon: HomeIcon, locked: true, description: 'Your personalized trip planning hub' },
    { to: '/adventure/generate', label: 'Plan Trip', Icon: SparklesIcon, locked: true, description: 'AI-powered trip itinerary generator' },
    { to: '/group-chats', label: 'Group Chats', Icon: ChatBubbleLeftRightIcon, locked: true, description: 'Coordinate with friends and groups' },
    { to: '/inventory', label: 'Inventory', Icon: BriefcaseIcon, locked: true, description: 'Track your travel items and memories' },
    { to: '/events', label: 'Events', Icon: CalendarIcon, locked: true, description: 'Manage your upcoming trips and events' },
    { to: '/friends', label: 'Friends', Icon: UserGroupIcon, locked: true, description: 'Connect and plan with your friends' },
    { to: '/leaderboard', label: 'Leaderboard', Icon: TrophyIcon, locked: true, description: 'See who\'s planning the most adventures' },
    { to: '/profile', label: 'Profile', Icon: UserIcon, locked: true, description: 'Your personal tripblip profile' },
    { to: '/notifications', label: 'Notifications', Icon: BellIcon, locked: true, description: 'Stay updated on your trips' },
    { to: '/adventures', label: 'My Trips', Icon: MapIcon, locked: true, description: 'View and manage all your trips' },
    { to: '/agent', label: 'AI Assistant', Icon: CpuChipIcon, locked: true, description: 'Get help from your AI trip planning assistant' }
  ];

  return (
    <>
      {/* Sidebar Toggle Button */}
      <motion.button
        onClick={toggleSidebar}
        className="position-fixed"
        style={{
          top: '20px',
          left: '20px',
          zIndex: 100,
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
        whileHover={{ scale: 1.05, background: 'rgba(255, 255, 255, 0.15)' }}
        whileTap={{ scale: 0.95 }}
      >
        <Bars3Icon style={{ width: '24px', height: '24px', color: 'white' }} />
      </motion.button>

      {/* Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={toggleSidebar}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(4px)',
              zIndex: 99
            }}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              height: '100vh',
              width: '280px',
              background: 'rgba(11, 16, 32, 0.95)',
              backdropFilter: 'blur(20px)',
              borderRight: '1px solid rgba(255, 255, 255, 0.1)',
              zIndex: 100,
              overflowY: 'auto',
              boxShadow: '4px 0 24px rgba(0, 0, 0, 0.3)'
            }}
          >
            <div style={{ padding: '1.5rem' }}>
              {/* Header */}
              <div className="d-flex justify-content-between align-items-center mb-4">
                <Link 
                  to="/" 
                  className="d-flex align-items-center" 
                  style={{ gap: '0.75rem', textDecoration: 'none' }}
                  onClick={() => setIsSidebarOpen(false)}
                >
                  <motion.div
                    className="position-relative d-flex align-items-center justify-content-center"
                    style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden' }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <img 
                      src={logoIcon} 
                      alt="TripBlip Logo" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'drop-shadow(0 10px 15px rgba(0, 0, 0, 0.1))' }}
                    />
                    <div className="position-absolute" style={{ top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to right, #8b5cf6, #ec4899)', opacity: 0.2, borderRadius: '50%' }}></div>
                  </motion.div>
                  <div className="d-flex flex-column">
                    <span className="font-bold gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', textDecoration: 'none' }}>tripblip</span>
                    <span className="text-xs gradient-text-secondary font-semibold tracking-widest">MAG 2.0</span>
                  </div>
                </Link>
                <motion.button
                  onClick={toggleSidebar}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'white'
                  }}
                  whileHover={{ background: 'rgba(255, 255, 255, 0.2)' }}
                  whileTap={{ scale: 0.9 }}
                >
                  <XMarkIcon style={{ width: '20px', height: '20px' }} />
                </motion.button>
              </div>

              {/* User Info (if authenticated) */}
              {isAuthenticated && user && (
                <div style={{ 
                  padding: '1rem', 
                  borderRadius: '12px', 
                  background: 'rgba(255, 255, 255, 0.05)',
                  marginBottom: '1.5rem',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
                    <div style={{ 
                      width: '40px', 
                      height: '40px', 
                      borderRadius: '50%',
                      background: 'linear-gradient(to right, #8b5cf6, #ec4899)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'white',
                      fontWeight: 'bold',
                      fontSize: '1.1rem'
                    }}>
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'white', fontSize: '0.95rem' }}>
                        {user?.name || 'User'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Adventurer</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div style={{ marginBottom: '1rem' }}>
                {navItems.map((item, index) => {
                  const isActive = location.pathname === item.to;
                  const isLocked = item.locked && !isAuthenticated;
                  
                  if (isLocked) {
                    return (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <div
                          onClick={() => {
                            setLockedFeature(item);
                            setShowLockedModal(true);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 1rem',
                            borderRadius: '10px',
                            marginBottom: '0.5rem',
                            cursor: 'pointer',
                            background: 'transparent',
                            border: '1px solid transparent',
                            transition: 'all 0.2s ease',
                            color: '#9ca3af',
                            opacity: 0.7,
                            position: 'relative'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.opacity = '1';
                            e.currentTarget.style.borderColor = 'rgba(139, 92, 246, 0.3)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.opacity = '0.7';
                            e.currentTarget.style.borderColor = 'transparent';
                          }}
                        >
                          <span style={{ display: 'inline-flex', width: '20px', height: '20px', flexShrink: 0, overflow: 'hidden', position: 'relative' }}>
                            {React.createElement(item.Icon, { style: { width: '20px', height: '20px', minWidth: '20px', minHeight: '20px', maxWidth: '20px', maxHeight: '20px' } })}
                            <span style={{
                              position: 'absolute',
                              top: '-4px',
                              right: '-4px',
                              width: '12px',
                              height: '12px',
                              borderRadius: '50%',
                              background: 'rgba(139, 92, 246, 0.9)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              border: '1.5px solid rgba(11, 16, 32, 0.95)'
                            }}>
                              <LockClosedIcon style={{ width: '8px', height: '8px', color: 'white' }} />
                            </span>
                          </span>
                          <span style={{ fontWeight: 500, fontSize: '0.95rem', flex: 1 }}>{item.label}</span>
                        </div>
                      </motion.div>
                    );
                  }
                  
                  return (
                    <motion.div
                      key={item.to}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => setIsSidebarOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          borderRadius: '10px',
                          marginBottom: '0.5rem',
                          textDecoration: 'none',
                          background: isActive ? 'rgba(139, 92, 246, 0.2)' : 'transparent',
                          border: isActive ? '1px solid rgba(139, 92, 246, 0.3)' : '1px solid transparent',
                          transition: 'all 0.2s ease',
                          color: isActive ? '#a78bfa' : '#d1d5db'
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.background = 'transparent';
                          }
                        }}
                      >
                        <span style={{ display: 'inline-flex', width: '20px', height: '20px', flexShrink: 0, overflow: 'hidden' }}>
                          {React.createElement(item.Icon, { style: { width: '20px', height: '20px', minWidth: '20px', minHeight: '20px', maxWidth: '20px', maxHeight: '20px' } })}
                        </span>
                        <span style={{ fontWeight: 500, fontSize: '0.95rem' }}>{item.label}</span>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>

              {/* Auth Buttons */}
              {!isAuthenticated ? (
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <Link
                    to="/register"
                    onClick={() => setIsSidebarOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #6d28d9 0%, #8b5cf6 100%)',
                      color: 'white',
                      fontWeight: 600,
                      textDecoration: 'none',
                      marginBottom: '0.75rem',
                      boxShadow: '0 4px 14px 0 rgba(139, 92, 246, 0.4)',
                      transition: 'all 0.3s ease',
                      lineHeight: '1.5'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(139, 92, 246, 0.5)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(139, 92, 246, 0.4)';
                    }}
                  >
                    <span style={{ display: 'inline-flex', width: '18px', height: '18px', flexShrink: 0, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                      <RocketLaunchIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>Get Started</span>
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setIsSidebarOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      backdropFilter: 'blur(10px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      color: 'white',
                      fontWeight: 600,
                      textDecoration: 'none',
                      transition: 'all 0.3s ease',
                      lineHeight: '1.5'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>Sign In</span>
                  </Link>
                </div>
              ) : (
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      width: '100%',
                      padding: '12px 20px',
                      borderRadius: '12px',
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      color: '#ef4444',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
                    }}
                  >
                    <span style={{ display: 'inline-flex', width: '18px', height: '18px', flexShrink: 0, overflow: 'hidden' }}>
                      <ArrowRightOnRectangleIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                    </span>
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Locked Feature Modal */}
      <AnimatePresence>
        {showLockedModal && lockedFeature && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
            style={{ 
              background: 'rgba(0, 0, 0, 0.8)', 
              backdropFilter: 'blur(4px)',
              zIndex: 1001 
            }}
            onClick={() => setShowLockedModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="card-modern"
              style={{ 
                maxWidth: '500px', 
                width: '90%',
                padding: '2.5rem'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="d-flex justify-content-between align-items-start mb-4">
                <div className="d-flex align-items-center" style={{ gap: '1rem' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(139, 92, 246, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <span style={{ display: 'flex', width: '24px', height: '24px', alignItems: 'center', justifyContent: 'center' }}>
                      {React.createElement(lockedFeature.Icon, { style: { width: '24px', height: '24px', color: '#a78bfa' } })}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold gradient-text mb-1" style={{ fontSize: '1.5rem', margin: 0 }}>
                      {lockedFeature.label}
                    </h3>
                    <p style={{ color: '#9ca3af', fontSize: '0.9rem', margin: 0 }}>
                      {lockedFeature.description}
                    </p>
                  </div>
                </div>
                <motion.button
                  onClick={() => setShowLockedModal(false)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'white',
                    flexShrink: 0
                  }}
                  whileHover={{ background: 'rgba(255, 255, 255, 0.2)' }}
                  whileTap={{ scale: 0.9 }}
                >
                  <XMarkIcon style={{ width: '20px', height: '20px' }} />
                </motion.button>
              </div>

              <div style={{
                padding: '1.5rem',
                borderRadius: '12px',
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                marginBottom: '1.5rem',
                textAlign: 'center'
              }}>
                <div style={{ 
                  fontSize: '3rem', 
                  marginBottom: '0.5rem',
                  lineHeight: '1'
                }}>
                  🔒
                </div>
                <h4 style={{ 
                  color: '#e5e7eb', 
                  fontSize: '1.2rem', 
                  fontWeight: 600,
                  marginBottom: '0.5rem'
                }}>
                  This Feature is Locked
                </h4>
                <p style={{ 
                  color: '#d1d5db', 
                  fontSize: '1rem',
                  lineHeight: '1.6',
                  margin: 0
                }}>
                  Create a free account to unlock <strong>{lockedFeature.label}</strong> and start planning your perfect trips!
                </p>
              </div>

              <div className="d-flex flex-column flex-sm-row gap-3">
                <Link
                  to="/register"
                  className="btn-modern btn-primary"
                  style={{ 
                    flex: 1,
                    fontSize: '1rem', 
                    padding: '0',
                    borderRadius: '12px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 14px 0 rgba(139, 92, 246, 0.4)',
                    height: '48px',
                    paddingLeft: '28px',
                    paddingRight: '28px',
                    lineHeight: '48px'
                  }}
                  onClick={() => {
                    setShowLockedModal(false);
                    setIsSidebarOpen(false);
                  }}
                >
                  <span style={{ display: 'flex', width: '18px', height: '18px', flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
                    <RocketLaunchIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                  </span>
                  Create Free Account
                </Link>
                <Link
                  to="/login"
                  className="btn-modern btn-glass"
                  style={{ 
                    flex: 1,
                    fontSize: '1rem', 
                    padding: '0',
                    borderRadius: '12px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px',
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    background: 'rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    height: '48px',
                    paddingLeft: '28px',
                    paddingRight: '28px',
                    lineHeight: '48px'
                  }}
                  onClick={() => {
                    setShowLockedModal(false);
                    setIsSidebarOpen(false);
                  }}
                >
                  <span style={{ display: 'flex', width: '18px', height: '18px', flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
                    <KeyIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                  </span>
                  Sign In
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
