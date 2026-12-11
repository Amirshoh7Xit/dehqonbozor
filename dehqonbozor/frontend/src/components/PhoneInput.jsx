/** +998 prefix phone input; value = 9 local digits / Telefon raqam maydoni */
export default function PhoneInput({ id, value, onChange, autoFocus }) {
  return (
    <div className="flex">
      <span className="flex items-center rounded-l-xl border border-r-0 border-ink-900/10 bg-ink-900/[0.03] px-3 text-sm font-medium text-ink-700">🇺🇿 +998</span>
      <input
        id={id}
        className="input rounded-l-none"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="90 123 45 67"
        maxLength={12}
        autoFocus={autoFocus}
        required
        value={value.replace(/^(\d{2})(\d{0,3})(\d{0,2})(\d{0,2}).*/, (_, a, b, c, d) => [a, b, c, d].filter(Boolean).join(' '))}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, '').slice(0, 9))}
      />
    </div>
  );
}
