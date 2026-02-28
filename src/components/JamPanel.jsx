import { useState, useEffect, useRef } from 'react';
import { 
  X, Users, Copy, Check, Send, Crown, 
  Play, Pause, Music2, MessageCircle, LogOut
} from 'lucide-react';
import useJamStore from '../stores/jamStore';
import useAuthStore from '../stores/authStore';
import usePlayerStore from '../stores/playerStore';
import toast from 'react-hot-toast';

const JamPanel = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { 
    sessionCode, 
    isHost, 
    hostUsername,
    participants, 
    messages,
    createSession, 
    joinSession, 
    leaveSession,
    sendMessage,
    connect,
    syncPlayback
  } = useJamStore();
  
  const { currentTrack, isPlaying, currentTime } = usePlayerStore();
  
  const [joinCode, setJoinCode] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('participants');
  
  const messagesEndRef = useRef(null);
  const syncIntervalRef = useRef(null);

  // Auto scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Connect on mount
  useEffect(() => {
    if (isOpen) {
      connect();
    }
  }, [isOpen, connect]);

  // Sync playback periodically (host only)
  useEffect(() => {
    if (isHost && sessionCode && currentTrack) {
      // Initial sync
      syncPlayback(currentTrack, isPlaying, currentTime);
      
      // Periodic sync every 5 seconds
      syncIntervalRef.current = setInterval(() => {
        const playerState = usePlayerStore.getState();
        syncPlayback(playerState.currentTrack, playerState.isPlaying, playerState.currentTime);
      }, 5000);
      
      return () => {
        if (syncIntervalRef.current) {
          clearInterval(syncIntervalRef.current);
        }
      };
    }
  }, [isHost, sessionCode, currentTrack, isPlaying, syncPlayback]);

  // Sync on play/pause change
  useEffect(() => {
    if (isHost && sessionCode) {
      syncPlayback(currentTrack, isPlaying, currentTime);
    }
  }, [isPlaying]);

  const handleCreateSession = () => {
    if (!user) {
      toast.error('Please login to create a session');
      return;
    }
    createSession(user.id, user.username);
  };

  const handleJoinSession = () => {
    if (!user) {
      toast.error('Please login to join a session');
      return;
    }
    if (!joinCode.trim()) {
      toast.error('Please enter a session code');
      return;
    }
    joinSession(joinCode.trim(), user.id, user.username);
  };

  const handleCopyCode = async () => {
    if (sessionCode) {
      await navigator.clipboard.writeText(sessionCode);
      setCopied(true);
      toast.success('Code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (chatInput.trim()) {
      sendMessage(chatInput);
      setChatInput('');
    }
  };

  const handleLeaveSession = () => {
    leaveSession();
    toast.success('Left the Jam session');
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-[90]"
        onClick={onClose}
      />
      
      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-[90px] w-[400px] glass-deep z-[95] 
                    flex flex-col animate-slide-in border-l border-[var(--glass-border)]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--glass-border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-500 to-purple-600 
                          flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[rgb(var(--text-primary))]">
                {sessionCode ? 'Jam Session' : 'Listen Together'}
              </h2>
              <p className="text-xs text-[rgb(var(--text-muted))]">
                {sessionCode ? `${participants.length} listening` : 'Start or join a session'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[rgba(var(--text-primary),0.08)] transition-colors"
          >
            <X className="w-5 h-5 text-[rgb(var(--text-muted))]" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {!sessionCode ? (
            // No active session - show create/join options
            <div className="p-5 space-y-6">
              {/* Create Session */}
              <div className="glass-card p-5">
                <h3 className="text-base font-semibold text-[rgb(var(--text-primary))] mb-2">
                  Start a Jam
                </h3>
                <p className="text-sm text-[rgb(var(--text-muted))] mb-4">
                  Create a session and invite friends to listen together in real-time.
                </p>
                <button
                  onClick={handleCreateSession}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Music2 className="w-4 h-4" />
                  Start Jam Session
                </button>
              </div>

              {/* Join Session */}
              <div className="glass-card p-5">
                <h3 className="text-base font-semibold text-[rgb(var(--text-primary))] mb-2">
                  Join a Jam
                </h3>
                <p className="text-sm text-[rgb(var(--text-muted))] mb-4">
                  Enter a session code to join your friend's listening party.
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code (e.g., ABC123)"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleJoinSession()}
                    className="input-field flex-1 uppercase tracking-widest text-center font-mono"
                    maxLength={6}
                  />
                  <button
                    onClick={handleJoinSession}
                    className="btn-secondary px-4"
                    disabled={!joinCode.trim()}
                  >
                    Join
                  </button>
                </div>
              </div>

              {/* Info */}
              <div className="text-center text-sm text-[rgb(var(--text-muted))]">
                <p>Everyone in a Jam hears the same music at the same time!</p>
              </div>
            </div>
          ) : (
            // Active session
            <div className="flex flex-col h-full">
              {/* Session Info */}
              <div className="px-5 py-4 border-b border-[var(--glass-border)] bg-gradient-to-r from-fuchsia-500/10 to-purple-500/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {isHost && (
                      <span className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 text-amber-400 
                                     rounded-full text-[10px] font-semibold">
                        <Crown className="w-3 h-3" />
                        HOST
                      </span>
                    )}
                    <span className="text-sm text-[rgb(var(--text-secondary))]">
                      {hostUsername}'s Jam
                    </span>
                  </div>
                  <button
                    onClick={handleLeaveSession}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs text-red-400 
                             hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Leave
                  </button>
                </div>
                
                {/* Session Code */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex items-center justify-center gap-2 py-2 px-4 
                                bg-[rgba(var(--bg-primary),0.5)] rounded-lg border border-[var(--glass-border)]">
                    <span className="text-lg font-mono font-bold tracking-[0.3em] text-[rgb(var(--text-primary))]">
                      {sessionCode}
                    </span>
                  </div>
                  <button
                    onClick={handleCopyCode}
                    className="p-2.5 rounded-lg bg-fuchsia-500/20 hover:bg-fuchsia-500/30 
                             text-fuchsia-400 transition-colors"
                    title="Copy code"
                  >
                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Now Playing (if host) */}
              {currentTrack && (
                <div className="px-5 py-3 border-b border-[var(--glass-border)]">
                  <p className="text-[10px] font-semibold text-[rgb(var(--text-muted))] uppercase mb-2">
                    Now Playing
                  </p>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={currentTrack.thumbnail || '/placeholder-album.jpg'}
                        alt={currentTrack.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                      {isPlaying && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                          <div className="flex gap-0.5 h-4 items-end">
                            {[1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className="w-0.5 bg-white rounded-full music-bar"
                                style={{ height: `${6 + i * 3}px`, animationDelay: `${i * 0.1}s` }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-[rgb(var(--text-primary))] truncate">
                        {currentTrack.name}
                      </h4>
                      <p className="text-xs text-[rgb(var(--text-muted))] truncate">
                        {currentTrack.artist_name}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Tabs */}
              <div className="flex border-b border-[var(--glass-border)]">
                <button
                  onClick={() => setActiveTab('participants')}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'participants' 
                      ? 'text-fuchsia-400 border-b-2 border-fuchsia-400' 
                      : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]'
                  }`}
                >
                  <Users className="w-4 h-4 inline mr-1.5" />
                  Listeners ({participants.length})
                </button>
                <button
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeTab === 'chat' 
                      ? 'text-fuchsia-400 border-b-2 border-fuchsia-400' 
                      : 'text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text-primary))]'
                  }`}
                >
                  <MessageCircle className="w-4 h-4 inline mr-1.5" />
                  Chat
                </button>
              </div>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto">
                {activeTab === 'participants' ? (
                  <div className="p-4 space-y-2">
                    {participants.map((p) => (
                      <div
                        key={p.userId}
                        className="flex items-center gap-3 p-3 rounded-xl bg-[rgba(var(--text-primary),0.03)]"
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 
                                      flex items-center justify-center text-sm font-semibold text-white">
                          {p.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-[rgb(var(--text-primary))]">
                              {p.username}
                            </span>
                            {p.isHost && (
                              <Crown className="w-4 h-4 text-amber-400" />
                            )}
                          </div>
                          <span className="text-xs text-[rgb(var(--text-muted))]">
                            {p.isHost ? 'Host' : 'Listening'}
                          </span>
                        </div>
                        <div className="flex gap-0.5 h-3 items-end">
                          {[1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="w-0.5 bg-fuchsia-400 rounded-full music-bar"
                              style={{ height: `${4 + i * 2}px`, animationDelay: `${i * 0.15}s` }}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                      {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center py-8">
                          <MessageCircle className="w-10 h-10 text-[rgb(var(--text-muted))] opacity-50 mb-2" />
                          <p className="text-sm text-[rgb(var(--text-muted))]">No messages yet</p>
                          <p className="text-xs text-[rgb(var(--text-muted))] opacity-70">
                            Start the conversation!
                          </p>
                        </div>
                      ) : (
                        messages.map((msg, index) => (
                          <div
                            key={index}
                            className={`flex gap-2 ${msg.userId === user?.id ? 'flex-row-reverse' : ''}`}
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 
                                          flex items-center justify-center text-xs font-semibold text-white flex-shrink-0">
                              {msg.username.charAt(0).toUpperCase()}
                            </div>
                            <div className={`max-w-[70%] ${msg.userId === user?.id ? 'text-right' : ''}`}>
                              <p className="text-xs text-[rgb(var(--text-muted))] mb-0.5">
                                {msg.username}
                              </p>
                              <div className={`px-3 py-2 rounded-2xl text-sm ${
                                msg.userId === user?.id 
                                  ? 'bg-fuchsia-500/20 text-fuchsia-200' 
                                  : 'bg-[rgba(var(--text-primary),0.05)] text-[rgb(var(--text-primary))]'
                              }`}>
                                {msg.text}
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-[var(--glass-border)]">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Type a message..."
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          className="input-field flex-1 py-2"
                        />
                        <button
                          type="submit"
                          disabled={!chatInput.trim()}
                          className="p-2.5 rounded-xl bg-fuchsia-500 text-white disabled:opacity-50 
                                   hover:bg-fuchsia-600 transition-colors"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default JamPanel;
