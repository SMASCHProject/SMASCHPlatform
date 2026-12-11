'use client';

import { Box, BoxProps } from '@mui/material';
import { Viewer } from '@photo-sphere-viewer/core';
import '@photo-sphere-viewer/core/index.css';
import { EquirectangularVideoAdapter } from '@photo-sphere-viewer/equirectangular-video-adapter';
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin';
import { StereoPlugin } from '@photo-sphere-viewer/stereo-plugin';
import { VideoPlugin } from '@photo-sphere-viewer/video-plugin';
import '@photo-sphere-viewer/video-plugin/index.css';
import { useEffect, useRef } from 'react';

interface Video360PlayerProps extends Omit<BoxProps, 'ref'> {
    videoUrl: string;
    posterUrl?: string;
    initialPitch?: number;
    initialYaw?: number;
    autoRotate?: boolean;
    width?: string | number;
    height?: string | number;
}

export const Video360Player = ({
    videoUrl,
    posterUrl,
    initialPitch = 0,
    initialYaw = 0,
    autoRotate = false,
    width = '100%',
    height,
    sx,
    ...boxProps
}: Video360PlayerProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewerRef = useRef<Viewer | null>(null);

    useEffect(() => {
        if (!videoUrl || !containerRef.current || viewerRef.current) return;

        viewerRef.current = new Viewer({
            container: containerRef.current,
            adapter: [EquirectangularVideoAdapter, { resolution: 64 }],
            defaultPitch: (initialPitch * Math.PI) / 180,
            defaultYaw: (initialYaw * Math.PI) / 180,
            navbar: ['video', 'fullscreen', 'stereo'],
            panorama: {
                source: videoUrl
            },
            plugins: [
                [VideoPlugin, posterUrl ? { poster: posterUrl } : {}],
                GyroscopePlugin,
                StereoPlugin
            ],
            ...(autoRotate && {
                autorotateDelay: 1000,
                autorotateSpeed: '1rpm'
            })
        });

        return () => {
            if (viewerRef.current) {
                viewerRef.current.destroy();
                viewerRef.current = null;
            }
        };
    }, [videoUrl, posterUrl, initialPitch, initialYaw, autoRotate]);

    return (
        <Box
            ref={containerRef}
            sx={{
                width,
                height: height ?? undefined,
                aspectRatio: height ? undefined : '16/9',
                borderRadius: 1,
                overflow: 'hidden',
                ...sx
            }}
            {...boxProps}
        />
    );
};
