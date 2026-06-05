"use client";

type HeroBannerProps = {
  title: string;
  subtitle: string;
  videoUrl: string;
  logoUrl?: string;
  onOpenInstructions: () => void;
};

export default function HeroBanner({
  title,
  subtitle,
  videoUrl,
  logoUrl,
  onOpenInstructions
}: HeroBannerProps) {
  return (
    <section className="hero">
      <video className="hero-video" src={videoUrl} autoPlay muted loop playsInline />
      <div className="hero-overlay" />
      <div className="hero-content">
        {logoUrl ? <img src={logoUrl} alt="Covista mark" className="hero-logo" /> : null}
        <h1>{title}</h1>
        <p>{subtitle}</p>
        <button type="button" className="btn btn-primary" onClick={onOpenInstructions}>
          Instructions & Demo
        </button>
      </div>
    </section>
  );
}
