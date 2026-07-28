import { useState, useRef, useEffect } from 'react';
import { useChatStore } from '../../stores/chatStore';
import { useLobbyStore } from '../../stores/lobbyStore';
import { useSocket } from '../../hooks/useSocket';

export function ChatPanel() {
  const { messages } = useChatStore();
  const { playerId } = useLobbyStore();
  const { emit } = useSocket();
  const [input, setInput] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    emit('chat:send', { message: input.trim() });
    setInput('');
  };

  const unreadCount = isOpen ? 0 : messages.filter((m) => !m.isSystem && m.playerId !== playerId).length;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {isOpen && (
        <div className="mb-2 w-80 h-96 glass rounded-xl overflow-hidden flex flex-col">
          <div className="p-3 border-b border-dark-600 flex items-center justify-between">
            <span className="font-semibold text-sm">Chat</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white text-lg"
            >
              ×
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`text-sm ${msg.isSystem ? 'text-gray-500 italic text-center' : ''}`}
              >
                {!msg.isSystem && (
                  <span className={`font-semibold ${msg.playerId === playerId ? 'text-accent-blue' : 'text-accent-gold'}`}>
                    {msg.playerName}:
                  </span>
                )}
                <span className="text-gray-300 ml-1">{msg.message}</span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-dark-600">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Type a message..."
                className="input-field text-sm flex-1"
                maxLength={500}
              />
              <button onClick={handleSend} className="btn-primary px-3 py-1 text-sm">
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-12 h-12 bg-dark-700 rounded-full flex items-center justify-center text-lg hover:bg-dark-600 transition-colors shadow-lg"
      >
        💬
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-red rounded-full text-[10px] font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
}
