
import React from 'react';

const LogoIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        stroke="none" 
        {...props}
    >
        <path d="M4 4v16h2V4H4zm5 0v5h2V4H9zm4 0v10h2V4h-2zm5 0v16h2V4h-2z" />
    </svg>
);

export default LogoIcon;
