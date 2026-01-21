import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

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
      return `<pre style="background-color: #1f2937; color: #f3f4f6; padding: 12px; border-radius: 8px; overflow-x: auto; margin: 8px 0; font-family: monospace; font-size: 14px;"><code>${code.trim()}</code></pre>`;
    });
    
    // Inline code (before other formatting)
    html = html.replace(/`([^`\n]+)`/g, '<code style="background-color: #e5e7eb; color: #dc2626; padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 14px;">$1</code>');
    
    // Headers (before bold/italic)
    html = html.replace(/^### (.+)$/gm, '<h3 style="font-size: 18px; font-weight: bold; margin-top: 16px; margin-bottom: 8px;">$1</h3>');
    html = html.replace(/^## (.+)$/gm, '<h2 style="font-size: 20px; font-weight: bold; margin-top: 16px; margin-bottom: 8px;">$1</h2>');
    html = html.replace(/^# (.+)$/gm, '<h1 style="font-size: 24px; font-weight: bold; margin-top: 16px; margin-bottom: 8px;">$1</h1>');
    
    // Bold (before italic)
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong style="font-weight: bold;">$1</strong>');
    
    // Italic
    html = html.replace(/\*([^*]+)\*/g, '<em style="font-style: italic;">$1</em>');
    
    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" style="color: #2563eb; text-decoration: underline;" target="_blank" rel="noopener noreferrer">$1</a>');
    
    // Unordered lists
    html = html.replace(/^\* (.+)$/gm, '<li style="margin-left: 24px; list-style-type: disc;">$1</li>');
    html = html.replace(/^- (.+)$/gm, '<li style="margin-left: 24px; list-style-type: disc;">$1</li>');
    
    // Ordered lists
    html = html.replace(/^\d+\. (.+)$/gm, '<li style="margin-left: 24px; list-style-type: decimal;">$1</li>');
    
    // Paragraphs (double line breaks)
    html = html.replace(/\n\n/g, '<br/><br/>');
    
    // Single line breaks
    html = html.replace(/\n/g, '<br/>');
    
    return html;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');

    try {
      const response = await fetch('http://localhost:8080/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: currentInput }),
      });

      const data = await response.json();
      const botMessage = {
        role: 'bot',
        content: data.message
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        role: 'bot',
        content: 'Sorry, I could not connect to the server. Make sure the Spring Boot API is running on port 8080.'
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
      padding: '16px',
      borderBottom: '1px solid #e5e7eb',
      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
    },
    headerTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#1f2937',
      margin: 0
    },
    messagesContainer: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px'
    },
    messageWrapper: {
      display: 'flex',
      marginBottom: '16px'
    },
    messageWrapperUser: {
      justifyContent: 'flex-end'
    },
    messageWrapperBot: {
      justifyContent: 'flex-start'
    },
    messageBubble: {
      maxWidth: '70%',
      padding: '12px 16px',
      borderRadius: '8px',
      wordBreak: 'break-word'
    },
    messageBubbleUser: {
      backgroundColor: '#3b82f6',
      color: 'white'
    },
    messageBubbleBot: {
      backgroundColor: 'white',
      color: '#1f2937',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
    },
    inputContainer: {
      backgroundColor: 'white',
      borderTop: '1px solid #e5e7eb',
      padding: '16px'
    },
    inputWrapper: {
      display: 'flex',
      gap: '8px',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    input: {
      flex: 1,
      padding: '12px 16px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      fontSize: '14px',
      outline: 'none'
    },
    button: {
      backgroundColor: '#3b82f6',
      color: 'white',
      padding: '12px 16px',
      borderRadius: '8px',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'background-color 0.2s'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Chatbot</h1>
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
                <div 
                  style={{ whiteSpace: 'pre-wrap' }}
                  dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }} 
                />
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
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
          />
          <button
            onClick={handleSend}
            style={styles.button}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
