import React, { useState } from 'react';
import { ArrowRight, Building2, Eye, EyeOff, KeyRound, Mail, Moon, Sun, Wifi, Wrench } from 'lucide-react';
import { GlassCard, RevealTitle } from '../components/GlassMotion';
import { RegisterModal } from '../components/RegisterModal';
import { useKost } from '../context/KostContext';

export function LoginView() {
  const { loginWithCredentials, isSaving, syncError, theme, toggleTheme, storage } = useKost();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [registration, setRegistration] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const result = await loginWithCredentials(identifier, password);
    if (!result.success) setError(result.error || 'Login gagal.');
  }

  return (
    <div className="glass-stage login-stage">
      <header className="login-bar">
        <a href="/" className="glass-brand">
          <img src="/logo.jpg" alt="" />
          <span><strong>Kost Isnina</strong><small>UIN Syarif Hidayatullah Jakarta</small></span>
        </a>
        <button type="button" className="glass-icon-button" onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Aktifkan tema terang' : 'Aktifkan tema gelap'}>
          {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </header>

      <main className="login-layout">
        <section className="login-intro">
          <div className="login-glow" aria-hidden="true"><i /><i /><i /></div>
          <p className="login-kicker"><Building2 size={17} /> Portal penghuni & pengelola</p>
          <RevealTitle className="login-title">Kost Isnina</RevealTitle>
          <p className="login-description">
            Cek info kamar, laporkan gangguan, dan pantau tindak lanjut pengelola dari satu dashboard.
          </p>
          <div className="login-features">
            <GlassCard className="login-feature">
              <Wifi size={21} />
              <span><strong>Gangguan WiFi</strong><small>Lapor dan dukung kendala satu zona.</small></span>
            </GlassCard>
            <GlassCard className="login-feature">
              <Wrench size={20} />
              <span><strong>Perbaikan fasilitas</strong><small>Lihat status dan jadwal penanganan.</small></span>
            </GlassCard>
          </div>
        </section>

        <GlassCard className="login-form-card">
          <div className="login-key"><KeyRound size={22} /></div>
          <RevealTitle as="h2" className="login-form-title">Masuk ke sistem</RevealTitle>
          <p>Akses akun penghuni atau pengelola.</p>
          <form onSubmit={submit} className="login-form">
            <label htmlFor="login-identifier">Email atau nomor WhatsApp</label>
            <div className="glass-input">
              <Mail size={17} aria-hidden="true" />
              <input id="login-identifier" autoComplete="username" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required maxLength={254} />
            </div>
            <label htmlFor="login-password">Kata sandi</label>
            <div className="glass-input">
              <KeyRound size={17} aria-hidden="true" />
              <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required maxLength={128} />
              <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {(error || syncError) && <p className="glass-error" role="alert">{error || syncError}</p>}
            <button className="glass-primary" disabled={isSaving} type="submit">
              {isSaving ? 'Memproses…' : 'Masuk'} <ArrowRight size={18} />
            </button>
          </form>
          <div className="login-register">
            <button type="button" onClick={() => setRegistration(true)}>Daftar sewa atau cek status</button>
          </div>
          {storage === 'sqlite' && <p className="login-dev-info">Lingkungan pengembangan lokal</p>}
        </GlassCard>
      </main>
      <RegisterModal isOpen={registration} onClose={() => setRegistration(false)} />
    </div>
  );
}
