import logoUrl from '../assets/logo.svg';

/** Imported through Vite so the path resolves in dev, in `preview` and in the packaged `file://` app. */
export function BrandLogo() {
  return <img className="brand-logo" src={logoUrl} alt="Charlie MJ Polyglot" draggable={false} />;
}
