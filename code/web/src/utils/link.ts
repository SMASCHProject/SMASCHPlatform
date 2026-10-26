const trimURL = (url: string) => url.replace('https://', '').replace('www.', '');

const getExternalUrl = (url: string) => {
    if (url.startsWith('https://')) return url;
    // A domain the user already typed with a `www.` prefix must not get a second one.
    if (url.startsWith('www.')) return `https://${url}`;
    if (url.startsWith('/www.')) return `https://${url}`;
    else return `https://www.${url}`;
};

const openInNewTab = (link: string): void => {
    window.open(getExternalUrl(link), '_blank', 'noopener,noreferrer');
};

const redirectTo = (link: string) => {
    window.open(getExternalUrl(link), 'noopener,noreferrer');
};

const isDomain = (url: string, domain: string) => {
    return (
        url.startsWith(domain) ||
        url.startsWith(`https://${domain}`) ||
        url.startsWith(`https://www.${domain}`) ||
        url.startsWith(`www.${domain}`)
    );
};

export { openInNewTab, redirectTo, trimURL, isDomain };
