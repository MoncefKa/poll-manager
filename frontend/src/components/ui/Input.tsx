import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  icon?: ReactNode;
}

export function Input({ label, hint, icon, className = '', ...props }: InputProps) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        {icon ? <span className="input-icon">{icon}</span> : null}
        <input className={className} {...props} />
      </div>
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}
