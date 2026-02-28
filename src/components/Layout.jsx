import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import BottomPlayer from './BottomPlayer';
import AudioPlayer from './AudioPlayer';

const Layout = () => {
  return (
    <div className="flex min-h-screen bg-dark-950">
      <Sidebar />
      <main className="main-content">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
      <BottomPlayer />
      <AudioPlayer />
    </div>
  );
};

export default Layout;
