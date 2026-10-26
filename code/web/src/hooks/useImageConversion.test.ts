import { act, renderHook } from '@testing-library/react';
import { useImageConversion } from './useImageConversion';

const ensureUploadableImageMock = jest.fn();
jest.mock('../utils/heic', () => ({
    ensureUploadableImage: (file: File) => ensureUploadableImageMock(file)
}));

const makeFile = (name: string, type: string) => new File([new Uint8Array(4)], name, { type });

describe('useImageConversion', () => {
    beforeEach(() => ensureUploadableImageMock.mockReset());

    it('starts not converting', () => {
        const { result } = renderHook(() => useImageConversion());
        expect(result.current.isConverting).toBe(false);
    });

    it('flags isConverting while the conversion is in flight and clears it afterwards', async () => {
        let resolveConversion: (file: File) => void = () => {};
        const pending = new Promise<File>((resolve) => {
            resolveConversion = resolve;
        });
        ensureUploadableImageMock.mockReturnValue(pending);

        const input = makeFile('IMG.heic', 'image/heic');
        const output = makeFile('IMG.jpg', 'image/jpeg');
        const { result } = renderHook(() => useImageConversion());

        let convertPromise: Promise<File> = Promise.resolve(input);
        act(() => {
            convertPromise = result.current.convert(input);
        });
        expect(result.current.isConverting).toBe(true);

        let converted: File | undefined;
        await act(async () => {
            resolveConversion(output);
            converted = await convertPromise;
        });

        expect(converted).toBe(output);
        expect(result.current.isConverting).toBe(false);
    });

    it('clears isConverting and rethrows when the conversion fails', async () => {
        ensureUploadableImageMock.mockRejectedValue(new Error('decode failed'));
        const { result } = renderHook(() => useImageConversion());

        await act(async () => {
            await expect(result.current.convert(makeFile('IMG.heic', 'image/heic'))).rejects.toThrow(
                'decode failed'
            );
        });

        expect(result.current.isConverting).toBe(false);
    });
});
