import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import logoIcon from '../assets/images/tripblip_navbar_icon.jpg';
import { 
  SparklesIcon, 
  RocketLaunchIcon, 
  KeyIcon,
  MapPinIcon,
  UserGroupIcon,
  ClockIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  MapIcon,
  SunIcon,
  HomeIcon,
  BriefcaseIcon,
  CalendarIcon,
  TrophyIcon,
  UserIcon,
  BellIcon,
  CpuChipIcon,
  ChatBubbleLeftRightIcon,
  XMarkIcon,
  LockClosedIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [showLockedModal, setShowLockedModal] = useState(false);
  const [lockedFeature, setLockedFeature] = useState(null);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const features = [
    {
      Icon: SparklesIcon,
      title: 'AI-Powered Planning',
      description: 'Get personalized day trip itineraries tailored to your interests and location',
      color: '#8b5cf6'
    },
    {
      Icon: CurrencyDollarIcon,
      title: 'Real-Time Cost Estimates',
      description: 'See accurate cost estimates for your entire day trip before you go',
      color: '#10b981'
    },
    {
      Icon: UserGroupIcon,
      title: 'Group Coordination',
      description: 'Plan together with friends and coordinate schedules seamlessly',
      color: '#ec4899'
    },
    {
      Icon: MapPinIcon,
      title: 'Smart Itineraries',
      description: 'AI creates optimized day trip plans based on your location and preferences',
      color: '#3b82f6'
    },
    {
      Icon: ClockIcon,
      title: 'Time Optimization',
      description: 'Smart scheduling ensures you make the most of your day with optimal timing',
      color: '#f59e0b'
    },
    {
      Icon: MapIcon,
      title: 'Interactive Maps',
      description: 'Visualize your day trip with interactive maps and route planning',
      color: '#06b6d4'
    }
  ];

  return (
    <>
        {/* Hero Section */}
        <section className="home-hero" style={{ margin: 0, padding: 'calc(1.5rem + 5px) 0 3rem 0', textAlign: 'center', maxWidth: '900px', marginLeft: 'auto', marginRight: 'auto', paddingLeft: '1rem', paddingRight: '1rem' }}>
              <motion.div 
                variants={itemVariants}
                className="d-flex align-items-center justify-content-center flex-wrap mb-4"
                style={{ gap: '1rem' }}
              >
                <motion.img
                  src={logoIcon}
                  alt="TripBlip Logo"
                  style={{ width: '64px', height: '64px', objectFit: 'contain' }}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6 }}
                />
                <motion.h1 
                  className="display-title mb-0"
                  style={{ fontSize: 'clamp(36px, 6vw, 72px)' }}
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                >
                  <span className="gradient-text">tripblip</span>
                </motion.h1>
              </motion.div>
              
              <motion.p 
                variants={itemVariants}
                className="subtitle mb-5"
                style={{ 
                  maxWidth: '700px', 
                  fontSize: 'clamp(16px, 2vw, 20px)', 
                  margin: '0 auto 2rem',
                  lineHeight: '1.7'
                }}
              >
                Plan night outs, lunch with friends on busy schedules, and find affordable options for your whole group's budget. 
                Get AI-powered personalized itineraries, real-time cost estimates, and seamless coordination for your perfect time together.
              </motion.p>

              <motion.div 
                variants={itemVariants}
                className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-5"
              >
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/adventure/generate"
                      className="btn-modern btn-primary"
                      style={{ 
                        fontSize: '1rem', 
                        padding: '14px 28px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '10px',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 4px 14px 0 rgba(139, 92, 246, 0.4)'
                      }}
                    >
                      <span style={{ display: 'inline-flex', width: '18px', height: '18px', flexShrink: 0, overflow: 'hidden' }}>
                        <SparklesIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                      </span>
                      Plan Day Trip
                    </Link>
                    <Link
                      to="/dashboard"
                      className="btn-modern btn-glass"
                      style={{ 
                        fontSize: '1rem', 
                        padding: '14px 28px',
                        borderRadius: '12px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '10px',
                        textDecoration: 'none',
                        transition: 'all 0.3s ease',
                        background: 'rgba(255, 255, 255, 0.1)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                      }}
                    >
                      <span style={{ display: 'inline-flex', width: '18px', height: '18px', flexShrink: 0, overflow: 'hidden' }}>
                        <ChartBarIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                      </span>
                      Dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn-modern btn-primary"
                      style={{ 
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
                    >
                      <span style={{ display: 'flex', width: '18px', height: '18px', flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
                        <RocketLaunchIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                      </span>
                      Get Started
                    </Link>
                    <Link
                      to="/login"
                      className="btn-modern btn-glass"
                      style={{ 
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
                    >
                      <span style={{ display: 'flex', width: '18px', height: '18px', flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
                        <KeyIcon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px' }} />
                      </span>
                      Sign In
                    </Link>
                  </>
                )}
              </motion.div>
        </section>

        {/* Features Grid Section */}
        <section className="section" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
          <div className="container px-3">
            <motion.div
              variants={itemVariants}
              className="text-center mb-5"
            >
              <h2 className="font-bold mb-3" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
                <span className="gradient-text">Everything You Need</span>
                <br />
                <span className="gradient-text-secondary">For Perfect Day Trips</span>
              </h2>
              <p style={{ 
                color: '#d1d5db', 
                maxWidth: '600px', 
                margin: '0 auto', 
                lineHeight: '1.7', 
                fontSize: '1.1rem' 
              }}>
                AI-powered features to help you plan night outs, coordinate lunch meetups on busy schedules, 
                and find affordable options that fit your whole group's budget
              </p>
            </motion.div>

            <div className="row g-4" style={{ maxWidth: '1200px', margin: '0 auto' }}>
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="col-12 col-md-6 col-lg-4"
                >
                  <div className="card-modern h-100 lift" style={{ padding: '2rem', height: '100%' }}>
                    <div className="d-flex align-items-start gap-3">
                      <div 
                        className="rounded d-flex align-items-center justify-content-center"
                        style={{ 
                          flexShrink: 0,
                          padding: '8px',
                          background: `rgba(${feature.color === '#8b5cf6' ? '139, 92, 246' : feature.color === '#10b981' ? '16, 185, 129' : feature.color === '#ec4899' ? '236, 72, 153' : feature.color === '#3b82f6' ? '59, 130, 246' : feature.color === '#f59e0b' ? '245, 158, 11' : '6, 182, 212'}, 0.15)`,
                          width: '36px',
                          height: '36px'
                        }}
                      >
                        <div style={{ width: '18px', height: '18px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <feature.Icon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px', color: feature.color }} />
                        </div>
                      </div>
                      <div>
                        <h3 className="h5 font-bold mb-2 gradient-text" style={{ fontSize: '1.2rem' }}>
                          {feature.title}
                        </h3>
                        <p style={{ 
                          color: '#d1d5db', 
                          lineHeight: '1.6', 
                          fontSize: '0.95rem',
                          marginBottom: 0 
                        }}>
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Trip Overview Section */}
        <section className="section" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
          <div className="container px-3">
            <div className="row g-4 align-items-center" style={{ maxWidth: '1100px', margin: '0 auto' }}>
              <motion.div variants={itemVariants} className="col-lg-6">
                <h2 className="font-bold mb-4" style={{ fontSize: 'clamp(28px, 4vw, 36px)' }}>
                  <span className="gradient-text">Complete Trip</span>
                  <br />
                  <span className="gradient-text-secondary">Overview</span>
                </h2>
                <p style={{ 
                  color: '#d1d5db', 
                  lineHeight: '1.7', 
                  fontSize: '1.1rem',
                  marginBottom: '2rem'
                }}>
                  Visualize and manage every aspect of your day trip in one place. 
                  From locations and timing to weather and costs, everything you need 
                  is at your fingertips.
                </p>
                <div className="row g-3">
                  {[
                    { Icon: MapPinIcon, label: 'Locations', color: '#a78bfa' },
                    { Icon: ClockIcon, label: 'Timeline', color: '#10b981' },
                    { Icon: SunIcon, label: 'Weather', color: '#eab308' },
                    { Icon: CurrencyDollarIcon, label: 'Cost Breakdown', color: '#10b981' }
                  ].map((item, index) => (
                    <div key={index} className="col-6">
                      <div className="card-modern text-center" style={{ padding: '1.25rem' }}>
                        <div style={{ width: '18px', height: '18px', margin: '0 auto 8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <item.Icon style={{ width: '18px', height: '18px', minWidth: '18px', minHeight: '18px', maxWidth: '18px', maxHeight: '18px', color: item.color }} />
                        </div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                          {item.label}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="col-lg-6">
                <div className="card-modern" style={{ padding: '2.5rem' }}>
                  <div className="text-center">
                    <div className="d-flex justify-content-center mb-4">
                      <div 
                        className="rounded d-flex align-items-center justify-content-center"
                        style={{ 
                          padding: '12px',
                          background: 'linear-gradient(to bottom right, rgba(139, 92, 246, 0.2), rgba(16, 185, 129, 0.2))',
                          width: '48px',
                          height: '48px'
                        }}
                      >
                        <div style={{ width: '24px', height: '24px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <MapIcon style={{ width: '24px', height: '24px', minWidth: '24px', minHeight: '24px', maxWidth: '24px', maxHeight: '24px', color: 'white' }} />
                        </div>
                      </div>
                    </div>
                    <h3 className="h4 font-bold mb-3 gradient-text" style={{ fontSize: '1.5rem' }}>
                      All-In-One Dashboard
                    </h3>
                    <p style={{ 
                      color: '#d1d5db', 
                      lineHeight: '1.7', 
                      fontSize: '1rem',
                      marginBottom: 0
                    }}>
                      Access your complete trip plan with interactive maps, 
                      detailed timelines, weather forecasts, and comprehensive 
                      cost breakdowns all in a single, easy-to-use interface.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Locked Features Preview Section */}
        {!isAuthenticated && (
          <section className="section" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
            <div className="container px-3">
              <motion.div
                variants={itemVariants}
                className="text-center mb-5"
              >
                <h2 className="font-bold mb-3" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
                  <span className="gradient-text">Unlock All Features</span>
                  <br />
                  <span className="gradient-text-secondary">Create Your Account</span>
                </h2>
                <p style={{ 
                  color: '#d1d5db', 
                  maxWidth: '600px', 
                  margin: '0 auto', 
                  lineHeight: '1.7', 
                  fontSize: '1.1rem' 
                }}>
                  Explore everything tripblip has to offer. Click any feature below to see what's waiting for you.
                </p>
              </motion.div>

              <div className="row g-3" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                {[
                  { to: '/dashboard', label: 'Dashboard', Icon: HomeIcon, description: 'Your personalized trip planning hub' },
                  { to: '/adventure/generate', label: 'Plan Trip', Icon: SparklesIcon, description: 'AI-powered trip itinerary generator' },
                  { to: '/group-chats', label: 'Group Chats', Icon: ChatBubbleLeftRightIcon, description: 'Coordinate with friends and groups' },
                  { to: '/inventory', label: 'Inventory', Icon: BriefcaseIcon, description: 'Track your travel items and memories' },
                  { to: '/events', label: 'Events', Icon: CalendarIcon, description: 'Manage your upcoming trips and events' },
                  { to: '/friends', label: 'Friends', Icon: UserGroupIcon, description: 'Connect and plan with your friends' },
                  { to: '/leaderboard', label: 'Leaderboard', Icon: TrophyIcon, description: 'See who\'s planning the most adventures' },
                  { to: '/profile', label: 'Profile', Icon: UserIcon, description: 'Your personal tripblip profile' },
                  { to: '/notifications', label: 'Notifications', Icon: BellIcon, description: 'Stay updated on your trips' },
                  { to: '/adventures', label: 'My Trips', Icon: MapIcon, description: 'View and manage all your trips' },
                  { to: '/agent', label: 'AI Assistant', Icon: CpuChipIcon, description: 'Get help from your AI trip planning assistant' }
                ].map((item, index) => (
                  <motion.div
                    key={item.to}
                    variants={itemVariants}
                    className="col-6 col-md-4 col-lg-3"
                  >
                    <motion.div
                      className="card-modern h-100"
                      style={{ 
                        padding: '1.5rem',
                        cursor: 'pointer',
                        position: 'relative',
                        opacity: 0.7,
                        transition: 'all 0.3s ease',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                      }}
                      whileHover={{ 
                        opacity: 1, 
                        scale: 1.02,
                        borderColor: 'rgba(139, 92, 246, 0.5)',
                        boxShadow: '0 4px 20px rgba(139, 92, 246, 0.3)'
                      }}
                      onClick={() => {
                        setLockedFeature(item);
                        setShowLockedModal(true);
                      }}
                    >
                      <div className="d-flex flex-column align-items-center text-center" style={{ gap: '0.75rem' }}>
                        <div style={{ 
                          position: 'relative',
                          width: '40px',
                          height: '40px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <div style={{
                            position: 'absolute',
                            top: '-4px',
                            right: '-4px',
                            width: '16px',
                            height: '16px',
                            borderRadius: '50%',
                            background: 'rgba(139, 92, 246, 0.8)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '2px solid rgba(11, 16, 32, 0.95)'
                          }}>
                            <LockClosedIcon style={{ width: '10px', height: '10px', color: 'white' }} />
                          </div>
                          <span style={{ display: 'flex', width: '32px', height: '32px', alignItems: 'center', justifyContent: 'center' }}>
                            {React.createElement(item.Icon, { style: { width: '32px', height: '32px', color: '#a78bfa' } })}
                          </span>
                        </div>
                        <div>
                          <div style={{ 
                            fontWeight: 600, 
                            fontSize: '0.9rem',
                            color: '#e5e7eb',
                            marginBottom: '0.25rem'
                          }}>
                            {item.label}
                          </div>
                          <div style={{ 
                            fontSize: '0.75rem',
                            color: '#9ca3af',
                            lineHeight: '1.3'
                          }}>
                            {item.description}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        {!isAuthenticated && (
          <section className="section" style={{ paddingTop: '3rem', paddingBottom: '4rem' }}>
            <div className="container text-center px-3">
              <motion.div variants={itemVariants}>
                <h2 className="font-bold mb-3" style={{ fontSize: 'clamp(28px, 4vw, 40px)' }}>
                  <span className="gradient-text">Ready to Start</span>
                  <br />
                  <span className="gradient-text-secondary">Planning?</span>
                </h2>
                <p style={{ 
                  color: '#d1d5db', 
                  maxWidth: '600px', 
                  margin: '0 auto 2rem', 
                  lineHeight: '1.7', 
                  fontSize: '1.1rem' 
                }}>
                  Join others who are planning night outs, coordinating lunch meetups on busy schedules, 
                  and finding affordable options for their whole group's budget with AI assistance.
                </p>
                
                <motion.div
                  variants={itemVariants}
                  className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-4"
                >
                  <Link
                    to="/register"
                    className="btn-modern btn-primary"
                    style={{ 
                      fontSize: '1.1rem', 
                      padding: '16px 32px',
                      borderRadius: '12px',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '10px',
                      textDecoration: 'none',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 14px 0 rgba(139, 92, 246, 0.4)'
                    }}
                  >
                    <span style={{ display: 'inline-flex', width: '20px', height: '20px', flexShrink: 0, overflow: 'hidden' }}>
                      <RocketLaunchIcon style={{ width: '20px', height: '20px', minWidth: '20px', minHeight: '20px', maxWidth: '20px', maxHeight: '20px' }} />
                    </span>
                    Get Started Free
                  </Link>
                </motion.div>
                
                <div 
                  className="d-flex align-items-center flex-wrap justify-content-center"
                  style={{ color: '#9ca3af', fontSize: '0.9rem', gap: '1.5rem' }}
                >
                  <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                    <span style={{ display: 'inline-flex', width: '14px', height: '14px', flexShrink: 0, overflow: 'hidden' }}>
                      <SparklesIcon style={{ width: '14px', height: '14px', minWidth: '14px', minHeight: '14px', maxWidth: '14px', maxHeight: '14px' }} />
                    </span>
                    Free to join
                  </span>
                  <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                    <span style={{ display: 'inline-flex', width: '14px', height: '14px', flexShrink: 0, overflow: 'hidden' }}>
                      <ClockIcon style={{ width: '14px', height: '14px', minWidth: '14px', minHeight: '14px', maxWidth: '14px', maxHeight: '14px' }} />
                    </span>
                    Instant setup
                  </span>
                  <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                    <span style={{ display: 'inline-flex', width: '14px', height: '14px', flexShrink: 0, overflow: 'hidden' }}>
                      <UserGroupIcon style={{ width: '14px', height: '14px', minWidth: '14px', minHeight: '14px', maxWidth: '14px', maxHeight: '14px' }} />
                    </span>
                    Plan with friends
                  </span>
                </div>
              </motion.div>
            </div>
          </section>
        )}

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
                zIndex: 1000 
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
                      padding: '14px 28px',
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
                    onClick={() => setShowLockedModal(false)}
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
                    onClick={() => setShowLockedModal(false)}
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

export default Home;