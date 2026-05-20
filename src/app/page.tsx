import { getServerSession } from 'next-auth/next';
import { authOptions } from './api/auth/[...nextauth]/route';
import { getAthleteActivities } from '@/lib/strava';
import Hero from '@/components/layout/Hero';
import Mission from '@/components/layout/Mission';
import LogoutButton from '@/components/auth/LogOutButton';
import StatsGrid from '@/components/dashboard/StatsGrid';
import TabbedSessions from '@/components/dashboard/TabbedSessions';
import { StravaActivity } from '@/types/strava';

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return (
      <>
        <Hero />
        <Mission />
      </>
    );
  }

  const activities: StravaActivity[] = await getAthleteActivities(session.accessToken as string);

  return (
    <main className="min-h-screen bg-white text-gray-900 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <nav className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-[#FC6100] rounded-lg" />
            <h1 className="text-xl font-black tracking-tighter uppercase">
              Open<span className="text-[#FC6100]">Athletics</span>
            </h1>
          </div>
          <LogoutButton />
        </nav>

        <header className="mb-12">
          <h2 className="text-7xl font-black tracking-tighter leading-[0.9] text-gray-900 uppercase">
            Your <br />
            <span className="text-[#FC6100]">Activity</span>
          </h2>
        </header>

        <section className="mb-16">
          <StatsGrid activities={activities} />
        </section>

        <section>
          <TabbedSessions activities={activities} />
        </section>
      </div>
    </main>
  );
}