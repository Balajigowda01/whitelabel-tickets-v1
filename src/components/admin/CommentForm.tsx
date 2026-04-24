'use client';

import { useState, useEffect } from 'react';
import { Send, Lock, Globe, Loader2 } from 'lucide-react';
import { addComment } from '@/lib/actions/comments';
import { toast } from 'sonner';

interface CommentFormProps {
  ticketId: string;
}

export default function CommentForm({ ticketId }: CommentFormProps) {
  const [isInternal, setIsInternal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [content, setContent] = useState('');

  // Listen for AI suggestions
  useEffect(() => {
    const handleSetContent = (e: any) => {
      if (e.detail && typeof e.detail.content === 'string') {
        setContent(e.detail.content);
        // Switch to public reply for AI suggestions by default
        setIsInternal(false);
        
        // Scroll to form for visibility
        const element = document.getElementById('comment-form-container');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        
        toast.info('AI Suggestion copied to form');
      }
    };

    window.addEventListener('copy-ai-suggestion', handleSetContent as any);
    return () => window.removeEventListener('copy-ai-suggestion', handleSetContent as any);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('ticketId', ticketId);
    formData.append('content', content);
    formData.append('isInternal', String(isInternal));
    
    try {
      const result = await addComment(formData);
      if (result.success) {
        toast.success(isInternal ? 'Internal note added' : 'Public response sent');
        setContent('');
      } else {
        toast.error(result.error || 'Failed to post comment');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div id="comment-form-container" className="space-y-4">
      {/* Tab Switcher */}
      <div className="flex p-1 bg-zinc-900 border border-zinc-800 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setIsInternal(false)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all ${
            !isInternal 
            ? 'bg-primary text-white shadow-lg shadow-primary/20' 
            : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Globe size={14} />
          Public Reply
        </button>
        <button
          type="button"
          onClick={() => setIsInternal(true)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] uppercase tracking-widest font-bold transition-all ${
            isInternal 
            ? 'bg-amber-500 text-amber-950 shadow-lg shadow-amber-500/20' 
            : 'text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <Lock size={14} />
          Internal Note
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={`bg-zinc-900 border rounded-2xl transition-all overflow-hidden shadow-2xl ${
          isInternal 
          ? 'border-amber-500/30 focus-within:border-amber-500/50' 
          : 'border-zinc-800 focus-within:border-primary/50'
        }`}>
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            placeholder={isInternal ? "Write a private note for the team..." : "Write a public response to the client..."}
            className="w-full bg-transparent p-6 text-sm text-zinc-200 outline-none min-h-[140px] resize-none whitespace-pre-wrap"
          />
          
          <div className="bg-zinc-800/30 px-6 py-4 flex items-center justify-end border-t border-zinc-800/50">
            <button 
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all text-sm font-bold shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                isInternal
                ? 'bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-amber-500/10'
                : 'bg-primary hover:brightness-110 text-white shadow-primary/20'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {isInternal ? 'Post Note' : 'Send Reply'}
                  <Send size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
