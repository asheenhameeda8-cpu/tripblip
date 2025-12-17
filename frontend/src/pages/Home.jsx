import React, { useEffect, useState } from 'react';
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
  CalendarIcon,
  SunIcon,
  UserIcon
} from '@heroicons/react/24/outline';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 animated-bg opacity-90" />
      
      {/* Floating Particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      {/* Mouse Follower */}
      <motion.div
        className="fixed w-6 h-6 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full pointer-events-none z-10 mix-blend-difference"
        animate={{
          x: mousePosition.x - 12,
          y: mousePosition.y - 12,
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 28
        }}
      />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-20"
      >
        {/* Hero Section */}
        <section className="relative min-vh-100 d-flex align-items-center justify-content-center px-3">
          <div className="container text-center">
            <motion.div variants={itemVariants} className="mb-8 flex items-center justify-center gap-6">
              <motion.img
                src={logoIcon}
                alt="TripBlip Logo"
                className="w-20 h-20 md:w-28 md:h-28 object-contain"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
              <motion.h1 
                className="display-title mb-0" style={{ fontSize: 'clamp(48px, 8vw, 120px)' }}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              >
                <span className="gradient-text">tripblip</span>
              </motion.h1>
            </motion.div>
              
              <motion.p 
                className="subtitle mb-4 mx-auto" style={{ maxWidth: 900, fontSize: 'clamp(16px, 2.2vw, 24px)' }}
                variants={itemVariants}
              >
                Plan local day trips with friends. Get personalized itineraries, 
                real-time cost estimates, and seamless coordination for your perfect day out.
              </motion.p>
            </motion.div>

            <motion.div 
              variants={itemVariants}
              className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center mb-4"
            >
              {isAuthenticated ? (
                <>
                  <Link
                    to="/adventure/generate"
                    className="btn-modern btn-primary text-lg px-8 py-4 glow"
                  >
                    <SparklesIcon className="w-6 h-6 mr-2" />
                    Plan Day Trip
                  </Link>
                  <Link
                    to="/dashboard"
                    className="btn-modern btn-glass text-lg px-8 py-4"
                  >
                    <ChartBarIcon className="w-6 h-6 mr-2" />
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn-modern btn-primary text-lg px-8 py-4 glow"
                  >
                    <RocketLaunchIcon className="w-6 h-6 mr-2" />
                    Get Started
                  </Link>
                  <Link
                    to="/login"
                    className="btn-modern btn-glass text-lg px-8 py-4"
                  >
                    <KeyIcon className="w-6 h-6 mr-2" />
                    Sign In
                  </Link>
                </>
              )}
            </motion.div>

            {/* Floating Feature Cards */}
            <motion.div 
              variants={itemVariants}
              className="row row-cols-1 row-cols-md-3 g-4 container-narrow mx-auto"
            >
              {[
                {
                  Icon: SparklesIcon,
                  title: 'AI-Powered Planning',
                  description: 'Get personalized day trip itineraries tailored to your interests and location',
                  gradient: 'from-blue-500 to-purple-500'
                },
                {
                  Icon: CurrencyDollarIcon,
                  title: 'Cost Estimates',
                  description: 'See real-time cost estimates for your entire day trip before you go',
                  gradient: 'from-green-500 to-blue-500'
                },
                {
                  Icon: UserGroupIcon,
                  title: 'Plan Together',
                  description: 'Coordinate with friends and plan group day trips seamlessly',
                  gradient: 'from-pink-500 to-red-500'
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  className="card-modern text-center group col lift"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <motion.div 
                    className="flex justify-center mb-4"
                    style={{ animationDelay: `${index * 0.5}s` }}
                  >
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${feature.gradient} opacity-20 group-hover:opacity-30 transition-opacity duration-300`}>
                      <feature.Icon className="w-8 h-8 text-white" />
                    </div>
                  </motion.div>
                  <h3 className="text-2xl font-black mb-4 gradient-text" style={{ fontFamily: 'Poppins, sans-serif' }}>{feature.title}</h3>
                  <p className="text-gray-300 leading-relaxed font-medium" style={{ fontFamily: 'Poppins, sans-serif' }}>{feature.description}</p>
                  
                  {/* Hover Effect */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-300`} />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-5 relative">
          <div className="container px-3">
            <motion.div
              variants={itemVariants}
              className="text-center mb-20"
            >
              <h2 className="text-5xl md:text-6xl font-bold mb-8">
                <span className="gradient-text-accent">Plan Your Perfect</span>
                <br />
                <span className="gradient-text-secondary">Day Trip</span>
              </h2>
              <p className="text-xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
                Create memorable local experiences with AI-powered planning, 
                real-time cost tracking, and seamless group coordination.
              </p>
            </motion.div>

            <div className="row g-4 align-items-center">
              <motion.div variants={itemVariants} className="col-lg-6">
                {[
                  {
                    Icon: MapPinIcon,
                    title: 'Smart Itineraries',
                    description: 'AI creates optimized day trip plans based on your location, interests, and time constraints.'
                  },
                  {
                    Icon: CurrencyDollarIcon,
                    title: 'Cost Tracking',
                    description: 'Get real-time cost estimates for activities, food, and transportation throughout your day.'
                  },
                  {
                    Icon: ClockIcon,
                    title: 'Time Optimization',
                    description: 'Smart scheduling ensures you make the most of your day with optimal timing and travel routes.'
                  },
                  {
                    Icon: UserGroupIcon,
                    title: 'Group Coordination',
                    description: 'Plan together with friends, share itineraries, and coordinate schedules seamlessly.'
                  }
                ].map((feature, index) => (
                  <motion.div
                    key={index}
                    variants={itemVariants}
                    className="d-flex align-items-start gap-4 group mb-6"
                    whileHover={{ x: 10 }}
                  >
                    <div className="flex-shrink-0 p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-green-500/20 group-hover:scale-110 transition-transform duration-300">
                      <feature.Icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-2 gradient-text">{feature.title}</h3>
                      <p className="text-gray-300 leading-relaxed">{feature.description}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div 
                variants={itemVariants}
                className="col-lg-6"
              >
                <div className="card-modern p-6 float">
                  <div className="text-center">
                    <div className="flex justify-center mb-4">
                      <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/20 to-green-500/20">
                        <MapIcon className="w-10 h-10 text-white" />
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-3 gradient-text">Trip Overview</h3>
                    <p className="text-gray-300 mb-4 text-sm">
                      Visualize your day trip with interactive maps, timeline, and cost breakdown
                    </p>
                    <div className="row g-2">
                      <div className="col-6">
                        <div className="card-modern p-3 text-center">
                          <MapPinIcon className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                          <div className="text-xs font-semibold">Locations</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="card-modern p-3 text-center">
                          <ClockIcon className="w-5 h-5 mx-auto mb-1 text-green-400" />
                          <div className="text-xs font-semibold">Timeline</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="card-modern p-3 text-center">
                          <SunIcon className="w-5 h-5 mx-auto mb-1 text-yellow-400" />
                          <div className="text-xs font-semibold">Weather</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="card-modern p-3 text-center">
                          <CurrencyDollarIcon className="w-5 h-5 mx-auto mb-1 text-emerald-400" />
                          <div className="text-xs font-semibold">Cost</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-5 relative">
          <div className="container text-center px-3">
            <motion.div variants={itemVariants}>
              <h2 className="text-5xl md:text-6xl font-bold mb-8">
                <span className="gradient-text">Start Planning</span>
                <br />
                <span className="gradient-text-secondary">Your Day Trip</span>
              </h2>
              <p className="text-xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
                Join others who are planning perfect local day trips with friends, 
                getting accurate cost estimates, and making the most of their time together.
              </p>
              
              {!isAuthenticated && (
                <motion.div
                  variants={itemVariants}
                  className="d-flex flex-column flex-sm-row gap-3 justify-content-center align-items-center"
                >
                  <Link
                    to="/register"
                    className="btn-modern btn-primary text-xl px-12 py-6 glow-secondary pulse"
                  >
                    <RocketLaunchIcon className="w-7 h-7 mr-3" />
                    Get Started Free
                  </Link>
                  <div className="text-gray-400 text-sm flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <SparklesIcon className="w-4 h-4" />
                      Free to join
                    </span>
                    <span className="flex items-center gap-1">
                      <ClockIcon className="w-4 h-4" />
                      Instant setup
                    </span>
                    <span className="flex items-center gap-1">
                      <UserGroupIcon className="w-4 h-4" />
                      Plan with friends
                    </span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        </section>
      </motion.div>
    </div>
  );
};

export default Home;