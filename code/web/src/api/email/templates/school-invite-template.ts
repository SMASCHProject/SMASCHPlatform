import xss from 'xss';

// School Invite Email Template

export type SchoolInviteTemplateOptions = {
    timestamp: string;
    from_name: string;
    message: string;
    school_name: string;
    platform_link: string;
};

export const getSchoolInviteTemplate = (options: SchoolInviteTemplateOptions): string => {
    // Sanitize all props before passing them into HTML
    const { timestamp, from_name, message, school_name, platform_link } = {
        timestamp: xss(options.timestamp),
        from_name: xss(options.from_name),
        message: xss(options.message),
        school_name: xss(options.school_name),
        platform_link: xss(options.platform_link)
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
                    padding-bottom: 10px;
                    margin-top: 10px;
                    white-space: pre-line;
                }
                .content-text {
                    color: #45464F;
                }
                .italic {
                    font-style: italic;
                }
                .secondary {
                    color: #30303080;
                }
                .link {
                    color:#A50034;
                }
                .footer-text {
                    border-top: 1px solid #dddddd;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    ${timestamp} ${from_name} via PMP:
                </div>
                <div class="content">
                    <strong>Einladung zu SMASCH</strong>
                    <br />
                    <p class="content-text">
                    ${from_name} hat Sie eingeladen, dem Partner ${school_name} auf SMASCH beizutreten.
                    <br />
                    Nachricht von ${from_name}:
                    <br />
                    <br />
                    <span class="italic">${message}</span>
                    <br />
                    <br />
                    <a href="${platform_link}" class="link">${platform_link}</a>
                    <br />
                    <br />
                    Registrieren Sie sich bei SMASCH, um das Profil Ihres Partners zu sehen und mit anderen Teilnehmer:innen zu kommunizieren.
                    <br />
                    <br />
                    Ihr SMASCH Team
                    </p>
                </div>
                <div class="footer-text">
                <p class="secondary">
                    ${from_name} has invited you to join the partner ${school_name} on SMASCH.
                    <br />
                    Message from ${from_name}:
                    <br />
                    <br />
                    <span class="italic">${message}</span>
                    <br />
                    <br />
                    <a href="${platform_link}" class="link">${platform_link}</a>
                    <br />
                    <br />
                    Join SMASCH to see the profile of your partner and communicate with other participants.
                    <br />
                    <br />
                    Your SMASCH team
                    </p>
                </div>
                <div class="footer-text">
                <p class="secondary">
                    ${from_name} zaprosił(a) Cię do dołączenia do partnera ${school_name} na platformie SMASCH.
                    <br />
                    Wiadomość od ${from_name}:
                    <br />
                    <br />
                    <span class="italic">${message}</span>
                    <br />
                    <br />
                    <a href="${platform_link}" class="link">${platform_link}</a>
                    <br />
                    <br />
                    Zarejestruj się w SMASCH, aby zobaczyć profil swojego partnera i komunikować się z innymi osobami z partnera.
                    <br />
                    <br />
                    Twój zespół SMASCH
                    </p>
                </div>
            </div>
        </body>
        </html>
    `;
};
