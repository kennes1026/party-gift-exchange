// File: src/router.tsx

import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components';
import {
  ActivityPage,
  ParticipantsPage,
  GiftsPage,
  DrawPage,
  ResultsPage,
  SoundPage,
} from './pages';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <ActivityPage />,
      },
      {
        path: 'participants',
        element: <ParticipantsPage />,
      },
      {
        path: 'gifts',
        element: <GiftsPage />,
      },
      {
        path: 'draw',
        element: <DrawPage />,
      },
      {
        path: 'results',
        element: <ResultsPage />,
      },
      {
        path: 'sound',
        element: <SoundPage />,
      },
    ],
  },
]);

export default router;
