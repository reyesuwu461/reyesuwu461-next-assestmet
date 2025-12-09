'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navigation } from '@/app/components/Navigation';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { FadeInUp, HoverScale, BounceIn, Pulse } from '@/app/components/Animations';
import Link from 'next/link';

interface TicketStats {
  byStatus: {
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
    total: number;
  };
  byPriority: {
    high: number;
    medium: number;
    low: number;
  };
  metrics: {
    unassigned: number;
    noResponse: number;
    avgResponseTime: number | null;
    avgResolutionTime: number | null;
  };
}

interface Ticket {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  commentCount: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [commentText, setCommentText] = useState<{[key: string]: string}>({});
  const [submittingComment, setSubmittingComment] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<{[key: string]: string}>({});
  const [commentSuccess, setCommentSuccess] = useState<{[key: string]: boolean}>({});

  const user = session?.user as any | undefined;
  const isAgent = user?.role === 'AGENT';

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchStats();
      if (isAgent) {
        fetchRecentTickets();
      }
    }
  }, [status, isAgent]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/tickets/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentTickets = async () => {
    try {
      const response = await fetch('/api/tickets?limit=5&sort=createdAt&order=desc');
      if (response.ok) {
        const data = await response.json();
        setRecentTickets(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching recent tickets:', error);
    }
  };

  const handleAddComment = async (ticketId: string) => {
    const comment = commentText[ticketId];
    if (!comment?.trim()) return;

    setSubmittingComment(ticketId);
    setCommentError({ ...commentError, [ticketId]: '' });
    setCommentSuccess({ ...commentSuccess, [ticketId]: false });
    
    try {
      const response = await fetch(`/api/tickets/${ticketId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: comment, isInternal: false }),
      });

      if (response.ok) {
        const newComment = await response.json();
        console.log('Comment created successfully:', newComment);
        setCommentText({ ...commentText, [ticketId]: '' });
        setCommentSuccess({ ...commentSuccess, [ticketId]: true });
        setTimeout(() => {
          setCommentSuccess(prev => ({ ...prev, [ticketId]: false }));
        }, 3000);
        await fetchRecentTickets(); // Refresh to update comment count
      } else {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        setCommentError({ ...commentError, [ticketId]: errorData.error || 'Failed to add comment' });
        setTimeout(() => {
          setCommentError(prev => ({ ...prev, [ticketId]: '' }));
        }, 5000);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      setCommentError({ ...commentError, [ticketId]: 'Network error. Please try again.' });
      setTimeout(() => {
        setCommentError(prev => ({ ...prev, [ticketId]: '' }));
      }, 5000);
    } finally {
      setSubmittingComment(null);
    }
  };

  // Helper functions for labels
  const getStatusLabel = (status: string) => {
    const statusMap: { [key: string]: string } = {
      'open': 'Open',
      'in_progress': 'In Progress',
      'resolved': 'Resolved',
      'closed': 'Closed',
    };
    return statusMap[status] || status;
  };

  const getPriorityLabel = (priority: string) => {
    const priorityMap: { [key: string]: string } = {
      'low': 'Low',
      'medium': 'Medium',
      'high': 'High',
    };
    return priorityMap[priority] || priority;
  };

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

  const dashboardCards = [
    {
      icon: '🎫',
      title: 'Tickets',
      desc: isAgent ? 'Manage support tickets' : 'View your tickets',
      href: '/dashboard/tickets',
      color: 'from-purple-500 to-purple-600'
    },
    ...(isAgent
      ? [
          {
            icon: '👥',
            title: 'Users',
            desc: 'Manage clients and agents',
            href: '/dashboard/users',
            color: 'from-blue-500 to-blue-600'
          },
          {
            icon: '✨',
            title: 'Create New Client',
            desc: 'Add new clients to the system',
            href: '/dashboard/create-user',
            color: 'from-green-500 to-green-600'
          }
        ]
      : []),
    {
      icon: '⚙️',
      title: 'Settings',
      desc: 'Manage your profile',
      href: '/dashboard/settings',
      color: 'from-indigo-500 to-indigo-600'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <FadeInUp>
          <motion.div
            className="mb-12"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent mb-2">
              Welcome, {isAgent ? 'Support Agent' : user?.name || 'User'}! 👋
            </h1>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              HelpDeskPro - Centralized Support Ticket Management
            </p>
          </motion.div>

          {/* Statistics Cards */}
          {stats && (
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Ticket Overview
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <motion.div
                  className="card-glass p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20 cursor-pointer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 10px 30px rgba(34, 197, 94, 0.3)",
                    y: -5
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div 
                    className="text-3xl font-bold text-green-600 dark:text-green-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byStatus.open}
                  </motion.div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Open</div>
                </motion.div>

                <motion.div
                  className="card-glass p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 cursor-pointer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 10px 30px rgba(59, 130, 246, 0.3)",
                    y: -5
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div 
                    className="text-3xl font-bold text-blue-600 dark:text-blue-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byStatus.inProgress}
                  </motion.div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">In Progress</div>
                </motion.div>

                <motion.div
                  className="card-glass p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/30 dark:to-yellow-800/20 cursor-pointer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 10px 30px rgba(234, 179, 8, 0.3)",
                    y: -5
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div 
                    className="text-3xl font-bold text-yellow-600 dark:text-yellow-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byStatus.resolved}
                  </motion.div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Resolved</div>
                </motion.div>

                <motion.div
                  className="card-glass p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900/30 dark:to-gray-800/20 cursor-pointer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  whileHover={{ 
                    scale: 1.05, 
                    boxShadow: "0 10px 30px rgba(107, 114, 128, 0.3)",
                    y: -5
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  <motion.div 
                    className="text-3xl font-bold text-gray-600 dark:text-gray-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byStatus.closed}
                  </motion.div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Closed</div>
                </motion.div>
              </div>

              {/* Priority Distribution */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <motion.div 
                  className="card-glass p-4 cursor-pointer"
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: "0 8px 25px rgba(249, 115, 22, 0.3)",
                    y: -3
                  }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <motion.div 
                    className="text-xl font-bold text-orange-600 dark:text-orange-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byPriority.high}
                  </motion.div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">🟠 High</div>
                </motion.div>
                <motion.div 
                  className="card-glass p-4 cursor-pointer"
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: "0 8px 25px rgba(234, 179, 8, 0.3)",
                    y: -3
                  }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <motion.div 
                    className="text-xl font-bold text-yellow-600 dark:text-yellow-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byPriority.medium}
                  </motion.div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">🟡 Medium</div>
                </motion.div>
                <motion.div 
                  className="card-glass p-4 cursor-pointer"
                  whileHover={{ 
                    scale: 1.03, 
                    boxShadow: "0 8px 25px rgba(34, 197, 94, 0.3)",
                    y: -3
                  }}
                  whileTap={{ scale: 0.98 }}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                >
                  <motion.div 
                    className="text-xl font-bold text-green-600 dark:text-green-400"
                    whileHover={{ scale: 1.1 }}
                  >
                    {stats.byPriority.low}
                  </motion.div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">🟢 Low</div>
                </motion.div>
              </div>

              {/* Agent Metrics */}
              {isAgent && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="card-glass p-4 bg-red-50 dark:bg-red-900/20">
                    <div className="text-xl font-bold text-red-600 dark:text-red-400">
                      {stats.metrics.unassigned}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Unassigned</div>
                  </div>
                  <div className="card-glass p-4 bg-orange-50 dark:bg-orange-900/20">
                    <div className="text-xl font-bold text-orange-600 dark:text-orange-400">
                      {stats.metrics.noResponse}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">No Response</div>
                  </div>
                  <div className="card-glass p-4 bg-blue-50 dark:bg-blue-900/20">
                    <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                      {stats.metrics.avgResponseTime ? `${stats.metrics.avgResponseTime}m` : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Avg Response</div>
                  </div>
                  <div className="card-glass p-4 bg-purple-50 dark:bg-purple-900/20">
                    <div className="text-xl font-bold text-purple-600 dark:text-purple-400">
                      {stats.metrics.avgResolutionTime ? `${stats.metrics.avgResolutionTime}h` : 'N/A'}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">Avg Resolution</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dashboardCards.map((card, idx) => (
              <HoverScale key={idx} scale={1.05}>
                <Link href={card.href}>
                  <motion.div
                    className={`card-glass p-8 cursor-pointer h-full bg-gradient-to-br ${card.color}/10`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1, duration: 0.5 }}
                    whileHover={{
                      y: -5,
                      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)'
                    }}
                  >
                    <motion.div
                      className="text-5xl mb-4"
                      whileHover={{ scale: 1.2, rotate: 10 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      {card.icon}
                    </motion.div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {card.title}
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400">
                      {card.desc}
                    </p>
                  </motion.div>
                </Link>
              </HoverScale>
            ))}
          </div>

          {/* Recent Tickets Section - Only for Agents */}
          {isAgent && recentTickets.length > 0 && (
            <motion.div
              className="mt-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <motion.h2 
                className="text-3xl font-bold text-gray-900 dark:text-white mb-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                🎫 Recent Tickets
              </motion.h2>
              <div className="space-y-4">
                {recentTickets.map((ticket, idx) => (
                  <motion.div
                    key={ticket.id}
                    className="card-glass p-6 relative overflow-hidden"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ 
                      scale: 1.02,
                      boxShadow: "0 15px 40px rgba(0,0,0,0.15)",
                      y: -5
                    }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-mono text-gray-500 dark:text-gray-400">
                            {ticket.ticketNumber}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            ticket.status === 'open' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                            ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                            ticket.status === 'resolved' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                          }`}>
                            {getStatusLabel(ticket.status)}
                          </span>
                          <span className="text-sm">
                            {ticket.priority === 'high' ? '🟠' : ticket.priority === 'medium' ? '🟡' : '🟢'} {getPriorityLabel(ticket.priority)}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                          {ticket.title}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                          {ticket.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>👤 {ticket.createdBy.name}</span>
                          <span>💬 {ticket.commentCount} comments</span>
                          <span>🕒 {new Date(ticket.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <Link href={`/dashboard/tickets/${ticket.id}`}>
                        <motion.button 
                          className="btn btn-secondary text-sm ml-4"
                          whileHover={{ scale: 1.05, boxShadow: "0 5px 15px rgba(0,0,0,0.2)" }}
                          whileTap={{ scale: 0.95 }}
                        >
                          View Details
                        </motion.button>
                      </Link>
                    </div>

                    {/* Quick Comment Section */}
                    <motion.div 
                      className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ delay: 0.2 }}
                    >
                      {/* Success/Error Messages */}
                      {commentSuccess[ticket.id] && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mb-3 p-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-sm"
                        >
                          Comment added successfully! ✓
                        </motion.div>
                      )}
                      {commentError[ticket.id] && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mb-3 p-2 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm"
                        >
                          {commentError[ticket.id]}
                        </motion.div>
                      )}
                      
                      <div className="flex gap-2">
                        <motion.input
                          type="text"
                          placeholder="Quick reply..."
                          value={commentText[ticket.id] || ''}
                          onChange={(e) => setCommentText({ ...commentText, [ticket.id]: e.target.value })}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleAddComment(ticket.id);
                            }
                          }}
                          className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 transition-all"
                          whileFocus={{ scale: 1.02, borderColor: "#a855f7" }}
                        />
                        <motion.button
                          onClick={() => handleAddComment(ticket.id)}
                          disabled={submittingComment === ticket.id || !commentText[ticket.id]?.trim()}
                          className="btn btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          whileHover={submittingComment !== ticket.id ? { scale: 1.05, boxShadow: "0 5px 15px rgba(168, 85, 247, 0.4)" } : {}}
                          whileTap={submittingComment !== ticket.id ? { scale: 0.95 } : {}}
                        >
                          {submittingComment === ticket.id ? (
                            <motion.span
                              animate={{ rotate: 360 }}
                              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              className="inline-block"
                            >
                              ⏳
                            </motion.span>
                          ) : (
                            '💬 Reply'
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </FadeInUp>
      </div>
    </div>
  );
}
