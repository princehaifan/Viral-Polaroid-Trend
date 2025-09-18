
import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface ResultDisplayProps {
    generatedImage: string | null;
    generatedVideoUrl: string | null;
    isGeneratingImage: boolean;
    isGeneratingVideo: boolean;
    videoStatus: string;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ generatedImage, generatedVideoUrl, isGeneratingImage, isGeneratingVideo, videoStatus }) => {
    const renderContent = () => {
        if (isGeneratingImage || isGeneratingVideo) {
            return (
                <div className="flex flex-col justify-center items-center h-full">
                    <LoadingSpinner />
                    <p className="mt-4 text-slate-600 font-medium text-center">
                        {isGeneratingImage ? "Generating your polaroid..." : videoStatus || "Animating your video..."}
                    </p>
                </div>
            );
        }

        if (generatedVideoUrl) {
            return <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full object-contain" />;
        }
        
        if (generatedImage) {
            return (
                <div className="w-full h-full bg-white p-4 pb-14 shadow-lg rounded transform -rotate-2">
                    <img src={generatedImage} alt="Generated Polaroid" className="w-full h-full object-cover border border-slate-200"/>
                    <p className="absolute bottom-4 left-4 right-4 text-center font-caveat text-2xl text-slate-700">A moment in time...</p>
                </div>
            );
        }

        return (
            <div className="flex flex-col justify-center items-center h-full text-slate-500 text-center p-8">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c.251.042.502.092.752.152v5.29c.25-.05.502-.092.752-.144V3.104c.251.042.502.092.752.152v5.29c.25-.05.502-.092.752-.144V3.104c1.132.222 2.13.56 2.976.998v5.29c.25-.05.502-.092.752-.144V3.104c.251.042.502.092.752.152v4.258c.25-.04.502-.072.752-.096v-4.162c1.132.222 2.13.56 2.976.998v4.258c.25-.04.502-.072.752-.096v-4.162A23.953 23.953 0 0012 2.25C9.023 2.25 6.225 2.858 3.75 3.998v4.162c.25.024.502.056.752.096v-4.258A23.953 23.953 0 009.75 3.104z" />
                </svg>
                <h3 className="text-lg font-semibold">Your masterpiece awaits</h3>
                <p className="text-sm mt-1">Upload photos and write a prompt to see the magic happen here.</p>
            </div>
        );
    };

    return (
        <div className="w-full aspect-square bg-slate-100 border-2 border-dashed border-slate-300 rounded-lg flex justify-center items-center p-4">
            {renderContent()}
        </div>
    );
};
