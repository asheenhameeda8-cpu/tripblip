import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapIcon,
  SparklesIcon,
  CalendarIcon,
  UserGroupIcon,
  TrophyIcon,
  CpuChipIcon,
  QuestionMarkCircleIcon,
  PhoneIcon,
  LockClosedIcon,
  DocumentTextIcon,
  BugAntIcon,
  EnvelopeIcon
} from '@heroicons/react/24/outline';

const Footer = () => {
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

  return (
    <motion.footer 
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className="relative glass-dark backdrop-blur-xl border-top border-white/10"
    >
      <div className="container px-4 py-5">
        <div className="row g-4 row-cols-1 row-cols-md-4">
          {/* Brand */}
          <motion.div variants={itemVariants} className="col-md-6">
            <div className="flex items-center space-x-3 mb-6">
              <span style={{ display: 'inline-flex', width: '12px', height: '12px', flexShrink: 0, overflow: 'hidden' }}>
                <MapIcon style={{ width: '12px', height: '12px', minWidth: '12px', minHeight: '12px', maxWidth: '12px', maxHeight: '12px', color: '#a78bfa' }} />
              </span>
              <div>
                <span className="text-2xl font-bold gradient-text">tripblip</span>
              </div>
            </div>
            <p className="text-gray-200 mb-6 leading-relaxed max-w-md">
              Plan night outs, lunch with friends on busy schedules, and find affordable options for your whole group's budget. 
              Get AI-powered personalized itineraries, real-time cost estimates, and seamless coordination for your perfect time together.
            </p>
            <div className="flex space-x-4">
              {[
                { Icon: EnvelopeIcon, label: 'Email', href: 'mailto:hello@tripblip.com' }
              ].map((social, index) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  className="w-6 h-6 glass rounded flex items-center justify-center hover:scale-110 transition-all duration-300 group"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <span style={{ display: 'inline-flex', width: '12px', height: '12px', flexShrink: 0, overflow: 'hidden' }}>
                    <social.Icon style={{ width: '12px', height: '12px', minWidth: '12px', minHeight: '12px', maxWidth: '12px', maxHeight: '12px', color: 'white' }} />
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={itemVariants} className="col">
            <h3 className="text-xl font-black mb-6 gradient-text" style={{ fontFamily: 'Poppins, sans-serif' }}>Quick Links</h3>
            <ul className="space-y-3">
              {[
                { to: '/adventure/generate', label: 'Plan Day Trip', Icon: SparklesIcon },
                { to: '/events', label: 'Browse Events', Icon: CalendarIcon },
                { to: '/friends', label: 'Find Friends', Icon: UserGroupIcon },
                { to: '/leaderboard', label: 'Leaderboard', Icon: TrophyIcon },
                { to: '/agent', label: 'AI Assistant', Icon: CpuChipIcon }
              ].map((link, index) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link 
                    to={link.to} 
                    className="flex items-center space-x-2 text-gray-200 hover:text-white transition-colors duration-300 group"
                  >
                    <span style={{ display: 'inline-flex', width: '10px', height: '10px', flexShrink: 0, overflow: 'hidden', marginRight: '8px' }}>
                      <link.Icon style={{ width: '10px', height: '10px', minWidth: '10px', minHeight: '10px', maxWidth: '10px', maxHeight: '10px', color: '#9ca3af' }} />
                    </span>
                    <span className="font-medium">{link.label}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div variants={itemVariants} className="col">
            <h3 className="text-xl font-black mb-6 gradient-text-secondary" style={{ fontFamily: 'Poppins, sans-serif' }}>Support</h3>
            <ul className="space-y-3">
              {[
                { label: 'Help Center', Icon: QuestionMarkCircleIcon, href: '#' },
                { label: 'Contact Us', Icon: PhoneIcon, href: '#' },
                { label: 'Privacy Policy', Icon: LockClosedIcon, href: '#' },
                { label: 'Terms of Service', Icon: DocumentTextIcon, href: '#' },
                { label: 'Bug Reports', Icon: BugAntIcon, href: '#' }
              ].map((item, index) => (
                <motion.li
                  key={item.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <a 
                    href={item.href} 
                    className="flex items-center space-x-2 text-gray-200 hover:text-white transition-colors duration-300 group"
                  >
                    <span style={{ display: 'inline-flex', width: '10px', height: '10px', flexShrink: 0, overflow: 'hidden', marginRight: '8px' }}>
                      <item.Icon style={{ width: '10px', height: '10px', minWidth: '10px', minHeight: '10px', maxWidth: '10px', maxHeight: '10px', color: '#9ca3af' }} />
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Newsletter Signup */}
        <motion.div 
          variants={itemVariants}
          className="mt-5 p-4 glass rounded-4 border border-white/10"
        >
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4 gradient-text-accent">
              Stay Updated with New Adventures
            </h3>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              Get the latest adventure recommendations, exclusive events, and community updates delivered to your inbox.
            </p>
            <div className="d-flex flex-column flex-sm-row gap-3 container-narrow">
              <input
                type="email"
                placeholder="Enter your email"
                className="input-modern flex-1"
              />
              <motion.button
                className="btn-modern btn-primary px-6 py-3 glow flex items-center"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span style={{ display: 'inline-flex', width: '12px', height: '12px', marginRight: '8px', flexShrink: 0, overflow: 'hidden' }}>
                  <EnvelopeIcon style={{ width: '12px', height: '12px', minWidth: '12px', minHeight: '12px', maxWidth: '12px', maxHeight: '12px' }} />
                </span>
                Subscribe
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Bottom Section */}
        <motion.div 
          variants={itemVariants}
          className="border-top border-white/10 mt-4 pt-4"
        >
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-md-between">
            <p className="text-gray-200 small mb-0">
              © 2025 tripblip. All rights reserved.
            </p>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
};

export default Footer;