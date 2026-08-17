import { useState } from 'react';

export default function OnboardingAuth({ form, setForm, error }) {
  return (
    <div>
      <h3 className="font-semibold text-gray-900 mb-5">Créez votre compte</h3>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <input
          required
          placeholder="Prénom"
          value={form.firstName}
          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <input
          required
          placeholder="Nom"
          value={form.lastName}
          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <input
          placeholder="Filière (ex: Génie Informatique)"
          value={form.filiere}
          onChange={(e) => setForm({ ...form, filiere: e.target.value })}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
        <input
          placeholder="Niveau (ex: 4e Année)"
          value={form.niveau}
          onChange={(e) => setForm({ ...form, niveau: e.target.value })}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      <input
        type="email"
        required
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 mb-4"
      />
      <input
        type="password"
        required
        minLength={8}
        placeholder="Mot de passe (min. 8 caractères)"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
      />

      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </div>
  );
}
