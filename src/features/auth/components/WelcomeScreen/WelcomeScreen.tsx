import { formatPageTitle } from '../../../../shared/utils/format';
import { WELCOME_PROMISES } from '../../constants/welcome';
import { AccountForm } from '../AccountForm/AccountForm';
import { LogoMark } from '../../../../shared/ui/LogoMark/LogoMark';
import styles from './WelcomeScreen.module.css';

export function WelcomeScreen() {
  return (
    <main className={styles.screen}>
      <title>{formatPageTitle('Bienvenue')}</title>
      <div className={styles.intro}>
        <p className={styles.wordmark}>
          <LogoMark className={styles.mark} />
          Cintré
        </p>
        <h1 className={styles.title}>
          Ta garde-robe, <span className={styles.highlight}>enfin visible.</span>
        </h1>
        <ul className={styles.promises}>
          {WELCOME_PROMISES.map(({ icon: Icon, text }) => (
            <li key={text} className={styles.promise}>
              <span className={styles.promiseIcon}>
                <Icon aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <AccountForm />
    </main>
  );
}
