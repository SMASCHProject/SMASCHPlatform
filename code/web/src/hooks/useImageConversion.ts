import { useCallback, useState } from 'react';
import { ensureUploadableImage } from '../utils/heic';

/**
 * Wraps ensureUploadableImage (browser-side HEIC -> JPEG decode) with an isConverting
 * flag so upload entry points can show a progress indicator during the multi-second conversion.
 * `convert` rethrows on failure -- the caller keeps its own error handling.
 */
export function useImageConversion() {
    const [isConverting, setIsConverting] = useState(false);

    const convert = useCallback(async (file: File) => {
        setIsConverting(true);
        try {
            return await ensureUploadableImage(file);
        } finally {
            setIsConverting(false);
        }
    }, []);

    return { isConverting, convert };
}
