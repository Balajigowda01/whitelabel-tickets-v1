'use client';

import { useState } from 'react';
import { updateOrganization } from '@/lib/actions/settings';
import { refreshKnowledgeBase } from '@/lib/actions/faq';
import { toast } from 'sonner';
import { Save, RefreshCcw, Layout, Palette, Type, Image as ImageIcon, Globe, Settings, Cpu } from 'lucide-react';

interface BrandingEditorProps {
  initialData: {
    name: string;
    logoUrl: string | null;
    primaryColor: string;
    accentColor: string;
    webhookUrl: string | null;
  };
}

export default function BrandingEditor({ initialData }: BrandingEditorProps) {
  const [formData, setFormData] = useState(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  async function handleRefreshAI() {
    setIsSyncing(true);
    try {
      const res = await refreshKnowledgeBase();
      if (res.success) {
        toast.success(`Success! Synchronized ${res.count} FAQs with AI vectors.`);
      } else {
        toast.error(res.error || 'Failed to sync knowledge base');
      }
    } catch (error) {
      toast.error('AI sync process failed');
    } finally {
      setIsSyncing(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    
    const fd = new FormData();
    fd.append('name', formData.name);
    fd.append('logoUrl', formData.logoUrl || '');
    fd.append('primaryColor', formData.primaryColor);
    fd.append('accentColor', formData.accentColor);
    fd.append('webhookUrl', formData.webhookUrl || '');

    try {
      const res = await updateOrganization(fd);
      if (res.success) {
        toast.success('Branding and configuration updated');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(res.error || 'Failed to update settings');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      {/* Form Section */}
      <form onSubmit={handleSubmit} className="space-y-8">
        {/* General Identity */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
            <Layout className="text-zinc-500" size={20} />
            <h2 className="text-lg font-semibold text-zinc-100">General Identity</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Organization Name</label>
              <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl focus-within:border-primary/50 transition-all px-4">
                <Type className="text-zinc-600" size={18} />
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="bg-transparent border-none outline-none w-full p-4 text-zinc-200 text-sm"
                  placeholder="e.g. Support Nexus"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Logo URL</label>
              <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl focus-within:border-primary/50 transition-all px-4">
                <ImageIcon className="text-zinc-600" size={18} />
                <input 
                  type="text" 
                  value={formData.logoUrl || ''}
                  onChange={(e) => setFormData({...formData, logoUrl: e.target.value})}
                  className="bg-transparent border-none outline-none w-full p-4 text-zinc-200 text-sm"
                  placeholder="https://example.com/logo.png"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Theme Colors */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
            <Palette className="text-zinc-500" size={20} />
            <h2 className="text-lg font-semibold text-zinc-100">Theme Colors</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Primary Color</label>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={formData.primaryColor}
                  onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                  className="w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer"
                />
                <input 
                  type="text" 
                  value={formData.primaryColor}
                  onChange={(e) => setFormData({...formData, primaryColor: e.target.value})}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-300 text-xs font-mono grow"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Accent Color</label>
              <div className="flex items-center gap-3">
                <input 
                  type="color" 
                  value={formData.accentColor}
                  onChange={(e) => setFormData({...formData, accentColor: e.target.value})}
                  className="w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-800 cursor-pointer"
                />
                <input 
                  type="text" 
                  value={formData.accentColor}
                  onChange={(e) => setFormData({...formData, accentColor: e.target.value})}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-300 text-xs font-mono grow"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Developer Settings */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
            <Settings className="text-zinc-500" size={20} />
            <h2 className="text-lg font-semibold text-zinc-100">Developer Settings</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Webhook URL</label>
              <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl focus-within:border-primary/50 transition-all px-4">
                <Globe className="text-zinc-600" size={18} />
                <input 
                  type="text" 
                  value={formData.webhookUrl || ''}
                  onChange={(e) => setFormData({...formData, webhookUrl: e.target.value})}
                  className="bg-transparent border-none outline-none w-full p-4 text-zinc-200 text-sm"
                  placeholder="https://webhook.site/placeholder"
                />
              </div>
              <p className="text-[10px] text-zinc-600 mt-2 italic">
                We'll send a POST request here whenever a ticket is resolved.
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-800">
              <div className="flex items-center gap-2 mb-3">
                <Cpu size={14} className="text-primary" />
                <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Semantic Search Engine</label>
              </div>
              <button 
                type="button"
                onClick={handleRefreshAI}
                disabled={isSyncing}
                className="flex items-center gap-2 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all disabled:opacity-50 border border-zinc-700 active:scale-95"
              >
                <RefreshCcw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? 'Synchronizing Knowledge...' : 'Refresh AI Knowledge'}
              </button>
              <p className="text-[10px] text-zinc-600 mt-2 italic">
                Regenerates vector embeddings for conceptual matching.
              </p>
            </div>
          </div>
        </div>

        <button 
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 bg-primary hover:brightness-110 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 active:scale-[0.98] transition-all disabled:opacity-50"
        >
          {isSubmitting ? <RefreshCcw className="animate-spin" size={20} /> : <Save size={20} />}
          {isSubmitting ? 'Saving Configuration...' : 'Save System Configuration'}
        </button>
      </form>

      {/* Live Preview Section */}
      <div className="space-y-6">
        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest">Real-time Theme Preview</label>
        <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 sticky top-24 overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: formData.primaryColor }} />
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg" style={{ backgroundColor: formData.primaryColor }} />
                <span className="font-bold text-zinc-100">{formData.name}</span>
              </div>
              <div className="flex gap-2">
                <div className="w-6 h-2 rounded-full bg-zinc-800" />
                <div className="w-6 h-2 rounded-full bg-zinc-800" />
              </div>
            </div>

            <div className="space-y-3">
              <div className="h-4 w-2/3 bg-zinc-900 rounded-lg" />
              <div className="h-20 w-full bg-zinc-900 rounded-2xl border border-zinc-800/50 p-4 space-y-2">
                <div className="h-2 w-full bg-zinc-800 rounded-full" />
                <div className="h-2 w-5/6 bg-zinc-800 rounded-full" />
              </div>
            </div>

            <div className="flex gap-4">
              <div className="grow p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
                <p className="text-[10px] text-zinc-500 uppercase font-bold mb-1">Primary UI</p>
                <div 
                  className="h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white shadow-lg"
                  style={{ backgroundColor: formData.primaryColor, boxShadow: `0 4px 14px 0 ${formData.primaryColor}40` }}
                >
                  BRAND BUTTON
                </div>
              </div>
              <div className="grow p-4 rounded-xl border border-zinc-800 bg-zinc-900/50">
                <p className="text-[10px] text-zinc-500 uppercase font-bold mb-1">Accent UI</p>
                <div 
                  className="h-8 rounded-lg flex items-center justify-center text-[10px] font-bold text-white"
                  style={{ backgroundColor: formData.accentColor }}
                >
                  HIGHLIGHT AREA
                </div>
              </div>
            </div>
            
            <p className="text-center text-[10px] text-zinc-600 font-medium italic">
              Changes reflect instantly in this preview. Save to apply globally.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
