'use client'
import Image from "next/image";
import Message from "@/app/components/Message";
import { useEffect, useState, useRef } from "react";
import { addMessage, getMessages, deleteMessage, updateMessage } from "@/server/allApi";
import { initializeSocket, getSocket } from "@/server/socket";
import serverURL from "@/server/serverURL";

 const DMItem = ({ name, status, imgId }: { name: string, status: 'online' | 'offline', imgId: string }) => (
  <a className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors" href="#">
    <div className="relative">
      <div className="w-8 h-8 rounded-full bg-slate-200" />
      <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-white dark:border-[#111618] rounded-full ${status === 'online' ? 'bg-green-500' : 'bg-slate-400'}`} />
    </div>
    <span className="flex-1 truncate">{name}</span>
  </a>
);

interface MessageData {
  id: number;
  user_id: number;
  message: string;
  created_at: string;
  user_name: string;
  user_email: string;
}

export default function Landing() {
  const [userId, setUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageData[]>([]);
   const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSendMessage = async (e: React.MouseEvent<HTMLButtonElement>): Promise<void> => {
    e.preventDefault()
    try{
    const data={
      user_id:userId,
      message:message,
      created_at:new Date().toISOString(),
      user_name:localStorage.getItem('userName') || 'You',
      user_email:localStorage.getItem('userEmail') || ''
    }
    console.log(data);
    const response=await addMessage(data)
    console.log(response);  
    if(response.data && response.data.success){
      const newMessage = response.data.data;
      
      // Emit the message via socket for real-time updates
      const socket = getSocket();
      if (socket) {
        socket.emit('send_message', newMessage);
      }
      
      setMessage('')
    }
    }catch(error){
      console.error('Error adding message:', error);
    }    
  };

  const handleDeleteMessage = async (id: number): Promise<void> => {
    try {
      const response = await deleteMessage(id);
      if (response.data && response.data.success) {
        console.log("Message deleted successfully");
        
        // Update local state to remove the deleted message
        setMessages((prevMessages) => prevMessages.filter(msg => msg.id !== id));
        
        // Emit delete event via socket for real-time updates to other users
        const socket = getSocket();
        if (socket) {
          socket.emit('delete_message', { id });
        }
      }
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const handleEditMessage = async (id: number, newContent: string): Promise<void> => {
    try {
      const response = await updateMessage(id, { message: newContent });
      if (response.data && response.data.success) {
        console.log("Message updated successfully");
        
        // Update local state with the edited message
        setMessages((prevMessages) =>
          prevMessages.map(msg =>
            msg.id === id ? { ...msg, message: newContent } : msg
          )
        );
        
        // Emit edit event via socket for real-time updates to other users
        const socket = getSocket();
        if (socket) {
          socket.emit('edit_message', { id, message: newContent });
        }
      }
    } catch (error) {
      console.error('Error updating message:', error);
    }
  };
  
  useEffect(() => {
    // Get user ID from localStorage
    const id = localStorage.getItem('userId');
    setUserId(id);
    console.log('User ID from localStorage:', id);

    // Fetch messages
    fetchMessages();

    // Initialize Socket.IO
    const socket = initializeSocket(serverURL);

    // Listen for incoming messages
    socket.on('receive_message', (messageData: MessageData) => {
      console.log('Received message from socket:', messageData);
      setMessages((prevMessages) => {
        // Check if message already exists to avoid duplicates
        const exists = prevMessages.some(msg => msg.id === messageData.id);
        if (!exists) {
          return [...prevMessages, messageData];
        }
        return prevMessages;
      });
    });

    // Listen for message deletions
    socket.on('message_deleted', (data: { id: number }) => {
      console.log('Message deleted from socket:', data.id);
      setMessages((prevMessages) => prevMessages.filter(msg => msg.id !== data.id));
    });

    // Listen for message edits
    socket.on('message_edited', (data: { id: number; message: string }) => {
      console.log('Message edited from socket:', data.id);
      setMessages((prevMessages) =>
        prevMessages.map(msg =>
          msg.id === data.id ? { ...msg, message: data.message } : msg
        )
      );
    });

    // Cleanup on unmount
    return () => {
      socket.off('receive_message');
      socket.off('message_deleted');
      socket.off('message_edited');
    };
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await getMessages();
      if (response.data && response.data.success) {
        setMessages(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  return (
    <div className="flex h-screen w-full bg-background-light dark:bg-background-dark font-sans text-slate-900 dark:text-slate-100 overflow-hidden">
      
      

      {/* --- MAIN CHAT AREA --- */}
      <main className="flex-1 flex flex-col bg-white dark:bg-[#0f172a]">
        <header className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">

          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-slate-400">people</span>
            <div>
              <h2 className="font-bold">Private Group</h2>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <span className="material-symbols-outlined text-[12px] text-green-500">group</span>
                24 members online
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="text-slate-400 hover:text-blue-600"><span className="material-symbols-outlined">videocam</span></button>
            <button className="text-slate-400 hover:text-blue-600"><span className="material-symbols-outlined">call</span></button>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800"></div>
            <button className="text-slate-400 hover:text-blue-600"><span className="material-symbols-outlined">info</span></button>
          </div>
        </header>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-slate-400">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-slate-400">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                console.log(userId !== null && msg.user_id.toString() === userId),
                <Message
                  key={msg.id}
                  id={msg.id}
                  isMe={userId !== null && msg.user_id.toString() === userId}
                  user={msg.user_name}
                  time={formatTime(msg.created_at)}
                  content={msg.message}
                  onDelete={handleDeleteMessage}
                  onEdit={handleEditMessage}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Message Input */}
        <footer className="p-6 border-t border-slate-100 dark:border-slate-800">
          <div className="bg-slate-100 dark:bg-[#283339] rounded-xl p-2">
            <div className="flex items-end gap-2 px-2">
              <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
                <span className="material-symbols-outlined">add_circle</span>
              </button>
              <textarea 
              value={message}
              onChange={(e)=>setMessage(e.target.value)}
                className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3 min-h-[44px] max-h-32 resize-none outline-none" 
                placeholder="Message #project-alpha..."
              />
              <div className="flex items-center gap-1 mb-1">
                <button className="p-2 text-slate-400 hover:text-yellow-500 transition-colors">
                  <span className="material-symbols-outlined">sentiment_satisfied</span>
                </button>
                <button onClick={handleSendMessage} className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center shadow-md shadow-blue-600/30">
                  <span className="material-symbols-outlined">send</span>
                </button>
              </div>
            </div>
          </div>
        </footer>
      </main>

     
    </div>
  );
}
 