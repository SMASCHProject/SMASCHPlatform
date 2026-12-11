export enum LoginError {
    Credentials = 'credentials',
    Unconfirmed = 'unconfirmed',
    Unavailable = 'unavailable',
    Unknown = 'unknown'
}

export const toLoginError = (code?: string | null): LoginError =>
    Object.values<string>(LoginError).includes(code ?? '')
        ? (code as LoginError)
        : LoginError.Unknown;
