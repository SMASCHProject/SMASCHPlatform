'use client';
import { ErrorScreen, ErrorType } from '../../../screens/error-screens/ErrorScreen';

export default function NotAuthorized() {
    return <ErrorScreen type={ErrorType.Unauthorized} />;
}
