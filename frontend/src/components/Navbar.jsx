import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  KeyIcon,
  RocketLaunchIcon,
  ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const navVariants = {
    hidden: { y: -100, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const menuVariants = {
    hidden: { 
      opacity: 0,
      height: 0,
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    },
    visible: { 
      opacity: 1,
      height: "auto",
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.nav 
      variants={navVariants}
      initial="hidden"
      animate="visible"
      className={scrolled ? 'glass-dark' : ''}
      style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, transition: 'all 0.3s', backdropFilter: scrolled ? 'blur(12px)' : 'none' }}
    >
      <div className="container px-4">
        <div className="d-flex justify-content-between align-items-center" style={{ height: '5rem' }}>
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link to="/" className="d-flex align-items-center" style={{ gap: '0.75rem' }}>
              <motion.div
                className="position-relative d-flex align-items-center justify-content-center"
                style={{ width: '40px', height: '40px' }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <img 
                  src={logoIcon} 
                  alt="TripBlip Logo" 
                  style={{ width: '40px', height: '40px', objectFit: 'contain', filter: 'drop-shadow(0 10px 15px rgba(0, 0, 0, 0.1))', transition: 'all 0.3s' }}
                />
                <div className="position-absolute rounded-full" style={{ top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(to right, #8b5cf6, #ec4899)', opacity: 0.2, transition: 'opacity 0.3s' }}></div>
              </motion.div>
              <div className="d-flex align-items-center" style={{ gap: '0.5rem', transition: 'transform 0.3s' }}>
                <span className="text-2xl font-bold gradient-text tracking-wide">tripblip</span>
                <span className="text-sm gradient-text-secondary font-semibold tracking-widest">MAG 2.0</span>
              </div>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="d-none d-lg-flex align-items-center gap-4">
            {isAuthenticated ? (
              <>
                {[
                  { to: '/dashboard', label: 'Dashboard', Icon: HomeIcon },
                  { to: '/adventure/generate', label: 'Plan Trip', Icon: SparklesIcon },
                  { to: '/group-chats', label: 'Group Chats', Icon: ChatBubbleLeftRightIcon },
                  { to: '/inventory', label: 'Inventory', Icon: BriefcaseIcon },
                  { to: '/events', label: 'Events', Icon: CalendarIcon },
                  { to: '/friends', label: 'Friends', Icon: UserGroupIcon },
                  { to: '/leaderboard', label: 'Leaderboard', Icon: TrophyIcon }
                ].map((item, index) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={item.to}
                      className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-white/10 transition-all duration-300 group"
                    >
                      <item.Icon className="w-3 h-3 text-white group-hover:text-purple-300 transition-colors duration-300" />
                      <span className="font-semibold text-lg text-white group-hover:text-purple-300 transition-colors duration-300">
                        {item.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
                
                {/* User Menu */}
                <motion.div 
                  className="position-relative"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 }}
                  onMouseEnter={() => setIsDropdownOpen(true)}
                  onMouseLeave={() => setIsDropdownOpen(false)}
                >
                  <button className="flex items-center space-x-3 px-4 py-2 rounded-lg hover:bg-white/10 transition-all duration-300 group">
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-lg group-hover:scale-110 transition-transform duration-300">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-lg text-gray-100 group-hover:text-purple-300 transition-colors duration-300">
                        {user?.name || 'User'}
                      </div>
                      <div className="text-sm text-gray-300 font-medium">Adventurer</div>
                    </div>
              <motion.svg 
                className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors duration-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                animate={{ rotate: isDropdownOpen ? 180 : 0 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </motion.svg>
                  </button>
                  
                  {/* Dropdown Menu */}
                  <AnimatePresence>
                    {isDropdownOpen && (
                      <motion.div 
                        className="position-absolute end-0 top-full w-56 glass rounded-2xl border border-white/20 overflow-hidden z-50"
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                      >
                    <div className="py-2">
                      {[
                        { to: '/profile', label: 'Profile', Icon: UserIcon },
                        { to: '/notifications', label: 'Notifications', Icon: BellIcon },
                        { to: '/adventures', label: 'My Trips', Icon: MapIcon },
                        { to: '/agent', label: 'AI Assistant', Icon: CpuChipIcon }
                      ].map((item, index) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          className="flex items-center space-x-3 px-4 py-3 hover:bg-white/10 transition-colors duration-200 group"
                        >
                          <item.Icon className="w-3 h-3 text-white group-hover:text-purple-300 transition-colors duration-300" />
                          <span className="text-white group-hover:text-purple-300 transition-colors duration-300 font-semibold text-lg">
                            {item.label}
                          </span>
                        </Link>
                      ))}
                      <div className="border-t border-white/10 my-2" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-3 w-full text-left hover:bg-red-500/20 transition-colors duration-200 group"
                      >
                        <ArrowRightOnRectangleIcon className="w-3 h-3 text-red-400 group-hover:text-red-300 transition-colors duration-300" />
                        <span className="text-red-400 group-hover:text-red-300 transition-colors duration-300 font-semibold text-lg">
                          Sign Out
                        </span>
                      </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center px-8 py-3 rounded-lg hover:bg-white/10 transition-all duration-300 font-bold text-lg text-white hover:text-purple-300 no-underline"
                >
                  <KeyIcon className="w-3 h-3 mr-2" />
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-modern btn-primary px-8 py-3 text-lg font-bold glow no-underline"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="d-lg-none">
            <motion.button
              onClick={toggleMenu}
              className="p-2 rounded-lg hover:bg-white/10 transition-all duration-300"
              whileTap={{ scale: 0.95 }}
            >
              <motion.svg
                className="w-6 h-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                animate={{ rotate: isMenuOpen ? 90 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </motion.svg>
            </motion.button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              variants={menuVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="d-lg-none glass rounded-2xl mt-4 mb-4 overflow-hidden"
            >
              <div className="py-4">
                {isAuthenticated ? (
                  <>
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-white/10 mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                          {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div>
                          <div className="font-bold text-lg text-gray-100">{user?.name || 'User'}</div>
                          <div className="text-base text-gray-300 font-medium">Adventurer</div>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Links */}
                    {[
                      { to: '/dashboard', label: 'Dashboard', Icon: HomeIcon },
                      { to: '/adventure/generate', label: 'Plan Trip', Icon: SparklesIcon },
                      { to: '/inventory', label: 'My Inventory', Icon: BriefcaseIcon },
                      { to: '/events', label: 'Events', Icon: CalendarIcon },
                      { to: '/friends', label: 'Friends', Icon: UserGroupIcon },
                      { to: '/leaderboard', label: 'Leaderboard', Icon: TrophyIcon },
                      { to: '/profile', label: 'Profile', Icon: UserIcon },
                      { to: '/notifications', label: 'Notifications', Icon: BellIcon },
                      { to: '/adventures', label: 'My Trips', Icon: MapIcon },
                      { to: '/agent', label: 'AI Assistant', Icon: CpuChipIcon }
                    ].map((item, index) => (
                      <motion.div
                        key={item.to}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Link
                          to={item.to}
                          className="flex items-center space-x-3 px-4 py-3 hover:bg-white/10 transition-colors duration-200 group"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <item.Icon className="w-3 h-3 text-white group-hover:text-purple-300 transition-colors duration-300" />
                          <span className="text-white group-hover:text-purple-300 transition-colors duration-300 font-semibold text-lg">
                            {item.label}
                          </span>
                        </Link>
                      </motion.div>
                    ))}
                    
                    <div className="border-t border-white/10 my-2" />
                    <button
                      onClick={() => {
                        handleLogout();
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center space-x-3 px-4 py-3 w-full text-left hover:bg-red-500/20 transition-colors duration-200 group"
                    >
                      <ArrowRightOnRectangleIcon className="w-4 h-4 text-red-400 group-hover:text-red-300 transition-colors duration-300" />
                      <span className="text-red-400 group-hover:text-red-300 transition-colors duration-300 font-semibold text-lg">
                        Sign Out
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="flex items-center space-x-3 px-4 py-3 hover:bg-white/10 transition-colors duration-200 group no-underline"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <KeyIcon className="w-4 h-4 text-white group-hover:text-purple-300 transition-colors duration-300" />
                      <span className="text-white group-hover:text-purple-300 transition-colors duration-300 font-semibold text-lg">
                        Sign In
                      </span>
                    </Link>
                    <Link
                      to="/register"
                      className="flex items-center space-x-3 px-4 py-3 hover:bg-white/10 transition-colors duration-200 group mx-4 mt-2 btn-modern btn-primary justify-center no-underline"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="font-bold text-lg">Get Started</span>
                    </Link>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default Navbar;