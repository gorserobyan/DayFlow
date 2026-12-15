import { createBrowserRouter, Link } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { buttonClasses, EmptyState } from '@/components/common';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { HabitsPage } from '@/features/habits/HabitsPage';
import { NewsPage } from '@/features/news/NewsPage';
import { PersonalizationPage } from '@/features/personalization/PersonalizationPage';
import { Compass } from 'lucide-react';

function NotFound() {
  return (
    <EmptyState
      icon={<Compass className="size-5" />}
      title="Page not found"
      description="The page you're looking for doesn't exist."
      action={
        <Link to="/" className={buttonClasses('secondary')}>
          Back to dashboard
        </Link>
      }
    />
  );
}

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'habits', element: <HabitsPage /> },
      { path: 'news', element: <NewsPage /> },
      { path: 'personalization', element: <PersonalizationPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createAppRouter = () => createBrowserRouter(routes);
