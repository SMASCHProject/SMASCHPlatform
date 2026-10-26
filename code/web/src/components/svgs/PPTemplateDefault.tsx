import React from 'react';

// Neutral fallback pattern for templates without a dedicated artwork (e.g. a new type, or an
// instance whose template was unpublished). No letters baked in, unlike the type-specific ones.
const PPTemplateDefault = () => (
    <svg
        width='260'
        height='200'
        viewBox='0 0 260 200'
        fill='none'
        xmlns='http://www.w3.org/2000/svg'
    >
        <rect width='260' height='200' fill='url(#pp_template_default_gradient)' />
        <defs>
            <linearGradient
                id='pp_template_default_gradient'
                x1='0'
                y1='0'
                x2='260'
                y2='200'
                gradientUnits='userSpaceOnUse'
            >
                <stop stopColor='#ECEFF1' />
                <stop offset='1' stopColor='#CFD8DC' />
            </linearGradient>
        </defs>
    </svg>
);

export { PPTemplateDefault };
