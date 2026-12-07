import { Link } from "react-router-dom";

export function LegalConsent({
  checked,
  onChange,
  defaultChecked = false,
  compact = false,
  purpose = "to respond to my request and provide the services I ask about",
}) {
  const controlled = checked !== undefined;
  return (
    <label className={`legal-consent${compact ? " legal-consent-compact" : ""}`}>
      <input
        type="checkbox"
        name="consent"
        required
        checked={controlled ? checked : undefined}
        defaultChecked={controlled ? undefined : defaultChecked}
        onChange={onChange}
      />
      <span>
        I agree to the{" "}
        <Link to="/privacy-policy" target="_blank" rel="noreferrer">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link to="/terms-and-conditions" target="_blank" rel="noreferrer">
          Terms &amp; Conditions</Link>
        , and consent to PureCharge processing my personal information {purpose}.
      </span>
    </label>
  );
}
