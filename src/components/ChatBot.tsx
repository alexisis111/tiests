import React, { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Привет! Я ваш помощник по выбору товаров. Какие товары вас интересуют?',
      sender: 'bot',
      timestamp: new Date(),
    }
  ]);
  const [inputValue, setInputValue] = useState('');

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSendMessage = () => {
    if (inputValue.trim() === '') return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');

    // Simulate bot response after a delay
    setTimeout(() => {
      const botResponses = [
        'Отличный выбор! У нас есть несколько вариантов в этой категории.',
        'Я могу порекомендовать товары, основываясь на ваших предпочтениях.',
        'Расскажите немного больше о том, что вы ищете?',
        'Уточните, пожалуйста, ваш бюджет или предпочтения по характеристикам.',
        'На основе вашего запроса могу предложить следующие товары...'
      ];
      
      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
      
      const botMessage: Message = {
        id: Date.now().toString(),
        text: randomResponse,
        sender: 'bot',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="chat-bot-container">
      {/* Floating Chat Icon */}
      {!isOpen && (
        <button
          onClick={toggleChat}
          className="floating-chat-icon"
          aria-label="Открыть чат с помощником"
        >
          <MessageCircle className="icon" size={28} />
          <span className="pulse-ring"></span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="chat-window" onClick={(e) => e.stopPropagation()}>
          <div className="chat-header">
            <div className="header-content">
              <MessageCircle size={20} />
              <h3>Помощник по выбору товаров</h3>
              <button
                onClick={toggleChat}
                className="close-button"
                aria-label="Закрыть чат"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="chat-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`message ${message.sender}`}
              >
                <div className="message-content">
                  {message.text}
                </div>
                <div className="timestamp">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
          </div>

          <div className="chat-input-area">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Напишите сообщение..."
              rows={1}
              className="chat-input"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim()}
              className="send-button"
              aria-label="Отправить сообщение"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;