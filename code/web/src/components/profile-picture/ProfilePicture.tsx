'use client';
import { PlaceholderCircle, PlaceholderContainer, ProfileImage } from './styles';
import { ImageProps } from 'next/image';
import { useToggle } from '../../hooks';
import { HomeWork, Person, PersonOutlined } from '@mui/icons-material';
import { StackProps } from '@mui/material';
import { Body1 } from '../../styles';

interface ProfilePictureProps extends Omit<ImageProps, 'src' | 'alt'> {
    readonly imageUrl?: string;
    /**
     * Only for the rare case that no name stands next to the picture. Leave it unset otherwise:
     * every current usage puts the name right beside the image, which makes the image decorative --
     * the name already is its text alternative. A description here would be read out on top of the
     * name ("Profile Picture of Anna, image" followed by "Anna").
     */
    readonly altText?: string;
    readonly size?: number;
    readonly backgroundColor?: string;
    readonly placeholderProps?: StackProps;
    readonly isSchool?: boolean;
    readonly isAvatar?: boolean;
    readonly initials?: string;
}

const ProfilePicture = ({
    imageUrl,
    altText,
    role,
    size = 40,
    backgroundColor,
    placeholderProps,
    isSchool,
    isAvatar,
    initials,
    ...props
}: ProfilePictureProps) => {
    const [hasError, toggleError] = useToggle();

    if (imageUrl && !hasError) {
        return (
            <ProfileImage
                {...props}
                src={imageUrl}
                // Empty by default: decorative, because the name sits next to it. See altText.
                alt={altText ?? ''}
                width={size}
                height={size}
                onError={() => toggleError(true)}
            />
        );
    } else
        return isAvatar ? (
            <PlaceholderCircle>
                {initials ? <Body1>{initials}</Body1> : <Person />}
            </PlaceholderCircle>
        ) : (
            <PlaceholderContainer
                backgroundColor={backgroundColor}
                size={size}
                {...placeholderProps}
            >
                {isSchool ? <HomeWork /> : backgroundColor ? <Person /> : <PersonOutlined />}
            </PlaceholderContainer>
        );
};

export { ProfilePicture };
