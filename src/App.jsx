import { useEffect, useState } from 'react';
import { getSupabase } from './lib/supabase';

const DASHBOARD_TEGELS = [
  { titel: 'Verlof', status: 'volgt' },
  { titel: 'Verzuim', status: 'volgt' },
  { titel: 'Declaraties', status: 'volgt' },
  { titel: "Collega's", status: 'volgt' },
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
      <main>
        <p className="eyebrow">Trimedixs · jouw HR-oplossing</p>
        <h1>Even geduld...</h1>
        <p>We controleren of je al bent ingelogd.</p>
      </main>
    );
  }

  if (configError) {
    return (
      <main>
        <p className="eyebrow">Trimedixs · jouw HR-oplossing</p>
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
    return (
      <main className="dashboard">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">Trimedixs · jouw HR-oplossing</p>
            <h1>Welkom</h1>
            <p className="welcome-email">
              Je bent ingelogd met <strong>{session.user?.email ?? 'onbekend e-mailadres'}</strong>.
            </p>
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

        <section className="tiles-grid" aria-label="HR-onderdelen">
          {DASHBOARD_TEGELS.map((tegel) => (
            <article key={tegel.titel} className="tile">
              <h2>{tegel.titel}</h2>
              <p className="tile-status">{tegel.status}</p>
            </article>
          ))}
        </section>

        <p className="footnote">Je bent aangemeld via Supabase. Er zijn nog geen personeelsgegevens geladen.</p>
      </main>
    );
  }

  return (
    <main>
      <p className="eyebrow">Trimedixs · jouw HR-oplossing</p>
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
