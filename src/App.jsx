import { useEffect, useState } from 'react';
import { getSupabase } from './lib/supabase';
import trimedixsLogo from './assets/trimedixs-logo.png';

const DASHBOARD_TEGELS = [
  {
    titel: 'Verlof',
    status: 'Volgt',
    omschrijving: 'Verlofaanvragen en verlofsaldo komen in een volgende stap.',
    accent: 'accent-green',
    span: 'bento-span-7',
  },
  {
    titel: 'Verzuim',
    status: 'Volgt',
    omschrijving: 'Ziek- en herstelmeldingen volgen in een volgende stap.',
    accent: 'accent-turquoise',
    span: 'bento-span-5',
  },
  {
    titel: 'Declaraties',
    status: 'Volgt',
    omschrijving: 'Onkosten indienen en bekijken komt later beschikbaar.',
    accent: 'accent-teal',
    span: 'bento-span-5',
  },
  {
    titel: "Collega's",
    status: 'Volgt',
    omschrijving: "Het overzicht van collega's wordt later gekoppeld.",
    accent: 'accent-mint',
    span: 'bento-span-7',
  },
];

function vertaalAuthFout(error) {
  const code = error?.code ?? '';
  const message = (error?.message ?? '').toLowerCase();

  if (code === 'invalid_credentials' || message.includes('invalid login credentials')) {
    return 'Het e-mailadres of wachtwoord klopt niet. Controleer je gegevens en probeer het opnieuw.';
  }
  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) {
    return 'Dit e-mailadres is nog niet bevestigd. Bevestig eerst je account of controleer de instellingen in Supabase.';
  }
  if (code === 'over_request_rate_limit' || error?.status === 429) {
    return 'Je hebt te vaak geprobeerd in te loggen. Wacht even en probeer het opnieuw.';
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Kan geen verbinding maken met Supabase. Controleer je internetverbinding en de instellingen in .env.local.';
  }
  return 'Inloggen is niet gelukt. Controleer je gegevens en probeer het opnieuw.';
}

export default function App() {
  const [session, setSession] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [configError, setConfigError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    let subscription;

    try {
      const supabase = getSupabase();

      supabase.auth.getSession().then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setErrorMessage(vertaalAuthFout(error));
        } else {
          setSession(data.session ?? null);
        }
        setIsCheckingSession(false);
      });

      const authListener = supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (!isMounted) return;
        setSession(nextSession ?? null);
        setIsCheckingSession(false);
      });
      subscription = authListener.data.subscription;
    } catch (err) {
      setConfigError(err instanceof Error ? err.message : 'De Supabase-instellingen ontbreken of zijn ongeldig.');
      setIsCheckingSession(false);
    }

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMessage('Vul zowel je e-mailadres als je wachtwoord in.');
      return;
    }

    setIsSubmitting(true);
    try {
      const supabase = getSupabase();
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        setErrorMessage(vertaalAuthFout(error));
        return;
      }

      setPassword('');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Inloggen is niet gelukt. Controleer de instellingen in .env.local.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    setErrorMessage('');
    setStatusMessage('');
    setIsSubmitting(true);

    try {
      const supabase = getSupabase();
      const { error } = await supabase.auth.signOut();
      if (error) {
        setErrorMessage('Uitloggen is niet gelukt. Probeer het opnieuw.');
        return;
      }
      setStatusMessage('Je bent uitgelogd.');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Uitloggen is niet gelukt. Probeer het opnieuw.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isCheckingSession) {
    return (
      <main className="auth-card">
        <img src={trimedixsLogo} alt="Trimedixs logo" className="brand-logo" />
        <p className="eyebrow">Jouw HR-oplossing</p>
        <h1>Even geduld...</h1>
        <p>We controleren of je al bent ingelogd.</p>
      </main>
    );
  }

  if (configError) {
    return (
      <main className="auth-card">
        <img src={trimedixsLogo} alt="Trimedixs logo" className="brand-logo" />
        <p className="eyebrow">Jouw HR-oplossing</p>
        <h1>Supabase is nog niet ingesteld</h1>
        <p className="alert alert-error" role="alert">
          {configError}
        </p>
        <p className="footnote">
          Controleer of <code>VITE_SUPABASE_URL</code> en <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in{' '}
          <code>.env.local</code> zijn ingevuld en herstart daarna <code>npm run dev</code>.
        </p>
      </main>
    );
  }

  if (session) {
    const userEmail = session.user?.email ?? 'onbekend e-mailadres';

    return (
      <main className="dashboard">
        <header className="dashboard-topbar">
          <div className="brand-block">
            <img src={trimedixsLogo} alt="Trimedixs logo" className="brand-logo" />
            <span className="brand-subtitle">HR-portaal</span>
          </div>
          <button type="button" className="btn-secondary" onClick={handleLogout} disabled={isSubmitting}>
            {isSubmitting ? 'Bezig met uitloggen...' : 'Uitloggen'}
          </button>
        </header>

        {errorMessage && (
          <p className="alert alert-error" role="alert">
            {errorMessage}
          </p>
        )}

        <section className="bento-grid" aria-label="Dashboard">
          <article className="bento-card bento-hero bento-span-8">
            <p className="eyebrow">Welkom terug</p>
            <h1>Welkom</h1>
            <p className="welcome-email">
              Je bent ingelogd als <strong>{userEmail}</strong>.
            </p>
            <p className="hero-note">
              Dit is het startpunt van jouw HR-oplossing. De onderdelen hieronder bouwen we stap voor stap verder uit.
            </p>
          </article>

          <article className="bento-card bento-status bento-span-4">
            <span className="status-pill">
              <span className="status-dot" aria-hidden="true" />
              Aangemeld
            </span>
            <h2>Jouw account</h2>
            <p className="status-email">{userEmail}</p>
            <p className="status-hint">Gebruik de knop rechtsboven om weer uit te loggen.</p>
          </article>

          {DASHBOARD_TEGELS.map((tegel) => (
            <article
              key={tegel.titel}
              className={`bento-card bento-tile ${tegel.accent} ${tegel.span}`}
              aria-disabled="true"
            >
              <div className="tile-head">
                <h2>{tegel.titel}</h2>
                <span className="tile-badge">{tegel.status}</span>
              </div>
              <p className="tile-description">{tegel.omschrijving}</p>
            </article>
          ))}
        </section>

        <p className="footnote">Je bent aangemeld via Supabase. Er zijn nog geen personeelsgegevens geladen.</p>
      </main>
    );
  }

  return (
    <main className="auth-card">
      <img src={trimedixsLogo} alt="Trimedixs logo" className="brand-logo" />
      <p className="eyebrow">Jouw HR-oplossing</p>
      <h1>Meld je aan</h1>
      <p>Log in met je e-mailadres en wachtwoord om de HR-oplossing te gebruiken.</p>

      {statusMessage && (
        <p className="alert alert-info" role="status">
          {statusMessage}
        </p>
      )}

      {errorMessage && (
        <p className="alert alert-error" role="alert">
          {errorMessage}
        </p>
      )}

      <form className="login-form" onSubmit={handleLogin} noValidate>
        <div className="field">
          <label htmlFor="email">E-mailadres</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="naam@trimedixs.nl"
            disabled={isSubmitting}
          />
        </div>

        <div className="field">
          <label htmlFor="password">Wachtwoord</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Vul je wachtwoord in"
            disabled={isSubmitting}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Bezig met inloggen...' : 'Inloggen'}
        </button>
      </form>
    </main>
  );
}
