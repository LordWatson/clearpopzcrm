import type { SVGAttributes } from 'react';

/** The ClearPopz mark: a bubble with a highlight. Inherits `currentColor`. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden
        >
            <circle
                fill="none"
                cx="20"
                cy="20"
                r="16"
                stroke="currentColor"
                strokeWidth="4"
            />
            <path
                fill="none"
                d="M13 18a8 8 0 0 1 6-6"
                stroke="currentColor"
                strokeWidth="3.5"
                strokeLinecap="round"
            />
        </svg>
    );
}
