export default function Logo({ size = 28 }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="9" fill="#1F5C3F" />
        <path
          d="M10 13h12l-1.2 8.4a1.5 1.5 0 0 1-1.48 1.28h-6.64a1.5 1.5 0 0 1-1.48-1.28L10 13Z"
          stroke="#F4EFE4"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M12.5 13 14 9.5h4L19.5 13" stroke="#F4EFE4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M13.5 16.5v3.5M18.5 16.5v3.5" stroke="#F4EFE4" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 600,
          fontSize: size * 0.7,
          color: "var(--forest-900)",
        }}
      >
        QuickCart
      </span>
    </span>
  );
}
