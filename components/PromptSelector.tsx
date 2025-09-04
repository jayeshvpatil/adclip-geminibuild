
import React from 'react';

interface PromptSelectorProps {
  label: string;
  prompts: string[];
  selectedPrompt: string;
  onPromptChange: (prompt: string) => void;
  rows?: number;
  placeholder?: string;
}

const PromptSelector: React.FC<PromptSelectorProps> = ({
  label,
  prompts,
  selectedPrompt,
  onPromptChange,
  rows = 3,
  placeholder = '',
}) => {
  return (
    <div className="space-y-4">
      <label htmlFor="prompt-textarea" className="block text-sm font-medium text-gray-300">
        {label}
      </label>
      
      <div className="flex flex-wrap gap-2">
        {prompts.map((prompt, index) => {
          const [label, value] = prompt.includes(': ') ? prompt.split(': ') : [prompt, prompt];
          const fullPromptText = value.trim();
          
          return (
            <button
              key={index}
              onClick={() => onPromptChange(fullPromptText)}
              className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${
                selectedPrompt === fullPromptText
                  ? 'bg-indigo-500 text-white font-semibold'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <textarea
        id="prompt-textarea"
        rows={rows}
        className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
        value={selectedPrompt}
        onChange={(e) => onPromptChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
};

export default PromptSelector;
