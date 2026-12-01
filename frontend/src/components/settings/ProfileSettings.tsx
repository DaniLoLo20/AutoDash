'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import { apiClient }    from '@/services/api.client';
import {
  Card, CardHeader, Field, Input, Select, SaveButton, InfoRow, SectionDivider,
} from './ui';

const TIMEZONES = [
  { value: 'UTC',                    label: 'UTC' },
  { value: 'America/Mexico_City',    label: 'Mexico City (CST)' },
  { value: 'America/New_York',       label: 'New York (EST)' },
  { value: 'America/Los_Angeles',    label: 'Los Angeles (PST)' },
  { value: 'America/Bogota',         label: 'Bogotá (COT)' },
  { value: 'America/Lima',           label: 'Lima (PET)' },
  { value: 'America/Santiago',       label: 'Santiago (CLT)' },
  { value: 'America/Sao_Paulo',      label: 'São Paulo (BRT)' },
  { value: 'America/Buenos_Aires',   label: 'Buenos Aires (ART)' },
  { value: 'Europe/Madrid',          label: 'Madrid (CET)' },
];

const LOCALES = [
  { value: 'en',    label: 'English' },
  { value: 'es',    label: 'Español' },
  { value: 'pt',    label: 'Português' },
  { value: 'fr',    label: 'Français' },
  { value: 'de',    label: 'Deutsch' },
];

export function ProfileSettings() {
  const { user, setUser } = useAuthStore();

  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [phone,     setPhone]     = useState('');
  const [timezone,  setTimezone]  = useState('UTC');
  const [locale,    setLocale]    = useState('en');
  const [loading,   setLoading]   = useState(false);
  const [saved,     setSaved]     = useState(false);

  const [currPass,  setCurrPass]  = useState('');
  const [newPass,   setNewPass]   = useState('');
  const [confPass,  setConfPass]  = useState('');
  const [passErr,   setPassErr]   = useState('');
  const [passLoad,  setPassLoad]  = useState(false);
  const [passSaved, setPassSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    setFirstName(user.firstName || '');
    setLastName(user.lastName   || '');
    setPhone((user as any).phone    || '');
    setTimezone((user as any).timezone || 'UTC');
    setLocale((user as any).locale   || 'en');
  }, [user]);

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const res = await apiClient.patch('/users/me', {
        firstName, lastName, phone: phone || undefined, timezone, locale,
      });
      setUser(res.data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    setPassErr('');
    if (newPass.length < 8) { setPassErr('Password must be at least 8 characters'); return; }
    if (newPass !== confPass) { setPassErr('Passwords do not match'); return; }
    setPassLoad(true);
    try {
      await apiClient.patch('/users/me/password', {
        currentPassword: currPass,
        newPassword:     newPass,
      });
      setCurrPass(''); setNewPass(''); setConfPass('');
      setPassSaved(true);
      setTimeout(() => setPassSaved(false), 2500);
    } catch (e: any) {
      setPassErr(e?.response?.data?.message || 'Failed to change password');
    } finally {
      setPassLoad(false);
    }
  };

  return (
    <div className="space-y-5">

      {/* Profile */}
      <Card>
        <CardHeader title="Profile" subtitle="Your personal information" />

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="First Name" required>
              <Input value={firstName} onChange={setFirstName} placeholder="John" />
            </Field>
            <Field label="Last Name" required>
              <Input value={lastName} onChange={setLastName} placeholder="Doe" />
            </Field>
          </div>

          <Field label="Email" hint="Cannot be changed here">
            <Input value={user?.email || ''} onChange={() => {}} disabled />
          </Field>

          <Field label="Phone">
            <Input value={phone} onChange={setPhone} placeholder="+52 55 1234 5678" type="tel" />
          </Field>

          <SectionDivider label="Preferences" />

          <div className="grid grid-cols-2 gap-4">
            <Field label="Timezone">
              <Select value={timezone} onChange={setTimezone} options={TIMEZONES} />
            </Field>
            <Field label="Language">
              <Select value={locale} onChange={setLocale} options={LOCALES} />
            </Field>
          </div>
        </div>

        <div className="flex justify-end mt-6 pt-5" style={{ borderTop: '1px solid #1e2d3d' }}>
          <SaveButton onClick={handleSaveProfile} loading={loading} saved={saved} />
        </div>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader title="Change Password" subtitle="Use a strong password with at least 8 characters" />

        <div className="space-y-4">
          {passErr && (
            <div className="p-3 rounded-lg text-sm"
                 style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>
              {passErr}
            </div>
          )}
          <Field label="Current Password" required>
            <Input value={currPass} onChange={setCurrPass} type="password" placeholder="••••••••" />
          </Field>
          <Field label="New Password" required hint="Minimum 8 characters">
            <Input value={newPass} onChange={setNewPass} type="password" placeholder="••••••••" />
          </Field>
          <Field label="Confirm New Password" required>
            <Input value={confPass} onChange={setConfPass} type="password" placeholder="••••••••" />
          </Field>
        </div>

        <div className="flex justify-end mt-6 pt-5" style={{ borderTop: '1px solid #1e2d3d' }}>
          <SaveButton onClick={handleChangePassword} loading={passLoad} saved={passSaved} />
        </div>
      </Card>

      {/* Account info */}
      <Card>
        <CardHeader title="Account" subtitle="Read-only account details" />
        <InfoRow label="User ID"      value={user?.id?.substring(0, 8) + '…' || '—'} />
        <InfoRow label="Role"         value={user?.role || '—'} />
        <InfoRow label="Email"        value={user?.email || '—'} />
      </Card>
    </div>
  );
}
