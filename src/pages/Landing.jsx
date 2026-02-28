import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Play, Music, Headphones, Radio, Sparkles, Zap, 
  Heart, TrendingUp, Disc3, Volume2,
  ChevronRight, Shield, Smartphone
} from 'lucide-react';

const Landing = () => {
  const features = [
    {
      icon: Music,
      title: 'Vast Music Library',
      description: 'Access thousands of tracks from independent artists worldwide via Jamendo',
      gradient: 'from-violet-500 to-purple-600'
    },
    {
      icon: Headphones,
      title: 'High Quality Audio',
      description: 'Stream music in crystal clear quality for the best listening experience',
      gradient: 'from-cyan-500 to-blue-600'
    },
    {
      icon: Radio,
      title: 'Smart Mood Playlists',
      description: 'AI-curated playlists that match your current vibe and mood',
      gradient: 'from-pink-500 to-rose-600'
    },
    {
      icon: Zap,
      title: 'Real-time Streaming',
      description: 'Instant playback with smooth streaming on any connection',
      gradient: 'from-amber-500 to-orange-600'
    },
    {
      icon: Shield,
      title: 'Licensed Music',
      description: 'All tracks are properly licensed through Jamendo for legal streaming',
      gradient: 'from-emerald-500 to-green-600'
    },
    {
      icon: Smartphone,
      title: 'Personal Analytics',
      description: 'Track your listening habits and discover your music preferences',
      gradient: 'from-indigo-500 to-blue-600'
    }
  ];

  return (
    <div className="min-h-screen bg-dark-950 text-white overflow-x-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary-500/20 rounded-full blur-[150px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-accent-500/20 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/10 rounded-full blur-[200px]" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 px-6 py-4 lg:px-12">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-accent-500/30">
              <Music className="w-6 h-6 text-white" />
            </div>
            <span className="font-display text-2xl font-bold bg-gradient-to-r from-white to-dark-300 bg-clip-text text-transparent">
              VibeTunes
            </span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <Link 
              to="/login" 
              className="px-5 py-2.5 text-dark-300 hover:text-white transition-colors font-medium"
            >
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="px-6 py-2.5 bg-gradient-to-r from-primary-500 to-accent-500 rounded-xl font-semibold 
                       hover:shadow-lg hover:shadow-accent-500/30 transition-all hover:scale-105"
            >
              Get Started Free
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 px-6 pt-12 pb-24 lg:px-12 lg:pt-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
                <Sparkles className="w-4 h-4 text-accent-400" />
                <span className="text-sm text-dark-300">Powered by Jamendo API</span>
              </div>

              <h1 className="text-5xl lg:text-7xl font-display font-bold leading-tight mb-6">
                Feel Every
                <span className="block bg-gradient-to-r from-primary-400 via-accent-400 to-violet-400 bg-clip-text text-transparent">
                  Beat & Vibe
                </span>
              </h1>

              <p className="text-xl text-dark-300 mb-8 max-w-lg leading-relaxed">
                Discover thousands of licensed tracks, create perfect playlists, and let AI curate music 
                that matches your mood. Your personal music streaming experience starts here.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link 
                  to="/register"
                  className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary-500 to-accent-500 
                           rounded-2xl font-semibold text-lg hover:shadow-xl hover:shadow-accent-500/30 
                           transition-all hover:scale-105"
                >
                  <Play className="w-5 h-5" />
                  Start Listening
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  to="/login"
                  className="inline-flex items-center gap-3 px-8 py-4 glass rounded-2xl font-semibold text-lg 
                                 hover:bg-white/10 transition-all border border-white/10"
                >
                  <Volume2 className="w-5 h-5" />
                  Sign In
                </Link>
              </div>
            </motion.div>

            {/* Hero Visual */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <div className="relative">
                {/* Main Player Card */}
                <div className="glass-card p-6 rounded-3xl border border-white/10 shadow-2xl">
                  <div className="flex items-center gap-6 mb-6">
                    <div className="relative">
                      <img
                        src="https://picsum.photos/200?random=1"
                        className="w-24 h-24 rounded-2xl object-cover shadow-lg"
                        alt="Album"
                      />
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-accent-500 rounded-full flex items-center justify-center shadow-lg">
                        <Play className="w-4 h-4 text-white ml-0.5" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold mb-1">Discover New Music</h3>
                      <p className="text-dark-400">Independent Artists</p>
                      <div className="mt-3 flex items-center gap-2">
                        <Heart className="w-4 h-4 text-red-400 fill-current" />
                        <span className="text-sm text-dark-400">Licensed tracks</span>
                      </div>
                    </div>
                  </div>

                  {/* Waveform */}
                  <div className="flex items-end gap-1 h-16 mb-4">
                    {[...Array(40)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-primary-500 to-accent-500 rounded-full"
                        initial={{ height: '20%' }}
                        animate={{ height: `${20 + Math.random() * 80}%` }}
                        transition={{
                          duration: 0.5,
                          repeat: Infinity,
                          repeatType: 'reverse',
                          delay: i * 0.05
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-sm text-dark-400 mb-2">
                    <span>1:24</span>
                    <span>3:45</span>
                  </div>
                  <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
                    <div className="h-full w-2/5 bg-gradient-to-r from-primary-500 to-accent-500 rounded-full" />
                  </div>
                </div>

                {/* Floating Cards */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -top-8 -right-8 glass-card p-4 rounded-2xl border border-white/10 shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Trending Now</p>
                      <p className="text-xs text-dark-400">Popular tracks</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute -bottom-4 -left-8 glass-card p-4 rounded-2xl border border-white/10 shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center">
                      <Disc3 className="w-5 h-5 text-white animate-spin" style={{ animationDuration: '3s' }} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Now Playing</p>
                      <p className="text-xs text-dark-400">Hi-Fi Streaming</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 px-6 py-20 lg:px-12">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl lg:text-5xl font-display font-bold mb-6">
              Everything You Need to
              <span className="block bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                Experience Music
              </span>
            </h2>
            <p className="text-xl text-dark-400 max-w-2xl mx-auto">
              Packed with powerful features designed to enhance every moment of your listening journey
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group glass-card p-6 rounded-2xl border border-white/5 hover:border-white/10 
                         transition-all duration-300 hover:shadow-xl hover:shadow-accent-500/10"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} 
                              flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-dark-400 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mood Playlists Showcase */}
      <section className="relative z-10 px-6 py-20 lg:px-12 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl lg:text-5xl font-display font-bold mb-6">
                Music That
                <span className="block bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
                  Matches Your Mood
                </span>
              </h2>
              <p className="text-xl text-dark-400 mb-8 leading-relaxed">
                Our AI analyzes your listening patterns and current mood to create the perfect playlist. 
                Whether you're working out, relaxing, or celebrating - we've got the soundtrack.
              </p>

              <div className="space-y-4">
                {['Energetic', 'Chill', 'Romantic', 'Focus'].map((mood, i) => (
                  <motion.div
                    key={mood}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-4 p-4 glass rounded-xl border border-white/5 
                             hover:border-accent-500/30 transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-500/20 to-primary-500/20 
                                  flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Sparkles className="w-5 h-5 text-accent-400" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{mood} Vibes</h4>
                      <p className="text-sm text-dark-400">Curated tracks for your mood</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-dark-500 group-hover:text-accent-400 
                                           group-hover:translate-x-1 transition-all" />
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative hidden lg:block"
            >
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.05, rotate: i % 2 === 0 ? 2 : -2 }}
                    className="glass-card rounded-2xl overflow-hidden shadow-xl"
                  >
                    <img
                      src={`https://picsum.photos/300?random=${i + 10}`}
                      className="w-full aspect-square object-cover"
                      alt="Playlist"
                    />
                    <div className="p-4">
                      <h4 className="font-semibold truncate">Mood Mix #{i}</h4>
                      <p className="text-sm text-dark-400">{20 + i * 5} tracks</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 px-6 py-20 lg:px-12">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative glass-card rounded-3xl p-12 text-center overflow-hidden border border-white/10"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 via-transparent to-accent-500/10" />
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl 
                            bg-gradient-to-br from-primary-500 to-accent-500 mb-8 shadow-xl shadow-accent-500/30">
                <Headphones className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-4xl lg:text-5xl font-display font-bold mb-6">
                Ready to Start Your
                <span className="block bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                  Musical Journey?
                </span>
              </h2>
              <p className="text-xl text-dark-400 mb-8 max-w-xl mx-auto">
                Create your free account and start discovering amazing music from independent artists.
              </p>
              <Link
                to="/register"
                className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-primary-500 to-accent-500 
                         rounded-2xl font-semibold text-xl hover:shadow-xl hover:shadow-accent-500/30 
                         transition-all hover:scale-105"
              >
                <Play className="w-6 h-6" />
                Get Started - It's Free
                <ChevronRight className="w-6 h-6" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-12 lg:px-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <Music className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-xl font-bold">VibeTunes</span>
            </div>

            <p className="text-dark-400 text-sm text-center">
              © 2026 VibeTunes. Powered by Jamendo API. All music is licensed for streaming.
            </p>

            <div className="flex items-center gap-6 text-dark-400 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="https://www.jamendo.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Jamendo</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
