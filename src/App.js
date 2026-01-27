import { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw } from 'lucide-react';

export function App() {
  
  const [messages, setMessages] = useState([
    { role: 'bot', content: '¡Hola! ¿En qué puedo ayudarte hoy?' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const parseMarkdown = (text) => {
    if (!text) return '';
    let html = text;
    
    // Code blocks (must come first)
    html = html.replace(/```(\w+)?\s*\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<div style="background-color: #1f2937; color: #f9fafb; padding: 16px; border-radius: 8px; margin: 8px 0; overflow-x: auto;"><pre style="margin: 0; white-space: pre-wrap;">${code.trim()}</pre></div>`;
    });
    
    // Inline code (before other formatting)
    html = html.replace(/`([^`\n]+)`/g, '<code style="background-color: #f3f4f6; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 0.9em;">$1</code>');
    
    // Headers (before bold/italic)
    html = html.replace(/^### (.+)$/gm, '<h3 style="margin: 12px 0 8px 0; font-size: 1.1em; font-weight: 600;">$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2 style="margin: 16px 0 8px 0; font-size: 1.3em; font-weight: 600;">$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1 style="margin: 16px 0 8px 0; font-size: 1.5em; font-weight: 600;">$1</h1>');
    
    // Bold (before italic)
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color: #3b82f6; text-decoration: underline;" target="_blank" rel="noopener noreferrer">$1</a>');
    
    // Unordered lists
    html = html.replace(/^\* (.+)$/gm, '<li style="margin-left: 20px;">$1</li>');
    html = html.replace(/^- (.+)$/gm, '<li style="margin-left: 20px;">$1</li>');
    
    // Ordered lists
    html = html.replace(/^\d+\. (.+)$/gm, '<li style="margin-left: 20px;">$1</li>');
    
    // Paragraphs (double line breaks)
    html = html.replace(/\n\n/g, '<br /><br />');
    
    // Single line breaks
    html = html.replace(/\n/g, '<br />');
    
    return html;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleReset = async () => {
    try {
      await fetch(`${process.env.REACT_APP_API_URL}/api/chat/reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      // Reset messages to initial state
      setMessages([
        { role: 'bot', content: '¡Hola! ¿En qué puedo ayudarte hoy?' }
      ]);
      setInput('');
    } catch (error) {
      console.error('Error resetting chat:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');

    const podName = process.env.REACT_APP_POD_NAME || 'unknown-pod';
    console.log(`Sending message from pod: ${podName}`);

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/api/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: currentInput }),
      });

      const data = await response.json();

      const botMessage = { role: 'bot', content: data.message };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        role: 'bot',
        content: `Sorry, I could not connect to the server. Make sure the Spring Boot API is running on ${process.env.REACT_APP_API_URL}.`
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      backgroundColor: '#f3f4f6'
    },
    header: {
      backgroundColor: 'white',
      padding: '16px 24px',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 2px 4px rgba(0,0,0,0.08)',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px'
    },
    headerTitle: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#1f2937',
      margin: 0,
      background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text'
    },
    resetButton: {
      backgroundColor: '#f3f4f6',
      color: '#6b7280',
      padding: '10px 16px',
      borderRadius: '8px',
      border: '1px solid #e5e7eb',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
    },
    messagesContainer: {
      flex: 1,
      overflowY: 'auto',
      padding: '24px',
      background: 'linear-gradient(to bottom, #f9fafb 0%, #f3f4f6 100%)'
    },
    messageWrapper: {
      display: 'flex',
      marginBottom: '16px',
      animation: 'fadeIn 0.3s ease-in'
    },
    messageWrapperUser: {
      justifyContent: 'flex-end'
    },
    messageWrapperBot: {
      justifyContent: 'flex-start'
    },
    messageBubble: {
      maxWidth: '70%',
      padding: '14px 18px',
      borderRadius: '16px',
      wordBreak: 'break-word',
      lineHeight: '1.5'
    },
    messageBubbleUser: {
      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      color: 'white',
      boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)',
      borderBottomRightRadius: '4px'
    },
    messageBubbleBot: {
      backgroundColor: 'white',
      color: '#1f2937',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      border: '1px solid #e5e7eb',
      borderBottomLeftRadius: '4px'
    },
    inputContainer: {
      backgroundColor: 'white',
      borderTop: '1px solid #e5e7eb',
      padding: '20px 24px',
      boxShadow: '0 -2px 8px rgba(0,0,0,0.05)'
    },
    inputWrapper: {
      display: 'flex',
      gap: '12px',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    input: {
      flex: 1,
      padding: '14px 18px',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      fontSize: '15px',
      outline: 'none',
      transition: 'all 0.2s',
      fontFamily: 'inherit'
    },
    sendButton: {
      background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
      color: 'white',
      padding: '14px 20px',
      borderRadius: '12px',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s',
      boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)',
      fontWeight: '500'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 style={styles.headerTitle}>Chatbot</h1>
        </div>
        <button
          onClick={handleReset}
          style={styles.resetButton}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#fee2e2';
            e.target.style.color = '#ef4444';
            e.target.style.borderColor = '#fecaca';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 4px 6px rgba(239, 68, 68, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#f3f4f6';
            e.target.style.color = '#6b7280';
            e.target.style.borderColor = '#e5e7eb';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';
          }}
        >
          <RotateCcw size={16} />
          Reiniciar Chat
        </button>
      </div>

      {/* Messages */}
      <div style={styles.messagesContainer}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              ...styles.messageWrapper,
              ...(msg.role === 'user' ? styles.messageWrapperUser : styles.messageWrapperBot)
            }}
          >
            <div
              style={{
                ...styles.messageBubble,
                ...(msg.role === 'user' ? styles.messageBubbleUser : styles.messageBubbleBot)
              }}
            >
              {msg.role === 'bot' ? (
                <div dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }} />
              ) : (
                msg.content
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={styles.inputContainer}>
        <div style={styles.inputWrapper}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Escriba su mensaje..."
            style={styles.input}
            onFocus={(e) => {
              e.target.style.borderColor = '#3b82f6';
              e.target.style.boxShadow = '0 0 0 3px rgba(59, 130, 246, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e5e7eb';
              e.target.style.boxShadow = 'none';
            }}
          />
          <button
            onClick={handleSend}
            style={styles.sendButton}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 12px rgba(59, 130, 246, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 6px rgba(59, 130, 246, 0.3)';
            }}
          >
            <Send size={18} />
            Enviar
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;