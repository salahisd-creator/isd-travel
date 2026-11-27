// شعار ISD TRAVEL — الصور في client/public/brand
export default function Logo({ variant = 'row', light = false, tagline = '' }) {
  if (variant === 'full') {
    return (
      <a href="#top" className="logo-full" aria-label="ISD TRAVEL">
        <img src="/brand/logo-full.png" alt="ISD TRAVEL — Global Navigation Experts" />
      </a>
    );
  }
  return (
    <a href="#top" className={`logo ${light ? 'logo--light' : ''}`} aria-label="ISD TRAVEL">
      <img src="/brand/logo-mark.png" alt="" width="48" height="48" />
      <span className="logo__text" dir="ltr">
        <span className="logo__name"><strong>ISD</strong> TRAVEL</span>
        {tagline && <small className="logo__tag">{tagline}</small>}
      </span>
    </a>
  );
}
