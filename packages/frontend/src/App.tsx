import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import UrlList from './pages/UrlList';
import CreateUrl from './pages/CreateUrl';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/urls" element={<UrlList />} />
        <Route path="/create" element={<CreateUrl />} />
      </Routes>
    </Layout>
  );
}

export default App;
