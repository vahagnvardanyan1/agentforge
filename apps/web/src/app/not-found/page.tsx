import React from 'react';
import Link from 'next/link';
import styles from '../../styles/NotFound.module.css';

const NotFoundPage: React.FC = () => {
  return (
    <div className={styles.notFoundContainer}>
      <h1 className={styles.title}>404 - Page Not Found</h1>
      <p className={styles.message}>Sorry, the page you are looking for does not exist.</p>
      <Link href="/">
        <a className={styles.homeLink}>Go back to the homepage</a>
      </Link>
    </div>
  );
};

export default NotFoundPage;