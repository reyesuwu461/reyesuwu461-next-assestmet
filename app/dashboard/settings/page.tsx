'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Navigation } from '@/app/components/Navigation';
import { motion } from 'framer-motion';
import { FadeInUp } from '@/app/components/Animations';

export default function SettingsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-purple-300 dark:border-purple-600 border-t-purple-600 dark:border-t-purple-300 rounded-full"
        />
      </div>
    );
  }

  const user = session?.user as any | undefined;

  const handleLogout = async () => {
    await signOut({ redirect: true, callbackUrl: '/' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <FadeInUp>
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent mb-2">
              ⚙️ {'Settings'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {'Manage your profile and preferences'}
            </p>
          </motion.div>

          {/* User Profile Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="card-glass p-8 mb-6 backdrop-blur-xl"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">👤 {'Profile'}</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg border border-purple-200/50 dark:border-purple-700/30">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Nombre</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                </div>
                <div className="text-3xl">👤</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg border border-blue-200/50 dark:border-blue-700/30">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{user?.email}</p>
                </div>
                <div className="text-3xl">✉️</div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-lg border border-indigo-200/50 dark:border-indigo-700/30">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{'Role'}</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {user?.role === 'AGENT' ? `🎫 ${'Agent'}` : `👤 ${'Client'}`}
                  </p>
                </div>
                <div className="text-3xl">{user?.role === 'AGENT' ? '🎫' : '👤'}</div>
              </div>
              {user?.role === 'CLIENT' && (user as any)?.clientType && (
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-lg border border-green-200/50 dark:border-green-700/30">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{'Client Type'}</p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {(user as any).clientType === 'INTERNAL' ? `🏢 ${'Internal'}` : `🌍 ${'External'}`}
                    </p>
                  </div>
                  <div className="text-3xl">{(user as any).clientType === 'INTERNAL' ? '🏢' : '🌍'}</div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Logout Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="card-glass p-8 backdrop-blur-xl border-2 border-red-200/50 dark:border-red-700/50"
          >
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🚪 {'Session'}</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {'End your current session'}
            </p>
            <motion.button
              onClick={handleLogout}
              className="btn btn-danger w-full md:w-auto px-8"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🚪 {'Close Session'}
            </motion.button>
          </motion.div>
        </FadeInUp>
      </div>
    </div>
  );
}
