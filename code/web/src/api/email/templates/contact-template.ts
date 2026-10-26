import xss from 'xss';

// Contact Email Template

export type ContactTemplateOptions = {
    timestamp: string;
    to_name: string;
    from_name: string;
    from_email: string;
    subject: string;
    content: string;
};

export const getContactTemplate = (
    options: ContactTemplateOptions,
    copyToSelf?: boolean
): string => {
    // Sanitize all props before passing them into HTML
    const { timestamp, from_name, to_name, from_email, subject, content } = {
        timestamp: xss(options.timestamp),
        from_name: xss(options.from_name),
        to_name: xss(options.to_name),
        from_email: xss(options.from_email),
        subject: xss(options.subject),
        content: xss(options.content)
    };
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    color: #333333;
                    line-height: 1.6;
                    margin: 0;
                    padding: 0;
                    font-size: 13px;
                }
                .container {
                    width: 100%;
                    padding: 20px;
                }
                .header {
                    color: #303030;
                }
                .content {
                    border-top: 1px solid #dddddd;
                    padding-top: 10px;
                    margin-top: 10px;
                    white-space: pre-line;
                }
                .content-text {
                    color: #45464F;
                }
                .secondary {
                    opacity: 0.5;
                }
                .footer-text {
                    line-height: 1;
                    border-top: 1px solid #dddddd;
                    margin-top: 40px;;
                }
            </style>
        </head>
        <body>
            <div class="container">
                ${
                    copyToSelf
                        ? `
                <div class="header">Kopie der Nachricht an ${to_name}</div>
                <div class="header secondary">Copy of the message to ${to_name}</div>
                <div class="header secondary">Kopia wiadomości do ${to_name}</div>
                <br/>
                `
                        : ''
                }
                <div class="header">
                    ${timestamp} ${from_name} via PMP:
                </div>
                <div class="content">
                    <strong>${subject}</strong>
                    <p class="content-text">
                    ${content}
                    </p>
                </div>
                <div class="footer-text">
                    <p>
                    ${`Du kannst auf diese Email antworten, deine Antwort wird dann direkt an ${from_name} (${from_email}) geleitet.`}
                    </p>
                    <p class="secondary">
                    ${`You can reply to this email and your reply will be forwarded directly to ${from_name} (${from_email}).`}
                    </p>
                    <p class="secondary">
                    ${`Możesz odpowiedzieć na tego e-maila, a Twoja odpowiedź zostanie przekazana bezpośrednio do ${from_name} (${from_email}).`}
                    </p>
                </div>
            </div>
        </body>
        </html>
    `;
};
