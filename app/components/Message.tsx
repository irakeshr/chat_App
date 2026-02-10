import { useState } from 'react';

interface MessageProps {
  id: number;
  user: string;
  time: string;
  content: string;
  isMe?: boolean;
  onDelete?: (id: number) => void;
  onEdit?: (id: number, newContent: string) => void;
}

const Message = ({ user, time, content, isMe = false, id, onDelete, onEdit }: MessageProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(content);

  const handleSave = () => {
    if (onEdit && editedContent.trim()) {
      onEdit(id, editedContent);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditedContent(content);
    setIsEditing(false);
  };

  return (
    <div className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
      <div className="w-10 h-10 rounded-full shrink-0 bg-slate-300" />
      <div className={`space-y-1 max-w-[70%] ${isMe ? 'flex flex-col items-end' : ''}`}>
        <div className={`flex items-center gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
          <span className="text-sm font-bold">{isMe ? "You" : user}</span>
          <span className="text-[10px] text-slate-400">{time}</span>
        </div>
        {isEditing ? (
          <div className={`space-y-2 ${isMe ? 'items-end' : ''}`}>
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className={`p-3 text-sm leading-relaxed w-full min-h-[60px] rounded-xl border-2 border-blue-500 focus:outline-none ${
                isMe
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-[#283339]'
              }`}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className="px-3 py-1 text-xs bg-slate-300 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-400 dark:hover:bg-slate-600 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div
            className={`p-3 text-sm leading-relaxed ${
              isMe
                ? 'bg-blue-600 text-white rounded-l-xl rounded-br-xl shadow-lg shadow-blue-600/20'
                : 'bg-slate-100 dark:bg-[#283339] rounded-r-xl rounded-bl-xl'
            }`}
          >
            {content}
          </div>
        )}
      </div>
      {isMe && !isEditing && (
        <div className="flex gap-2 items-start">
          {onEdit && (
            <span
              onClick={() => setIsEditing(true)}
              className="material-symbols-outlined cursor-pointer hover:text-blue-500 transition-colors text-slate-400"
            >
              edit
            </span>
          )}
          {onDelete && (
            <span
              onClick={() => onDelete(id)}
              className="material-symbols-outlined cursor-pointer hover:text-red-500 transition-colors text-slate-400"
            >
              delete
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default Message;
 