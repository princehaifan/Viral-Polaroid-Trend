
import React from 'react';

interface PromptEditorProps {
    value: string;
    onChange: (value: string) => void;
}

export const PromptEditor: React.FC<PromptEditorProps> = ({ value, onChange }) => {
    return (
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={6}
            className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-pink-400 focus:border-pink-400 transition text-sm text-slate-700 placeholder-slate-400"
            placeholder="Describe the scene, lighting, and mood..."
        />
    );
};
