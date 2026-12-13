import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { SegmentedControl, TextInput } from '../components/FormControls';
import { Button } from '../components/Primitives';
import { getRoleHome } from '../components/RouteGuard';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const u = await login({ email, password });
      const next = searchParams.get('next');
      if (next && next.startsWith('/')) {
        navigate(next, { replace: true });
      } else {
        navigate(getRoleHome(u.role), { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cbh-container py-5 d-flex justify-content-center">
      <div className="w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="cbh-eyebrow mb-2">AAU 4 Kilo</div>
          <h1 className="cbh-h1">Log in</h1>
        </div>
        <div className="cbh-surface">
          {error && (
            <div className="cbh-badge cbh-badge-danger w-100 mb-3 py-2" style={{ height: 'auto' }} role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate>
            <TextInput
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <TextInput
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <Button type="submit" className="w-100 mt-2" loading={submitting}>
              Log in
            </Button>
          </form>
          <div className="text-center mt-4 small">
            New here? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'student';

  const [role, setRole] = useState(initialRole);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fields, setFields] = useState({});
  const [topError, setTopError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFields({});
    setTopError(null);
    setSubmitting(true);
    try {
      const u = await register({
        full_name: fullName,
        email,
        phone: phone || undefined,
        password,
        role,
      });
      navigate(getRoleHome(u.role), { replace: true });
    } catch (err) {
      if (err.fields) setFields(err.fields);
      else setTopError(err.message || 'Unable to register.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cbh-container py-5 d-flex justify-content-center">
      <div className="w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <div className="cbh-eyebrow mb-2">Campus Business Hub</div>
          <h1 className="cbh-h1">Create account</h1>
        </div>
        <div className="cbh-surface">
          {topError && (
            <div className="cbh-badge cbh-badge-danger w-100 mb-3 py-2" style={{ height: 'auto' }} role="alert">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              <span>{topError}</span>
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate>
            <SegmentedControl
              label="I am joining as"
              value={role}
              onChange={setRole}
              options={[
                { value: 'student', label: "I'm a student" },
                { value: 'owner', label: 'I own a business' },
              ]}
            />
            <TextInput
              label="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={fields.full_name}
              required
            />
            <TextInput
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fields.email}
              required
            />
            <TextInput
              label="Phone (optional)"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              helper="e.g. +251911223344"
              error={fields.phone}
            />
            <TextInput
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              helper="At least 8 characters, with at least one letter and one number."
              error={fields.password}
              required
            />
            <Button type="submit" className="w-100 mt-2" loading={submitting}>
              Create account
            </Button>
          </form>
          <div className="text-center mt-4 small">
            Already have an account? <Link to="/login">Log in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AccountPage() {
  const { user, setUser } = useAuth();
  const { preference, setPreference } = useTheme();
  const { addToast } = useToast();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [telegram, setTelegram] = useState('');
  const [profileFields, setProfileFields] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwFields, setPwFields] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
      setTelegram(user.telegram_handle || '');
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileFields({});
    setSavingProfile(true);
    try {
      const updated = await api.patch('/users/me', {
        full_name: fullName,
        phone: phone || null,
        telegram_handle: telegram || null,
      });
      setUser(updated);
      addToast('Profile updated.');
    } catch (err) {
      if (err.fields) setProfileFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    setPwFields({});
    setSavingPw(true);
    try {
      await api.post('/users/me/password', {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      addToast('Password changed.');
    } catch (err) {
      if (err.fields) setPwFields(err.fields);
      else addToast(err.message, 'error');
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <div className="cbh-container-narrow py-5">
      <h1 className="cbh-h1 mb-4">Account settings</h1>

      <section className="cbh-surface mb-4">
        <h2 className="cbh-h3 mb-3">Profile</h2>
        <form onSubmit={handleProfileSave}>
          <TextInput
            label="Full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={profileFields.full_name}
            required
          />
          <TextInput
            label="Phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            error={profileFields.phone}
          />
          <TextInput
            label="Telegram handle"
            value={telegram}
            onChange={(e) => setTelegram(e.target.value)}
            helper="Without @"
            error={profileFields.telegram_handle}
          />
          <Button type="submit" loading={savingProfile}>
            Save profile
          </Button>
        </form>
      </section>

      <section className="cbh-surface mb-4">
        <h2 className="cbh-h3 mb-3">Appearance</h2>
        <SegmentedControl
          label="Theme"
          value={preference}
          onChange={setPreference}
          options={[
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
      </section>

      <section className="cbh-surface">
        <h2 className="cbh-h3 mb-3">Change password</h2>
        <form onSubmit={handlePasswordSave}>
          <TextInput
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            error={pwFields.current_password}
            required
          />
          <TextInput
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={pwFields.new_password}
            required
          />
          <Button type="submit" variant="secondary" loading={savingPw}>
            Update password
          </Button>
        </form>
      </section>
    </div>
  );
}
