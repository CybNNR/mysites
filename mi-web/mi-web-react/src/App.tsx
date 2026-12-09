import './index.css';
import Blog from './pages/blog';
import Landing from './pages/landing';
import Navbar from './Navbar';
import CV from './pages/curriculum';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
    <Navbar />
      <Routes>

        <Route path = "/" element = {<Landing />} />
        <Route path = "/blog" element = {<Blog />} />
        <Route path = "/CV" element = {<CV/>} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;

