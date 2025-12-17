import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  SunIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isAuthenticated } = useAuth();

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
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {/* Background */}
      <div className="fixed animated-bg" style={{ top: 0, left: 0, right: 0, bottom: 0, opacity: 0.85 }} />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ position: 'relative', zIndex: 10 }}
      >
        {/* Hero Section */}
        <section className="section" style={{ paddingTop: '4rem', paddingBottom: '3rem' }}>
          <div className="container px-3">
            <div className="text-center" style={{ maxWidth: '900px', margin: '0 auto' }}>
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
                Plan local day trips with friends. Get personalized itineraries, 
                real-time cost estimates, and seamless coordination for your perfect day out.
              </motion.p>

              <motion.div 
                variants={itemVariants}
                className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-5"
              >
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/adventure/generate"
                      className="btn-modern btn-primary px-5 py-3"
                      style={{ fontSize: '1rem', minWidth: '180px' }}
                    >
                      <span style={{ display: 'inline-flex', width: '16px', height: '16px', marginRight: '8px', flexShrink: 0 }}>
                        <SparklesIcon style={{ width: '100%', height: '100%' }} />
                      </span>
                      Plan Day Trip
                    </Link>
                    <Link
                      to="/dashboard"
                      className="btn-modern btn-glass px-5 py-3"
                      style={{ fontSize: '1rem', minWidth: '180px' }}
                    >
                      <span style={{ display: 'inline-flex', width: '16px', height: '16px', marginRight: '8px', flexShrink: 0 }}>
                        <ChartBarIcon style={{ width: '100%', height: '100%' }} />
                      </span>
                      Dashboard
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="btn-modern btn-primary px-5 py-3"
                      style={{ fontSize: '1rem', minWidth: '180px' }}
                    >
                      <span style={{ display: 'inline-flex', width: '16px', height: '16px', marginRight: '8px', flexShrink: 0 }}>
                        <RocketLaunchIcon style={{ width: '100%', height: '100%' }} />
                      </span>
                      Get Started
                    </Link>
                    <Link
                      to="/login"
                      className="btn-modern btn-glass px-5 py-3"
                      style={{ fontSize: '1rem', minWidth: '180px' }}
                    >
                      <span style={{ display: 'inline-flex', width: '16px', height: '16px', marginRight: '8px', flexShrink: 0 }}>
                        <KeyIcon style={{ width: '100%', height: '100%' }} />
                      </span>
                      Sign In
                    </Link>
                  </>
                )}
              </motion.div>
            </div>
          </div>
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
                Powerful features to help you plan, coordinate, and enjoy memorable local experiences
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
                        <div style={{ width: '18px', height: '18px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <feature.Icon style={{ width: '100%', height: '100%', color: feature.color }} />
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
                        <div style={{ width: '18px', height: '18px', margin: '0 auto 8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <item.Icon style={{ width: '100%', height: '100%', color: item.color }} />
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
                        <div style={{ width: '24px', height: '24px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <MapIcon style={{ width: '100%', height: '100%', color: 'white' }} />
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
                  Join others who are planning perfect local day trips with friends, 
                  getting accurate cost estimates, and making the most of their time together.
                </p>
                
                <motion.div
                  variants={itemVariants}
                  className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-4"
                >
                  <Link
                    to="/register"
                    className="btn-modern btn-primary px-6 py-3"
                    style={{ fontSize: '1.1rem', minWidth: '200px' }}
                  >
                    <span style={{ display: 'inline-flex', width: '16px', height: '16px', marginRight: '8px', flexShrink: 0 }}>
                      <RocketLaunchIcon style={{ width: '100%', height: '100%' }} />
                    </span>
                    Get Started Free
                  </Link>
                </motion.div>
                
                <div 
                  className="d-flex align-items-center flex-wrap justify-content-center"
                  style={{ color: '#9ca3af', fontSize: '0.9rem', gap: '1.5rem' }}
                >
                  <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                    <span style={{ display: 'inline-flex', width: '14px', height: '14px', flexShrink: 0 }}>
                      <SparklesIcon style={{ width: '100%', height: '100%' }} />
                    </span>
                    Free to join
                  </span>
                  <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                    <span style={{ display: 'inline-flex', width: '14px', height: '14px', flexShrink: 0 }}>
                      <ClockIcon style={{ width: '100%', height: '100%' }} />
                    </span>
                    Instant setup
                  </span>
                  <span className="d-flex align-items-center" style={{ gap: '6px' }}>
                    <span style={{ display: 'inline-flex', width: '14px', height: '14px', flexShrink: 0 }}>
                      <UserGroupIcon style={{ width: '100%', height: '100%' }} />
                    </span>
                    Plan with friends
                  </span>
                </div>
              </motion.div>
            </div>
          </section>
        )}
      </motion.div>
    </div>
  );
};

export default Home;