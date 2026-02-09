interface MessageProps {
  id: number;
  user: string;
  time: string;
  content: string;
  isMe?: boolean;
  onDelete?: (id: number) => void;
}

const Message = ({ user, time, content, isMe = false, id, onDelete }: MessageProps) => (
  <div className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}>
    <div className="w-10 h-10 rounded-full shrink-0 bg-slate-300" />
    <div className={`space-y-1 max-w-[70%] ${isMe ? 'flex flex-col items-end' : ''}`}>
      <div className={`flex items-center gap-2 ${isMe ? 'flex-row-reverse' : ''}`}>
        <span className="text-sm font-bold">{isMe ? "You" : user}</span>
        <span className="text-[10px] text-slate-400">{time}</span>
      </div>
      <div
        className={`p-3 text-sm leading-relaxed ${
          isMe
            ? 'bg-blue-600 text-white rounded-l-xl rounded-br-xl shadow-lg shadow-blue-600/20'
            : 'bg-slate-100 dark:bg-[#283339] rounded-r-xl rounded-bl-xl'
        }`}
      >
        {content}
      </div>
    </div>
  {
    isMe && onDelete && (
<span onClick={()=>onDelete(id)} className="material-symbols-outlined cursor-pointer hover:text-red-500 transition-colors">
delete
</span>    )
  }
  </div>
);

export default Message;
 