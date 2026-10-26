const getInititals = (name: string) =>
    name
        .split(' ')
        .map((w) => w.charAt(0))
        .join('');

export { getInititals };
