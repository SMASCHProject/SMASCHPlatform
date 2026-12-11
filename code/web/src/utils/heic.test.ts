import { ensureUploadableImage } from './heic';

// heic-to decodes HEIC via a libheif WASM module in a Web Worker, which cannot run in jsdom, so
// the library boundary is mocked. These tests cover our wiring around it: detect -> convert ->
// repackage the result as a JPEG File the rest of the upload path can handle.
const isHeicMock = jest.fn();
const heicToMock = jest.fn();

jest.mock('heic-to/next', () => ({
    isHeic: (file: File) => isHeicMock(file),
    heicTo: (args: unknown) => heicToMock(args)
}));

const makeFile = (name: string, type: string, bytes = 8) =>
    new File([new Uint8Array(bytes)], name, { type });

describe('ensureUploadableImage', () => {
    beforeEach(() => {
        isHeicMock.mockReset();
        heicToMock.mockReset();
    });

    it('skips detection for non-image files, without loading the converter', async () => {
        const file = makeFile('clip.mp4', 'video/mp4');

        const result = await ensureUploadableImage(file);

        expect(result).toBe(file);
        expect(isHeicMock).not.toHaveBeenCalled();
    });

    it('returns the original file unchanged when it is not HEIC', async () => {
        isHeicMock.mockResolvedValue(false);
        const file = makeFile('photo.jpg', 'image/jpeg');

        const result = await ensureUploadableImage(file);

        expect(result).toBe(file);
        expect(heicToMock).not.toHaveBeenCalled();
    });

    it('converts a HEIC file to a JPEG File', async () => {
        isHeicMock.mockResolvedValue(true);
        heicToMock.mockResolvedValue(new Blob([new Uint8Array(4)], { type: 'image/jpeg' }));
        const file = makeFile('IMG_0001.heic', 'image/heic');

        const result = await ensureUploadableImage(file);

        expect(heicToMock).toHaveBeenCalledWith(
            expect.objectContaining({ blob: file, type: 'image/jpeg' })
        );
        expect(result).not.toBe(file);
        expect(result.type).toBe('image/jpeg');
        expect(result.name).toBe('IMG_0001.jpg');
    });

    it('renames the .HEIC extension case-insensitively', async () => {
        isHeicMock.mockResolvedValue(true);
        heicToMock.mockResolvedValue(new Blob([new Uint8Array(4)], { type: 'image/jpeg' }));
        const file = makeFile('IMG_0002.HEIC', 'image/heic');

        const result = await ensureUploadableImage(file);

        expect(result.name).toBe('IMG_0002.jpg');
    });

    it('appends .jpg when the HEIC file name has no recognisable extension', async () => {
        isHeicMock.mockResolvedValue(true);
        heicToMock.mockResolvedValue(new Blob([new Uint8Array(4)], { type: 'image/jpeg' }));
        // iOS sometimes hands over an extension-less capture with an empty file.type
        const file = makeFile('image', '');

        const result = await ensureUploadableImage(file);

        expect(result.name).toBe('image.jpg');
    });
});
