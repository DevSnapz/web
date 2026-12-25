import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export const PatchClubLogo: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="8" fill="#161b22" stroke="#3d444d" strokeWidth="1.5" />
    <path d="M10 11L6 16L10 21" stroke="#79c0ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M22 11L26 16L22 21" stroke="#79c0ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17.5 7L13 16H18L14.5 25" stroke="#ff7b72" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const OctocatIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12.5.75C6.146.75 1 5.896 1 12.25c0 5.089 3.292 9.387 7.863 10.91.575.101.79-.244.79-.546 0-.272-.014-1.178-.014-2.142-2.889.532-3.636-.704-3.866-1.35-.13-.331-.69-1.352-1.18-1.625-.402-.216-.977-.748-.014-.762.906-.014 1.553.834 1.769 1.179 1.035 1.74 2.688 1.25 3.349.948.1-.747.402-1.25.733-1.538-2.559-.287-5.232-1.279-5.232-5.678 0-1.25.445-2.285 1.178-3.09-.115-.288-.517-1.467.115-3.048 0 0 .963-.302 3.163 1.179.92-.259 1.897-.388 2.875-.388.977 0 1.955.13 2.875.388 2.2-1.495 3.162-1.179 3.162-1.179.633 1.581.23 2.76.115 3.048.733.805 1.179 1.825 1.179 3.09 0 4.413-2.688 5.39-5.247 5.678.417.36.776 1.05.776 2.128 0 1.538-.014 2.774-.014 3.162 0 .302.216.662.79.547C20.709 21.637 24 17.324 24 12.25 24 5.896 18.854.75 12.5.75Z" />
  </svg>
);

export const RepoIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z" />
  </svg>
);

export const StarIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.695Z" />
  </svg>
);

export const StarFillIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
  </svg>
);

export const ForkIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M5 3.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm0 2.122a2.25 2.25 0 1 0-1.5 0v.878A2.25 2.25 0 0 0 5.75 8.5h1.5v2.128a2.251 2.251 0 1 0 1.5 0V8.5h1.5a2.25 2.25 0 0 0 2.25-2.25v-.878a2.25 2.25 0 1 0-1.5 0v.878a.75.75 0 0 1-.75.75h-4.5A.75.75 0 0 1 5 6.25v-.878Zm3.75 7.378a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm3-8.75a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
  </svg>
);

export const GitPullRequestIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.5 5.396V4h3.25a.75.75 0 0 1 .75.75v5.372a2.25 2.25 0 1 1-1.5 0V5.5H9.5v1.396l-2.323-2.323a.75.75 0 0 1 0-1.06l2.323-2.323V2.5H12a2.25 2.25 0 0 1 2.25 2.25v5.372a2.25 2.25 0 1 1-1.5 0V4.75a.75.75 0 0 0-.75-.75H9.5V2.604Z" />
  </svg>
);

export const IssueOpenedIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" />
    <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z" />
  </svg>
);

export const IssueClosedIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M11.28 6.78a.75.75 0 0 0-1.06-1.06L7.25 8.69 5.78 7.22a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.06 0l3.5-3.5Z" />
    <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0Zm-1.5 0a6.5 6.5 0 1 0-13 0 6.5 6.5 0 0 0 13 0Z" />
  </svg>
);

export const HeartIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="m8 14.25.345.666a.75.75 0 0 1-.69 0l-.008-.004-.018-.01a7.152 7.152 0 0 1-.31-.17 22.055 22.055 0 0 1-3.434-2.414C2.045 10.731 0 8.35 0 5.5 0 2.836 2.086 1 4.75 1a5.002 5.002 0 0 1 3.25 1.185A5.002 5.002 0 0 1 11.25 1C13.914 1 16 2.836 16 5.5c0 2.85-2.045 5.231-3.885 6.818a22.066 22.066 0 0 1-3.434 2.414 7.218 7.218 0 0 1-.31.17l-.018.01-.008.004Zm0-1.745c.18-.112.355-.23.525-.355 1.706-1.25 3.525-3.136 3.525-5.65 0-1.854-1.396-3.25-3.25-3.25a3.5 3.5 0 0 0-2.8 1.4.75.75 0 0 1-1.199 0 3.5 3.5 0 0 0-2.801-1.4C2.146 3.25.75 4.646.75 6.5c0 2.514 1.819 4.4 3.525 5.65.17.125.345.243.525.355C5.7 13.08 6.95 13.784 8 14.34c1.05-.556 2.3-1.26 3.2-1.835Z" />
  </svg>
);

export const ZapIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8.5 0a.75.75 0 0 1 .69.458l4.5 10A.75.75 0 0 1 13 11.5H8.75L9.5 15.25a.75.75 0 0 1-1.28.618l-5.5-6.5A.75.75 0 0 1 3.25 8h4.5L7.06 1.458A.75.75 0 0 1 7.75.75h.75ZM4.64 9.5 8 13.473l-.44-2.223A.75.75 0 0 1 8.3 10.5H11.5L8.5 3.834l.44 2.224A.75.75 0 0 1 8.2 6.5H5.06l-.42 3Z" />
  </svg>
);

export const CheckIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z" />
  </svg>
);

export const EyeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 2c1.981 0 3.671.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.45.678-1.367 1.932-2.637 3.023C11.67 13.008 9.981 14 8 14c-1.981 0-3.671-.992-4.933-2.078C1.797 10.83.88 9.577.43 8.899a1.62 1.62 0 0 1 0-1.798c.45-.678 1.367-1.932 2.637-3.023C4.33 2.992 6.019 2 8 2ZM1.679 7.932a.12.12 0 0 0 0 .136c.411.62 1.259 1.766 2.41 2.756C5.243 11.815 6.643 12.5 8 12.5c1.357 0 2.757-.685 3.91-1.676 1.152-.99 2-2.136 2.411-2.756a.12.12 0 0 0 0-.136c-.411-.62-1.259-1.766-2.41-2.756C10.757 4.185 9.357 3.5 8 3.5c-1.357 0-2.757.685-3.91 1.676-1.152.99-2 2.136-2.411 2.756ZM8 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
  </svg>
);

export const CommentDiscussionIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M1.75 1A1.75 1.75 0 0 0 0 2.75v9.5C0 13.216.784 14 1.75 14H3v1.543a1.458 1.458 0 0 0 2.504.996L8.53 14H14.25A1.75 1.75 0 0 0 16 12.25v-9.5A1.75 1.75 0 0 0 14.25 1H1.75ZM1.5 2.75a.25.25 0 0 1 .25-.25h12.5a.25.25 0 0 1 .25.25v9.5a.25.25 0 0 1-.25.25H8.53a.75.75 0 0 0-.53.22L5 15.443V13.5a.75.75 0 0 0-.75-.75H1.75a.25.25 0 0 1-.25-.25Z" />
  </svg>
);

export const SearchIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M10.68 11.74a6 6 0 0 1-7.922-8.982 6 6 0 0 1 8.982 7.922l3.04 3.04a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215ZM11.5 7a4.499 4.499 0 1 0-8.997 0A4.499 4.499 0 0 0 11.5 7Z" />
  </svg>
);

export const PeopleIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M2 5.5a3.5 3.5 0 1 1 5.898 2.549 5.508 5.508 0 0 1 3.034 4.084.75.75 0 1 1-1.482.235 4.002 4.002 0 0 0-7.899 0 .75.75 0 0 1-1.482-.236A5.507 5.507 0 0 1 3.102 8.05 3.493 3.493 0 0 1 2 5.5ZM11 4a3.001 3.001 0 0 1 2.22 5.018 5.01 5.01 0 0 1 2.56 3.012.749.749 0 0 1-.512.924.75.75 0 0 1-.924-.513 3.51 3.51 0 0 0-2.316-2.52.75.75 0 0 1-.482-.72 1.5 1.5 0 1 0-2.091-1.393.75.75 0 0 1-.741-.75A3 3 0 0 1 11 4Zm-5.5 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
  </svg>
);

export const OrganizationIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M1.75 1.5A1.75 1.75 0 0 0 0 3.25v9.5c0 .966.784 1.75 1.75 1.75h12.5A1.75 1.75 0 0 0 16 12.75v-9.5A1.75 1.75 0 0 0 14.25 1.5ZM1.5 3.25a.25.25 0 0 1 .25-.25h12.5a.25.25 0 0 1 .25.25v9.5a.25.25 0 0 1-.25.25H1.75a.25.25 0 0 1-.25-.25ZM4 5.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 4 5.25Zm0 3a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 4 8.25Zm0 3a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 4 11.25Zm5-6a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 9 5.25Zm0 3a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 9 8.25Zm0 3a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 9 11.25Z" />
  </svg>
);

export const LocationIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="m12.596 11.596-3.535 3.536a1.5 1.5 0 0 1-2.122 0l-3.535-3.536a6.5 6.5 0 1 1 9.192-9.193 6.5 6.5 0 0 1 0 9.193Zm-1.06-8.132a5 5 0 1 0-7.072 7.072L8 14.112l3.536-3.576a5 5 0 0 0 0-7.072ZM8 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
  </svg>
);

export const LinkIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="m7.775 3.275 1.25-1.25a3.5 3.5 0 1 1 4.95 4.95l-2.5 2.5a3.5 3.5 0 0 1-4.95 0 .751.751 0 0 1 .018-1.042.751.751 0 0 1 1.042-.018 2 2 0 0 0 2.83 0l2.5-2.5a2.002 2.002 0 0 0-2.83-2.83l-1.25 1.25a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042Zm-1.2 8.725-1.25 1.25a2 2 0 0 1-2.83-2.83l2.5-2.5a2 2 0 0 1 2.83 0 .75.75 0 0 1 1.06 1.06 3.5 3.5 0 0 1-4.95 0l-2.5 2.5a3.5 3.5 0 0 1 4.95 4.95l1.25-1.25a.75.75 0 0 1 1.06 1.06Z" />
  </svg>
);

export const GlobeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 0 0 1.206 3.754l2.128-.71a4.996 4.996 0 0 1 0-6.088L2.706 4.246A6.47 6.47 0 0 0 1.5 8Zm2.355 4.793 2.129-.71a5.006 5.006 0 0 1 4.032 0l2.129.71A6.473 6.473 0 0 1 8 14.5a6.473 6.473 0 0 1-4.145-1.707Zm8.284-.693 2.128.71A6.5 6.5 0 0 0 14.5 8a6.47 6.47 0 0 0-1.206-3.754l-2.128.71a4.996 4.996 0 0 1 0 6.088ZM12.145 3.207 10.016 3.917a5.006 5.006 0 0 1-4.032 0L3.855 3.207A6.473 6.473 0 0 1 8 1.5a6.473 6.473 0 0 1 4.145 1.707ZM8 6.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z" />
  </svg>
);

export const CodeIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="m11.28 3.22 4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.749.749 0 0 1-1.275-.326.749.749 0 0 1 .215-.734L13.94 8l-3.72-3.72a.749.749 0 0 1 .326-1.275.749.749 0 0 1 .734.215Zm-6.56 0a.751.751 0 0 1 1.06 1.06L2.06 8l3.72 3.72a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215L.47 8.53a.75.75 0 0 1 0-1.06Z" />
  </svg>
);

export const GitBranchIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M11.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm-2.25.75a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM3.5 3.25a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z" />
  </svg>
);

export const TrophyIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M4.5 1a.75.75 0 0 0-.75.75v1.5a3.5 3.5 0 0 0 3.5 3.5h1.5a3.5 3.5 0 0 0 3.5-3.5v-1.5a.75.75 0 0 0-.75-.75h-7ZM10.75 3.25a2 2 0 0 1-2 2h-1.5a2 2 0 0 1-2-2V2.5h5.5v.75ZM1 2.75a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v1.5a3.5 3.5 0 0 1-3.5 3.5h-.75a.75.75 0 0 1-.75-.75v-4.25Zm10 0a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 .75.75v4.25a.75.75 0 0 1-.75.75h-.75a3.5 3.5 0 0 1-3.5-3.5v-1.5ZM8 9a3.75 3.75 0 0 0-3.67 3h7.34A3.75 3.75 0 0 0 8 9Zm-4 4.5v1a.75.75 0 0 0 .75.75h6.5a.75.75 0 0 0 .75-.75v-1a.75.75 0 0 0-.75-.75h-6.5a.75.75 0 0 0-.75.75Z" />
  </svg>
);

export const BookIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.244a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.244a2.25 2.25 0 0 0-1.756.843l-.25.301v-9.69a2.25 2.25 0 0 0-2.25-2.25H1.5v10.5h3.5a.75.75 0 0 1 0 1.5H.75a.75.75 0 0 1-.75-.75V1.75Zm8.75 11.393a3.748 3.748 0 0 1 2.256-.893h3.494V2.5h-3.494a2.25 2.25 0 0 0-2.25 2.25v8.393Z" />
  </svg>
);

export const ShieldIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M7.467.133a1.748 1.748 0 0 1 1.066 0l5.25 1.68A1.75 1.75 0 0 1 15 3.48v4.27c0 4.29-2.78 8.04-6.81 9.17a1.748 1.748 0 0 1-.38.08 1.748 1.748 0 0 1-.38-.08C3.4 15.79.62 12.04.62 7.75V3.48c0-.75.48-1.42 1.21-1.667l5.637-1.68Z" />
  </svg>
);

export const SparkleIcon: React.FC<IconProps> = ({ className = 'w-4 h-4 fill-current' }) => (
  <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
    <path d="M7.53 1.282a.5.5 0 0 1 .94 0l1.19 3.665a.5.5 0 0 0 .375.375l3.665 1.19a.5.5 0 0 1 0 .94l-3.665 1.19a.5.5 0 0 0-.375.375l-1.19 3.665a.5.5 0 0 1-.94 0l-1.19-3.665a.5.5 0 0 0-.375-.375L2.3 8.392a.5.5 0 0 1 0-.94l3.665-1.19a.5.5 0 0 0 .375-.375L7.53 1.282Z" />
  </svg>
);
