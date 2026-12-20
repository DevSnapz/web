import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchPublicProfile } from '../lib/db';
import { isSupabaseConfigured } from '../lib/supabase';
import type { BuilderProfile, Project } from '../types';

export default function PublicProfilePage({ projects, currentUser }: { projects: Project[]; currentUser: BuilderProfile | null }) {
  const { handle } = useParams();
  const [profile, setProfile] = useState<BuilderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const load = currentUser?.handle === handle ? Promise.resolve(currentUser) :
      isSupabaseConfigured && handle ? fetchPublicProfile(handle) : Promise.resolve(null);
    load.then((result) => { if (active) setProfile(result); })
      .catch(() => { if (active) setError('Could not load this builder profile.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [handle, currentUser]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 pb-20 pt-36 sm:px-8">
      <Link to="/explore" className="text-xs font-semibold text-[#ff4d00]">← Explore projects</Link>
      {loading ? <p role="status" className="mt-8">Loading builder…</p> : error || !profile ? (
        <h1 className="mt-8 text-3xl font-semibold">{error || 'Builder profile not found'}</h1>
      ) : <>
        <section className="mt-7 rounded-3xl border border-black/15 bg-white/60 p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-5">
            <img className="h-20 w-20 rounded-full border border-black/10 object-cover" src={profile.avatar} alt={profile.name} />
            <div>
              <h1 className="text-4xl font-semibold tracking-tight">{profile.name}</h1>
              <p className="mt-2 font-mono text-sm text-black/50">@{profile.handle} · {profile.institution}</p>
            </div>
          </div>
          <p className="mt-5 text-sm text-black/65">{profile.bio}</p>
          <p className="mt-3 text-xs font-semibold text-[#ff4d00]">{profile.availability}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {profile.skills.map((skill) => <span key={skill} className="rounded-full border border-black/15 bg-white px-3 py-1 font-mono text-xs">{skill}</span>)}
          </div>
          <div className="mt-5 flex flex-wrap gap-4">
            {[['Git profile', profile.github], ['Portfolio', profile.portfolio]].map(([label, url]) => /^https?:\/\//i.test(url) && <a key={label} href={url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline">{label} ↗</a>)}
          </div>
        </section>
        <h2 className="mt-10 text-2xl font-semibold">Published showcases</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {projects.filter((project) => project.ownerId === profile.id).map((project) => <Link key={project.id} to={'/projects/' + project.id} className="rounded-3xl border border-black/15 bg-white/60 p-6 hover:bg-white">
            <h3 className="font-semibold">{project.title}</h3><p className="mt-2 text-sm text-black/60">{project.pitch}</p>
          </Link>)}
          {!projects.some((project) => project.ownerId === profile.id) && <p className="text-sm text-black/60">No showcases published yet.</p>}
        </div>
      </>}
    </main>
  );
}
