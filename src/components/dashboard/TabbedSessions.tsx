'use client';

import { useState, useMemo } from 'react';
import { formatActivityType } from '@/lib/format-activity-type';
import { StravaActivity } from '@/types/strava';

interface TabbedSessionsProps {
  activities: StravaActivity[];
}

export default function TabbedSessions({ activities }: TabbedSessionsProps) {
  const INITIAL_LIMIT = 5;
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});

  const groupedActivities = useMemo(() => {
    const grouped = activities.reduce((acc, activity) => {
      const type = activity.type.toUpperCase();
      if (!acc[type]) acc[type] = [];
      acc[type].push(activity);
      return acc;
    }, {} as Record<string, StravaActivity[]>);

    Object.keys(grouped).forEach((type) => {
      grouped[type].sort((a, b) => {
        return new Date(b.start_date).getTime() - new Date(a.start_date).getTime();
      });
    });

    return grouped;
  }, [activities]);

  const activityTypes = Object.keys(groupedActivities);

  const defaultTab = useMemo(() => {
    if (activityTypes.length === 0) return '';
    
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    const counts: Record<string, number> = {};
    activityTypes.forEach(type => (counts[type] = 0));

    activities.forEach((activity) => {
      const activityDate = new Date(activity.start_date);
      if (activityDate >= oneWeekAgo) {
        const type = activity.type.toUpperCase();
        counts[type] = (counts[type] || 0) + 1;
      }
    });

    return activityTypes.reduce((a, b) => {
      if (counts[a] === counts[b]) {
        return groupedActivities[a].length >= groupedActivities[b].length ? a : b;
      }
      return counts[a] > counts[b] ? a : b;
    }, activityTypes[0]);
  }, [activities, activityTypes, groupedActivities]);

  const [activeTab, setActiveTab] = useState<string>(defaultTab || activityTypes[0]);

  if (activityTypes.length === 0) {
    return (
      <p className="text-center py-20 text-gray-300 uppercase font-bold tracking-widest">
        No sessions found
      </p>
    );
  }

  const currentLimit = visibleCounts[activeTab] || INITIAL_LIMIT;
  const currentActivities = groupedActivities[activeTab];
  const hasMore = currentActivities.length > currentLimit;

  const handleShowMore = () => {
    setVisibleCounts((prev) => ({
      ...prev,
      [activeTab]: (prev[activeTab] || INITIAL_LIMIT) + 5,
    }));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="flex flex-wrap gap-2">
          {activityTypes.map((type) => {
            const isSelected = activeTab === type;
            const isMostPopular = defaultTab === type;
            const activityType = groupedActivities[type][0]?.type ?? type;

            return (
              <button
                key={type}
                onClick={() => setActiveTab(type)}
                className={`px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-wider border transition-all flex items-center gap-2 ${
                  isSelected
                    ? 'bg-gray-900 border-gray-900 text-white shadow-lg shadow-gray-900/10'
                    : 'bg-gray-50 border-gray-100 text-gray-400 hover:bg-white hover:border-gray-200 hover:text-gray-900'
                }`}
              >
                <span className="normal-case">
                  {type === 'RUN' ? '🏃‍♂️ Run' : type === 'RIDE' ? '🚴‍♂️ Ride' : type === 'WEIGHTTRAINING' ? '💪 Strength' : formatActivityType(activityType)}
                </span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-gray-200/60 text-gray-500'
                }`}>
                  {groupedActivities[type].length}
                </span>
                {isMostPopular && (
                  <span className="text-[9px] bg-[#FC6100] text-white px-1.5 py-0.5 rounded-full font-black tracking-normal">
                    THIS WEEK 🔥
                  </span>
                )}
              </button>
            );
          })}
        </div>
        
        <h3 className="text-sm font-black tracking-[0.3em] uppercase text-gray-300 hidden md:block">
          Recent Sessions
        </h3>
      </div>

      <div key={activeTab} className="grid gap-3 motion-safe:animate-session-fade-in">
        {currentActivities.slice(0, currentLimit).map((activity: StravaActivity) => (
          <div
            key={activity.id}
            className="group bg-gray-50 border border-transparent p-6 rounded-[1.5rem] hover:bg-white hover:border-gray-100 hover:shadow-xl hover:shadow-gray-200/40 transition-all flex justify-between items-center"
          >
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FC6100]" />
              </div>
              <div>
                <h4 className="font-bold text-xl text-gray-900 group-hover:text-[#FC6100] transition-colors tracking-tight">
                  {activity.name}
                </h4>
                <div className="flex gap-4 text-[11px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                  {activity.distance > 0 && (
                    <span className="text-gray-900">
                      {(activity.distance / 1000).toFixed(2)} KM
                    </span>
                  )}
                  <span>{activity.type}</span>
                  {activity.has_heartrate && activity.average_heartrate && (
                    <span className="text-red-500 italic">
                      {Math.round(activity.average_heartrate)} BPM
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right text-xs font-bold text-gray-300">
              {new Date(activity.start_date).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short',
              })}
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-4">
          <button
            onClick={handleShowMore}
            className="group px-8 py-3 bg-white border border-gray-100 text-xs font-black uppercase tracking-widest rounded-full hover:border-gray-900 hover:text-gray-900 transition-all shadow-sm hover:shadow-md text-gray-400"
          >
            Show More Sessions ↓
          </button>
        </div>
      )}
    </div>
  );
}
