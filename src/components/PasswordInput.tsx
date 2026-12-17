import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  dark?: boolean;
  hint?: string;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  placeholder = 'Masukkan kata sandi',
  autoComplete = 'current-password',
  required = true,
  dark = false,
  hint,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-medium mb-1.5 ${
          dark ? 'text-slate-200' : 'text-slate-700'
        }`}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          className={`w-full rounded-lg border px-3.5 py-2.5 pr-11 text-sm transition-colors focus:outline-none focus:ring-2 ${
            dark
              ? 'border-slate-700 bg-slate-900/90 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:ring-emerald-500/25'
              : 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:ring-emerald-600/20'
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
          className={`absolute inset-y-0 right-0 flex items-center justify-center w-10 rounded-r-lg transition-colors focus-visible:outline-none focus-visible:ring-2 ${
            dark
              ? 'text-slate-400 hover:text-slate-200 focus-visible:ring-emerald-500'
              : 'text-slate-500 hover:text-slate-800 focus-visible:ring-emerald-600'
          }`}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {hint && (
        <p className={`mt-1 text-xs ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{hint}</p>
      )}
    </div>
  );
}
