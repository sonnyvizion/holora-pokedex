import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Header.css';

const Header: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="logo">
          <span className="logo-dot" />
          PokéTracker
        </Link>
        <nav className="nav">
          <Link to="/" className={location.pathname === '/' ? 'active' : ''}>Accueil</Link>
          <Link to="/pokemon" className={isActive('/pokemon') ? 'active' : ''}>Pokédex</Link>
          <Link to="/pokemon/sets" className={isActive('/pokemon/sets') ? 'active' : ''}>Sets</Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
