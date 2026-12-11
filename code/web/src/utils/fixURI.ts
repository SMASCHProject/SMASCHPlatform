const fixURI = (str: string) => {
    return str
        .replace(/%5B/g, '[')
        .replace(/%5D/g, ']')
        .replace(/%3A/g, ':')
        .replace(/%2A/g, '*')
        .replace(/%24/g, '$');
};

export { fixURI };
