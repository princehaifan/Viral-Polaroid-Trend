
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { PromptEditor } from './components/PromptEditor';
import { ActionButton } from './components/ActionButton';
import { ResultDisplay } from './components/ResultDisplay';
import { generatePolaroidImage, generatePolaroidVideo } from './services/geminiService';
import type { UploadedImage } from './types';
import { FileWarning } from './components/FileWarning';

const DEFAULT_PROMPT = "Take a Polaroid-style photo of the two people from the images. The image should resemble a casual, candid snapshot, without any obvious focus or props. Add a soft blur and keep the lighting consistent, as if a flash went off in a dark room. Keep the faces unchanged. Change the background behind the two people to a white curtain. Make it look like the two people are holding each other.";

const VIDEO_GENERATION_MESSAGES = [
    "Warming up the video generator...",
    "Analyzing the polaroid's aesthetic...",
    "Choreographing the scene...",
    "Rendering initial frames...",
    "This can take a few minutes, good things come to those who wait!",
    "Adding a touch of magic...",
    "Finalizing the video render...",
    "Almost there, polishing the final cut...",
];


export default function App() {
    const [personOneImage, setPersonOneImage] = useState<UploadedImage | null>(null);
    const [personTwoImage, setPersonTwoImage] = useState<UploadedImage | null>(null);
    const [prompt, setPrompt] = useState<string>(DEFAULT_PROMPT);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

    const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
    const [isGeneratingVideo, setIsGeneratingVideo] = useState<boolean>(false);
    const [videoStatus, setVideoStatus] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [showWarning, setShowWarning] = useState<boolean>(false);

    const handleGenerateImage = useCallback(async () => {
        if (!personOneImage || !personTwoImage) {
            setError("Please upload both images before generating.");
            return;
        }

        setError(null);
        setGeneratedImage(null);
        setGeneratedVideoUrl(null);
        setIsGeneratingImage(true);

        try {
            const result = await generatePolaroidImage(personOneImage, personTwoImage, prompt);
            setGeneratedImage(result);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during image generation.");
        } finally {
            setIsGeneratingImage(false);
        }
    }, [personOneImage, personTwoImage, prompt]);

    const handleGenerateVideo = useCallback(async () => {
        if (!generatedImage) {
            setError("Please generate an image first.");
            return;
        }
        
        setShowWarning(true);
    }, [generatedImage]);

    const confirmGenerateVideo = useCallback(async () => {
        setShowWarning(false);
        if (!generatedImage) return;

        setError(null);
        setGeneratedVideoUrl(null);
        setIsGeneratingVideo(true);

        let messageIndex = 0;
        const statusUpdater = setInterval(() => {
            setVideoStatus(VIDEO_GENERATION_MESSAGES[messageIndex % VIDEO_GENERATION_MESSAGES.length]);
            messageIndex++;
        }, 4000);

        try {
            const videoPrompt = "Make the two people in the photo smile and look at each other, then lean in for a gentle hug. The movement should be subtle and slow, like a living memory.";
            const videoUrl = await generatePolaroidVideo(generatedImage, videoPrompt);
            setGeneratedVideoUrl(videoUrl);
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : "An unknown error occurred during video generation.");
        } finally {
            setIsGeneratingVideo(false);
            clearInterval(statusUpdater);
            setVideoStatus('');
        }
    }, [generatedImage]);

    const handleDownloadVideo = useCallback(() => {
        if (!generatedVideoUrl) return;

        const link = document.createElement('a');
        link.href = generatedVideoUrl;
        link.download = `gemini-polaroid-animation.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [generatedVideoUrl]);

    const handleFileSelect = (setter: React.Dispatch<React.SetStateAction<UploadedImage | null>>) => (file: File | null) => {
        setError(null);
        if (!file) {
            setter(null);
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setter({
                base64: (reader.result as string).split(',')[1],
                mimeType: file.type,
                preview: reader.result as string
            });
        };
        reader.onerror = () => {
            setError("Failed to read the image file.");
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            <Header />
            <main className="container mx-auto px-4 py-8">
                <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    {/* Left Column: Inputs */}
                    <div className="flex flex-col gap-6">
                        <div>
                            <h2 className="text-xl font-semibold text-slate-700 mb-3">1. Upload Your Photos</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <ImageUploader onFileSelect={handleFileSelect(setPersonOneImage)} label="Your Photo" />
                                <ImageUploader onFileSelect={handleFileSelect(setPersonTwoImage)} label="Their Photo" />
                            </div>
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-slate-700 mb-3">2. Refine The Prompt</h2>
                            <PromptEditor value={prompt} onChange={setPrompt} />
                        </div>

                        <div className="mt-2 flex flex-col gap-4">
                             <ActionButton
                                text="Generate Polaroid"
                                onClick={handleGenerateImage}
                                isLoading={isGeneratingImage}
                                disabled={!personOneImage || !personTwoImage || isGeneratingImage || isGeneratingVideo}
                                icon={<SparklesIcon />}
                            />
                             <ActionButton
                                text="Animate Polaroid into Video"
                                onClick={handleGenerateVideo}
                                isLoading={isGeneratingVideo}
                                disabled={!generatedImage || isGeneratingImage || isGeneratingVideo}
                                icon={<MovieIcon />}
                                variant="secondary"
                            />
                            {generatedVideoUrl && (
                                <ActionButton
                                    text="Download Video"
                                    onClick={handleDownloadVideo}
                                    disabled={isGeneratingImage || isGeneratingVideo}
                                    icon={<DownloadIcon />}
                                    variant="secondary"
                                />
                            )}
                        </div>
                    </div>

                    {/* Right Column: Output */}
                    <div className="flex flex-col">
                         <h2 className="text-xl font-semibold text-slate-700 mb-3">3. See The Magic</h2>
                         <ResultDisplay 
                            generatedImage={generatedImage}
                            generatedVideoUrl={generatedVideoUrl}
                            isGeneratingImage={isGeneratingImage}
                            isGeneratingVideo={isGeneratingVideo}
                            videoStatus={videoStatus}
                         />
                    </div>
                </div>
                 {error && (
                    <div className="fixed bottom-5 right-5 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg z-50" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                 )}
            </main>
            {showWarning && (
                <FileWarning
                    title="Video Generation Notice"
                    message="Video generation can take several minutes and may use more resources. Are you sure you want to proceed?"
                    onConfirm={confirmGenerateVideo}
                    onCancel={() => setShowWarning(false)}
                />
            )}
        </div>
    );
}

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v2.586l1.707-1.707a1 1 0 111.414 1.414L12.414 8H15a1 1 0 110 2h-2.586l1.707 1.707a1 1 0 11-1.414 1.414L11 11.414V14a1 1 0 11-2 0v-2.586l-1.707 1.707a1 1 0 11-1.414-1.414L7.586 10H5a1 1 0 110-2h2.586L5.793 6.293a1 1 0 011.414-1.414L9 6.586V4a1 1 0 011-1z" clipRule="evenodd" />
        <path d="M3 10a1 1 0 011-1h1a1 1 0 110 2H4a1 1 0 01-1-1zm14 0a1 1 0 011-1h1a1 1 0 110 2h-1a1 1 0 01-1-1zM6.293 3.707a1 1 0 011.414 0L9 4.586V2a1 1 0 112 0v2.586l1.293-1.293a1 1 0 111.414 1.414L12.414 6H15a1 1 0 110 2h-2.586l1.293 1.293a1 1 0 11-1.414 1.414L11 9.414V12a1 1 0 11-2 0V9.414l-1.293 1.293a1 1 0 01-1.414-1.414L7.586 8H5a1 1 0 110-2h2.586L6.293 4.707a1 1 0 010-1.414z" />
    </svg>
);

const MovieIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.72 6 7.525 6 9.5c0 1.975.512 3.78 1.244 4.179.626.33.936-.213.936-.834 0-.542-.034-1.018-.11-1.454l.006-.014-.01-.028a6.01 6.01 0 01-1.64-2.83.606.606 0 00-.03.033 5.91 5.91 0 01-1.04 1.56 1.002 1.002 0 00-.23 1.15c.07.16.21.3.38.406.17.105.37.165.58.165.21 0 .41-.06.58-.165.17-.105.31-.246.38-.406a1.002 1.002 0 00-.23-1.15 5.91 5.91 0 01-1.04-1.56.606.606 0 00-.03.033zm2.062-1.332a6.012 6.012 0 012.706-1.912c.197.669.294 1.42.294 2.246 0 .826-.097 1.577-.294 2.246a6.012 6.012 0 01-2.706-1.912c-.15.424-.225.87-.225 1.332 0 .62.31.964.936.834C7.844 13.28 8.356 11.475 8.356 9.5c0-1.975-.512-3.78-1.244-4.179-.626-.33-.936.213-.936.834 0 .462.075.908.225 1.332zM15.668 11.973c-.197-.669-.294-1.42-.294-2.246 0-.826.097-1.577.294-2.246a6.012 6.012 0 01-1.912 2.706c.15-.424.225-.87.225-1.332 0-.62-.31-.964-.936-.834C12.156 5.72 11.644 7.525 11.644 9.5c0 1.975.512 3.78 1.244 4.179.626.33.936-.213.936-.834 0-.542.034-1.018.11-1.454l-.006.014.01.028a6.01 6.01 0 011.64 2.83.606.606 0 00.03-.033 5.91 5.91 0 011.04-1.56 1.002 1.002 0 00.23-1.15c-.07-.16-.21-.3-.38-.406-.17-.105-.37-.165-.58-.165-.21 0-.41.06-.58.165-.17.105-.31.246-.38.406a1.002 1.002 0 00.23 1.15 5.91 5.91 0 011.04 1.56.606.606 0 00.03-.033z" clipRule="evenodd" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.293a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);
