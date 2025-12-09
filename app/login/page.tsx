'use client';

import { LoginForm } from '@/app/components/LoginForm';
import { AuthControls } from '@/app/components/AuthControls';
import { motion } from 'framer-motion';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 relative overflow-hidden">
      <AuthControls />
      {/* Animated background elements with neon glow */}
      <motion.div
        className="absolute top-10 left-10 w-[500px] h-[500px] rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(138, 43, 226, 0.4) 0%, transparent 70%)',
        }}
        animate={{ 
          y: [0, 50, 0],
          x: [0, 30, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-10 right-10 w-[600px] h-[600px] rounded-full blur-3xl opacity-30"
        style={{
          background: 'radial-gradient(circle, rgba(0, 255, 255, 0.3) 0%, transparent 70%)',
        }}
        animate={{ 
          y: [0, -50, 0],
          x: [0, -30, 0],
          scale: [1, 1.2, 1]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute top-1/2 left-1/2 w-[400px] h-[400px] rounded-full blur-3xl opacity-20"
        style={{
          background: 'radial-gradient(circle, rgba(255, 0, 255, 0.3) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)'
        }}
        animate={{ 
          scale: [1, 1.3, 1],
          rotate: [0, 180, 360]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      />

      <div className="w-full max-w-md z-10 relative">
        <motion.div
          className="mb-8 text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="text-6xl mb-4 inline-block"
            whileHover={{ scale: 1.1, rotate: 10 }}
            transition={{ type: 'spring', stiffness: 300 }}
            style={{
              filter: 'drop-shadow(0 0 20px rgba(168, 85, 247, 0.6))'
            }}
          >
            🔐
          </motion.div>
          <motion.h1 
            className="text-5xl font-bold mb-2"
            style={{
              background: 'linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #00ffff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(168, 85, 247, 0.5))'
            }}
          >
            FUTURE NET
          </motion.h1>
          <p className="text-sm uppercase tracking-widest" style={{ color: '#00ffff' }}>
            Access The Digital Millennium
          </p>
        </motion.div>

        <LoginForm />
      </div>
    </div>
  );
}
