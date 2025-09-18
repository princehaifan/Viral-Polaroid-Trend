
import { GoogleGenAI, Modality } from "@google/genai";
import type { UploadedImage } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const base64ToBlob = async (base64: string, mimeType: string): Promise<Blob> => {
    const res = await fetch(`data:${mimeType};base64,${base64}`);
    return await res.blob();
};


export const generatePolaroidImage = async (
    personOne: UploadedImage,
    personTwo: UploadedImage,
    prompt: string
): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: {
                parts: [
                    { inlineData: { data: personOne.base64, mimeType: personOne.mimeType } },
                    { inlineData: { data: personTwo.base64, mimeType: personTwo.mimeType } },
                    { text: prompt },
                ],
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);

        if (imagePart?.inlineData) {
            const base64ImageBytes = imagePart.inlineData.data;
            return `data:${imagePart.inlineData.mimeType};base64,${base64ImageBytes}`;
        } else {
            const textPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);
            const fallbackText = textPart?.text || response.text || "No image was generated.";
            throw new Error(`Image generation failed. AI Response: ${fallbackText}`);
        }
    } catch (error) {
        console.error("Error in generatePolaroidImage:", error);
        throw new Error("Failed to communicate with the Gemini API for image generation.");
    }
};

export const generatePolaroidVideo = async (
    base64ImageDataUrl: string,
    prompt: string
): Promise<string> => {
    try {
        const [meta, base64] = base64ImageDataUrl.split(',');
        const mimeType = meta.match(/:(.*?);/)?.[1];
        if (!base64 || !mimeType) {
            throw new Error("Invalid base64 image data URL");
        }
        
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: prompt,
            image: {
                imageBytes: base64,
                mimeType: mimeType,
            },
            config: {
                numberOfVideos: 1,
            }
        });

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000));
            operation = await ai.operations.getVideosOperation({ operation: operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new Error("Video generation completed, but no download link was found.");
        }
        
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) {
            throw new Error(`Failed to download video file. Status: ${videoResponse.statusText}`);
        }
        
        const videoBlob = await videoResponse.blob();
        return URL.createObjectURL(videoBlob);

    } catch (error) {
        console.error("Error in generatePolaroidVideo:", error);
        throw new Error("Failed to communicate with the Gemini API for video generation.");
    }
};
