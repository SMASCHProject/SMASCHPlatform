'use client';

import { ErrorScreen, ErrorType } from '../../../screens/error-screens/ErrorScreen';

export default function LoggedOut() {
    return <ErrorScreen type={ErrorType.LoggedOut} />;
}
