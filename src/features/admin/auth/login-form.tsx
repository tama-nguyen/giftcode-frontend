'use client';

import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useState, type FormEvent } from 'react';
import { admin, setCsrf } from '@/shared/api/admin/client';
import { errorText } from '../errors';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await admin<{ csrfToken: string }>('/auth/login', { method: 'POST', body: { email, password, totp: totp || undefined } });
      setCsrf(r.csrfToken);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full load on purpose: the session changed, so no cached admin state may survive
      window.location.href = '/admin';
    } catch (err) { setError(errorText(err)); setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <TextInput label="Email" type="email" htmlName="email" value={email} onChange={setEmail} autoComplete="username" isRequired />
      <TextInput label="Mật khẩu" type="password" htmlName="password" value={password} onChange={setPassword} autoComplete="current-password" isRequired />
      <TextInput label="Mã xác thực (nếu đã bật)" description="6 số trong ứng dụng xác thực." htmlName="totp" value={totp} onChange={(v) => setTotp(v.replace(/\D/g, '').slice(0, 6))} autoComplete="one-time-code" isOptional />
      {error && <div role="alert"><Banner status="error" title={error} /></div>}
      <Button type="submit" label="Đăng nhập" variant="primary" size="lg" isLoading={busy} width="100%" />
    </form>
  );
}
