import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import styles from './index.module.css'

export default function FooterLayout({ style }) {

  const footerLinks = [
    {
      title: 'Want to know more about Cardinal?',
      link: {
        title: 'Visit our website',
        url: 'https://cardinalsdk.com/'
      }
    },
    {
      title: 'Having a problem?',
      link: {
        title: 'Contact us',
        url: 'https://icure.atlassian.net/servicedesk/customer/portal/3'
      }
    }
  ]

  // Cited by the Cardinal General Terms and Conditions, which make this documentation part of the contract.
  const legalLinks = [
    { title: 'Legal Hub', url: 'https://cardinalsdk.com/en/legal/' },
    { title: 'Privacy Policy', url: 'https://cardinalsdk.com/en/legal/#privacy-policy' },
    { title: 'Cookie Notice', url: 'https://cardinalsdk.com/en/legal/#cookie-notice' },
    { title: 'Website Terms of Use', url: 'https://cardinalsdk.com/en/legal/#website-terms-of-use' },
    { title: 'Legal Notice', url: 'https://cardinalsdk.com/en/legal/#legal-notice' },
  ]

  return (
    <footer
      className={clsx('footer', {
        'footer--dark': style === 'dark',
      })}>
      <div className="container container-fluid">
        <div className={styles.links}>

          {
            footerLinks.map((el, index) => <div key={`footer-${index}`} className={styles.links__item}>
              <p>{el.title}</p>
              <svg width="31" height="6" viewBox="0 0 31 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M1 3H31Z" fill="#D7D7D7" />
                <path d="M1 2.5H0.5V3.5H1V2.5ZM31 3L26 0.113249V5.88675L31 3ZM1 3.5H26.5V2.5H1V3.5Z" fill="#D7D7D7" />
              </svg>
              <Link to={el.link.url}>{el.link.title}</Link>
            </div>)
          }

        </div>
        <nav className={styles.legal} aria-label="Legal">
          <p className={styles.legal__title}>Legal</p>
          <ul>
            {legalLinks.map((el) => (
              <li key={el.url}>
                <Link to={el.url}>{el.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className={styles.licence}>
          Code snippets in this documentation are available under the{' '}
          <Link to="https://github.com/icure/medtech-docs/blob/main/LICENSE-CODE">MIT License</Link>, unless stated otherwise.
        </p>
      </div>
    </footer>
  );
}
