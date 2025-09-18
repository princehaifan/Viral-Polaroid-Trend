
import React from 'react';

interface ActionButtonProps {
    text: string;
    onClick: () => void;
    isLoading?: boolean;
    disabled?: boolean;
    icon?: React.ReactNode;
    variant?: 'primary' | 'secondary';
}

export const ActionButton: React.FC<ActionButtonProps> = ({ text, onClick, isLoading = false, disabled = false, icon, variant = 'primary' }) => {
    const primaryClasses = "bg-pink-500 hover:bg-pink-600 text-white";
    const secondaryClasses = "bg-slate-600 hover:bg-slate-700 text-white";
    const baseClasses = "w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-150";
    const disabledClasses = "bg-slate-300 cursor-not-allowed";

    const variantClasses = variant === 'primary' ? primaryClasses : secondaryClasses;
    const focusClasses = variant === 'primary' ? "focus:ring-pink-500" : "focus:ring-slate-500";

    return (
        <button
            onClick={onClick}
            disabled={disabled || isLoading}
            className={`${baseClasses} ${disabled || isLoading ? disabledClasses : `${variantClasses} ${focusClasses}`}`}
        >
            {isLoading ? (
                <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                </>
            ) : (
                <>
                    {icon}
                    {text}
                </>
            )}
        </button>
    );
};
