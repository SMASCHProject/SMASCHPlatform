'use client';
import { ErrorScreen, ErrorType } from '../../../screens/error-screens/ErrorScreen';

export default function NotFound() {
    return <ErrorScreen type={ErrorType.NotFound} />;
}
