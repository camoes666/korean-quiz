import React from 'react';

export function PortraitSilhouette({
  hairColor = '#2A2628',
}: {
  hairColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 200"
      className="w-full h-full"
      role="img"
      aria-label="Studio portrait silhouette"
    >
      <rect width="180" height="200" rx="90" fill="#F5F1EB" />
      <path
        d="M28 192 C32 152, 62 142, 90 142 C118 142, 148 152, 152 192 Z"
        fill="#E5D7CA"
      />
      <rect x="74" y="114" width="32" height="36" rx="12" fill="#E9D6C6" />
      <path
        d="M42 84 C42 42, 64 26, 90 26 C116 26, 138 42, 138 84 L142 132 C126 140, 114 134, 90 134 C66 134, 54 140, 38 132 Z"
        fill={hairColor}
      />
      <ellipse cx="90" cy="84" rx="34" ry="42" fill="#F2E2D4" />
      <path
        d="M54 78 C56 46, 70 30, 90 30 C110 30, 124 46, 126 78 C118 58, 102 52, 90 54 C78 52, 62 58, 54 78 Z"
        fill={hairColor}
      />
      <path
        d="M72 80 Q77 77 82 80 M98 80 Q103 77 108 80"
        stroke="#786A63"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M84 104 Q90 108 96 104"
        stroke="#C58B82"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
