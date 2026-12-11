import { act, renderHook } from '@testing-library/react';
import { useImageSizeCalculation } from './useImageSizeCalculation';

// Computes the displayed image size from the container size and the image's natural aspect ratio.
// The fragile parts: division by imageRatio, the "if it overflows the container, recalculate by
// width" branch, and Math.floor rounding. A regression stretches or overflows images.

let mockContainerSize = { width: 100, height: 100 };
jest.mock('./useComponentSize', () => ({
    useComponentSize: () => [mockContainerSize, jest.fn()]
}));

const loadEvent = (naturalWidth: number, naturalHeight: number) =>
    ({ currentTarget: { naturalWidth, naturalHeight } }) as never;

describe('useImageSizeCalculation', () => {
    beforeEach(() => {
        mockContainerSize = { width: 100, height: 100 };
    });

    it('defaults to a 1:1 ratio before the image loads', () => {
        const { result } = renderHook(() => useImageSizeCalculation({}));
        expect(result.current.imageDimensions).toEqual({ width: 100, height: 100 });
    });

    it('limits a portrait image by height', () => {
        const { result } = renderHook(() => useImageSizeCalculation({}));
        act(() => result.current.onImageLoad(loadEvent(100, 200))); // ratio 2
        expect(result.current.imageDimensions).toEqual({ width: 50, height: 100 });
    });

    it('recalculates a landscape image by width when it overflows', () => {
        const { result } = renderHook(() => useImageSizeCalculation({}));
        act(() => result.current.onImageLoad(loadEvent(200, 100))); // ratio 0.5
        expect(result.current.imageDimensions).toEqual({ width: 100, height: 50 });
    });

    it('floors fractional dimensions', () => {
        mockContainerSize = { width: 101, height: 101 };
        const { result } = renderHook(() => useImageSizeCalculation({}));
        act(() => result.current.setImageRatio(2));
        // width = floor(101 / 2) = 50, height = 101
        expect(result.current.imageDimensions).toEqual({ width: 50, height: 101 });
    });
});
