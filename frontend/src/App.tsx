import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import CardDetail from './pages/CardDetail';
import SearchResults from './pages/SearchResults';
import PokemonIndex from './pages/PokemonIndex';
import SetsList from './pages/SetsList';
import SetDetail from './pages/SetDetail';
import Header from './components/Header';
import Footer from './components/Footer';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/card/:id" element={<CardDetail />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/pokemon" element={<PokemonIndex />} />
            <Route path="/pokemon/sets" element={<SetsList />} />
            <Route path="/pokemon/sets/:id" element={<SetDetail />} />
            <Route path="/pokemon/cards/:id" element={<CardDetail />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
